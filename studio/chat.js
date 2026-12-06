// Tab CHAT di Studio: user nulis revisi dari HP -> pekerja PC jalanin Claude Code (worker/chat.js) -> balasan + langkah-langkahnya tampil live di sini.
// Data: studio/chat.json (nggak ikut git), lampiran: studio/chat_files/
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, 'chat.json'), LAMP = path.join(__dirname, 'chat_files');
fs.mkdirSync(LAMP, { recursive: true });
let C = { sesi: null, pesan: [] }; try { C = { ...C, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch {}
// server restart di tengah jawaban -> pekerja tetap lanjut lapor; yang 'antri' tetap antri
const simpan = () => fs.writeFileSync(FILE, JSON.stringify(C, null, 1));
let pc = 0;   // terakhir pekerja PC nanya tugas chat
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const baca = (req, maks = 2e6) => new Promise((ok, no) => { let b = ''; req.on('data', d => { b += d; if (b.length > maks) { no(new Error('kebesaran')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { no(e); } }); });
const ringkas = () => ({ pesan: C.pesan.slice(-80), online: Date.now() - pc < 30e3, sibuk: C.pesan.some(p => /antri|proses/.test(p.status)) });

function route(req, res, u, json) {
  const p = u.pathname;
  if (!p.startsWith('/api/chat')) return false;
  if (p === '/api/chat' && req.method === 'GET') { json(ringkas()); return true; }
  if (p === '/api/chat' && req.method === 'POST') {
    baca(req).then(d => {
      if (d.aksi === 'kirim') {
        const teks = String(d.teks || '').trim().slice(0, 20000), lamp = (Array.isArray(d.lampiran) ? d.lampiran : []).map(String).filter(f => /^[\w.-]+$/.test(f) && fs.existsSync(path.join(LAMP, f)));
        if (!teks && !lamp.length) return json({ error: 'pesan kosong' }, 400);
        C.pesan.push({ id: id(), dari: 'user', teks, lampiran: lamp, waktu: Date.now(), status: 'antri' });
      } else if (d.aksi === 'stop') {
        for (const m of C.pesan) { if (m.dari === 'user' && m.status === 'antri') m.status = 'batal'; if (m.dari === 'claude' && m.status === 'proses') m.stop = true; }
      } else if (d.aksi === 'baru') {   // obrolan baru: Claude lupa konteks sebelumnya, riwayat lama diarsip
        if (C.pesan.some(m => m.status === 'proses')) return json({ error: 'Tunggu Claude selesai / stop dulu.' }, 409);
        if (C.pesan.length) fs.writeFileSync(path.join(__dirname, `chat_arsip_${Date.now()}.json`), JSON.stringify(C, null, 1));
        C = { sesi: null, pesan: [] };
      } else return json({ error: 'aksi?' }, 400);
      simpan(); json(ringkas());
    }).catch(e => json({ error: e.message }, 400));
    return true;
  }
  if (p === '/api/chat/file' && req.method === 'POST') {   // body = isi file mentah, ?nama=
    const nama = Date.now().toString(36) + '_' + String(u.searchParams.get('nama') || 'file').replace(/[^\w.-]+/g, '_').slice(-60);
    const f = path.join(LAMP, nama), w = fs.createWriteStream(f); let n = 0;
    req.on('data', d => { n += d.length; if (n > 50e6) { req.destroy(); w.destroy(); fs.rmSync(f, { force: true }); } });
    req.pipe(w); w.on('finish', () => json({ file: nama, size: n })); w.on('error', e => json({ error: e.message }, 500));
    return true;
  }
  let m = /^\/api\/chat\/file\/([\w.-]+)$/.exec(p);
  if (m && req.method === 'GET') {
    const f = path.join(LAMP, m[1]); if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return true; }
    const ty = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' }[path.extname(f).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': ty, 'Cache-Control': 'private, max-age=86400' }); fs.createReadStream(f).pipe(res); return true;
  }
  // ---- pekerja PC ----
  if (p === '/api/chat/tugas' && req.method === 'GET') {
    pc = Date.now();
    // jawaban yang kepotong (pekerja mati) -> tandai gagal
    if (u.searchParams.get('baru') === '1') for (const x of C.pesan) if (x.dari === 'claude' && x.status === 'proses') { x.status = 'gagal'; x.teks = (x.teks || '') + '\n\n_(terputus: pekerja PC restart)_'; }
    if (C.pesan.some(x => x.status === 'proses')) { simpan(); json({ tugas: null }); return true; }
    const q = C.pesan.find(x => x.dari === 'user' && x.status === 'antri');
    if (!q) { json({ tugas: null }); return true; }
    q.status = 'selesai';
    const b = { id: id(), dari: 'claude', teks: '', langkah: [], waktu: Date.now(), status: 'proses', untuk: q.id };
    C.pesan.push(b); simpan();
    json({ tugas: { balas: b.id, teks: q.teks, lampiran: q.lampiran.map(f => path.join(LAMP, f)), sesi: C.sesi } });
    return true;
  }
  if (p === '/api/chat/lapor' && req.method === 'POST') {
    pc = Date.now();
    baca(req, 5e6).then(d => {
      const b = C.pesan.find(x => x.id === d.balas); if (!b) return json({ error: 'nggak ada' }, 404);
      if (d.teks != null) b.teks = String(d.teks); if (Array.isArray(d.langkah)) b.langkah = d.langkah.slice(-300);
      if (d.status) b.status = d.status; if (d.sesi) C.sesi = d.sesi; if (d.biaya != null) b.biaya = d.biaya;
      if (d.status && d.status !== 'proses') b.selesai = Date.now();
      simpan(); json({ ok: 1, stop: !!b.stop });
    }).catch(e => json({ error: e.message }, 400));
    return true;
  }
  return false;
}
module.exports = { route };
