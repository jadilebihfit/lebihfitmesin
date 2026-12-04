// Helper visual VIDEO IKLAN (dipakai di vids.js iklan, setelah lib/helpers3/aset.js).
// Semua koordinat = titik tengah. Area aman konten: y 480-1240 (caption otomatis di y~1335).
let _ikId = 0;
const _til = (t, until) => until == null ? 0 : C((t - until) / 0.3);   // 0 = masih tampil, 1 = sudah hilang

// Preview HALAMAN PDF (ebook / kalender / daftar belanja) sebagai kertas dengan bayangan.
// halaman('hal/ebook/p012.jpg', 540, 860, 560, t, mulai, {rasio, until, rot, zoom:{fx,fy,k,mulai,dur}, label, labelWarna})
// rasio = tinggi/lebar halaman (lihat hal/indeks.md). zoom: perbesar ke titik (fx,fy 0-1) pelan-pelan (Ken Burns) buat nunjukin bagian yang disebut VO.
function halaman(src, x, y, w, t, s0, o = {}) {
  const out = _til(t, o.until); if (out >= 1) return '';
  const r = o.rasio || 1.414, h = w * r, k = eo(P(t, s0, 0.45)) * (1 - 0.15 * out), op = P(t, s0, 0.2) * (1 - out);
  if (k <= 0.002 || op <= 0.002) return '';
  const dy = (1 - k) * 260, id = 'hk' + (++_ikId), z = o.zoom;
  let zk = 1, fx = 0.5, fy = 0.5;
  if (z) { const p = sine(P(t, z.mulai ?? s0 + 0.6, z.dur || 2.2)); zk = L(1, z.k || 1.8, p); fx = L(0.5, z.fx ?? 0.5, p); fy = L(0.5, z.fy ?? 0.5, p); }
  const iw = w * zk, ih = h * zk, ix = -w / 2 - (iw - w) * fx, iy = -h / 2 - (ih - h) * fy;
  let s = `<rect x="${-w / 2 + 14}" y="${-h / 2 + 18}" width="${w}" height="${h}" rx="10" fill="${K.OL}" opacity=".55"/>` +
    `<clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10"/></clipPath>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="#fff"/>` +
    `<image href="${src}" x="${f(ix)}" y="${f(iy)}" width="${f(iw)}" height="${f(ih)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="none" stroke="${K.OL}" stroke-width="6"/>`;
  if (o.label) s += G(0, -h / 2 - 8, popK(t, s0 + 0.35), popO(t, s0 + 0.35), tag(o.label, { bg: o.labelWarna || K.YL, fg: K.OL, size: 30 }), -3);
  return G(x, y + dy, 1, op, s, (o.rot || 0) * k);
}
// beberapa halaman ditumpuk kipas (nunjukin "isinya banyak"): tumpukan(['hal/ebook/p001.jpg','hal/ebook/p040.jpg',...], 540, 850, 430, t, mulai, {rasio, jeda, until})
function tumpukan(L, x, y, w, t, s0, o = {}) {
  const n = L.length, j = o.jeda ?? 0.18; let s = '';
  L.forEach((src, i) => { const d = i - (n - 1) / 2; s += halaman(src, x + d * 95, y + Math.abs(d) * 22, w, t, s0 + i * j, { rasio: o.rasio, until: o.until, rot: d * 7 }); });
  return s;
}
// FOTO BEFORE-AFTER asli (aset/before.png, aset/after.jpg). beforeAfter(t, mulai, {until, y, teks:'TURUN 30 KG'})
function beforeAfter(t, s0, o = {}) {
  const out = _til(t, o.until); if (out >= 1) return '';
  const W = 420, H = 600, y = Math.min(o.y || 800, 1090 - H / 2);
  const foto = (src, x, s, lbl, col, rot, z = 1, fy = 0.5) => { const k = popK(t, s) * (1 - 0.2 * out), op = popO(t, s) * (1 - out); if (k <= 0.002) return '';
    const id = 'ba' + (++_ikId);
    return G(x, y, k, op, `<rect x="${-W / 2 + 10}" y="${-H / 2 + 14}" width="${W}" height="${H}" rx="18" fill="${K.OL}"/>` +
      `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="18"/></clipPath>` +
      `<g clip-path="url(#${id})"><image href="${src}" x="${f(-W * z / 2)}" y="${f(-H / 2 - (H * z - H) * fy)}" width="${f(W * z)}" height="${f(H * z)}" preserveAspectRatio="xMidYMid slice"/></g>` +
      `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="18" fill="none" stroke="${K.OL}" stroke-width="7"/>` +
      G(0, -H / 2 + 6, 1, 1, tag(lbl, { bg: col, fg: K.WHITE, size: 34 })), rot); };
  let s = foto(o.before || 'aset/before.png', 300, s0, 'SEBELUM', K.RD, -4) + foto(o.after || 'aset/after.jpg', 780, s0 + 0.45, 'SESUDAH', K.GRN, 4, o.afterZoom ?? 1.9, o.afterFy ?? 0.62);
  const ka = popK(t, s0 + 0.3) * (1 - out);
  if (ka > 0.01) s += G(540, y - 30, ka, 1 - out, `<circle r="58" fill="${K.YL}" stroke="${K.OL}" stroke-width="7"/><path d="M-26,0 H22 M6,-18 L26,0 L6,18" fill="none" stroke="${K.OL}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`);
  if (o.teks) s += stampAt(540, Math.min(1185, y + H / 2 + 75), o.teks, K.RD, t, s0 + 0.9, 60, -4);
  return s;
}
// HARGA besar: harga(540, 760, '99 RIBU', t, mulai, {kecil:'SEKALI BAYAR', until})
function harga(x, y, teks, t, s0, o = {}) {
  const out = _til(t, o.until); if (out >= 1) return '';
  const k = popK(t, s0) * (1 - 0.2 * out) * (1 + 0.03 * Math.sin(t * 5)), op = popO(t, s0) * (1 - out);
  const w = teks.length * 62 + 120;
  return G(x, y, k, op, `<rect x="${-w / 2 + 10}" y="-86" width="${w}" height="180" rx="30" fill="${K.OL}"/>` +
    `<rect x="${-w / 2}" y="-96" width="${w}" height="180" rx="30" fill="${K.YL}" stroke="${K.OL}" stroke-width="8"/>` +
    `<text y="26" text-anchor="middle" font-family="AN" font-size="112" fill="${K.OL}">${teks}</text>` +
    (o.kecil ? G(0, 120, 1, 1, tag(o.kecil, { bg: K.OL, fg: K.WHITE, size: 28 })) : ''), -3);
}
// DAFTAR ISI PAKET yang muncul satu-satu pas disebut: paket([['EBOOK 149 HALAMAN', T('ebook')], ['MENU 90 HARI', T('menu')], ...], t, {y, until})
function paket(items, t, o = {}) {
  const out = _til(t, o.until); if (out >= 1) return '';
  const n = items.length, gap = Math.min(100, 600 / Math.max(1, n)), y0 = Math.min(o.y || 560, 1190 - (n - 1) * gap);
  return items.map(([txt, s], i) => { const k = eo(P(t, s, 0.35)), op = P(t, s, 0.2) * (1 - out); if (op <= 0.002) return '';
    return G(540 + (1 - k) * 120, y0 + i * gap, 1, op, `<rect x="-400" y="-42" width="800" height="84" rx="20" fill="${K.WHITE}" stroke="${K.OL}" stroke-width="6"/>` +
      `<circle cx="-350" r="26" fill="${K.GRN}" stroke="${K.OL}" stroke-width="5"/><path d="M-362,0 L-352,10 L-336,-10" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<text x="-300" y="13" font-family="JB" font-weight="800" font-size="${txt.length > 24 ? 30 : 36}" fill="${K.OL}">${txt}</text>`); }).join('');
}
// KARTU TOOLS (ikon HP + nama fitur). BUKAN tiruan layar aplikasi: dipakai cuma kalau rekaman tools asli belum ada.
// toolsKartu(RX, 760, 'HITUNG KALORI', t, mulai, {ikon:'kalori'|'cari'|'gym'|'tracker'|'kalender'|'protein', until})
function toolsKartu(x, y, teks, t, s0, o = {}) {
  const out = _til(t, o.until); if (out >= 1) return '';
  const k = popK(t, s0) * (1 - 0.2 * out), op = popO(t, s0) * (1 - out);
  const IK = { kalori: icFlame(t), cari: `<circle cx="-8" cy="-8" r="34" fill="none" stroke="${K.OL}" stroke-width="10"/><path d="M18,18 L44,44" stroke="${K.OL}" stroke-width="12" stroke-linecap="round"/>`,
    gym: `<rect x="-60" y="-10" width="120" height="20" rx="8" fill="${K.OL}"/><rect x="-72" y="-34" width="22" height="68" rx="8" fill="${K.RD}" stroke="${K.OL}" stroke-width="5"/><rect x="50" y="-34" width="22" height="68" rx="8" fill="${K.RD}" stroke="${K.OL}" stroke-width="5"/>`,
    tracker: icChart(t, s0), kalender: `<rect x="-50" y="-44" width="100" height="92" rx="12" fill="#fff" stroke="${K.OL}" stroke-width="7"/><rect x="-50" y="-44" width="100" height="26" rx="10" fill="${K.RD}" stroke="${K.OL}" stroke-width="7"/><text y="34" text-anchor="middle" font-family="AN" font-size="44" fill="${K.OL}">90</text>`,
    protein: icCheck() };
  const ik = IK[o.ikon] || IK.kalori;
  return G(x, y, k, op, `<rect x="-150" y="-250" width="300" height="500" rx="46" fill="${K.OL}"/><rect x="-128" y="-222" width="256" height="444" rx="30" fill="${K.WHITE}"/>` +
    `<rect x="-40" y="-238" width="80" height="12" rx="6" fill="#444"/>` + G(0, -40, 1.2, 1, ik) +
    `<text y="120" text-anchor="middle" font-family="JB" font-weight="800" font-size="${teks.length > 12 ? 26 : 32}" fill="${K.OL}">${teks}</text>`, (o.rot || 3));
}
// CTA iklan: tombol "KLIK LINK DI BAWAH" + jari ngetap + panah bawah mantul
function ctaKlik(t, s0, teks = 'KLIK LINK DI BAWAH', o = {}) {
  const y = o.y || 1060, k = popK(t, s0), op = popO(t, s0); if (op <= 0.002) return '';
  const tap = 1 - 0.06 * Math.max(0, Math.sin((t - s0) * 6)), w = teks.length * 34 + 120;
  let s = G(540, y, k * tap, op, `<rect x="${-w / 2 + 10}" y="-58" width="${w}" height="128" rx="64" fill="${K.OL}"/><rect x="${-w / 2}" y="-68" width="${w}" height="128" rx="64" fill="${K.GRN}" stroke="${K.OL}" stroke-width="8"/>` +
    `<text y="16" text-anchor="middle" font-family="AN" font-size="58" fill="#fff" stroke="${K.OL}" stroke-width="5" paint-order="stroke">${teks}</text>`);
  const b = Math.abs(Math.sin((t - s0) * 4)) * 24;
  s += G(540, y + 120 + b, k, op, `<path d="M-34,-20 L0,18 L34,-20" fill="none" stroke="${K.YL}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`);
  return s;
}
// REKAMAN TOOLS ASLI (screen record aplikasi LEBIHFIT, sudah dipecah jadi frame 30fps di aset/tools/<nama>/0001.jpg).
// TAMPILKAN BESAR: rekaman('aset/tools/cari_makanan', 462, 540, 700, 640, t, mulai, {dari:2.5, until, speed:1, zoom:{fx,fy,k,mulai,dur}, label})
// lebar 600-620 (tinggi = lebar x 1.6 -> x 540, y 730 = layar HP ±234-1226). dari = detik di rekaman yang mulai diputar (lihat Timeline di bahan.md).
// zoom: perbesar ke bagian layar (fx,fy 0-1) pas VO nyebut angka/fitur tertentu.
function rekaman(base, n, x, y, w, t, s0, o = {}) {
  const out = _til(t, o.until); if (out >= 1 || t < s0) return '';
  const r = o.rasio || 1.6, h = w * r, k = eo(P(t, s0, 0.4)) * (1 - 0.12 * out), op = P(t, s0, 0.2) * (1 - out);
  const i = Math.max(1, Math.min(n, 1 + Math.floor(((o.dari || 0) + (t - s0) * (o.speed || 1)) * 30)));
  const id = 'rk' + (++_ikId), src = `${base}/${String(i).padStart(4, '0')}.jpg`, z = o.zoom;
  let zk = 1, fx = 0.5, fy = 0.5;
  if (z) { const p = sine(P(t, z.mulai ?? s0 + 0.6, z.dur || 0.8)); zk = L(1, z.k || 1.6, p); fx = L(0.5, z.fx ?? 0.5, p); fy = L(0.5, z.fy ?? 0.5, p); }
  const iw = w * zk, ih = h * zk, ix = -w / 2 - (iw - w) * fx, iy = -h / 2 - (ih - h) * fy, B = 16;
  let s = `<rect x="${-w / 2 - B + 12}" y="${-h / 2 - B + 16}" width="${w + 2 * B}" height="${h + 2 * B}" rx="56" fill="${K.OL}" opacity=".45"/>` +
    `<rect x="${-w / 2 - B}" y="${-h / 2 - B}" width="${w + 2 * B}" height="${h + 2 * B}" rx="56" fill="#111" stroke="${K.OL}" stroke-width="6"/>` +
    `<clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="40"/></clipPath>` +
    `<image href="${src}" x="${f(ix)}" y="${f(iy)}" width="${f(iw)}" height="${f(ih)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;
  if (o.label) s += G(0, -h / 2 - B - 4, popK(t, s0 + 0.3), popO(t, s0 + 0.3), tag(o.label, { bg: o.labelWarna || K.YL, fg: K.OL, size: 34 }), -2);
  return G(x, y + (1 - k) * 220, 1, op, s, o.rot || 0);
}

// SCROLL ISI EBOOK / KALENDER / DAFTAR BELANJA — halaman ditampilkan BESAR (lebar 900) di jendela, lalu digulir
// pas VO nyebut isinya. Halaman disusun vertikal (urut sesuai array), posisi gulir dalam satuan HALAMAN:
// 0 = atas halaman pertama, 1 = atas halaman kedua, 1.5 = tengah halaman kedua, dst.
// scrollHalaman(['hal/ebook_149_halaman/p001.jpg', 'hal/ebook_149_halaman/p034.jpg', ...], t, mulai, {
//   titik: [[T('rendang'), 1], [T('ayam'), 1.45], [T('tempe'), 2]],   // [detik, posisi]: mulai DETIK itu gulir ke POSISI (durasi gulir ±0.9 dtk)
//   sorot: [[T('kalori'), 1, 0.30, 0.10]],                             // [detik, indexHalaman, fy atas (0-1), tinggi (0-1)] = stabilo kuning di bagian yang disebut
//   label: 'EBOOK 149 HALAMAN', rasio: 1.414, until, x:540, y:730, w:900, h:980 })
// Kalender (landscape) pakai rasio 0.708 -> satu jendela muat ±1.4 halaman.
function scrollHalaman(hal, t, s0, o = {}) {
  const out = _til(t, o.until); if (out >= 1 || t < s0 - 0.01) return '';
  const x = o.x ?? 540, y = o.y ?? 730, w = o.w ?? 900, h = o.h ?? 980, r = o.rasio || 1.414, ph = w * r, gap = 26, du = o.durGulir || 0.9;
  const k = eo(P(t, s0, 0.45)) * (1 - 0.12 * out), op = P(t, s0, 0.2) * (1 - out);
  const kf = o.titik || [];
  let pos = o.awal ?? 0;
  for (const [tk, pk] of kf) if (t >= tk) pos = L(pos, pk, sine(C((t - tk) / du)));
  const maxPos = Math.max(0, hal.length - h / (ph + gap));
  pos = Math.max(0, Math.min(pos, maxPos + 0.0001));
  const oy = pos * (ph + gap), id = 'sh' + (++_ikId);
  let isi = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#d9d4c7"/>`;
  hal.forEach((src, i) => {
    const top = -h / 2 + i * (ph + gap) - oy;
    if (top > h / 2 || top + ph < -h / 2) return;
    isi += `<rect x="${-w / 2}" y="${f(top)}" width="${w}" height="${f(ph)}" fill="#fff"/><image href="${src}" x="${-w / 2}" y="${f(top)}" width="${w}" height="${f(ph)}" preserveAspectRatio="xMidYMid slice"/>`;
  });
  for (const [ts, hi, fy, tg] of o.sorot || []) {
    const p = eo(P(t, ts, 0.45)); if (p <= 0) continue;
    const top = -h / 2 + hi * (ph + gap) - oy + fy * ph, hh = (tg || 0.08) * ph;
    isi += `<rect x="${-w / 2 + 24}" y="${f(top)}" width="${f((w - 48) * p)}" height="${f(hh)}" rx="10" fill="${K.YL}" opacity=".38"/>` +
      `<rect x="${-w / 2 + 18}" y="${f(top - 4)}" width="${f((w - 36) * p)}" height="${f(hh + 8)}" rx="12" fill="none" stroke="${K.RD}" stroke-width="7" opacity="${f(p)}"/>`;
  }
  // scrollbar
  const total = hal.length * (ph + gap), th = Math.max(60, h * h / total), ty = -h / 2 + (h - th) * (maxPos > 0 ? pos / maxPos : 0);
  isi += `<rect x="${w / 2 - 20}" y="${-h / 2 + 8}" width="10" height="${h - 16}" rx="5" fill="${K.OL}" opacity=".15"/><rect x="${w / 2 - 20}" y="${f(ty + 8)}" width="10" height="${f(th - 16)}" rx="5" fill="${K.OL}" opacity=".55"/>`;
  let s = `<rect x="${-w / 2 + 14}" y="${-h / 2 + 18}" width="${w}" height="${h}" rx="22" fill="${K.OL}" opacity=".5"/>` +
    `<clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22"/></clipPath>` +
    `<g clip-path="url(#${id})">${isi}</g>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22" fill="none" stroke="${K.OL}" stroke-width="8"/>`;
  if (o.label) s += G(0, -h / 2 - 6, popK(t, s0 + 0.3), popO(t, s0 + 0.3), tag(o.label, { bg: o.labelWarna || K.YL, fg: K.OL, size: 34 }), -3);
  return G(x, y + (1 - k) * 240, 1, op, s);
}
