// Bikin pustaka backsound + SFX (semua CC0) dan kelompokin ke gym / general.
// Pakai: node tools/pustaka-audio.js <folder-unduhan> <folder-tujuan>
//   <folder-unduhan> berisi hasil ekstrak zip:
//     x_sfxkit/sfx-kit-main        (github.com/wyzowl/sfx-kit)        SFX 320, CC0
//     x_alvana/alvana-audio-main   (github.com/seyedpouramir/alvana-audio) musik, CC0 kecuali corporate (dibuang)
//   musik SoundKit (github.com/soundza/soundkit, CC0) diunduh langsung dari soundza.com
const fs = require('fs'), path = require('path');
const [SRC, OUT] = process.argv.slice(2).map(p => p && path.resolve(p));
if (!SRC || !OUT) { console.log('pakai: node tools/pustaka-audio.js <folder-unduhan> <folder-tujuan>'); process.exit(1); }
const SFXK = path.join(SRC, 'x_sfxkit', 'sfx-kit-main'), ALV = path.join(SRC, 'x_alvana', 'alvana-audio-main');
const salin = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
const katalog = { dibuat: new Date().toISOString(), musik: [], sfx: [] };

// ---------- SFX (wyzowl/sfx-kit) ----------
const SFX_GYM = new Set(['whooshes', 'swishes-and-zips', 'reverse-whooshes', 'risers-and-fallers', 'impacts', 'cinematic-hits', 'booms-and-bass', 'time', 'celebration']);
const SFX_JUGA_GYM = new Set(['pops', 'tones', 'shimmers', 'logo-stings', 'data', 'bounce-spin-zoom', 'notifications', 'appear-and-vanish', 'shape-changes']);
const sj = JSON.parse(fs.readFileSync(path.join(SFXK, 'sounds.json'), 'utf8'));
const daftar = sj.sounds || sj.items || [];
for (const s of daftar) {
  const asal = path.join(SFXK, s.file || s.path || '');
  if (!fs.existsSync(asal)) continue;
  const kat = path.basename(path.dirname(asal));
  const grup = SFX_GYM.has(kat) ? 'gym' : 'general';
  const rel = `sfx/${grup}/${kat}/${path.basename(asal)}`;
  salin(asal, path.join(OUT, rel));
  katalog.sfx.push({
    file: rel, nama: s.id, judul: s.name, kategori: kat, grup,
    cocok: grup === 'gym' ? ['gym', 'general'] : SFX_JUGA_GYM.has(kat) ? ['general', 'gym'] : ['general'],
    deskripsi: s.description, pakai_untuk: s.use_for, hindari: s.avoid_for, tags: s.tags,
    durasi: s.duration ?? s.length, sync: s.sync, volume_di_bawah_suara_db: s.under_voiceover_db ?? (s.level && s.level.under_voiceover_db), sumber: 'wyzowl/sfx-kit', lisensi: 'CC0-1.0',
  });
}

// ---------- Musik (alvana-audio) ----------
const ALV_GYM = new Set(['hiphop', 'synthwave', 'upbeat', 'funk']);
const ALV_GENERAL = new Set(['ambient', 'calm', 'chill', 'lofi', 'sad', 'intro']);
// dibuang: chiptune (8-bit, kesan game murahan), horror, scifi, dark (jingle game over), corporate (CC BY, wajib kredit)
const ix = JSON.parse(fs.readFileSync(path.join(ALV, 'index.json'), 'utf8'));
for (const m of ix.music) {
  if (m.lic !== 'CC0-1.0') continue;
  const grup = ALV_GYM.has(m.mood) ? 'gym' : ALV_GENERAL.has(m.mood) ? 'general' : null;
  if (!grup || (m.mood === 'ambient' && m.album === 'Caves')) continue;   // drone gua gelap, nggak cocok
  const nama = `${m.mood}-${path.basename(m.file, '.mp3')}`;
  const rel = `musik/${grup}/${nama}.mp3`;
  salin(path.join(ALV, m.file), path.join(OUT, rel));
  if (m.cues && fs.existsSync(path.join(ALV, m.cues))) salin(path.join(ALV, m.cues), path.join(OUT, `musik/${grup}/${nama}.cues.json`));
  const energik = m.intensity === 'high' || (m.bpm >= 100 && m.intensity !== 'low');
  katalog.musik.push({ file: rel, judul: m.title, artis: m.artist, mood: m.mood, tags: m.tags, durasi: m.dur, bpm: Math.round(m.bpm), intensitas: m.intensity,
    mulai: m.start, akhir: m.ending, grup, cocok: grup === 'gym' ? ['gym'] : energik && ['lofi', 'chill'].includes(m.mood) ? ['general', 'gym'] : ['general'],
    cues: fs.existsSync(path.join(OUT, `musik/${grup}/${nama}.cues.json`)) ? `musik/${grup}/${nama}.cues.json` : null, sumber: 'seyedpouramir/alvana-audio', lisensi: 'CC0-1.0' });
}

// ---------- Musik (soundza/soundkit) ----------
const SK = {
  gym: ['power-of-the-beat', 'techno-drive', 'now-thats-automation', 'orchestral-ending', 'cyberpunk-moonlight-sonata'],
  general: ['peaceful-days', 'emotional-piano', 'ambient-arp-pad', 'summer-memories', 'first-light-particles', 'at-home', 'a-place-i-call-home', 'where-was-i',
    'prairie-nights', 'field-of-dreams', 'where-time-stands-still', 'observing-the-star', 'hot-spring-town', 'casual-afternoon', 'sand-castles', 'cinematic-synth-pad'],
};   // dibuang: happy-adventure, flowerbed-fields, magic-town (8-bit), insistent (drone horor)

(async () => {
  const reg = (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'x_soundkit', 'soundkit-main', 'registry.json'), 'utf8')).items; } catch { return []; } })();
  for (const [grup, names] of Object.entries(SK)) for (const n of names) {
    const rel = `musik/${grup}/soundkit-${n}.mp3`, ke = path.join(OUT, rel);
    if (!fs.existsSync(ke)) {
      const r = await fetch(`https://soundza.com/soundkit/${n}.mp3`);
      if (!r.ok) { console.log('gagal unduh', n, r.status); continue; }
      fs.mkdirSync(path.dirname(ke), { recursive: true }); fs.writeFileSync(ke, Buffer.from(await r.arrayBuffer()));
    }
    const it = reg.find(i => i.name === n) || {};
    katalog.musik.push({ file: rel, judul: it.title || n, deskripsi: it.description, mood: grup === 'gym' ? 'energik' : 'tenang', grup, cocok: [grup],
      sumber: 'soundza/soundkit', lisensi: 'CC0-1.0' });
  }
  fs.writeFileSync(path.join(OUT, 'katalog.json'), JSON.stringify(katalog, null, 1));
  const hit = (k, g) => katalog[k].filter(x => x.grup === g).length;
  fs.writeFileSync(path.join(OUT, 'LISENSI.md'), `# Pustaka audio LEBIHFIT

Semua file di folder ini berlisensi **CC0 1.0** (domain publik): bebas dipakai, termasuk komersial, tanpa wajib kredit.

| Sumber | Isi | Lisensi |
|---|---|---|
| https://github.com/wyzowl/sfx-kit | SFX (WAV 48 kHz) | CC0 1.0 |
| https://github.com/seyedpouramir/alvana-audio | Musik (MP3, -16 LUFS, + file cues: bpm/beat/drop). Lagu \`corporate\` (CC BY) sengaja TIDAK diambil | CC0 1.0 |
| https://github.com/soundza/soundkit | Musik/bed (MP3) | CC0 1.0 |

Isi: musik gym ${hit('musik', 'gym')}, musik general ${hit('musik', 'general')}, SFX gym ${hit('sfx', 'gym')}, SFX general ${hit('sfx', 'general')}.
Daftar lengkap + metadata (pakai_untuk, hindari, sync, bpm): \`katalog.json\`. Dibuat ulang dengan \`_kit/tools/pustaka-audio.js\`.
`);
  console.log('musik gym', hit('musik', 'gym'), '| musik general', hit('musik', 'general'), '| sfx gym', hit('sfx', 'gym'), '| sfx general', hit('sfx', 'general'));
})();
