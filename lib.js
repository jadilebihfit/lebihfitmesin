// ===== helpers =====
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const P=(t,s,d)=>C((t-s)/d);
const eo=x=>1-Math.pow(1-x,3);
const eo5=x=>1-Math.pow(1-x,5);
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const sine=x=>0.5-0.5*Math.cos(Math.PI*x);
const bk=x=>{if(x<=0)return 0;if(x>=1)return 1;const c1=1.5,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const spr=x=>x<=0?0:x>=1?1:1-Math.exp(-6.5*x)*Math.cos(10*x);
const bounce=x=>{const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375};
const L=(a,b,x)=>a+(b-a)*x;
const f=n=>(+n).toFixed(2);
function rng(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}}
const TAU=Math.PI*2;

// pop wrapper: element drawn around origin
function G(x,y,k,o,inner,r=0){ if(o<=0.002||k<=0.002) return ''; return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(r)}) scale(${f(k)})" opacity="${f(C(o))}">${inner}</g>`; }
function popK(t,s,d=.55){return bk(P(t,s,d))}
function popO(t,s){return P(t,s,.18)}

// ===== palette =====
const K={
 OL:'#1E1A18', SK:'#F2C9A2', SKD:'#DDA37C', SKL:'#FBE2C8', RD:'#E2442F', RDD:'#B42F1E', YL:'#EBA92F', YLD:'#C98A17',
 HR:'#191919', HS:'#5E3D2E', CH:'#F29090', TEAL:'#1D5C5A', TEALD:'#123E3D', CREAM:'#ECE4D6', CREAMD:'#DCD2C0',
 DARK:'#24201E', SAL:'#EE7B6E', SALD:'#D45F50', GRN:'#3E9C6B', BLU:'#3E6FB0', WHITE:'#FBF7EF', SH:'#2E4544'
};

// ===== text =====
function title(str,size,fill,stroke=K.OL,opts={}){
  const sw=size*0.13, font=opts.font||'LG', ls=opts.ls||0;
  return `<text x="${size*0.06}" y="${size*0.08}" text-anchor="middle" font-family="${font}" font-size="${size}" letter-spacing="${ls}" fill="${stroke}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round">${str}</text>`+
  `<text x="0" y="0" text-anchor="middle" font-family="${font}" font-size="${size}" letter-spacing="${ls}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${str}</text>`;
}
function tag(str,o={}){
  const size=o.size||30, bg=o.bg||K.OL, fg=o.fg||K.WHITE, font=o.font||'JB', pad=o.pad||18;
  const cw=o.cw||(font==='JB'?0.6:0.56);
  const w=str.length*size*cw+pad*2, h=size*1.65;
  const sh=o.shadow===false?'':`<rect x="${-w/2+5}" y="${-h/2+6}" width="${w}" height="${h}" rx="${o.rx??10}" fill="${K.OL}"/>`;
  return sh+`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${o.rx??10}" fill="${bg}" stroke="${K.OL}" stroke-width="${o.sw??4}"/>`+
   `<text x="0" y="${size*0.36}" text-anchor="middle" font-family="${font}" font-weight="800" font-size="${size}" fill="${fg}">${str}</text>`;
}
function checkTag(str,t,s,o={}){ // check box + text, check drawn
  const size=o.size||34, w=str.length*size*0.6+120, h=size*2.1;
  const k=P(t,s+0.15,0.3);
  return `<rect x="${-w/2+6}" y="${-h/2+7}" width="${w}" height="${h}" rx="14" fill="${K.OL}"/>`+
   `<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14" fill="${o.bg||K.WHITE}" stroke="${K.OL}" stroke-width="5"/>`+
   `<rect x="${-w/2+22}" y="-22" width="44" height="44" rx="8" fill="${k>0?(o.ck||K.GRN):'#fff'}" stroke="${K.OL}" stroke-width="5"/>`+
   (k>0?`<path d="M${-w/2+32},0 L${-w/2+41},11 L${-w/2+58},-12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f(1-eo(k))}"/>`:'')+
   `<text x="${-w/2+86}" y="${size*0.36}" font-family="JB" font-weight="800" font-size="${size}" fill="${o.fg||K.OL}">${str}</text>`;
}
