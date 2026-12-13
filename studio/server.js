// DarDerDor Studio (dulu LEBIHFIT Studio) — banyak project/brand dalam 1 tools. Web lokal buat masukin link (raw + referensi opsional), download pakai yt-dlp, lalu analisis.
// Jalankan: node server.js  -> http://localhost:4321
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const RINGAN = require('./ringan'), THUMBS = path.join(__dirname, '.thumbs');   // gzip + ETag + thumbnail kecil (HP lewat Funnel lambat)
const ROOT = path.resolve(__dirname, '..', '..');            // W:\TimACRE_AMARK\DarDerDor Studio
const DIRS = { raw: 'raw', referensi: 'referensi', output: 'output' };
const ANA = path.join(__dirname, 'analisis');                // bahan baca: transkrip + frame per video
const JOBS = path.join(__dirname, 'jobs.json');
const PORT = +process.env.PORT || 4321, HOST = process.env.HOST || '127.0.0.1', PY = process.env.PY || 'py';
const VIDEO = /\.(mp4|mov|webm|mkv|m4v)$/i, AUDIO = /\.(mp3|wav|m4a|aac|ogg|opus|flac)$/i, IMG = /\.(jpe?g|png|webp|gif|svg)$/i;
const MEDIA = f => VIDEO.test(f) || AUDIO.test(f);
const ASET = path.join(ROOT, 'raw', 'aset');          // aset upload (gambar/video/audio/logo) + prompt-nya
const BRIEF = path.join(__dirname, 'brief');           // ringkasan tiap kiriman buat Claude
const IKLAN = require('./iklan.js');
const CHAT = require('./chat.js');
const IKLAN_DIR = path.join(ROOT, 'iklan'), IKLAN_ASET = path.join(IKLAN_DIR, 'aset');   // aset iklan: PDF ebook/kalender/daftar belanja, foto before/after, rekaman tools
const isIklan = j => j.jenis === 'iklan';
const TIPE = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.flac': 'audio/flac', '.mov': 'video/quicktime', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8' };

// ---------- PROJECT / BRAND (USER 2026-12-09: rebrand jadi DarDerDor Studio, tiap brand punya antrian + output sendiri) ----------
// studio/brand.json = daftar brand; job.brand = id brand (job lama tanpa brand = lebihfit);
// output/<folder> & referensi/<file> tetap di folder bersama, brand-nya dicatat di studio/brand_output.json
//   (kunci "<folder output>" / "referensi/<file>"; tanpa catatan = lebihfit).
// USER: brain + rules (PANDUAN) SAMA buat semua project, MEMORY beda per project -> DarDerDor Studio/project/<id>/MEMORY.md (di luar repo).
const BRANDF = path.join(__dirname, 'brand.json'), BRAND_OUT = path.join(__dirname, 'brand_output.json'), BRAND0 = 'lebihfit';
const WARNA = ['#C6F432', '#3DE0F2', '#FF7AB6', '#FFA53D', '#B79CFF', '#FFD93D'];
let brands = (() => { try { const b = JSON.parse(fs.readFileSync(BRANDF, 'utf8')); if (Array.isArray(b) && b.some(x => x.id === BRAND0)) return b; } catch {}
  return [{ id: BRAND0, nama: 'LEBIHFIT', akun: '@lebihfit', warna: WARNA[0], dibuat: new Date().toISOString(),
  }]; })();
const PROJ = path.join(ROOT, 'project'), memFile = id => path.join(PROJ, id, 'MEMORY.md');
const bacaMem = id => { try { return fs.readFileSync(memFile(id), 'utf8'); } catch { return ''; } };
function tulisMem(id, t) { fs.mkdirSync(path.join(PROJ, id), { recursive: true }); fs.writeFileSync(memFile(id), String(t || '').slice(0, 20000)); }
if (!fs.existsSync(memFile(BRAND0))) try { tulisMem(BRAND0, '# Memory project LEBIHFIT\n\nAkun @lebihfit: konten diet & gym, maskot Bangfit.\nProduk: ebook + tools "Diet Hemat & Gym Pintar" 99rb (detail lengkap di brain/produk.md).\n'); } catch (e) { console.log('memory gagal', e.message); }
const daftarBrand = () => brands.map(b => ({ ...b, memory: bacaMem(b.id) }));
const saveBrand = () => fs.writeFileSync(BRANDF, JSON.stringify(brands, null, 1));
if (!fs.existsSync(BRANDF)) try { saveBrand(); } catch {}
const pilihBrand = id => brands.some(b => b.id === id) ? id : BRAND0;
const jb = j => pilihBrand(j.brand);
const brandInfo = id => { const b = brands.find(x => x.id === id) || brands[0]; return { id: b.id, nama: b.nama, akun: b.akun || '', memory: bacaMem(b.id), memoryFile: 'project/' + b.id + '/MEMORY.md' }; };
const bacaBO = () => { try { return JSON.parse(fs.readFileSync(BRAND_OUT, 'utf8')); } catch { return {}; } };
function tagBrand(kunci, brand) { if (!kunci) return; const t = bacaBO(); if (brand === BRAND0) { if (!(kunci in t)) return; delete t[kunci]; } else t[kunci] = brand; fs.writeFileSync(BRAND_OUT, JSON.stringify(t, null, 1)); }

let jobs = []; try { jobs = JSON.parse(fs.readFileSync(JOBS, 'utf8')); } catch {}
const save = () => fs.writeFileSync(JOBS, JSON.stringify(jobs, null, 1));
// server restart di tengah download/analisis -> proses itu hilang; tandai gagal biar bisa diulang/dihapus (dulu nyangkut "jalan" selamanya)
for (const j of jobs) if (j.status === 'jalan') {
  for (const i of j.items || []) if (!['siap', 'gagal'].includes(i.status)) { i.status = 'gagal'; i.error = 'terputus (server restart)'; }
  j.status = 'sebagian gagal'; if (j.video && j.video.status === 'menunggu bahan') j.video = { status: 'gagal', pesan: 'terputus (server restart)' };
}
save();
fs.mkdirSync(ANA, { recursive: true }); fs.mkdirSync(ASET, { recursive: true }); fs.mkdirSync(BRIEF, { recursive: true }); fs.mkdirSync(IKLAN_ASET, { recursive: true });

function run(cmd, args, onLine) {
  return new Promise(res => {
    const p = spawn(cmd, args, { windowsHide: true });
    let tail = '';
    const h = d => { tail = (tail + d).slice(-4000); onLine && onLine(String(d)); };
    p.stdout.on('data', h); p.stderr.on('data', h);
    p.on('close', code => res({ code, tail }));
    p.on('error', e => res({ code: -1, tail: String(e) }));
  });
}

// file buatan Docker (root) kadang nggak kelihatan dari Windows/SMB -> longgarkan izin
function bukaIzin(dir) {
  if (process.platform === 'win32') return;
  let own; try { own = fs.statSync(dir); } catch { return; }          // pemilik folder (akun NAS user) -> dipakai juga buat file baru
  for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); try { const folder = fs.statSync(p).isDirectory(); fs.chownSync(p, own.uid, own.gid); fs.chmodSync(p, folder ? 0o777 : 0o666); if (folder && dir === path.join(ROOT, 'output')) bukaIzin(p); } catch (e) { console.log('izin gagal', p, e.message); } }
}
// output/<judul>/<judul>.mp4 + .jpg  — nama folder dari judul, aman buat Windows
const namaJudul = n => String(n || 'video').replace(/[<>:"/\\|?*\x00-\x1f]+/g, '').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 90) || 'video';
// daftar video di output: tiap subfolder 1 video (+ file lama yang masih lepas di output/)
// tanda "sudah diupload" per folder output (cuma tampilan, file nggak dipindah): studio/tandai.json
const TANDA = path.join(__dirname, 'tandai.json');
const bacaTanda = () => { try { return JSON.parse(fs.readFileSync(TANDA, 'utf8')); } catch { return {}; } };
// caption.txt di folder output (carousel/quotes/video); bagian "(catatan internal" nggak ikut
const bacaCaption = p => { try { return fs.readFileSync(path.join(p, 'caption.txt'), 'utf8').split('\n---\n(catatan internal')[0].trim(); } catch { return ''; } };
// versi thumbnail (mtime) -> dipasang di URL gambar biar browser nggak nahan gambar lama (Cache-Control max-age 1 hari)
const mtimeOf = f => { try { return Math.round(fs.statSync(f).mtimeMs); } catch { return 0; } };
function daftarOutput() {
  const tanda = bacaTanda();
  const dir = path.join(ROOT, 'output'), L = [];
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f); let st; try { st = fs.statSync(p); } catch { continue; }
    if (st.isDirectory()) {
      const isi = fs.readdirSync(p), v = isi.find(x => VIDEO.test(x));
      if (!v) {   // carousel / quotes: folder isi 01.jpg, 02.jpg, ... + caption.txt
        const S = isi.filter(x => IMG.test(x)).sort(); if (!S.length) continue;
        const caption = bacaCaption(p);
        let ik = null; if (isi.includes('iklan.json')) try { ik = JSON.parse(fs.readFileSync(path.join(p, 'iklan.json'), 'utf8')); } catch {}   // iklan gambar statis
        L.push({ name: f + '/' + S[0], judul: f, ...(ik ? { jenis: 'iklan', iklan: ik } : { jenis: S.length > 1 ? 'carousel' : 'quotes' }), slides: S.map(x => f + '/' + x), caption, uploaded: !!tanda[f], thumb: f + '/' + S[0], tv: mtimeOf(path.join(p, S[0])),
          size: S.reduce((n, x) => n + fs.statSync(path.join(p, x)).size, 0), mtime: fs.statSync(path.join(p, S[0])).mtimeMs });
        continue;
      }
      const base = path.parse(v).name, th = ['.jpg', '.png', '.webp'].map(e => base + e).find(t => isi.includes(t)) || isi.find(x => IMG.test(x));
      let iklan = null; if (isi.includes('iklan.json')) try { iklan = JSON.parse(fs.readFileSync(path.join(p, 'iklan.json'), 'utf8')); } catch {}
      const pv = isi.includes('pv') && fs.existsSync(path.join(p, 'pv', base + '.mp4')) ? f + '/pv/' + base + '.mp4' : null;   // versi ringan buat diputar di HP
      L.push({ name: f + '/' + v, judul: f, pv, caption: bacaCaption(p), uploaded: !!tanda[f], ...(iklan ? { jenis: 'iklan', iklan } : {}), thumb: th ? f + '/' + th : null, tv: th ? mtimeOf(path.join(p, th)) : 0, size: fs.statSync(path.join(p, v)).size, mtime: fs.statSync(path.join(p, v)).mtimeMs });
    } else if (VIDEO.test(f)) {
      const base = path.parse(f).name, th = ['.jpg', '.png', '.webp'].map(e => base + e).find(t => fs.existsSync(path.join(dir, t)));
      L.push({ name: f, thumb: th || null, size: st.size, mtime: st.mtimeMs });
    }
  }
  const bo = bacaBO(); for (const v of L) v.brand = pilihBrand(bo[v.judul || v.name]);
  return L.sort((a, b) => b.mtime - a.mtime);
}

async function download(job, item) {
  item.status = 'download'; save();
  const dir = path.join(ROOT, DIRS[item.folder]);
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const before = new Set(fs.readdirSync(dir));
  const r = await run(PY, ['-m', 'yt_dlp', '--no-playlist', '--restrict-filenames',
    '-S', 'res:1080,ext:mp4:m4a', '--merge-output-format', 'mp4', '--match-filter', 'duration<=900', '--match-filter', '!duration',
    '-o', path.join(dir, `${stamp}_%(extractor_key)s_%(id)s.%(ext)s`),
    '-o', 'infojson:' + path.join(ANA, '%(extractor_key)s_%(id)s'), '--write-info-json',
    '--write-thumbnail', '--convert-thumbnails', 'jpg', '--print', 'after_move:filepath', '--no-simulate',
    ...(/instagram\.com/.test(item.url) && cookieFile() ? ['--cookies', cookieFile()] : []),
    item.url]);
  // MEDIA, bukan cuma VIDEO: post foto/slideshow TikTok cuma ngasih audio (.mp3) -> tetap dipakai sebagai narasi
  let got = fs.readdirSync(dir).filter(f => !before.has(f) && MEDIA(f)).sort((a, b) => VIDEO.test(b) - VIDEO.test(a));
  if (!got.length && r.code === 0) {                 // sudah pernah didownload -> pakai file yang ada
    const p = r.tail.split(/\r?\n/).map(l => l.trim()).filter(l => MEDIA(l) && fs.existsSync(l)).pop()
      || (/\[download\] (.+?) has already been downloaded/.exec(r.tail) || [])[1];
    if (p && fs.existsSync(p) && path.dirname(path.resolve(p)) === path.resolve(dir)) got = [path.basename(p)];
  }
  // cadangan IG: kalau yt-dlp gagal, coba gallery-dl (pakai cookies kalau ada), thumbnail dari frame pertama
  if ((r.code !== 0 || !got.length) && /instagram.com/.test(item.url)) {
    const ck = cookieFile();
    await run(PY, ['-m', 'gallery_dl', '-D', dir, '-f', `${stamp}_Instagram_{shortcode}_{num}.{extension}`, '--filter', "extension in ('mp4', 'mov', 'webm')", ...(ck ? ['--cookies', ck] : []), item.url]);
    got = fs.readdirSync(dir).filter(f => !before.has(f) && VIDEO.test(f));
    for (const f of got) { const jpg = path.join(dir, path.parse(f).name + '.jpg'); if (!fs.existsSync(jpg)) await run('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, f), '-frames:v', '1', '-q:v', '3', jpg]); }
    if (got.length) r.code = 0;
  }
  if (r.code !== 0 || !got.length) { item.status = 'gagal'; item.error = r.tail.split('\n').filter(l => /ERROR/.test(l)).join('\n') || r.tail.slice(-600); save(); return; }
  item.file = got[0];
  await analisa(item, dir);
}

async function analisa(item, dir) {
  item.status = 'analisis'; save();
  bukaIzin(dir);
  const out = path.join(ANA, path.parse(item.file).name);
  if (item.pakaiAda && fs.existsSync(path.join(out, 'transkrip.txt'))) { item.status = 'siap'; save(); return; }
  await run(PY, [path.join(__dirname, 'analyze.py'), path.join(dir, item.file), out]);
  // ringkas info.json (judul, caption, akun) ke folder analisis
  try {
    const id = item.file.replace(/^\d{8}_/, '').replace(/\.[^.]+$/, '');
    const j = JSON.parse(fs.readFileSync(path.join(ANA, id + '.info.json'), 'utf8'));
    fs.appendFileSync(path.join(out, 'info.txt'), `url: ${item.url}\njudul: ${j.title || ''}\nakun: ${j.uploader || j.channel || ''}\ncaption: ${j.description || ''}\n`);
    fs.unlinkSync(path.join(ANA, id + '.info.json'));
  } catch {}
  item.status = 'siap'; save();
}

// satu antrian global: download + Whisper jalan satu per satu (RAM NAS cuma 4 GB)
let queue = Promise.resolve();
function processJob(job) {
  queue = queue.then(async () => {
    for (const it of job.items) {
      if (it.upload) { it.file = it.upload; await analisa(it, path.join(ROOT, DIRS[it.asal || it.folder])); } else await download(job, it);
      if (it.status === 'siap' && it.kode) fs.appendFileSync(ARSIP, it.kode + '\n');
      if (it.status === 'siap' && it.folder === 'referensi' && it.file) try { tagBrand('referensi/' + it.file, jb(job)); } catch (e) { console.log('tag referensi gagal', e.message); }
    }
    job.status = job.items.every(i => i.status === 'siap') ? 'siap' : 'sebagian gagal';
    if (job.video) { const nar = job.items.find(i => i.folder === 'raw'); job.video = nar && nar.status === 'siap' ? { status: 'antri' } : { status: 'gagal', pesan: 'narasi gagal didownload/dibaca' }; }
    save(); tulisBrief(job);
  }).catch(e => console.log('job error', e));
}

// ---------- PANTAU AKUN IG (reels baru otomatis masuk referensi) ----------
const PANTAU = path.join(__dirname, 'pantau.json'), ARSIP = path.join(__dirname, 'pantau_arsip.txt');
const COOKDIR = path.join(__dirname, '..', '.cookies');
let pantau = { intervalJam: 6, akun: [{ nama: 'lebihfit' }] };
try { pantau = JSON.parse(fs.readFileSync(PANTAU, 'utf8')); } catch {}
const savePantau = () => fs.writeFileSync(PANTAU, JSON.stringify(pantau, null, 1));
function cookieFile() {
  try { const f = fs.readdirSync(COOKDIR).find(f => /\.txt$/i.test(f)); return f ? path.join(COOKDIR, f) : null; } catch { return null; }
}
const arsip = () => { try { return new Set(fs.readFileSync(ARSIP, 'utf8').split(/\s+/).filter(Boolean)); } catch { return new Set(); } };
const antriKode = () => new Set(jobs.flatMap(j => j.items).filter(i => i.kode && /antri|download|analisis/.test(i.status)).map(i => i.kode));

async function cekAkun(a) {
  const ck = cookieFile();
  a.terakhir = new Date().toISOString();
  if (!ck) { a.status = 'gagal'; a.pesan = 'File cookies belum ada di _kit/.cookies'; savePantau(); return; }
  a.status = 'cek'; a.pesan = ''; savePantau();
  // gallery-dl -j = daftar semua post + metadata (JSON), tanpa download
  const out = await new Promise(res => { let s = ''; const p = spawn(PY, ['-m', 'gallery_dl', '-j', '--cookies', ck, `https://www.instagram.com/${a.nama}/reels/`], { windowsHide: true });
    p.stdout.on('data', d => s += d); p.on('close', () => res(s)); p.on('error', e => res(String(e))); });
  const kode = [...new Set([...out.matchAll(/"(?:post_)?shortcode":\s*"([A-Za-z0-9_-]+)"/g)].map(m => m[1]))];
  if (!kode.length) { const err = /"message":\s*"([^"]+)"/.exec(out); a.status = 'gagal'; a.pesan = err ? err[1] : 'Nggak ada reels kebaca (cookies kedaluwarsa?)'; savePantau(); return; }
  const sudah = arsip(), jalan = antriKode(), baru = kode.filter(k => !sudah.has(k) && !jalan.has(k));
  a.total = kode.length; a.baru = baru.length; a.status = 'ok'; a.pesan = baru.length ? `${baru.length} reels baru masuk antrian` : 'Nggak ada reels baru'; savePantau();
  if (baru.length) {
    const job = { id: Date.now().toString(36), dibuat: new Date().toISOString(), catatan: `Pantau otomatis @${a.nama}`, status: 'jalan', brand: pilihBrand(a.brand),
      items: baru.reverse().map(k => ({ folder: 'referensi', url: `https://www.instagram.com/reel/${k}/`, kode: k, status: 'antri' })) };
    jobs.push(job); save(); processJob(job);
  }
}
let cekJalan = false;
async function cekSemua(paksa) {
  if (cekJalan) return; cekJalan = true;
  try { for (const a of pantau.akun) if (paksa || !a.terakhir || Date.now() - Date.parse(a.terakhir) >= pantau.intervalJam * 3600e3) await cekAkun(a); }
  finally { cekJalan = false; }
}
setInterval(() => cekSemua(false), 15 * 60e3);            // tiap 15 menit lihat apakah sudah waktunya
setTimeout(() => cekSemua(false), 20e3);

function listFiles() {
  const o = {};
  for (const [k, d] of Object.entries(DIRS)) {
    if (k === 'output') { o.output = daftarOutput().map(v => ({ ...v, frames: false, transkrip: '', audio: false })); continue; }
    const dir = path.join(ROOT, d);
    const bo = bacaBO();
    o[k] = fs.readdirSync(dir).filter(MEDIA).map(f => {
      const st = fs.statSync(path.join(dir, f)), an = path.join(ANA, path.parse(f).name);
      let transkrip = ''; try { transkrip = fs.readFileSync(path.join(an, 'transkrip.txt'), 'utf8'); } catch {}
      const base = path.parse(f).name, thumb = ['.jpg', '.png', '.webp'].map(e => base + e).find(t => fs.existsSync(path.join(dir, t))) || null;
      return { name: f, ...(k === 'referensi' ? { brand: pilihBrand(bo['referensi/' + f]) } : {}), size: st.size, mtime: st.mtimeMs, frames: fs.existsSync(path.join(an, 'frames.jpg')), transkrip, thumb, audio: AUDIO.test(f) };
    }).sort((a, b) => b.mtime - a.mtime);
  }
  o.aset = fs.readdirSync(ASET).filter(f => !/\.prompt\.txt$/.test(f)).map(f => {
    let prompt = ''; try { prompt = fs.readFileSync(path.join(ASET, f + '.prompt.txt'), 'utf8'); } catch {}
    const st = fs.statSync(path.join(ASET, f));
    return { name: f, size: st.size, mtime: st.mtimeMs, prompt, jenis: IMG.test(f) ? 'gambar' : AUDIO.test(f) ? 'audio' : VIDEO.test(f) ? 'video' : 'file' };
  }).sort((a, b) => b.mtime - a.mtime);
  return o;
}

// brief per kiriman: narasi, referensi, aset + prompt, catatan (dibaca Claude waktu bikin video)
// pilihan suara: asli = pakai audio sumber apa adanya (sumber 'upload'); ulang = Claude tulis naskah baru + edge-tts (sumber 'link')
function pilihSuara(s, bawaan) { const sumber = s === 'asli' ? 'upload' : s === 'ulang' ? 'link' : bawaan; return { sumber, suara: sumber === 'upload' ? 'asli' : 'ulang' }; }
// backsound + SFX dari pustaka audio/ (cuma buat VO baru): { musik, sfx, tema: auto|gym|general }
// VO baru: naskah 'perbaiki' (Claude tulis ulang pakai PANDUAN) / 'persis' (kalimat sumber apa adanya, cuma benerin salah dengar Whisper)
// voice: 'ct:<id voice Cartesia>' (default Andi) atau 'edge:<nama>' (edge-tts, cadangan). 'vb:' = Voicebox lama (sudah dihapus, worker ganti ke Andi)
function pilihVO(v, suara) { if (suara !== 'ulang') return null; v = v || {}; const voice = String(v.voice || ''); return { naskah: v.naskah === 'persis' ? 'persis' : 'perbaiki', emosi: ['excited', 'datar', 'marah'].includes(v.emosi) ? v.emosi : 'excited', voice: /^(ct|vb|edge):[\w.-]{1,100}$/.test(voice) ? voice : 'ct:04b567df-2923-4b0c-896b-4b7df0a07e1a', nama: String(v.nama || '').slice(0, 100) }; }
// daftar voice yang dilaporkan pekerja PC (Voicebox jalannya di PC) -> buat dropdown Studio
const VOICES = path.join(__dirname, 'voices.json');
let voices = (() => { try { return JSON.parse(fs.readFileSync(VOICES, 'utf8')); } catch { return { list: [], waktu: 0 }; } })();
function pilihAudio(a, suara) { if (!a || suara !== 'ulang' || !(a.musik || a.sfx)) return null; return { musik: !!a.musik, sfx: !!a.sfx, tema: ['gym', 'general'].includes(a.tema) ? a.tema : 'auto' }; }
function tulisBrief(job) {
  const L = ['# Brief ' + job.id, 'dibuat: ' + job.dibuat, 'status: ' + job.status, 'jenis: ' + (job.jenis || 'video') + (job.jenis === 'carousel' ? ' (' + (job.slide || 'auto') + ' slide)' : ''), '', '## Catatan', job.catatan || '-', ''];
  const nar = job.items.find(i => i.folder === 'raw');
  L.push('## Narasi');
  if (nar) {
    L.push('sumber: ' + (nar.upload ? 'upload ' + (AUDIO.test(nar.upload) ? 'audio' : 'video') : 'link ' + nar.url));
    L.push('suara: ' + (nar.suara === 'asli' ? 'audio asli dari sumber' : nar.suara === 'ulang' ? 'VO baru (naskah ditulis ulang + suara AI)' : '-'));
    if (job.vo) L.push('vo: naskah ' + job.vo.naskah + ', emosi ' + (job.vo.emosi || 'excited') + ', voice ' + (job.vo.nama || job.vo.voice));
    if (job.audio) L.push('audio: ' + [job.audio.musik && 'backsound', job.audio.sfx && 'sfx'].filter(Boolean).join(' + ') + ' (tema ' + job.audio.tema + ')');
    L.push('file: raw/' + (nar.file || '(' + nar.status + ')'));
    if (nar.file) L.push('analisis: _kit/studio/analisis/' + path.parse(nar.file).name + '/ (transkrip.txt, frames.jpg, info.txt)');
  } else L.push('-');
  L.push('', '## Referensi');
  const refs = job.items.filter(i => i.folder === 'referensi');
  for (const r of refs) L.push('- ' + r.url + ' -> referensi/' + (r.file || '(' + r.status + ')'));
  if (!refs.length) L.push('-');
  L.push('', '## Aset');
  for (const a of job.aset || []) L.push('- raw/aset/' + a.file, '  prompt: ' + (a.prompt || '-'));
  if (!(job.aset || []).length) L.push('-');
  try { fs.writeFileSync(path.join(BRIEF, job.id + '.md'), L.join('\n') + '\n'); } catch (e) { console.log('brief gagal', e.message); }
}
let pekerja = { terakhir: 0, nama: '' };
function bacaAnalisis(file) {
  const an = path.join(ANA, path.parse(file).name), r = { file, transkrip: '', info: '', frames: fs.existsSync(path.join(an, 'frames.jpg')) };
  try { r.transkrip = fs.readFileSync(path.join(an, 'transkrip.txt'), 'utf8'); } catch {}
  try { r.info = fs.readFileSync(path.join(an, 'info.txt'), 'utf8'); } catch {}
  return r;
}
function asetIklan() {
  const L = [];
  const jalan = (d, pre) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.isDirectory()) jalan(path.join(d, f.name), pre + f.name + '/'); else { const st = fs.statSync(path.join(d, f.name)); L.push({ file: pre + f.name, size: st.size, mtime: st.mtimeMs }); } } };
  try { jalan(IKLAN_ASET, ''); } catch {}
  return L;
}
function bahan(job) {
  const B = jb(job);
  if (isIklan(job)) return { id: job.id, jenis: 'iklan', brand: brandInfo(B), iklan: job.iklan, vo: job.vo || null, aset: asetIklan(),
    outputSebelumnya: daftarOutput().filter(v => v.jenis === 'iklan' && v.brand === B).reverse().slice(-6).map(v => ({ file: v.judul, thumb: v.thumb })) };
  const nar = job.items.find(i => i.folder === 'raw');
  const refDir = path.join(ROOT, 'referensi'), outDir = path.join(ROOT, 'output');
  return {
    id: job.id, brand: brandInfo(B), catatan: job.catatan, dibuat: job.dibuat, audio: job.audio || null, vo: job.vo || null, jenis: job.jenis || 'video', slide: job.slide || 'auto',
    narasi: nar && nar.file ? { ...bacaAnalisis(nar.file), sumber: nar.sumber || (nar.upload ? 'upload' : 'link'), url: nar.url, audio: AUDIO.test(nar.file), folder: nar.asal || 'raw' } : null,
    referensiJob: job.items.filter(i => i.folder === 'referensi' && i.file).map(i => bacaAnalisis(i.file)),
    referensiSemua: (bo => fs.readdirSync(refDir).filter(f => MEDIA(f) && pilihBrand(bo['referensi/' + f]) === B))(bacaBO()).slice(-12).map(bacaAnalisis),   // referensi cuma dari project ini
    aset: (job.aset || []).map(a => ({ ...a, jenis: IMG.test(a.file) ? 'gambar' : AUDIO.test(a.file) ? 'audio' : VIDEO.test(a.file) ? 'video' : 'file' })),
    outputSebelumnya: daftarOutput().filter(v => v.brand === B).reverse().map(v => ({ file: v.judul || v.name, thumb: v.thumb })),
  };
}
const namaAman = n => String(n || 'file').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '').slice(-80) || 'file';

function sendFile(req, res, file, type, w) {
  if (/html|javascript|manifest|svg/.test(type)) return RINGAN.fileTeks(req, res, file, type);      // teks: gzip + ETag (304 kalau sama)
  if (w && /^image\//.test(type)) return RINGAN.kecil(THUMBS, file, w, k => sendFile(req, res, k || file, k ? 'image/jpeg' : type));   // ?w=480 -> thumbnail kecil
  fs.stat(file, (err, st) => {
    if (err) { res.writeHead(404); return res.end(); }
    if (/^image\//.test(type) && RINGAN.sama(req, res, st, { 'Cache-Control': 'private, max-age=86400' })) return;
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    res.setHeader('Cache-Control', /html|javascript|manifest/.test(type) ? 'no-cache' : 'private, max-age=86400');   // HP via Tailscale: thumbnail/video nggak diunduh ulang
    if (m) {
      const s = m[1] ? +m[1] : 0, e = m[2] ? +m[2] : st.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': e - s + 1 });
      fs.createReadStream(file, { start: s, end: e }).pipe(res);
    } else { res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' }); fs.createReadStream(file).pipe(res); }
  });
}
const safeJoin = (base, name) => { const p = path.resolve(base, name); return p.startsWith(base + path.sep) ? p : null; };
const isUrl = s => { try { return /^https?:$/.test(new URL(s).protocol); } catch { return false; } };

// ---------- LOGIN buat akses publik (Tailscale Funnel) ----------
// Request lewat Funnel (dari internet) bawa header Tailscale-Funnel-Request -> wajib login password (studio/akses.txt, JANGAN di-commit).
// Akses dari WiFi rumah / tailnet / pekerja PC nggak lewat Funnel -> tetap tanpa login.
const crypto = require('crypto'), AKSES = path.join(__dirname, 'akses.txt');
const sandi = () => { try { return fs.readFileSync(AKSES, 'utf8').trim(); } catch { return ''; } };
const tokenDari = s => crypto.createHash('sha256').update('lebihfit|' + s).digest('hex');
const kukis = req => Object.fromEntries(String(req.headers.cookie || '').split(/;\s*/).filter(x => x.includes('=')).map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const lewatFunnel = req => !!req.headers['tailscale-funnel-request'];
const sudahLogin = req => { const s = sandi(); if (!s) return false; const t = kukis(req).lf || '', ok = tokenDari(s); return t.length === ok.length && crypto.timingSafeEqual(Buffer.from(t), Buffer.from(ok)); };
const gagalLogin = {};
function cekLogin(req, res, u, json) {
  if (u.pathname === '/api/login' && req.method === 'POST') {
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d = {}; try { d = JSON.parse(b); } catch {}
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(), g = gagalLogin[ip] || [0, 0], s = sandi();
      if (g[0] >= 5 && Date.now() - g[1] < 60e3) return json({ ok: 0, error: 'Kebanyakan salah, tunggu 1 menit.' }, 429);
      if (!s) return json({ ok: 0, error: 'Password belum diatur di server (studio/akses.txt).' }, 403);
      if (String(d.pass || '') === s) { delete gagalLogin[ip]; res.setHeader('Set-Cookie', `lf=${tokenDari(s)}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`); return json({ ok: 1 }); }
      gagalLogin[ip] = [g[0] + 1, Date.now()]; json({ ok: 0, error: 'Password salah.' }, 401);
    }); return true;
  }
  if (u.pathname === '/api/logout' && req.method === 'POST') { res.setHeader('Set-Cookie', 'lf=; Path=/; Max-Age=0'); json({ ok: 1 }); return true; }
  if (!lewatFunnel(req) || sudahLogin(req)) return false;
  if (u.pathname === '/' || u.pathname === '/sw.js' || u.pathname.startsWith('/app/')) return false;   // halaman + logo boleh (layar login)
  json({ error: 'login', login: 1 }, 401); return true;
}

const IG = require('./ig.js')({ ROOT, daftarOutput, sendFile });   // Instagram: posting dari output + auto-balas komen -> DM
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const json = (o, c = 200) => RINGAN.teks(req, res, JSON.stringify(o), 'application/json', c);   // gzip + ETag: polling yang datanya sama = 304
  if (IG.rutePublik(req, res, u, json)) return;   // webhook/callback/file buat Meta (tanpa login, dicek tanda tangan)
  if (cekLogin(req, res, u, json)) return;
  if (IG.rute(req, res, u, json)) return;   // halaman /ig + /api/ig/* (studio/ig.js)
  if (CHAT.route(req, res, u, json)) return;   // tab Chat (studio/chat.js)
  if (u.pathname === '/') return sendFile(req, res, path.join(__dirname, 'index.html'), 'text/html; charset=utf-8');
  if (u.pathname === '/api/files') return json(listFiles());
  if (u.pathname === '/api/tandai' && req.method === 'POST') {          // centang "sudah diupload" di folder output
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const j = path.basename(String(d.judul || '')); if (!j || !fs.existsSync(path.join(ROOT, 'output', j))) return json({ error: 'Folder nggak ketemu' }, 404);
      const t = bacaTanda(); if (d.uploaded) t[j] = new Date().toISOString(); else delete t[j];
      fs.writeFileSync(TANDA, JSON.stringify(t, null, 1)); json({ ok: 1, uploaded: !!t[j] });
    }); return;
  }
  if (u.pathname === '/api/tailscale') return json(ts);
  if (u.pathname === '/sw.js') return sendFile(req, res, path.join(__dirname, 'app', 'sw.js'), 'text/javascript; charset=utf-8');
  { const m = /^\/app\/([\w.-]+)$/.exec(u.pathname);                  // logo + manifest aplikasi HP
    if (m) return sendFile(req, res, path.join(__dirname, 'app', m[1]), { png: 'image/png', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' }[m[1].split('.').pop()] || 'application/octet-stream'); }
  if (u.pathname === '/api/jobs') { return json(jobs.filter(j => isIklan(j) || [...jobs].reverse().filter(x => !isIklan(x) && jb(x) === jb(j)).indexOf(j) < 30).map(j => ({ ...j, brand: jb(j) })).reverse()); }
  if (u.pathname === '/api/brand' && req.method === 'GET') return json({ list: daftarBrand(), warna: WARNA });
  if (u.pathname === '/api/brand' && req.method === 'POST') {          // project/brand: tambah / ubah / hapus / pindahin folder output
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const isi = x => ({ nama: String(x.nama || '').trim().slice(0, 40), akun: String(x.akun || '').trim().slice(0, 60), warna: /^#[0-9a-f]{6}$/i.test(x.warna || '') ? String(x.warna).toUpperCase() :   // USER: warna bebas (kode hex / color picker)
      (WARNA.find(w => !brands.some(b => b.warna === w)) || WARNA[brands.length % WARNA.length]) });
      if (d.aksi === 'tambah') {
        const v = isi(d); if (!v.nama) return json({ error: 'Nama project wajib diisi' }, 400);
        let id = v.nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'brand', i = 2; const id0 = id;
        while (brands.some(x => x.id === id)) id = id0 + '-' + i++;
        brands.push({ id, ...v, dibuat: new Date().toISOString() }); saveBrand();
        tulisMem(id, d.memory != null && String(d.memory).trim() ? d.memory : `# Memory project ${v.nama}\n\nAkun: ${v.akun || '-'}\n\n(Tulis di sini: brand ini jualan apa, penontonnya siapa, gaya bahasa, warna/visual, larangan, link bio/CTA.)\n`);
        return json({ ok: 1, id, list: daftarBrand() });
      }
      const br = brands.find(x => x.id === d.id); if (!br) return json({ error: 'Project nggak ada' }, 404);
      if (d.aksi === 'ubah') { const v = isi({ ...br, ...d, warna: /^#[0-9a-f]{6}$/i.test(d.warna || '') ? d.warna : br.warna }); if (!v.nama) return json({ error: 'Nama project wajib diisi' }, 400); Object.assign(br, v); saveBrand(); if (d.memory != null) tulisMem(br.id, d.memory); return json({ ok: 1, list: daftarBrand() }); }
      if (d.aksi === 'hapus') {
        if (br.id === BRAND0) return json({ error: 'Project utama nggak bisa dihapus' }, 400);
        const nj = jobs.filter(j => jb(j) === br.id).length, no = daftarOutput().filter(v => v.brand === br.id).length;
        if (nj || no) return json({ error: `Masih ada ${nj} antrian + ${no} output di project ini. Hapus / pindahin dulu.` }, 409);
        brands = brands.filter(x => x !== br); saveBrand();
        if (pantau.akun.some(a => a.brand === br.id)) { pantau.akun = pantau.akun.filter(a => a.brand !== br.id); savePantau(); }   // akun pantau project ini ikut berhenti
        return json({ ok: 1, list: daftarBrand() });   // memory project/<id> sengaja nggak dihapus (arsip)
      }
      if (d.aksi === 'pindah' && d.ref) {   // pindahin 1 video referensi ke project lain
        const f = path.basename(String(d.ref)); if (!fs.existsSync(path.join(ROOT, 'referensi', f))) return json({ error: 'File nggak ketemu' }, 404);
        tagBrand('referensi/' + f, br.id); return json({ ok: 1 });
      }
      if (d.aksi === 'pindah') {          // pindahin 1 folder output ke project lain (file nggak dipindah, cuma catatan)
        const j = path.basename(String(d.judul || '')); if (!j || !fs.existsSync(path.join(ROOT, 'output', j))) return json({ error: 'Folder nggak ketemu' }, 404);
        tagBrand(j, br.id); return json({ ok: 1 });
      }
      json({ error: 'aksi nggak dikenal' }, 400);
    }); return;
  }
  if (u.pathname === '/api/open' && req.method === 'POST') { if (process.platform === 'win32') spawn('explorer.exe', [ROOT], { detached: true }); return json({ ok: process.platform === 'win32' ? 1 : 0 }); }
  if (u.pathname === '/api/izin') { const o = {}; for (const d of [ROOT, ...Object.values(DIRS).map(x => path.join(ROOT, x))]) { try { const st = fs.statSync(d); o[d] = { uid: st.uid, gid: st.gid, mode: (st.mode & 0o777).toString(8), isi: fs.readdirSync(d).slice(0, 5).map(f => { const t = fs.statSync(path.join(d, f)); return [f, t.uid, t.gid, (t.mode & 0o777).toString(8)]; }) }; } catch (e) { o[d] = String(e); } } return json(o); }
  if (u.pathname === '/api/restart' && req.method === 'POST') { json({ ok: 1 }); return setTimeout(() => process.exit(0), 300); }   // Docker restart: unless-stopped -> jalan lagi pakai kode terbaru
  if (u.pathname === '/api/pantau' && req.method === 'GET') return json({ ...pantau, cookies: !!cookieFile(), cekJalan });
  if (u.pathname === '/api/pantau' && req.method === 'POST') {
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const nama = String(d.nama || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').split(/[/?]/)[0].toLowerCase();
      if (d.aksi === 'tambah') { if (!/^[a-z0-9._]{1,30}$/.test(nama)) return json({ error: 'Nama akun IG nggak valid' }, 400); if (!pantau.akun.some(a => a.nama === nama)) pantau.akun.push({ nama, brand: pilihBrand(d.brand) }); savePantau(); }
      else if (d.aksi === 'hapus') { pantau.akun = pantau.akun.filter(a => a.nama !== nama); savePantau(); }
      else if (d.aksi === 'cek') cekSemua(true);
      else if (d.aksi === 'interval') { const h = +d.jam; if (h >= 1 && h <= 168) { pantau.intervalJam = h; savePantau(); } }
      json({ ...pantau, cookies: !!cookieFile(), cekJalan });
    }); return;
  }
  if (u.pathname === '/api/upload' && req.method === 'POST') {          // body = isi file mentah; ?ke=aset|raw&nama=...
    const kk = u.searchParams.get('ke'), sub = kk === 'output' && u.searchParams.get('folder') ? namaJudul(u.searchParams.get('folder')) : '';
    const ke = kk === 'aset' ? ASET : kk === 'output' ? path.join(ROOT, 'output', sub) : path.join(ROOT, 'raw');
    if (sub) fs.mkdirSync(ke, { recursive: true });
    const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
    const nama = kk === 'output' ? (sub ? namaJudul(path.parse(u.searchParams.get('nama') || '').name) + path.extname(namaAman(u.searchParams.get('nama'))) : namaAman(u.searchParams.get('nama'))) : stamp + '_' + namaAman(u.searchParams.get('nama'));
    const tujuan = path.join(ke, nama);
    const w = fs.createWriteStream(tujuan); let n = 0, putus = false;
    req.on('data', d => { n += d.length; if (n > 4e9 && !putus) { putus = true; req.destroy(); w.destroy(); fs.rm(tujuan, () => {}); } });
    req.pipe(w);
    w.on('finish', () => { if (!putus) { bukaIzin(sub ? path.join(ROOT, 'output') : ke); json({ file: sub ? sub + '/' + nama : nama, size: n }); } });
    w.on('error', e => json({ error: e.message }, 500));
    return;
  }
  if (u.pathname === '/api/kerja' && req.method === 'GET') {          // pekerja PC minta tugas berikutnya
    pekerja = { terakhir: Date.now(), nama: u.searchParams.get('nama') || 'PC' };
    const baru = u.searchParams.get('baru') === '1';                  // pekerja baru nyala: tugas lamanya pasti putus
    for (const j of jobs) if (j.video && j.video.status === 'proses' && ((baru && j.video.pekerja === pekerja.nama) || Date.now() - (j.video.mulai || 0) > 3 * 3600e3)) j.video = { status: 'antri', pesan: 'diulang (pekerja sempat mati)' };
    // organik duluan (biar konten harian nggak nunggu batch iklan), baru antrian ads urut kode
    const j = jobs.find(j => !isIklan(j) && j.video && j.video.status === 'antri' && j.items.some(i => i.folder === 'raw' && i.status === 'siap' && i.file))
      || jobs.find(j => isIklan(j) && j.video && j.video.status === 'antri');
    if (!j) return json({ tugas: null });
    j.video = { status: 'proses', tahap: 'mulai', mulai: Date.now(), pekerja: pekerja.nama }; save();
    return json({ tugas: bahan(j) });
  }
  if (u.pathname === '/api/kerja' && req.method === 'POST') {         // pekerja lapor progres / hasil
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const j = jobs.find(j => j.id === d.id); if (!j || !j.video) return json({ error: 'job nggak ada' }, 404);
      j.video = { ...j.video, status: d.status || j.video.status, tahap: d.tahap || '', pesan: d.pesan || '', hasil: d.hasil || j.video.hasil };
      if (d.hasil && jb(j) !== BRAND0) try { tagBrand(path.basename(String(d.hasil)), jb(j)); } catch (e) { console.log('tag brand gagal', e.message); }
      pekerja.terakhir = Date.now(); save(); json({ ok: 1 });
    }); return;
  }
  if (u.pathname === '/api/suara' && req.method === 'GET') return json({ ...voices, online: Date.now() - voices.waktu < 10 * 60e3 });
  if (u.pathname === '/api/suara' && req.method === 'POST') {         // pekerja PC lapor daftar voice (Voicebox + edge)
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const list = (Array.isArray(d.list) ? d.list : []).slice(0, 200).map(v => ({ id: String(v.id || '').slice(0, 110), nama: String(v.nama || '').slice(0, 100), ket: String(v.ket || '').slice(0, 200) })).filter(v => /^(ct|edge):/.test(v.id));
      voices = { list, waktu: Date.now(), bawaan: /^ct:[\w-]+$/.test(d.bawaan || '') ? d.bawaan : '' }; try { fs.writeFileSync(VOICES, JSON.stringify(voices)); } catch {} json({ ok: 1 });
    }); return;
  }
  if (u.pathname === '/api/pekerja') {   // lagi ngerjain job (Claude/render bisa 5+ menit tanpa lapor) = tetap dianggap nyala, maks 20 menit sejak lapor terakhir
    const sibuk = jobs.filter(j => j.video && j.video.status === 'proses');
    const terakhir = Math.max(pekerja.terakhir, ...sibuk.map(j => j.video.mulai || 0));   // server habis restart: pakai waktu mulai job yang lagi jalan
    return json({ ...pekerja, nama: pekerja.nama || sibuk[0]?.video.pekerja || '', terakhir, online: Date.now() - terakhir < (sibuk.length ? 20 * 60e3 : 90e3) });
  }
  if (u.pathname === '/api/ulang' && req.method === 'POST') {          // ulang bikin video satu job
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const j = jobs.find(j => j.id === d.id); if (!j || !j.video) return json({ error: 'job nggak ada' }, 404);
      if (isIklan(j)) { j.video = { status: 'antri', pesan: 'diulang manual' }; save(); return json({ ok: 1 }); }
      const nar = j.items.find(i => i.folder === 'raw');
      if (nar && nar.status === 'siap' && nar.file) { j.video = { status: 'antri', pesan: 'diulang manual' }; save(); return json({ ok: 1 }); }
      for (const i of j.items) if (i.status !== 'siap') { i.status = 'antri'; delete i.error; }
      j.status = 'jalan'; j.video = { status: 'menunggu bahan', pesan: 'download diulang' }; save(); processJob(j); json({ ok: 1, ulangDownload: true });
    }); return;
  }
  if (u.pathname === '/api/bikin' && req.method === 'POST') {          // bikin video dari video/audio yang sudah ada di raw/referensi
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const asal = d.folder === 'referensi' ? 'referensi' : 'raw', file = path.basename(String(d.file || ''));
      if (!file || !fs.existsSync(path.join(ROOT, asal, file))) return json({ error: 'File nggak ketemu' }, 404);
      let url = '';
      try { url = (/^url: (.+)$/m.exec(fs.readFileSync(path.join(ANA, path.parse(file).name, 'info.txt'), 'utf8')) || [])[1] || ''; } catch {}
      const dariLink = !!url || /_(TikTok|Youtube|Instagram)_/i.test(file);   // hasil download = suara orang lain -> tulis ulang + suara AI
      const jenis = ['carousel', 'quotes'].includes(d.jenis) ? d.jenis : 'video';
      if (jenis !== 'video') {   // carousel/quotes dari file yang udah ada: isinya dari transkrip file itu
        const n = Math.round(+d.slide), slide = jenis === 'quotes' ? 1 : n >= 3 && n <= 15 ? n : 'auto';
        const job = { id: Date.now().toString(36), dibuat: new Date().toISOString(), brand: pilihBrand(d.brand), catatan: String(d.catatan || '').slice(0, 4000), status: 'jalan', jenis, slide,
          video: { status: 'menunggu bahan' }, aset: [], items: [{ folder: 'raw', asal, url: url || (asal + '/' + file), upload: file, pakaiAda: true, sumber: 'link', status: 'antri' }] };
        jobs.push(job); save(); tulisBrief(job); processJob(job); return json(job);
      }
      const job = { id: Date.now().toString(36), dibuat: new Date().toISOString(), brand: pilihBrand(d.brand), catatan: String(d.catatan || '').slice(0, 4000), status: 'jalan',
        video: { status: 'menunggu bahan' }, aset: [],
        items: [{ folder: 'raw', asal, url: url || (asal + '/' + file), upload: file, pakaiAda: true, ...pilihSuara(d.suara, dariLink ? 'link' : 'upload'), status: 'antri' }] };
      job.audio = pilihAudio(d.audio, job.items[0].suara); job.vo = pilihVO(d.vo, job.items[0].suara);
      jobs.push(job); save(); tulisBrief(job); processJob(job); json(job);
    }); return;
  }
  if (u.pathname === '/api/iklan' && req.method === 'GET') return json({ aset: asetIklan() });
  if (u.pathname === '/api/iklan' && req.method === 'POST') {          // antrian ADS: impor script dari Google Doc / jalankan yang ditahan / hapus batch
    let b = ''; req.on('data', d => b += d); req.on('end', async () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const B = pilihBrand(d.brand), ads = jobs.filter(j => isIklan(j) && jb(j) === B);   // antrian ads per project
      if (d.aksi === 'impor') {
        let txt = String(d.teks || '');
        if (!txt) {
          const url = IKLAN.exportUrl(d.url); if (!url) return json({ error: 'Link Google Doc nggak valid' }, 400);
          try { const r = await fetch(url, { redirect: 'follow' }); if (!r.ok) return json({ error: r.status === 401 || r.status === 403 ? 'Doc masih private. Ubah sharing ke "Anyone with the link".' : 'Gagal ambil doc (' + r.status + ')' }, 400); txt = await r.text(); }
          catch (e) { return json({ error: 'Gagal ambil doc: ' + e.message }, 500); }
        }
        const S = IKLAN.parseDoc(txt); if (!S.length) return json({ error: 'Nggak nemu script (format: A1 judul / TOF · ... / tabel Detik)' }, 400);
        const tahan = new Set((Array.isArray(d.tahan) ? d.tahan : []).filter(f => IKLAN.FUNNEL.includes(f)));
        let baru = 0, ganti = 0, lewat = 0;
        for (const [k, s] of S.entries()) {
          const ada = ads.find(j => j.iklan.kode === s.kode && j.iklan.funnel === s.funnel);
          if (ada) {
            if (/proses/.test(ada.video.status)) { lewat++; continue; }
            if (JSON.stringify(ada.iklan.baris) === JSON.stringify(s.baris)) { lewat++; continue; }   // script sama -> biarin (hasil lama tetap)
            ada.iklan = { ...s, urut: k }; ada.video = { status: tahan.has(s.funnel) ? 'tahan' : 'antri', pesan: 'script berubah' }; ganti++; continue;
          }
          jobs.push({ id: Date.now().toString(36) + k.toString(36).padStart(2, '0'), dibuat: new Date().toISOString(), brand: B, jenis: 'iklan', antrian: 'ads', status: 'siap', items: [], aset: [],
            catatan: s.kode + ' ' + s.funnel + ' · ' + s.judul, iklan: { ...s, urut: k }, video: { status: tahan.has(s.funnel) ? 'tahan' : 'antri', ...(tahan.has(s.funnel) ? { pesan: 'nunggu rekaman tools' } : {}) } });
          baru++;
        }
        save(); return json({ ok: 1, total: S.length, baru, ganti, lewat });
      }
      if (d.aksi === 'jalankan') {   // yang ditahan (mis. MOF nunggu tools) -> antri
        let n = 0; for (const j of ads) if (j.video.status === 'tahan' && (!d.funnel || j.iklan.funnel === d.funnel)) { j.video = { status: 'antri' }; n++; }
        save(); return json({ ok: 1, n });
      }
      if (d.aksi === 'tahan') {
        let n = 0; for (const j of ads) if (j.video.status === 'antri' && (!d.funnel || j.iklan.funnel === d.funnel)) { j.video = { status: 'tahan', pesan: 'ditahan manual' }; n++; }
        save(); return json({ ok: 1, n });
      }
      if (d.aksi === 'ulangGagal') { let n = 0; for (const j of ads) if (j.video.status === 'gagal') { j.video = { status: 'antri', pesan: 'diulang' }; n++; } save(); return json({ ok: 1, n }); }
      if (d.aksi === 'hapusSemua') { const n = ads.filter(j => !/proses/.test(j.video.status)).length; jobs = jobs.filter(j => !ads.includes(j) || /proses/.test(j.video.status)); save(); return json({ ok: 1, n }); }
      json({ error: 'aksi nggak dikenal' }, 400);
    }); return;
  }
  if (u.pathname === '/api/hapus' && req.method === 'POST') {          // hapus file + thumbnail + hasil baca
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      if (!DIRS[d.folder]) return json({ error: 'folder salah' }, 400);
      if (d.folder === 'output' && String(d.file || '').includes('/')) {   // output/<judul>/ -> hapus satu folder
        const sub = safeJoin(path.join(ROOT, 'output'), String(d.file).split('/')[0]);
        if (!sub || !fs.existsSync(sub)) return json({ error: 'Folder nggak ketemu' }, 404);
        fs.rmSync(sub, { recursive: true, force: true }); return json({ ok: 1 });
      }
      const dir = path.join(ROOT, DIRS[d.folder]), f = safeJoin(dir, path.basename(String(d.file || '')));
      if (!f || !MEDIA(f) || !fs.existsSync(f)) return json({ error: 'File nggak ketemu' }, 404);
      if (jobs.some(j => j.items.some(i => i.file === path.basename(f) && /download|analisis/.test(i.status)) || (j.video && j.video.status === 'proses' && j.items.some(i => i.file === path.basename(f)))))
        return json({ error: 'File ini lagi diproses, tunggu selesai dulu.' }, 409);
      const base = path.parse(f).name;
      fs.rmSync(f, { force: true });
      for (const e of ['.jpg', '.png', '.webp']) fs.rmSync(path.join(dir, base + e), { force: true });
      fs.rmSync(path.join(ANA, base), { recursive: true, force: true });
      json({ ok: 1 });
    }); return;
  }
  if (u.pathname === '/api/hapusjob' && req.method === 'POST') {       // hapus kiriman dari antrian (file tetap)
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const j = jobs.find(j => j.id === d.id);
      if (!j) return json({ error: 'job nggak ada' }, 404);
      if (j.status === 'jalan' || (j.video && j.video.status === 'proses')) return json({ error: 'lagi diproses' }, 409);
      jobs = jobs.filter(x => x !== j); save(); try { fs.rmSync(path.join(BRIEF, j.id + '.md'), { force: true }); } catch {}
      json({ ok: 1 });
    }); return;
  }
  if (u.pathname === '/api/aset' && req.method === 'POST') {          // ubah prompt / hapus aset
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const f = safeJoin(ASET, String(d.file || '')); if (!f || !fs.existsSync(f)) return json({ error: 'aset nggak ada' }, 404);
      if (d.hapus) { fs.rmSync(f, { force: true }); fs.rmSync(f + '.prompt.txt', { force: true }); }
      else fs.writeFileSync(f + '.prompt.txt', String(d.prompt || '').slice(0, 4000));
      json({ ok: 1 });
    }); return;
  }
  if (u.pathname === '/api/job' && req.method === 'POST') {
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      let d; try { d = JSON.parse(b); } catch { return json({ error: 'data rusak' }, 400); }
      const raw = String(d.link || '').trim(), refs = String(d.referensi || '').split(/\s+/).filter(Boolean);
      const up = d.upload ? path.basename(String(d.upload)) : '';
      if (up) { if (!fs.existsSync(path.join(ROOT, 'raw', up))) return json({ error: 'File narasi yang di-upload nggak ketemu.' }, 400); }
      else if (!isUrl(raw)) return json({ error: 'Isi link narasi atau upload video/audio dulu.' }, 400);
      const aset = (Array.isArray(d.aset) ? d.aset : []).map(a => ({ file: path.basename(String(a.file || '')), prompt: String(a.prompt || '').slice(0, 4000) })).filter(a => a.file && fs.existsSync(path.join(ASET, a.file)));
      for (const a of aset) fs.writeFileSync(path.join(ASET, a.file + '.prompt.txt'), a.prompt);
      if (refs.some(r => !isUrl(r))) return json({ error: 'Ada link referensi yang bukan link valid.' }, 400);
      // jenis: video (default) | carousel (slide: 'auto' / 3-15) | quotes (1 slide) — carousel/quotes cuma dari link, isinya dibaca dari transkripnya
      const jenis = ['carousel', 'quotes'].includes(d.jenis) ? d.jenis : 'video';
      if (jenis !== 'video') {
        if (up || !isUrl(raw)) return json({ error: 'Carousel/quotes butuh link.' }, 400);
        const n = Math.round(+d.slide), slide = jenis === 'quotes' ? 1 : n >= 3 && n <= 15 ? n : 'auto';
        const job = { id: Date.now().toString(36), dibuat: new Date().toISOString(), brand: pilihBrand(d.brand), catatan: String(d.catatan || '').slice(0, 4000), status: 'jalan', jenis, slide,
          video: { status: 'menunggu bahan' }, aset: [], items: [{ folder: 'raw', url: raw, sumber: 'link', status: 'antri' }] };
        jobs.push(job); save(); tulisBrief(job); processJob(job); return json(job);
      }
      const job = { id: Date.now().toString(36), dibuat: new Date().toISOString(), brand: pilihBrand(d.brand), catatan: String(d.catatan || '').slice(0, 4000), status: 'jalan',
        video: { status: 'menunggu bahan' }, aset, items: [up ? { folder: 'raw', url: 'upload: ' + up, upload: up, ...pilihSuara(d.suara, 'upload'), status: 'antri' } : { folder: 'raw', url: raw, ...pilihSuara(d.suara, 'link'), status: 'antri' }, ...refs.map(r => ({ folder: 'referensi', url: r, status: 'antri' }))] };
      job.audio = pilihAudio(d.audio, job.items[0].suara); job.vo = pilihVO(d.vo, job.items[0].suara);
      jobs.push(job); save(); tulisBrief(job); processJob(job); json(job);
    }); return;
  }
  let m = /^\/media\/iklan\/(.+)$/.exec(u.pathname);
  if (m) { const f = safeJoin(IKLAN_ASET, decodeURIComponent(m[1])); const ty = TIPE[path.extname(f || '').toLowerCase()] || (/\.pdf$/i.test(f || '') ? 'application/pdf' : 'video/mp4'); return f ? sendFile(req, res, f, ty) : (res.writeHead(400), res.end()); }
  m = /^\/media\/(raw|referensi|output)\/(.+)$/.exec(u.pathname);
  if (m) { const f = safeJoin(path.join(ROOT, DIRS[m[1]]), decodeURIComponent(m[2])); const ty = TIPE[path.extname(f || '').toLowerCase()] || 'video/mp4'; return f ? sendFile(req, res, f, ty, u.searchParams.get('w')) : (res.writeHead(400), res.end()); }
  m = /^\/frames\/(.+)$/.exec(u.pathname);
  if (m) { const f = safeJoin(ANA, path.join(path.parse(decodeURIComponent(m[1])).name, 'frames.jpg')); return f ? sendFile(req, res, f, 'image/jpeg') : (res.writeHead(400), res.end()); }
  res.writeHead(404); res.end('404');
}).listen(PORT, HOST, () => console.log(`DarDerDor Studio jalan: http://localhost:${PORT}\nFolder: ${ROOT}`));

// di NAS/Docker: pastikan downloader terbaru + gallery-dl terpasang (situs sering ganti format)
if (process.platform !== 'win32') run(PY, ['-m', 'pip', 'install', '-q', '-U', '--break-system-packages', 'yt-dlp[default,curl-cffi]', 'gallery-dl']).then(r => console.log('pip update selesai', r.code));
// pas nyala: buka izin file lama di raw/referensi/output biar kelihatan dari Windows
for (const d of Object.values(DIRS)) { bukaIzin(path.join(ROOT, d)); try { fs.unlinkSync(path.join(ROOT, d, '_tes_izin.txt')); } catch {} }
for (const d of [ROOT, __dirname, ANA]) try { fs.unlinkSync(path.join(d, '_tes_izin.txt')); } catch {}

// ---------- TAILSCALE (akses Studio dari luar rumah, privat) ----------
// binary Linux di _kit/.tailscale/bin, state (kunci login) di _kit/.tailscale/state — jangan di-commit
const TSDIR = path.join(__dirname, '..', '.tailscale'), TSBIN = path.join(TSDIR, 'bin'), TSSOCK = '/tmp/tailscaled.sock';
let ts = { status: 'tidak dipasang', login: '', ip: '', nama: '' };
const TS_NAMA = 'darderdor';   // nama perangkat Tailscale = alamat web https://darderdor.<tailnet>.ts.net (dulu lebihfit)
const tsc = (args, onLine) => run(path.join(TSBIN, 'tailscale'), ['--socket=' + TSSOCK, ...args], onLine);
async function tsCek() {
  const r = await tsc(['status', '--json', '--peers=false']);   // tanpa daftar device lain: output kecil (tail run() cuma 4000 huruf)
  try { const s = JSON.parse(r.tail.slice(r.tail.indexOf('{'))); ts.ip = (s.Self && s.Self.TailscaleIPs || [])[0] || ''; ts.nama = s.Self ? String(s.Self.DNSName || '').replace(/\.$/, '') : '';
    ts.status = s.BackendState === 'Running' ? 'jalan' : s.BackendState === 'NeedsLogin' ? 'perlu login' : String(s.BackendState || '?'); } catch {}
}
async function mulaiTailscale() {
  if (process.platform === 'win32' || !fs.existsSync(path.join(TSBIN, 'tailscaled'))) return;
  for (const b of ['tailscale', 'tailscaled']) try { fs.chmodSync(path.join(TSBIN, b), 0o755); } catch {}
  fs.mkdirSync(path.join(TSDIR, 'state'), { recursive: true });
  ts.status = 'nyalain';
  const d = spawn(path.join(TSBIN, 'tailscaled'), ['--tun=userspace-networking', '--socket=' + TSSOCK, '--statedir=' + path.join(TSDIR, 'state')], { stdio: 'ignore' });
  d.on('exit', c => { ts.status = 'mati (kode ' + c + ')'; });
  await new Promise(r => setTimeout(r, 4000));
  // up: kalau belum login, keluar link login -> ditampilkan di /api/tailscale
  // USER 2026-12-10: alamat web/PWA ganti dari lebihfit.<tailnet>.ts.net -> darderdor.<tailnet>.ts.net (alamat lama otomatis mati)
  tsc(['up', '--hostname=' + TS_NAMA, '--timeout=0'], l => { const m = /https:\/\/login\.tailscale\.com\/\S+/.exec(l); if (m) { ts.login = m[0]; ts.status = 'perlu login'; } })
    .then(async () => { ts.login = ''; await tsc(['set', '--hostname=' + TS_NAMA]);
      // tunggu nama DNS baru kepakai dulu: kalau funnel dipasang sebelum itu, sertifikat & config serve nyangkut di nama lama -> HTTPS publik gagal TLS (kejadian 2026-12-12)
      for (let i = 0; i < 30; i++) { await tsCek(); if (ts.nama.startsWith(TS_NAMA + '.')) break; await new Promise(r => setTimeout(r, 2000)); }
      await tsc(['serve', 'reset']);
      await tsc(['serve', '--bg', '--http=80', 'http://127.0.0.1:' + PORT]);
      // HTTPS publik lewat Funnel (bisa dibuka tanpa Tailscale, kayak Magnolia) — dikunci password (akses.txt).
      // Belum ada password -> cuma Serve (privat tailnet), biar Studio nggak kebuka bebas ke internet.
      ts.https = 'mencoba';
      const publik = !!sandi();
      const h = tsc([publik ? 'funnel' : 'serve', '--bg', '--https=443', 'http://127.0.0.1:' + PORT], l => { const m = /https:\/\/login\.tailscale\.com\/\S+/.exec(l); if (m) ts.httpsLink = m[0]; });
      const hasil = await Promise.race([h, new Promise(r => setTimeout(() => r(null), 20000))]);
      ts.https = hasil && hasil.code === 0 ? 'aktif' : 'belum aktif'; ts.funnel = publik && hasil && hasil.code === 0 ? 'aktif' : publik ? 'gagal' : 'mati (akses.txt belum ada)';
      if (hasil) ts.httpsPesan = hasil.tail.slice(-300); });
  setInterval(tsCek, 30e3); setTimeout(tsCek, 8000);
}
mulaiTailscale().catch(e => { ts.status = 'gagal: ' + e.message; });

process.on('uncaughtException', e => console.log('ERROR (server tetap jalan):', e && e.stack || e));
process.on('unhandledRejection', e => console.log('ERROR promise (server tetap jalan):', e && e.stack || e));
