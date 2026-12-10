// RENDER ULANG video iklan yang udah jadi pakai LATAR kontekstual + kaos baru (revisi 2026-12-06).
// TANPA bikin ulang VO / scene (Claude) / pilihan audio: cuma ganti background + kaos, render frame, mix ulang.
//   node ulang_latar.js --cek semua          -> cuma cek error + bikin contoh frame (cek_latar/) + thumbnail, nggak render
//   node ulang_latar.js semua                -> render ulang semua iklan video (yang udah beres dilewati, --paksa buat ulang)
//   node ulang_latar.js "20261204 Iklan A1 TOF ..." mx8rw37n00 ...
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const KIT = path.resolve(__dirname, '..', '..'), ROOT = path.join(KIT, '..'), OUT = path.join(ROOT, 'output'), ASET = path.join(ROOT, 'iklan', 'aset');
const kerjaTxt = (() => { try { return fs.readFileSync(path.join(KIT, 'worker', 'kerja.txt'), 'utf8').trim(); } catch { return ''; } })();
const KERJA = process.env.KERJA || kerjaTxt || 'D:/1. MCS 2024/lebihfit/kerja';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const { pasangLatar } = require('./latar_iklan');
const { bahanAudio, susunMix, jalan, durasi } = require('./remix');
const arg = process.argv.slice(2), CEK = arg.includes('--cek'), PAKSA = arg.includes('--paksa');
const log = (...a) => console.log(new Date().toLocaleTimeString('id-ID'), ...a);

function daftar() {
  const L = [];
  for (const f of fs.readdirSync(OUT)) {
    const p = path.join(OUT, f), j = path.join(p, 'iklan.json');
    if (!/ Iklan /.test(f) || !fs.existsSync(j) || !fs.existsSync(path.join(p, f + '.mp4'))) continue;
    let ik; try { ik = JSON.parse(fs.readFileSync(j, 'utf8')); } catch { continue; }   // folder baru dihapus, masih nyangkut di cache jaringan
    if (!ik.job) continue;
    L.push({ folder: f, ...ik });
  }
  return L.sort((a, b) => a.folder.localeCompare(b.folder));
}
// frame rekaman tools (sekali, di-cache)
function siapkanAset(dir) {
  const cache = path.join(KERJA, '_iklan_tools');
  const ad = path.join(dir, 'aset'); fs.mkdirSync(path.join(ad, 'tools'), { recursive: true });
  for (const f of ['before.png', 'after.jpg']) fs.copyFileSync(path.join(ASET, f), path.join(ad, f));
  for (const f of fs.readdirSync(path.join(ASET, 'tools')).filter(x => /\.mp4$/i.test(x))) {
    const nm = path.parse(f).name.replace(/[^\w-]+/g, '_'), fd = path.join(cache, nm);
    if (!fs.existsSync(fd) || !fs.readdirSync(fd).length) {
      fs.mkdirSync(fd, { recursive: true });
      const r = jalan('ffmpeg', ['-v', 'error', '-y', '-i', path.join(ASET, 'tools', f), '-vf', 'fps=30,scale=760:-2', '-q:v', '3', path.join(fd, '%04d.jpg')]);
      if (r.code !== 0) throw new Error('frame rekaman gagal ' + f);
    }
    fs.cpSync(fd, path.join(ad, 'tools', nm), { recursive: true });
  }
  if (!fs.existsSync(path.join(dir, 'hal'))) fs.cpSync(path.join(KERJA, '_iklan_hal'), path.join(dir, 'hal'), { recursive: true });
}
async function cek(dir, dur, simpanContoh) {
  const { chromium } = require(path.join(KIT, 'node_modules', 'playwright-core'));
  const b = await chromium.launch({ executablePath: CHROME }), salah = new Set();
  try {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => salah.add('ERROR JS: ' + e.message));
    await p.goto(require('url').pathToFileURL(path.join(dir, 'page.html')).href); await p.evaluate(() => window.READY);
    const info = await p.evaluate(() => ({ scene: window.LATAR && window.LATAR.scene, s: (window.SC || []).map(x => x.s) }));
    if (!info.scene || !info.scene.length) salah.add('LATAR.scene kosong');
    for (let t = 0; t < dur; t += 1) await p.evaluate(t => renderFrame(t), t).catch(e => salah.add(`ERROR detik ${t}: ${e.message.split('\n')[0]}`));
    if (simpanContoh) {
      const cd = path.join(dir, 'cek_latar'); fs.rmSync(cd, { recursive: true, force: true }); fs.mkdirSync(cd);
      for (const [i, s] of info.s.entries()) { const t = Math.min(dur - 0.1, (s + (info.s[i + 1] ?? dur)) / 2);
        await p.evaluate(t => renderFrame(t), t); await p.screenshot({ path: path.join(cd, `${String(i).padStart(2, '0')}_${info.scene[i]}.jpg`), type: 'jpeg', quality: 55 }); }
    }
    const p2 = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p2.on('pageerror', e => salah.add('ERROR thumbnail: ' + e.message));
    await p2.goto(require('url').pathToFileURL(path.join(dir, 'thumb.html')).href); await p2.evaluate(() => window.READY);
    await p2.evaluate(() => renderThumbL('job')).catch(e => salah.add('ERROR thumbnail: ' + e.message));
    await p2.screenshot({ path: path.join(dir, 'thumb.jpg'), type: 'jpeg', quality: 92 });
    return { salah: [...salah], scene: info.scene };
  } finally { await b.close(); }
}

async function satu(x) {
  const dir = path.join(KERJA, x.job), done = path.join(dir, 'latar_selesai.txt');
  if (!fs.existsSync(path.join(dir, 'vids.js')) || !fs.existsSync(path.join(dir, 'narasi.mp3'))) throw new Error('bahan job nggak ada di ' + dir);
  if (!CEK && !PAKSA && fs.existsSync(done)) { log('lewat (udah)', x.folder); return; }
  // lib terbaru yang kena revisi: char.js (kaos), main.js (latar per scene), thumbL.js (thumbnail ikut latar hook). Lib lain tetap punya job.
  for (const f of ['char.js', 'main.js', 'thumbL.js']) fs.copyFileSync(path.join(KIT, f), path.join(dir, f));
  const c = pasangLatar(dir, x.kode, x.funnel);
  siapkanAset(dir);
  const narasi = path.join(dir, 'narasi.mp3'), dur = durasi(narasi);
  const r = await cek(dir, dur, CEK);
  log(x.kode, x.funnel, '| kaos', c.kaos.nama, c.kaos.motif, '| latar:', r.scene.join(' '));
  if (r.salah.length) throw new Error(r.salah.slice(0, 5).join(' | '));
  if (CEK) return;
  const frames = path.join(dir, 'frames'); fs.rmSync(frames, { recursive: true, force: true }); fs.mkdirSync(frames);
  const rr = spawnSync('node', [path.join(KIT, 'render.js')], { env: { ...process.env, PAGE: path.join(dir, 'page.html'), DUR: String(dur), OUT: frames, RW: process.env.RW || '8' }, encoding: 'utf8', maxBuffer: 64 << 20 });
  if (rr.status !== 0 || /ERR /.test(rr.stdout)) throw new Error('render gagal: ' + (rr.stderr || rr.stdout).slice(-300));
  const pa = bahanAudio(dir, dur);
  const { fa, fb } = susunMix(path.join(frames, '%05d.jpg'), narasi, pa.musik, pa.sfx, dur);
  const mp4 = path.join(dir, x.folder + '.mp4'), tmp = path.join(dir, 'latar_tmp.mp4');
  const er = jalan('ffmpeg', [...fa, ...fb, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp]);
  if (er.code !== 0) throw new Error('encode gagal: ' + er.err.slice(-300));
  fs.renameSync(tmp, mp4);
  const od = path.join(OUT, x.folder);
  fs.copyFileSync(mp4, path.join(od, x.folder + '.mp4'));
  fs.copyFileSync(path.join(dir, 'thumb.jpg'), path.join(od, x.folder + '.jpg'));
  const pv = path.join(od, 'pv', x.folder + '.mp4'), p2 = path.join(dir, 'pv_tmp.mp4'); fs.mkdirSync(path.dirname(pv), { recursive: true });
  const r2 = jalan('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf', 'fps=30,scale=540:-2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '29', '-maxrate', '650k', '-bufsize', '1300k', '-g', '60', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-movflags', '+faststart', p2]);
  if (r2.code === 0) { fs.copyFileSync(p2, pv); fs.rmSync(p2, { force: true }); }
  const resep = path.join(KIT, 'hasil', x.folder); fs.mkdirSync(resep, { recursive: true });
  fs.copyFileSync(path.join(dir, 'latar.json'), path.join(resep, 'latar.json'));
  for (const d of ['frames', 'hal', 'aset']) fs.rmSync(path.join(dir, d), { recursive: true, force: true });
  fs.writeFileSync(done, new Date().toISOString() + '\n' + r.scene.join(' '));
  log('SELESAI', x.folder, dur.toFixed(1) + 's');
}

(async () => {
  const semua = daftar(), mau = arg.filter(a => !a.startsWith('--'));
  const pilih = mau.includes('semua') ? semua : semua.filter(x => mau.some(m => x.folder === m || x.job === m || x.folder.includes(' ' + m + ' ')));
  log(pilih.length, 'iklan video', CEK ? '(cek saja)' : '');
  let gagal = 0;
  for (const x of pilih) { try { await satu(x); } catch (e) { gagal++; log('GAGAL', x.folder, e.message); } }
  log('beres, gagal', gagal);
})();
