// Tab CHAT di Studio: user nulis revisi dari HP -> pekerja PC jalanin Claude Code (worker/chat.js) -> balasan + langkah-langkahnya tampil live di sini.
// ROOM: tiap room = obrolan + sesi Claude sendiri. Room beda bisa jalan barengan (pekerja PC jalanin beberapa sekaligus).
// Data: studio/chat.json (nggak ikut git), lampiran: studio/chat_files/
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, 'chat.json'), LAMP = path.join(__dirname, 'chat_files');
fs.mkdirSync(LAMP, { recursive: true });
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let C = { rooms: [] }; try { C = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}
if (!Array.isArray(C.rooms)) C = { rooms: [{ id: 'r' + id(), nama: 'Chat 1', sesi: C.sesi || null, pesan: C.pesan || [], dibuat: Date.now() }] };   // format lama (1 obrolan)
if (!C.rooms.length) C.rooms.push({ id: 'r' + id(), nama: 'Chat 1', sesi: null, pesan: [], dibuat: Date.now() });
const simpan = () => fs.writeFileSync(FILE, JSON.stringify(C, null, 1));
let pc = 0;   // terakhir pekerja PC nanya tugas chat
const baca = (req, maks = 2e6) => new Promise((ok, no) => { let b = ''; req.on('data', d => { b += d; if (b.length > maks) { no(new Error('kebesaran')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { no(e); } }); });
const sibukR = r => r.pesan.some(p => /antri|proses/.test(p.status));
const room = rid => C.rooms.find(r => r.id === rid) || C.rooms[0];
const akhir = r => { const m = [...r.pesan].reverse().find(p => p.dari === 'claude' && p.status !== 'proses'); return m ? (m.selesai || m.waktu) : 0; };
const ringkas = rid => { const r = room(rid); return { room: r.id, pesan: r.pesan.slice(-80), sibuk: sibukR(r), online: Date.now() - pc < 30e3,
  rooms: C.rooms.map(x => ({ id: x.id, nama: x.nama, sibuk: sibukR(x), jalan: x.pesan.some(p => p.status === 'proses'), akhir: akhir(x) })) }; };
const namaBaru = () => { let n = C.rooms.length + 1; while (C.rooms.some(r => r.nama === 'Chat ' + n)) n++; return 'Chat ' + n; };

function route(req, res, u, json) {
  const p = u.pathname;
  if (!p.startsWith('/api/chat')) return false;
  if (p === '/api/chat' && req.method === 'GET') { json(ringkas(u.searchParams.get('room'))); return true; }
  if (p === '/api/chat' && req.method === 'POST') {
    baca(req).then(d => {
      let r = room(d.room);
      if (d.aksi === 'kirim') {
        const teks = String(d.teks || '').trim().slice(0, 20000), lamp = (Array.isArray(d.lampiran) ? d.lampiran : []).map(String).filter(f => /^[\w.-]+$/.test(f) && fs.existsSync(path.join(LAMP, f)));
        if (!teks && !lamp.length) return json({ error: 'pesan kosong' }, 400);
        r.pesan.push({ id: id(), dari: 'user', teks, lampiran: lamp, waktu: Date.now(), status: 'antri' });
      } else if (d.aksi === 'ubah') {   // EDIT pesan user. Masih antri: diganti di tempat. Pesan terakhir yang udah/lagi dijawab: versi lama + jawabannya disimpan (diganti), versi baru masuk antrian
        const i = r.pesan.findIndex(m => m.id === d.id && m.dari === 'user'), m = r.pesan[i], teks = String(d.teks || '').trim().slice(0, 20000);
        if (!m || m.diganti) return json({ error: 'Pesannya nggak ketemu' }, 404);
        if (!teks && !(m.lampiran || []).length) return json({ error: 'pesan kosong' }, 400);
        if (m.status === 'antri') { m.teks = teks; m.diedit = Date.now(); }
        else {
          const terakhir = [...r.pesan].reverse().find(x => x.dari === 'user' && !x.diganti && x.status !== 'antri');
          if (terakhir !== m) return json({ error: 'Yang bisa diedit cuma pesan terakhir, atau pesan yang masih antri.' }, 409);
          const balas = r.pesan.filter(x => x.untuk === m.id); for (const b of balas) if (b.status === 'proses') b.stop = true;   // lagi dijawab -> distop dulu
          const baru = { id: id(), dari: 'user', teks, lampiran: m.lampiran || [], waktu: Date.now(), status: 'antri', edit: { dari: m.id, teks: String(m.teks || '').slice(0, 3000), sudah: balas.some(b => String(b.teks || '').trim()) } };
          m.diganti = baru.id; for (const b of balas) b.diganti = baru.id;
          r.pesan.splice(Math.max(i, ...balas.map(b => r.pesan.indexOf(b))) + 1, 0, baru);   // dijawab duluan sebelum pesan lain yang lagi antri
        }
      } else if (d.aksi === 'batal1') {   // batalin satu pesan yang masih antri
        const m = r.pesan.find(x => x.id === d.id && x.dari === 'user' && x.status === 'antri'); if (m) m.status = 'batal';
      } else if (d.aksi === 'stop') {
        for (const m of r.pesan) { if (m.dari === 'user' && m.status === 'antri') m.status = 'batal'; if (m.dari === 'claude' && m.status === 'proses') m.stop = true; }
      } else if (d.aksi === 'baru') {   // room baru = obrolan baru (Claude mulai dari nol), room lain tetap jalan
        r = { id: 'r' + id(), nama: String(d.nama || '').trim().slice(0, 40) || namaBaru(), sesi: null, pesan: [], dibuat: Date.now() }; C.rooms.push(r);
      } else if (d.aksi === 'nama') {
        const n = String(d.nama || '').trim().slice(0, 40); if (!n) return json({ error: 'nama kosong' }, 400); r.nama = n;
      } else if (d.aksi === 'hapus') {   // room dihapus -> riwayatnya diarsip
        if (r.pesan.some(m => m.status === 'proses')) return json({ error: 'Room ini masih jalan, stop dulu.' }, 409);
        if (r.pesan.length) fs.writeFileSync(path.join(__dirname, `chat_arsip_${Date.now()}.json`), JSON.stringify(r, null, 1));
        C.rooms = C.rooms.filter(x => x !== r);
        if (!C.rooms.length) C.rooms.push({ id: 'r' + id(), nama: 'Chat 1', sesi: null, pesan: [], dibuat: Date.now() });
        r = C.rooms[0];
      } else return json({ error: 'aksi?' }, 400);
      simpan(); json(ringkas(r.id));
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
  // ---- pekerja PC
  if (p === '/api/chat/tugas' && req.method === 'GET') {
    pc = Date.now();
    // jawaban yang kepotong (pekerja mati) -> tandai gagal
    if (u.searchParams.get('baru') === '1') for (const r of C.rooms) for (const x of r.pesan) if (x.dari === 'claude' && x.status === 'proses') { x.status = 'gagal'; x.teks = (x.teks || '') + '\n\n_(terputus: pekerja PC restart)_'; }
    // pesan antri paling lama, dari room yang lagi nggak jalan (1 room = 1 jawaban sekaligus)
    let q = null, r = null;
    for (const x of C.rooms) { if (x.pesan.some(m => m.status === 'proses')) continue; const a = x.pesan.find(m => m.dari === 'user' && m.status === 'antri'); if (a && (!q || a.waktu < q.waktu)) { q = a; r = x; } }
    if (!q) { simpan(); json({ tugas: null }); return true; }
    q.status = 'selesai';
    const b = { id: id(), dari: 'claude', teks: '', langkah: [], waktu: Date.now(), status: 'proses', untuk: q.id };
    r.pesan.splice(r.pesan.indexOf(q) + 1, 0, b); simpan();   // jawaban tepat di bawah pesannya, walau di belakangnya ada pesan lain yang antri
    // pesan hasil edit: Claude dikasih tau pesan lamanya diganti (sesinya masih inget yang lama)
    const teks = q.edit && q.edit.sudah ? `[USER NGEDIT PESANNYA YANG TADI]\nPesan lama:\n"""\n${q.edit.teks}\n"""\nPesan itu DIGANTI sama yang di bawah. Kerjain versi baru aja, jangan dua-duanya. Kalau versi lama udah sempat ngubah sesuatu yang nggak sesuai sama versi baru, sesuaiin seperlunya dan bilang ke user.\n\nPesan baru:\n${q.teks}` : q.teks;
    json({ tugas: { balas: b.id, room: r.id, nama: r.nama, teks, lampiran: q.lampiran.map(f => path.join(LAMP, f)), sesi: r.sesi } });
    return true;
  }
  if (p === '/api/chat/lapor' && req.method === 'POST') {
    pc = Date.now();
    baca(req, 5e6).then(d => {
      const r = C.rooms.find(x => x.pesan.some(m => m.id === d.balas)); const b = r && r.pesan.find(x => x.id === d.balas);
      if (!b) return json({ error: 'nggak ada' }, 404);
      if (d.teks != null) b.teks = String(d.teks); if (Array.isArray(d.langkah)) b.langkah = d.langkah.slice(-300);
      if (d.status) b.status = d.status; if (d.sesi) r.sesi = d.sesi; if (d.biaya != null) b.biaya = d.biaya;
      if (d.status && d.status !== 'proses') b.selesai = Date.now();
      simpan(); json({ ok: 1, stop: !!b.stop });
    }).catch(e => json({ error: e.message }, 400));
    return true;
  }
  return false;
}
module.exports = { route };
