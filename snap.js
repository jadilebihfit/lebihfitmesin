// usage: PAGE=x.html node snap.js t1 t2 ... -> snap_<t>.jpg
const {chromium}=require('playwright-core'),path=require('path'),url=require('url');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log('LOG',m.text()));
await p.goto(url.pathToFileURL(path.resolve(__dirname,process.env.PAGE)).href);await p.evaluate(()=>window.READY);
for(const t of process.argv.slice(2)){await p.evaluate(t=>renderFrame(t),+t);await p.screenshot({path:`${process.env.SOUT||'.'}/snap_${t}.jpg`,type:'jpeg',quality:80});}
await b.close();})();
