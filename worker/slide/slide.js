// Carousel / Quotes @lebihfit: link -> Claude riset jurnal + nulis slide -> lukisan public domain (Met + Wikimedia Commons)
// -> screenshot jurnal (kalimat penting di-highlight) -> render 1080x1350 gaya klasik -> Claude cek hasil -> output/<tgl judul>/01.jpg.. + caption.txt
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const UA = 'LebihfitStudio/1.0 (personal carousel tool)';
const TPL = path.join(__dirname, 'template.html');
const ALAT_RISET = ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'WebSearch', 'WebFetch'];
const TIPE = ['cover', 'teks', 'kertas', 'jurnal', 'kutipan', 'cta'];
const no2 = i => String(i + 1).padStart(2, '0');

// API museum nge-blok kalau dibombardir -> antri per situs (jeda), cache di disk 14 hari, kena limit = tunggu lalu coba lagi
const CACHE = path.join(process.env.LOCALAPPDATA || require('os').tmpdir(), 'lebihfit-seni-cache');
fs.mkdirSync(CACHE, { recursive: true });
const JEDA = { 'collectionapi.metmuseum.org': 700, 'commons.wikimedia.org': 1200 }, antri = {};
const tidur = ms => new Promise(r => setTimeout(r, ms));
async function getJson(url) {
  const f = path.join(CACHE, require('crypto').createHash('sha1').update(url).digest('hex') + '.json');
  try { if (Date.now() - fs.statSync(f).mtimeMs < 14 * 864e5) return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  const host = new URL(url).host;
  const giliran = (antri[host] || Promise.resolve()).then(async () => {
    for (let k = 0; ; k++) {
      const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30e3) }).catch(e => ({ ok: false, status: 0, e }));
      await tidur(JEDA[host] || 500);
      if (r.ok) { const t = await r.text(); try { const j = JSON.parse(t); fs.writeFileSync(f, t); return j; } catch { if (k >= 2) throw new Error(url + ' -> bukan JSON (kena limit?)'); } }
      else if (r.status === 404 || k >= 2) throw new Error(url + ' -> ' + r.status);
      await tidur([20e3, 60e3][k] || 60e3);   // 403/429/limit: tunggu dulu
    }
  });
  antri[host] = giliran.catch(() => {});
  return giliran;
}

// ---------- lukisan ----------
// Met: 13 = patung Yunani/Romawi (atlet, Herakles, torso — paling "gym"), 11 = lukisan Eropa, 1 = American Wing (Eakins dayung, tinju)
const MET_DEP = { 13: 'patung', 11: 'lukisan', 1: 'lukisan' };
async function dariMet(q, n, dep) {
  const s = await getJson(`https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=${encodeURIComponent(q)}&hasImages=true&departmentId=${dep}&limit=${n * 3}`);
  const L = [];
  for (const id of (s.objectIDs || []).slice(0, n * 2 + 1)) {
    if (L.length >= n) break;
    try { const o = await getJson('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + id);
      if (!o.isPublicDomain || !o.primaryImage) continue;
      if (dep == 13 && (!/sculpture|marble|stone/i.test(o.classification + ' ' + o.medium) || /statuette|fragment|vase|lamp|handle|kylix|amphora|jug|mirror|gem|coin|relief|bronze/i.test(o.title))) continue;   // patung marmer ukuran besar aja, bukan figurin kecil
      if (dep == 1 && !/paint/i.test(o.classification + ' ' + o.objectName)) continue;
      L.push({ id: 'met' + id, kecil: o.primaryImageSmall || o.primaryImage, besar: o.primaryImage, judul: o.title, oleh: o.artistDisplayName, jenis: MET_DEP[dep], asal: 'The Met (public domain)' }); } catch {}
  }
  return L;
}
// Commons: lukisan (public domain) + foto patung klasik terkenal (Farnese Hercules, Boxer at Rest, dll.).
// Lisensi boleh: PD / CC0 / CC BY / CC BY-SA (BY = wajib kredit fotografer -> otomatis masuk caption). NC/ND/lainnya dibuang.
const lisensiOk = l => /public domain|^pd|cc0/i.test(l) ? 'pd' : /^cc by(-sa)? [\d.]+$/i.test(l.trim()) ? 'by' : null;
async function dariCommons(q, n, jenis) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6' +
    `&gsrsearch=${encodeURIComponent(q + ' ' + jenis + ' filetype:bitmap')}&gsrlimit=${n * 3}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1600&iiextmetadatafilter=LicenseShortName|Artist`;
  const j = await getJson(u);
  const P = Object.values((j.query && j.query.pages) || {}).sort((a, b) => a.index - b.index);
  return P.map(p => ({ p, ii: (p.imageinfo || [])[0] })).map(o => ({ ...o, lis: o.ii ? String(((o.ii.extmetadata || {}).LicenseShortName || {}).value || '') : '' }))
    .filter(({ p, ii, lis }) => ii && ii.width >= 900 && ii.height >= 700 && lisensiOk(lis) &&
      !/IWM|Q\d{5,}|poster|map|plan|diagram|engraving|etching|lithograph|book cover|manuscript|stamp|coin|cast|replica|museum hall|exhibition|gallery view/i.test(p.title) &&
      (jenis === 'statue' || !/photo|foto/i.test(p.title)))
    .slice(0, n).map(({ p, ii, lis }) => { const oleh = String(((ii.extmetadata || {}).Artist || {}).value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
      return { id: 'wc' + p.pageid, kecil: ii.thumburl, besar: ii.thumburl, judul: p.title.replace(/^File:/, '').replace(/\.\w+$/, ''), oleh, jenis: jenis === 'statue' ? 'patung' : 'lukisan',
        kredit: lisensiOk(lis) === 'by' ? `Foto: ${oleh || 'Wikimedia Commons'} / Wikimedia Commons, ${lis}` : '', asal: 'Wikimedia Commons (' + lis + ')' }; });
}
// Met & Commons nyari pakai SEMUA kata -> kalau hasilnya dikit, kata kuncinya dilonggarin (buang kata sambung, pendekin)
function variasi(q) {
  const K = String(q).toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/).filter(w => w && !/^(a|an|the|at|in|on|of|by|with|and|to|for|from|classical|painting|steadily|quietly)$/.test(w));
  return [...new Set([q, K.join(' '), K.slice(0, 3).join(' '), K.slice(0, 2).join(' '), K.slice(-2).join(' '), K[0]].filter(s => s && s.trim()))];
}
async function kandidat(q, dipakai) {
  const L = [], seen = new Set(dipakai);
  for (const v of variasi(q)) {
    if (L.length >= 6) break;
    const S = await Promise.all([dariCommons(v, 3, 'statue'), dariMet(v, 2, 13), dariCommons(v, 3, 'painting'), dariMet(v, 2, 11), dariMet(v, 2, 1)].map(p => p.catch(() => [])));
    for (let i = 0; L.length < 8 && S.some(a => i < a.length); i++) for (const a of S) { const x = a[i]; if (x && !seen.has(x.id) && L.length < 8) { seen.add(x.id); L.push(x); } }
  }
  return L;
}
// ---------- kunci API (worker/kunci.json, JANGAN di-commit) — dibaca tiap job, jadi bisa diisi tanpa restart ----------
function kunci() {
  let k = {}; try { k = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'kunci.json'), 'utf8')); } catch {}
  const isi = v => (typeof v === 'string' && v.trim() && !/^isi|^<|xxx/i.test(v.trim())) ? v.trim() : '';
  return { pexels: isi(process.env.PEXELS_API_KEY || k.pexels), openai: isi(process.env.OPENAI_API_KEY || k.openai), gemini: isi(process.env.GEMINI_API_KEY || k.gemini),
    openaiModel: k.openaiModel || 'gpt-image-2', geminiModel: k.geminiModel || 'gemini-3.1-flash-image', urutanAI: k.urutanAI || 'gemini', maxAI: +k.maxAI >= 0 ? +k.maxAI : 3,
    latar: LATAR_PAKSA || (['lebihfit', 'foto'].includes(k.latar) ? k.latar : 'lebihfit') };   // lebihfit = gym kartun + Bangfit (gaya video), foto = AI/Pexels/museum
}

// ---------- background gaya video @lebihfit: gym kartun di-blur + Bangfit ----------
const EKSPRESI = ['smile', 'smug', 'grin', 'think', 'worried', 'tired', 'sad', 'angry', 'happy', 'shock'];
const POSE = ['berdiri', 'pinggang', 'silang', 'flex', 'curl', 'tunjuk', 'stop', 'dada'];
function aturBangfit(s) {   // taruh Bangfit di sisi yang kosong dari teks
  const bf = s.bangfit, p = s.posisi || 'tengah';
  if (!bf || bf === 'nggak' || ['kertas', 'jurnal', 'cta'].includes(s.tipe) || p === 'tengah') return null;
  const o = typeof bf === 'object' ? bf : {};
  const expr = EKSPRESI.includes(o.expr) ? o.expr : 'smile', pose = POSE.includes(o.pose) ? o.pose : 'berdiri';
  return p === 'atas' ? { expr, pose, x: 540, y: 1075, s: 0.8, fadeY: 1150 } : { expr, pose, x: 540, y: 560, s: 0.78, fadeY: 700 };
}
async function latarLebihfit(b, dir, J) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  try {
    await p.goto(pathToFileURL(path.join(__dirname, 'bangfit.html')).href, { waitUntil: 'load' });
    await p.evaluate(() => window.READY);
    for (let i = 0; i < J.slides.length; i++) {
      const s = J.slides[i], tema = ['dark', 'teal', 'tealD'].includes(s.tema) ? s.tema : 'dark';
      await p.evaluate(o => gambar(o), { tema, seed: 3 + i, t: 2 + i * 1.7, bangfit: aturBangfit(s), gelap: s.tipe === 'cover' ? 0.18 : 0.3 });
      const f = 'img/s' + no2(i) + '.png';
      await p.screenshot({ path: path.join(dir, f) });
      s._img = f; s._sumber = 'kartun'; delete s._lukisan; delete s._kredit;
    }
  } finally { await p.close(); }
}

// ---------- foto gym asli: Pexels (gratis, boleh dipakai komersial tanpa atribusi) ----------
async function dariPexels(q, n) {
  const K = kunci(); if (!K.pexels) return [];
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&orientation=portrait&per_page=${n * 2}`;
  const f = path.join(CACHE, require('crypto').createHash('sha1').update(url).digest('hex') + '.json');
  let j; try { if (Date.now() - fs.statSync(f).mtimeMs < 7 * 864e5) j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  if (!j) { const r = await fetch(url, { headers: { Authorization: K.pexels }, signal: AbortSignal.timeout(30e3) });
    if (!r.ok) throw new Error('Pexels ' + r.status + (r.status === 401 ? ' (API key salah)' : '')); j = await r.json(); fs.writeFileSync(f, JSON.stringify(j)); }
  return (j.photos || []).slice(0, n).map(p => ({ id: 'px' + p.id, kecil: p.src.medium, besar: p.src.large2x || p.src.original, judul: p.alt || q, oleh: p.photographer, jenis: 'foto', asal: 'Pexels', kredit: '' }));
}
async function kandidatFoto(q, dipakai) {
  if (!kunci().pexels) return kandidat(q, dipakai);                       // belum ada key Pexels -> balik ke patung/lukisan museum
  const seen = new Set(dipakai), L = [];
  for (const v of variasi(q)) { if (L.length >= 6) break; for (const x of await dariPexels(v, 8).catch(e => { console.log(e.message); return []; })) if (!seen.has(x.id) && L.length < 8) { seen.add(x.id); L.push(x); } }
  return L;
}

// ---------- gambar AI gaya lukisan klasik (orang workout di gym) ----------
const GAYA_AI = 'Old master oil painting in the style of Caravaggio and Rembrandt: dramatic chiaroscuro, one warm light source, deep brown-black shadows, muted earthy palette (umber, ochre, olive, dark red), visible brushstrokes, aged cracked canvas texture, museum masterpiece. ' +
  'Set in a gym (barbells, dumbbells, plates, benches, squat racks, chalk dust) but painted as a 17th-century masterpiece. Realistic, natural athletic anatomy, wearing plain dark athletic clothes, tasteful, no nudity. ' +
  'No text, no letters, no numbers, no logos, no watermark, no frame. Vertical 4:5 composition.';
async function simpanGambar(buf, ke, H) {
  const tmp = ke + '.src'; fs.writeFileSync(tmp, buf);
  const x = await H.run('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-vf', "scale='min(1800,iw)':-2", '-q:v', '3', ke]);
  fs.rmSync(tmp, { force: true });
  if (x.code !== 0) throw new Error('ffmpeg gambar: ' + x.err.slice(-200));
}
async function bikinAI(adegan, posisi, ke, H) {
  const K = kunci(), ruang = posisi === 'atas' ? 'Keep the upper third darker and simpler (space for text).' : posisi === 'bawah' ? 'Keep the lower third darker and simpler (space for text).' : 'Keep some darker simple space around the middle (space for text).';
  const prompt = `${GAYA_AI} Scene: ${adegan}. ${ruang}`;
  // coba Gemini dulu kalau ada (OpenAI akun ini limit gambarnya 0), lalu OpenAI; satu gagal -> lanjut yang lain
  const salah = [];
  const urutan = [K.gemini && 'gemini', K.openai && 'openai'].filter(Boolean);
  if (K.urutanAI === 'openai') urutan.reverse();
  for (const p of urutan) { try { return await (p === 'gemini' ? aiGemini : aiOpenAI)(K, prompt, ke, H); } catch (e) { salah.push(e.message); } }
  throw new Error(salah.length ? salah.join(' | ') : 'belum ada API key AI');
}
async function aiOpenAI(K, prompt, ke, H) {
  {
    const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + K.openai, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: K.openaiModel, prompt, size: '1024x1536', quality: 'medium', n: 1 }), signal: AbortSignal.timeout(240e3) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('OpenAI ' + r.status + ': ' + ((j.error && j.error.message) || '').slice(0, 200));
    const b64 = j.data && j.data[0] && j.data[0].b64_json; if (!b64) throw new Error('OpenAI nggak ngasih gambar');
    await simpanGambar(Buffer.from(b64, 'base64'), ke, H); return 'AI (OpenAI ' + K.openaiModel + ')';
  }
}
async function aiGemini(K, prompt, ke, H) {
  {
    const panggil = async cfg => { const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${K.geminiModel}:generateContent`, { method: 'POST',
      headers: { 'x-goog-api-key': K.gemini, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(240e3),
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: cfg }) }); return { r, j: await r.json().catch(() => ({})) }; };
    let { r, j } = await panggil({ responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '4:5' } });
    if (!r.ok && r.status === 400) ({ r, j } = await panggil({ responseModalities: ['TEXT', 'IMAGE'] }));   // model lama belum kenal imageConfig
    if (!r.ok) throw new Error('Gemini ' + r.status + ': ' + ((j.error && j.error.message) || '').slice(0, 200));
    const part = (((j.candidates || [])[0] || {}).content || {}).parts || [], img = part.find(p => p.inlineData || p.inline_data);
    if (!img) throw new Error('Gemini nggak ngasih gambar');
    await simpanGambar(Buffer.from((img.inlineData || img.inline_data).data, 'base64'), ke, H); return 'AI (Gemini ' + K.geminiModel + ')';
  }
}

async function unduhGambar(url, ke, H) {
  const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(90e3) });
  if (!r.ok) throw new Error('gambar ' + r.status);
  const tmp = ke + '.src'; fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer()));
  const x = await H.run('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-vf', "scale='min(1800,iw)':-2", '-q:v', '3', ke]);
  fs.rmSync(tmp, { force: true });
  if (x.code !== 0) throw new Error('ffmpeg gambar: ' + x.err.slice(-200));
}

// ---------- browser ----------
async function browser(H) { const { chromium } = require(path.join(H.KIT, 'node_modules', 'playwright-core')); return chromium.launch({ executablePath: H.CHROME }); }

// lembar kandidat (8 lukisan bernomor) biar Claude bisa milih sambil lihat
async function lembarKandidat(b, L, ke, info) {
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  try {
    await p.setContent(`<body style="margin:0;background:#111;font:600 22px sans-serif;color:#fff"><div style="padding:10px 14px">${info}</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 8px">` +
      L.map((x, i) => `<div style="position:relative;height:440px;background:#222"><img src="${x.kecil}" style="width:100%;height:100%;object-fit:contain"><b style="position:absolute;left:8px;top:6px;background:#C6F432;color:#111;padding:2px 12px;border-radius:9px;font-size:30px">${i + 1}</b></div>`).join('') + '</div></body>', { waitUntil: 'networkidle', timeout: 90e3 }).catch(() => {});
    await p.screenshot({ path: ke, type: 'jpeg', quality: 70 });
  } finally { await p.close(); }
}

// screenshot halaman jurnal; kalimat 'kutip' di-highlight kuning lalu di-scroll ke tengah
async function shotJurnal(b, J, ke) {
  const p = await b.newPage({ viewport: { width: 680, height: 900 }, deviceScaleFactor: 2.2, userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
  try {
    const r = await p.goto(J.url, { waitUntil: 'domcontentloaded', timeout: 60e3 });
    await p.waitForTimeout(2500);
    const st = r ? r.status() : 0, judul = await p.title();
    if (st >= 400 || /just a moment|captcha|access denied|attention required|page not found|404/i.test(judul)) return { ok: false, alasan: `halaman nggak kebuka (status ${st}, "${judul.slice(0, 60)}")` };
    const ada = await p.evaluate(k => {
      document.documentElement.style.zoom = '1.3';   // teks jurnal lebih gede di slide
      for (const s of document.querySelectorAll('header,footer,nav,[class*=cookie],[id*=cookie],[class*=banner],[class*=consent],[id*=consent],.usa-banner,[class*=popup],[class*=modal]')) if (!s.querySelector('h1')) s.style.display = 'none';
      for (const s of document.querySelectorAll('body *')) { const ps = getComputedStyle(s).position; if ((ps === 'fixed' || ps === 'sticky') && !s.querySelector('h1')) s.style.display = 'none'; }
      const nz = t => t.replace(/\s+/g, ' ').toLowerCase();
      const cari = nz(k || '').trim(); if (!cari) return false;
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const coba = c => { w.currentNode = document.body; let n; while ((n = w.nextNode())) { const t = nz(n.nodeValue), i = t.indexOf(c); if (i < 0) continue;
          // pemetaan index setelah normalisasi spasi -> index asli
          const asli = n.nodeValue; let a = 0, j = 0; while (j < i && a < asli.length) { if (/\s/.test(asli[a])) { while (a < asli.length && /\s/.test(asli[a])) a++; j++; } else { a++; j++; } }
          let e = a, m = 0; while (m < c.length && e < asli.length) { if (/\s/.test(asli[e])) { while (e < asli.length && /\s/.test(asli[e])) e++; m++; } else { e++; m++; } }
          const rg = document.createRange(); rg.setStart(n, a); rg.setEnd(n, e); const mk = document.createElement('mark');
          mk.style.cssText = 'background:#FFE14D;color:#111;padding:2px 0'; rg.surroundContents(mk); mk.scrollIntoView({ block: 'center' }); return true; } return false; };
      if (coba(cari)) return true;
      const kata = cari.split(' '); for (let n = Math.min(8, kata.length); n >= 4; n--) if (coba(kata.slice(0, n).join(' '))) return true;
      return false;
    }, J.kutip || '');
    if (!ada) await p.evaluate(() => { const h = document.querySelector('h1'); if (h) h.scrollIntoView({ block: 'start' }); window.scrollBy(0, -30); });
    await p.waitForTimeout(400);
    // ada kalimat yang disorot -> crop di sekitarnya (lebih kebaca di slide), kalau nggak -> bagian atas (judul)
    const mk = ada ? await p.evaluate(() => { const m = document.querySelector('mark'), r = m.getBoundingClientRect();
      let b = m.parentElement; while (b && b.parentElement && getComputedStyle(b).display === 'inline') b = b.parentElement;   // paragraf tempat kalimatnya
      const k = b ? b.getBoundingClientRect() : { left: 0, right: 1000 }; return { top: r.top, left: k.left, right: k.right }; }) : null;
    let clip = { x: 0, y: 0, width: 680, height: 460 };
    if (mk) { const x = Math.max(0, mk.left - 26), w = Math.min(680 - x, Math.max(480, mk.right - mk.left + 52)), h = Math.round(w * 0.68);
      clip = { x, y: Math.max(0, Math.min(900 - h, mk.top - h * 0.38)), width: w, height: h }; }
    await p.screenshot({ path: ke, type: 'png', clip });
    return { ok: true, sorot: ada };
  } catch (e) { return { ok: false, alasan: 'gagal buka: ' + e.message.split('\n')[0] }; }
  finally { await p.close(); }
}

// render semua slide -> hasil/01.jpg ...
async function renderSemua(b, dir, J) {
  fs.mkdirSync(path.join(dir, 'hasil'), { recursive: true });
  for (const f of fs.readdirSync(path.join(dir, 'hasil'))) fs.rmSync(path.join(dir, 'hasil', f));
  const html = fs.readFileSync(TPL, 'utf8').replace('<script>', '<script>window.DATA=' + JSON.stringify(J).replace(/</g, '\\u003c') + ';</script><script>');
  fs.writeFileSync(path.join(dir, 'page.html'), html);
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const err = [], masalah = [];
  p.on('pageerror', e => err.push(e.message));
  try {
    await p.goto(pathToFileURL(path.join(dir, 'page.html')).href, { waitUntil: 'networkidle', timeout: 60e3 });
    await p.evaluate(() => window.READY);
    for (let i = 0; i < J.slides.length; i++) {
      const m = await p.evaluate(i => render(i), i).catch(e => ['ERROR: ' + e.message]);
      for (const x of m || []) masalah.push(`slide ${i + 1}: ${x}`);
      await p.screenshot({ path: path.join(dir, 'hasil', no2(i) + '.jpg'), type: 'jpeg', quality: 93 });
    }
  } finally { await p.close(); }
  return [...err.map(e => 'ERROR JS: ' + e), ...masalah];
}

function cekData(J, mau) {
  const S = [];
  if (!J || !Array.isArray(J.slides) || !J.slides.length) return ['slides.json harus punya "slides" (array)'];
  if (mau && J.slides.length !== mau) S.push(`jumlah slide harus ${mau}, sekarang ${J.slides.length}`);
  J.slides.forEach((s, i) => { if (!TIPE.includes(s.tipe)) S.push(`slide ${i + 1}: tipe "${s.tipe}" nggak dikenal (${TIPE.join('/')})`);
    if (s.tipe === 'jurnal' && !(J.sumber || []).some(x => x.id == s.sumber)) S.push(`slide ${i + 1}: sumber ${s.sumber} nggak ada di daftar sumber`);
    if (s.tipe === 'cover' && !(s.baris || []).length) S.push(`slide ${i + 1}: cover butuh "baris"`); });
  for (const x of J.sumber || []) if (!/^https?:\/\//.test(x.url || '')) S.push(`sumber ${x.id}: url nggak valid`);
  return S;
}
const baca = f => JSON.parse(fs.readFileSync(f, 'utf8'));

let LATAR_PAKSA = null;   // project selain LEBIHFIT: background Bangfit nggak cocok -> foto/AI
async function prosesSlide(tg, H) {
  LATAR_PAKSA = tg.brand && tg.brand.id && tg.brand.id !== 'lebihfit' ? 'foto' : null;
  const { claude, lapor, log } = H;
  const id = tg.id, dir = path.join(H.KERJA, id), quotes = tg.jenis === 'quotes';
  const mau = quotes ? 1 : (+tg.slide > 0 ? +tg.slide : 0);
  log('== tugas', tg.jenis, id, tg.narasi && tg.narasi.url, 'slide:', mau || 'rekomendasi');
  fs.rmSync(dir, { recursive: true, force: true });
  for (const d of ['img', 'ss', 'kandidat', 'hasil']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  await lapor(id, 'proses', 'siapkan bahan');
  fs.copyFileSync(path.join(__dirname, 'PANDUAN_SLIDE.md'), path.join(dir, 'PANDUAN_SLIDE.md'));
  const nar = tg.narasi || {};
  fs.writeFileSync(path.join(dir, 'bahan.md'), ['# Bahan ' + (quotes ? 'quotes' : 'carousel') + ' ' + id, '',
    '## Jenis', quotes ? 'QUOTES: tepat 1 slide.' : `CAROUSEL: ${mau ? 'tepat ' + mau + ' slide (termasuk cover dan CTA)' : 'jumlah slide kamu tentukan sendiri (rekomendasi 6-10, termasuk cover dan CTA)'}.`, '',
    '## Catatan user', tg.catatan || '(tidak ada)', '',
    '## Sumber konten (link yang dikirim user: ' + (nar.url || '-') + ')', nar.info || '', '### Transkrip', nar.transkrip || '(kosong)'].join('\n'));

  // 1) riset + naskah slide
  await lapor(id, 'proses', 'Claude riset jurnal + nulis slide');
  await claude(dir, `Baca PANDUAN_SLIDE.md sampai habis, lalu bahan.md. Riset jurnal/penelitian yang valid pakai WebSearch + WebFetch (buka halamannya, pastikan bener). ` +
    `Lalu tulis 2 file: slides.json dan caption.txt sesuai PANDUAN_SLIDE.md. ${quotes ? 'Ini QUOTES: slides isinya tepat 1 slide.' : mau ? `Tepat ${mau} slide.` : 'Jumlah slide kamu tentukan (6-10).'} ` +
    (kunci().latar === 'lebihfit' ? 'PENTING: background pakai gaya video @lebihfit (gym kartun + Bangfit), jadi field "ai" dan "lukisan" NGGAK usah diisi — isi "bangfit" sesuai bagian 5 PANDUAN. ' :
     !kunci().pexels && (kunci().gemini || kunci().openai) ? 'PENTING: foto Pexels lagi belum aktif, jadi isi field "ai" (adegan gym bahasa Inggris) di SEMUA slide, bukan cuma cover — tiap slide adegannya beda dan nyambung sama teksnya. ' : '') +
    `Jangan buat file lain.`, 'naskah', ALAT_RISET);
  const fj = path.join(dir, 'slides.json');
  let J, salah;
  for (let k = 0; k < 2; k++) {
    try { J = baca(fj); salah = cekData(J, mau); } catch (e) { salah = ['slides.json nggak kebaca: ' + e.message]; }
    if (!salah.length) break;
    if (k === 1) throw new Error('slides.json masih salah: ' + salah.join(' | ').slice(0, 300));
    await claude(dir, `slides.json ada masalah:\n- ${salah.join('\n- ')}\nPerbaiki slides.json sesuai PANDUAN_SLIDE.md. Jangan ubah file lain.`, 'fixdata', ALAT_RISET);
  }
  if (!fs.existsSync(path.join(dir, 'caption.txt'))) throw new Error('Claude nggak nulis caption.txt');

  const b = await browser(H);
  try {
    // 2) cek + screenshot jurnal
    const dipakaiSumber = () => new Set(J.slides.filter(s => s.tipe === 'jurnal').map(s => String(s.sumber)));
    const shotSemua = async () => {
      const gagal = [];
      for (const s of J.sumber || []) {
        const ke = path.join(dir, 'ss', 'sumber' + s.id + '.png'), r = await shotJurnal(b, s, ke);
        if (r.ok) { s._ss = 'ss/sumber' + s.id + '.png'; s._sorot = r.sorot; } else { delete s._ss; gagal.push(`sumber ${s.id} (${s.url}): ${r.alasan}`); }
        log('jurnal', s.id, r.ok ? 'ok' + (r.sorot ? ' + sorot' : ' (kalimat nggak ketemu)') : r.alasan);
      }
      return gagal;
    };
    if ((J.sumber || []).length) {
      await lapor(id, 'proses', 'cek + screenshot jurnal');
      let gagal = await shotSemua();
      const penting = gagal.filter(g => dipakaiSumber().has(g.split(' ')[1]));
      if (penting.length) {
        await lapor(id, 'proses', 'Claude ganti sumber yang nggak kebuka');
        await claude(dir, `Halaman sumber ini nggak bisa dibuka buat di-screenshot:\n- ${penting.join('\n- ')}\nGanti url-nya ke halaman yang bisa dibuka (pmc.ncbi.nlm.nih.gov/articles/PMC.../ atau europepmc.org/article/MED/<PMID>, JANGAN pubmed.ncbi.nlm.nih.gov / situs penerbit) untuk penelitian yang SAMA, ` +
          `atau ganti penelitiannya kalau memang nggak valid (cek pakai WebFetch). Update juga "kutip" (kalimat persis dari halaman itu) dan caption.txt kalau sumbernya berubah. Hapus field yang diawali _ kalau ada. Jangan ubah file lain.`, 'fixsumber', ALAT_RISET);
        J = baca(fj); gagal = await shotSemua();
      }
      fs.writeFileSync(path.join(dir, 'sumber_status.txt'), gagal.length ? gagal.join('\n') : 'semua sumber kebuka');
      fs.writeFileSync(fj, JSON.stringify(J, null, 1));
    }

    // 3a) gambar AI (cover + slide penting, dibatasi maxAI) — gaya lukisan klasik, isinya orang workout di gym
    const K = kunci(), adaAI = K.latar === 'foto' && !!(K.openai || K.gemini);
    if (K.latar === 'lebihfit') { await lapor(id, 'proses', 'gambar background Bangfit'); await latarLebihfit(b, dir, J); }
    // Pexels belum aktif -> semua slide pakai AI (biar nggak balik ke patung museum); ada Pexels -> AI dibatasi maxAI
    let jatahAI = quotes ? Math.max(1, Math.min(1, K.maxAI)) : K.pexels ? K.maxAI : Math.max(K.maxAI, Math.min(J.slides.length, 12));
    if (adaAI) {
      const urut = J.slides.map((s, i) => i).filter(i => J.slides[i].ai).sort((a, b) => (J.slides[a].tipe === 'cover' ? -1 : 0) - (J.slides[b].tipe === 'cover' ? -1 : 0));
      for (const i of urut) {
        if (jatahAI <= 0) break;
        const s = J.slides[i];
        await lapor(id, 'proses', `AI gambar slide ${i + 1}`);
        try { s._lukisan = await bikinAI(s.ai, s.posisi, path.join(dir, 'img', 's' + no2(i) + '.jpg'), H) + ': ' + s.ai; s._img = 'img/s' + no2(i) + '.jpg'; s._sumber = 'ai'; jatahAI--; log('AI ok slide', i + 1); }
        catch (e) { log('AI gagal slide', i + 1, e.message); }
      }
    }
    // 3b) sisanya: foto gym asli (Pexels) — atau patung/lukisan museum kalau key Pexels belum ada -> Claude pilih sambil lihat
    await lapor(id, 'proses', 'cari foto background');
    const cand = {};
    const ringkas = [];
    for (let i = 0; i < J.slides.length; i++) {
      const s = J.slides[i]; if (K.latar !== 'foto' || !s.lukisan || s._sumber === 'ai') continue;
      const L = await kandidatFoto(s.lukisan, []);
      if (!L.length) { log('lukisan kosong buat', s.lukisan); continue; }
      cand[i] = L;
      await lembarKandidat(b, L, path.join(dir, 'kandidat', 's' + no2(i) + '.jpg'), `Slide ${i + 1} (${s.tipe}, teks di ${s.posisi || 'tengah'}) — cari: "${s.lukisan}"`);
      ringkas.push(`kandidat/s${no2(i)}.jpg = slide ${i + 1}: ` + L.map((x, k) => `${k + 1}. ${x.judul}${x.oleh ? ' — ' + x.oleh : ''}`).join(' | '));
    }
    fs.writeFileSync(path.join(dir, 'kandidat', 'daftar.txt'), ringkas.join('\n'));
    if (Object.keys(cand).length) {
      await lapor(id, 'proses', 'Claude pilih lukisan');
      await claude(dir, `Lihat semua gambar di kandidat/ (baca kandidat/daftar.txt juga) dan slides.json. Tiap file kandidat/sNN.jpg berisi lukisan bernomor 1-8 buat slide NN. ` +
        `Pilih satu per slide sesuai aturan "Milih background" di PANDUAN_SLIDE.md. Yang paling penting: gambarnya HARUS nyambung sama isi teks slide itu (baca teksnya di slides.json) — idealnya orang lagi workout / adegan yang dibahas. ` +
        `Kalau nggak ada kandidat yang nyambung, atau isinya foto/peta/gambar hitam-putih, JANGAN dipaksa: pakai "cari" dengan kata kunci baru yang pendek (2-3 kata, adegan konkret). Tulis pilih.json: {"<nomor slide>": {"no": <nomor kandidat>, "fokus": "<x% y%>"}} ` +
        `atau {"<nomor slide>": {"cari": "<kata kunci bahasa Inggris baru>"}} kalau semuanya nggak cocok. Lukisan yang sama jangan dipakai di dua slide. Hanya tulis pilih.json.`, 'pilih', ['Read', 'Write', 'Glob']);
      let P = {}; try { P = baca(path.join(dir, 'pilih.json')); } catch (e) { log('pilih.json rusak, pakai kandidat pertama'); }
      const ambil = i => P[i + 1] || P[String(i + 1)] || {};
      // putaran 2: slide yang minta "cari" -> kandidat baru, dipilih lagi sambil dilihat
      const ulang = Object.keys(cand).filter(k => ambil(+k).cari);
      if (ulang.length) {
        await lapor(id, 'proses', 'cari lukisan lagi');
        const R = [];
        for (const k of ulang) { const L2 = await kandidatFoto(ambil(+k).cari, []).catch(() => []); if (!L2.length) continue; cand[k] = L2;
          await lembarKandidat(b, L2, path.join(dir, 'kandidat', 's' + no2(+k) + '_2.jpg'), `Slide ${+k + 1} putaran 2 — cari: "${ambil(+k).cari}"`);
          R.push(`kandidat/s${no2(+k)}_2.jpg = slide ${+k + 1}: ` + L2.map((x, n) => `${n + 1}. ${x.judul}`).join(' | ')); }
        if (R.length) {
          fs.writeFileSync(path.join(dir, 'kandidat', 'daftar2.txt'), R.join('\n'));
          await claude(dir, `Putaran 2: lihat gambar kandidat/*_2.jpg (daftar di kandidat/daftar2.txt). Pilih yang paling nyambung sama teks slide itu. ` +
            `Tulis pilih2.json: {"<nomor slide>": {"no": <nomor kandidat>, "fokus": "<x% y%>"}}. Wajib pilih salah satu. Hanya tulis pilih2.json.`, 'pilih2', ['Read', 'Write', 'Glob']);
          try { const P2 = baca(path.join(dir, 'pilih2.json')); for (const [k, v] of Object.entries(P2)) P[k] = v; } catch { for (const k of ulang) P[+k + 1] = { no: 1 }; }
        }
      }
      const dipakai = new Set();
      for (const [k, L] of Object.entries(cand)) {
        const i = +k, s = J.slides[i], pk = ambil(i);
        let x = L[(+pk.no || 1) - 1];
        if (!x || dipakai.has(x.id)) x = L.find(c => !dipakai.has(c.id)) || x;
        if (pk.fokus) s.fokus = pk.fokus;
        try { await unduhGambar(x.besar, path.join(dir, 'img', 's' + no2(i) + '.jpg'), H); s._img = 'img/s' + no2(i) + '.jpg'; s._lukisan = `${x.judul}${x.oleh ? ' — ' + x.oleh : ''} (${x.asal})`; s._kredit = x.kredit || ''; s._sumber = x.jenis === 'foto' ? 'foto' : 'museum'; dipakai.add(x.id); }
        catch (e) { log('gagal unduh lukisan', x.besar, e.message); }
      }
    }
    // simpan gambar (_img) + screenshot jurnal (_ss) ke slides.json — kalau nggak, hilang waktu slides.json dibaca ulang setelah Claude ngecek
    fs.writeFileSync(fj, JSON.stringify(J, null, 1));

    // 4) render + Claude cek hasilnya
    await lapor(id, 'proses', 'render slide');
    let masalah = await renderSemua(b, dir, J);
    if (masalah.some(m => /ERROR/.test(m))) throw new Error(masalah.join(' | ').slice(0, 300));
    await lapor(id, 'proses', 'Claude cek hasil');
    const sebelum = fs.readFileSync(fj, 'utf8');
    await claude(dir, `Slide sudah dirender ke hasil/01.jpg dst. LIHAT SEMUA gambarnya satu per satu, lalu cek pakai "Checklist hasil" di PANDUAN_SLIDE.md.` +
      (masalah.length ? `\nCatatan otomatis dari render:\n- ${masalah.join('\n- ')}` : '') +
      `\nKalau ada yang perlu dibenerin, ubah slides.json (jangan hapus field yang diawali _ kecuali mau ganti lukisan lewat "ganti_lukisan"). Kalau semua udah bagus, jangan ubah apa-apa. Tulis ringkasan 1-3 kalimat.`, 'cek', ['Read', 'Edit', 'Write', 'Glob']);
    if (fs.readFileSync(fj, 'utf8') !== sebelum) {
      const lama = J; J = baca(fj);
      // field internal (_img, _ss, ...) yang kehapus waktu diedit -> balikin dari versi sebelumnya
      J.slides.forEach((s, i) => { const o = lama.slides[i]; if (o) for (const k of ['_img', '_sumber', '_lukisan', '_kredit']) if (s[k] == null && o[k] != null) s[k] = o[k]; });
      for (const x of J.sumber || []) { const o = (lama.sumber || []).find(y => y.id == x.id && y.url === x.url); if (o && o._ss && !x._ss) x._ss = o._ss; }
      for (let i = 0; i < J.slides.length; i++) { const s = J.slides[i];
        if (s.ganti_ai && adaAI && jatahAI > 0) {   // gambar AI-nya kurang pas -> bikin ulang dengan adegan baru
          try { s._lukisan = await bikinAI(s.ganti_ai, s.posisi, path.join(dir, 'img', 's' + no2(i) + '.jpg'), H) + ': ' + s.ganti_ai; s._img = 'img/s' + no2(i) + '.jpg'; s._sumber = 'ai'; s.ai = s.ganti_ai; jatahAI--; } catch (e) { log('AI ulang gagal', e.message); }
        } else if (s.ganti_lukisan) {
          const L = await kandidatFoto(s.ganti_lukisan, []).catch(() => []);
          if (L[0]) try { await unduhGambar(L[0].besar, path.join(dir, 'img', 's' + no2(i) + '.jpg'), H); s._img = 'img/s' + no2(i) + '.jpg'; s._lukisan = `${L[0].judul} (${L[0].asal})`; s._kredit = L[0].kredit || ''; s._sumber = L[0].jenis === 'foto' ? 'foto' : 'museum'; } catch {}
        }
        delete s.ganti_lukisan; delete s.ganti_ai; }
      if (K.latar === 'lebihfit') await latarLebihfit(b, dir, J);   // bangfit/posisi/tema bisa berubah waktu dicek
      fs.writeFileSync(fj, JSON.stringify(J, null, 1));
      await lapor(id, 'proses', 'render ulang');
      masalah = await renderSemua(b, dir, J);
      if (masalah.some(m => /ERROR/.test(m))) throw new Error(masalah.join(' | ').slice(0, 300));
    }
  } finally { await b.close(); }

  // 5) upload ke output/<tgl judul>/
  await lapor(id, 'proses', 'upload ke output');
  const judul = String(J.judul || (quotes ? 'quotes' : 'carousel')).replace(/[<>:"/\\|?*\x00-\x1f]+/g, '').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 80) || 'carousel';
  let nama = new Date().toISOString().slice(0, 10).replace(/-/g, '') + ' ' + (quotes ? 'Quotes ' : 'Carousel ') + judul;
  // judul sama kayak output lain -> jangan numpuk di folder yang sama, kasih nomor
  try { const ada = new Set(((await (await fetch(H.NAS + '/api/files')).json()).output || []).map(v => v.judul));
    for (let k = 2, dasar = nama; ada.has(nama); k++) nama = dasar + ' ' + k; } catch {}
  // foto CC BY / BY-SA wajib dikredit -> masuk caption yang di-post
  const wajib = [...new Set(J.slides.map(s => s._kredit).filter(Boolean))];
  if (wajib.length) fs.appendFileSync(path.join(dir, 'caption.txt'), '\n\nKredit foto: ' + wajib.join(' · ') + '\n');
  const kredit = J.slides.map((s, i) => s._lukisan ? `Slide ${i + 1}: ${s._lukisan}` : '').filter(Boolean);
  if (kredit.length) fs.appendFileSync(path.join(dir, 'caption.txt'), '\n\n---\n(catatan internal, nggak usah di-post) Lukisan:\n' + kredit.join('\n') + '\n');
  const F = fs.readdirSync(path.join(dir, 'hasil')).filter(f => /\.jpg$/.test(f)).sort().map(f => [path.join(dir, 'hasil', f), f]);
  F.push([path.join(dir, 'caption.txt'), 'caption.txt']);
  for (const [f, n] of F) {
    const r = await fetch(`${H.NAS}/api/upload?ke=output&folder=${encodeURIComponent(nama)}&nama=${encodeURIComponent(n)}`, { method: 'POST', body: fs.readFileSync(f) });
    if (!r.ok) throw new Error('upload gagal ' + n);
  }
  const resep = path.join(H.KIT, 'hasil', nama); fs.mkdirSync(resep, { recursive: true });
  for (const f of ['slides.json', 'caption.txt', 'bahan.md', 'pilih.json', 'sumber_status.txt', 'otak.md']) if (fs.existsSync(path.join(dir, f))) fs.copyFileSync(path.join(dir, f), path.join(resep, f));
  await lapor(id, 'siap', 'selesai', { hasil: nama, pesan: J.judul || nama });
  log('== selesai', id, '->', nama);
}

module.exports = { prosesSlide, renderSemua, latarLebihfit, browser, shotJurnal, kandidat, kandidatFoto, dariPexels, bikinAI, kunci };
