// Pekerja VIDEO IKLAN: 1 tugas = 1 script (angle x funnel) dari Google Doc.
// Alur: bahan (script + PDF jadi halaman + rekaman tools) -> Claude susun script sesuai aturan.js (maks 45 dtk, 30% edukasi, sisanya produk, CTA) -> Claude atur emosi VO per kalimat (vo.json)
// -> Cartesia per segmen (emosi/speed/volume beda-beda) -> sambung -> Whisper timestamp -> Claude susun scene (PANDUAN + PANDUAN_IKLAN)
// -> Claude pilih backsound/SFX sesuai mood funnel -> render -> mix -> upload output/<tgl> Iklan <kode> <funnel> <judul>/ (+ iklan.json)
const fs = require('fs'), path = require('path');
const { pasangLatar } = require('./latar_iklan');
const ATURAN = require('./aturan');

// emosi Cartesia yang boleh dipilih per segmen (API nerima string bebas, jadi kita batasi ke yang umum)
const EMOSI_OK = ['excited', 'enthusiastic', 'confident', 'determined', 'calm', 'content', 'curious', 'surprised', 'serious', 'happy', 'angry', 'sad'];

async function prosesIklan(tg, H) {
  const { claude, lapor, log, run, KIT, KERJA, PY, durasi, rapatkanJeda, suaraCartesia, CT_ANDI, siapkanHalaman, cekHalaman, pilihAudio, susunMix, sejajarkan, unduh, sisaGB, MIN_GB, cekEarshot, NAS } = H;
  const id = tg.id, I = tg.iklan, dir = path.join(KERJA, id), enc = encodeURIComponent;
  log('== iklan', id, I.kode, I.funnel);
  fs.rmSync(dir, { recursive: true, force: true });
  for (const d of ['contoh', 'aset', 'output_sebelumnya', 'vo']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  await lapor(id, 'proses', 'siapkan bahan');

  // ---- bahan ----
  fs.copyFileSync(path.join(KIT, 'worker', 'PANDUAN.md'), path.join(dir, 'PANDUAN.md'));
  fs.copyFileSync(path.join(__dirname, 'PANDUAN_IKLAN.md'), path.join(dir, 'PANDUAN_IKLAN.md'));
  for (const f of ['vids5.js', 'vids3.js', 'vids4.js']) fs.copyFileSync(path.join(KIT, f), path.join(dir, 'contoh', f));
  for (const a of tg.aset || []) {
    const ke = path.join(dir, 'aset', ...a.file.split('/')); fs.mkdirSync(path.dirname(ke), { recursive: true });
    await unduh('/media/iklan/' + a.file.split('/').map(enc).join('/'), ke);
  }
  for (const o of (tg.outputSebelumnya || []).filter(o => o.thumb)) await unduh('/media/output/' + enc(o.thumb), path.join(dir, 'output_sebelumnya', path.basename(o.thumb))).catch(() => {});
  // PDF -> halaman JPG (cache di KERJA/_iklan_hal, dicopy ke hal/)
  const cache = path.join(KERJA, '_iklan_hal');
  const hp = await run(PY, ['-I', path.join(__dirname, 'halaman.py'), path.join(dir, 'aset'), cache], { timeout: 10 * 60e3 });
  if (hp.code !== 0) throw new Error('render halaman PDF gagal: ' + hp.err.slice(-300));
  fs.cpSync(cache, path.join(dir, 'hal'), { recursive: true });
  // rekaman tools (video di aset/tools/) -> frame JPG 30fps (lebar 760, biar tajam waktu ditampilin besar) buat helper rekaman()
  const toolsDir = path.join(dir, 'aset', 'tools'), tools = [];
  if (fs.existsSync(toolsDir)) for (const f of fs.readdirSync(toolsDir)) {
    const p = path.join(toolsDir, f);
    if (/\.(mp4|mov|webm|mkv|m4v)$/i.test(f)) {
      const nm = path.parse(f).name.replace(/[^\w-]+/g, '_'), fd = path.join(toolsDir, nm); fs.mkdirSync(fd, { recursive: true });
      const r = await run('ffmpeg', ['-v', 'error', '-y', '-i', p, '-vf', 'fps=30,scale=760:-2', '-q:v', '3', path.join(fd, '%04d.jpg')], { timeout: 10 * 60e3 });
      if (r.code !== 0) { log('rekaman tools gagal', f, r.err.slice(-150)); continue; }
      const n = fs.readdirSync(fd).length, dd = await durasi(p);
      const ket = path.join(toolsDir, nm + '.txt'), info = fs.existsSync(ket) ? fs.readFileSync(ket, 'utf8').trim().split(/\r?\n/) : [];
      tools.push(`### rekaman('aset/tools/${nm}', ${n}, ...) — ${dd.toFixed(1)} detik, ${n} frame`, ...info.map(x => '    ' + x), '');
    } else if (/\.(png|jpe?g|webp)$/i.test(f)) tools.push(`- aset/tools/${f} (screenshot) — pakai asetImg() atau halaman() dengan rasio sesuai`);
  }
  const B = ['# Bahan iklan ' + I.kode + ' ' + I.funnel, '',
    `## Angle ${I.kode}: ${I.judul}`, 'Target: ' + I.target, '', `## Funnel: ${I.funnel} · ${I.funnelNama}`, I.funnelKet, '',
    '## Script (Detik | Naskah)', ...I.baris.map((b, i) => `${i + 1}. [${b.detik} dtk] ${b.teks}`), '',
    '## Aset', '- aset/before.png, aset/after.jpg = foto asli founder sebelum & sesudah turun 30 kg (pakai beforeAfter())',
    '- hal/indeks.md = daftar semua halaman PDF (ebook 149 halaman, kalender menu 90 hari, daftar belanja 90 hari) + teks tiap halaman. Gambar halamannya di hal/<nama>/pNNN.jpg (boleh dilihat pakai Read).', '',
    '## Rekaman / screenshot tools asli', ...(tools.length ? tools : ['(BELUM ADA — pakai toolsKartu() untuk kalimat yang nyebut fitur tools/aplikasi, jangan bikin tiruan layar)'])];
  // brief emosi per video (opsional): 00_LEBIHFIT/iklan/brief/<kode>_<funnel>.md
  const briefF = path.join(KIT, '..', 'iklan', 'brief', `${I.kode}_${I.funnel}.md`);
  if (fs.existsSync(briefF)) B.push('', '## Brief emosi (WAJIB diikuti: emosi VO, visual, thumbnail, SFX)', fs.readFileSync(briefF, 'utf8'));
  fs.writeFileSync(path.join(dir, 'bahan.md'), B.join('\n'));

  // ---- script final: maks 45 dtk, 30% edukasi -> produk -> CTA (aturan.js) ----
  await lapor(id, 'proses', 'Claude susun script 45 detik');
  I.baris = await ATURAN.susunScript(dir, I, claude, log);
  // script asli di bahan.md diganti script final, biar tahap VO & scene nggak nyampur dua versi
  const s0 = B.indexOf('## Script (Detik | Naskah)'), s1 = B.indexOf('## Aset');
  B.splice(s0, s1 - s0, '## Script', ...I.baris.map((b, i) => `${i + 1}. [${b.bagian}] ${b.teks}`), '');
  fs.writeFileSync(path.join(dir, 'bahan.md'), B.join('\n'));

  // ---- VO: emosi per kalimat ----
  await lapor(id, 'proses', 'Claude atur emosi VO');
  await claude(dir, `Ini video IKLAN. Baca PANDUAN_IKLAN.md dan bahan.md (bagian Script, dan Brief emosi kalau ada: emosi & speed tiap bagian ikut brief). Tugasmu: siapkan naskah VO per segmen dengan emosi yang pas.\n` +
    `Tulis vo.json: {"segmen":[{"baris":<nomor baris script 1-${I.baris.length}>,"teks":"...","emosi":"<salah satu: ${EMOSI_OK.join(', ')}>","speed":<0.9-1.2>,"volume":<0.9-1.3>,"jeda":<detik hening setelahnya 0.12-0.45>}],"mood":"<mood musik yang cocok, 1 kalimat>"}.\n` +
    `ATURAN: (1) Kata-katanya HARUS sama dengan script, urutan sama, tidak ditambah/dikurangi/diparafrase. Yang boleh diubah cuma: typo jelas ("ebbok"->"ebook", "Strategu"->"Strategi", "dapetintools"->"dapetin tools", "gapernah"->"gak pernah", spasi dobel), tanda baca, dan ANGKA/SINGKATAN ditulis seperti diucapkan ("30kg"->"tiga puluh kilo", "99 ribu"->"sembilan puluh sembilan ribu", "520"->"lima ratus dua puluh", "20+"->"dua puluh lebih", "&"->"dan"). ` +
    `Kalimat yang jelas-jelas rusak/dobel (mis. "gue tetap tapi tetap") boleh dirapikan seminimal mungkin. ` +
    `(2) Satu baris script boleh dipecah jadi beberapa segmen (per kalimat) kalau emosinya beda: hook = nge-gas/bikin kaget, mitos/masalah = serius/empati, fakta = confident, demo = enthusiastic, harga = confident, CTA = determined tegas. Jangan semua excited. ` +
    `(3) Tanda baca ikut emosi (titik / tanda seru / tanda tanya), jangan pakai "...". (4) Hook detik 0-3 cepat dan nendang (speed 1.05-1.15). Hanya tulis vo.json.`, 'vo');
  const VO = JSON.parse(fs.readFileSync(path.join(dir, 'vo.json'), 'utf8'));
  const seg = (VO.segmen || []).filter(s => s && String(s.teks || '').trim());
  if (!seg.length) throw new Error('vo.json kosong');
  const kata = s => String(s).split(/\s+/).filter(Boolean).length;
  const nScript = I.baris.reduce((n, b) => n + kata(b.teks), 0), nVO = seg.reduce((n, s) => n + kata(s.teks), 0);
  if (nVO < nScript * 0.8 || nVO > nScript * 1.35) throw new Error(`naskah VO melenceng dari script (${nVO} vs ${nScript} kata)`);

  // ---- suara per segmen (Cartesia) lalu disambung ----
  const voice = (tg.vo && /^ct:/.test(tg.vo.voice || '') ? tg.vo.voice.slice(3) : CT_ANDI);
  const parts = [], waktu = []; let t0 = 0;
  for (const [i, s] of seg.entries()) {
    await lapor(id, 'proses', `bikin suara ${i + 1}/${seg.length} (${s.emosi || 'netral'})`);
    const f = path.join(dir, 'vo', String(i).padStart(2, '0') + '.mp3');
    const em = EMOSI_OK.includes(s.emosi) ? s.emosi : 'confident';
    const sp = Math.min(1.25, Math.max(0.85, +s.speed || 1.05)), vol = Math.min(1.4, Math.max(0.8, +s.volume || 1.05));
    await suaraCartesia(voice, String(s.teks).trim(), f, em, { emotion: em, speed: sp, volume: vol });
    await rapatkanJeda(f);
    const d = await durasi(f), jd = Math.min(0.45, Math.max(0.12, +s.jeda || 0.22));
    parts.push(f);
    if (i < seg.length - 1) { const sl = path.join(dir, 'vo', String(i).padStart(2, '0') + '_jeda.mp3');
      await run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', jd.toFixed(3), '-b:a', '192k', sl]); parts.push(sl); }
    waktu.push({ ...s, emosi: em, speed: sp, volume: vol, mulai: t0, akhir: t0 + d }); t0 += d + (i < seg.length - 1 ? jd : 0);
  }
  const narasi = path.join(dir, 'narasi.mp3'), lst = path.join(dir, 'vo', 'list.txt');
  fs.writeFileSync(lst, parts.map(p => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
  const cc = await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ac', '1', '-ar', '44100', '-b:a', '192k', narasi]);
  if (cc.code !== 0) throw new Error('sambung VO gagal: ' + cc.err.slice(-200));
  let dur = await durasi(narasi);
  // batas keras 45 detik: lebih dikit -> dipercepat halus; kelewat jauh -> gagal (jangan sampai suaranya kayak chipmunk)
  if (dur > ATURAN.MAKS) {
    const k = dur / (ATURAN.MAKS - 0.4);
    if (k > ATURAN.TEMPO_MAKS) throw new Error(`VO ${dur.toFixed(1)} detik, kepanjangan buat batas ${ATURAN.MAKS} detik`);
    const cepat = path.join(dir, 'vo', 'cepat.mp3');
    const ac = await run('ffmpeg', ['-v', 'error', '-y', '-i', narasi, '-af', 'atempo=' + k.toFixed(4), '-ar', '44100', '-b:a', '192k', cepat]);
    if (ac.code !== 0) throw new Error('percepat VO gagal: ' + ac.err.slice(-200));
    fs.copyFileSync(cepat, narasi);
    for (const w of waktu) { w.mulai /= k; w.akhir /= k; }
    log('VO', dur.toFixed(1), 'detik -> dipercepat', k.toFixed(2) + 'x'); dur = await durasi(narasi);
    if (dur > ATURAN.MAKS) throw new Error(`VO masih ${dur.toFixed(1)} detik`);
  }
  fs.writeFileSync(path.join(dir, 'naskah.txt'), seg.map(s => String(s.teks).trim()).join(' '));
  fs.writeFileSync(path.join(dir, 'segmen.txt'), `Durasi VO: ${dur.toFixed(2)} detik\n` + waktu.map((w, i) => `${w.mulai.toFixed(2)}-${w.akhir.toFixed(2)} | baris ${w.baris} | ${w.emosi} | ${w.teks}`).join('\n'));
  log('VO iklan', seg.length, 'segmen,', dur.toFixed(1), 'detik');

  // ---- timestamp kata ----
  await lapor(id, 'proses', 'transkrip per kata');
  const pr = await run(PY, [path.join(KIT, 'prep.py'), path.join(dir, 'words.js'), 'v1=' + narasi], { env: { WMODEL: process.env.WMODEL || 'small' }, timeout: 20 * 60e3 });
  if (pr.code !== 0 || !fs.existsSync(path.join(dir, 'words.js'))) throw new Error('prep.py gagal: ' + pr.err.slice(-300));
  const wjs = fs.readFileSync(path.join(dir, 'words.js'), 'utf8');
  const W = JSON.parse(wjs.split('=', 2)[1].split(';window.ENV_ALL')[0]).v1;
  const N = fs.readFileSync(path.join(dir, 'naskah.txt'), 'utf8').split(/\s+/).filter(Boolean);
  sejajarkan(W.map(w => w[2]), N).forEach((t, i) => { if (t != null) W[i][2] = t; });
  for (let i = W.length - 1; i > 0; i--) if (W[i][2] === '') { W[i - 1][1] = W[i][1]; W.splice(i, 1); }
  fs.writeFileSync(path.join(dir, 'words.js'), 'window.WORDS_ALL=' + JSON.stringify({ v1: W }) + ';window.ENV_ALL' + wjs.split(';window.ENV_ALL')[1]);
  fs.writeFileSync(path.join(dir, 'kata.txt'), `Durasi narasi: ${dur.toFixed(2)} detik\nFormat: detik_mulai kata\n` + W.map(w => `${w[0].toFixed(2)} ${w[2]}`).join('\n'));

  // ---- scene ----
  const siapkan = () => {
    siapkanHalaman(dir);
    fs.copyFileSync(path.join(__dirname, 'iklan_lib.js'), path.join(dir, 'iklan_lib.js'));
    for (const h of ['page.html', 'thumb.html']) { const p = path.join(dir, h);
      fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace('<script src="aset.js"></script>', '<script src="aset.js"></script><script src="iklan_lib.js"></script>')); }
    pasangLatar(dir, I.kode, I.funnel);   // background per scene sesuai naskah + kaos Bangfit beda tiap video (revisi 2026-12-06)
  };
  await lapor(id, 'proses', 'Claude nyusun scene iklan');
  await claude(dir, `Bikin video IKLAN @lebihfit. Baca PANDUAN.md sampai habis, lalu PANDUAN_IKLAN.md (aturan iklan, MENANG kalau bertentangan), bahan.md, segmen.txt (kapan tiap kalimat diucapkan + emosinya), ` +
    `kata.txt (durasi ${dur.toFixed(1)} detik), contoh/vids5.js, dan hal/indeks.md (cari halaman yang cocok pakai Grep, lihat gambarnya pakai Read kalau perlu). ` +
    `Lalu tulis vids.js, keys.json, thumb.js, meta.json. Setiap kalimat yang nyebut produk/isi ebook/kalender/daftar belanja/hasil/harga HARUS ada visual aslinya pas katanya diucapkan. Preview isi produk WAJIB BESAR: isi ebook/kalender/daftar belanja pakai scrollHalaman() yang digulir ke halaman yang cocok tepat di kata VO, fitur tools pakai rekaman() layar asli (lihat Timeline di bahan.md) — jangan kecil. ` +
    `Jangan ubah file lain. Akhiri dengan ringkasan 2 kalimat.`, 'scene', ['Read', 'Write', 'Edit', 'Glob', 'Grep']);
  for (const f of ['vids.js', 'keys.json', 'thumb.js', 'meta.json']) if (!fs.existsSync(path.join(dir, f))) throw new Error('Claude nggak nulis ' + f);
  let salah = [];
  for (let coba = 0; coba < 3; coba++) {
    siapkan();
    // gambar yang dirujuk vids.js harus ada
    const vj = fs.readFileSync(path.join(dir, 'vids.js'), 'utf8');
    for (const m of vj.matchAll(/['"`]((?:hal|aset)\/[^'"`$]+\.(?:jpe?g|png|webp))['"`]/g)) if (!fs.existsSync(path.join(dir, m[1]))) salah.push('Gambar nggak ada: ' + m[1]);
    // preview produk harus besar (feedback klien): halaman() lebar >= 700, rekaman() lebar >= 560 (tumpukan() boleh kecil)
    for (const m of vj.matchAll(/(?<![\w.])halaman\(\s*[^,]+,\s*[^,]+,\s*[^,]+,\s*(\d+)/g)) if (+m[1] < 700) salah.push(`Preview halaman kekecilan (lebar ${m[1]}): ${m[0].slice(0, 70)} — pakai scrollHalaman() atau halaman() lebar >= 760`);
    for (const m of vj.matchAll(/(?<![\w.])rekaman\(\s*[^,]+,\s*[^,]+,\s*[^,]+,\s*[^,]+,\s*(\d+)/g)) if (+m[1] < 560) salah.push(`Rekaman tools kekecilan (lebar ${m[1]}) — pakai lebar 600-620, x 540, y 730`);
    salah = [...new Set([...salah, ...await cekHalaman(dir, dur)])];
    if (!salah.length) break;
    log('perbaikan iklan', coba + 1, salah.join(' | ').slice(0, 400));
    if (coba === 2) break;
    await lapor(id, 'proses', 'Claude benerin error');
    await claude(dir, `Video sudah dites dan ada masalah:\n- ${salah.slice(0, 20).join('\n- ')}\n\nPerbaiki vids.js / thumb.js / keys.json (cek kata di kata.txt, nama file di hal/indeks.md, API di PANDUAN.md + PANDUAN_IKLAN.md). Jangan ubah file lain.`, 'fix' + (coba + 1));
    salah = [];
  }
  if (salah.some(s => /ERROR|Gambar nggak ada/.test(s))) throw new Error('masih error: ' + salah.join(' | ').slice(0, 300));

  // ---- backsound + SFX sesuai mood ----
  await lapor(id, 'proses', 'Claude pilih backsound/SFX');
  let pa = null;
  try {
    pa = await pilihAudio(dir, { musik: true, sfx: true, tema: 'auto', instruksi:
      `INI VIDEO IKLAN ${I.funnel} (${I.funnelKet}). Mood dari naskah VO: ${VO.mood || '-'}. Baca juga segmen.txt (emosi tiap kalimat) dan Brief emosi di bahan.md kalau ada (SFX ikut brief). ` +
      `Backsound harus cocok dengan mood dan funnel: TOF = bikin penasaran lalu yakin, MOF = upbeat demo produk, BOF = closing yang mendorong beli (energi naik). ` +
      `SFX WAJIB di: hook detik 0-1, tiap angka/hasil penting (30 kilo, kalori, 149 halaman, 90 hari), munculnya harga, dan CTA klik link (pakai riser/impact). Maks 10.` }, dur);
    log('audio iklan:', pa.musik ? path.basename(pa.musik.file) : '-', '| sfx', pa.sfx.length);
  } catch (e) { log('audio iklan gagal, lanjut tanpa:', e.message); }

  // ---- render + mix ----
  await lapor(id, 'proses', 'render video');
  if (sisaGB() < MIN_GB) throw new Error(`Disk penuh: sisa ${sisaGB().toFixed(1)} GB (butuh minimal ${MIN_GB} GB)`);
  const frames = path.join(dir, 'frames'); fs.mkdirSync(frames, { recursive: true });
  const rr = await run('node', [path.join(KIT, 'render.js')], { env: { PAGE: path.join(dir, 'page.html'), DUR: String(dur), OUT: frames, RW: process.env.RW || '6' }, timeout: 120 * 60e3 });
  if (rr.code !== 0) throw new Error('render gagal: ' + (rr.err || rr.out).slice(-300));
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  const bersih = s => String(s || '').replace(/[<>:"/\\|?*\x00-\x1f]+/g, '').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '');
  const nama = (new Date().toISOString().slice(0, 10).replace(/-/g, '') + ` Iklan ${I.kode} ${I.funnel} ` + bersih(I.judul)).slice(0, 90).trim();
  const mp4 = path.join(dir, nama + '.mp4');
  await lapor(id, 'proses', 'mix suara');
  const { fa, fb } = susunMix(path.join(frames, '%05d.jpg'), narasi, pa && pa.musik, pa ? pa.sfx : [], dur);
  const er = await run('ffmpeg', [...fa, ...fb, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]);
  if (er.code !== 0) throw new Error('encode gagal: ' + er.err.slice(-300));
  await lapor(id, 'proses', 'cek suara (earshot)');
  await cekEarshot(mp4, dir).catch(e => log('earshot error', e.message));

  // ---- upload ----
  await lapor(id, 'proses', 'upload ke output');
  const info = { kode: I.kode, funnel: I.funnel, judul: I.judul, urut: I.urut, hook: meta.judul || '', durasi: +dur.toFixed(1), job: id };
  fs.writeFileSync(path.join(dir, 'iklan.json'), JSON.stringify(info, null, 1));
  for (const [f, n] of [[mp4, nama + '.mp4'], [path.join(dir, 'thumb.jpg'), nama + '.jpg'], [path.join(dir, 'iklan.json'), 'iklan.json']]) {
    const r = await fetch(`${NAS}/api/upload?ke=output&folder=${enc(nama)}&nama=${enc(n)}`, { method: 'POST', body: fs.readFileSync(f) });
    if (!r.ok) throw new Error('upload gagal ' + n);
  }
  const resep = path.join(KIT, 'hasil', nama); fs.mkdirSync(resep, { recursive: true });
  for (const f of ['vids.js', 'keys.json', 'thumb.js', 'meta.json', 'naskah.txt', 'script_iklan.json', 'vo.json', 'segmen.txt', 'words.js', 'bahan.md', 'audio.json', 'earshot.txt', 'iklan.json', 'latar.json', 'otak.md']) if (fs.existsSync(path.join(dir, f))) fs.copyFileSync(path.join(dir, f), path.join(resep, f));
  for (const d of ['frames', 'hal', 'aset']) fs.rmSync(path.join(dir, d), { recursive: true, force: true });
  await lapor(id, 'siap', 'selesai', { hasil: nama, pesan: `${I.kode} ${I.funnel} · ${meta.judul || I.judul}` });
  log('== iklan selesai', id, '->', nama);
}
module.exports = { prosesIklan };
