// Tambahan pustaka audio (semua CC0 / domain publik), digabung ke katalog.json yang sudah ada.
// Pakai: node tools/pustaka-audio-tambah.js <folder-unduhan> <folder-tujuan>
//   <folder-unduhan>/x_freepd    = git clone --sparse github.com/0lhi/FreePD (branch stream): Epic Upbeat Electronic Romance Scoring
//   <folder-unduhan>/x_soundkit/soundkit-main = zip github.com/soundza/soundkit (SFX diunduh WAV dari soundza.com)
//   AudioScape (github.com/Joejibobo/audioscape-music): katalog + file m4a dari GitHub releases, HANYA CC0-1.0 / PD
const fs = require('fs'), path = require('path');
const [SRC, OUT] = process.argv.slice(2).map(p => p && path.resolve(p));
if (!SRC || !OUT) { console.log('pakai: node tools/pustaka-audio-tambah.js <folder-unduhan> <folder-tujuan>'); process.exit(1); }
const KAT = path.join(OUT, 'katalog.json');
const katalog = fs.existsSync(KAT) ? JSON.parse(fs.readFileSync(KAT, 'utf8')) : { musik: [], sfx: [] };
const ada = new Set([...katalog.musik, ...katalog.sfx].map(x => x.file));
const tambah = (jenis, e) => { if (!ada.has(e.file)) { katalog[jenis].push(e); ada.add(e.file); return true; } return false; };
const bersih = s => String(s).toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
async function unduh(url, ke) {
  if (fs.existsSync(ke) && fs.statSync(ke).size > 0) return true;
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); fs.mkdirSync(path.dirname(ke), { recursive: true }); fs.writeFileSync(ke, Buffer.from(await r.arrayBuffer())); return true; }
    catch (e) { if (i === 2) { console.log('gagal', url, e.message); return false; } }
  }
}
async function antre(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); })); }
const hit = { musik: 0, sfx: 0 };

(async () => {
  // ---------- FreePD (Kevin MacLeod, CC0) ----------
  const FPD = path.join(SRC, 'x_freepd');
  const FPD_GRUP = { Epic: 'gym', Upbeat: 'gym', Electronic: 'gym', Romance: 'general', Scoring: 'general' };
  const judulFreePD = new Set();
  if (fs.existsSync(FPD)) for (const [kat, grup] of Object.entries(FPD_GRUP)) {
    const dir = path.join(FPD, kat); if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(f => /\.mp3$/i.test(f))) {
      const rel = `musik/${grup}/freepd-${kat.toLowerCase()}-${bersih(path.parse(f).name)}.mp3`, ke = path.join(OUT, rel);
      if (!fs.existsSync(ke)) { fs.mkdirSync(path.dirname(ke), { recursive: true }); fs.copyFileSync(path.join(dir, f), ke); }
      judulFreePD.add(bersih(path.parse(f).name));
      if (tambah('musik', { file: rel, judul: path.parse(f).name, artis: 'Kevin MacLeod', mood: kat.toLowerCase(), grup, cocok: [grup], sumber: 'FreePD (0lhi/FreePD)', lisensi: 'CC0-1.0' })) hit.musik++;
    }
  }

  // ---------- AudioScape (hanya CC0 / PD, dikurasi) ----------
  const r = await fetch('https://raw.githubusercontent.com/Joejibobo/audioscape-music/main/catalog.json');
  const ASJ = await r.json(), AS = ASJ.tracks;
  for (const x of AS) x.remote.url = new URL(x.remote.url, ASJ.baseURL).href;
  const WL = /Komiku|Kevin MacLeod|Rafael Krux|HoliznaCC0|Loyalty Freak|TRG Banks|Ondrosik|Spring Spring|Pro Sensory|Tsorthan Grove|Kistol|^TAD$|obscure music|Umplix|John Bartmann|Maarten Schellekens|Zane Little|Musopen|Kimiko Ishizaka|Marine Chamber|Bryan Teoh/;
  const top = s => Object.keys(s || {}).sort((a, b) => s[b] - s[a])[0];
  const pilih = [], kuota = { epik: 45, synth: 30, ambient: 25 };
  const kandidat = AS.filter(x => ['CC0-1.0', 'PD'].includes(x.licence && x.licence.licence) && !x.tags.excluded && !x.tags.vocal && x.duration >= 45 && x.duration <= 420
    && !judulFreePD.has(bersih(x.title))).sort((a, b) => b.tags.energy - a.tags.energy);
  for (const x of kandidat) {
    const st = top(x.tags.styles), e = x.tags.energy, aksi = !!(x.tags.moods || {}).action, wl = WL.test(x.artist);
    let grup = null, gaya = null;
    if (st === 'regencyClassical') { grup = 'general'; gaya = 'klasik'; }
    else if (!wl) continue;
    else if (st === 'noirJazz') { grup = 'general'; gaya = 'jazz'; }
    else if (st === 'modernMinimal') { grup = e >= 0.72 && aksi ? 'gym' : 'general'; gaya = 'modern'; }
    else if (st === 'epicFantasy' && e >= 0.7 && aksi) { grup = 'gym'; gaya = 'epik'; }
    else if (st === 'spaceSynth' && e >= 0.65 && aksi) { grup = 'gym'; gaya = 'synth'; }
    else if (st === 'spaceSynth' && !aksi) { grup = 'general'; gaya = 'ambient'; }
    if (!grup) continue;
    if (kuota[gaya] != null && kuota[gaya]-- <= 0) continue;
    pilih.push({ x, grup, gaya });
  }
  await antre(pilih, 6, async ({ x, grup, gaya }) => {
    const ext = path.extname(new URL(x.remote.url).pathname) || '.m4a';
    const rel = `musik/${grup}/as-${gaya}-${bersih(x.id)}${ext}`;
    if (!(await unduh(x.remote.url, path.join(OUT, rel)))) return;
    if (tambah('musik', { file: rel, judul: x.title, artis: x.artist, mood: gaya, tags: { gaya: x.tags.styles, mood: x.tags.moods, alat: x.tags.instruments },
      durasi: Math.round(x.duration), bpm: Math.round(x.analysis.summary.tempo || 0), energi: +x.tags.energy.toFixed(2), grup, cocok: [grup],
      sumber: 'Joejibobo/audioscape-music', asal: x.licence.source, lisensi: x.licence.licence === 'PD' ? 'Domain publik' : 'CC0-1.0' })) hit.musik++;
  });

  // ---------- SoundKit SFX (CC0, non-AI) ----------
  const SKD = path.join(SRC, 'x_soundkit', 'soundkit-main');
  if (fs.existsSync(SKD)) {
    const reg = JSON.parse(fs.readFileSync(path.join(SKD, 'registry.json'), 'utf8')).items;
    const GYM = new Set(['whoosh', 'impact', 'riser', 'accent']);
    const sfx = reg.filter(i => (i.categories || []).includes('sound') && !(i.categories || []).includes('music'));
    await antre(sfx, 6, async i => {
      const kat = i.categories.find(c => c !== 'sound');
      let url = `https://soundza.com/soundkit/${i.name}.wav`;
      try { url = /download:\s*"([^"]+)"/.exec(fs.readFileSync(path.join(SKD, 'registry', 'soundza', 'sounds', i.name + '.ts'), 'utf8'))[1]; } catch {}
      const grup = GYM.has(kat) ? 'gym' : 'general';
      const rel = `sfx/${grup}/soundkit-${kat}/${i.name}${path.extname(url) || '.wav'}`;
      if (!(await unduh(url, path.join(OUT, rel)))) return;
      if (tambah('sfx', { file: rel, nama: i.name, judul: i.title, kategori: 'soundkit-' + kat, grup, cocok: grup === 'gym' ? ['gym', 'general'] : ['general'],
        deskripsi: i.description, sumber: 'soundza/soundkit', lisensi: 'CC0-1.0' })) hit.sfx++;
    });
  }

  katalog.diubah = new Date().toISOString();
  fs.writeFileSync(KAT, JSON.stringify(katalog, null, 1));
  const n = (k, g) => katalog[k].filter(x => x.grup === g).length;
  const L = path.join(OUT, 'LISENSI.md');
  let lis = fs.existsSync(L) ? fs.readFileSync(L, 'utf8') : '# Pustaka audio LEBIHFIT\n';
  if (!lis.includes('audioscape-music')) lis = lis.replace(/\nIsi:[^\n]*\n/, '\n') + `
## Tambahan
| Sumber | Isi | Lisensi |
|---|---|---|
| https://github.com/0lhi/FreePD (freepd.com, Kevin MacLeod) | Musik Epic/Upbeat/Electronic/Romance/Scoring | CC0 1.0 |
| https://github.com/Joejibobo/audioscape-music | Musik klasik (Bach, Grieg, dll.), jazz, modern, epik, synth. Hanya lagu bertanda CC0-1.0 / domain publik (CC-BY dibuang). Bukti lisensi per lagu: field \`asal\` di katalog.json | CC0 1.0 / PD |
| https://github.com/soundza/soundkit | SFX (WAV, non-AI) | CC0 1.0 |
`;
  lis = lis.replace(/\nTotal:[^\n]*\n?/, '\n') .trimEnd() + `\n\nTotal: musik gym ${n('musik', 'gym')}, musik general ${n('musik', 'general')}, SFX gym ${n('sfx', 'gym')}, SFX general ${n('sfx', 'general')}.\n`;
  fs.writeFileSync(L, lis);
  console.log('baru: musik', hit.musik, 'sfx', hit.sfx, '| total musik gym', n('musik', 'gym'), 'general', n('musik', 'general'), '| sfx gym', n('sfx', 'gym'), 'general', n('sfx', 'general'));
})();
