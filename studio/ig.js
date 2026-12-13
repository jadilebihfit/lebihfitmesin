// INSTAGRAM di Studio: posting dari Output + auto-balas komen (kata kunci per postingan) + kirim DM otomatis.
// Jalur resmi "Instagram API with Unified Login" (Facebook Login for Business + config_id, graph.facebook.com).
// App Meta baru (2026) tidak bisa lagi pakai "Instagram Login". Token = system-user token milik portfolio bisnis,
// tidak kadaluarsa. TIDAK pakai password IG. Akun IG tidak perlu disambung ke Facebook Page.
//
// Data:
//   <ROOT>/_rahasia/ig.json                 -> app id/secret, verify token, token akun per brand (RAHASIA, di luar repo)
//   <ROOT>/project/<brand>/ig/aturan.json   -> aturan per postingan {default, post:{<mediaId>:{aktif,kata[],komen[],dm}}}
//   <ROOT>/project/<brand>/ig/log.jsonl     -> riwayat balasan, posting, error
//   <ROOT>/project/<brand>/ig/sudah.json    -> id komen yang sudah diproses (anti dobel; Meta kirim ulang webhook sampai 36 jam)
//
// Rute publik (dipanggil Meta lewat Funnel, tanpa login Studio): /ig/webhook, /ig/callback, /ig/f/<token>/<file>
// Rute lain di belakang login Studio: /ig (halaman), /api/ig/*
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn } = require('child_process');
try { require('dns').setDefaultResultOrder('ipv4first'); } catch {}   // Docker NAS tanpa IPv6: fetch ke Meta bisa "fetch failed"
const VER = 'v27.0', G = 'https://graph.facebook.com/' + VER;
const PUBLIK = 'https://darderdor.tail7d0759.ts.net';   // alamat Funnel Studio (redirect OAuth, webhook, file buat diambil IG)

module.exports = function (opsi) {
  const { ROOT, daftarOutput, sendFile } = opsi;
  const RAHASIA = path.join(ROOT, '_rahasia', 'ig.json');
  const OUT = path.join(ROOT, 'output');
  setImmediate(() => { try { cfg(); } catch {} });   // bikin verify token sejak awal

  // ---------- simpan/baca ----------
  const bacaJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
  const tulisJ = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', JSON.stringify(o, null, 1)); fs.renameSync(f + '.tmp', f); };
  const cfg = () => { const c = bacaJ(RAHASIA, {}); c.akun = c.akun || {}; if (!c.verify) { c.verify = crypto.randomBytes(16).toString('hex'); tulisJ(RAHASIA, c); } return c; };
  const simpanCfg = c => tulisJ(RAHASIA, c);
  const amanBrand = b => /^[\w-]{1,40}$/.test(String(b || '')) ? String(b) : 'jadianakpinter';
  const dirB = b => path.join(ROOT, 'project', amanBrand(b), 'ig');
  const aturanB = b => { const a = bacaJ(path.join(dirB(b), 'aturan.json'), {}); a.default = a.default || { aktif: false, kata: [], komen: [], dm: '' }; a.post = a.post || {}; return a; };
  const simpanAturan = (b, a) => tulisJ(path.join(dirB(b), 'aturan.json'), a);
  function log(b, o) {
    try { fs.mkdirSync(dirB(b), { recursive: true }); fs.appendFileSync(path.join(dirB(b), 'log.jsonl'), JSON.stringify({ t: Date.now(), ...o }) + '\n'); } catch {}
  }
  function bacaLog(b, n = 200) {
    try { return fs.readFileSync(path.join(dirB(b), 'log.jsonl'), 'utf8').trim().split('\n').slice(-n).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean).reverse(); } catch { return []; }
  }
  const sudahF = b => path.join(dirB(b), 'sudah.json');
  function tandaiSudah(b, id) {   // true = baru (belum pernah diproses)
    const s = bacaJ(sudahF(b), []); if (s.includes(id)) return false;
    s.push(id); tulisJ(sudahF(b), s.slice(-5000)); return true;
  }

  // ---------- panggil API ----------
  async function api(metode, url, { token, body, form } = {}) {
    const h = {}; let isi;
    if (token) h.Authorization = 'Bearer ' + token;
    if (body) { h['Content-Type'] = 'application/json'; isi = JSON.stringify(body); }
    if (form) { h['Content-Type'] = 'application/x-www-form-urlencoded'; isi = new URLSearchParams(form).toString(); }
    let r; try { r = await fetch(url, { method: metode, headers: h, body: isi }); }
    catch (e) { const c = e.cause || {}; throw new Error('Koneksi ke Meta gagal: ' + (c.code || c.message || e.message) + ' (' + new URL(url).host + ')'); }
    const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = { raw: t.slice(0, 300) }; }
    if (!r.ok || j.error) { const e = new Error((j.error && (j.error.error_user_msg || j.error.message)) || ('HTTP ' + r.status)); e.detail = j.error || j; throw e; }
    return j;
  }
  const akunB = b => cfg().akun[amanBrand(b)];
  const tokenB = b => { const a = akunB(b); if (!a || !a.token) throw new Error('Akun IG brand ini belum dihubungkan'); return a; };

  // ---------- OAuth ----------
  const redirectUri = () => PUBLIK + '/ig/callback';
  function stateBuat(brand) { const c = cfg(), d = Buffer.from(JSON.stringify({ b: amanBrand(brand), t: Date.now() })).toString('base64url'); return d + '.' + crypto.createHmac('sha256', c.verify).update(d).digest('base64url'); }
  function stateCek(s) {
    const [d, sig] = String(s || '').split('.'); if (!d || !sig) return null;
    const ok = crypto.createHmac('sha256', cfg().verify).update(d).digest('base64url'); if (ok.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(ok), Buffer.from(sig))) return null;
    const o = JSON.parse(Buffer.from(d, 'base64url').toString()); return Date.now() - o.t < 30 * 60e3 ? o : null;
  }
  async function tukarKode(kode, brand) {
    const c = cfg();
    const r = await api('GET', `${G}/oauth/access_token?client_id=${encodeURIComponent(c.appId)}&client_secret=${encodeURIComponent(c.appSecret)}&redirect_uri=${encodeURIComponent(redirectUri())}&code=${encodeURIComponent(kode)}`);
    const token = r.access_token; if (!token) throw new Error('Meta tidak mengirim token');
    const L = await api('GET', G + '/me/assigned_instagram_accounts?fields=id,username', { token });
    const daftar = L.data || []; if (!daftar.length) throw new Error('Tidak ada akun IG yang dibagikan. Ulangi Hubungkan dan centang akun IG-nya.');
    const pilih = daftar.find(x => x.username && x.username.toLowerCase() === amanBrand(brand).toLowerCase()) || daftar[0];
    let me = {}; try { me = await api('GET', `${G}/${pilih.id}?fields=id,username,name,profile_picture_url,followers_count,media_count`, { token }); } catch {}
    c.akun[brand] = { id: String(pilih.id), username: me.username || pilih.username, nama: me.name || '', foto: me.profile_picture_url || '', token, sistem: true,
      kadaluarsa: r.expires_in ? Date.now() + r.expires_in * 1000 : 0, dibuat: Date.now(), lain: daftar.filter(x => x.id !== pilih.id).map(x => x.username) };
    simpanCfg(c);
    // langganan webhook komen + DM buat akun ini
    try { await api('POST', `${G}/${c.akun[brand].id}/subscribed_apps?subscribed_fields=comments,messages`, { token }); c.akun[brand].langganan = true; simpanCfg(c); }
    catch (e) { log(brand, { jenis: 'error', pesan: 'Gagal langganan webhook: ' + e.message }); }
    log(brand, { jenis: 'info', pesan: 'Akun @' + c.akun[brand].username + ' terhubung' });
    return c.akun[brand];
  }
  async function segarkanToken() {   // token panjang 60 hari: diperpanjang kalau sisa < 20 hari (umur > 24 jam)
    const c = cfg(); let ubah = false;
    for (const [b, a] of Object.entries(c.akun)) {
      if (!a.token || a.sistem || a.kadaluarsa - Date.now() > 20 * 864e5 || Date.now() - (a.diperbarui || a.dibuat) < 864e5) continue;
      try { const r = await api('GET', `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(a.token)}`);
        a.token = r.access_token; a.kadaluarsa = Date.now() + (r.expires_in || 5184000) * 1000; a.diperbarui = Date.now(); ubah = true; log(b, { jenis: 'info', pesan: 'Token IG diperpanjang' }); }
      catch (e) { log(b, { jenis: 'error', pesan: 'Gagal perpanjang token: ' + e.message }); }
    }
    if (ubah) simpanCfg(c);
  }
  setInterval(() => segarkanToken().catch(() => {}), 6 * 3600e3); setTimeout(() => segarkanToken().catch(() => {}), 60e3);

  // ---------- auto-balas komen ----------
  const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function cocok(teks, kata) {   // kata kunci = kata/frasa utuh di komen (bukan potongan kata lain)
    const t = ' ' + norm(teks) + ' ';
    return (kata || []).map(norm).filter(Boolean).find(k => t.includes(' ' + k + ' ')) || null;
  }
  const isi = (s, nama) => String(s || '').replace(/\{nama\}/g, nama ? '@' + nama : '').replace(/\{nama_polos\}/g, nama || 'Kak').trim();
  const pilihAcak = a => { const L = (a || []).map(x => String(x).trim()).filter(Boolean); return L.length ? L[Math.floor(Math.random() * L.length)] : ''; };
  const jeda = ms => new Promise(r => setTimeout(r, ms));
  function aturanUntuk(b, mediaId) { const A = aturanB(b), p = A.post[mediaId]; if (p && p.aktif) return { ...p, sumber: 'post' }; if (A.default.aktif) return { ...A.default, sumber: 'default' }; return null; }
  // batas aman: maks 60 balasan per jam per akun (jaga-jaga kalau ada serbuan komen / bot)
  const jam = {}; const bolehKirim = b => { const k = b + Math.floor(Date.now() / 3600e3); jam[k] = (jam[k] || 0) + 1; return jam[k] <= 60; };

  async function prosesKomen(b, v, ujiCoba) {
    const a = ujiCoba ? null : tokenB(b);
    const kid = String(v.id || v.comment_id || ''), dari = v.from || {}, mediaId = String((v.media && v.media.id) || v.media_id || '');
    if (!ujiCoba) {
      if (!kid || String(dari.id) === String(a.id)) return { lewat: 'komen sendiri' };
      if (v.parent_id) return { lewat: 'balasan di dalam thread' };
      if (!tandaiSudah(b, 'k' + kid)) return { lewat: 'sudah diproses' };
    }
    const R = aturanUntuk(b, mediaId); if (!R) return { lewat: 'tidak ada aturan aktif' };
    const kena = cocok(v.text, R.kata); if (!kena) return { lewat: 'kata kunci tidak cocok' };
    const balas = isi(pilihAcak(R.komen), dari.username), dm = isi(R.dm, dari.username);
    if (ujiCoba) return { kata: kena, komen: balas, dm, sumber: R.sumber };
    if (!bolehKirim(b)) { log(b, { jenis: 'error', pesan: 'Batas 60 balasan/jam tercapai, komen dilewati', dari: dari.username, teks: v.text, media: mediaId }); return { lewat: 'batas per jam' }; }
    const hasil = { jenis: 'balas', dari: dari.username, teks: v.text, media: mediaId, kata: kena };
    await jeda(4000 + Math.random() * 11000);   // jeda 4–15 dtk biar wajar
    if (balas) try { await api('POST', `${G}/${kid}/replies`, { token: a.token, body: { message: balas } }); hasil.komen = balas; } catch (e) { hasil.errKomen = e.message; }
    if (dm) try { await api('POST', `${G}/${a.id}/messages`, { token: a.token, body: { recipient: { comment_id: kid }, message: { text: dm.slice(0, 990) } } }); hasil.dm = dm; } catch (e) { hasil.errDm = e.message; }
    log(b, hasil); return hasil;
  }
  function terimaWebhook(body) {
    for (const e of body.entry || []) {
      const igId = String(e.id || ''), b = Object.entries(cfg().akun).find(([, a]) => String(a.id) === igId)?.[0];
      if (!b) continue;
      const ubah = e.changes || (e.field ? [{ field: e.field, value: e.value }] : []);   // dokumen Meta: kadang field/value langsung di entry
      for (const c of ubah) if (c.field === 'comments' && c.value) prosesKomen(b, c.value).catch(err => log(b, { jenis: 'error', pesan: 'Proses komen: ' + err.message }));
      for (const m of e.messaging || []) {   // DM masuk: cuma dicatat (balasan DM lanjutan diurus manual di IG)
        if (m.message && !m.message.is_echo && m.message.text) log(b, { jenis: 'dm_masuk', dari: m.sender && m.sender.id, teks: m.message.text.slice(0, 300) });
      }
    }
  }

  // ---------- cek komen berkala (cadangan webhook) ----------
  // Selama izin app masih Standard Access, Meta cuma kirim webhook komen dari akun yang punya peran di app.
  // Jadi tiap 60 dtk Studio ambil sendiri komen baru di postingan yang punya aturan aktif. Anti dobel lewat sudah.json.
  let lagiCek = false;
  async function cekKomenBerkala() {
    if (lagiCek) return; lagiCek = true;
    try {
      for (const [b, a] of Object.entries(cfg().akun)) {
        if (!a.token) continue;
        const A = aturanB(b), adaDefault = A.default.aktif, aktif = Object.keys(A.post).filter(id => A.post[id].aktif);
        if (!adaDefault && !aktif.length) continue;
        let media = aktif.map(id => ({ id }));
        if (adaDefault) { try { const r = await api('GET', `${G}/${a.id}/media?fields=id,timestamp&limit=10`, { token: a.token }); for (const m of r.data || []) if (!media.find(x => x.id === m.id)) media.push(m); } catch {} }
        for (const m of media.slice(0, 15)) {
          let r; try { r = await api('GET', `${G}/${m.id}/comments?fields=id,text,timestamp,from{id,username},username&limit=50`, { token: a.token }); }
          catch (e) { continue; }
          for (const k of r.data || []) {
            if (Date.now() - Date.parse(k.timestamp) > 24 * 3600e3) continue;   // cuma komen 24 jam terakhir
            const v = { id: k.id, text: k.text, from: { id: k.from && k.from.id, username: (k.from && k.from.username) || k.username }, media: { id: m.id } };
            try { await prosesKomen(b, v); } catch (e) { log(b, { jenis: 'error', pesan: 'Proses komen: ' + e.message }); }
          }
        }
      }
    } finally { lagiCek = false; }
  }
  setInterval(() => cekKomenBerkala().catch(() => {}), 60e3); setTimeout(() => cekKomenBerkala().catch(() => {}), 15e3);

  // ---------- posting dari Output ----------
  // IG ambil file sendiri lewat URL publik -> link bertanda tangan (berlaku 2 jam) ke file di output/
  const tandaFile = rel => { const exp = Date.now() + 2 * 3600e3, d = exp + ':' + rel; return exp + '.' + crypto.createHmac('sha256', cfg().verify).update(d).digest('base64url'); };
  const urlFile = rel => PUBLIK + '/ig/f/' + tandaFile(rel) + '/' + rel.split('/').map(encodeURIComponent).join('/');
  function cekFile(tok, rel) {
    const [exp, sig] = String(tok).split('.'); if (!exp || !sig || Date.now() > +exp) return false;
    const ok = crypto.createHmac('sha256', cfg().verify).update(exp + ':' + rel).digest('base64url');
    return ok.length === sig.length && crypto.timingSafeEqual(Buffer.from(ok), Buffer.from(sig));
  }
  const dalamOutput = rel => { const p = path.resolve(OUT, rel); return p.startsWith(OUT + path.sep) && fs.existsSync(p) ? p : null; };
  // IG cuma terima JPEG buat foto -> PNG/WebP diubah dulu ke JPG (cache di .ig/ dalam folder output)
  function keJpg(rel) {
    if (/\.jpe?g$/i.test(rel)) return Promise.resolve(rel);
    const src = dalamOutput(rel); if (!src) return Promise.reject(new Error('File nggak ada: ' + rel));
    const relJ = path.posix.join(path.posix.dirname(rel), '.ig', path.parse(rel).name + '.jpg'), dst = path.join(OUT, relJ);
    if (fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= fs.statSync(src).mtimeMs) return Promise.resolve(relJ);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    return new Promise((ok, no) => { const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-q:v', '2', dst]); p.on('error', no); p.on('close', c => c === 0 ? ok(relJ) : no(new Error('Gagal ubah ke JPG'))); });
  }
  async function tungguSiap(id, token, maksMenit = 10) {
    for (let i = 0; i < maksMenit * 12; i++) {
      const s = await api('GET', `${G}/${id}?fields=status_code,status`, { token });
      if (s.status_code === 'FINISHED') return; if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error('IG gagal memproses file: ' + (s.status || s.status_code));
      await jeda(5000);
    }
    throw new Error('IG kelamaan memproses video');
  }
  const proses = {};   // status posting yang sedang jalan (buat ditampilkan di halaman)
  async function posting(b, d) {
    const a = tokenB(b), it = daftarOutput().find(x => (x.judul || x.name) === d.judul);
    if (!it) throw new Error('Konten output nggak ketemu');
    const pid = crypto.randomBytes(4).toString('hex'), st = proses[pid] = { judul: d.judul, tahap: 'menyiapkan', mulai: Date.now() };
    (async () => {
      try {
        const cap = String(d.caption || '').slice(0, 2200); let creation;
        const video = /\.(mp4|mov)$/i.test(it.name);
        if (video) {
          st.tahap = 'IG mengambil video';
          const c = await api('POST', `${G}/${a.id}/media`, { token: a.token, body: { media_type: 'REELS', video_url: urlFile(it.name), caption: cap, share_to_feed: true, ...(it.thumb ? { cover_url: urlFile(await keJpg(it.thumb)) } : {}) } });
          st.tahap = 'IG memproses video'; await tungguSiap(c.id, a.token); creation = c.id;
        } else {
          const S = (Array.isArray(d.slides) && d.slides.length ? d.slides : it.slides || [it.name]).filter(s => (it.slides || [it.name]).includes(s)).slice(0, 10);
          if (!S.length) throw new Error('Nggak ada gambar dipilih');
          st.tahap = 'menyiapkan gambar'; const J = []; for (const s of S) J.push(await keJpg(s));
          if (J.length === 1) {
            const c = await api('POST', `${G}/${a.id}/media`, { token: a.token, body: { image_url: urlFile(J[0]), caption: cap } }); await tungguSiap(c.id, a.token, 3); creation = c.id;
          } else {
            st.tahap = 'mengunggah ' + J.length + ' slide'; const anak = [];
            for (const j of J) { const c = await api('POST', `${G}/${a.id}/media`, { token: a.token, body: { image_url: urlFile(j), is_carousel_item: true } }); anak.push(c.id); }
            for (const id of anak) await tungguSiap(id, a.token, 3);
            const c = await api('POST', `${G}/${a.id}/media`, { token: a.token, body: { media_type: 'CAROUSEL', children: anak.join(','), caption: cap } }); await tungguSiap(c.id, a.token, 3); creation = c.id;
          }
        }
        st.tahap = 'menerbitkan';
        const pub = await api('POST', `${G}/${a.id}/media_publish`, { token: a.token, body: { creation_id: creation } });
        let link = ''; try { link = (await api('GET', `${G}/${pub.id}?fields=permalink`, { token: a.token })).permalink || ''; } catch {}
        if (d.aturan) { const A = aturanB(b); A.post[pub.id] = rapikanAturan(d.aturan); simpanAturan(b, A); }
        log(b, { jenis: 'posting', judul: d.judul, media: pub.id, link });
        Object.assign(st, { tahap: 'selesai', media: pub.id, link, selesai: Date.now() });
      } catch (e) { Object.assign(st, { tahap: 'gagal', error: e.message, selesai: Date.now() }); log(b, { jenis: 'error', pesan: 'Posting "' + d.judul + '" gagal: ' + e.message }); }
    })();
    return pid;
  }
  const rapikanAturan = r => ({
    aktif: !!r.aktif,
    kata: (Array.isArray(r.kata) ? r.kata : String(r.kata || '').split(',')).map(s => String(s).trim()).filter(Boolean).slice(0, 30),
    komen: (Array.isArray(r.komen) ? r.komen : String(r.komen || '').split('\n')).map(s => String(s).trim()).filter(Boolean).slice(0, 20).map(s => s.slice(0, 300)),
    dm: String(r.dm || '').trim().slice(0, 990),
  });

  // ---------- HTTP ----------
  const bacaBody = (req, maks = 1e6) => new Promise((ok, no) => { const c = []; let n = 0; req.on('data', d => { n += d.length; if (n > maks) { no(new Error('kebesaran')); req.destroy(); } else c.push(d); }); req.on('end', () => ok(Buffer.concat(c))); req.on('error', no); });
  const jsonDari = buf => { try { return JSON.parse(buf.toString() || '{}'); } catch { return {}; } };

  // dipanggil SEBELUM cek login Studio: cuma rute yang memang harus bisa diakses Meta/IG
  function rutePublik(req, res, u, json) {
    const p = u.pathname;
    if (p === '/ig/webhook' && req.method === 'GET') {   // verifikasi dari dasbor Meta
      const c = cfg();
      if (u.searchParams.get('hub.mode') === 'subscribe' && u.searchParams.get('hub.verify_token') === c.verify) { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end(u.searchParams.get('hub.challenge') || ''); }
      else { res.writeHead(403); res.end('salah'); }
      return true;
    }
    if (p === '/ig/webhook' && req.method === 'POST') {
      bacaBody(req).then(buf => {
        const c = cfg(), sig = String(req.headers['x-hub-signature-256'] || '').replace(/^sha256=/, '');
        const ok = c.appSecret && sig && crypto.createHmac('sha256', c.appSecret).update(buf).digest('hex');
        if (!ok || ok.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(ok), Buffer.from(sig))) { log('jadianakpinter', { jenis: 'error', pesan: 'Webhook ditolak: tanda tangan tidak cocok (' + (sig ? 'ada' : 'kosong') + ', ' + buf.length + ' byte)' }); res.writeHead(401); res.end(); return; }
        res.writeHead(200); res.end('ok');
        c.webhookTerakhir = Date.now(); simpanCfg(c);
        try { terimaWebhook(JSON.parse(buf.toString())); } catch {}
      }).catch(() => { res.writeHead(400); res.end(); });
      return true;
    }
    if (p === '/ig/callback') {
      const st = stateCek(u.searchParams.get('state')), kode = u.searchParams.get('code');
      const balik = (ok, pesan) => { res.writeHead(302, { Location: '/ig?brand=' + encodeURIComponent(st ? st.b : '') + '&' + (ok ? 'ok=1' : 'err=' + encodeURIComponent(pesan)) }); res.end(); };
      if (!st) return balik(false, 'Sesi login kadaluarsa, ulangi Hubungkan'), true;
      if (!kode) return balik(false, u.searchParams.get('error_description') || 'Dibatalkan'), true;
      tukarKode(kode.replace(/#_$/, ''), st.b).then(() => balik(true)).catch(e => balik(false, e.message));
      return true;
    }
    if (p === '/ig/privasi') { sendFile(req, res, path.join(__dirname, 'ig-privasi.html'), 'text/html; charset=utf-8'); return true; }   // syarat Meta buat app Live
    const m = /^\/ig\/f\/([^/]+)\/(.+)$/.exec(p);
    if (m) {   // file buat diambil server IG saat posting
      const rel = m[2].split('/').map(decodeURIComponent).join('/'), f = cekFile(m[1], rel) && dalamOutput(rel);
      if (!f) { res.writeHead(404); res.end(); return true; }
      const ext = path.extname(f).toLowerCase(), tipe = { '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' }[ext] || 'application/octet-stream';
      sendFile(req, res, f, tipe); return true;
    }
    return false;
  }

  // di belakang login Studio
  function rute(req, res, u, json) {
    const p = u.pathname;
    if (p === '/ig') { sendFile(req, res, path.join(__dirname, 'ig.html'), 'text/html; charset=utf-8'); return true; }
    if (!p.startsWith('/api/ig/')) return false;
    const b = amanBrand(u.searchParams.get('brand'));
    const gagal = e => json({ error: e.message, detail: e.detail }, 400);
    if (p === '/api/ig/status') {
      const c = cfg(), a = c.akun[b];
      json({ brand: b, app: !!(c.appId && c.appSecret && c.configId), appId: c.appId || '', configId: c.configId || '', verify: c.verify, webhook: PUBLIK + '/ig/webhook', callback: redirectUri(), webhookTerakhir: c.webhookTerakhir || 0,
        akun: a ? { username: a.username, nama: a.nama, foto: a.foto, kadaluarsa: a.kadaluarsa, langganan: !!a.langganan } : null, proses: Object.entries(proses).map(([id, s]) => ({ id, ...s })).filter(s => !s.selesai || Date.now() - s.selesai < 3600e3) });
      return true;
    }
    if (p === '/api/ig/setup' && req.method === 'POST') {
      bacaBody(req).then(buf => { const d = jsonDari(buf), c = cfg();
        if (d.appId) c.appId = String(d.appId).trim(); if (d.appSecret) c.appSecret = String(d.appSecret).trim(); if (d.configId) c.configId = String(d.configId).trim(); simpanCfg(c); json({ ok: 1 }); }).catch(gagal);
      return true;
    }
    if (p === '/api/ig/hubungkan') {
      const c = cfg(); if (!c.appId || !c.configId) return json({ error: 'Isi App ID, App Secret & Configuration ID dulu' }, 400), true;
      res.writeHead(302, { Location: `https://www.facebook.com/${VER}/dialog/oauth?client_id=${encodeURIComponent(c.appId)}&config_id=${encodeURIComponent(c.configId)}&redirect_uri=${encodeURIComponent(redirectUri())}&response_type=code&override_default_response_type=true&state=${stateBuat(b)}` }); res.end();
      return true;
    }
    if (p === '/api/ig/putus' && req.method === 'POST') { const c = cfg(); delete c.akun[b]; simpanCfg(c); log(b, { jenis: 'info', pesan: 'Akun diputus dari Studio' }); json({ ok: 1 }); return true; }
    if (p === '/api/ig/postingan') {   // postingan IG terbaru + aturannya
      (async () => { const a = tokenB(b), A = aturanB(b);
        let r; try { r = await api('GET', `${G}/${a.id}/media?fields=id,caption,media_type,media_product_type,permalink,thumbnail_url,media_url,timestamp,comments_count,like_count&limit=30`, { token: a.token }); }
        catch (e) {   // 100/33 = akun IG sudah tidak dibagikan ke app (aset dilepas di Meta Business / izin dicabut)
          if (e.detail && e.detail.code === 100 && e.detail.error_subcode === 33) throw new Error(`Meta tidak lagi membagikan akun @${a.username} ke Studio (akses dicabut / akun IG dilepas dari app di Meta Business). Buka tab Pengaturan → Hubungkan ulang, lalu centang akun IG @${a.username}.`);
          throw e;
        }
        json({ default: A.default, post: (r.data || []).map(m => ({ ...m, aturan: A.post[m.id] || null })) });
      })().catch(gagal);
      return true;
    }
    if (p === '/api/ig/aturan' && req.method === 'POST') {
      bacaBody(req).then(buf => { const d = jsonDari(buf), A = aturanB(b), r = rapikanAturan(d.aturan || {});
        if (d.media === 'default') A.default = r; else if (/^\d+$/.test(String(d.media || ''))) A.post[d.media] = r; else return json({ error: 'media tidak valid' }, 400);
        simpanAturan(b, A); json({ ok: 1, aturan: r }); }).catch(gagal);
      return true;
    }
    if (p === '/api/ig/tes' && req.method === 'POST') {   // simulasi komen: lihat balasan apa yang bakal keluar (tidak kirim apa-apa)
      bacaBody(req).then(async buf => { const d = jsonDari(buf); json(await prosesKomen(b, { text: d.teks, media: { id: String(d.media || '') }, from: { username: d.nama || 'contoh_user' } }, true)); }).catch(gagal);
      return true;
    }
    if (p === '/api/ig/output') { json(daftarOutput().filter(x => x.judul && (x.brand === b || u.searchParams.has('semua'))).slice(0, 120)); return true; }
    if (p === '/api/ig/posting' && req.method === 'POST') {
      bacaBody(req).then(async buf => { const d = jsonDari(buf); json({ ok: 1, id: await posting(b, d) }); }).catch(gagal);
      return true;
    }
    if (p === '/api/ig/log') { json(bacaLog(b)); return true; }
    json({ error: 'tidak dikenal' }, 404); return true;
  }

  return { rutePublik, rute };
};
