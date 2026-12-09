// BRAIN LEBIHFIT: nempelin otak konten (hook, thumbnail, storytelling, copy iklan) ke prompt Claude yang nulis konten.
// Isi brain di 00_LEBIHFIT/brain (SENGAJA di luar repo: ada materi berbayar, repo ini public). Dibaca ulang tiap job -> edit brain nggak perlu restart pekerja.
const fs = require('fs'), path = require('path');
const BRAIN = process.env.BRAIN || path.resolve(__dirname, '..', '..', 'brain');
const ada = (d, f) => fs.existsSync(path.join(d, f));

const DASAR = 'WAJIB DULUAN: baca brain/BRAIN.md sampai habis dan brain/produk.md. BRAIN menang atas PANDUAN soal hook, judul, thumbnail, dan copy; catatan user dan aturan teknis PANDUAN tetap menang. ' +
  'Contoh pola hook cari pakai Grep di brain/BANK-HOOK.md (jangan dibaca utuh). ' +
  'Tulis juga otak.md (singkat, boleh walau ada larangan bikin file lain): penonton + suara di kepalanya, 8 kandidat hook (tipe, emosi, nilai), yang dipilih + alasannya. ';
const MODE = {
  naskah: DASAR + 'Naskah ikut BRAIN bagian 1, 2, 4: kalimat pertama = hook terpilih, jawaban utama ditaruh di akhir, tutup dengan 1 ajakan + alasannya.',
  slide: DASAR + 'Cover, alur slide, dan caption ikut BRAIN bagian 1-4. Fakta tetap dari jurnal; hook nggak boleh lebih heboh dari temuan jurnalnya.',
  scene: DASAR + 'Kalau otak.md sudah ada (dari tahap naskah), pakai hook itu dan lanjutin, jangan mulai dari nol. Narasi/VO SUDAH TERKUNCI. Yang lo garap: judul scene 1, visual 3 detik pertama, thumb.js, dan judul di meta.json (BRAIN bagian 2-3). Bikin 4 kandidat thumbnail di otak.md, pilih yang paling bikin gatel tanpa ngebocorin jawaban, dan jangan ngulang pola di output_sebelumnya/.',
  script: DASAR + 'Ini SCRIPT IKLAN berbayar: ikut BRAIN bagian 1, 2, 5. Susunan edukasi/produk/CTA dan batas kata di bawah MENANG atas BRAIN.',
  iklan: DASAR + 'Kalau otak.md sudah ada, lanjutin dari situ. VO/script SUDAH TERKUNCI. Yang lo garap: judul & visual scene 1, teks di layar, thumb.js, judul meta.json (BRAIN bagian 2, 3, 5 sesuai funnel di bahan.md). Bikin 4 kandidat thumbnail di otak.md. Klaim cuma yang ada di script dan produk.md. Harga di thumbnail cuma buat BOF.',
};
function mode(dir, label) {
  if (label === 'naskah') return ada(dir, 'PANDUAN_SLIDE.md') ? 'slide' : 'naskah';
  if (label === 'script') return 'script';
  if (label === 'scene') return ada(dir, 'PANDUAN_IKLAN.md') ? 'iklan' : 'scene';
  return null;   // vo, persis, fix, audio, dst: nggak nulis copy baru
}
// salin brain ke folder job (Claude jalan di situ) lalu balikin prompt yang sudah ditempelin otak
function pasang(dir, prompt, label, log = () => {}) {
  const m = mode(dir, label);
  if (!m) return prompt;
  try {
    const ke = path.join(dir, 'brain'); fs.mkdirSync(ke, { recursive: true });
    for (const f of ['BRAIN.md', 'produk.md']) fs.copyFileSync(path.join(BRAIN, f), path.join(ke, f));
    const sb = path.join(BRAIN, 'sumber');
    for (const f of fs.existsSync(sb) ? fs.readdirSync(sb) : []) if (f.endsWith('.md')) fs.copyFileSync(path.join(sb, f), path.join(ke, f));
  } catch (e) { log('BRAIN nggak kebaca, lanjut tanpa:', e.message); return prompt; }
  log('brain:', m);
  return MODE[m] + '\n\n' + prompt;
}
const CHAT = `OTAK KONTEN: sebelum bikin/revisi ide, hook, naskah, caption, thumbnail, gambar iklan, script iklan, teks Meta, atau baca angka iklan, WAJIB baca ${path.join(BRAIN, 'BRAIN.md')} dan ${path.join(BRAIN, 'produk.md')} lalu ikuti. Materi lengkap di ${path.join(BRAIN, 'sumber')} (pakai Grep). Folder brain berisi materi berbayar: JANGAN disalin ke _kit atau di-push.`;
module.exports = { pasang, mode, BRAIN, CHAT };
