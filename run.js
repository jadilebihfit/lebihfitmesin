// ===== cupuberlari runner character =====
const RK={SK:'#E9B48A',SKD:'#C98E66',TEE:'#1F1F22',TEE2:'#55575C',SH:'#18181A',SOCK:'#F4F4F2',SHOE:'#EDEDED',SOLE:'#A9A9AE',CAP:'#1A1A1C'};
function withSkin(fn){const a=K.SK,b=K.SKD;K.SK=RK.SK;K.SKD=RK.SKD;const r=fn();K.SK=a;K.SKD=b;return r;}
function runnerFront(o){return withSkin(()=>hero({flex:-0.55,...o,outfit:'run',cap:true}));}

// side-view (facing right) run cycle. o:{x,y,s,t,phase,speed(0..1 amplitude),expr,lean,look}
function limb(shapes,ang){return `<g transform="rotate(${f(ang)})">${shapes}</g>`;}
function runner(o){
  const t=o.t||0, s=o.s||0.7, amp=o.amp??1;
  const ph=(o.phase!=null?o.phase:t*(o.cad||1.45))*TAU;
  const bob=-9*Math.cos(2*ph)*amp;
  const lean=(o.lean??7)*amp+(o.leanAdd||0);
  const legA=(p)=>{const th=32*Math.sin(p)*amp, kn=10+78*Math.pow(Math.max(0,Math.cos(p+0.45)),1.4)*amp, ft=8-kn*0.25; return [th,kn,ft];};
  const armA=(p)=>{const sh=-30*Math.sin(p)*amp, el=96+10*Math.sin(p)*amp; return [sh,el];};
  const dk=(c,k)=>mix(c,'#000000',k);
  const leg=(p,far)=>{const [th,kn,ft]=legA(p);const k=far?0.28:0;const sk=dk(RK.SK,k),sh=dk(RK.SH,k*0.5),so=dk(RK.SOCK,k),shoe=dk(RK.SHOE,k);
    const OLs=`stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"`;
    let shin=`<path d="M-27,0 C-38,50 -32,120 -18,196 L18,196 C26,120 30,50 27,0Z" fill="${sk}" ${OLs}/><path d="M-22,138 L22,138 L20,198 L-19,198Z" fill="${so}" ${OLs}/>`+
      `<g transform="translate(0,196) rotate(${f(-ft)})"><path d="M-34,-14 L30,-16 Q80,-8 96,16 Q100,34 82,38 L-38,38 Q-48,20 -34,-14Z" fill="${shoe}" ${OLs}/><path d="M-40,30 L94,30" stroke="${dk(RK.SOLE,k)}" stroke-width="8"/><path d="M10,-8 L22,6 M24,-8 L36,6 M40,-4 L50,8" stroke="${K.OL}" stroke-width="4" stroke-linecap="round"/><path d="M-20,12 Q20,4 60,18" fill="none" stroke="${dk('#8A8A90',k)}" stroke-width="6" stroke-linecap="round"/></g>`;
    let thigh=`<path d="M-42,-6 C-50,60 -42,140 -28,204 L28,204 C40,140 54,60 44,-6Z" fill="${sk}" ${OLs}/><circle cy="202" r="28" fill="${sk}"/>`+
      `<path d="M-50,-14 L50,-14 L54,104 L-52,104Z" fill="${sh}" ${OLs}/><path d="M44,0 L48,96" stroke="${dk('#8A8A90',k)}" stroke-width="6"/>`;
    return `<g transform="rotate(${f(-th)})">${thigh}<g transform="translate(0,202) rotate(${f(kn)})">${shin}</g></g>`;};
  const armS=(p,far)=>{const [sh,el]=armA(p);const k=far?0.28:0;const sk=dk(RK.SK,k),tee=dk(RK.TEE,k*0.5);const OLs=`stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"`;
    let fore=`<path d="M-22,0 C-27,50 -21,100 -16,138 L16,138 C21,100 27,50 22,0Z" fill="${sk}" ${OLs}/><circle cy="156" r="27" fill="${sk}" ${OLs}/><path d="M-10,150 Q4,142 16,152" fill="none" stroke="${K.OL}" stroke-width="4"/>`+
      (!far?`<rect x="-22" y="104" width="44" height="26" rx="7" fill="#2A2A2E" stroke="${K.OL}" stroke-width="5"/><rect x="-12" y="108" width="24" height="18" rx="4" fill="#3FA9F5" opacity=".8"/>`:'');
    let up=`<path d="M-30,-6 C-38,50 -32,110 -22,152 L22,152 C32,110 38,50 30,-6 C20,-38 -20,-38 -30,-6Z" fill="${sk}" ${OLs}/><circle cy="150" r="23" fill="${sk}"/>`+
      `<path d="M-36,-12 C-44,20 -42,48 -38,70 L36,70 C40,46 42,18 34,-12 C24,-46 -26,-46 -36,-12Z" fill="${tee}" ${OLs}/>`;
    return `<g transform="rotate(${f(-sh)})">${up}<g transform="translate(0,150) rotate(${f(-el)})">${fore}</g></g>`;};
  let g='';
  // shadow
  g+=`<ellipse cx="10" cy="${f(408-bob*0.3)}" rx="${f(150-bob*2)}" ry="22" fill="${K.OL}" opacity=".18"/>`;
  g+=`<g transform="translate(0,${f(bob)})">`;
  g+=`<g transform="rotate(${f(lean)})">`;
  // far arm (behind torso)
  g+=`<g transform="translate(-8,-292)">${armS(ph+Math.PI,true)}</g>`;
  g+=`</g>`;
  // far leg
  g+=leg(ph+Math.PI,true);
  g+=`<g transform="rotate(${f(lean)})">`;
  // torso tee
  g+=`<path d="M-62,-312 Q0,-330 56,-312 C86,-292 92,-200 80,-120 C74,-60 70,-20 62,12 L-60,12 C-66,-30 -72,-120 -78,-200 C-84,-262 -80,-296 -62,-312Z" fill="${RK.TEE}" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`;
  g+=`<path d="M-40,-40 L60,-180 M-30,0 L70,-130" stroke="${RK.TEE2}" stroke-width="12" stroke-linecap="round" opacity=".8"/><path d="M40,-160 Q76,-150 82,-120" fill="none" stroke="#38393D" stroke-width="5"/>`;
  // neck
  g+=`<path d="M-14,-350 L-20,-300 L30,-300 L34,-350Z" fill="${RK.SK}" stroke="${K.OL}" stroke-width="6"/>`;
  // head (profile, facing right)
  g+=runHead(o.expr||'smile',t,o.look);
  g+=`</g>`;
  // near leg
  g+=leg(ph,false);
  // near arm
  g+=`<g transform="rotate(${f(lean)})"><g transform="translate(6,-288)">${armS(ph,false)}</g></g>`;
  g+=`</g>`;
  return `<g transform="translate(${f(o.x)},${f(o.y)}) scale(${f(s*(o.flip?-1:1))},${f(s)})">${g}</g>`;
}
function runHead(expr,t,look=[1,0]){
  let s='';
  // back hair
  s+=`<path d="M-70,-440 Q-86,-400 -66,-366 L-30,-372 L-34,-440Z" fill="${K.HR}" stroke="${K.OL}" stroke-width="5"/>`;
  // face
  s+=`<path d="M-64,-470 C-20,-500 70,-496 92,-446 C104,-420 104,-400 98,-386 C108,-380 104,-368 94,-364 C90,-344 72,-324 40,-320 C0,-318 -40,-326 -60,-350 C-80,-380 -84,-440 -64,-470Z" fill="${RK.SK}" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/>`;
  // ear + open-ear headphone
  s+=`<ellipse cx="-14" cy="-400" rx="16" ry="22" fill="${RK.SK}" stroke="${K.OL}" stroke-width="5"/><path d="M-30,-430 Q-4,-446 6,-414 Q8,-388 -6,-374" fill="none" stroke="#2A2A2E" stroke-width="9" stroke-linecap="round"/><ellipse cx="-4" cy="-398" rx="10" ry="13" fill="#2A2A2E" stroke="${K.OL}" stroke-width="4"/>`;
  // cap
  s+=`<path d="M-76,-430 C-80,-500 -10,-530 48,-512 C82,-500 96,-474 94,-450 L-76,-430Z" fill="${RK.CAP}" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M60,-452 Q120,-462 156,-440 Q150,-428 120,-428 L58,-434Z" fill="#232326" stroke="${K.OL}" stroke-width="6" stroke-linejoin="round"/><path d="M-30,-506 Q10,-470 6,-436" fill="none" stroke="#3A3A3E" stroke-width="5"/>`;
  // eye
  const bl=blinkF(t,0.4);
  s+=`<g transform="translate(54,-408) scale(1,${f(bl)})"><ellipse rx="13" ry="16" fill="#fff" stroke="${K.OL}" stroke-width="5"/><circle cx="${f(4+look[0]*3)}" cy="${f(look[1]*4)}" r="7" fill="${K.OL}"/><circle cx="${f(2+look[0]*3)}" cy="${f(-3+look[1]*4)}" r="2.5" fill="#fff"/></g>`;
  const br=expr==='strain'?6:(expr==='worried'?-8:0);
  s+=`<path d="M34,${-432+br} Q54,${-442-br} 74,${-432}" fill="none" stroke="${K.OL}" stroke-width="8" stroke-linecap="round"/>`;
  // mouth
  if(expr==='strain') s+=`<rect x="54" y="-366" width="34" height="18" rx="6" fill="#fff" stroke="${K.OL}" stroke-width="5"/>`;
  else if(expr==='worried'||expr==='pant') s+=`<ellipse cx="76" cy="-356" rx="11" ry="${expr==='pant'?f(10+4*Math.sin(t*10)):9}" fill="#4A1C1C" stroke="${K.OL}" stroke-width="5"/>`;
  else s+=`<path d="M52,-366 Q76,-344 94,-368" fill="#4A1C1C" stroke="${K.OL}" stroke-width="5" stroke-linejoin="round"/><path d="M58,-364 Q76,-360 90,-366" fill="none" stroke="#fff" stroke-width="5"/>`;
  s+=`<ellipse cx="34" cy="-372" rx="14" ry="8" fill="${K.CH}" opacity=".6"/>`;
  return s;
}

// ===== Outdoor running backgrounds with parallax =====
const ROADY=1200;
function cloud(x,y,k){return `<g transform="translate(${f(x)},${f(y)}) scale(${k})"><path d="M-90,20 Q-100,-20 -60,-24 Q-50,-60 -10,-54 Q20,-80 56,-50 Q96,-56 100,-14 Q124,0 104,22Z" fill="#fff" opacity=".95"/></g>`;}
function tree(x,y,k,col){return `<g transform="translate(${f(x)},${f(y)}) scale(${k})"><rect x="-10" y="-90" width="20" height="90" fill="#6B4A32"/><circle cx="0" cy="-130" r="70" fill="${col}"/><circle cx="-50" cy="-100" r="46" fill="${col}"/><circle cx="50" cy="-104" r="50" fill="${col}"/><circle cx="-20" cy="-160" r="34" fill="${mix(col,'#ffffff',0.15)}"/></g>`;}
function palm(x,y,k,col){return `<g transform="translate(${f(x)},${f(y)}) scale(${k})"><path d="M0,0 Q-6,-90 6,-180" fill="none" stroke="#7A5A3A" stroke-width="12"/>`+[-70,-30,10,50,90].map(a=>`<path d="M6,-180 q${f(Math.cos(a*Math.PI/180)*60)},${f(-30+Math.sin(a*Math.PI/180)*30)} ${f(Math.cos(a*Math.PI/180)*110)},${f(10+Math.abs(Math.sin(a*Math.PI/180))*30)}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round"/>`).join('')+`</g>`;}
function wrapX(x,w){return ((x%w)+w)%w;}
function outdoorBg(t,th){
  const pl=th.place||'sawah', sp=(th.speed??1)*420; // px/s for road layer
  const cam=t*sp;
  const sky=th.sky||'day';
  const SKY={day:['#5FB4EE','#BFE6FA'],pagi:['#F6B67A','#FCE7C2'],sore:['#F08A5D','#F8D58C']}[sky];
  let s=`<defs><linearGradient id="sky_${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[0]}"/><stop offset="1" stroke-color="" stop-color="${SKY[1]}"/></linearGradient></defs>`;
  s+=`<rect width="1080" height="1920" fill="url(#sky_${sky})"/>`;
  // sun
  s+=`<circle cx="${sky==='day'?860:780}" cy="${sky==='day'?300:560}" r="${sky==='day'?70:110}" fill="${sky==='day'?'#FFF6C8':'#FFE3A0'}" opacity=".95"/><circle cx="${sky==='day'?860:780}" cy="${sky==='day'?300:560}" r="${sky==='day'?120:180}" fill="#FFF6C8" opacity=".25"/>`;
  // clouds
  for(let i=0;i<6;i++){const x=wrapX(i*260-t*(14+i*3)-cam*0.01,1500)-200;s+=cloud(x,230+(i%3)*110,0.7+(i%2)*0.5);}
  // mountains
  const mx=-wrapX(cam*0.03,1400);
  for(let r=0;r<2;r++){let d=`M${f(mx+r*1400)},900`;for(let k=0;k<=7;k++){d+=` L${f(mx+r*1400+k*200)},${k%2?700+((k*37)%60):860}`;}d+=` L${f(mx+r*1400+1400)},900Z`;s+=`<path d="${d}" fill="${sky==='day'?'#7DA6C9':'#C98F7A'}" opacity=".75"/>`;}
  // city skyline
  const cx0=-wrapX(cam*0.07,1300);
  if(pl!=='taman'){for(let r=0;r<2;r++){const R=rng(5);for(let k=0;k<14;k++){const bw=60+R()*60,bh=pl==='kota'?260+R()*380:150+R()*300,bx=cx0+r*1300+k*95;s+=`<rect x="${f(bx)}" y="${f(960-bh)}" width="${f(bw)}" height="${f(bh)}" fill="${sky==='day'?'#8FB2D6':'#B98C86'}" stroke="${mix('#8FB2D6','#000',0.25)}" stroke-width="3"/>`;for(let wy=960-bh+20;wy<940;wy+=34)s+=`<rect x="${f(bx+12)}" y="${f(wy)}" width="${f(bw-24)}" height="10" fill="#fff" opacity=".35"/>`;}}}
  if(pl==='sawah'||pl==='race'){
    // rice field band with rows
    s+=`<rect y="940" width="1080" height="${ROADY-940}" fill="#8CC63F"/>`;
    const rx=-wrapX(cam*0.25,80);for(let k=0;k<16;k++){s+=`<path d="M${f(rx+k*80)},950 L${f(rx+k*80-120)},${ROADY}" stroke="#6FAF2E" stroke-width="5"/>`;}
    for(let k=0;k<6;k++){const y=960+k*40;s+=`<path d="M0,${y} L1080,${y}" stroke="#A6D65A" stroke-width="3" opacity=".7"/>`;}
    // trees / house mid layer
    const tx=-wrapX(cam*0.35,1600);
    for(let r=0;r<2;r++){const o0=tx+r*1600;s+=tree(o0+120,960,1.1,'#4E9A3A')+palm(o0+420,960,1.2,'#3F8A30')+tree(o0+760,960,0.9,'#5AA844')+palm(o0+1250,960,1.0,'#3F8A30');
      s+=`<g transform="translate(${f(o0+980)},960)"><rect x="-110" y="-120" width="220" height="120" fill="#F4E9D8" stroke="${K.OL}" stroke-width="4"/><path d="M-140,-110 L0,-200 L140,-110Z" fill="#C2552D" stroke="${K.OL}" stroke-width="4"/><rect x="-30" y="-80" width="60" height="80" fill="#7A5236"/><rect x="50" y="-90" width="40" height="34" fill="#9CC9E6" stroke="${K.OL}" stroke-width="3"/></g>`;}
  }
  if(pl==='kota'){
    s+=`<rect y="940" width="1080" height="${ROADY-940}" fill="#C9C2B4"/>`;
    const lx=-wrapX(cam*0.6,360);for(let k=0;k<5;k++){const x=lx+k*360;s+=`<g transform="translate(${f(x)},${ROADY-20})"><rect x="-6" y="-300" width="12" height="300" fill="#4A4F53"/><path d="M0,-300 Q30,-320 60,-300" fill="none" stroke="#4A4F53" stroke-width="10"/><ellipse cx="62" cy="-292" rx="22" ry="10" fill="#FFF3C4" stroke="#4A4F53" stroke-width="5"/></g>`+tree(x+180,ROADY-20,0.8,'#4E9A3A');}
  }
  if(pl==='taman'){
    s+=`<rect y="760" width="1080" height="${ROADY-760}" fill="#9AD06A"/>`;
    // stadium stands
    const sx=-wrapX(cam*0.1,1200);for(let r=0;r<2;r++){s+=`<g transform="translate(${f(sx+r*1200)},0)"><path d="M0,760 L0,640 L1200,600 L1200,760Z" fill="#D8D2C4" stroke="${K.OL}" stroke-width="4"/>`;for(let k=0;k<4;k++)s+=`<path d="M0,${670+k*24} L1200,${634+k*32}" stroke="#B8B0A0" stroke-width="5"/>`;s+=`</g>`;}
    const tx=-wrapX(cam*0.35,1100);for(let r=0;r<2;r++){const o0=tx+r*1100;s+=tree(o0+150,830,0.9,'#4E9A3A')+tree(o0+520,820,1.1,'#5AA844')+tree(o0+880,830,0.85,'#3F8A30');}
  }
  // guardrail / fence (fast layer)
  const gx=-wrapX(cam*0.8,220);
  if(pl==='sawah'||pl==='kota'){s+=`<rect y="${ROADY-70}" width="1080" height="26" fill="#C9CED2" stroke="#7A8086" stroke-width="4"/>`;for(let k=0;k<7;k++)s+=`<rect x="${f(gx+k*220)}" y="${ROADY-70}" width="14" height="70" fill="#8A9096"/>`;}
  if(pl==='race'){ // banners + cones + flags
    const bx=-wrapX(cam*0.8,300);for(let k=0;k<6;k++){const x=bx+k*300;s+=`<g transform="translate(${f(x)},${ROADY-40})"><rect x="-4" y="-200" width="8" height="200" fill="#4A4F53"/><path d="M4,-200 L90,-188 L90,-130 L4,-140Z" fill="${[K.RD,K.YL,K.BLU][k%3]}" stroke="${K.OL}" stroke-width="4"/></g><g transform="translate(${f(x+150)},${ROADY+10})"><path d="M-20,0 L0,-50 L20,0Z" fill="#F28C28" stroke="${K.OL}" stroke-width="4"/><rect x="-10" y="-30" width="20" height="8" fill="#fff"/></g>`;}
  }
  // ground: road / track
  if(pl==='taman'){
    s+=`<rect y="${ROADY}" width="1080" height="${1920-ROADY}" fill="#C8553D"/>`;
    for(let k=0;k<5;k++){const y=ROADY+40+k*Math.pow(1.35,k)*60;s+=`<path d="M0,${f(y)} L1080,${f(y)}" stroke="#fff" stroke-width="${4+k}" opacity=".85"/>`;}
  } else {
    s+=`<rect y="${ROADY}" width="1080" height="${1920-ROADY}" fill="#5A5D61"/><rect y="${ROADY}" width="1080" height="16" fill="#3E4144"/>`;
    const dx=-wrapX(cam,260);for(let k=0;k<6;k++)s+=`<rect x="${f(dx+k*260)}" y="${ROADY+150}" width="140" height="16" rx="4" fill="#F4F1E8"/>`;
    s+=`<rect y="${ROADY+40}" width="1080" height="8" fill="#F4F1E8" opacity=".8"/>`;
    // asphalt specks
    const ax=-wrapX(cam,540);const R=rng(9);for(let k=0;k<60;k++){const x=wrapX(R()*1080+ax,1080),y=ROADY+30+R()*690;s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(2+R()*3)}" fill="#6C7075"/>`;}
  }
  if(pl!=='taman'){
    const sx=-wrapX(cam*1.15,120);
    s+=`<rect y="1560" width="1080" height="360" fill="#BDB7AA"/><rect y="1560" width="1080" height="22" fill="#8F897D"/>`;
    for(let k=0;k<11;k++)s+=`<path d="M${f(sx+k*120)},1582 L${f(sx+k*120-60)},1760" stroke="#A39D90" stroke-width="4"/>`;
    s+=`<rect y="1760" width="1080" height="160" fill="#6FAF2E"/>`;
    const fx2=-wrapX(cam*1.25,360);for(let k=0;k<5;k++){const x=fx2+k*360;s+=`<g transform="translate(${f(x)},1780)"><circle cx="0" cy="0" r="46" fill="#4E9A3A"/><circle cx="50" cy="10" r="36" fill="#5AA844"/><circle cx="20" cy="-20" r="6" fill="#F2D16B"/><circle cx="-24" cy="-8" r="6" fill="#F28C8C"/></g>`;}
  } else {
    s+=`<rect y="1640" width="1080" height="280" fill="#9AD06A"/><rect y="1640" width="1080" height="14" fill="#fff" opacity=".8"/>`;
  }
  // foreground blurred grass/props (depth)
  const fx=-wrapX(cam*1.4,700);
  s+=`<g filter="url(#dof)">`;for(let r=0;r<3;r++){const x=fx+r*700;s+=`<g transform="translate(${f(x+120)},1900)"><path d="M-80,0 Q-60,-120 -40,0 Q-20,-150 0,0 Q20,-130 40,0 Q60,-110 80,0Z" fill="#3F8A30" opacity=".9"/></g>`;}s+=`</g>`;
  s+=`<ellipse cx="540" cy="900" rx="620" ry="700" fill="url(#glowL)" opacity=".35"/>`;
  s+=`<rect width="1080" height="1920" fill="url(#vig)" opacity=".6"/>`;
  return s;
}
window.BRAND='@cupuberlari'; window.BGFN=outdoorBg; window.USE_GYM=true;
Object.assign(TH,{
 sawah:{base:'#FBF7EF',ink:K.OL,accent:K.GRN,light:true,place:'sawah',speed:1},
 sawahS:{base:'#FBF7EF',ink:K.OL,accent:K.GRN,light:true,place:'sawah',speed:0.08},
 pagi:{base:'#FBF7EF',ink:K.OL,accent:K.YL,light:true,place:'sawah',speed:1,sky:'pagi'},
 pagiS:{base:'#FBF7EF',ink:K.OL,accent:K.YL,light:true,place:'sawah',speed:0.08,sky:'pagi'},
 kota:{base:'#FBF7EF',ink:K.OL,accent:K.BLU,light:true,place:'kota',speed:1},
 kotaS:{base:'#FBF7EF',ink:K.OL,accent:K.BLU,light:true,place:'kota',speed:0.08},
 taman:{base:'#FBF7EF',ink:K.OL,accent:K.RD,light:true,place:'taman',speed:1},
 tamanS:{base:'#FBF7EF',ink:K.OL,accent:K.RD,light:true,place:'taman',speed:0.08},
 race:{base:'#FBF7EF',ink:K.OL,accent:K.RD,light:true,place:'race',speed:1},
 raceS:{base:'#FBF7EF',ink:K.OL,accent:K.RD,light:true,place:'race',speed:0.08},
 sore:{base:'#FBF7EF',ink:K.OL,accent:K.YL,light:true,place:'kota',speed:1,sky:'sore'},
 soreS:{base:'#FBF7EF',ink:K.OL,accent:K.YL,light:true,place:'kota',speed:0.08,sky:'sore'},
});
