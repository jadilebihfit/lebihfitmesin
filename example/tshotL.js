const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const N={v1:'kuat_duluan_besar_belakangan',v2:'otot_jadi_lemak',v3:'v_taper',v4:'pump_kempes',v5:'junk_volume',v6:'otot_naikin_value'};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/thumbL.html');await p.evaluate(()=>window.READY);
for(const v of Object.keys(N)){await p.evaluate(v=>renderThumbL(v),v);await p.screenshot({path:`${process.env.TOUT||'.'}/thumbnail_lebihfit_${N[v]}.png`});}
await b.close();})();
