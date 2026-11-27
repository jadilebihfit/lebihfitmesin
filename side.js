// ===== Side-view bench press on smith machine =====
const SB={S:[445,985], K:0.75, railX:470, top:705, chest:905};
function ik(S,H,L1,L2){
  const dx=H[0]-S[0],dy=H[1]-S[1];let d=Math.hypot(dx,dy);d=Math.min(d,L1+L2-0.5);
  const a=Math.atan2(dy,dx), c=C((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1), b=Math.acos(c);
  const ang=a+b; // elbow on the +x/down side
  return [S[0]+L1*Math.cos(ang),S[1]+L1*Math.sin(ang)];
}
function rotFor(u){return Math.atan2(-u[0],u[1])*180/Math.PI;}
function smithSide(o){ // frame behind
  const hooks=[];for(let y=620;y<=1180;y+=80)hooks.push(y);
  let s=`<g>`;
  s+=`<rect x="190" y="460" width="30" height="815" fill="#3B3F42" stroke="${K.OL}" stroke-width="7"/><rect x="960" y="460" width="30" height="815" fill="#3B3F42" stroke="${K.OL}" stroke-width="7"/>`;
  s+=`<rect x="170" y="440" width="840" height="34" rx="8" fill="#4A4F53" stroke="${K.OL}" stroke-width="7"/>`;
  s+=`<rect x="150" y="1262" width="890" height="22" rx="8" fill="#2E3235" stroke="${K.OL}" stroke-width="6"/>`;
  s+=`<rect x="${SB.railX-24}" y="474" width="14" height="790" fill="#9AA1A6" stroke="${K.OL}" stroke-width="5"/><rect x="${SB.railX+10}" y="474" width="14" height="790" fill="#9AA1A6" stroke="${K.OL}" stroke-width="5"/>`;
  hooks.forEach(y=>{s+=`<rect x="${SB.railX+24}" y="${y}" width="22" height="12" rx="3" fill="${K.YL}" stroke="${K.OL}" stroke-width="4"/>`;});
  return s+'</g>';
}
function sideHead(expr,t,look=[0.5,-1]){
  // face points up (-y), crown to the left (-x), chin to the right
  let s='';
  { // spiky hair around crown (left side), spikes outward
    const cx=318,cy=1032;let p='';const n=9;
    for(let i=0;i<=n;i++){const a=(105+i*(150/n))*Math.PI/180;const r1=72,r2=i%2?150:118;
      const ax=cx+r1*Math.cos(a),ay=cy-r1*Math.sin(a);const bx=cx+r2*Math.cos(a+0.08),by=cy-r2*Math.sin(a+0.08);
      p+=(i?' L':'M')+ax.toFixed(0)+','+ay.toFixed(0)+' L'+bx.toFixed(0)+','+by.toFixed(0);}
    p+=` L${cx-20},${cy+70} L${cx+10},${cy}Z`;
    s+=`<path d="${p}" fill="${K.HR}" stroke="${K.OL}" stroke-width="6" stroke-linejoin="round"/>`;
    s+=`<path d="M250,990 Q215,975 196,950 M240,1032 Q205,1032 180,1020 M250,1070 Q220,1090 200,1110" fill="none" stroke="${K.HS}" stroke-width="6" stroke-linecap="round"/>`;
  }
  s+=`<path d="M260,965 C300,940 370,945 398,985 C416,1012 412,1060 380,1090 C350,1110 290,1110 262,1085 C236,1060 236,990 260,965Z" fill="${K.SK}" stroke="${K.OL}" stroke-width="7"/>`;
  // headband across forehead (vertical band near crown side)
  s+=`<path d="M268,958 Q252,1030 270,1104 L294,1104 Q278,1030 294,952Z" fill="${K.RD}" stroke="${K.OL}" stroke-width="6" stroke-linejoin="round"/>`;
  // eye (top side)
  const bl=blinkF(t,0.7);
  s+=`<g transform="translate(345,990) scale(1,${f(bl)})"><circle r="24" fill="#fff" stroke="${K.OL}" stroke-width="6"/><circle cx="${f(look[0]*7)}" cy="${f(look[1]*7)}" r="11" fill="${K.OL}"/><circle cx="${f(look[0]*7-4)}" cy="${f(look[1]*7-4)}" r="4" fill="#fff"/></g>`;
  const by=expr==='strain'?10:0;
  s+=`<path d="M318,${958+by} Q345,${948-by} 372,${962+by}" fill="none" stroke="${K.OL}" stroke-width="11" stroke-linecap="round"/>`;
  // nose bump + mouth on right-top edge
  s+=`<path d="M392,975 Q414,985 402,1000" fill="${K.SK}" stroke="${K.OL}" stroke-width="6" stroke-linecap="round"/>`;
  if(expr==='strain') s+=`<rect x="384" y="1012" width="24" height="34" rx="8" fill="#fff" stroke="${K.OL}" stroke-width="5"/><path d="M384,1029 L408,1029" stroke="${K.OL}" stroke-width="3"/>`;
  else if(expr==='worried') s+=`<ellipse cx="398" cy="1030" rx="9" ry="12" fill="#4A1C1C" stroke="${K.OL}" stroke-width="5"/>`;
  else s+=`<path d="M392,1012 Q410,1030 394,1050" fill="#4A1C1C" stroke="${K.OL}" stroke-width="5"/>`;
  s+=`<ellipse cx="372" cy="1040" rx="16" ry="10" fill="${K.CH}" opacity=".7"/>`;
  return s;
}
// o: {t, bar (0=chest,1=top), expr, stopY, benchDX, pulses, hookBar, plateCol, look, showLeg}
function benchPress(o){
  const t=o.t||0, k=SB.K;
  const barY=L(SB.chest,SB.top,C(o.bar??1));
  const H=[SB.railX,barY];
  let s=smithSide(o);
  const bdx=o.benchDX||0;
  let body='';
  // bench
  body+=`<g transform="translate(${f(bdx)},0)"><rect x="300" y="1112" width="22" height="158" fill="#2E3235" stroke="${K.OL}" stroke-width="6"/><rect x="700" y="1112" width="22" height="158" fill="#2E3235" stroke="${K.OL}" stroke-width="6"/><rect x="270" y="1252" width="490" height="18" rx="6" fill="#2E3235" stroke="${K.OL}" stroke-width="6"/><rect x="240" y="1086" width="540" height="40" rx="14" fill="${K.TEAL}" stroke="${K.OL}" stroke-width="7"/><rect x="260" y="1092" width="200" height="8" rx="4" fill="#fff" opacity=".2"/></g>`;
  // legs: thigh to knee up, shin down, foot on floor
  body+=`<path d="M640,1030 L820,955 L850,985 L700,1088Z" fill="#26413F" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/>`;
  body+=`<path d="M812,950 C840,1040 846,1150 850,1238 L898,1238 C896,1150 884,1040 862,968Z" fill="${K.SK}" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M842,1010 Q860,1060 852,1120" fill="none" stroke="${K.SKD}" stroke-width="5" stroke-linecap="round"/>`;
  body+=`<path d="M838,1232 L906,1232 Q960,1236 962,1266 L834,1266Z" fill="${K.WHITE}" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M850,1250 L950,1250" stroke="${K.RD}" stroke-width="6"/>`;
  // torso (side)
  body+=`<path d="M370,1092 L700,1092 L700,1040 C660,1022 610,1018 568,1012 C528,1000 506,960 456,958 C418,958 392,976 378,1004 Z" fill="url(#tank)" stroke="${K.OL}" stroke-width="7.5" stroke-linejoin="round"/>`;
  body+=`<path d="M458,975 C500,978 520,1000 540,1014" fill="none" stroke="#F77A62" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;
  body+=`<path d="M600,1040 h22 v20 h20 v22 h-20 v20 h-22 v-20 h-20 v-22 h20Z" transform="translate(0,-24) scale(1)" fill="${K.YL}" stroke="${K.OL}" stroke-width="5"/>`;
  body+=`<path d="M380,1000 C366,1010 360,1060 372,1092 L400,1092 L404,1000Z" fill="${K.SK}" stroke="${K.OL}" stroke-width="6"/>`; // neck/trap
  body+=sideHead(o.expr||'smile',t,o.look);
  s+=body;
  // plate behind arm
  const pc=o.plateCol||K.RD;
  s+=`<g transform="translate(${H[0]},${f(H[1])})"><circle r="112" fill="${K.OL}"/><circle r="104" fill="${pc}"/><circle r="80" fill="none" stroke="#fff" stroke-width="4" opacity=".35"/><circle r="70" fill="${mix(pc,K.OL,0.2)}" stroke="${K.OL}" stroke-width="5"/><circle r="22" fill="#9AA1A6" stroke="${K.OL}" stroke-width="6"/><circle cx="-34" cy="-60" r="12" fill="#fff" opacity=".25"/></g>`;
  // safety stopper
  if(o.stopY!=null&&o.stopA>0){s+=G(0,0,1,o.stopA,`<rect x="${SB.railX-130}" y="${o.stopY}" width="260" height="22" rx="8" fill="${K.YL}" stroke="${K.OL}" stroke-width="6"/><rect x="${SB.railX-130}" y="${o.stopY}" width="40" height="22" rx="6" fill="${K.RD}" stroke="${K.OL}" stroke-width="5"/>`);}
  // arm via IK, reusing muscular arm
  const S=SB.S, E=ik(S,H,180*k,186*k);
  const a1=rotFor([E[0]-S[0],E[1]-S[1]]), a2=rotFor([H[0]-E[0],H[1]-E[1]])-a1;
  s+=`<g transform="translate(${S[0]},${S[1]}) scale(${k})">${arm(a1,a2,{flex:0.6})}</g>`;
  // pulses
  (o.pulses||[]).forEach(p=>{if(p.a<=0)return;const ph=(t*1.6)%1;s+=`<circle cx="${p.x}" cy="${p.y}" r="${f(26+ph*60)}" fill="none" stroke="${p.c||'#FF3B2F'}" stroke-width="8" opacity="${f(p.a*(1-ph))}"/><circle cx="${p.x}" cy="${p.y}" r="22" fill="${p.c||'#FF3B2F'}" stroke="#fff" stroke-width="5" opacity="${f(p.a)}"/>`;});
  return s;
}
// frontal smith machine diagram
function smithFront(t,barY,o={}){
  let s=`<rect x="-330" y="-420" width="40" height="820" fill="#3B3F42" stroke="${K.OL}" stroke-width="7"/><rect x="290" y="-420" width="40" height="820" fill="#3B3F42" stroke="${K.OL}" stroke-width="7"/>`;
  s+=`<rect x="-360" y="-450" width="720" height="40" rx="8" fill="#4A4F53" stroke="${K.OL}" stroke-width="7"/><rect x="-380" y="395" width="760" height="26" rx="8" fill="#2E3235" stroke="${K.OL}" stroke-width="6"/>`;
  [-1,1].forEach(d=>{s+=`<rect x="${d*230-8}" y="-410" width="16" height="805" fill="#9AA1A6" stroke="${K.OL}" stroke-width="5"/>`;for(let y=-330;y<=330;y+=90)s+=`<rect x="${d>0?238:-260}" y="${y}" width="22" height="12" rx="3" fill="${K.YL}" stroke="${K.OL}" stroke-width="4"/>`;});
  const rg=o.railGlow||0, hg=o.hookGlow||0;
  if(rg>0)[-1,1].forEach(d=>{s+=`<rect x="${d*230-14}" y="-410" width="28" height="805" rx="10" fill="none" stroke="${K.YL}" stroke-width="8" opacity="${f(rg*(0.6+0.4*Math.sin(t*6)))}"/>`;});
  s+=`<rect x="-420" y="${f(barY-12)}" width="840" height="24" rx="8" fill="#7A746D" stroke="${K.OL}" stroke-width="7"/>`;
  [-1,1].forEach(d=>{s+=G(d*330,barY,1,1,plate(200,46,K.RD,'20'))+G(d*378,barY,1,1,plate(160,40,K.BLU,''));s+=`<rect x="${d*230-16}" y="${f(barY-22)}" width="32" height="44" rx="6" fill="#55595C" stroke="${K.OL}" stroke-width="5"/>`;
    if(hg>0)s+=`<circle cx="${d*230}" cy="${f(barY)}" r="${f(40+10*Math.sin(t*6))}" fill="none" stroke="${K.YL}" stroke-width="8" opacity="${f(hg)}"/>`;});
  return s;
}
// top-down elbow angle diagram
function elbowCard(t,deg,ok,k=1){
  const A=deg*Math.PI/180*k;
  let s=card(-160,-190,320,380,{bg:K.WHITE});
  s+=`<rect x="-46" y="-110" width="92" height="190" rx="30" fill="${K.SK}" stroke="${K.OL}" stroke-width="6"/><circle cy="-140" r="38" fill="${K.SK}" stroke="${K.OL}" stroke-width="6"/><path d="M-36,-162 Q0,-196 36,-162" fill="${K.HR}" stroke="${K.OL}" stroke-width="5"/>`;
  [-1,1].forEach(dd=>{const x0=dd*42,y0=-90;const x1=x0+dd*110*Math.sin(A),y1=y0+110*Math.cos(A);
    s+=`<path d="M${x0},${y0} L${f(x1)},${f(y1)}" stroke="${K.OL}" stroke-width="30" stroke-linecap="round"/><path d="M${x0},${y0} L${f(x1)},${f(y1)}" stroke="${K.SK}" stroke-width="18" stroke-linecap="round"/>`;
    const r=54;s+=`<path d="M${x0},${y0+r} A${r},${r} 0 0 ${dd>0?0:1} ${f(x0+dd*r*Math.sin(A))},${f(y0+r*Math.cos(A))}" fill="none" stroke="${ok?K.GRN:K.RD}" stroke-width="7"/>`;});
  s+=`<rect x="-210" y="-58" width="420" height="16" rx="8" fill="#7A746D" stroke="${K.OL}" stroke-width="5" opacity=".0"/>`;
  s+=`<text y="150" text-anchor="middle" font-family="AN" font-size="56" fill="${ok?K.GRN:K.RD}">${Math.round(deg*k)}° ${ok?'✓':'✗'}</text>`;
  return s;
}
function card(x0,y0,w,h,o={}){return `<rect x="${x0+7}" y="${y0+8}" width="${w}" height="${h}" rx="20" fill="${K.OL}"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="20" fill="${o.bg||K.WHITE}" stroke="${K.OL}" stroke-width="6"/>`;}
function bookmark(){return `<path d="M-50,-70 L50,-70 L50,80 L0,42 L-50,80Z" fill="${K.YL}" stroke="${K.OL}" stroke-width="8" stroke-linejoin="round"/>`;}

function lockIcon(closed){
  const sy=L(-26,0,closed);
  return `<path d="M-30,${f(-10+sy)} L-30,${f(-48+sy)} Q-30,${f(-82+sy)} 0,${f(-82+sy)} Q30,${f(-82+sy)} 30,${f(-48+sy)} L30,${f(-10+sy)}" fill="none" stroke="${K.OL}" stroke-width="16" stroke-linecap="round"/>`+
   `<rect x="-52" y="-24" width="104" height="86" rx="16" fill="${K.YL}" stroke="${K.OL}" stroke-width="7"/><circle cy="12" r="11" fill="${K.OL}"/><rect x="-4" y="14" width="8" height="24" fill="${K.OL}"/>`;
}
function curlCycle(t,t0,per){const ph=(((t-t0)/per)%1+1)%1;return sine(ph<0.5?ph*2:2-ph*2);}
