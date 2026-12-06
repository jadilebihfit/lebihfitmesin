const LCFG={
 v1:{th:'cream',l1:'MAKIN KUAT',l2:'OTOT GAK GEDE?',m:'jangan naikin beban dulu!',a:'tiap minggu naik...',pose:BP.curl(1.2,0.3,1.6,1),expr:'think',icon:()=>cardTxt('27.5 KG','naik terus ↑',K.GRN),k:0.85},
 v2:{th:'dark',l1:'BERHENTI GYM',l2:'OTOT JADI LEMAK?',m:'ternyata bukan itu masalahnya',a:'lagi rehat...',pose:{a1L:8,a2L:-6,a1R:8,a2R:-6},expr:'worried',icon:()=>I.fat(),k:0.9},
 v3:{th:'teal',l1:'BADAN GEDE',l2:'BIKIN CEWEK ILFIL?',m:'kalau bentuknya kayak gini...',a:'asal gede doang',pose:BP.flex(5,0),expr:'smug',icon:()=>I.girl+G(70,-70,0.45,1,icX(60)),k:1.35},
 v4:{th:'dark',l1:'OTOT LO',l2:'CUMA ILUSI?',m:'gede pas pump doang...',a:'habis mandi kempes',pose:BP.flex(5,0),expr:'grin',icon:()=>I.mirror,k:0.8},
 v5:{th:'cream2',l1:'GYM 3 JAM',l2:'BIKIN OTOT MENTOK?',m:'si Budi cuma 45 menit...',a:'semua alat dicoba',pose:{a1L:8,a2L:-6,a1R:8,a2R:-6},expr:'tired',icon:()=>I.hourglass(0.3),k:1},
 v6:{th:'yellow',l1:'OTOT LEBIH MAHAL',l2:'DARI BAJU BRANDED',m:'ini alasannya cewek respek',a:'gak bisa dibeli',pose:BP.cross,expr:'smug',icon:()=>I.price('✗ DIJUAL'),k:1.6},
};
function renderThumbL(v){
 const c=LCFG[v];const th={...TH[c.th],seed:3};
 let s=`<defs>${GYMDEFS}${DEFS.replace('<defs>','').replace('</defs>','')}<filter id="bgb" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="8"/></filter>
 <radialGradient id="halo"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111" stop-opacity="0"/><stop offset="1" stop-color="#111" stop-opacity=".95"/></linearGradient></defs>`;
 s+=`<g filter="url(#bgb)">${(window.LATAR&&typeof latarBg!=="undefined"?latarBg:gymBg)(2,{...th,i:0})}</g><rect width="1080" height="1920" fill="#000" opacity=".22"/>`;
 s+=`<circle cx="540" cy="420" r="230" fill="url(#halo)" opacity=".7"/>`;
 s+=hero({x:520,y:900,s:0.96,t:0.6,blink:1,expr:c.expr,flex:1,...c.pose,sweat:c.expr==='tired'?sweatDrops(0.3):''});
 s+=`<rect y="980" width="1080" height="940" fill="url(#fade)"/>`;
 s+=G(760,420,c.k,1,c.icon(),6);
 s+=`<text x="70" y="560" font-family="PP" font-weight="600" font-size="42" fill="#fff" stroke="#000" stroke-opacity=".4" stroke-width="3" paint-order="stroke">${c.a}</text><path d="M200,580 Q240,650 320,650" fill="none" stroke="${K.YL}" stroke-width="7" stroke-linecap="round"/><path d="M295,630 L323,650 L295,672" fill="none" stroke="${K.YL}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
 const L0=x=>x.replace('&amp;','&').length;const fit=(txt,max)=>Math.min(max,Math.floor(840/(L0(txt)*0.47)));
 const s1=fit(c.l1,150),s2=fit(c.l2,175);const yM=1530,y2=yM-74,y1=y2-Math.round(s2*0.80)-10;
 const sh=(txt,y,size,fill)=>`<text x="526" y="${y+9}" text-anchor="middle" font-family="AN" font-size="${size}" fill="#111">${txt}</text><text x="518" y="${y}" text-anchor="middle" font-family="AN" font-size="${size}" fill="${fill}">${txt}</text>`;
 s+=sh(c.l1,y1,s1,'#F6F0E6')+sh(c.l2,y2,s2,K.YL);
 s+=`<g transform="translate(518,${yM}) rotate(-2)"><text text-anchor="middle" font-family="PM" font-size="54" fill="#fff">${c.m}</text></g>`;
 document.getElementById('svg').innerHTML=s;document.getElementById('capwrap').innerHTML='';
}
// sampel: tidur & otot
LCFG.s1={th:'dark',l1:'OTOT GAK TUMBUH?',l2:'CEK TIDUR LO!',m:'tumbuhnya pas istirahat',a:'latihan keras tiap hari...',pose:{a1L:8,a2L:-6,a1R:8,a2R:-6},expr:'tired',icon:()=>icMoon(0.3),k:1.4};
