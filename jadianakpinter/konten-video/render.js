// Rakit video konten jadianakpinter: timeline -> frame (mesin.html) -> campur VO + backsound + SFX -> output Studio.
//   node render.js snap 01 1,5,12      -> cek/01_<t>.png (cek visual)
//   node render.js 01,02 | semua      -> output/<YYYYMMDD Anak Pinter ..>/ (.mp4 + .jpg), lapor antrian Studio (/api/luar)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('W:/TimACRE_AMARK/DarDerDor Studio/_kit/node_modules/playwright-core');
const V = require('./data.js');
const ROOT = 'W:/TimACRE_AMARK/DarDerDor Studio', AUD = ROOT + '/audio/', TMP = 'D:/AnakPinter_tmp/konten';
const STUDIO = process.env.STUDIO || 'http://192.168.1.12:4321', FPS = 30, WORKER = +(process.env.RW || 6);
const SFX = { whoosh: 'sfx/gym/whooshes/whoosh-medium-soft.wav', gagal: 'sfx/general/notifications/notification-failure-wobble.wav', pop: 'sfx/general/soundkit-pop/cartoon-pop.wav',
  alarm: 'sfx/gym/time/time-alarm.wav', kilau: 'sfx/general/shimmers/shimmer-short-sparkle.wav', jam: 'sfx/general/openverse-jam/clock-tick-tik-tak-815cce.mp3', boing: 'sfx/general/bounce-spin-zoom/move-bounce.wav',
  halaman: 'sfx/general/everyday-props/props-page-turn.wav', laci: 'sfx/general/foley/foley-wood-slide.wav', benar: 'sfx/general/soundkit-notification/glockenspiel-success-chime.wav', step: 'sfx/general/tones/tone-step-3.wav',
  klik: 'sfx/general/soundkit-click/soft-ui-button-click.wav', pensil: 'sfx/general/writing-and-drawing/writing-pencil-write.wav', kartu: 'sfx/general/foley/foley-card-slide.wav', naik: 'sfx/gym/openverse-aksen/level-up-sound-wav-6b15fa.mp3',
  hap: 'sfx/general/soundkit-pop/crisp-mouth-pop.wav', jatuh: 'sfx/general/notifications/notification-failure-fall.wav', air: 'sfx/general/everyday-props/props-splash.wav', busa: 'sfx/general/soundkit-pop/bubble-1.wav',
  intro: 'sfx/general/logo-stings/sting-playful-short.wav' };
const MUSIK = { 'lofi-puppy-love': 'musik/general/lofi-puppy-love.mp3', 'lofi-clouds': 'musik/general/lofi-clouds.mp3', 'freepd-upbeat-ukulele-song': 'musik/gym/freepd-upbeat-ukulele-song.mp3',
  'lofi-new-shoes': 'musik/general/lofi-new-shoes.mp3', 'lofi-blue-skies': 'musik/general/lofi-blue-skies.mp3', 'chill-childhood': 'musik/general/chill-childhood.mp3',
  'freepd-upbeat-happy-whistling-ukulele': 'musik/gym/freepd-upbeat-happy-whistling-ukulele.mp3', 'lofi-poor-but-happy': 'musik/general/lofi-poor-but-happy.mp3', 'freepd-upbeat-funshine': 'musik/gym/freepd-upbeat-funshine.mp3' };
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 1 << 28 });
// koneksi keep-alive basi habis ffmpeg (execFileSync ngeblok lama) -> laporan hilang diam-diam; pakai Connection: close + coba ulang
const lapor = async (v, d) => { for (let i = 0; i < 3; i++) { try { const r = await fetch(STUDIO + '/api/luar', { method: 'POST', headers: { Connection: 'close' }, body: JSON.stringify({ id: 'ap-' + v.id, ...d }) }); if (r.ok) return; } catch {} await new Promise(x => setTimeout(x, 800)); } console.log('  (lapor Studio gagal)', v.id, d.status); };
const tanggal = () => { const d = new Date(); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };

// ---------- timeline ----------
function envelope(f) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', '8000', '-'], { maxBuffer: 1 << 28 });
  const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1), win = 8000 / FPS, out = [];
  for (let i = 0; i < s.length; i += win) { let q = 0, n = 0; for (let j = i; j < Math.min(s.length, i + win); j++) { q += s[j] * s[j]; n++; } out.push(Math.sqrt(q / Math.max(1, n))); }
  const p95 = [...out].sort((a, b) => a - b)[Math.floor(out.length * .95)] || 1;
  return out.map((x, i) => { const y = Math.min(1, x / p95); return +(y < .12 ? 0 : y).toFixed(2); });
}
function timeline(v) {
  const dir = path.join(__dirname, 'klip', v.id), S = JSON.parse(fs.readFileSync(path.join(dir, 'suara.json'), 'utf8'));
  let t = 0.8, st = { a: 'diam', i: 'diam', p: '', c: '' }, mp = { a: 0, i: 0 }, mProp = 0, mChip = 0;
  const baris = v.baris.map((b, k) => {
    const prev = v.baris[k - 1], gap = !prev ? 0 : b.t.startsWith('Mau ') || /^Komen /.test(b.t) ? .55 : prev.s === b.s ? .28 : .38;
    t += gap; const mulai = +t.toFixed(3), dur = S[k].dur; t += dur;
    const nv = b.v || {};
    for (const s of ['a', 'i']) if (nv[s] !== undefined && nv[s] !== st[s]) { st[s] = nv[s]; mp[s] = mulai; }
    if (nv.p !== undefined && nv.p !== st.p) { st.p = nv.p; mProp = mulai; }
    if (nv.c !== undefined && nv.c !== st.c) { st.c = nv.c; mChip = mulai; }
    // kata + waktu (bobot = panjang kata + jeda tanda baca)
    const W = b.t.replace(/[\[\]]/g, '').split(/\s+/).filter(Boolean), bobot = W.map(w => w.length + (/[.!?…]$/.test(w) ? 5 : /[,;:]$/.test(w) ? 3 : 1));
    const tot = bobot.reduce((a, x) => a + x, 0); let acc = 0;
    const kata = W.map((w, i) => { const o = { w, t: +(mulai + dur * .96 * acc / tot).toFixed(3) }; acc += bobot[i]; return o; });
    return { s: b.s, mulai, dur, file: path.join(dir, S[k].file), x: nv.x || '', v: { ...st }, mulaiPose: { ...mp }, mulaiProp: mProp, mulaiChip: mChip, kata, env: envelope(path.join(dir, S[k].file)) };
  });
  const durasi = +(t + 1.4).toFixed(2);
  return { id: v.id, hook: v.hook, latar: v.latar, durasi, baris };
}
function tulisTL(v) { const tl = timeline(v); fs.mkdirSync(path.join(__dirname, 'tl'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'tl', v.id + '.js'), 'window.TL=' + JSON.stringify(tl) + ';'); return tl; }

// ---------- frame ----------
async function bukaHalaman(b, id) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
  await p.goto('file:///' + path.join(__dirname, 'mesin.html').replace(/\\/g, '/') + '?id=' + id); await p.evaluate(() => window.READY);
  return { p, err };
}
async function frames(b, v, tl, onProg) {
  const dir = path.join(TMP, v.id), N = Math.ceil(tl.durasi * FPS);
  if (fs.existsSync(dir) && fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).length === N && fs.existsSync(path.join(dir, '.lengkap'))) return { dir, N };
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let selesai = 0, errs = [];
  await Promise.all([...Array(WORKER)].map(async (_, w) => {
    const { p, err } = await bukaHalaman(b, v.id);
    for (let i = w; i < N; i += WORKER) { await p.evaluate(t => renderFrame(t), i / FPS); await p.screenshot({ path: path.join(dir, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 }); selesai++; if (selesai % 60 === 0) onProg(selesai / N); }
    errs.push(...err); await p.close();
  }));
  if (!errs.length) fs.writeFileSync(path.join(dir, '.lengkap'), '');
  if (errs.length) throw new Error('error halaman: ' + [...new Set(errs)].slice(0, 3).join(' | '));
  return { dir, N };
}

// ---------- audio ----------
function audio(v, tl, ke) {
  const tmp = path.join(TMP, v.id + '_audio'); fs.mkdirSync(tmp, { recursive: true });
  // VO
  const vo = path.join(tmp, 'vo.wav'), B = tl.baris;
  ff([...B.flatMap(b => ['-i', b.file]), '-filter_complex', B.map((b, i) => `[${i}]adelay=${Math.round(b.mulai * 1000)}:all=1[v${i}]`).join(';') + ';' + B.map((_, i) => `[v${i}]`).join('') + `amix=inputs=${B.length}:normalize=0,apad,atrim=0:${tl.durasi}[o]`, '-map', '[o]', '-ar', '44100', '-ac', '2', vo]);
  // SFX (intro di awal + per baris)
  const ev = [{ f: SFX.intro, t: 0.15 }, ...B.filter(b => b.x && SFX[b.x]).map(b => ({ f: SFX[b.x], t: Math.max(0, b.mulai - .05) }))];
  const sfx = path.join(tmp, 'sfx.wav');
  ff([...ev.flatMap(e => ['-i', AUD + e.f]), '-filter_complex', ev.map((e, i) => `[${i}]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:2.2,afade=t=out:st=1.8:d=0.4,volume=0.42,adelay=${Math.round(e.t * 1000)}:all=1[s${i}]`).join(';') + ';' + ev.map((_, i) => `[s${i}]`).join('') + `amix=inputs=${ev.length}:normalize=0,apad,atrim=0:${tl.durasi},alimiter=limit=0.4[o]`, '-map', '[o]', sfx]);
  // musik: loudnorm pelan, ducking ke VO, fade
  const mus = path.join(tmp, 'musik.wav');
  ff(['-stream_loop', '-1', '-i', AUD + MUSIK[v.musik], '-af', `atrim=0:${tl.durasi},loudnorm=I=-24:TP=-3,afade=t=in:d=0.6,afade=t=out:st=${tl.durasi - 1.6}:d=1.6`, '-ar', '44100', '-ac', '2', mus]);
  ff(['-i', vo, '-i', mus, '-i', sfx, '-filter_complex',
    '[0]asplit=2[vo][sc];[1][sc]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=350[mu];[vo][mu][2]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[o]', '-map', '[o]', '-ar', '44100', '-ac', '2', ke]);
}

// ---------- main ----------
(async () => {
  const [mode, a2, a3] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  if (mode === 'snap') {
    for (const id of a2.split(',')) {
      const v = V.find(x => x.id === id); tulisTL(v); const { p, err } = await bukaHalaman(b, id); fs.mkdirSync(path.join(__dirname, 'cek'), { recursive: true });
      for (const t of (a3 || '1,6,15,25').split(',')) { await p.evaluate(t => renderFrame(t), +t); await p.screenshot({ path: path.join(__dirname, 'cek', `${id}_${t}.png`) }); }
      console.log(id, 'durasi', JSON.parse(fs.readFileSync(path.join(__dirname, 'tl', id + '.js'), 'utf8').slice(10, -1)).durasi, err.length ? 'ERROR ' + err.join(' | ') : 'ok');
    }
    await b.close(); return;
  }
  const pilih = mode === 'semua' ? V.map(v => v.id) : mode.split(',');
  for (const id of pilih) {
    const v = V.find(x => x.id === id); const t0 = Date.now();
    try {
      const tl = tulisTL(v); if (tl.durasi > 45) throw new Error('durasi ' + tl.durasi + ' dtk > 45');
      await lapor(v, { status: 'proses', tahap: 'render frame 0%', pesan: '' });
      const { dir } = await frames(b, v, tl, p => lapor(v, { status: 'proses', tahap: 'render frame ' + Math.round(p * 100) + '%' }));
      await lapor(v, { status: 'proses', tahap: 'campur suara + backsound + SFX' });
      const wav = path.join(TMP, v.id + '_audio', 'mix.wav'); audio(v, tl, wav);
      const nama = `${tanggal()} Anak Pinter ${v.id} ${v.judul}`.replace(/[<>:"/\\|?*]/g, ''), out = path.join(ROOT, 'output', nama); fs.mkdirSync(out, { recursive: true });
      const mp4 = path.join(out, nama + '.mp4'), tmpMp4 = path.join(TMP, v.id + '.mp4');
      await lapor(v, { status: 'proses', tahap: 'encode video' });
      ff(['-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'), '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmpMp4]);
      fs.copyFileSync(tmpMp4, mp4);
      ff(['-ss', '1.2', '-i', tmpMp4, '-frames:v', '1', '-q:v', '2', path.join(out, nama + '.jpg')]);
      fs.writeFileSync(path.join(out, 'caption.txt'), v.hook.join(' ').replace(/\*/g, '') + '\n\nKomen ' + v.komen + ', nanti aku kirimin aksesnya.\n\n#jadianakpinter #parenting #belajaranak');
      await lapor(v, { status: 'siap', tahap: '', pesan: nama + ' (' + tl.durasi + ' dtk)', hasil: nama });
      fs.rmSync(dir, { recursive: true, force: true });
      console.log('SIAP', id, tl.durasi + 's', Math.round((Date.now() - t0) / 1000) + 's render ->', nama);
    } catch (e) { console.log('GAGAL', id, e.message); await lapor(v, { status: 'gagal', tahap: '', pesan: String(e.message).slice(0, 250) }); }
  }
  await b.close();
})().catch(e => { console.error('GAGAL', e.message); process.exit(1); });
