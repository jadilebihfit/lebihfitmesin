// ===== Mascot character (from thumbnail): spiky hair, red headband, red tank w/ yellow plus, muscular =====
function blinkF(t,off=0){const p=((t+off)%3.7+3.7)%3.7;const b=Math.max(0,1-Math.abs(p-0.12)/0.08);return 1-0.92*b*b*(3-2*b);}

function armShapes(a1,a2,flex,fill,stroke,sw,withFist=true,palm=false,fistFill=null){const ff=fistFill||fill;
  const bx=-80-16*flex, bx2=-70-12*flex; // biceps bulge (local -x side)
  const up=`M-58,-5 C${bx},45 ${bx2},122 -40,182 L40,182 C56,122 64,50 53,-5 C41,-58 -47,-58 -58,-5Z`;
  const fo=`M-43,-4 C-56,40 -46,100 -31,160 L31,160 C44,100 52,40 41,-4Z`;
  const st=stroke?` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"`:'';
  return `<g transform="rotate(${f(a1)})"><path d="${up}" fill="${fill}"${st}/>`+
    `<g transform="translate(0,180) rotate(${f(a2)})"><circle r="41" fill="${fill}"${st}/><path d="${fo}" fill="${fill}"${st}/>`+
    (palm?`<path d="M-42,150 L-46,236 Q-46,266 -20,266 L24,266 Q48,266 46,236 L42,150Z" fill="${fill}"${st}/><ellipse cx="-50" cy="178" rx="20" ry="30" transform="rotate(20 -50 178)" fill="${fill}"${st}/>`:withFist?`<circle cy="186" r="45" fill="${ff}"${st}/>`:'')+`</g></g>`;
}
function dumbbell(scale=1,col='#2D2B2A'){
  const s=scale;
  return `<g transform="scale(${s})"><rect x="-95" y="-11" width="190" height="22" rx="6" fill="#77706A" stroke="${K.OL}" stroke-width="6"/>`+
   [-1,1].map(d=>`<rect x="${d>0?62:-98}" y="-62" width="36" height="124" rx="9" fill="${col}" stroke="${K.OL}" stroke-width="6"/><rect x="${d>0?98:-122}" y="-44" width="24" height="88" rx="7" fill="${col}" stroke="${K.OL}" stroke-width="6"/><rect x="${d>0?70:-90}" y="-50" width="7" height="44" rx="3" fill="#fff" opacity=".25"/>`).join('')+`</g>`;
}
function arm(a1,a2,o){
  const flex=o.flex||0, hold=o.hold;
  const pm=!!o.palm;const af=o.hoodie?'#241D1F':K.SK;let s=armShapes(a1,a2,flex,K.OL,K.OL,15,true,pm)+armShapes(a1,a2,flex,af,null,0,true,pm,K.SK);
  // details
  s+=`<g transform="rotate(${f(a1)})">`+
     (o.hoodie?`<path d="M-40,40 Q-20,90 -30,150" fill="none" stroke="#3A3033" stroke-width="6" stroke-linecap="round"/><path d="M30,20 Q40,80 30,140" fill="none" stroke="#0E0B0C" stroke-width="6" stroke-linecap="round" opacity=".6"/>`:`<path d="M-52,68 Q-14,92 42,60" fill="none" stroke="${K.SKD}" stroke-width="6" stroke-linecap="round"/>`)+(o.hoodie?'':
     `<path d="M-40,120 Q-10,135 20,118" fill="none" stroke="${K.SKD}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`+
     `<ellipse cx="${-44-8*flex}" cy="112" rx="10" ry="30" fill="#fff" opacity=".38"/>`+
     `<ellipse cx="30" cy="20" rx="9" ry="20" fill="#fff" opacity=".3"/>`)+
     `<g transform="translate(0,180) rotate(${f(a2)})">`+
       (o.hoodie?`<rect x="-44" y="118" width="88" height="34" rx="10" fill="#1A1416" stroke="${K.OL}" stroke-width="5"/><path d="M-30,124 L-30,146 M-14,124 L-14,146 M2,124 L2,146 M18,124 L18,146" stroke="#3A3033" stroke-width="3"/>`+(o.watch?`<rect x="-26" y="104" width="52" height="46" rx="10" fill="#111" stroke="${K.OL}" stroke-width="5"/><rect x="-16" y="112" width="32" height="28" rx="5" fill="#2C2C30"/>`:''):`<path d="M-30,40 Q-20,80 -24,120" fill="none" stroke="${K.SKD}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`)+
       (o.hoodie?'':o.watch?`<rect x="-40" y="124" width="80" height="26" rx="8" fill="#2A2A2E" stroke="${K.OL}" stroke-width="5"/><rect x="-22" y="116" width="44" height="40" rx="10" fill="#111" stroke="${K.OL}" stroke-width="5"/><rect x="-13" y="124" width="26" height="22" rx="5" fill="#3FA9F5" opacity=".8"/>`:o.sleeve&&!o.sleeveCol?'':`<rect x="-40" y="128" width="80" height="22" rx="8" fill="${(window.KAOS||{}).gelang||K.RD}" stroke="${K.OL}" stroke-width="5"/>`)+
       (hold?`<g transform="translate(0,186) rotate(${f(o.holdRot||0)})">${dumbbell(hold)}</g><circle cy="186" r="45" fill="${K.SK}" stroke="${K.OL}" stroke-width="7.5"/>`:'')+
       (pm?`<path d="M-20,214 L-20,262 M2,214 L2,262 M24,214 L24,262" stroke="${K.SKD}" stroke-width="5" stroke-linecap="round"/>`:`<path d="M-30,170 Q-14,160 2,172 M-4,166 Q14,156 30,172" fill="none" stroke="${K.OL}" stroke-width="5" stroke-linecap="round"/>`)+
       `<ellipse cx="-16" cy="196" rx="12" ry="8" fill="#fff" opacity=".28"/>`+
     `</g></g>`;
  if(o.sleeve){ s+=`<g transform="rotate(${f(a1)})"><path d="M-66,-10 C-80,30 -76,62 -70,86 L62,86 C68,56 70,24 60,-10 C46,-62 -54,-62 -66,-10Z" fill="${o.sleeveCol||'#1F1F22'}" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-70,74 L62,74" stroke="${o.sleeveLine||'#4A4B50'}" stroke-width="5"/></g>`; }
  if(o.glow){ s+=`<g transform="rotate(${f(a1)})"><circle cx="-30" cy="105" r="${f(70+o.glow*20)}" fill="none" stroke="${K.YL}" stroke-width="8" opacity="${f(0.8*(1-o.glow))}"/></g>`; }
  return s;
}

function paramMouth(m){
  const open=C(m.open||0),wide=C(m.wide||0),round=C(m.round||0);
  const W=90*(1+0.28*wide-0.42*round), H=4+64*open, cy=-100, cr=-6*(1-round);
  if(open<0.06) return `<path d="M${f(-W/2)},${f(cy+cr)} Q0,${f(cy+16)} ${f(W/2)},${f(cy+cr)}" fill="none" stroke="${K.OL}" stroke-width="8" stroke-linecap="round"/>`;
  const top=cy-H*0.32, bot=cy+H*0.78;
  let s=`<path d="M${f(-W/2)},${f(cy+cr)} Q0,${f(top-6)} ${f(W/2)},${f(cy+cr)} Q${f(W*0.42)},${f(bot)} 0,${f(bot)} Q${f(-W*0.42)},${f(bot)} ${f(-W/2)},${f(cy+cr)}Z" fill="#4A1C1C" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/>`;
  if(wide>0.25&&open>0.15) s+=`<path d="M${f(-W/2+8)},${f(cy+cr+1)} Q0,${f(top-2)} ${f(W/2-8)},${f(cy+cr+1)} L${f(W/2-12)},${f(cy+cr+9)} Q0,${f(top+10)} ${f(-W/2+12)},${f(cy+cr+9)}Z" fill="#fff"/>`;
  if(open>0.45) s+=`<ellipse cx="0" cy="${f(bot-H*0.2)}" rx="${f(W*0.26)}" ry="${f(H*0.16)}" fill="#E06A78"/>`;
  return s;
}
function head(o){
  const ex=o.expr||'smile', bl=o.blink??1, lx=(o.look||[0,0])[0], ly=(o.look||[0,0])[1];
  let s='';
  // ears
  s+=[-1,1].map(d=>`<ellipse cx="${d*138}" cy="-168" rx="30" ry="40" fill="${K.SK}" stroke="${K.OL}" stroke-width="7"/><path d="M${d*130},-182 Q${d*148},-168 ${d*132},-150" fill="none" stroke="${K.SKD}" stroke-width="5" stroke-linecap="round"/>`).join('');
  // face
  s+=`<path d="M-126,-300 C-136,-222 -142,-142 -121,-96 C-96,-52 -52,-40 0,-40 C52,-40 96,-52 121,-96 C142,-142 136,-222 126,-300Z" fill="${K.SK}" stroke="${K.OL}" stroke-width="7.5"/>`;
  s+=`<path d="M-100,-80 C-60,-48 60,-48 100,-80" fill="none" stroke="${K.SKD}" stroke-width="5" opacity=".5"/>`;
  if(o.hair==='messy'){
    const HB='#4A2C1E',HL='#7A4A32';
    s+=`<path d="M-150,-170 C-168,-250 -150,-330 -100,-370 C-80,-420 -10,-450 40,-430 C90,-440 150,-400 160,-330 C178,-290 170,-220 152,-176 L136,-230 C130,-262 118,-280 104,-290 C80,-258 30,-250 -10,-268 C-40,-250 -90,-250 -120,-268 C-130,-240 -138,-210 -150,-170Z" fill="${HB}" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/>`;
    s+=`<path d="M-120,-268 L-150,-318 L-112,-306 L-130,-372 L-80,-330 L-70,-410 L-30,-344 L0,-430 L26,-346 L70,-418 L80,-340 L130,-380 L120,-310 L166,-320 L104,-290Z" fill="${HB}" stroke="${K.OL}" stroke-width="6" stroke-linejoin="round"/>`;
    s+=`<path d="M-60,-268 Q-30,-310 -40,-360 M10,-262 Q30,-320 10,-390 M70,-276 Q96,-320 84,-370 M-110,-280 Q-120,-320 -100,-350" fill="none" stroke="${HL}" stroke-width="7" stroke-linecap="round"/>`;
    s+=`<path d="M-30,-268 Q-8,-240 10,-250 Q24,-232 44,-262" fill="${HB}" stroke="${K.OL}" stroke-width="5" stroke-linejoin="round"/>`;
  } else if(o.cap){
    // short hair at temples, cap dome + front brim, open-ear headphones
    s+=[-1,1].map(d=>`<path d="M${d*126},-290 Q${d*138},-250 ${d*130},-205 L${d*112},-215 Q${d*116},-250 ${d*108},-282Z" fill="${K.HR}" stroke="${K.OL}" stroke-width="5"/>`).join('');
    s+=`<path d="M-140,-268 C-150,-380 -70,-430 0,-430 C70,-430 150,-380 140,-268Z" fill="#1A1A1C" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`;
    s+=`<path d="M-100,-300 Q-60,-410 0,-420 M0,-420 L0,-276" fill="none" stroke="#3A3A3E" stroke-width="5" stroke-linecap="round"/>`;
    s+=`<circle cx="0" cy="-424" r="9" fill="#2A2A2E" stroke="${K.OL}" stroke-width="4"/>`;
    s+=`<path d="M-162,-262 Q0,-300 162,-262 Q170,-240 150,-232 Q0,-262 -150,-232 Q-170,-240 -162,-262Z" fill="#232326" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/>`;
    s+=[-1,1].map(d=>`<path d="M${d*150},-205 Q${d*170},-230 ${d*156},-150" fill="none" stroke="#2A2A2E" stroke-width="9" stroke-linecap="round"/><ellipse cx="${d*146}" cy="-188" rx="12" ry="16" fill="#2A2A2E" stroke="${K.OL}" stroke-width="4"/>`).join('');
  } else {
  // hair
  s+=`<path d="M-150,-286 L-158,-362 L-124,-346 L-132,-436 L-82,-378 L-64,-476 L-22,-388 L14,-488 L40,-390 L92,-464 L98,-372 L156,-424 L144,-342 L186,-334 L150,-286Z" fill="${K.HR}" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`;
  s+=`<path d="M-96,-318 Q-84,-366 -110,-404 M-30,-322 Q-22,-380 -50,-440 M24,-326 Q40,-388 20,-452 M76,-322 Q94,-366 82,-430 M120,-322 Q148,-344 162,-394" fill="none" stroke="${K.HS}" stroke-width="7" stroke-linecap="round"/>`;
  // headband
  s+=`<path d="M-143,-306 Q0,-322 143,-306 L146,-264 Q0,-280 -146,-264Z" fill="${K.RD}" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/>`;
  s+=`<path d="M-120,-294 Q0,-306 120,-294" fill="none" stroke="#F3735E" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  }
  // brows
  const B={smile:[0,-6],grin:[-4,-8],strain:[16,-6],worried:[-14,8],smug:[6,-2],think:[-6,-12],happy:[-2,-8],serious:[16,-4],tired:[-12,6],closed:[0,-6]}[ex]||[0,0];
  s+=[-1,1].map(d=>{const cx=d*58,cy=-240-(o.browUp||0); const xi=cx-d*38,xo=cx+d*38; return `<path d="M${xo},${cy+B[1]} Q${cx},${cy-16} ${xi},${cy+B[0]}" fill="none" stroke="${K.OL}" stroke-width="14" stroke-linecap="round"/>`}).join('');
  // eyes
  if(ex==='happy'){
    s+=[-1,1].map(d=>`<path d="M${d*58-26},-178 Q${d*58},-210 ${d*58+26},-178" fill="none" stroke="${K.OL}" stroke-width="9" stroke-linecap="round"/>`).join('');
  } else {
    s+=[-1,1].map(d=>{const cx=d*58;return `<g transform="translate(${cx},-186) scale(1,${f(bl)})"><circle r="33" fill="#fff" stroke="${K.OL}" stroke-width="7"/><circle cx="${f(lx*10)}" cy="${f(ly*8)}" r="16" fill="${K.OL}"/><circle cx="${f(lx*10-6)}" cy="${f(ly*8-6)}" r="5.5" fill="#fff"/></g>`+
      (ex==='smug'?`<path d="M${cx-36},-190 Q${cx},-228 ${cx+36},-190 L${cx+36},-226 L${cx-36},-226Z" fill="${K.SK}"/><path d="M${cx-36},-190 L${cx+36},-190" stroke="${K.OL}" stroke-width="7" stroke-linecap="round"/>`:'')}).join('');
  }
  // nose
  s+=`<path d="M-8,-150 Q2,-136 14,-148" fill="none" stroke="${K.SKD}" stroke-width="6" stroke-linecap="round"/>`;
  // cheeks
  s+=[-1,1].map(d=>`<ellipse cx="${d*90}" cy="-128" rx="27" ry="15" fill="${K.CH}" opacity=".75"/>`).join('');
  // mouth
  const m={
    smile:`<path d="M-62,-118 Q0,-98 62,-118 Q56,-52 0,-50 Q-56,-52 -62,-118Z" fill="#4A1C1C" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-55,-114 Q0,-97 55,-114 L50,-100 Q0,-86 -50,-100Z" fill="#fff"/><path d="M-28,-60 Q0,-84 28,-60 Q0,-50 -28,-60Z" fill="#E06A78"/>`,
    happy:`<path d="M-62,-118 Q0,-98 62,-118 Q56,-52 0,-50 Q-56,-52 -62,-118Z" fill="#4A1C1C" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-55,-114 Q0,-97 55,-114 L50,-100 Q0,-86 -50,-100Z" fill="#fff"/><path d="M-28,-60 Q0,-84 28,-60 Q0,-50 -28,-60Z" fill="#E06A78"/>`,
    grin:`<path d="M-74,-122 Q0,-100 74,-122 Q64,-44 0,-42 Q-64,-44 -74,-122Z" fill="#4A1C1C" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-66,-117 Q0,-98 66,-117 L60,-98 Q0,-82 -60,-98Z" fill="#fff"/><path d="M-32,-54 Q0,-80 32,-54 Q0,-42 -32,-54Z" fill="#E06A78"/>`,
    strain:`<rect x="-56" y="-124" width="112" height="44" rx="16" fill="#fff" stroke="${K.OL}" stroke-width="7"/><path d="M-56,-102 L56,-102 M-28,-124 L-28,-80 M0,-124 L0,-80 M28,-124 L28,-80" stroke="${K.OL}" stroke-width="4"/>`,
    worried:`<ellipse cx="0" cy="-92" rx="20" ry="24" fill="#4A1C1C" stroke="${K.OL}" stroke-width="7"/>`,
    smug:`<path d="M-46,-108 Q8,-80 58,-124" fill="none" stroke="${K.OL}" stroke-width="8" stroke-linecap="round"/>`,
    closed:`<path d="M-46,-104 Q0,-74 46,-104" fill="none" stroke="${K.OL}" stroke-width="8" stroke-linecap="round"/>`,
    serious:`<path d="M-34,-96 L34,-96" fill="none" stroke="${K.OL}" stroke-width="9" stroke-linecap="round"/>`,
    tired:`<path d="M-30,-86 Q0,-104 30,-86" fill="none" stroke="${K.OL}" stroke-width="8" stroke-linecap="round"/>`,
    think:`<path d="M-26,-98 Q0,-106 28,-110" fill="none" stroke="${K.OL}" stroke-width="8" stroke-linecap="round"/>`
  }[ex];
  s+=o.mouth?paramMouth(o.mouth):m;
  if(o.sweat){ s+=o.sweat; }
  return s;
}

// o: {x,y,s, a1L,a2L,a1R,a2R, tilt, expr, look, t, holdL, holdR, flex, puff, pulses, headTilt}
function hero(o){
  const t=o.t||0, s=o.s||0.55;
  const br=1+0.012*Math.sin(TAU*t/2.8);
  const tilt=o.tilt||0, puff=o.puff||0;
  let legs='';
  legs+=[-1,1].map(d=>`<g transform="rotate(${f(-d*(o.legSpread||0))} ${d*60} 520)"><path d="M${d*112},540 C${d*124},620 ${d*110},700 ${d*86},772 L${d*24},772 C${d*18},700 ${d*14},620 ${d*10},545Z" fill="${K.SK}" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/><path d="M${d*92},600 Q${d*112},650 ${d*90},700" fill="none" stroke="${K.SKD}" stroke-width="5" stroke-linecap="round"/>`+(o.outfit==='hoodie'?`<path d="M${d*120},530 C${d*132},620 ${d*122},700 ${d*104},770 L${d*14},770 C${d*10},700 ${d*6},620 ${d*4},535Z" fill="#2A2A30" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M${d*70},600 Q${d*80},680 ${d*66},750" fill="none" stroke="#3C3C44" stroke-width="5" stroke-linecap="round"/>`:'')+(o.outfit==='run'?`<path d="M${d*96},690 L${d*86},772 L${d*24},772 L${d*20},690Z" fill="#F4F4F2" stroke="${K.OL}" stroke-width="6" stroke-linejoin="round"/>`:'')+
    `<path d="M${d*124},766 L${d*16},766 Q${d*8},790 ${d*14},812 L${d*150},812 Q${d*156},784 ${d*124},766Z" fill="${K.WHITE}" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M${d*30},790 L${d*140},790" stroke="${o.outfit==='run'?'#9A9A9E':K.RD}" stroke-width="7"/>`+(o.legPain>0?`<ellipse cx="${d*62}" cy="650" rx="52" ry="100" fill="#FF3B2F" opacity="${f(o.legPain*(0.45+0.25*Math.sin((o.t||0)*9)))}"/><path d="M${d*150},600 l${d*22},18 l${-d*16},14 l${d*24},18 M${d*150},700 l${d*22},18 l${-d*16},14 l${d*24},18" fill="none" stroke="#FF3B2F" stroke-width="7" stroke-linecap="round" opacity="${f(o.legPain)}"/>`:'')+`</g>`).join('');
  legs+=`<path d="M-122,412 L122,412 C130,470 134,520 132,578 L16,578 L0,520 L-16,578 L-132,578 C-134,520 -130,470 -122,412Z" fill="${o.outfit==='run'?'#18181A':o.outfit==='hoodie'?'#2A2A30':'#26413F'}" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/><path d="M-124,440 L124,440" stroke="${K.OL}" stroke-width="5"/><path d="M110,470 L122,560" stroke="${o.outfit==='run'?'#8A8A90':K.YL}" stroke-width="7"/><path d="M-110,470 L-122,560" stroke="${o.outfit==='run'?'#8A8A90':K.YL}" stroke-width="7"/>`;
  let body='';
  body+=`<path d="M-46,-82 L-50,14 L50,14 L46,-82Z" fill="${K.SK}" stroke="${K.OL}" stroke-width="7"/><path d="M-30,-30 L-14,8 M30,-30 L14,8" stroke="${K.SKD}" stroke-width="5" stroke-linecap="round"/>`;
  body+=`<path d="M-48,-16 C-92,-6 -128,8 -150,40 C-168,112 -152,192 -130,252 L130,252 C152,192 168,112 150,40 C128,8 92,-6 48,-16Z" fill="${K.SK}" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`;
  body+=`<path d="M-150,40 Q-118,26 -98,40 M150,40 Q118,26 98,40" fill="none" stroke="${K.SKD}" stroke-width="5"/>`;
  const pw=1+puff*0.07;
  if(o.outfit==='hoodie'){
    body+=`<path d="M-158,40 C-172,120 -160,200 -146,260 L-140,470 L140,470 L146,260 C160,200 172,120 158,40 C130,6 92,-10 48,-20 L-48,-20 C-92,-10 -130,6 -158,40Z" fill="#241D1F" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`+
      `<path d="M-140,430 L140,430" stroke="#1A1416" stroke-width="30"/><path d="M-140,446 L140,446" stroke="${K.OL}" stroke-width="4" opacity=".5"/>`+
      `<path d="M-90,300 Q0,330 90,300 L80,380 Q0,400 -80,380Z" fill="#1E1719" stroke="#0E0B0C" stroke-width="5"/>`+
      `<path d="M-120,-4 C-150,-60 -90,-104 0,-104 C90,-104 150,-60 120,-4 C90,40 40,52 0,52 C-40,52 -90,40 -120,-4Z" fill="#2C2427" stroke="${K.OL}" stroke-width="7"/>`+
      `<path d="M-46,-20 L0,30 L46,-20Z" fill="#F4F1EA" stroke="${K.OL}" stroke-width="5" stroke-linejoin="round"/>`+
      [-1,1].map(d=>`<circle cx="${d*36}" cy="30" r="9" fill="#9A9A9E" stroke="${K.OL}" stroke-width="4"/><path d="M${d*36},38 L${d*40},${d<0?200:190}" stroke="#111" stroke-width="8" stroke-linecap="round"/>`).join('')+
      `<path d="M-110,120 Q-80,160 -100,220 M110,120 Q80,160 100,220" fill="none" stroke="#3A3033" stroke-width="6" stroke-linecap="round"/>`;
  } else if(o.outfit==='run'){
    body+=`<path d="M-150,40 C-162,112 -150,192 -130,252 L-124,434 L124,434 L130,252 C150,192 162,112 150,40 C128,8 92,-8 48,-18 Q0,26 -48,-18 C-92,-8 -128,8 -150,40Z" fill="#1F1F22" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`+
      `<path d="M-48,-16 Q0,30 48,-16" fill="none" stroke="#4A4B50" stroke-width="7"/>`+
      `<path d="M-40,250 L90,120 M-10,300 L120,170 M30,330 L120,240" stroke="#55575C" stroke-width="12" stroke-linecap="round" opacity=".8"/>`+
      `<path d="M-100,180 Q-50,206 -6,186 M100,180 Q50,206 6,186" fill="none" stroke="#38393D" stroke-width="5" stroke-linecap="round"/>`;
  } else if(window.KAOS&&window.KAOS.lengan){
    body+=`<g transform="scale(${f(pw)},1)"><path d="M-150,40 C-162,112 -150,192 -130,252 L-124,434 L124,434 L130,252 C150,192 162,112 150,40 C128,8 92,-8 48,-18 Q0,26 -48,-18 C-92,-8 -128,8 -150,40Z" fill="url(#tank)" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`+
      `<path d="M-48,-16 Q0,30 48,-16" fill="none" stroke="${window.KAOS.c}" stroke-width="9"/>`+
      `<path d="M-108,178 Q-56,210 -8,182 M108,178 Q56,210 8,182" fill="none" stroke="${window.KAOS.c}" stroke-width="6" stroke-linecap="round" opacity=".7"/>`+kaosMotif()+`</g>`;
  } else {
  body+=`<g transform="scale(${f(pw)},1)"><path d="M-100,24 L-62,16 Q0,124 62,16 L100,24 C104,96 128,150 133,210 C127,300 121,360 123,432 L-123,432 C-121,360 -127,300 -133,210 C-128,150 -104,96 -100,24Z" fill="url(#tank)" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`+
    `<path d="M-108,178 Q-56,210 -8,182 M108,178 Q56,210 8,182" fill="none" stroke="${(window.KAOS||{}).c||K.RDD}" stroke-width="6" stroke-linecap="round"/>`+
    `<path d="M-84,60 Q-90,120 -112,160" fill="none" stroke="${(window.KAOS||{}).hi||'#F77A62'}" stroke-width="7" stroke-linecap="round" opacity=".7"/>`+
    (window.KAOS?kaosMotif():`<path d="M-14,262 h28 v26 h26 v28 h-26 v26 h-28 v-26 h-26 v-28 h26Z" fill="${K.YL}" stroke="${K.OL}" stroke-width="6" stroke-linejoin="round"/>`)+`</g>`;
  }
  const KL=!o.outfit&&window.KAOS&&window.KAOS.lengan;
  const armO=(side)=>({hoodie:o.outfit==='hoodie',sleeve:o.outfit==='run'||KL,sleeveCol:KL?window.KAOS.a:null,sleeveLine:KL?window.KAOS.c:null,watch:(o.outfit==='run'||o.outfit==='hoodie')&&side<0,palm:side<0?o.palmL:o.palmR,flex:o.flex||0,hold:side<0?o.holdL:o.holdR,holdRot:side<0?o.holdRotL:o.holdRotR,glow:o.armGlow});
  const aL=arm(o.a1L??8,o.a2L??-6,armO(-1)), aR=arm(o.a1R??8,o.a2R??-6,armO(1));
  const armL=`<g transform="translate(-138,48)">${aL}</g>`, armR=`<g transform="translate(138,48) scale(-1,1)">${aR}</g>`;
  const back=o.armsBack?armL+armR:'', front=o.armsBack?'':armL+armR;
  const hd=`<g transform="rotate(${f(o.headTilt||0)},0,-60)">${head({mouth:o.mouth,hair:o.hair,cap:o.cap,expr:o.expr,blink:o.blink??blinkF(t,o.x*0.01),look:o.look,sweat:o.sweat,browUp:o.browUp})}</g>`;
  let pul='';
  (o.pulses||[]).forEach(p=>{ if(p.a<=0)return; const ph=(t*1.6)%1; pul+=`<circle cx="${p.x}" cy="${p.y}" r="${f(30+ph*70)}" fill="none" stroke="#FF3B2F" stroke-width="9" opacity="${f(p.a*(1-ph))}"/><circle cx="${p.x}" cy="${p.y}" r="26" fill="#FF3B2F" opacity="${f(p.a*0.85)}" stroke="#fff" stroke-width="5"/><path d="M${p.x},${p.y-12} L${p.x},${p.y+3} M${p.x},${p.y+11} L${p.x},${p.y+12}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="${f(p.a)}"/>`; });
  const upper=`<g transform="translate(0,430) rotate(${f(tilt)}) scale(1,${f(br)}) translate(0,-430)">${back}${body}${o.overlayBody||''}${hd}${front}${o.overlay||''}${pul}</g>`;
  const sh=`<ellipse cx="0" cy="815" rx="250" ry="34" fill="${K.OL}" opacity=".16"/>`;
  return `<g transform="translate(${f(o.x)},${f(o.y)}) scale(${f(s)})">${sh}${legs}${upper}</g>`;
}

// ===== Muscle mascot (like reference) =====
function muscle(o={}){
  const ex=o.eyes||'dot', mo=o.mouth||'smile', sx=o.sx||1, t=o.t||0;
  const lens=`M-150,0 C-110,-96 110,-96 150,0 C110,96 -110,96 -150,0Z`;
  let s=`<g transform="scale(${f(sx)},${f(1/Math.sqrt(sx))})">`;
  s+=[-1,1].map(d=>`<rect x="${d>0?132:-190}" y="-17" width="58" height="34" rx="14" fill="${K.WHITE}" stroke="${K.OL}" stroke-width="7"/>`).join('');
  s+=`<path d="${lens}" fill="${K.SAL}" stroke="${K.OL}" stroke-width="7.5"/>`;
  s+=`<g clip-path="url(#lensclip)">`+[-48,-26,-4,18,40].map(y=>`<path d="M-140,${y} Q0,${y*1.35} 140,${y}" fill="none" stroke="${K.SALD}" stroke-width="5" opacity=".85"/>`).join('')+`<ellipse cx="-60" cy="-38" rx="40" ry="12" fill="#fff" opacity=".3"/></g>`;
  s+=`</g>`;
  // face (not stretched)
  const bl=blinkF(t,1.3);
  if(ex==='dot') s+=[-1,1].map(d=>`<ellipse cx="${d*40}" cy="-10" rx="10" ry="${f(11*bl)}" fill="${K.OL}"/>`).join('');
  if(ex==='happy') s+=[-1,1].map(d=>`<path d="M${d*40-14},-6 Q${d*40},-24 ${d*40+14},-6" fill="none" stroke="${K.OL}" stroke-width="7" stroke-linecap="round"/>`).join('');
  if(ex==='angry') s+=[-1,1].map(d=>`<ellipse cx="${d*40}" cy="-6" rx="10" ry="${f(10*bl)}" fill="${K.OL}"/><path d="M${d*58},-34 L${d*22},-24" stroke="${K.OL}" stroke-width="7" stroke-linecap="round"/>`).join('');
  if(ex==='sad') s+=[-1,1].map(d=>`<ellipse cx="${d*40}" cy="-6" rx="9" ry="${f(10*bl)}" fill="${K.OL}"/><path d="M${d*58},-24 L${d*24},-34" stroke="${K.OL}" stroke-width="6" stroke-linecap="round"/>`).join('');
  s+=[-1,1].map(d=>`<ellipse cx="${d*66}" cy="14" rx="15" ry="8" fill="${K.CH}" opacity=".8"/>`).join('');
  if(mo==='smile') s+=`<path d="M-18,16 Q0,32 18,16" fill="none" stroke="${K.OL}" stroke-width="6" stroke-linecap="round"/>`;
  if(mo==='sad') s+=`<path d="M-18,28 Q0,12 18,28" fill="none" stroke="${K.OL}" stroke-width="6" stroke-linecap="round"/>`;
  if(mo==='flat') s+=`<path d="M-14,22 L14,22" stroke="${K.OL}" stroke-width="6" stroke-linecap="round"/>`;
  if(mo==='open') s+=`<path d="M-20,14 Q0,16 20,14 Q16,40 0,40 Q-16,40 -20,14Z" fill="#4A1C1C" stroke="${K.OL}" stroke-width="5"/>`;
  return s;
}

// ===== Props =====
function plate(h,w,col,label){
  return `<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${w*0.28}" fill="${col}" stroke="${K.OL}" stroke-width="6"/><rect x="${-w/2+6}" y="${-h/2+10}" width="${w*0.22}" height="${h-20}" rx="4" fill="#fff" opacity=".22"/>`+
   (label?`<text transform="rotate(-90)" x="0" y="${w*0.18}" text-anchor="middle" font-family="AN" font-size="${w*0.55}" fill="#fff">${label}</text>`:'');
}
function balloon(txt='EGO',r=110,t=0){
  const sw=Math.sin(t*2.2)*6;
  return `<path d="M0,${r*1.05} C${-20+sw},${r*1.5} ${30+sw},${r*1.8} ${sw},${r*2.4}" fill="none" stroke="${K.OL}" stroke-width="5"/>`+
   `<path d="M-14,${r*1.08} L14,${r*1.08} L0,${r*0.96}Z" fill="${K.RDD}" stroke="${K.OL}" stroke-width="5"/>`+
   `<ellipse rx="${r*0.92}" ry="${r*1.04}" fill="${K.RD}" stroke="${K.OL}" stroke-width="7"/>`+
   `<ellipse cx="${-r*0.38}" cy="${-r*0.45}" rx="${r*0.16}" ry="${r*0.28}" transform="rotate(30 ${-r*0.38} ${-r*0.45})" fill="#fff" opacity=".45"/>`+
   `<text y="${r*0.22}" text-anchor="middle" font-family="LG" font-size="${r*0.62}" fill="#fff" stroke="${K.OL}" stroke-width="${r*0.06}" paint-order="stroke">${txt}</text>`;
}
function sparkle(r,col=K.YL){return `<path d="M0,${-r} Q${r*0.18},${-r*0.18} ${r},0 Q${r*0.18},${r*0.18} 0,${r} Q${-r*0.18},${r*0.18} ${-r},0 Q${-r*0.18},${-r*0.18} 0,${-r}Z" fill="${col}" stroke="${K.OL}" stroke-width="4"/>`;}
function sweatDrops(t,period=1.1){
  let s='';[[-150,-260,0],[150,-230,0.5]].forEach(([x,y,ph])=>{const p=((t/period+ph)%1);s+=`<path transform="translate(${x+(x<0?-1:1)*p*30},${y+p*90}) scale(${f(1-p*0.4)})" d="M0,-22 C10,-6 16,4 16,12 A16,16 0 0 1 -16,12 C-16,4 -10,-6 0,-22Z" fill="#8FD3F4" stroke="${K.OL}" stroke-width="5" opacity="${f(1-p)}"/>`});return s;
}

// motif dada kaos Bangfit (window.KAOS.motif): plus | petir | bintang | garis | angka | hati | lingkar
function kaosMotif(){const k=window.KAOS||{},L=k.logo||K.YL,O=K.OL;
  switch(k.motif){
  case 'petir':return `<path d="M12,228 L-30,300 L-2,300 L-16,356 L34,276 L6,276 L22,228Z" fill="${L}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>`;
  case 'bintang':return `<path d="M0,236 L17,276 L60,279 L27,306 L38,348 L0,325 L-38,348 L-27,306 L-60,279 L-17,276Z" fill="${L}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>`;
  case 'garis':return `<path d="M-128,250 L128,250 L130,282 L-130,282Z M-126,300 L126,300 L126,320 L-126,320Z" fill="${L}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
  case 'angka':return `<text x="0" y="330" text-anchor="middle" font-family="LG" font-size="104" fill="${L}" stroke="${O}" stroke-width="6" paint-order="stroke">${k.angka||'90'}</text>`;
  case 'hati':return `<path d="M0,348 C-56,308 -62,262 -32,252 C-14,246 -4,258 0,268 C4,258 14,246 32,252 C62,262 56,308 0,348Z" fill="${L}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>`;
  case 'lingkar':return `<circle cy="296" r="50" fill="${L}" stroke="${O}" stroke-width="6"/><text y="316" text-anchor="middle" font-family="LG" font-size="52" fill="${O}">LF</text>`;
  default:return `<path d="M-14,262 h28 v26 h26 v28 h-26 v26 h-28 v-26 h-26 v-28 h26Z" fill="${L}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>`;}
}
