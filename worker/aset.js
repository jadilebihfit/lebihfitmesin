// Helper aset gambar buat scene (dipakai pekerja). File aset dicopy ke folder kerja: aset/<nama>
// asetImg('aset/logo.png', x, y, w, h, t, s0, {until, rot, frame:true|false, round:20})
// -> gambar muncul pop di (x,y) (titik tengah), ukuran w x h, mulai detik s0, hilang setelah `until` (opsional)
let _asetId = 0;
function asetImg(src, x, y, w, h, t, s0, o = {}) {
  if (o.until != null && t > o.until + 0.25) return '';
  const out = o.until != null ? C((t - o.until) / 0.25) : 0;
  const k = popK(t, s0) * (1 - 0.3 * out), op = popO(t, s0) * (1 - out);
  if (k <= 0.002 || op <= 0.002) return '';
  const id = 'ac' + (++_asetId), r = o.round ?? 20, fr = o.frame !== false;
  const body = (fr ? `<rect x="${-w / 2 + 7}" y="${-h / 2 + 8}" width="${w}" height="${h}" rx="${r}" fill="${K.OL}"/>` : '') +
    `<clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}"/></clipPath>` +
    `<image href="${src}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="${o.fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice'}" clip-path="url(#${id})"/>` +
    (fr ? `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${K.OL}" stroke-width="6"/>` : '');
  return G(x, y, k, op, body, o.rot || 0);
}
