window.WORDS=WORDS_ALL[window.VID];window.ENV=ENV_ALL[window.VID];
const norm=w=>w.toLowerCase().replace(/[^a-z0-9@\-]/g,'');
function T(word,after=0){const n=norm(word);for(const [s,e,w] of WORDS){if(s>=after-0.01&&norm(w).startsWith(n))return s;}console.log('MISSING '+word+' after '+after);return after;}
function TE(word,after=0){const n=norm(word);for(const [s,e,w] of WORDS){if(s>=after-0.01&&norm(w).startsWith(n))return e;}return after;}
window.VEND=WORDS[WORDS.length-1][1];
window.CAPEND=VEND+0.6;
(function(){const KW=new Set((window.KEYS||[]).map(norm));const caps=[];let cur=[];
 WORDS.forEach(([s,e,w],i)=>{const nx=WORDS[i+1];const tok=(KW.has(norm(w))?'*':'')+w;cur.push([+(s).toFixed(2),tok]);
  const gap=nx?nx[0]-e:9;if(cur.length>=4||/[.,!?:]$/.test(w)||gap>0.45||!nx){caps.push(cur);cur=[];}});window.CAP=caps;})();
function label(x,y,txt,t,s,o={}){const size=o.size||30;const w=txt.replace(/&amp;/g,'&').length*size*0.6+2*(o.pad||18);const X=Math.max(60+w/2,Math.min(930-w/2,x));return G(X,y,popK(t,s),popO(t,s),tag(txt,o),o.rot||0);}
function stamp(txt,col,size=110){return `<g><rect x="${-txt.length*size*0.33-30}" y="${-size*0.72}" width="${txt.length*size*0.66+60}" height="${size*1.3}" rx="14" fill="${K.WHITE}" fill-opacity=".85" stroke="${col}" stroke-width="14"/><text y="${size*0.36}" text-anchor="middle" font-family="AN" font-size="${size}" fill="${col}" letter-spacing="4">${txt}</text></g>`;}
function stampAt(x,y,txt,col,t,s0,size=100,rot=-8){const k=P(t,s0,0.35);return k>0?G(x,y,L(2.2,1,eo(k)),k,stamp(txt,col,size),rot):'';}
function pop(x,y,t,s0,svg,k=1,rot=0){return G(x,y,popK(t,s0)*k,popO(t,s0),svg,rot);}
function RUN(t,o={}){return runner({x:540,y:930,s:0.72,t,...o});}
function FR(t,o={}){return runnerFront({x:540,y:880,s:0.52,t,a1L:30,a2L:-60,a1R:30,a2R:-60,...o});}
const POSE={
 hip:{a1L:30,a2L:-60,a1R:30,a2R:-60},
 up:(t,t0)=>{const k=eo(P(t,t0,0.45));return {a1L:30,a2L:-60,a1R:L(30,165,k),a2R:L(-60,-12,k)};},
 stop:(t,t0)=>{const k=eo(P(t,t0,0.45));return {a1L:30,a2L:-60,a1R:L(30,96,k),a2R:L(-60,84,k),palmR:k>0.3};},
 wave:(t,t0)=>{const k=eo(P(t,t0,0.45));return {a1L:30,a2L:-60,a1R:L(30,100,k),a2R:L(-60,70,k)+Math.sin((t-t0)*7)*16*k,palmR:k>0.3};},
 watch:(t,t0)=>{const k=eo(P(t,t0,0.5));return {a1L:L(30,-18,k),a2L:L(-60,-128,k),a1R:30,a2R:-60,look:[0.2,L(0,0.9,k)],headTilt:L(0,6,k)};},
 flex:(t,t0)=>{const k=eio(P(t,t0,0.6)),p=Math.sin(TAU*(t-t0)/1.6);return {a1L:L(30,86,k),a2L:L(-60,108+6*p,k),a1R:L(30,86,k),a2R:L(-60,108+6*p,k)};},
 arms:(t,t0)=>{const k=eo(P(t,t0,0.5));return {a1L:L(30,10,k),a2L:L(-60,-6,k),a1R:L(30,10,k),a2R:L(-60,-6,k)};},
};
function cta(t,s0){let o='';o+=pop(200,640,t,s0,`<path d="M-50,-70 L50,-70 L50,80 L0,42 L-50,80Z" fill="${K.YL}" stroke="${K.OL}" stroke-width="8" stroke-linejoin="round"/>`,1,-8+Math.sin(t*2)*4);o+=label(200,760,'SAVE',t,s0+0.15,{bg:K.WHITE,fg:K.OL,size:26});
  o+=pop(880,640,t,s0+0.4,`<circle cx="-40" cy="0" r="24" fill="${K.SAL}" stroke="${K.OL}" stroke-width="7"/><circle cx="40" cy="-46" r="24" fill="${K.SAL}" stroke="${K.OL}" stroke-width="7"/><circle cx="40" cy="46" r="24" fill="${K.SAL}" stroke="${K.OL}" stroke-width="7"/><path d="M-20,-12 L20,-34 M-20,12 L20,34" stroke="${K.OL}" stroke-width="8"/>`,1,Math.sin(t*2)*6);o+=label(880,760,'SHARE',t,s0+0.55,{bg:K.WHITE,fg:K.OL,size:26});return o;}

// ---- narrator lip-sync ----
function env(t){const i=Math.floor(t*60);return ENV[Math.max(0,Math.min(ENV.length-1,i))]||0;}
const VIS={a:{open:1,wide:0.45,round:0},e:{open:0.5,wide:1,round:0},i:{open:0.38,wide:1,round:0},o:{open:0.72,wide:0,round:0.85},u:{open:0.42,wide:0,round:1},
 m:{open:0,wide:0,round:0},b:{open:0,wide:0,round:0},p:{open:0,wide:0,round:0},f:{open:0.14,wide:0.6,round:0},v:{open:0.14,wide:0.6,round:0},w:{open:0.3,wide:0,round:0.9},y:{open:0.3,wide:0.8,round:0}};
const VDEF={open:0.28,wide:0.4,round:0};
function vmix(a,b,k){return {open:L(a.open,b.open,k),wide:L(a.wide,b.wide,k),round:L(a.round,b.round,k)};}
function viseme(t){let cur=null;for(const w of WORDS){if(t>=w[0]-0.04&&t<=w[1]+0.04){cur=w;break;}}
  const closed={open:0,wide:0,round:0};if(!cur)return closed;
  const letters=cur[2].toLowerCase().replace(/[^a-z]/g,'').replace(/ng/g,'n').replace(/ny/g,'n');if(!letters)return closed;
  const d=Math.max(0.05,cur[1]-cur[0]);const x=C((t-cur[0])/d)*letters.length;const i=Math.min(letters.length-1,Math.floor(x)),fr=x-Math.floor(x);
  const A=VIS[letters[i]]||VDEF,B=VIS[letters[Math.min(letters.length-1,i+1)]]||VDEF;let v=vmix(A,B,sine(C((fr-0.5)*1.6+0.5)));
  const edge=Math.min(C((t-(cur[0]-0.04))/0.07),C(((cur[1]+0.04)-t)/0.07));v.open=C(v.open*C(0.55+env(t)*0.9,0.55,1.15)*eo(edge));return v;}
// Bangfit narrator
function BF(t,o={}){const v=viseme(t);return hero({x:540,y:880,s:0.52,t,a1L:30,a2L:-60,a1R:30,a2R:-60,flex:0.6,...o,mouth:v,expr:o.expr||'smile'});}
// keep titles inside safe zone (max ~880px wide)
const _title0=title;
title=function(str,size,fill,stroke,opts){const n=str.replace(/&amp;/g,'&').replace(/&gt;/g,'>').length;return _title0(str,Math.min(size,Math.floor(880/(n*0.6))),fill,stroke,opts);};
