
const LEAD=0.06; // show words slightly before OCR time
function captionHTML(t,th){
  let idx=-1;
  for(let i=0;i<CAP.length;i++){ if(t>=CAP[i][0][0]-LEAD-0.04) idx=i; }
  if(idx<0) return '';
  const ph=CAP[idx], st=ph[0][0]-LEAD-0.04;
  const nextSt=idx+1<CAP.length?CAP[idx+1][0][0]-LEAD-0.04:(window.CAPEND||57.25);
  const endT=Math.min(nextSt, ph[ph.length-1][0]+1.6);
  if(t>endT+0.15) return '';
  const inK=eo(P(t,st,0.16)), outK=t>endT?P(t,endT,0.15):0;
  const bl=(()=>{const c=hx(th.base);return (c[0]*0.3+c[1]*0.59+c[2]*0.11)>140;})();const light=th.light, ink=(window.USE_GYM?bl:light)?K.OL:K.WHITE;
  const hlBg=th.base===K.YL?K.OL:K.YL, hlFg=th.base===K.YL?K.YL:K.OL;
  let h='';
  ph.forEach(([wt,w])=>{
    const key=w.startsWith('*'); const word=key?w.slice(1):w;
    const a=eo(P(t,wt-LEAD,0.14));
    const op=0.28+0.72*a, dy=(1-a)*10;
    if(key){
      h+=`<span class="w" style="opacity:${0.35+0.65*a};transform:translateY(${dy.toFixed(1)}px) scale(${(0.92+0.08*bk(P(t,wt-LEAD,0.3))).toFixed(3)})"><span class="hl" style="background:${a>0.01?hlBg:'transparent'};color:${a>0.5?hlFg:ink};box-shadow:${a>0.01?`4px 5px 0 ${K.OL}`:'none'};outline:${a>0.01?`3px solid ${K.OL}`:'none'}">${word}</span></span> `;
    } else h+=`<span class="w" style="opacity:${op.toFixed(3)};transform:translateY(${dy.toFixed(1)}px)">${word}</span> `;
  });
  const box=window.USE_GYM?`background:${th.base};border:5px solid ${K.OL};box-shadow:7px 8px 0 ${K.OL};border-radius:18px;padding:6px 22px;width:auto;max-width:960px;white-space:nowrap;`:'';
  return `<div class="cap" style="${box}color:${ink};opacity:${(inK*(1-outK)).toFixed(3)};transform:translate(-50%,${((1-inK)*18).toFixed(1)}px)">${h}</div>`;
}

function sceneAt(t){let i=0;for(let k=0;k<SC.length;k++) if(t>=SC[k].s) i=k; return i;}
const TR=0.55, TRPRE=0.22;
function drawScene(i,t){
  const sc=SC[i], th={...TH[sc.th],seed:i*13+5,i};
  const nxt=SC[i+1]?SC[i+1].s:61;
  const dur=nxt-sc.s;
  const z=1+0.03*sine(C((t-sc.s)/dur));
  let s=`<g transform="translate(540,900) scale(${f(z)}) translate(-540,-900)">${(window.BGFN||(window.USE_GYM?gymBg:background))(t,th)}</g>`;
  s+=sc.draw(t,t-sc.s);
  s+=header(th,sc.label?G(0,0,1,1,''):'');
  if(sc.label){const k=eo(P(t,sc.s+0.05,0.4));s+=`<g opacity="${f(k)}" transform="translate(${f((1-k)*-30)},0)"><text x="70" y="232" font-family="JB" font-weight="800" font-size="30" fill="${th.light?K.OL:K.WHITE}">${sc.label}</text></g>`;}
  return s;
}
const DEFS=`<defs>
<linearGradient id="tank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${(window.KAOS||{}).a||'#EA4A33'}"/><stop offset=".65" stop-color="${(window.KAOS||{}).b||'#D93D2A'}"/><stop offset="1" stop-color="${(window.KAOS||{}).c||'#A82B1C'}"/></linearGradient>
<radialGradient id="glowL"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="glowD"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="doorlight" cx=".5" cy=".55"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#F2B640" stop-opacity=".4"/></radialGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".0"/><stop offset=".08" stop-color="#000" stop-opacity=".10"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<pattern id="dotsD" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="22" cy="22" r="2.4" fill="#1E1A18" opacity=".12"/></pattern>
<pattern id="dotsL" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="22" cy="22" r="2.4" fill="#fff" opacity=".1"/></pattern>
<clipPath id="lensclip"><path d="M-150,0 C-110,-96 110,-96 150,0 C110,96 -110,96 -150,0Z"/></clipPath>
${typeof GYMDEFS!=='undefined'?GYMDEFS:''}${typeof LATARDEFS!=='undefined'?LATARDEFS:''}</defs>`;
function renderFrame(t){
  const i=sceneAt(t+TRPRE);
  let svg='';
  const sStart=SC[i].s-TRPRE;
  const tk=i>0?eio(P(t,sStart,TR)):1;
  if(i>0&&tk<1){
    const pk=tk;
    svg+=`<g transform="translate(540,900) scale(${f(1-0.06*pk)}) translate(-540,-900)" opacity="${f(1-0.3*pk)}">${drawScene(i-1,t)}</g>`;
    const R=tk*1900;
    svg+=`<clipPath id="wipe"><circle cx="540" cy="900" r="${f(R)}"/></clipPath><g clip-path="url(#wipe)">${drawScene(i,t)}</g>`;
    svg+=`<circle cx="540" cy="900" r="${f(R)}" fill="none" stroke="${K.OL}" stroke-width="${f(18*(1-tk))}"/>`;
  } else svg+=drawScene(i,t);
  document.getElementById('svg').innerHTML=DEFS+svg;
  const capTh=TH[SC[sceneAt(t)].th];
  document.getElementById('capwrap').innerHTML=captionHTML(t,capTh);
  // kalimat kepanjangan (mis. "sembilan puluh sembilan ribu"): kecilin hurufnya biar nggak keluar layar
  const cap=document.querySelector('#capwrap .cap');if(cap){let fs=parseFloat(getComputedStyle(cap).fontSize);for(let n=0;n<14&&cap.scrollWidth>cap.clientWidth+1;n++){fs*=0.95;cap.style.fontSize=fs+'px';}}
}
