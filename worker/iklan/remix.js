// REMIX suara iklan yang udah jadi pakai setting MIX terbaru di worker.js — TANPA generate VO / render ulang.
// Pakai bahan di folder kerja job: narasi.mp3 (VO), audio.json / audio_mix.json (backsound + SFX), es_*.wav (SFX earshot), video .mp4 lama.
// node remix.js <jobId> [jobId...]   -> timpa output/<judul>/<judul>.mp4 + bikin ulang preview pv/
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const KIT = path.resolve(__dirname, '..', '..'), AUD = path.join(KIT, '..', 'audio'), OUT = path.join(KIT, '..', 'output');
const KERJA = process.env.KERJA || 'D:/1. MCS 2024/lebihfit/kerja', PY = process.env.PY || 'py';
// ambil MIX + susunMix persis dari worker.js biar setting-nya selalu sama
const src = fs.readFileSync(path.join(__dirname, '..', 'worker.js'), 'utf8');
const a = src.indexOf('const MIX = '), b = src.indexOf('\nasync function proses(');
const { MIX, susunMix } = new Function(src.slice(a, b) + '\nreturn { MIX, susunMix };')();
const jalan = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 << 20 }); return { code: r.status, out: r.stdout || '', err: r.stderr || '' }; };
const durasi = f => +jalan('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).out.trim();
const aman = f => { const p = path.resolve(AUD, String(f || '')); return p.startsWith(path.resolve(AUD) + path.sep) && fs.existsSync(p) ? p : null; };

function bahanAudio(dir, dur) {
  const mx = path.join(dir, 'audio_mix.json');
  if (fs.existsSync(mx)) return JSON.parse(fs.readFileSync(mx, 'utf8'));
  const j = JSON.parse(fs.readFileSync(path.join(dir, 'audio.json'), 'utf8'));
  const sfx = [];
  for (const [i, x] of (Array.isArray(j.sfx) ? j.sfx : []).entries()) {
    const id = /^earshot:(.+)$/.exec(String(x.file || ''))?.[1];
    if (!id) { const f = aman(x.file); if (f) sfx.push({ file: f, t: +x.t }); continue; }
    const es = path.join(dir, 'es_' + i + '.wav'); if (!fs.existsSync(es)) continue;
    // geser waktu biar PUNCAK jatuh di t (sama kayak pilihAudio) — peak diambil dari render ulang earshot ke file sementara
    const tmp = path.join(dir, 'es_peak_tmp.wav'), dd = +x.dur > 0.05 && +x.dur <= 8 ? ['--dur', String(+x.dur)] : [];
    const r = jalan(PY, ['-m', 'earshot', 'sfx', 'render', id, '-o', tmp, ...dd, '--json']); fs.rmSync(tmp, { force: true });
    let pk = 0; try { pk = JSON.parse(r.out).meta.peak_s || 0; } catch {}
    sfx.push({ file: es, t: Math.max(0, +x.t - pk) });
  }
  const out = { musik: j.musik && aman(j.musik.file) ? { file: aman(j.musik.file), mulai: Math.max(0, +j.musik.mulai || 0) } : null, sfx: [] };
  let akhir = -9;
  for (const x of sfx.filter(x => x.t >= 0 && x.t < dur - 0.5).sort((p, q) => p.t - q.t)) { if (x.t - akhir < 0.8 || out.sfx.length >= 11) continue; out.sfx.push(x); akhir = x.t; }
  return out;
}

module.exports = { bahanAudio, MIX, susunMix, jalan, durasi };
if (require.main === module) for (const id of process.argv.slice(2)) {
  const dir = path.join(KERJA, id);
  try {
    const v = fs.readdirSync(dir).find(x => /^\d{8} Iklan .+\.mp4$/.test(x)); if (!v) throw new Error('video lama nggak ada');
    const nama = path.parse(v).name, narasi = path.join(dir, 'narasi.mp3'), dur = durasi(narasi);
    const pa = bahanAudio(dir, dur);
    const { fa, fb } = susunMix(path.join(dir, v), narasi, pa.musik, pa.sfx, dur);
    fa.splice(fa.indexOf('-framerate'), 2);   // input 0 = video lama (bukan frame jpg)
    const tmp = path.join(dir, 'remix_tmp.mp4');
    const r = jalan('ffmpeg', [...fa, ...fb, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp]);
    if (r.code !== 0) throw new Error('ffmpeg: ' + r.err.slice(-300));
    fs.copyFileSync(tmp, path.join(dir, v)); fs.rmSync(tmp, { force: true });
    const od = path.join(OUT, nama);
    if (fs.existsSync(od)) {
      fs.copyFileSync(path.join(dir, v), path.join(od, v));
      const pv = path.join(od, 'pv', nama + '.mp4'); fs.mkdirSync(path.dirname(pv), { recursive: true });
      const p2 = path.join(dir, 'pv_tmp.mp4');
      const r2 = jalan('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, v), '-vf', 'fps=30,scale=540:-2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '29', '-maxrate', '650k', '-bufsize', '1300k', '-g', '60', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-movflags', '+faststart', p2]);
      if (r2.code === 0) { fs.copyFileSync(p2, pv); fs.rmSync(p2, { force: true }); }
    }
    const ln = jalan('ffmpeg', ['-hide_banner', '-i', path.join(dir, v), '-af', 'ebur128=framelog=quiet', '-f', 'null', '-']).err.match(/I:\s+(-?[\d.]+) LUFS/);
    console.log('ok', id, nama, '| musik', pa.musik ? path.basename(pa.musik.file) : '-', '| sfx', pa.sfx.length, '|', ln ? ln[1] + ' LUFS' : '', fs.existsSync(od) ? '' : '(folder output nggak ada!)');
  } catch (e) { console.log('GAGAL', id, e.message); }
}
