// ===== Illustrated gym background (flat style, parallax, never empty) =====
function hx(c){c=c.replace('#','');return [0,2,4].map(i=>parseInt(c.substr(i,2),16))}
function mix(a,b,k){const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const WALLY=1180;
function gymBg(t,th){
  const base=th.base, dark=th.light?0.55:0.45;
  const eq=mix(base,K.OL,dark), eq2=mix(base,K.OL,dark-0.15), eqL=mix(base,'#ffffff',0.25);
  const px=k=>Math.sin(t*0.35)*k; // parallax
  let s='';
  // wall
  s+=`<rect width="1080" height="1920" fill="${base}"/>`;
  s+=`<rect width="1080" height="1920" fill="url(#${th.light?'dotsD':'dotsL'})" opacity=".6"/>`;
  // ceiling + LED bars
  s+=`<path d="M0,0 L1080,0 L1080,190 L0,190Z" fill="${mix(base,K.OL,0.3)}"/>`;
  s+=`<path d="M0,190 L1080,190" stroke="${mix(base,K.OL,0.5)}" stroke-width="6"/>`;
  [[150,70],[540,92],[930,70]].forEach(([x,y],i)=>{s+=`<g transform="translate(${f(x+px(4))},${y})"><rect x="-120" y="-9" width="240" height="18" rx="9" fill="#FFF6DC"/><rect x="-120" y="-9" width="240" height="18" rx="9" fill="none" stroke="${K.OL}" stroke-width="3" opacity=".3"/></g>`;
    s+=`<path d="M${x-120+px(4)},${y+9} L${x+120+px(4)},${y+9} L${x+230},${y+520} L${x-230},${y+520}Z" fill="url(#beam)" opacity="${f(0.35+0.05*Math.sin(t*1.3+i))}"/>`;});
  // windows
  const wy0=250,wy1=860, wins=[[70,370],[390,690],[710,1010]];
  wins.forEach(([x0,x1],i)=>{
    const o=px(10);
    s+=`<rect x="${x0-12}" y="${wy0-12}" width="${x1-x0+24}" height="${wy1-wy0+24}" rx="10" fill="${eq}"/>`;
    s+=`<rect x="${x0}" y="${wy0}" width="${x1-x0}" height="${wy1-wy0}" fill="url(#sky${th.light?'L':'D'})"/>`;
    // skyline + trees inside window (parallax)
    s+=`<g opacity=".55"><clipPath id="wc${i}"><rect x="${x0}" y="${wy0}" width="${x1-x0}" height="${wy1-wy0}"/></clipPath><g clip-path="url(#wc${i})" transform="translate(${f(o)},0)" fill="${mix(base,K.OL,0.25)}">`;
    const r=rng(i*31+7);for(let k=0;k<6;k++){const bw=40+r()*60,bh=120+r()*260,bx=x0-30+k*(x1-x0)/5;s+=`<rect x="${f(bx)}" y="${f(wy1-bh)}" width="${f(bw)}" height="${f(bh)}"/>`;}
    for(let k=0;k<4;k++){const tx=x0+20+k*80+r()*30;s+=`<circle cx="${f(tx)}" cy="${wy1-50}" r="${f(45+r()*25)}" fill="${mix(base,K.GRN,0.35)}"/>`;}
    s+=`</g></g>`;
    s+=`<path d="M${(x0+x1)/2},${wy0} L${(x0+x1)/2},${wy1} M${x0},${(wy0+wy1)/2} L${x1},${(wy0+wy1)/2}" stroke="${eq}" stroke-width="12"/>`;
    // glass shine sweep
    const sh=((t*0.12+i*0.33)%1.4)-0.2;
    s+=`<g clip-path="url(#wc${i})"><path d="M${f(x0+sh*600-200)},${wy1} L${f(x0+sh*600-80)},${wy1} L${f(x0+sh*600+120)},${wy0} L${f(x0+sh*600)},${wy0}Z" fill="#fff" opacity=".16"/></g>`;
  });
  // lower wall wainscot + painted brand
  s+=`<rect y="880" width="1080" height="${WALLY-880}" fill="${mix(base,K.OL,0.14)}"/>`;
  s+=`<rect y="880" width="1080" height="22" fill="${th.accent}" opacity=".8"/><rect y="910" width="1080" height="8" fill="${th.accent}" opacity=".5"/>`;
  s+=`<text x="${f(540+px(6))}" y="1060" text-anchor="middle" font-family="LG" font-size="120" fill="${mix(base,K.OL,0.28)}" opacity=".55" letter-spacing="8">LEBIHFIT</text>`;
  // ---- equipment along wall (mid layer) ----
  let e='';
  // dumbbell rack left
  e+=`<g transform="translate(${f(px(16))},0)">`;
  e+=`<rect x="30" y="1000" width="330" height="18" rx="6" fill="${eq}"/><rect x="30" y="1100" width="330" height="18" rx="6" fill="${eq}"/>`;
  e+=`<rect x="40" y="990" width="18" height="190" fill="${eq}"/><rect x="332" y="990" width="18" height="190" fill="${eq}"/>`;
  [985,1085].forEach((yy,row)=>{for(let k=0;k<5;k++){const x=70+k*58,h=row?38:32;e+=`<rect x="${x}" y="${yy-h}" width="16" height="${h*2}" rx="5" fill="${eq2}"/><rect x="${x+16}" y="${yy-5}" width="14" height="10" fill="${eq}"/><rect x="${x+30}" y="${yy-h}" width="16" height="${h*2}" rx="5" fill="${eq2}"/>`;}});
  e+=`</g>`;
  // power rack right with barbell
  e+=`<g transform="translate(${f(px(16))},0)">`;
  e+=`<rect x="760" y="700" width="22" height="480" fill="${eq}"/><rect x="1000" y="700" width="22" height="480" fill="${eq}"/><rect x="760" y="700" width="262" height="20" fill="${eq}"/>`;
  e+=`<rect x="720" y="930" width="360" height="12" rx="5" fill="${eq2}"/>`;
  [[728,110],[750,90]].forEach(([x,h])=>{e+=`<rect x="${x}" y="${936-h/2}" width="20" height="${h}" rx="6" fill="${eq2}"/><rect x="${2*891-x-20}" y="${936-h/2}" width="20" height="${h}" rx="6" fill="${eq2}"/>`;});
  // plate tree
  e+=`<rect x="868" y="1040" width="12" height="140" fill="${eq}"/><rect x="830" y="1170" width="88" height="12" fill="${eq}"/>`;
  e+=`<circle cx="874" cy="1090" r="52" fill="${eq2}"/><circle cx="874" cy="1090" r="12" fill="${eq}"/>`;
  e+=`</g>`;
  // bench center-left back
  e+=`<g transform="translate(${f(px(12))},0)"><rect x="410" y="1105" width="260" height="26" rx="10" fill="${eq2}"/><rect x="430" y="1131" width="14" height="49" fill="${eq}"/><rect x="636" y="1131" width="14" height="49" fill="${eq}"/></g>`;
  // plant
  e+=`<g transform="translate(${f(690+px(14))},1180)"><path d="M-26,0 L-32,-60 L32,-60 L26,0Z" fill="${eq}"/>`+[-40,-15,10,35].map((a,i)=>`<path d="M0,-58 Q${a*1.6},${-120-i*14} ${a*2.2},${-150-i*10}" fill="none" stroke="${mix(base,K.GRN,0.45)}" stroke-width="14" stroke-linecap="round"/>`).join('')+`</g>`;
  s+=e;
  // haze to push equipment back
  s+=`<rect y="190" width="1080" height="${WALLY-190}" fill="${base}" opacity="${th.light?0.28:0.22}"/>`;
  // ---- floor (wood planks, perspective) ----
  const fl=mix('#C68B57',base,0.28), fl2=mix(fl,K.OL,0.18);
  s+=`<rect y="${WALLY}" width="1080" height="${1920-WALLY}" fill="${fl}"/>`;
  s+=`<rect y="${WALLY}" width="1080" height="14" fill="${mix(fl,K.OL,0.35)}"/>`;
  const vx=540,vy=640;
  for(let X=-1600;X<=2700;X+=130){const x0=vx+(X-vx)*(WALLY-vy)/(1920-vy);s+=`<path d="M${f(x0)},${WALLY} L${X},1920" stroke="${fl2}" stroke-width="3"/>`;}
  for(let k=1;k<9;k++){const y=WALLY+Math.pow(k/8,1.7)*(1920-WALLY);s+=`<path d="M0,${f(y)} L1080,${f(y)}" stroke="${fl2}" stroke-width="2" opacity=".6"/>`;}
  // rubber mat under subject
  s+=`<path d="M300,1215 L780,1215 L880,1420 L200,1420Z" fill="${mix(K.OL,base,0.25)}" opacity=".55"/>`;
  // window light pools on floor
  s+=`<path d="M120,1230 L330,1230 L420,1560 L60,1560Z" fill="#FFF3D6" opacity="${f(0.1+0.03*Math.sin(t))}"/><path d="M760,1230 L960,1230 L1040,1560 L700,1560Z" fill="#FFF3D6" opacity="${f(0.1+0.03*Math.sin(t+1))}"/>`;
  // kettlebells on floor
  [[150,1235,1],[940,1250,1.15]].forEach(([x,y,k])=>{s+=`<g transform="translate(${f(x+px(22))},${y}) scale(${k})"><path d="M-22,-50 Q0,-78 22,-50" fill="none" stroke="${eq}" stroke-width="12"/><circle cy="-10" r="40" fill="${eq}"/><rect x="-28" y="22" width="56" height="10" rx="4" fill="${eq}"/></g>`;});
  // dust specks in light
  const r=rng(77);for(let i=0;i<26;i++){const bx=r()*1080,by=220+r()*900,sp=0.2+r()*0.3,ph=r()*TAU;const x=bx+Math.sin(t*sp+ph)*30,y=by+((t*12*sp+ph*40)%120)-60;s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(2+r()*3)}" fill="#FFF6DC" opacity="${f(0.25+0.25*Math.sin(t*2+ph))}"/>`;}
  // spotlight on subject
  s+=`<ellipse cx="540" cy="900" rx="560" ry="640" fill="url(#${th.light?'glowL':'glowD'})" opacity=".8"/>`;
  // foreground blurred props (depth)
  s+=`<g filter="url(#dof)" transform="translate(${f(px(-34))},0)"><g transform="translate(130,1820) rotate(-12) scale(1.9)" opacity=".9">${dumbbell(1,mix(K.OL,base,0.15))}</g><g transform="translate(985,1800) scale(2.1)"><path d="M-22,-50 Q0,-78 22,-50" fill="none" stroke="${mix(K.OL,base,0.2)}" stroke-width="12"/><circle cy="-10" r="40" fill="${mix(K.OL,base,0.2)}"/></g></g>`;
  s+=`<rect width="1080" height="1920" fill="url(#vig)"/>`;
  return s;
}
const GYMDEFS=`<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".5"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></linearGradient>
<linearGradient id="skyL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8E6"/><stop offset="1" stop-color="#F3D9A8"/></linearGradient>
<linearGradient id="skyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F8F9A"/><stop offset="1" stop-color="#C9A774"/></linearGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<filter id="dof" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>`;
