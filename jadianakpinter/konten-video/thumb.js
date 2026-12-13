// Render thumbnail khusus (thumb.html) -> output/<folder>/<nama>.jpg
//   node thumb.js 01,02 [--cek]   |  node thumb.js semua [--cek]
//   --cek = simpan ke cek/thumb_<id>.jpg saja (pratinjau), output tidak disentuh
// Thumbnail lama (frame video) dicadangkan sekali ke thumb_lama/<nama>.jpg
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('W:/TimACRE_AMARK/DarDerDor Studio/_kit/node_modules/playwright-core');
const DIR = __dirname, OUT = 'W:/TimACRE_AMARK/DarDerDor Studio/output';
const SEMUA = ['01', '02', '03', '04', '05', '06', '07', 'M1', 'M2', 'M3', 'E1', 'E2', 'E3', 'U1', 'U2', 'U3'];
const arg = process.argv[2] || 'semua', cek = process.argv.includes('--cek');
const ids = arg === 'semua' ? SEMUA : arg.split(',');
const T = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);

(async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const folder = fs.readdirSync(OUT).filter(d => d.startsWith('20261212 Anak Pinter '));
  fs.mkdirSync(path.join(DIR, cek ? 'cek' : 'thumb_lama'), { recursive: true });
  for (const id of ids) {
    await p.goto(`http://localhost:${port}/thumb.html?id=${id}`);
    await p.evaluate(() => window.READY);
    let tujuan;
    if (cek) tujuan = path.join(DIR, 'cek', `thumb_${id}.jpg`);
    else {
      const d = folder.find(x => x.split(' ')[3] === id); if (!d) { console.log('folder tidak ada', id); continue; }
      tujuan = path.join(OUT, d, d + '.jpg');
      const lama = path.join(DIR, 'thumb_lama', d + '.jpg');
      if (fs.existsSync(tujuan) && !fs.existsSync(lama)) fs.copyFileSync(tujuan, lama);
    }
    await p.screenshot({ path: tujuan, type: 'jpeg', quality: 93 });
    console.log('ok', id, '->', tujuan);
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
