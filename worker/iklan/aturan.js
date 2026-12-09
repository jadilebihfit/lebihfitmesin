// ATURAN VIDEO IKLAN (user, 2026-12-08): maks 45 detik · 30% depan edukasi · sisanya jelasin isi produk · CTA akhir "klik link di bawah".
// Script dari Google Doc jadi BAHAN: Claude nyusun ulang ke format ini (script_iklan.json), dicek di sini sebelum dibikin suaranya.
const fs = require('fs'), path = require('path');
const MAKS = 45, KATA_MIN = 65, KATA_MAKS = 88, EDU = [0.25, 0.35], TEMPO_MAKS = 1.15;   // VO Cartesia rata-rata ±2,16 kata/detik (48 iklan lama)
const kata = s => String(s || '').split(/\s+/).filter(Boolean).length;
const CTA = /klik link di bawah(?: ini)?[\s.!]*$/i;

function cekScript(S) {
  const B = S && Array.isArray(S.baris) ? S.baris : [], salah = [], urut = ['edukasi', 'produk', 'cta'];
  if (!B.length) return ['"baris" kosong'];
  if (B.some(b => !b || !urut.includes(b.bagian) || !String(b.teks || '').trim())) return ['tiap baris wajib punya "bagian" (edukasi/produk/cta) dan "teks"'];
  for (const u of urut) if (!B.some(b => b.bagian === u)) salah.push(`bagian ${u} belum ada`);
  if (B.some((b, i) => i && urut.indexOf(b.bagian) < urut.indexOf(B[i - 1].bagian))) salah.push('urutan harus edukasi -> produk -> cta');
  const tot = B.reduce((n, b) => n + kata(b.teks), 0), edu = B.filter(b => b.bagian === 'edukasi').reduce((n, b) => n + kata(b.teks), 0) / tot;
  if (tot < KATA_MIN || tot > KATA_MAKS) salah.push(`total ${tot} kata, harus ${KATA_MIN}-${KATA_MAKS}`);
  if (edu < EDU[0] || edu > EDU[1]) salah.push(`edukasi ${Math.round(edu * 100)}% dari total kata, harus ±30% (25-35%)`);
  if (B.some(b => /\d/.test(b.teks))) salah.push('angka harus ditulis seperti diucapkan (huruf)');
  const ct = B.filter(b => b.bagian === 'cta');
  if (ct.length !== 1) salah.push('bagian cta harus satu baris');
  if (!CTA.test(B[B.length - 1].teks)) salah.push('kalimat terakhir harus ditutup "klik link di bawah"');
  return salah;
}

async function susunScript(dir, I, claude, log = () => {}) {
  const f = path.join(dir, 'script_iklan.json'); let salah = [];
  // script yang sudah disetujui user: tiap baris diawali [edukasi]/[produk]/[cta] dan lolos aturan -> dipakai PERSIS, nggak ditulis ulang
  const siap = I.baris.map(b => /^\[(edukasi|produk|cta)\]\s*(.+)$/i.exec(b.teks)).map(m => m && { bagian: m[1].toLowerCase(), teks: m[2].trim() });
  if (siap.every(Boolean) && !cekScript({ baris: siap }).length) { fs.writeFileSync(f, JSON.stringify({ baris: siap }, null, 1)); log('script sudah final, dipakai persis'); return siap; }
  for (let coba = 0; coba < 3; coba++) {
    await claude(dir, coba === 0
      ? `Ini video IKLAN. Baca PANDUAN_IKLAN.md dan bahan.md. Script di bahan.md itu BAHAN MENTAH (kepanjangan); susun ulang jadi script VO final dengan format wajib:\n` +
        `1. EDUKASI, ±30% kata, di depan: hook + satu insight/mitos yang dijelasin. Belum jualan, belum sebut produk atau harga.\n` +
        `2. PRODUK, sisanya (±70% bareng CTA): jelasin ISI produk secara konkret (ebook, tools, bonus: yang paling nyambung sama edukasi di depan) dan gunanya buat penonton. Sambungannya mulus dari edukasi. Harga boleh disebut di bagian ini.\n` +
        `3. CTA, satu baris terakhir, ditutup persis dengan "klik link di bawah".\n` +
        `Berlaku buat semua funnel (${I.funnel}); bedanya cuma sudut edukasinya. Video maksimal ${MAKS} detik, jadi TOTAL ${KATA_MIN}-${KATA_MAKS} kata (hitung beneran, target 80-85). ` +
        `Pertahankan hook dan kalimat asli script sebisanya, pangkas yang nggak perlu. Fakta cuma dari script dan brain/produk.md, jangan nambah klaim/angka. Nama produk ikut script. ` +
        `Angka & singkatan ditulis seperti diucapkan ("99 ribu"->"sembilan puluh sembilan ribu"), jangan pakai angka. Bahasa lo/gue, jangan pakai "...".\n` +
        `Tulis script_iklan.json: {"baris":[{"bagian":"edukasi","teks":"..."},{"bagian":"produk","teks":"..."},{"bagian":"cta","teks":"..."}]} (edukasi 2-3 baris, produk 3-5 baris, cta 1 baris). Jangan bikin file lain selain itu dan otak.md.`
      : `script_iklan.json belum sesuai aturan:\n- ${salah.join('\n- ')}\nPerbaiki file itu, jangan ubah file lain.`, coba === 0 ? 'script' : 'script_fix' + coba);
    try { const S = JSON.parse(fs.readFileSync(f, 'utf8')); salah = cekScript(S);
      if (!salah.length) return S.baris.map(b => ({ bagian: b.bagian, teks: String(b.teks).replace(/\s+/g, ' ').trim() }));
    } catch (e) { salah = ['script_iklan.json nggak kebaca: ' + e.message]; }
    log('script iklan belum sesuai', salah.join(' | '));
  }
  throw new Error('script iklan nggak sesuai aturan: ' + salah.join(' | '));
}
module.exports = { MAKS, TEMPO_MAKS, cekScript, susunScript };
