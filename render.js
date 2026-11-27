const {chromium}=require(process.env.PW||'playwright-core');
const FPS=60, DUR=+(process.env.DUR||60.62), N=Math.ceil(DUR*FPS), W=+(process.env.RW||6);
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-sandbox','--disable-dev-shm-usage']});
await Promise.all([...Array(W)].map(async(_,w)=>{const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,process.env.PAGE||'index.html')).href);await p.evaluate(()=>window.READY);
const fs=require('fs'),OUT=process.env.OUT||'frames';for(let i=w;i<N;i+=W){const fp=`${OUT}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(fp))continue;await p.evaluate(t=>renderFrame(t),i/FPS);await p.screenshot({path:fp,type:'jpeg',quality:94});}
}));await b.close();console.log('done',N);})();
