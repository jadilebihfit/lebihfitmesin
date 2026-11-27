// ===== Decorated backgrounds (never plain) =====
function halftone(cx,cy,R,col,op,step=17,rot=0){
  let s=`<g transform="rotate(${f(rot)},${cx},${cy})" opacity="${op}" fill="${col}">`;
  for(let y=-R;y<=R;y+=step)for(let x=-R;x<=R;x+=step){const d=Math.hypot(x,y)/R;if(d>1)continue;const r=(1-d)*step*0.46+0.6;s+=`<circle cx="${(cx+x).toFixed(0)}" cy="${(cy+y).toFixed(0)}" r="${r.toFixed(1)}"/>`;}
  return s+'</g>';
}
function stripesCircle(cx,cy,R,col,op,id){ // striped halftone circle like reference
  let s=`<g opacity="${op}"><clipPath id="sc${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><g clip-path="url(#sc${id})">`;
  for(let y=-R;y<=R;y+=13){const w=3+5*(1-(y+R)/(2*R));s+=`<rect x="${cx-R}" y="${cy+y}" width="${2*R}" height="${w.toFixed(1)}" fill="${col}"/>`;}
  return s+'</g></g>';
}
const SHAPES=['plus','ring','dot','tri','squig','star','plus','ring','dot','squig','tri','star','plus','dot'];
function floaters(t,seed,col,op,area=[0,0,1080,1920]){
  const r=rng(seed);let s=`<g opacity="${op}">`;
  for(let i=0;i<14;i++){
    const bx=area[0]+r()*area[2], by=area[1]+r()*area[3], ph=r()*TAU, sz=16+r()*22, sp=0.25+r()*0.35;
    const x=bx+Math.sin(t*sp+ph)*26, y=by+Math.cos(t*sp*0.8+ph)*30, rot=(t*(14+r()*20)+ph*60)%360;
    const ty=SHAPES[i];let d='';
    if(ty==='plus')d=`<path d="M${-sz},0 L${sz},0 M0,${-sz} L0,${sz}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
    if(ty==='ring')d=`<circle r="${sz*0.8}" fill="none" stroke="${col}" stroke-width="6"/>`;
    if(ty==='dot')d=`<circle r="${sz*0.45}" fill="${col}"/>`;
    if(ty==='tri')d=`<path d="M0,${-sz} L${sz*0.9},${sz*0.6} L${-sz*0.9},${sz*0.6}Z" fill="none" stroke="${col}" stroke-width="6" stroke-linejoin="round"/>`;
    if(ty==='squig')d=`<path d="M${-sz*1.4},0 q${sz*0.35},${-sz*0.6} ${sz*0.7},0 t${sz*0.7},0 t${sz*0.7},0 t${sz*0.7},0" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`;
    if(ty==='star')d=sparkle(sz*0.8,col).replace(/stroke="[^"]*" stroke-width="4"/,'');
    s+=`<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">${d}</g>`;
  }
  return s+'</g>';
}
function marquee(t,y,text,col,op,speed=60,size=34){
  const unit=text.length*size*0.6; const off=-((t*speed)%unit);
  let s=`<g opacity="${op}"><text font-family="JB" font-weight="800" font-size="${size}" fill="${col}" y="${y}">`;
  for(let i=0;i<4;i++) s+=`<tspan x="${f(off+i*unit)}">${text}</tspan>`;
  return s+'</text></g>';
}
// theme: {base, ink, accent, glow, seed, light}
function background(t,th){
  const r=rng(th.seed*7+3);
  let s=`<rect width="1080" height="1920" fill="${th.base}"/>`;
  s+=`<rect width="1080" height="1920" fill="url(#${th.light?'dotsD':'dotsL'})"/>`;
  // spotlight glow behind subject
  s+=`<ellipse cx="540" cy="860" rx="${f(640+Math.sin(t*0.8)*20)}" ry="${f(700+Math.sin(t*0.8)*20)}" fill="url(#${th.light?'glowL':'glowD'})"/>`;
  // big rotating dashed rings
  const rr=(t*6)%360;
  s+=`<g opacity="${th.light?0.16:0.2}" fill="none" stroke="${th.ink}" stroke-width="3"><circle cx="${th.c1[0]}" cy="${th.c1[1]}" r="230" stroke-dasharray="6 14" transform="rotate(${f(rr)},${th.c1[0]},${th.c1[1]})"/><circle cx="${th.c1[0]}" cy="${th.c1[1]}" r="300"/><circle cx="${th.c2[0]}" cy="${th.c2[1]}" r="170" stroke-dasharray="40 18" transform="rotate(${f(-rr)},${th.c2[0]},${th.c2[1]})"/></g>`;
  // halftone & striped circle corners
  s+=halftone(th.c2[0],th.c2[1],150,th.accent,th.light?0.35:0.4,17,t*4);
  s+=stripesCircle(th.c1[0]+40,th.c1[1]-30,120,th.accent,th.light?0.3:0.35,th.seed);
  // corner brackets
  s+=`<g fill="none" stroke="${th.ink}" stroke-width="4" opacity="${th.light?0.22:0.25}" stroke-linecap="round">`+
     [[60,300],[1020,300],[60,1520],[1020,1520]].map(([x,y],i)=>{const dx=i%2?-1:1,dy=i<2?1:-1;return `<path d="M${x},${y+dy*46} L${x},${y} L${x+dx*46},${y}"/>`}).join('')+`</g>`;
  s+=floaters(t,th.seed,th.ink,th.light?0.16:0.2,[40,260,1000,1380]);
  // ground band + marquee
  s+=`<rect y="1290" width="1080" height="630" fill="url(#ground)" opacity="${th.light?0.5:0.65}"/>`;
  s+=`<path d="M0,1292 L1080,1292" stroke="${th.ink}" stroke-width="3" opacity=".15" stroke-dasharray="10 12"/>`;
  s+=marquee(t,1660,'LEBIHFIT ✦ TRAIN SMART ✦ OTOT > EGO ✦ ',th.ink,0.09,45,46);
  s+=marquee(-t,1760,'KONTROL ✦ TEMPO ✦ TEKNIK ✦ TENSION ✦ ',th.ink,0.07,35,46);
  s+=halftone(140,1820,160,th.accent,0.22,18,0);
  s+=halftone(960,1840,140,th.ink,0.12,18,0);
  return s;
}
function header(th,label){
  const ink=th.light?K.OL:K.WHITE;
  return `<text x="70" y="148" font-family="JB" font-weight="800" font-size="30" fill="${ink}">${window.BRAND||'@lebihfit'}</text>`+
   (window.BRAND==='@cupuberlari'?`<g transform="translate(1000,138)"><circle r="40" fill="#fff" stroke="${K.OL}" stroke-width="4"/><path d="M-26,4 L-22,-12 L-6,-14 Q4,-2 18,0 Q30,2 30,12 L-26,12Z" fill="${K.RD}" stroke="${K.OL}" stroke-width="4" stroke-linejoin="round"/><path d="M-26,12 L30,12" stroke="${K.OL}" stroke-width="5"/></g>`:'')+(window.BRAND==='@tipsdapatpacar'?`<g transform="translate(1000,138)"><circle r="40" fill="${PK.YL}" stroke="${K.OL}" stroke-width="4"/><path d="M0,22 C-30,2 -32,-18 -18,-24 C-8,-28 -2,-20 0,-14 C2,-20 8,-28 18,-24 C32,-18 30,2 0,22Z" fill="${K.RD}" stroke="${K.OL}" stroke-width="4"/></g>`:'')+(window.BRAND==='@cupuberlari'||window.BRAND==='@tipsdapatpacar'?'':`<g transform="translate(1000,138)"><circle r="40" fill="none" stroke="${th.light?K.RD:K.WHITE}" stroke-width="4"/><circle r="31" fill="none" stroke="${th.light?K.RD:K.WHITE}" stroke-width="3"/><g transform="rotate(-40)" stroke="${th.light?K.RD:K.WHITE}" stroke-width="5" stroke-linecap="round"><path d="M-12,0 L12,0 M-14,-9 L-14,9 M14,-9 L14,9 M-20,-5 L-20,5 M20,-5 L20,5"/></g></g>`)+
   (label?`<text x="70" y="232" font-family="JB" font-weight="800" font-size="30" fill="${ink}">${label}</text>`:'');
}
