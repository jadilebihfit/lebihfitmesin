// ringan.js — biar app enteng dibuka di HP lewat Tailscale Funnel (lambat: ±1 dtk per koneksi, throughput kecil).
// 1) teks(): HTML/JSON dikirim gzip + ETag -> polling yang datanya sama cuma dibalas 304 tanpa isi.
// 2) kecil(): thumbnail diperkecil (JPG, cache di disk) -> daftar nggak narik gambar ukuran penuh.
// Tanpa dependensi. Dipakai juga (salinan sama) di Animasi Creator Collab.
const zlib = require('zlib'), crypto = require('crypto'), fs = require('fs'), path = require('path'), { execFile } = require('child_process');

function teks(req, res, body, type, code = 200, cc = 'private, no-cache') {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
  const h = { 'Content-Type': type, 'Cache-Control': cc, 'Vary': 'Accept-Encoding' };
  if (code === 200 && req && req.method === 'GET' && !/no-store/.test(cc)) {
    const et = '"' + crypto.createHash('sha1').update(buf).digest('base64').slice(0, 22) + '"'; h.ETag = et;
    if (req.headers['if-none-match'] === et) { res.writeHead(304, h); return res.end(); }
  }
  if (buf.length > 1024 && req && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))) {
    return zlib.gzip(buf, { level: 6 }, (e, z) => {
      if (e || res.headersSent) { if (!res.headersSent) { h['Content-Length'] = buf.length; res.writeHead(code, h); res.end(buf); } return; }
      h['Content-Encoding'] = 'gzip'; h['Content-Length'] = z.length; res.writeHead(code, h); res.end(z);
    });
  }
  h['Content-Length'] = buf.length; res.writeHead(code, h); res.end(buf);
}

// file teks statis (index.html, sw.js, manifest, svg): baca lalu kirim lewat teks()
function fileTeks(req, res, file, type) {
  fs.readFile(file, (e, b) => { if (e) { res.writeHead(404); return res.end(); } teks(req, res, b, type); });
}

// ETag murah buat file biner (gambar): ukuran + waktu ubah. true = sudah dibalas 304.
function tag(st) { return '"' + st.size.toString(36) + '-' + Math.round(st.mtimeMs).toString(36) + '"'; }
function sama(req, res, st, h = {}) {
  const et = tag(st); res.setHeader('ETag', et);
  if (req.headers['if-none-match'] === et && !req.headers.range) { res.writeHead(304, h); res.end(); return true; }
  return false;
}

// ---- thumbnail kecil: kecil(dirCache, file, lebar, cb(pathJpg|null)) ----
const antre = []; let jalan = 0; const tunggu = new Map();
function kecil(dir, file, w, cb) {
  w = Math.max(80, Math.min(1600, Math.round(+w) || 480));
  fs.stat(file, (e, st) => {
    if (e || !st.isFile()) return cb(null);
    const out = path.join(dir, crypto.createHash('sha1').update(file + '|' + st.size + '|' + Math.round(st.mtimeMs) + '|' + w).digest('hex').slice(0, 24) + '.jpg');
    fs.stat(out, (e2, s2) => {
      if (!e2 && s2.size > 0) return cb(out);
      if (tunggu.has(out)) return tunggu.get(out).push(cb);
      tunggu.set(out, [cb]); antre.push({ file, out, w, dir }); maju();
    });
  });
}
function maju() {
  while (jalan < 2 && antre.length) {
    const a = antre.shift(); jalan++;
    const tmp = a.out + '.' + process.pid + '.tmp.jpg';
    try { fs.mkdirSync(a.dir, { recursive: true }); } catch {}
    execFile('ffmpeg', ['-v', 'error', '-y', '-i', a.file, '-vf', `scale='min(${a.w},iw)':-2`, '-frames:v', '1', '-q:v', '6', tmp], { timeout: 30000, windowsHide: true }, err => {
      let ok = false;
      if (!err) { try { if (fs.statSync(tmp).size > 0) { fs.renameSync(tmp, a.out); ok = true; } } catch {} }
      if (!ok) fs.rm(tmp, { force: true }, () => {});
      jalan--; const L = tunggu.get(a.out) || []; tunggu.delete(a.out);
      for (const f of L) { try { f(ok ? a.out : null); } catch {} }
      maju();
    });
  }
}

module.exports = { teks, fileTeks, tag, sama, kecil };
