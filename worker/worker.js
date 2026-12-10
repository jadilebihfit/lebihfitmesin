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
http.createServer((q, r) => r.end('lebihfit-worker')).on('error', () => { log('pekerja lain sudah jalan, keluar'); process.exit(0); }).listen(4399, '127.0.0.1', () => { log('pekerja nyala, NAS =', NAS, '| kerja =', KERJA, '| sisa', sisaGB().toFixed(1), 'GB'); bersihLama(); loop(); require('./chat.js')({ NAS, KIT, KERJA, CLAUDE, log }); });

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

// ---------- jeda VO ----------
// ATURAN USER: VO jangan banyak jeda, rapet tapi jangan kerapetan. Patokan output lama: jeda rata2 ~0.2s, maks ~0.4-0.5s.
// Jeda > MAKS dipotong bagian tengahnya jadi SISA (napas awal + akhir tetap ada, jadi nggak kedengeran dipotong kasar).
async function rapatkanJeda(f, MAKS = 0.26, SISA = 0.19) {
  const d = await run('ffmpeg', ['-hide_banner', '-i', f, '-af', 'silencedetect=n=-38dB:d=' + MAKS, '-f', 'null', '-']);
  const S = [...d.err.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(m => [+m[1], +m[2]]);
  const buang = S.filter(([a, b]) => a > 0.05 && b - a > MAKS).map(([a, b]) => { const h = SISA / 2; return [a + h, b - h]; });
  // hening di awal/akhir file juga dibuang (sisa 0.05s)
  const tot = await durasi(f);
  const awal = S.find(([a]) => a <= 0.05); if (awal && awal[1] > 0.1) buang.unshift([0, awal[1] - 0.05]);
  const akhir = S.find(([, b]) => b >= tot - 0.05); if (akhir && tot - akhir[0] > 0.2) buang.push([akhir[0] + 0.15, tot + 1]);
  if (!buang.length) return 0;
  const ex = buang.map(([a, b]) => `between(t,${a.toFixed(3)},${b.toFixed(3)})`).join('+');
  const tmp = f.replace(/(\.\w+)$/, '_rapat$1');
  const r = await run('ffmpeg', ['-v', 'error', '-y', '-i', f, '-af', `aselect='not(${ex})',asetpts=N/SR/TB`, ...(f.endsWith('.mp3') ? ['-b:a', '192k'] : []), tmp]);
  if (r.code !== 0) { log('rapatkan jeda gagal:', r.err.slice(-200)); return 0; }
  fs.renameSync(tmp, f);
  return buang.reduce((t, [a, b]) => t + Math.min(b, tot) - a, 0);
}

// ---------- Cartesia (TTS cloud, bahasa Indonesia native) ----------
// User 2026-12-02: Voicebox/VoxCPM dihapus, VO pakai Cartesia sonic-3.6. 2026-12-04: akun Cartesia baru (Andi nggak ada) -> default voice Galang.
// Kunci API di worker/kunci.json -> "cartesia" (gitignored, JANGAN di-commit). ~1 kredit per karakter.
const CT = 'https://api.cartesia.ai', CT_VER = '2026-08-14', CT_MODEL = process.env.CARTESIA_MODEL || 'sonic-3.6';
const CT_ANDI = '04b567df-2923-4b0c-896b-4b7df0a07e1a';
// "cartesiaCadangan": [kunci lain] -> kalau kredit kunci aktif habis (402) / ditolak (401/403), otomatis pindah ke kunci berikutnya
const daftarKunciCt = () => { try { const k = JSON.parse(fs.readFileSync(path.join(__dirname, 'kunci.json'), 'utf8')); return [k.cartesia, ...(k.cartesiaCadangan || [])].filter(x => typeof x === 'string' && x.startsWith('sk_car_')); } catch { return []; } };
let ctIdx = 0;
const kunciCartesia = () => { const L = daftarKunciCt(); return L[Math.min(ctIdx, L.length - 1)] || ''; };
const ctHead = () => ({ Authorization: 'Bearer ' + kunciCartesia(), 'Cartesia-Version': CT_VER });
let voiceTerakhir = '', voiceKirim = 0;
// EMOSI: Cartesia punya generation_config.emotion, tapi menurut docs cuma andal buat bahasa Inggris.
// Jadi ekspresi didorong 3 lapis: emotion + speed/volume Cartesia + naskah yang ditulis sesuai emosi.
const EMOSI = {
  excited: { ct: { emotion: 'excited', speed: 1.1, volume: 1.1 }, edge: ['--rate=+18%', '--pitch=+10Hz', '--volume=+10%'], naskah: 'EXCITED: semangat, nge-gas, kalimat pendek-pendek, banyak tanda seru, seruan kayak "Gila!", "Gas!", "Serius, bro!" di tempat yang pas.' },
  datar: { ct: { emotion: 'calm', speed: 1.0, volume: 1.0 }, edge: ['--rate=+4%', '--pitch=-4Hz'], naskah: 'DATAR: tenang, informatif, kayak lagi jelasin santai. Pakai titik, hampir tanpa tanda seru, tanpa seruan heboh.' },
  marah: { ct: { emotion: 'angry', speed: 1.05, volume: 1.15 }, edge: ['--rate=+10%', '--pitch=-6Hz', '--volume=+15%'], naskah: 'MARAH: tegas, nyolot, kayak lagi negur keras ("Stop!", "Berhenti cari alasan!"), kalimat pendek dan menekan, tanda seru di kalimat yang menekan. Tetap tanpa kata kasar/makian.' },
};
// daftar voice buat dropdown Studio: Andi duluan, lalu voice Indonesia Cartesia lain + clone milik sendiri, edge-tts cadangan
let ctCache = { t: 0, list: [] };
async function voiceCartesia() {
  if (!kunciCartesia()) return [];
  if (Date.now() - ctCache.t < 60 * 60e3 && ctCache.list.length) return ctCache.list;
  const ambil = q => fetch(CT + '/voices?limit=100&' + q, { headers: ctHead() }).then(r => r.ok ? r.json() : { data: [] }).then(d => d.data || []).catch(() => []);
  const [publik, milik] = await Promise.all([ambil('language=id'), ambil('is_owner=true')]);
  const seen = new Set(), list = [];
  for (const v of [...milik, ...publik]) {
    if (seen.has(v.id)) continue; seen.add(v.id);
    list.push({ id: 'ct:' + v.id, nama: v.name + (v.is_owner ? ' (clone sendiri)' : ''), ket: 'Cartesia · ' + ({ masculine: 'cowok', feminine: 'cewek' }[v.gender] || '') + (v.tagline ? ' · ' + v.tagline : '') });
  }
  list.sort((a, b) => (b.id === 'ct:' + CT_ANDI) - (a.id === 'ct:' + CT_ANDI));
  ctCache = { t: Date.now(), list };
  return list;
}
async function laporVoice() {
  const list = [...await voiceCartesia(), { id: 'edge:' + SUARA, nama: 'Ardi (edge-tts, cadangan)', ket: 'gratis, kualitas di bawah Cartesia' }];
  const k = JSON.stringify(list);
  if (k === voiceTerakhir && Date.now() - voiceKirim < 5 * 60e3) return;
  await api('/api/suara', { method: 'POST', body: JSON.stringify({ list, bawaan: 'ct:' + CT_ANDI }) }).then(() => { voiceTerakhir = k; voiceKirim = Date.now(); }).catch(e => log('lapor voice gagal', e.message));
}
// naskah -> audio Cartesia (WAV 44.1k) -> mp3 narasi
async function suaraCartesia(voice, teks, ke, emosi = 'excited', cfg = null) {
  if (!kunciCartesia()) throw new Error('Kunci Cartesia belum diisi (worker/kunci.json -> "cartesia")');
  if (voice === 'a053f6bc-7df4-40de-96d4-de026bc47ce8') voice = CT_ANDI;   // Andi (akun Cartesia lama) nggak ada di akun baru -> Galang
  const E = EMOSI[emosi] || EMOSI.excited, wav = ke.replace(/\.mp3$/, '_ct.wav');
  let r;
  for (let coba = 0; coba < 3; coba++) {
    r = await fetch(CT + '/tts/bytes', { method: 'POST', headers: { ...ctHead(), 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(180e3),
      body: JSON.stringify({ model_id: CT_MODEL, transcript: teks, voice: { id: voice }, language: 'id',
        output_format: { container: 'wav', encoding: 'pcm_s16le', sample_rate: 44100 }, generation_config: cfg || E.ct }) }).catch(e => ({ ok: false, status: 0, text: async () => String(e) }));
    if ([401, 402, 403].includes(r.status) && ctIdx < daftarKunciCt().length - 1) {   // kredit habis -> kunci cadangan
      ctIdx++; ctCache.t = 0; log(`cartesia ${r.status} -> pindah ke kunci cadangan #${ctIdx}`); coba--; continue; }
    if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429)) break;
    await new Promise(x => setTimeout(x, 5000 * (coba + 1)));
  }
  if (!r.ok) throw new Error(`Cartesia gagal (${r.status}): ` + (await r.text()).slice(0, 300));
  fs.writeFileSync(wav, Buffer.from(await r.arrayBuffer()));
  const c = await run('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-ac', '1', '-ar', '44100', '-b:a', '192k', ke]);
  if (c.code !== 0) throw new Error('konversi suara Cartesia gagal: ' + c.err.slice(-200));
  log('cartesia:', voice, emosi, teks.length, 'karakter');
}

// PREVIEW RINGAN buat diputar di app (HP lewat Tailscale lambat kalau muter file asli ~6 Mbps):
// output/<judul>/pv/<video>.mp4 = 540p 30fps ~0.5 Mbps faststart (HP lewat Funnel: 720p60 masih nge-buffer). File asli tetap utuh (dipakai buat download/upload).
async function buatPreview(maks = 99) {
  const OUT = path.join(KIT, '..', 'output'); let n = 0;
  let isi; try { isi = fs.readdirSync(OUT); } catch { return; }
  for (const f of isi) {
    if (n >= maks) break;
    const p = path.join(OUT, f); let v;
    try { if (!fs.statSync(p).isDirectory()) continue; v = fs.readdirSync(p).find(x => /\.(mp4|mov|m4v)$/i.test(x)); } catch { continue; }
    if (!v) continue;
    const pvDir = path.join(p, 'pv'), pv = path.join(pvDir, path.parse(v).name + '.mp4');
    if (fs.existsSync(pv)) continue;
    fs.mkdirSync(pvDir, { recursive: true });
    const tmp = path.join(KERJA, 'pv_tmp.mp4');
    const r = await run('ffmpeg', ['-v', 'error', '-y', '-i', path.join(p, v), '-vf', 'fps=30,scale=540:-2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '29', '-maxrate', '650k', '-bufsize', '1300k', '-g', '60',
      '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-movflags', '+faststart', tmp]);
    if (r.code !== 0) { log('preview gagal', f, r.err.slice(-150)); continue; }
    fs.copyFileSync(tmp, pv); fs.rmSync(tmp, { force: true }); n++;
    log('preview:', f, (fs.statSync(pv).size / 1048576).toFixed(1) + ' MB');
  }
}

async function loop() {
  let baru = true;   // panggilan pertama: minta NAS antri-ulang tugas kita yang putus waktu pekerja mati
  for (;;) {
    await laporVoice().catch(() => {});
    try {
      const { tugas } = await api('/api/kerja?nama=' + enc(os.hostname()) + (baru ? '&baru=1' : ''));
      baru = false;
      if (tugas) bersihLama();   // tiap ada tugas: buang folder job > 3 hari
      if (tugas) await proses(tugas).catch(async e => { log('GAGAL', tugas.id, e.stack || e);
        fs.rmSync(path.join(KERJA, tugas.id, 'frames'), { recursive: true, force: true });
        await lapor(tugas.id, 'gagal', '', { pesan: String(e.message || e).slice(0, 400) }); });
      await buatPreview(tugas ? 2 : 99).catch(e => log('preview error', e.message));
    } catch (e) { log('NAS nggak bisa dihubungi:', e.message); }
    await new Promise(r => setTimeout(r, 30e3));
  }
}

// PROJECT (DarDerDor Studio): brain + aturan PANDUAN SAMA buat semua project, MEMORY beda per project (tg.brand.memory = 00_LEBIHFIT/project/<id>/MEMORY.md)
let BRAND = null;
function pasangProject(dir, prompt) {
  if (!BRAND || !BRAND.id) return prompt;
  try { fs.writeFileSync(path.join(dir, 'MEMORY.md'), BRAND.memory || '(memory project masih kosong)'); } catch {}
  if (BRAND.id === 'lebihfit') return 'MEMORY PROJECT: baca juga MEMORY.md (memory project LEBIHFIT).\n\n' + prompt;
  try { if (fs.existsSync(path.join(dir, 'brain', 'produk.md'))) fs.writeFileSync(path.join(dir, 'brain', 'produk.md'), `produk.md LEBIHFIT TIDAK berlaku buat project ini. Fakta brand/produk ada di MEMORY.md (project ${BRAND.nama}).\n`); } catch {}
  return `PROJECT: konten ini buat brand "${BRAND.nama}"${BRAND.akun ? ' (' + BRAND.akun + ')' : ''}, BUKAN @lebihfit. ` +
    'WAJIB baca MEMORY.md dulu: fakta brand, produk, penonton, gaya bahasa, visual, CTA, dan larangan ambil dari situ. ' +
    'Brain (hook/thumbnail/copy) dan aturan teknis PANDUAN tetap dipakai, TAPI semua yang nyebut LEBIHFIT, @lebihfit, Bangfit, produk "Diet Hemat & Gym Pintar", atau tema diet/gym di PANDUAN/brain/contoh diganti sesuai MEMORY.md. ' +
    'Jangan nyebut LEBIHFIT di naskah, judul, caption, teks layar, atau thumbnail. Kalau PANDUAN nyuruh pakai maskot Bangfit dan MEMORY.md nggak nyebut maskot itu, jangan pakai Bangfit (pakai visual lain dari PANDUAN).\n\n' + prompt;
}
async function claude(dir, prompt, label, alat = ['Read', 'Write', 'Edit', 'Glob', 'Grep']) {
  log('claude:', label);
  prompt = require('./otak.js').pasang(dir, prompt, label, log);   // brain konten (hook/thumbnail/copy), lihat otak.js
  prompt = pasangProject(dir, prompt);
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
    // vids.js error waktu dimuat -> SC nggak ada; laporkan (biar Claude benerin), jangan bikin job langsung gagal
    if (!await p.evaluate(() => Array.isArray(window.SC) && window.SC.length > 0).catch(() => false)) salah.add('ERROR JS: window.SC kosong / vids.js gagal dimuat (cek error JS di atas, syntax error, atau T()/fungsi yang dipanggil di luar scene)');
    else for (const t of [1, dur * 0.35, dur * 0.7, dur - 1]) { try { await p.evaluate(t => renderFrame(t), t); await p.screenshot({ path: path.join(dir, `cek_${Math.round(t)}.jpg`), type: 'jpeg', quality: 60 }); } catch (e) { salah.add(`ERROR di detik ${t.toFixed(1)}: ${e.message.split('\n')[0]}`); } }
  } finally { await b.close(); }
  return [...salah];
}

// ---------- backsound + SFX ----------
// Claude milih dari katalog pustaka -> audio.json; divalidasi di sini (file harus ada, waktu masuk durasi, SFX dibatasi)
// ---------- earshot (SFX dari kode + "kuping" buat QC) ----------
let _bank = null;
async function bankEarshot() {
  if (_bank) return _bank;
  const r = await run(PY, ['-m', 'earshot', 'sfx', 'list'], { timeout: 60e3 });
  _bank = r.code !== 0 ? [] : r.out.split('\n').map(l => /^(\S+\/\S+)\s+([\d.]+)\s+([\d.]+)\s+(.*)$/.exec(l.trim())).filter(Boolean)
    .filter(m => !/^(fit|pluck|typing|pro_typing|key)/.test(m[1])).map(m => ({ id: m[1], dur: m[2], peak: m[3], kinds: m[4].split('|')[0].trim() }));
  return _bank;
}
// skor suara video jadi vs 7 film launching pro (loudness, kepadatan SFX, sinkron ke cut, dll) -> disimpan bareng resep
async function cekEarshot(mp4, dir) {
  const r = await run(PY, ['-m', 'earshot', 'critique', mp4, '--out', path.join(dir, 'earshot.json')], { timeout: 6 * 60e3 });
  if (r.code !== 0) { log('earshot critique gagal:', r.err.slice(-200)); return null; }
  fs.writeFileSync(path.join(dir, 'earshot.txt'), r.out);
  const masalah = r.out.split('\n').filter(l => /^\s+\d+\. \[(critical|major)\]/.test(l)).map(l => l.trim().slice(0, 160));
  log('earshot QC:', masalah.length ? masalah.join(' || ') : 'aman');
  return masalah;
}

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
  const bank = opsi.sfx ? await bankEarshot() : [];
  if (bank.length) {
    L.push('', '## SFX buatan earshot (dibikin pakai kode, ukurannya bisa diatur) — id | durasi asli | puncak | jenis',
      'Pakai file "earshot:<id>", boleh tambah "dur" (detik). Untuk earshot, "t" = detik PUNCAK suaranya (whoosh/riser puncaknya pas di pergantian scene).');
    for (const b of bank) L.push(['earshot:' + b.id, b.dur + 's', b.peak + 's', b.kinds].join(' | '));
  }
  fs.writeFileSync(path.join(dir, 'pustaka_audio.md'), L.join('\n'));
  const mau = [opsi.musik && 'satu backsound', opsi.sfx && 'SFX di momen penting'].filter(Boolean).join(' dan ');
  await claude(dir, `Pilih ${mau} buat video ini. Baca kata.txt (timestamp per kata), vids.js (scene), meta.json, lalu pustaka_audio.md. ` +
    (opsi.tema === 'auto' ? 'Tentukan sendiri cocoknya tema gym (latihan, otot, semangat) atau general (tips, edukasi santai, emosional) dari isi naskah. ' : `Tema: ${opsi.tema}. `) +
    `Tulis file audio.json: {"musik": {"file": "<path dari pustaka>", "mulai": <detik mulai di dalam lagu, 0 kalau dari awal>} atau null, ` +
    `"sfx": [{"file": "<path atau earshot:<id>>", "t": <detik di video>, "dur": <opsional, khusus earshot>, "alasan": "<singkat>"}]}. Aturan SFX: 4-10 buah (jangan kebanyakan, hasil cek earshot: video kita kepadatan hit-nya di atas video pro), ` +
    `whoosh/riser buat transisi lebih rapi pakai earshot dengan dur pas, ` +
    ` taruh di pergantian scene / angka / poin penting / kata kunci (pakai waktu dari kata.txt), ` +
    `jarak minimal 1 detik, jangan semua whoosh (variasikan), jangan di detik terakhir. Backsound harus cocok mood naskah dan nggak norak. ` +
    `VO tetap yang utama: jangan pilih SFX yang ramai/panjang buat momen pas VO ngomong. ` + (opsi.instruksi ? ' ' + opsi.instruksi + ' ' : '') + `Hanya tulis audio.json, jangan ubah file lain.`, 'audio');
  const j = JSON.parse(fs.readFileSync(path.join(dir, 'audio.json'), 'utf8'));
  const aman = f => { const p = path.resolve(AUD, String(f || '')); return p.startsWith(path.resolve(AUD) + path.sep) && fs.existsSync(p) ? p : null; };
  // SFX earshot: dirender sekarang, waktu mulai digeser biar PUNCAK-nya jatuh di t
  const adaBank = new Set(bank.map(b => b.id));
  if (Array.isArray(j.sfx)) for (const [i, x] of j.sfx.entries()) {
    const id = /^earshot:(.+)$/.exec(String(x.file || ''))?.[1];
    if (!id) continue; x.file = null;
    if (!adaBank.has(id)) continue;
    const ke = path.join(dir, 'es_' + i + '.wav'), dur = +x.dur > 0.05 && +x.dur <= 8 ? ['--dur', String(+x.dur)] : [];
    const r = await run(PY, ['-m', 'earshot', 'sfx', 'render', id, '-o', ke, ...dur, '--json'], { timeout: 120e3 });
    try { const m = JSON.parse(r.out).meta; x.esFile = ke; x.t = Math.max(0, +x.t - (m.peak_s || 0)); } catch { log('earshot gagal', id, r.err.slice(-150)); }
  }
  const out = { musik: null, sfx: [] };
  if (opsi.musik && j.musik && aman(j.musik.file)) out.musik = { file: aman(j.musik.file), mulai: Math.max(0, +j.musik.mulai || 0) };
  if (opsi.sfx) {
    let akhir = -9;
    for (const x of (Array.isArray(j.sfx) ? j.sfx : []).map(x => ({ file: x.esFile || aman(x.file), t: +x.t })).filter(x => x.file && x.t >= 0 && x.t < dur - 0.5).sort((a, b) => a.t - b.t)) {
      if (x.t - akhir < 0.8 || out.sfx.length >= 11) continue;
      out.sfx.push(x); akhir = x.t;
    }
  }
  fs.writeFileSync(path.join(dir, 'audio_mix.json'), JSON.stringify(out, null, 1));   // buat remix ulang tanpa generate ulang
  return out;
}
// Mix: VO SELALU paling keras (aturan user), tapi backsound & SFX harus KEDENGERAN (user 2026-12-02: "masih terlalu kecil").
// Dulu: musik -30 LUFS + ducking ratio 6 (pas VO ngomong musiknya hilang), SFX puncak -15 dBFS x0.6 -> kekecilan.
// Sekarang: VO dikunci -16 LUFS, musik -23 LUFS lalu turun ~5 dB pas VO ngomong, SFX puncak ~-9 dBFS (tetap 2-3 dB di bawah puncak VO). Lalu master -14 LUFS.
// User 2026-12-04: backsound & SFX kecilin dikit, VO naikin -> VO -14, musik -26, SFX limit 0.25 (~-3 dB).
const MIX = { vo: -14, musik: -26, duckRatio: 2.5, duckThr: 0.05, sfxVol: 1.0, sfxLimit: 0.25 };
function susunMix(frames, vo, bg, sfx, dur, M = MIX) {
  const fa = ['-v', 'error', '-y', '-framerate', '60', '-i', frames, '-i', vo];
  const F = [`[1:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=${M.vo}:TP=-2:LRA=9,aresample=48000` + (bg ? ',asplit=2[vo][key]' : '[vo]')], mix = ['[vo]'];
  if (bg) {
    fa.push('-stream_loop', '-1', ...(bg.mulai ? ['-ss', String(bg.mulai)] : []), '-i', bg.file);
    const fo = Math.max(0, dur - 1.8).toFixed(2);
    F.push(`[2:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=${M.musik}:TP=-6:LRA=8,aresample=48000,afade=t=in:d=0.6,afade=t=out:st=${fo}:d=1.8[m0]`,
      `[m0][key]sidechaincompress=threshold=${M.duckThr}:ratio=${M.duckRatio}:attack=30:release=350[m]`);
    mix.push('[m]');
  }
  sfx.forEach((x, i) => {
    const k = (bg ? 3 : 2) + i, ms = Math.round(x.t * 1000);
    fa.push('-i', x.file);
    F.push(`[${k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${M.sfxVol},alimiter=limit=${M.sfxLimit}:level=0,adelay=${ms}:all=1[s${i}]`);
    mix.push(`[s${i}]`);
  });
  // MASTER: earshot nemu output lama cuma -20.8 LUFS (kalah keras di feed). Dinaikin ke -14 LUFS, true peak -1.5 dB.
  // Balance mix nggak berubah -> VO tetap paling keras.
  const MASTER = 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000';
  if (mix.length === 1) { const f0 = F[0].replace(/\[vo\]$/, '') + ',' + MASTER + '[a]'; return { fa, fb: ['-filter_complex', f0, '-map', '0:v', '-map', '[a]'] }; }
  F.push(`${mix.join('')}amix=inputs=${mix.length}:duration=first:normalize=0,alimiter=limit=0.97:level=0,${MASTER}[a]`);
  return { fa, fb: ['-filter_complex', F.join(';'), '-map', '0:v', '-map', '[a]'] };
}

async function proses(tg) {
  BRAND = tg.brand || null; if (BRAND) log('project:', BRAND.id);
  // carousel / quotes: jalur sendiri (riset jurnal + lukisan + render foto), lihat slide/slide.js
  if (tg.jenis === 'carousel' || tg.jenis === 'quotes') {
    if (sisaGB() < 1) throw new Error(`Disk penuh: sisa ${sisaGB().toFixed(1)} GB di ${path.parse(KERJA).root}`);
    return require('./slide/slide.js').prosesSlide(tg, { claude, lapor, log, run, NAS, KIT, CHROME, KERJA });
  }
  // video iklan (antrian ads): jalur sendiri, lihat iklan/iklan.js
  if (tg.jenis === 'iklan') return require('./iklan/iklan.js').prosesIklan(tg, { claude, lapor, log, run, NAS, KIT, CHROME, KERJA, PY, durasi, rapatkanJeda, suaraCartesia, CT_ANDI,
    siapkanHalaman, cekHalaman, pilihAudio, susunMix, sejajarkan, unduh, sisaGB, MIN_GB, cekEarshot });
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
    const vo = { naskah: 'perbaiki', voice: 'ct:' + CT_ANDI, emosi: 'excited', ...(tg.vo || {}) }, E = EMOSI[vo.emosi] || EMOSI.excited;
    if (vo.naskah === 'persis') {
      // samain persis: kalimat sumber dipakai apa adanya, Claude cuma benerin salah dengar Whisper (Jim -> gym, ototlo -> otot lo)
      await lapor(id, 'proses', 'rapikan naskah (persis)');
      await claude(dir, `Baca bahan.md bagian "Narasi sumber" (transkrip Whisper, ada timestamp). Tulis file naskah.txt berisi kalimat narasi itu PERSIS SAMA urutan dan kata-katanya, ` +
        `tanpa timestamp dan tanpa baris "bahasa:". Yang BOLEH diubah cuma salah dengar/salah ketik transkrip yang jelas (misal "Jim" -> "gym", "ototlo" -> "otot lo", "Plisthenik" -> "calisthenic") dan tanda baca. ` +
        `JANGAN menambah, mengurangi, menyusun ulang, atau mengganti gaya kalimat. Angka tulis pakai huruf kalau dibaca (misal "1-5" -> "satu sampai lima"). ` +
        `Emosi suara yang dipilih user = ${E.naskah} Sesuaikan TANDA BACA saja dengan emosi itu (titik / tanda seru / koma), kata-katanya tetap. Jangan pakai "..." (bikin jeda panjang). Hanya tulis naskah.txt.`, 'persis');
    } else {
      await lapor(id, 'proses', 'Claude nulis naskah');
      await claude(dir, `Baca PANDUAN.md (bagian naskah.txt) dan bahan.md. Narasi sumber adalah video orang lain dari ${nar.url}. ` +
        `Tulis file naskah.txt: naskah narasi @lebihfit yang ORISINAL berdasarkan topik/isi sumber itu (jangan menyalin kalimatnya), ikuti catatan user kalau ada. ` +
        `Emosi suara yang dipilih user = ${E.naskah} Tulis naskahnya BENERAN dengan emosi itu (pilihan kata, ritme, tanda baca), karena suara AI bacanya ngikutin teks. ` +
        `Jangan pakai "..." (bikin jeda panjang). Kalau sumbernya bukan topik fitness/kesehatan, cari sudut pandang fitness yang nyambung. Hanya tulis naskah.txt, jangan buat file lain.`, 'naskah');
    }
    if (!fs.existsSync(path.join(dir, 'naskah.txt'))) throw new Error('Claude nggak nulis naskah.txt');
    if (vo.voice.startsWith('vb:')) vo.voice = 'ct:' + CT_ANDI;   // job lama (Voicebox sudah dihapus) -> Andi
    if (vo.voice.startsWith('ct:')) {
      await lapor(id, 'proses', 'bikin suara (Cartesia: ' + (vo.nama || 'Andi').split(' · ')[0] + ', ' + vo.emosi + ')');
      await suaraCartesia(vo.voice.slice(3), fs.readFileSync(path.join(dir, 'naskah.txt'), 'utf8').trim(), narasi, vo.emosi);
    } else {
      await lapor(id, 'proses', 'bikin suara AI');
      const r = await run(PY, ['-m', 'edge_tts', '--voice', vo.voice.slice(5) || SUARA, ...E.edge, '-f', path.join(dir, 'naskah.txt'), '--write-media', narasi]);
      if (r.code !== 0) throw new Error('edge-tts gagal: ' + r.err.slice(-200));
    }
    log('jeda dirapetin:', (await rapatkanJeda(narasi)).toFixed(2), 'detik dibuang');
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

  await lapor(id, 'proses', 'cek suara (earshot)');
  await cekEarshot(mp4, dir).catch(e => log('earshot error', e.message));

  // upload ke output NAS + simpan resep scene
  await lapor(id, 'proses', 'upload ke output');
  for (const [f, n] of [[mp4, nama + '.mp4'], [path.join(dir, 'thumb.jpg'), nama + '.jpg']]) {
    const r = await fetch(`${NAS}/api/upload?ke=output&folder=${enc(nama)}&nama=${enc(n)}`, { method: 'POST', body: fs.readFileSync(f) });
    if (!r.ok) throw new Error('upload gagal ' + n);
  }
  const resep = path.join(KIT, 'hasil', nama); fs.mkdirSync(resep, { recursive: true });
  for (const f of ['vids.js', 'keys.json', 'thumb.js', 'meta.json', 'naskah.txt', 'words.js', 'bahan.md', 'audio.json', 'earshot.txt', 'earshot.json', 'otak.md']) if (fs.existsSync(path.join(dir, f))) fs.copyFileSync(path.join(dir, f), path.join(resep, f));
  fs.rmSync(frames, { recursive: true, force: true });
  await lapor(id, 'siap', 'selesai', { hasil: nama, pesan: meta.judul || '' });
  log('== selesai', id, '->', nama);
}
