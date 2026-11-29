// LEBIHFIT pekerja video (jalan di PC): ambil tugas dari NAS -> Claude nulis naskah/scene -> suara -> render -> upload ke output/
// Jalankan: node worker.js   (otomatis lewat shortcut Startup "LEBIHFIT Pekerja")
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn } = require('child_process');
const NAS = process.env.NAS || 'http://192.168.1.12:4321';
const KIT = path.resolve(__dirname, '..');
// folder kerja (frame render bisa beberapa GB): env KERJA > worker/kerja.txt (lokal, nggak ikut git) > %LOCALAPPDATA%
const kerjaTxt = (() => { try { return fs.readFileSync(path.join(__dirname, 'kerja.txt'), 'utf8').trim(); } catch { return ''; } })();
const KERJA = process.env.KERJA || kerjaTxt || path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'lebihfit-kerja');
const MIN_GB = +(process.env.MIN_GB || 5);
const AUD = process.env.AUDIO || path.join(KIT, '..', 'audio');   // pustaka backsound + SFX (00_LEBIHFIT/audio, katalog.json)   // minimal ruang kosong sebelum render
const sisaGB = () => { try { const s = fs.statfsSync(KERJA); return s.bavail * s.bsize / 1073741824; } catch { return Infinity; } };
// buang folder job lama (> 3 hari) biar nggak numpuk
function bersihLama() {
  for (const d of fs.readdirSync(KERJA, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const p = path.join(KERJA, d.name);
    try { if (Date.now() - fs.statSync(p).mtimeMs > 3 * 864e5) fs.rmSync(p, { recursive: true, force: true }); } catch {}
  }
}
const PY = process.env.PY || 'py', CLAUDE = process.env.CLAUDE || 'claude';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SUARA = process.env.SUARA || 'id-ID-ArdiNeural';
fs.mkdirSync(KERJA, { recursive: true });
const LOG = path.join(KERJA, 'worker.log');
const log = (...a) => { const l = `[${new Date().toLocaleString('id-ID')}] ${a.join(' ')}`; console.log(l); try { fs.appendFileSync(LOG, l + '\n'); } catch {} };

// satu pekerja saja per PC
http.createServer((q, r) => r.end('lebihfit-worker')).on('error', () => { log('pekerja lain sudah jalan, keluar'); process.exit(0); }).listen(4399, '127.0.0.1', () => { log('pekerja nyala, NAS =', NAS, '| kerja =', KERJA, '| sisa', sisaGB().toFixed(1), 'GB'); bersihLama(); loop(); });

function run(cmd, args, o = {}) {
  return new Promise(res => {
    const p = spawn(cmd, args, { windowsHide: true, cwd: o.cwd, env: { ...process.env, ...(o.env || {}) } });
    let out = '', err = '';
    if (o.input != null) { p.stdin.write(o.input); p.stdin.end(); }
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
    const to = o.timeout ? setTimeout(() => { p.kill(); err += '\n(timeout)'; }, o.timeout) : null;
    p.on('close', code => { clearTimeout(to); res({ code, out, err }); });
    p.on('error', e => { clearTimeout(to); res({ code: -1, out, err: String(e) }); });
  });
}
const api = async (p, o) => { const r = await fetch(NAS + p, o); if (!r.ok) throw new Error(`${p} -> ${r.status}`); return r.json(); };
async function unduh(url, ke) { const r = await fetch(NAS + url); if (!r.ok) throw new Error('gagal unduh ' + url); fs.writeFileSync(ke, Buffer.from(await r.arrayBuffer())); }
const lapor = (id, status, tahap, x = {}) => api('/api/kerja', { method: 'POST', body: JSON.stringify({ id, status, tahap, ...x }) }).catch(e => log('lapor gagal', e.message));
const durasi = async f => +(await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])).out.trim() || 0;
const enc = s => encodeURIComponent(s);

async function loop() {
  let baru = true;   // panggilan pertama: minta NAS antri-ulang tugas kita yang putus waktu pekerja mati
  for (;;) {
    try {
      const { tugas } = await api('/api/kerja?nama=' + enc(os.hostname()) + (baru ? '&baru=1' : ''));
      baru = false;
      if (tugas) bersihLama();   // tiap ada tugas: buang folder job > 3 hari
      if (tugas) await proses(tugas).catch(async e => { log('GAGAL', tugas.id, e.stack || e);
        fs.rmSync(path.join(KERJA, tugas.id, 'frames'), { recursive: true, force: true });
        await lapor(tugas.id, 'gagal', '', { pesan: String(e.message || e).slice(0, 400) }); });
    } catch (e) { log('NAS nggak bisa dihubungi:', e.message); }
    await new Promise(r => setTimeout(r, 30e3));
  }
}

async function claude(dir, prompt, label, alat = ['Read', 'Write', 'Edit', 'Glob', 'Grep']) {
  log('claude:', label);
  const r = await run(CLAUDE, ['-p', '--permission-mode', 'acceptEdits', '--allowedTools', ...alat, '--output-format', 'text'],
    { cwd: dir, input: prompt, timeout: 25 * 60e3 });
  fs.writeFileSync(path.join(dir, `claude_${label}.log`), r.out + '\n---\n' + r.err);
  if (r.code !== 0) throw new Error(`Claude gagal (${label}): ${(r.err || r.out).slice(-300)}`);
  return r.out;
}

// sejajarkan kata hasil Whisper (A) dengan kata naskah (B), hasil: teks pengganti per kata A (atau null)
// DP edit-distance; 1 kata Whisper bisa = gabungan 2 kata naskah ("logak" = "lo gak") atau sebaliknya
function sejajarkan(A, B) {
  const ANGKA = ['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas','dua belas'];
  const nz = s => s.toLowerCase().replace(/\d+/g, d => ANGKA[+d] ? ANGKA[+d].replace(' ', '') : d).replace(/[^a-z0-9]/g, '');
  const mirip = (a, b) => { a = nz(a); b = nz(b); if (!a || !b) return a === b ? 1 : 0; if (a === b) return 1;
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return 1 - d[m][n] / Math.max(m, n); };
  const m = A.length, n = B.length, INF = 1e9;
  const C = Array.from({ length: m + 1 }, () => Array(n + 1).fill(INF)), P = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
  C[0][0] = 0;
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
    if (C[i][j] >= INF) continue; const c = C[i][j];
    const go = (ii, jj, cost, op) => { if (ii <= m && jj <= n && c + cost < C[ii][jj]) { C[ii][jj] = c + cost; P[ii][jj] = [i, j, op]; } };
    if (i < m && j < n) go(i + 1, j + 1, 1 - mirip(A[i], B[j]), '1:1');
    if (i < m && j + 1 < n) go(i + 1, j + 2, 1.15 - mirip(A[i], B[j] + B[j + 1]), '1:2');
    if (i + 1 < m && j < n) go(i + 2, j + 1, 1.15 - mirip(A[i] + A[i + 1], B[j]), '2:1');
    if (i < m) go(i + 1, j, 1, 'del');
    if (j < n) go(i, j + 1, 1, 'ins');
  }
  const out = Array(m).fill(null); let i = m, j = n;
  while (i > 0 || j > 0) { const p = P[i][j]; if (!p) break; const [pi, pj, op] = p;
    if (op === '1:1' && mirip(A[pi], B[pj]) > 0.3) out[pi] = B[pj];
    else if (op === '1:2') out[pi] = B[pj] + ' ' + B[pj + 1];
    else if (op === '2:1') { out[pi] = B[pj]; out[pi + 1] = ''; }
    i = pi; j = pj; }
  return out.map((t, k) => (t === '' ? '' : t)).map((t, k) => t === null ? null : t);
}

const LIBS = ['lib.js', 'char.js', 'bg.js', 'gym.js', 'common.js', 'run.js', 'icons.js', 'side.js', 'vidlib3.js', 'helpers3.js', 'main.js', 'thumbL.js'];
function siapkanHalaman(dir) {
  for (const f of LIBS) fs.copyFileSync(path.join(KIT, f), path.join(dir, f));
  fs.copyFileSync(path.join(__dirname, 'aset.js'), path.join(dir, 'aset.js'));
  // font
  let html = fs.readFileSync(path.join(KIT, 'ls_v1.html'), 'utf8');
  for (const m of html.matchAll(/url\((node_modules\/[^)]+)\)/g)) { const to = path.join(dir, m[1]); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(KIT, m[1]), to); }
  const keys = JSON.parse(fs.readFileSync(path.join(dir, 'keys.json'), 'utf8'));
  html = html.replace('words5.js', 'words.js').replace('vids5.js', 'vids.js')
    .replace(/window\.KEYS=\[[^\]]*\]/, 'window.KEYS=' + JSON.stringify(keys))
    .replace('<script src="helpers3.js"></script>', '<script src="helpers3.js"></script><script src="aset.js"></script>');
  fs.writeFileSync(path.join(dir, 'page.html'), html);
  fs.writeFileSync(path.join(dir, 'thumb.html'), html.replace('<script src="main.js"></script>', '<script src="main.js"></script><script src="thumbL.js"></script><script src="thumb.js"></script>'));
}

async function cekHalaman(dir, dur) {
  const { chromium } = require(path.join(KIT, 'node_modules', 'playwright-core'));
  const b = await chromium.launch({ executablePath: CHROME });
  const salah = new Set();
  try {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => salah.add('ERROR JS: ' + e.message));
    p.on('console', m => { const t = m.text(); if (/MISSING/.test(t)) salah.add('Kata tidak ketemu di narasi: ' + t); });
    await p.goto(require('url').pathToFileURL(path.join(dir, 'page.html')).href); await p.evaluate(() => window.READY);
    for (let t = 0; t < dur; t += 0.5) await p.evaluate(t => renderFrame(t), t).catch(e => salah.add(`ERROR di detik ${t}: ${e.message}`));
    const p2 = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p2.on('pageerror', e => salah.add('ERROR thumbnail: ' + e.message));
    await p2.goto(require('url').pathToFileURL(path.join(dir, 'thumb.html')).href); await p2.evaluate(() => window.READY);
    await p2.evaluate(() => renderThumbL('job')).catch(e => salah.add('ERROR thumbnail: ' + e.message));
    await p2.screenshot({ path: path.join(dir, 'thumb.jpg'), type: 'jpeg', quality: 92 });
    for (const t of [1, dur * 0.35, dur * 0.7, dur - 1]) { await p.evaluate(t => renderFrame(t), t); await p.screenshot({ path: path.join(dir, `cek_${Math.round(t)}.jpg`), type: 'jpeg', quality: 60 }); }
  } finally { await b.close(); }
  return [...salah];
}

// ---------- backsound + SFX ----------
// Claude milih dari katalog pustaka -> audio.json; divalidasi di sini (file harus ada, waktu masuk durasi, SFX dibatasi)
async function pilihAudio(dir, opsi, dur) {
  const kat = JSON.parse(fs.readFileSync(path.join(AUD, 'katalog.json'), 'utf8'));
  const cocok = x => opsi.tema === 'auto' || (x.cocok || [x.grup]).includes(opsi.tema);
  const pendek = (t, n) => String(t || '').replace(/\s+/g, ' ').slice(0, n);
  const L = ['# Pustaka audio (tema: ' + opsi.tema + ')', '', 'Durasi video: ' + dur.toFixed(1) + ' detik.', ''];
  if (opsi.musik) {
    L.push('## Backsound (file | grup | mood | judul | bpm | durasi | energi)');
    for (const m of kat.musik.filter(cocok)) L.push([m.file, m.grup, m.mood, pendek(m.judul, 50), m.bpm || '', m.durasi ? Math.round(m.durasi) + 's' : '', m.energi ?? m.intensitas ?? ''].join(' | '));
    L.push('');
  }
  if (opsi.sfx) {
    L.push('## SFX (file | grup | kategori | deskripsi | pakai untuk)');
    for (const x of kat.sfx.filter(cocok)) L.push([x.file, x.grup, x.kategori, pendek(x.deskripsi || x.judul, 90), pendek((x.pakai_untuk || []).slice(0, 2).join('; '), 70)].join(' | '));
  }
  fs.writeFileSync(path.join(dir, 'pustaka_audio.md'), L.join('\n'));
  const mau = [opsi.musik && 'satu backsound', opsi.sfx && 'SFX di momen penting'].filter(Boolean).join(' dan ');
  await claude(dir, `Pilih ${mau} buat video ini. Baca kata.txt (timestamp per kata), vids.js (scene), meta.json, lalu pustaka_audio.md. ` +
    (opsi.tema === 'auto' ? 'Tentukan sendiri cocoknya tema gym (latihan, otot, semangat) atau general (tips, edukasi santai, emosional) dari isi naskah. ' : `Tema: ${opsi.tema}. `) +
    `Tulis file audio.json: {"musik": {"file": "<path dari pustaka>", "mulai": <detik mulai di dalam lagu, 0 kalau dari awal>} atau null, ` +
    `"sfx": [{"file": "<path>", "t": <detik di video>, "alasan": "<singkat>"}]}. Aturan SFX: 4-12 buah, taruh di pergantian scene / angka / poin penting / kata kunci (pakai waktu dari kata.txt), ` +
    `jarak minimal 1 detik, jangan semua whoosh (variasikan), jangan di detik terakhir. Backsound harus cocok mood naskah dan nggak norak. ` +
    `VO tetap yang utama: jangan pilih SFX yang ramai/panjang buat momen pas VO ngomong. Hanya tulis audio.json, jangan ubah file lain.`, 'audio');
  const j = JSON.parse(fs.readFileSync(path.join(dir, 'audio.json'), 'utf8'));
  const aman = f => { const p = path.resolve(AUD, String(f || '')); return p.startsWith(path.resolve(AUD) + path.sep) && fs.existsSync(p) ? p : null; };
  const out = { musik: null, sfx: [] };
  if (opsi.musik && j.musik && aman(j.musik.file)) out.musik = { file: aman(j.musik.file), mulai: Math.max(0, +j.musik.mulai || 0) };
  if (opsi.sfx) {
    let akhir = -9;
    for (const x of (Array.isArray(j.sfx) ? j.sfx : []).map(x => ({ file: aman(x.file), t: +x.t })).filter(x => x.file && x.t >= 0 && x.t < dur - 0.5).sort((a, b) => a.t - b.t)) {
      if (x.t - akhir < 0.8 || out.sfx.length >= 14) continue;
      out.sfx.push(x); akhir = x.t;
    }
  }
  return out;
}
// Mix: VO SELALU paling keras. Backsound dinormalisasi jauh di bawah VO (-30 LUFS) + otomatis turun lagi pas VO ngomong (sidechain).
// Puncak SFX dikunci ke -15 dBFS (alimiter), jadi nggak pernah ngalahin VO.
function susunMix(frames, vo, bg, sfx, dur) {
  const fa = ['-v', 'error', '-y', '-framerate', '60', '-i', frames, '-i', vo];
  const F = ['[1:a]aformat=sample_rates=48000:channel_layouts=stereo' + (bg ? ',asplit=2[vo][key]' : '[vo]')], mix = ['[vo]'];
  if (bg) {
    fa.push('-stream_loop', '-1', ...(bg.mulai ? ['-ss', String(bg.mulai)] : []), '-i', bg.file);
    const fo = Math.max(0, dur - 1.8).toFixed(2);
    F.push(`[2:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-30:TP=-9:LRA=8,afade=t=in:d=1,afade=t=out:st=${fo}:d=1.8[m0]`,
      '[m0][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[m]');
    mix.push('[m]');
  }
  sfx.forEach((x, i) => {
    const k = (bg ? 3 : 2) + i, ms = Math.round(x.t * 1000);
    fa.push('-i', x.file);
    F.push(`[${k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.6,alimiter=limit=0.18:level=0,adelay=${ms}:all=1[s${i}]`);
    mix.push(`[s${i}]`);
  });
  if (mix.length === 1) return { fa, fb: ['-map', '0:v', '-map', '1:a'] };
  F.push(`${mix.join('')}amix=inputs=${mix.length}:duration=first:normalize=0,alimiter=limit=0.97:level=0[a]`);
  return { fa, fb: ['-filter_complex', F.join(';'), '-map', '0:v', '-map', '[a]'] };
}

async function proses(tg) {
  // carousel / quotes: jalur sendiri (riset jurnal + lukisan + render foto), lihat slide/slide.js
  if (tg.jenis === 'carousel' || tg.jenis === 'quotes') {
    if (sisaGB() < 1) throw new Error(`Disk penuh: sisa ${sisaGB().toFixed(1)} GB di ${path.parse(KERJA).root}`);
    return require('./slide/slide.js').prosesSlide(tg, { claude, lapor, log, run, NAS, KIT, CHROME, KERJA });
  }
  const id = tg.id, dir = path.join(KERJA, id);
  log('== tugas', id, tg.narasi && tg.narasi.url);
  fs.rmSync(dir, { recursive: true, force: true });
  for (const d of ['contoh', 'ref', 'output_sebelumnya', 'aset']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  await lapor(id, 'proses', 'siapkan bahan');

  // bahan
  fs.copyFileSync(path.join(__dirname, 'PANDUAN.md'), path.join(dir, 'PANDUAN.md'));
  for (const f of ['vids5.js', 'vids3.js', 'vids4.js']) fs.copyFileSync(path.join(KIT, f), path.join(dir, 'contoh', f));
  const nar = tg.narasi; if (!nar || !nar.file) throw new Error('narasi nggak ada');
  const src = path.join(dir, 'narasi_src' + path.extname(nar.file));
  await unduh('/media/' + (nar.folder || 'raw') + '/' + enc(nar.file), src);
  for (const a of tg.aset) await unduh('/media/raw/aset/' + enc(a.file), path.join(dir, 'aset', a.file));
  const refs = [...tg.referensiJob, ...tg.referensiSemua.filter(r => !tg.referensiJob.some(x => x.file === r.file))];
  for (const r of refs.filter(r => r.frames).slice(0, 6)) await unduh('/frames/' + enc(r.file), path.join(dir, 'ref', path.parse(r.file).name + '.jpg')).catch(() => {});
  for (const o of tg.outputSebelumnya.filter(o => o.thumb).slice(-6)) await unduh('/media/output/' + enc(o.thumb), path.join(dir, 'output_sebelumnya', path.basename(o.thumb))).catch(() => {});
  const B = ['# Bahan video ' + id, '', '## Catatan user', tg.catatan || '(tidak ada)', '',
    '## Narasi sumber (' + (nar.sumber === 'upload' ? (/^https?:/.test(nar.url || '') ? 'pakai audio asli dari ' + nar.url : 'upload user sendiri') : 'dari link: ' + nar.url + ', ditulis ulang') + ')', nar.info, nar.transkrip, '',
    '## Referensi untuk kiriman ini', ...(tg.referensiJob.length ? tg.referensiJob.map(r => `### ${r.file}\n${r.info}\n${r.transkrip}`) : ['(tidak ada)']), '',
    '## Referensi lain (gaya umum)', ...tg.referensiSemua.filter(r => !tg.referensiJob.some(x => x.file === r.file)).slice(0, 6).map(r => `### ${r.file}\n${r.info}\n${r.transkrip.slice(0, 1500)}`), '',
    '## Aset dari user (file ada di folder aset/)', ...(tg.aset.length ? tg.aset.map(a => `- aset/${a.file} (${a.jenis}) — prompt: ${a.prompt || '(tanpa prompt)'}`) : ['(tidak ada)']), '',
    '## Output sebelumnya', ...(tg.outputSebelumnya.length ? tg.outputSebelumnya.map(o => '- ' + o.file) : ['(belum ada)'])];
  fs.writeFileSync(path.join(dir, 'bahan.md'), B.join('\n'));

  // narasi: upload = suara asli; link = ditulis ulang + suara AI
  const narasi = path.join(dir, 'narasi.mp3');
  if (nar.sumber === 'upload') {
    await lapor(id, 'proses', 'ambil suara asli');
    const r = await run('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', '44100', '-b:a', '192k', narasi]);
    if (r.code !== 0) throw new Error('gagal ambil audio: ' + r.err.slice(-200));
  } else {
    await lapor(id, 'proses', 'Claude nulis naskah');
    await claude(dir, `Baca PANDUAN.md (bagian naskah.txt) dan bahan.md. Narasi sumber adalah video orang lain dari ${nar.url}. ` +
      `Tulis file naskah.txt: naskah narasi @lebihfit yang ORISINAL berdasarkan topik/isi sumber itu (jangan menyalin kalimatnya), ikuti catatan user kalau ada. ` +
      `Kalau sumbernya bukan topik fitness/kesehatan, cari sudut pandang fitness yang nyambung. Hanya tulis naskah.txt, jangan buat file lain.`, 'naskah');
    if (!fs.existsSync(path.join(dir, 'naskah.txt'))) throw new Error('Claude nggak nulis naskah.txt');
    await lapor(id, 'proses', 'bikin suara AI');
    const r = await run(PY, ['-m', 'edge_tts', '--voice', SUARA, '--rate=+8%', '-f', path.join(dir, 'naskah.txt'), '--write-media', narasi]);
    if (r.code !== 0) throw new Error('edge-tts gagal: ' + r.err.slice(-200));
  }
  const dur = await durasi(narasi);
  if (!dur) throw new Error('narasi kosong');

  // timestamp kata + gerak mulut
  await lapor(id, 'proses', 'transkrip per kata');
  const pr = await run(PY, [path.join(KIT, 'prep.py'), path.join(dir, 'words.js'), 'v1=' + narasi], { env: { WMODEL: process.env.WMODEL || 'small' }, timeout: 20 * 60e3 });
  if (pr.code !== 0 || !fs.existsSync(path.join(dir, 'words.js'))) throw new Error('prep.py gagal: ' + pr.err.slice(-300));
  const wjs = fs.readFileSync(path.join(dir, 'words.js'), 'utf8');
  const W = JSON.parse(wjs.split('=', 2)[1].split(';window.ENV_ALL')[0]).v1;
  // suara AI: teksnya kita tahu persis -> samakan caption ke naskah (Whisper suka salah dengar: "logak", "badifat")
  const naskahF = path.join(dir, 'naskah.txt');
  if (nar.sumber !== 'upload' && fs.existsSync(naskahF)) {
    const N = fs.readFileSync(naskahF, 'utf8').split(/\s+/).filter(Boolean);
    const benar = sejajarkan(W.map(w => w[2]), N);
    benar.forEach((t, i) => { if (t != null) W[i][2] = t; });
    for (let i = W.length - 1; i > 0; i--) if (W[i][2] === '') { W[i - 1][1] = W[i][1]; W.splice(i, 1); }   // 2 kata Whisper = 1 kata naskah
    fs.writeFileSync(path.join(dir, 'words.js'), 'window.WORDS_ALL=' + JSON.stringify({ v1: W }) + ';window.ENV_ALL' + wjs.split(';window.ENV_ALL')[1]);
  }
  fs.writeFileSync(path.join(dir, 'kata.txt'), `Durasi narasi: ${dur.toFixed(2)} detik\nFormat: detik_mulai kata\n` + W.map(w => `${w[0].toFixed(2)} ${w[2]}`).join('\n'));

  // scene + thumbnail
  await lapor(id, 'proses', 'Claude nyusun scene');
  await claude(dir, `Bikin video @lebihfit. Baca PANDUAN.md sampai habis, lalu bahan.md, kata.txt (durasi ${dur.toFixed(1)} detik), minimal satu contoh di contoh/ (mulai dari contoh/vids5.js), ` +
    `dan lihat gambar di ref/ dan output_sebelumnya/ untuk gaya. Lalu tulis 4 file di folder ini: vids.js, keys.json, thumb.js, meta.json sesuai PANDUAN. ` +
    `Ikuti prompt tiap aset di bahan.md. Jangan ubah file lain. Akhiri dengan ringkasan 2 kalimat.`, 'scene');
  for (const f of ['vids.js', 'keys.json', 'thumb.js', 'meta.json']) if (!fs.existsSync(path.join(dir, f))) throw new Error('Claude nggak nulis ' + f);
  let salah = [];
  for (let coba = 0; coba < 3; coba++) {
    siapkanHalaman(dir);
    salah = await cekHalaman(dir, dur);
    if (!salah.length) break;
    log('perbaikan', coba + 1, salah.join(' | '));
    if (coba === 2) break;
    await lapor(id, 'proses', 'Claude benerin error');
    await claude(dir, `Video sudah dites dan ada masalah:\n- ${salah.slice(0, 20).join('\n- ')}\n\nPerbaiki vids.js / thumb.js / keys.json (cek kata di kata.txt, API di PANDUAN.md). Jangan ubah file lain.`, 'fix' + (coba + 1));
  }
  if (salah.some(s => /ERROR/.test(s))) throw new Error('masih error: ' + salah.join(' | ').slice(0, 300));

  // backsound + SFX dari pustaka (dipilih Claude sesuai isi video)
  let pa = null;
  if (tg.audio && (tg.audio.musik || tg.audio.sfx)) {
    await lapor(id, 'proses', 'Claude pilih backsound/SFX');
    try { pa = await pilihAudio(dir, tg.audio, dur); log('audio:', pa.musik ? path.basename(pa.musik.file) : '-', '| sfx', pa.sfx.length); }
    catch (e) { log('audio gagal, lanjut tanpa:', e.message); }
  }

  // render
  await lapor(id, 'proses', 'render video');
  if (sisaGB() < MIN_GB) throw new Error(`Disk penuh: sisa ${sisaGB().toFixed(1)} GB di ${path.parse(KERJA).root} (butuh minimal ${MIN_GB} GB buat render). Kosongin dulu lalu ulang.`);
  const frames = path.join(dir, 'frames'); fs.mkdirSync(frames, { recursive: true });
  const rr = await run('node', [path.join(KIT, 'render.js')], { env: { PAGE: path.join(dir, 'page.html'), DUR: String(dur), OUT: frames, RW: process.env.RW || '6' }, timeout: 90 * 60e3 });
  if (rr.code !== 0) throw new Error('render gagal: ' + (rr.err || rr.out).slice(-300));
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  // nama folder + file = tanggal + judul (output/<nama>/<nama>.mp4 + .jpg)
  const judul = String(meta.judul || meta.slug || 'video').replace(/[<>:"/\\|?*\x00-\x1f]+/g, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 80) || 'video';
  const nama = new Date().toISOString().slice(0, 10).replace(/-/g, '') + ' ' + judul;
  const mp4 = path.join(dir, nama + '.mp4');
  // musik dari aset user (meta.musik) didahulukan, kalau nggak ada pakai pilihan pustaka
  const asetMusik = meta.musik && meta.musik.file && fs.existsSync(path.join(dir, meta.musik.file)) ? path.join(dir, meta.musik.file) : null;
  const bg = asetMusik ? { file: asetMusik, mulai: 0 } : pa && pa.musik ? pa.musik : null;
  const { fa, fb } = susunMix(path.join(frames, '%05d.jpg'), narasi, bg, pa ? pa.sfx : [], dur);
  const er = await run('ffmpeg', [...fa, ...fb, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]);
  if (er.code !== 0) throw new Error('encode gagal: ' + er.err.slice(-300));

  // upload ke output NAS + simpan resep scene
  await lapor(id, 'proses', 'upload ke output');
  for (const [f, n] of [[mp4, nama + '.mp4'], [path.join(dir, 'thumb.jpg'), nama + '.jpg']]) {
    const r = await fetch(`${NAS}/api/upload?ke=output&folder=${enc(nama)}&nama=${enc(n)}`, { method: 'POST', body: fs.readFileSync(f) });
    if (!r.ok) throw new Error('upload gagal ' + n);
  }
  const resep = path.join(KIT, 'hasil', nama); fs.mkdirSync(resep, { recursive: true });
  for (const f of ['vids.js', 'keys.json', 'thumb.js', 'meta.json', 'naskah.txt', 'words.js', 'bahan.md']) if (fs.existsSync(path.join(dir, f))) fs.copyFileSync(path.join(dir, f), path.join(resep, f));
  fs.rmSync(frames, { recursive: true, force: true });
  await lapor(id, 'siap', 'selesai', { hasil: nama, pesan: meta.judul || '' });
  log('== selesai', id, '->', nama);
}
