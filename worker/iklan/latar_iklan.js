// LATAR + KAOS buat video iklan (revisi user 2026-12-06):
// - background tiap scene ngikutin isi naskah (rumah/dapur/warteg/mall/kafe/kantor/pasar/meja makan, gym 4 jenis) -> aturan di _kit/latar.js
// - hook (scene pertama) tiap video dipilih manual biar beda-beda
// - kaos Bangfit beda di SEMUA video (warna x model x motif)
const fs = require('fs'), path = require('path');
const KIT = path.resolve(__dirname, '..', '..');

const ANGLE = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'B8', 'C14', 'C15', 'C16', 'C17', 'D21', 'D24', 'D25', 'D26', 'E29'];
const BATCH2 = ['F2', 'F4', 'F5', 'F9', 'F10', 'F12', 'F14'];
const FUNNEL = ['TOF', 'MOF', 'BOF'];
// latar default tiap angle (dipakai kalau kalimatnya nggak nyebut tempat)
const DEF = { A1: 'dapur', A2: 'warteg', A3: 'pasar', A4: 'makan', A5: 'kafe', A6: 'makan', B8: 'rumah', C14: 'dapur', C15: 'rumah', C16: 'makan',
  C17: 'kantor', D21: 'dapur', D24: 'makan', D25: 'kamar', D26: 'dapur', E29: 'kantor',
  F2: 'warteg', F4: 'kafe', F5: 'dapur', F9: 'kamar', F10: 'gym2', F12: 'makan', F14: 'rumah' };
// latar HOOK per video [TOF, MOF, BOF]
const HOOK = {
  A1: ['padang', 'dapur', 'makan'], A2: ['makan', 'warteg', 'padang'], A3: ['pasar', 'minimarket', 'dapur'], A4: ['makan', 'dapur', 'warteg'],
  A5: ['kafe', 'mall', 'kantor'], A6: ['makan', 'dapur', 'rumah'], B8: ['gym2', 'gym3', 'gym4'], C14: ['dapur', 'makan', 'warteg'],
  C15: ['kamar', 'rumah', 'gym1'], C16: ['makan', 'kamar', 'rumah'], C17: ['rumah', 'kantor', 'gym2'], D21: ['dapur', 'warteg', 'kamar'],
  D24: ['padang', 'makan', 'gym4'], D25: ['minimarket', 'dapur', 'kamar'], D26: ['pasar', 'dapur', 'gym3'], E29: ['mall', 'resto', 'kantor'],
  F2: ['warteg'], F4: ['kafe'], F5: ['dapur'], F9: ['kamar'], F10: ['gym2'], F12: ['makan'], F14: ['rumah'],
};
// latar setema per video batch 2: dipakai gantian kalau kalimatnya nggak nyebut tempat
const PUTAR = { F2: ['warteg', 'makan', 'padang'], F4: ['kafe', 'minimarket', 'mall'], F5: ['dapur', 'warteg', 'makan'], F9: ['kamar', 'makan', 'rumah'],
  F10: ['gym2', 'gym3', 'gym4'], F12: ['makan', 'warteg', 'pasar'], F14: ['rumah', 'makan', 'warteg'] };
// 16 warna kaos (merah = kaos lama, sengaja nggak dipakai)
const WARNA = [['navy', '#2B3A67'], ['biru', '#2F5BBE'], ['langit', '#4FA3E0'], ['tosca', '#1F9C8F'], ['hijau', '#2E8B57'], ['lime', '#9BCB3C'],
  ['army', '#6B7A3A'], ['mustard', '#D9A520'], ['oranye', '#F07C2A'], ['pink', '#E86FA3'], ['magenta', '#B5338A'], ['ungu', '#6E46C0'],
  ['putih', '#F2F0EA'], ['abu', '#8A8D93'], ['hitam', '#2A2A2F'], ['coklat', '#7A4E2E']];
const TERANG = new Set(['langit', 'lime', 'mustard', 'putih']);
const MOTIF = ['petir', 'bintang', 'angka', 'garis', 'lingkar', 'hati', 'plus'];
const hx = c => [0, 2, 4].map(i => parseInt(c.slice(1).substr(i, 2), 16));
const mix = (a, b, k) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');

// nomor urut video 0..47 (angle x funnel); job baru di luar daftar pakai hash kode
function nomor(kode, funnel) {
  const a = ANGLE.indexOf(kode), f = FUNNEL.indexOf(funnel);
  if (a >= 0 && f >= 0) return a * 3 + f;
  const b = BATCH2.indexOf(kode); if (b >= 0 && f >= 0) return 48 + b * 3 + f;   // lanjut nomor, motif beda dari 48 video pertama
  let h = 0; for (const c of String(kode) + funnel) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 48;
}
function kaos(n) {
  const [nama, a] = WARNA[n % 16], gaya = Math.floor(n / 16) % 3;   // gaya 0 = tank motif, 1 = kaos berlengan, 2 = tank + warna motif kontras
  const terang = TERANG.has(nama);
  const logo = gaya === 2 ? (terang ? '#2B3A67' : '#EBA92F') : (terang ? '#1E1A18' : '#FBF7EF');
  return { nama: nama + (gaya === 1 ? ' (kaos)' : ' (tank)'), a, b: mix(a, '#000000', 0.1), c: mix(a, '#000000', 0.32), hi: mix(a, '#ffffff', 0.35),
    logo, gelang: logo, motif: MOTIF[(n + gaya * 3) % MOTIF.length], angka: ['90', '99', '30'][n % 3], lengan: gaya === 1 };
}
function cfgLatar(kode, funnel) {
  const n = nomor(kode, funnel), f = Math.max(0, FUNNEL.indexOf(funnel));
  return { latar: { auto: true, hook: (HOOK[kode] || [])[f] || null, def: DEF[kode] || 'rumah', ...(PUTAR[kode] ? { putar: PUTAR[kode] } : {}), gym: ((Math.max(0, ANGLE.indexOf(kode)) + f) % 4) + 1 }, kaos: kaos(n) };
}
// pasang di folder job: copy latar.js + lib terbaru, sisipin config sebelum main.js di page.html & thumb.html
function pasangLatar(dir, kode, funnel) {
  const c = cfgLatar(kode, funnel);
  fs.copyFileSync(path.join(KIT, 'latar.js'), path.join(dir, 'latar.js'));
  const tag = `<script>window.LATAR=${JSON.stringify(c.latar)};window.KAOS=${JSON.stringify(c.kaos)};</script><script src="latar.js"></script>`;
  for (const h of ['page.html', 'thumb.html']) {
    const p = path.join(dir, h); let s = fs.readFileSync(p, 'utf8');
    s = s.replace(/<script>window\.LATAR=[\s\S]*?<\/script><script src="latar\.js"><\/script>/, '');
    s = s.replace('<script src="main.js"></script>', tag + '<script src="main.js"></script>');
    fs.writeFileSync(p, s);
  }
  fs.writeFileSync(path.join(dir, 'latar.json'), JSON.stringify(c, null, 1));
  return c;
}
module.exports = { cfgLatar, pasangLatar, kaos, HOOK, DEF };
