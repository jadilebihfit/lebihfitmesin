// Tambah SFX dari Openverse (api.openverse.org, tanpa API key) ke pustaka audio — HANYA CC0 / domain publik (aman komersial).
// Pakai: node tools/pustaka-openverse.js [folder-pustaka]   (default 00_LEBIHFIT/audio). Aman diulang: file yang sudah ada dilewati.
// Batas anonim Openverse: 100 request/menit, 1000/hari -> query sedikit, jeda antar request.
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'audio'));
const KAT = path.join(OUT, 'katalog.json');
const katalog = JSON.parse(fs.readFileSync(KAT, 'utf8'));
const ada = new Set(katalog.sfx.map(x => x.file)), adaId = new Set(katalog.sfx.map(x => x.openverse).filter(Boolean));
const bersih = s => String(s).toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const jeda = ms => new Promise(r => setTimeout(r, ms));
const UA = { 'User-Agent': 'lebihfit-studio/1.0 (pustaka audio)' };

// kategori yang kurang di pustaka (sebagian besar sudah UI/whoosh): suara gym + reaksi + aksen video edukasi
// [kategori, query, grup, pakai_untuk, maks]
const CARI = [
  ['gym-beban', 'dumbbell drop', 'gym', 'Beban jatuh / latihan berat / angka beban', 5],
  ['gym-beban', 'barbell weights clang', 'gym', 'Plat beban beradu, suasana gym', 5],
  ['gym-beban', 'kettlebell', 'gym', 'Latihan beban, aksen gerakan', 3],
  ['gym-napas', 'heavy breathing exhale', 'gym', 'Capek, ngos-ngosan, akhir set', 4],
  ['gym-napas', 'grunt effort', 'gym', 'Angkat beban berat, usaha keras', 4],
  ['jantung', 'heartbeat', 'general', 'Kardio, deg-degan, kesehatan jantung', 4],
  ['peluit', 'whistle referee', 'gym', 'Mulai / stop, aba-aba latihan', 4],
  ['crowd', 'crowd cheer', 'gym', 'Pencapaian, rekor, level tinggi', 4],
  ['crowd', 'applause short', 'general', 'Selamat / berhasil', 4],
  ['crowd', 'crowd gasp', 'general', 'Fakta mengejutkan', 3],
  ['crowd', 'laugh audience', 'general', 'Lucu / sindiran', 3],
  ['jam', 'clock ticking', 'general', 'Waktu, durasi istirahat, puasa', 4],
  ['jam', 'stopwatch beep', 'gym', 'Timer interval / HIIT', 4],
  ['makan', 'eating crunch', 'general', 'Makanan / camilan', 4],
  ['makan', 'drinking gulp', 'general', 'Minum air / suplemen', 3],
  ['tubuh', 'bone crack', 'general', 'Cedera / sendi / pemanasan', 3],
  ['tubuh', 'punch hit', 'gym', 'Tinju, pukulan, menekankan poin', 5],
  ['tubuh', 'footsteps running', 'gym', 'Lari / kardio', 4],
  ['tidur', 'snoring', 'general', 'Tidur / kurang tidur', 3],
  ['tidur', 'yawn', 'general', 'Ngantuk / capek', 3],
  ['aksen', 'cash register', 'general', 'Uang / harga / hemat', 3],
  ['aksen', 'camera shutter', 'general', 'Foto progres / before-after', 3],
  ['aksen', 'boxing bell', 'gym', 'Mulai ronde / tantangan', 3],
  ['aksen', 'game over', 'general', 'Gagal / salah', 3],
  ['aksen', 'level up', 'gym', 'Naik level / progres', 3],
];

(async () => {
  let baru = 0, req = 0;
  for (const [kat, q, grup, pakai, maks] of CARI) {
    const url = `https://api.openverse.org/v1/audio/?q=${encodeURIComponent(q)}&license=cc0,pdm&page_size=20&mature=false`;
    let d;
    try { const r = await fetch(url, { headers: UA }); req++; if (r.status === 429) { console.log('kena limit Openverse, berhenti dulu'); break; } d = await r.json(); }
    catch (e) { console.log('gagal cari', q, e.message); continue; }
    // pendek (SFX) dan ada file langsung; satu kreator maks 2 biar variatif
    const perKreator = {};
    const pilih = (d.results || []).filter(x => x.url && x.duration && x.duration <= 8000 && x.duration >= 150 && !adaId.has(x.id) && ['cc0', 'pdm'].includes(x.license))
      .filter(x => (perKreator[x.creator] = (perKreator[x.creator] || 0) + 1) <= 2).slice(0, maks);
    for (const x of pilih) {
      const ext = (path.extname(new URL(x.url).pathname) || '.' + (x.filetype || 'mp3')).toLowerCase();
      if (!/^\.(mp3|wav|ogg|flac)$/.test(ext)) continue;
      const rel = `sfx/${grup}/openverse-${kat}/${bersih(x.title)}-${x.id.slice(0, 6)}${ext}`, ke = path.join(OUT, rel);
      if (ada.has(rel)) continue;
      try { const r = await fetch(x.url, { headers: UA }); if (!r.ok) throw new Error(r.status); fs.mkdirSync(path.dirname(ke), { recursive: true }); fs.writeFileSync(ke, Buffer.from(await r.arrayBuffer())); }
      catch (e) { console.log('gagal unduh', x.title, e.message); continue; }
      katalog.sfx.push({ file: rel, nama: bersih(x.title), judul: x.title, kategori: 'openverse-' + kat, grup, cocok: grup === 'gym' ? ['gym', 'general'] : ['general'],
        deskripsi: `${q}: ${x.title}`.slice(0, 160), pakai_untuk: [pakai], tags: (x.tags || []).map(t => t.name).slice(0, 8), durasi: +(x.duration / 1000).toFixed(2),
        sumber: 'Openverse / ' + (x.source || '') + ' — ' + (x.creator || '?'), asal: x.foreign_landing_url, openverse: x.id, lisensi: x.license === 'cc0' ? 'CC0-1.0' : 'Domain publik' });
      ada.add(rel); adaId.add(x.id); baru++;
    }
    console.log(`${q}: +${pilih.length}`);
    await jeda(800);
  }
  katalog.diubah = new Date().toISOString();
  fs.writeFileSync(KAT, JSON.stringify(katalog, null, 1));
  const L = path.join(OUT, 'LISENSI.md'); let lis = fs.readFileSync(L, 'utf8');
  if (!lis.includes('openverse.org')) lis = lis.replace(/\n\nTotal:/, '\n| https://openverse.org (api.openverse.org) | SFX gym/crowd/napas/jantung/aksen (Freesound dll). Hanya CC0 / domain publik. Bukti lisensi per file: field `asal` di katalog.json | CC0 1.0 / PD |\n\nTotal:');
  fs.writeFileSync(L, lis);
  console.log('selesai: SFX baru', baru, '| request', req, '| total SFX', katalog.sfx.length);
})();
