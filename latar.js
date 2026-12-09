// ===== LATAR kontekstual (dipakai video iklan) =====
// Background per scene sesuai isi naskah (rumah, dapur, warteg, mall, kafe, kantor, pasar, meja makan, 4 jenis gym)
// + kaos Bangfit beda per video. Aktif kalau page ngeset window.LATAR = {scene:['dapur','gym2',...], def:'gym1'}
// dan (opsional) window.KAOS = {a,b,c,hi,logo,motif,lengan}. Tanpa itu, video lama tetap pakai gymBg biasa.
const _px=t=>k=>Math.sin(t*0.35)*k;
const _R=(x,y,w,h,fill,rx=0,ex='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" ${ex}/>`;
const _OLs=(w=5)=>`stroke="${K.OL}" stroke-width="${w}" stroke-linejoin="round"`;
// dinding diwarnai campuran warna tempat + warna tema scene (biar caption tetap nyambung)
function _dinding(th,col,k=0.55){return mix(th.base,col,k);}
function _lantai(t,th,jenis,col){
  const Y=WALLY; let s=`<rect y="${Y}" width="1080" height="${1920-Y}" fill="${col}"/>`;
  const l2=mix(col,K.OL,0.16);
  s+=`<rect y="${Y}" width="1080" height="14" fill="${mix(col,K.OL,0.35)}"/>`;
  const vx=540,vy=640;
  if(jenis==='kayu'||jenis==='keramik'){
    const step=jenis==='kayu'?130:170;
    for(let X=-1600;X<=2700;X+=step){const x0=vx+(X-vx)*(Y-vy)/(1920-vy);s+=`<path d="M${f(x0)},${Y} L${X},1920" stroke="${l2}" stroke-width="3"/>`;}
    const n=jenis==='kayu'?9:6;
    for(let k=1;k<n;k++){const y=Y+Math.pow(k/n,1.7)*(1920-Y);s+=`<path d="M0,${f(y)} L1080,${f(y)}" stroke="${l2}" stroke-width="${jenis==='kayu'?2:3}" opacity=".7"/>`;}
  } else if(jenis==='karpet'){
    s+=`<path d="M160,1240 L920,1240 L1080,1700 L0,1700Z" fill="${mix(col,K.RD,0.35)}" opacity=".7"/><path d="M200,1260 L880,1260 L1010,1660 L70,1660Z" fill="none" stroke="${mix(col,'#ffffff',0.4)}" stroke-width="6" stroke-dasharray="18 12" opacity=".5"/>`;
  } else if(jenis==='beton'){
    const r=rng(5);for(let i=0;i<40;i++){s+=`<circle cx="${f(r()*1080)}" cy="${f(Y+30+r()*700)}" r="${f(2+r()*5)}" fill="${l2}" opacity=".5"/>`;}
    s+=`<path d="M0,1500 L1080,1440 M300,${Y} L120,1920 M780,${Y} L960,1920" stroke="${l2}" stroke-width="3" opacity=".6"/>`;
  }
  return s;
}
function _akhir(t,th,o={}){
  let s=`<ellipse cx="540" cy="900" rx="560" ry="640" fill="url(#${th.light?'glowL':'glowD'})" opacity=".8"/>`;
  if(o.fore) s+=`<g filter="url(#dof)" transform="translate(${f(_px(t)(-34))},0)">${o.fore}</g>`;
  return s+`<rect width="1080" height="1920" fill="url(#vig)"/>`;
}
function _haze(th,op){return `<rect y="0" width="1080" height="${WALLY}" fill="${th.base}" opacity="${op??(th.light?0.26:0.2)}"/>`;}
function _jendela(x,y,w,h,th,eq,o={}){ // jendela + langit + gedung
  let s=_R(x-12,y-12,w+24,h+24,eq,10)+`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sky${o.malam?'D':(th.light?'L':'D')})"/>`;
  const r=rng(x*3+y);s+=`<g opacity=".5" fill="${mix(th.base,K.OL,0.3)}">`;
  for(let k=0;k<5;k++){const bw=w/6+r()*w/8,bh=h*0.25+r()*h*0.5;s+=_R(x+k*w/5,y+h-bh,bw,bh,mix(th.base,K.OL,0.3));}
  s+=`</g><path d="M${x+w/2},${y} L${x+w/2},${y+h} M${x},${y+h/2} L${x+w},${y+h/2}" stroke="${eq}" stroke-width="10"/>`;
  return s;
}
function _lampu(x,y,col='#FFF6DC',t=0){return `<path d="M${x},0 L${x},${y-30}" stroke="${K.OL}" stroke-width="4" opacity=".5"/><path d="M${x-50},${y} L${x-28},${y-34} L${x+28},${y-34} L${x+50},${y}Z" fill="${mix(col,K.OL,0.5)}"/><ellipse cx="${x}" cy="${y+4}" rx="40" ry="10" fill="${col}"/><path d="M${x-50},${y} L${x+50},${y} L${x+200},${y+460} L${x-200},${y+460}Z" fill="url(#beam)" opacity="${f(0.3+0.05*Math.sin(t*1.3+x))}"/>`;}
function _tanaman(x,y,eq,g){return `<g transform="translate(${x},${y})"><path d="M-26,0 L-32,-60 L32,-60 L26,0Z" fill="${eq}"/>`+[-40,-15,10,35].map((a,i)=>`<path d="M0,-58 Q${a*1.6},${-120-i*14} ${a*2.2},${-150-i*10}" fill="none" stroke="${g}" stroke-width="14" stroke-linecap="round"/>`).join('')+`</g>`;}
function _papan(x,y,w,h,txt,bg,fg,size){return _R(x-w/2,y-h/2,w,h,bg,12,_OLs(6))+`<text x="${x}" y="${y+size*0.36}" text-anchor="middle" font-family="LG" font-size="${size}" fill="${fg}" stroke="${K.OL}" stroke-width="${size*0.06}" paint-order="stroke" letter-spacing="3">${txt}</text>`;}
function _piring(x,y,r,isi){return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*0.32}" fill="#F4F1EA" stroke="${K.OL}" stroke-width="4"/>`+(isi?`<ellipse cx="${x}" cy="${y-r*0.08}" rx="${r*0.62}" ry="${r*0.2}" fill="${isi}"/>`:'');}
function _mangkok(x,y,r,isi){return `<path d="M${x-r},${y} Q${x},${y+r*1.1} ${x+r},${y}Z" fill="#F4F1EA" stroke="${K.OL}" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*0.25}" fill="${isi||'#F4F1EA'}" stroke="${K.OL}" stroke-width="4"/>`;}
function _gelas(x,y,isi,tutup){return `<path d="M${x-22},${y-70} L${x+22},${y-70} L${x+17},${y} L${x-17},${y}Z" fill="${isi}" stroke="${K.OL}" stroke-width="4"/>`+(tutup?`<path d="M${x-25},${y-70} Q${x},${y-92} ${x+25},${y-70}Z" fill="#F4F1EA" stroke="${K.OL}" stroke-width="4"/><path d="M${x+6},${y-86} L${x+14},${y-118}" stroke="${K.OL}" stroke-width="5"/>`:'')+`<rect x="${x-17}" y="${y-48}" width="34" height="16" fill="#F4F1EA" opacity=".75"/>`;}

// ---------------- GYM variasi (gym1 = gymBg asli) ----------------
function gym2Bg(t,th){ // gym industrial: bata, neon, platform deadlift, rantai
  const px=_px(t), w=_dinding(th,'#7A3B2E',0.5), eq=mix(w,K.OL,0.55), eq2=mix(w,K.OL,0.4);
  let s=_R(0,0,1080,1920,w)+`<rect width="1080" height="${WALLY}" fill="url(#bata)" opacity=".55"/>`;
  s+=_R(0,0,1080,170,mix(w,K.OL,0.6));
  for(let x=-40;x<1100;x+=160)s+=`<path d="M${x},40 L${x+80},170" stroke="${mix(w,K.OL,0.75)}" stroke-width="10"/>`;
  s+=_R(0,160,1080,14,mix(w,K.OL,0.7));
  // neon
  const nk=0.75+0.25*Math.sin(t*7)*Math.sin(t*2.3);
  s+=`<g transform="translate(${f(780+px(6))},250)"><text text-anchor="middle" font-family="LG" font-size="62" fill="none" stroke="#3FF2D0" stroke-width="12" opacity="${f(0.25*nk)}">NO EXCUSE</text><text text-anchor="middle" font-family="LG" font-size="62" fill="#C8FFF3" stroke="#3FF2D0" stroke-width="5" opacity="${f(0.9*nk)}">NO EXCUSE</text></g>`;
  let e=`<g transform="translate(${f(px(14))},0)">`;
  // rak barbel vertikal kiri
  e+=_R(40,620,24,560,eq)+_R(200,620,24,560,eq)+_R(30,1160,210,20,eq);
  for(let k=0;k<5;k++)e+=_R(70,650+k*100,120,14,eq2,5)+`<circle cx="76" cy="${657+k*100}" r="26" fill="${eq2}"/><circle cx="184" cy="${657+k*100}" r="26" fill="${eq2}"/>`;
  // rantai + samsak
  e+=`<path d="M880,174 L880,520" stroke="${eq}" stroke-width="8" stroke-dasharray="14 8"/><rect x="820" y="520" width="120" height="380" rx="50" fill="${mix(w,'#1A1A1A',0.6)}" stroke="${K.OL}" stroke-width="5" transform="rotate(${f(Math.sin(t*1.2)*3)},880,520)"/>`;
  // ban besar + battle rope
  e+=`<ellipse cx="760" cy="1150" rx="130" ry="46" fill="${mix(K.OL,w,0.1)}"/><ellipse cx="760" cy="1150" rx="70" ry="22" fill="${eq2}"/>`;
  e+=`<path d="M300,1170 Q360,${f(1120+Math.sin(t*6)*30)} 420,1160 Q480,${f(1190-Math.sin(t*6)*30)} 560,1165" fill="none" stroke="${mix(w,'#1E1A18',0.4)}" stroke-width="16" stroke-linecap="round"/>`;
  e+=`</g>`;
  s+=e+_haze(th,0.18);
  // lantai karet hitam + platform kayu
  s+=_lantai(t,th,'beton',mix('#2C2B2B',th.base,0.2));
  s+=`<path d="M250,1215 L830,1215 L960,1460 L120,1460Z" fill="${mix('#B07A45',th.base,0.2)}"/><path d="M400,1215 L360,1460 M680,1215 L720,1460" stroke="${mix('#2C2B2B',th.base,0.2)}" stroke-width="40"/>`;
  return s+_akhir(t,th,{fore:`<g transform="translate(150,1800) scale(2.2)"><circle r="60" fill="${mix(K.OL,th.base,0.15)}"/><circle r="16" fill="${mix(K.OL,th.base,0.4)}"/></g><g transform="translate(960,1820) rotate(14) scale(1.8)">${dumbbell(1,mix(K.OL,th.base,0.15))}</g>`});
}
function gym3Bg(t,th){ // gym modern: dinding cermin, cable machine, treadmill, lampu panel
  const px=_px(t), w=_dinding(th,'#D9DEE3',0.55), eq=mix(w,K.OL,0.5), eq2=mix(w,K.OL,0.35);
  let s=_R(0,0,1080,1920,w);
  // panel lampu putih langit-langit
  s+=_R(0,0,1080,150,mix(w,'#ffffff',0.3));
  for(let x=60;x<1080;x+=250)s+=_R(x,50,180,30,'#FFFFFF',15,`opacity=".95"`);
  // cermin besar
  s+=_R(60,260,960,700,mix(w,'#9FC7D6',0.5),6,_OLs(4))+`<path d="M${f(200+((t*60)%900))},260 L${f(280+((t*60)%900))},260 L${f(160+((t*60)%900))},960 L${f(80+((t*60)%900))},960Z" fill="#fff" opacity=".18"/>`;
  for(let x=300;x<1020;x+=240)s+=`<path d="M${x},260 L${x},960" stroke="${eq2}" stroke-width="6"/>`;
  let e=`<g transform="translate(${f(px(14))},0)">`;
  // cable machine kiri
  e+=_R(60,420,30,760,eq)+_R(240,420,30,760,eq)+_R(60,410,210,30,eq)+_R(110,560,110,240,eq2,10)+`<path d="M165,440 L165,560 M120,800 L80,1000" stroke="${K.OL}" stroke-width="4" opacity=".6"/>`;
  // treadmill kanan
  e+=`<path d="M760,1180 L1060,1180 L1040,1120 L800,1120Z" fill="${eq}"/><path d="M1000,1120 L960,860 L1000,850 L1040,1120Z" fill="${eq2}"/>`+_R(930,820,120,60,eq,10)+_R(950,835,80,30,'#3FA9F5',6,'opacity=".8"');
  // rak bola medis
  e+=_R(560,1040,180,14,eq)+[580,630,680].map((x,i)=>`<circle cx="${x+10}" cy="1015" r="26" fill="${[K.YL,K.BLU,K.GRN][i]}" stroke="${K.OL}" stroke-width="4"/>`).join('');
  e+=`</g>`;
  s+=e+_haze(th);
  s+=_lantai(t,th,'keramik',mix('#8C8F94',th.base,0.25));
  s+=`<path d="M280,1215 L800,1215 L900,1420 L180,1420Z" fill="${mix(K.BLU,th.base,0.35)}" opacity=".55"/>`;
  return s+_akhir(t,th,{fore:`<g transform="translate(140,1820) scale(2)"><circle r="40" fill="${mix(K.YL,K.OL,0.3)}"/></g><g transform="translate(980,1830) rotate(-20) scale(1.9)">${dumbbell(1,mix(K.OL,th.base,0.15))}</g>`});
}
function gym4Bg(t,th){ // gym outdoor / rooftop calisthenics: langit, pull-up rig, kota
  const px=_px(t), sk=_dinding(th,'#7FC4E8',0.6), eq=mix(K.OL,th.base,0.25);
  let s=_R(0,0,1080,1920,sk);
  s+=`<circle cx="${f(820+px(8))}" cy="300" r="90" fill="#FFE7A3" opacity=".9"/>`;
  [[200,240],[650,180]].forEach(([x,y],i)=>s+=`<g transform="translate(${f(x+((t*14+i*300)%1300)-200)},${y})" fill="#fff" opacity=".8"><ellipse rx="90" ry="34"/><ellipse cx="60" cy="-20" rx="60" ry="36"/><ellipse cx="-50" cy="-10" rx="50" ry="28"/></g>`);
  // skyline
  const r=rng(41);for(let k=0;k<12;k++){const bw=60+r()*80,bh=180+r()*420,bx=k*95-20;s+=_R(bx,WALLY-60-bh,bw,bh+60,mix(sk,K.OL,0.25+r()*0.15));for(let j=0;j<5;j++)s+=_R(bx+12,WALLY-40-bh+j*60,14,20,'#FFF6DC','0','opacity=".35"');}
  s+=_haze(th,0.15);
  // pagar rooftop
  s+=_R(0,1060,1080,14,eq);for(let x=20;x<1080;x+=60)s+=_R(x,1060,8,120,eq);
  let e=`<g transform="translate(${f(px(14))},0)">`;
  // pull-up rig
  e+=_R(60,560,26,620,eq)+_R(380,560,26,620,eq)+_R(50,560,370,22,eq,8)+_R(860,700,26,480,eq)+_R(1040,700,26,480,eq)+_R(850,700,230,20,eq,8);
  e+=`<path d="M150,582 L150,700 M300,582 L300,700" stroke="${eq}" stroke-width="6"/><circle cx="150" cy="715" r="18" fill="none" stroke="${eq}" stroke-width="7"/><circle cx="300" cy="715" r="18" fill="none" stroke="${eq}" stroke-width="7"/>`;
  // parallel bars
  e+=_R(560,1020,260,16,eq,8)+_R(580,1036,14,140,eq)+_R(790,1036,14,140,eq);
  e+=`</g>`;
  s+=e;
  s+=_lantai(t,th,'keramik',mix('#6E9C6A',th.base,0.2));
  s+=`<path d="M260,1215 L820,1215 L930,1440 L150,1440Z" fill="${mix('#3D6B47',th.base,0.2)}" opacity=".6"/>`;
  return s+_akhir(t,th,{fore:`<g transform="translate(120,1800) scale(2)">${_tanaman(0,0,eq,mix(K.GRN,th.base,0.3))}</g><g transform="translate(970,1830) scale(2.1)"><path d="M-22,-50 Q0,-78 22,-50" fill="none" stroke="${eq}" stroke-width="12"/><circle cy="-10" r="40" fill="${eq}"/></g>`});
}

// ---------------- RUMAH (home workout) ----------------
function rumahBg(t,th){ // ruang tengah: pull-up bar di kusen pintu, matras, sofa, TV, jendela
  const px=_px(t), w=_dinding(th,'#E9D7B8',0.55), eq=mix(w,K.OL,0.5), eq2=mix(w,K.OL,0.32);
  let s=_R(0,0,1080,1920,w)+`<rect width="1080" height="${WALLY}" fill="url(#${th.light?'dotsD':'dotsL'})" opacity=".4"/>`;
  s+=_R(0,880,1080,300,mix(w,K.OL,0.1))+_R(0,872,1080,12,mix(w,'#ffffff',0.3));
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // kusen pintu + pull-up bar
  e+=_R(40,330,260,850,mix(w,K.OL,0.22))+_R(40,330,260,850,'none',0,`stroke="${eq}" stroke-width="22"`)+_R(70,360,200,820,mix(w,'#5B4636',0.45));
  e+=`<circle cx="240" cy="780" r="10" fill="${K.YL}"/>`;
  e+=_R(20,440,300,20,'#2A2A2E',10,_OLs(4))+_R(14,430,22,40,'#3A3A40',6)+_R(304,430,22,40,'#3A3A40',6);
  // jendela + tirai
  e+=_jendela(400,300,280,360,th,eq);
  e+=`<path d="M380,280 Q400,480 370,700 L410,700 Q430,480 420,280Z" fill="${mix(K.BLU,w,0.4)}"/><path d="M700,280 Q680,480 710,700 L670,700 Q650,480 660,280Z" fill="${mix(K.BLU,w,0.4)}"/>`;
  e+=`<path d="M370,280 L710,280" stroke="${eq}" stroke-width="10"/>`;
  // TV + rak kanan
  e+=_R(760,520,280,170,'#1B1B1F',10,_OLs(5))+_R(775,535,250,140,mix('#3E6FB0','#1B1B1F',0.4),4)+`<path d="M780,660 L${f(820+40*Math.sin(t))},600 L860,640 L920,560 L1010,640" fill="none" stroke="#9FD4FF" stroke-width="5" opacity=".6"/>`;
  e+=_R(740,700,320,22,eq)+_R(760,722,22,120,eq)+_R(1018,722,22,120,eq);
  e+=_tanaman(1000,1180,eq,mix(K.GRN,w,0.3));
  // sofa
  e+=`<path d="M560,980 L560,900 Q560,870 590,870 L1020,870 Q1050,870 1050,900 L1050,980Z" fill="${mix('#4F7A6B',w,0.25)}" stroke="${K.OL}" stroke-width="5"/>`+_R(540,960,530,110,mix('#4F7A6B',w,0.15),20,_OLs(5))+_R(560,1070,20,40,eq)+_R(1030,1070,20,40,eq);
  e+=`</g>`;
  s+=e+_haze(th);
  s+=_lantai(t,th,'keramik',mix('#E8DCC8',th.base,0.3));
  // matras yoga + dumbbell kecil + tali skipping
  s+=`<path d="M310,1220 L770,1220 L860,1440 L220,1440Z" fill="${mix('#7E5BEF',th.base,0.2)}"/><path d="M310,1220 L770,1220 L780,1244 L300,1244Z" fill="${mix('#7E5BEF','#ffffff',0.3)}"/>`;
  s+=`<g transform="translate(150,1270) scale(0.7)">${dumbbell(1,mix(K.BLU,K.OL,0.2))}</g><g transform="translate(950,1300) rotate(30) scale(0.6)">${dumbbell(1,mix(K.BLU,K.OL,0.2))}</g>`;
  return s+_akhir(t,th,{fore:`<g transform="translate(120,1810) scale(2.3)"><ellipse rx="60" ry="22" fill="${mix(K.OL,th.base,0.3)}"/><ellipse cy="-18" rx="50" ry="20" fill="${mix(K.OL,th.base,0.2)}"/></g><path d="M860,1700 Q980,1640 1080,1760" fill="none" stroke="${mix(K.OL,th.base,0.2)}" stroke-width="22"/>`});
}
function kamarBg(t,th){ // kamar: kasur, jam/alarm, meja kecil, matras roll, poster
  const px=_px(t), w=_dinding(th,'#B9C7E4',0.55), eq=mix(w,K.OL,0.5);
  let s=_R(0,0,1080,1920,w);
  for(let x=0;x<1080;x+=90)s+=_R(x,0,45,WALLY,mix(w,'#ffffff',0.12));
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // jendela malam
  e+=_jendela(380,280,320,330,th,eq,{malam:true})+`<circle cx="620" cy="350" r="34" fill="#FFF3C4" opacity=".9"/>`;
  // kasur kiri
  e+=_R(0,760,120,420,mix('#6B4E3A',w,0.2),10,_OLs(5))+_R(0,900,420,200,'#F4F1EA',16,_OLs(5))+_R(0,880,420,60,mix(K.BLU,w,0.3),16,_OLs(5))+_R(140,850,150,60,'#FFFFFF',26,_OLs(4))+_R(20,1100,24,80,eq)+_R(380,1100,24,80,eq);
  // nakas + jam weker
  e+=_R(450,960,140,220,mix('#8A6448',w,0.2),8,_OLs(5))+_R(460,1040,120,6,eq);
  const sh=Math.sin(t*14)*(Math.sin(t*0.9)>0.6?4:0);
  e+=`<g transform="translate(${f(520+sh)},905)"><circle r="46" fill="${K.RD}" stroke="${K.OL}" stroke-width="5"/><circle r="34" fill="#fff"/><path d="M0,0 L0,-24 M0,0 L16,8" stroke="${K.OL}" stroke-width="5" stroke-linecap="round"/><circle cx="-34" cy="-38" r="14" fill="${K.YL}" stroke="${K.OL}" stroke-width="4"/><circle cx="34" cy="-38" r="14" fill="${K.YL}" stroke="${K.OL}" stroke-width="4"/></g>`;
  // poster + lemari
  e+=_R(760,300,200,260,'#F4F1EA',6,_OLs(5))+`<g transform="translate(860,430) rotate(-20) scale(.9)">${dumbbell(1,K.RD)}</g>`;
  e+=_R(760,640,300,540,mix('#8A6448',w,0.3),8,_OLs(5))+`<path d="M910,640 L910,1180" stroke="${K.OL}" stroke-width="4"/><circle cx="890" cy="900" r="8" fill="${K.YL}"/><circle cx="930" cy="900" r="8" fill="${K.YL}"/>`;
  e+=`</g>`;
  s+=e+_haze(th);
  s+=_lantai(t,th,'kayu',mix('#B9895E',th.base,0.3));
  s+=_lantai(t,th,'karpet',mix('#B9895E',th.base,0.3)).replace(/^<rect[^>]*\/><rect[^>]*\/>/,'');
  s+=`<g transform="translate(870,1260)"><rect x="-120" y="-30" width="240" height="60" rx="30" fill="${mix('#3FBF9F',th.base,0.2)}" stroke="${K.OL}" stroke-width="4"/><ellipse cx="120" rx="20" ry="30" fill="${mix('#3FBF9F',K.OL,0.3)}"/></g>`;
  return s+_akhir(t,th,{fore:`<g transform="translate(140,1820) scale(2.2)"><rect x="-60" y="-40" width="120" height="70" rx="24" fill="${mix(K.OL,th.base,0.2)}"/></g>`});
}

// ---------------- DAPUR ----------------
function dapurBg(t,th){
  const px=_px(t), w=_dinding(th,'#F3EBD9',0.55), eq=mix(w,K.OL,0.5), kab=mix('#5E8C7A',th.base,0.25), top=mix('#E8E2D6',th.base,0.15);
  let s=_R(0,0,1080,1920,w)+`<rect y="560" width="1080" height="400" fill="url(#ubin)" opacity=".7"/>`;
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // kabinet atas
  e+=_R(30,200,1020,300,kab,8,_OLs(5));for(let x=30;x<1050;x+=255)e+=`<path d="M${x},200 L${x},500" stroke="${K.OL}" stroke-width="5"/><rect x="${x+110}" y="440" width="36" height="10" rx="5" fill="${K.YL}"/>`;
  // hood + kompor
  e+=`<path d="M560,500 L880,500 L820,620 L620,620Z" fill="${mix('#B9C0C6',th.base,0.2)}" stroke="${K.OL}" stroke-width="5"/>`;
  // meja dapur
  e+=_R(0,940,1080,30,top,4,_OLs(5))+_R(10,970,1060,210,kab,6,_OLs(5));for(let x=10;x<1070;x+=212)e+=`<path d="M${x},970 L${x},1180" stroke="${K.OL}" stroke-width="5"/><rect x="${x+90}" y="1000" width="36" height="10" rx="5" fill="${K.YL}"/>`;
  // wajan + panci uap
  e+=`<g transform="translate(720,920)"><ellipse rx="110" ry="24" fill="#2A2A2E" stroke="${K.OL}" stroke-width="5"/><path d="M110,-6 L230,-30" stroke="#2A2A2E" stroke-width="18" stroke-linecap="round"/><ellipse cy="-6" rx="80" ry="14" fill="${mix('#C8762E',th.base,0.1)}"/></g>`;
  for(let i=0;i<3;i++){const ph=((t*0.5+i/3)%1);e+=`<path d="M${700+i*30},${f(880-ph*200)} q-16,-30 0,-60 q16,-30 0,-60" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="${f(0.5*(1-ph))}"/>`;}
  e+=`<g transform="translate(940,880)"><rect x="-70" y="-60" width="140" height="120" rx="14" fill="${mix('#B9C0C6',th.base,0.1)}" stroke="${K.OL}" stroke-width="5"/><rect x="-80" y="-70" width="160" height="18" rx="9" fill="${mix('#B9C0C6',K.OL,0.3)}" stroke="${K.OL}" stroke-width="4"/></g>`;
  // talenan + sayur, rak bumbu
  e+=_R(80,905,240,30,'#C69060',8,_OLs(4))+`<circle cx="150" cy="890" r="26" fill="${K.RD}" stroke="${K.OL}" stroke-width="4"/><circle cx="210" cy="895" r="20" fill="${K.GRN}" stroke="${K.OL}" stroke-width="4"/><path d="M250,905 L300,860" stroke="${K.OL}" stroke-width="8" stroke-linecap="round"/>`;
  e+=_R(60,640,360,14,eq)+[90,150,210,270,330,390].map((x,i)=>_R(x-16,580,32,60,['#E2442F','#EBA92F','#3E9C6B','#8A5A3B','#F4F1EA','#E2442F'][i],6,_OLs(3))).join('');
  // rice cooker
  e+=`<g transform="translate(470,890)"><rect x="-60" y="-50" width="120" height="96" rx="40" fill="#F4F1EA" stroke="${K.OL}" stroke-width="5"/><rect x="-24" y="-6" width="48" height="16" rx="6" fill="${K.RD}"/></g>`;
  e+=`</g>`;
  s+=e+_haze(th,th.light?0.18:0.14);
  s+=_lantai(t,th,'keramik',mix('#D8CBB5',th.base,0.3));
  return s+_akhir(t,th,{fore:`<g transform="translate(130,1820) scale(2.2)">${_mangkok(0,0,60,mix(K.GRN,th.base,0.2))}</g><g transform="translate(960,1830) scale(2)"><rect x="-40" y="-90" width="80" height="100" rx="12" fill="${mix(K.OL,th.base,0.2)}"/></g>`});
}

// ---------------- WARTEG / RM PADANG ----------------
function _etalase(x,y,w,isi){ // etalase kaca + nampan lauk
  let s=_R(x,y,w,200,'#BFE3EE',8,`stroke="${K.OL}" stroke-width="6" opacity=".9"`)+_R(x,y+200,w,24,'#E8E2D6',4,_OLs(5));
  const n=isi.length, lw=(w-30)/n;
  isi.forEach((c,i)=>{s+=_R(x+15+i*lw+6,y+120,lw-12,60,'#F4F1EA',8,_OLs(3))+`<ellipse cx="${f(x+15+i*lw+lw/2)}" cy="${y+140}" rx="${f(lw/2-16)}" ry="18" fill="${c}"/>`;});
  isi.slice(0,Math.ceil(n/2)).forEach((c,i)=>{s+=_R(x+15+i*lw*2+6,y+30,lw*2-12,50,'#F4F1EA',8,_OLs(3))+`<ellipse cx="${f(x+15+i*lw*2+lw)}" cy="${y+48}" rx="${f(lw-20)}" ry="14" fill="${isi[(i+2)%n]}"/>`;});
  return s+`<path d="M${x+20},${y+10} L${x+80},${y+190}" stroke="#fff" stroke-width="10" opacity=".35"/>`;
}
function wartegBg(t,th,v='warteg'){
  const px=_px(t), P=v==='padang';
  const w=_dinding(th,P?'#E3B24A':'#7FBF8E',0.55), eq=mix(w,K.OL,0.5);
  let s=_R(0,0,1080,1920,w);
  s+=_R(0,0,1080,180,mix(w,K.OL,0.35));
  // papan nama
  s+=_papan(770,215,P?470:400,76,P?'RUMAH MAKAN PADANG':'WARTEG BAHARI',P?K.RD:'#2F7D4F','#FFF3C4',P?36:42);
  if(P) s+=`<path d="M545,180 L600,140 L655,180 M885,180 L940,140 L995,180" fill="none" stroke="${K.OL}" stroke-width="10"/>`; // atap gonjong
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // tumpukan piring (padang) / termos & kerupuk (warteg)
  if(P){for(let r=0;r<3;r++)for(let c=0;c<3-r;c++)e+=_piring(840+c*70+r*35,1000-r*40,40,['#8A3B1E','#E8A13A','#3E9C6B'][(r+c)%3]);}
  else{e+=_R(820,820,90,160,'#E2442F',20,_OLs(5))+`<g transform="translate(980,900)"><rect x="-60" y="-80" width="120" height="160" rx="16" fill="#BFE3EE" stroke="${K.OL}" stroke-width="5" opacity=".9"/>`+[...Array(6)].map((_,i)=>`<circle cx="${-30+(i%3)*30}" cy="${-40+Math.floor(i/3)*50}" r="18" fill="#F3D9A8" stroke="${K.OL}" stroke-width="3"/>`).join('')+`</g>`;}
  // etalase utama (agak ke kiri biar keliatan di samping Bangfit)
  e+=_etalase(40,700,700,P?['#7A2E14','#C8541E','#E8A13A','#3E9C6B','#B8361E']:['#C8762E','#3E9C6B','#E8C85A','#8A5A3B','#D9573A']);
  e+=_R(40,924,700,256,mix(w,K.OL,0.3),4,_OLs(5));
  // bangku panjang
  e+=_R(80,1090,620,24,mix('#8A5A3B',w,0.2),6,_OLs(4))+_R(110,1114,18,66,eq)+_R(650,1114,18,66,eq);
  e+=`</g>`;
  s+=e+_haze(th,th.light?0.2:0.15);
  s+=_lantai(t,th,'keramik',mix(P?'#E9D9B8':'#D9E3D8',th.base,0.3));
  s+=`<rect y="${WALLY+14}" width="1080" height="${1920-WALLY}" fill="url(#ubinL)" opacity=".35"/>`;
  return s+_akhir(t,th,{fore:`<g transform="translate(140,1820) scale(2.2)">${_piring(0,0,60,mix(K.RD,th.base,0.2))}</g><g transform="translate(960,1810) scale(2)">${_gelas(0,0,mix('#C8762E',th.base,0.2))}</g>`});
}
function padangBg(t,th){return wartegBg(t,th,'padang');}

// ---------------- MEJA MAKAN KELUARGA ----------------
function makanBg(t,th){
  const px=_px(t), w=_dinding(th,'#E7C9A9',0.55), eq=mix(w,K.OL,0.5), kayu=mix('#9A6A43',th.base,0.2);
  let s=_R(0,0,1080,1920,w)+_R(0,0,1080,WALLY,'url(#garisV)','0','opacity=".5"');
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // bingkai foto keluarga + jam
  [[110,330,180,140],[330,300,140,180]].forEach(([x,y,ww,hh])=>{e+=_R(x,y,ww,hh,kayu,6,_OLs(5))+_R(x+14,y+14,ww-28,hh-28,mix('#9FC7D6',w,0.3),3)+`<circle cx="${x+ww*0.35}" cy="${y+hh*0.55}" r="${hh*0.14}" fill="${K.SK}"/><circle cx="${x+ww*0.65}" cy="${y+hh*0.55}" r="${hh*0.12}" fill="${K.SK}"/>`;});
  e+=`<g transform="translate(860,360)"><circle r="70" fill="#F4F1EA" stroke="${K.OL}" stroke-width="7"/><path d="M0,0 L0,-44 M0,0 L${f(30*Math.cos(t*0.3))},${f(30*Math.sin(t*0.3))}" stroke="${K.OL}" stroke-width="6" stroke-linecap="round"/></g>`;
  // lemari pajangan kanan
  e+=_R(780,560,260,620,kayu,8,_OLs(5))+_R(800,580,220,280,mix('#BFE3EE',w,0.3),4)+[0,1].map(r=>[0,1,2].map(c=>_piring(840+c*70,700+r*120,26,null)).join('')).join('');
  // lampu gantung
  e+=_lampu(470,560,'#FFE7A3',t);
  // meja makan panjang + hidangan
  e+=`<path d="M60,960 L740,960 L790,1030 L10,1030Z" fill="${mix('#F4F1EA',th.base,0.1)}" stroke="${K.OL}" stroke-width="5"/>`+_R(10,1030,780,26,kayu,4,_OLs(5))+_R(60,1056,24,124,kayu)+_R(716,1056,24,124,kayu);
  e+=_mangkok(160,975,60,mix('#E8C85A','#C8762E',0.3))+_piring(320,990,70,'#7A2E14')+_mangkok(480,975,56,'#3E9C6B')+_piring(640,990,60,'#F4F1EA');
  e+=`<g transform="translate(390,950)"><path d="M-40,0 Q-46,-80 0,-90 Q46,-80 40,0Z" fill="#F4F1EA" stroke="${K.OL}" stroke-width="4"/></g>`;
  // kursi
  [120,600].forEach(x=>e+=_R(x,860,22,320,kayu)+_R(x+80,860,22,320,kayu)+_R(x,860,102,20,kayu));
  e+=`</g>`;
  s+=e+_haze(th);
  s+=_lantai(t,th,'kayu',mix('#C49A6C',th.base,0.3));
  return s+_akhir(t,th,{fore:`<g transform="translate(130,1820) scale(2.3)">${_gelas(0,0,mix('#E8A13A',th.base,0.2))}</g><g transform="translate(970,1810) scale(2.4)">${_piring(0,0,50,mix(K.GRN,th.base,0.3))}</g>`});
}

// ---------------- KAFE (kopi kekinian) ----------------
function kafeBg(t,th){
  const px=_px(t), w=_dinding(th,'#6B4A3A',0.5), eq=mix(w,K.OL,0.5), kayu=mix('#B9895E',th.base,0.2);
  let s=_R(0,0,1080,1920,w)+`<rect width="1080" height="${WALLY}" fill="url(#bata)" opacity=".35"/>`;
  // papan menu kapur
  s+=_R(600,180,420,200,'#22302A',10,`stroke="${kayu}" stroke-width="12"`)+`<text x="810" y="228" text-anchor="middle" font-family="LG" font-size="36" fill="#F4F1EA">MENU</text>`+['KOPI SUSU AREN','AMERICANO','BOBA BROWN SUGAR'].map((m,i)=>`<text x="630" y="${270+i*38}" font-family="JB" font-weight="800" font-size="22" fill="#F4F1EA" opacity=".85">${m}</text><text x="995" y="${270+i*38}" text-anchor="end" font-family="JB" font-weight="800" font-size="22" fill="${K.YL}">${[22,18,25][i]}K</text>`).join('');
  // neon cangkir
  const nk=0.8+0.2*Math.sin(t*5);
  s+=`<g transform="translate(150,640) scale(.8)" opacity="${f(nk)}"><path d="M-80,-40 L80,-40 L60,70 L-60,70Z" fill="none" stroke="#FFB36B" stroke-width="10"/><path d="M80,-10 Q130,-10 120,30 Q110,55 70,50" fill="none" stroke="#FFB36B" stroke-width="10"/><path d="M-30,-70 q-15,-25 0,-50 M10,-70 q-15,-25 0,-50" fill="none" stroke="#FFB36B" stroke-width="8"/></g>`;
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // lampu gantung
  [180,540,900].forEach(x=>e+=_lampu(x,200,'#FFD08A',t));
  // bar counter + mesin espresso + gelas
  e+=_R(0,880,1080,40,kayu,4,_OLs(5))+_R(0,920,1080,260,mix('#3A2A22',th.base,0.2),0,_OLs(5));
  for(let x=0;x<1080;x+=60)e+=`<path d="M${x},920 L${x},1180" stroke="${mix('#3A2A22','#ffffff',0.12)}" stroke-width="4"/>`;
  e+=`<g transform="translate(860,820)"><rect x="-110" y="-120" width="220" height="180" rx="16" fill="${mix('#B9C0C6',th.base,0.1)}" stroke="${K.OL}" stroke-width="5"/><rect x="-80" y="-90" width="160" height="40" rx="8" fill="#2A2A2E"/><circle cx="-40" cy="-70" r="10" fill="${K.RD}"/><circle cx="0" cy="-70" r="10" fill="${K.GRN}"/></g>`;
  e+=_gelas(120,880,'#C8955E',true)+_gelas(190,880,'#E8D2B0',true)+_gelas(260,880,'#8A5A3B',true);
  e+=`</g>`;
  s+=e+_haze(th,0.12);
  s+=_lantai(t,th,'kayu',mix('#8A6448',th.base,0.25));
  return s+_akhir(t,th,{fore:`<g transform="translate(140,1830) scale(2.4)">${_gelas(0,0,mix('#C8955E',th.base,0.2),true)}</g><g transform="translate(960,1820) scale(2.2)"><circle r="40" fill="${mix(K.OL,th.base,0.25)}"/></g>`});
}

// ---------------- MALL (food court) / RESTO JEPANG ----------------
function mallBg(t,th,v='mall'){
  const px=_px(t), J=v==='resto';
  const w=_dinding(th,J?'#D9C3A5':'#DDE3EA',0.55), eq=mix(w,K.OL,0.5);
  let s=_R(0,0,1080,1920,w);
  if(!J){
    // lantai atas mall + railing kaca + eskalator
    s+=_R(0,0,1080,140,mix(w,'#ffffff',0.3))+_R(0,140,1080,40,mix(w,K.OL,0.3))+_R(0,180,1080,90,'#BFE3EE','0','opacity=".55"')+`<path d="M0,180 L1080,180" stroke="${eq}" stroke-width="6"/>`;
    for(let x=40;x<1080;x+=120)s+=_R(x,180,6,90,eq);
    s+=`<path d="M-20,700 L320,320 L380,320 L40,700Z" fill="${mix(w,K.OL,0.3)}"/><path d="M-20,700 L320,320" stroke="${K.OL}" stroke-width="6"/>`;
    // deretan tenant
    const ten=[['BURGER','#E2442F'],['RAMEN','#2F2F35'],['AYAM','#EBA92F'],['KOPI','#5B3A29']];
    ten.forEach(([n,c],i)=>{const x=40+i*255;s+=_R(x,490,230,56,c,8,_OLs(5))+`<text x="${x+115}" y="531" text-anchor="middle" font-family="LG" font-size="34" fill="#FFF3C4">${n}</text>`+_R(x,546,230,250,mix(w,'#FFF6DC',0.4),0,_OLs(4))+_R(x+20,680,190,116,mix(c,w,0.5),4);});
    s+=_R(0,796,1080,20,eq);
  } else {
    // resto jepang: noren, lampion, rak kayu
    s+=_R(0,0,1080,200,mix('#5B3A29',w,0.3));
    s+=_R(360,200,660,80,'#1F2A44',0,_OLs(5))+[0,1,2].map(i=>_R(375+i*212,280,200,120,'#1F2A44',0,_OLs(4))).join('')+`<text x="690" y="258" text-anchor="middle" font-family="LG" font-size="46" fill="#F4F1EA" letter-spacing="8">JAPANESE BOWL</text>`;
    [140,940].forEach((x,i)=>s+=`<g transform="translate(${x},${f(460+Math.sin(t*1.5+i)*6)})"><path d="M0,-90 L0,-60" stroke="${K.OL}" stroke-width="4"/><ellipse rx="46" ry="62" fill="${K.RD}" stroke="${K.OL}" stroke-width="5"/><path d="M-46,0 L46,0 M-40,-30 L40,-30 M-40,30 L40,30" stroke="${K.OL}" stroke-width="3" opacity=".4"/></g>`);
    for(let x=0;x<1080;x+=40)s+=_R(x,520,20,240,mix('#B9895E',w,0.3));
  }
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // meja + kursi food court
  [[150,960],[880,980]].forEach(([x,y])=>{e+=`<ellipse cx="${x}" cy="${y}" rx="130" ry="30" fill="${J?mix('#8A5A3B',w,0.2):'#F4F1EA'}" stroke="${K.OL}" stroke-width="5"/>`+_R(x-10,y+20,20,180,eq)+_R(x-60,y+190,120,14,eq,6);
    e+=(J?_mangkok(x-40,y-10,40,'#E8A13A'):`<rect x="${x-70}" y="${y-30}" width="90" height="24" rx="6" fill="${K.RD}" stroke="${K.OL}" stroke-width="3"/>`)+_gelas(x+60,y-4,J?'#7A9A5A':'#2A2A2E',!J);
    [-170,170].forEach(d=>e+=_R(x+d-30,y-40,60,240,mix(J?'#5B3A29':K.YL,w,0.25),10,_OLs(4)));});
  e+=_tanaman(560,1180,eq,mix(K.GRN,w,0.3));
  e+=`</g>`;
  s+=e+_haze(th,th.light?0.22:0.15);
  s+=_lantai(t,th,'keramik',mix(J?'#B9895E':'#EDEAE4',th.base,0.3));
  s+=`<path d="M120,1230 L330,1230 L420,1560 L60,1560Z" fill="#FFFFFF" opacity=".12"/><path d="M760,1230 L960,1230 L1040,1560 L700,1560Z" fill="#FFFFFF" opacity=".12"/>`;
  return s+_akhir(t,th,{fore:`<g transform="translate(140,1830) scale(2.3)">${_gelas(0,0,mix('#2A2A2E',th.base,0.2),true)}</g><g transform="translate(960,1820) scale(2.2)"><rect x="-50" y="-70" width="100" height="90" rx="10" fill="${mix(K.RD,th.base,0.3)}"/><path d="M-30,-70 Q0,-110 30,-70" fill="none" stroke="${mix(K.RD,th.base,0.3)}" stroke-width="8"/></g>`});
}
function restoBg(t,th){return mallBg(t,th,'resto');}

// ---------------- KANTOR ----------------
function kantorBg(t,th){
  const px=_px(t), w=_dinding(th,'#C9D3DC',0.55), eq=mix(w,K.OL,0.5), mj=mix('#E8E2D6',th.base,0.15);
  let s=_R(0,0,1080,1920,w);
  s+=_R(0,0,1080,140,mix(w,'#ffffff',0.3));for(let x=60;x<1080;x+=250)s+=_R(x,50,180,26,'#FFFFFF',13);
  // jendela kaca gedung tinggi
  s+=_jendela(60,220,960,520,th,eq);
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // sekat kubikel + meja + monitor + kopi + tumpukan berkas
  e+=_R(0,780,1080,180,mix('#5E7A99',w,0.35),6,_OLs(5));
  e+=_R(0,940,1080,26,mj,4,_OLs(5))+_R(40,966,24,214,eq)+_R(1016,966,24,214,eq);
  [[200,760],[820,760]].forEach(([x,y],i)=>{e+=_R(x-120,y-60,240,150,'#1B1B1F',10,_OLs(5))+_R(x-108,y-48,216,126,mix('#3E6FB0','#1B1B1F',0.3),4)+_R(x-10,y+90,20,60,'#1B1B1F')+_R(x-60,y+146,120,12,'#1B1B1F',6);
    for(let k=0;k<4;k++)e+=_R(x-90,y-30+k*26,f(60+((k*53+i*31)%90)),12,'#9FD4FF',6,'opacity=".7"');});
  e+=_gelas(380,935,'#8A5A3B',true)+[0,1,2,3].map(k=>_R(560,900-k*18,160,16,['#F4F1EA','#EBA92F','#F4F1EA','#3E9C6B'][k],3,_OLs(3))).join('');
  e+=`<g transform="translate(960,640)"><rect x="-60" y="-80" width="120" height="160" rx="6" fill="#F4F1EA" stroke="${K.OL}" stroke-width="4"/><text y="-30" text-anchor="middle" font-family="JB" font-weight="800" font-size="24" fill="${K.RD}">DES</text><text y="40" text-anchor="middle" font-family="LG" font-size="70" fill="${K.OL}">6</text></g>`;
  e+=`</g>`;
  s+=e+_haze(th);
  s+=_lantai(t,th,'karpet',mix('#7D8794',th.base,0.3));
  s+=`<path d="M0,${WALLY} L1080,${WALLY}" stroke="${K.OL}" stroke-width="4" opacity=".3"/>`;
  return s+_akhir(t,th,{fore:`<g transform="translate(150,1800) scale(2.2)"><path d="M-60,40 L60,40 L50,-60 L-50,-60Z" fill="${mix(K.OL,th.base,0.25)}"/></g><g transform="translate(960,1830) scale(2.4)">${_tanaman(0,0,mix(K.OL,th.base,0.3),mix(K.GRN,th.base,0.4))}</g>`});
}

// ---------------- PASAR / MINIMARKET ----------------
function pasarBg(t,th){ // lapak pasar: terpal, keranjang telur, tempe, tahu, sayur, timbangan
  const px=_px(t), w=_dinding(th,'#D7C29A',0.5), eq=mix(w,K.OL,0.5);
  let s=_R(0,0,1080,1920,w);
  // terpal belang
  for(let i=0;i<12;i++)s+=`<path d="M${i*90},120 L${i*90+90},120 L${i*90+90},${f(260+Math.sin(t*1.2+i)*6)} Q${i*90+45},${f(300+Math.sin(t*1.2+i)*6)} ${i*90},${f(260+Math.sin(t*1.2+i)*6)}Z" fill="${i%2?'#2F6FB0':'#F4F1EA'}" stroke="${K.OL}" stroke-width="4"/>`;
  s+=_R(0,100,1080,24,eq);
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // meja lapak
  e+=_R(0,880,1080,30,mix('#8A5A3B',w,0.2),4,_OLs(5))+_R(20,910,1040,270,mix('#6B4A3A',w,0.3),0,_OLs(5));
  // keranjang telur
  e+=`<g transform="translate(150,850)"><path d="M-110,0 L110,0 L90,40 L-90,40Z" fill="#C69060" stroke="${K.OL}" stroke-width="5"/>`+[...Array(9)].map((_,i)=>`<ellipse cx="${-80+(i%5)*40+(i>4?20:0)}" cy="${-14-(i>4?26:0)}" rx="20" ry="25" fill="#F3D9A8" stroke="${K.OL}" stroke-width="3"/>`).join('')+`</g>`;
  // tempe + tahu
  e+=[0,1,2].map(i=>_R(330+i*70,820-i*10,64,50,'#F0E2B8',6,_OLs(3))+`<path d="M${334+i*70},${830-i*10} l56,30" stroke="#C9B37A" stroke-width="3"/>`).join('');
  e+=[0,1,2,3].map(i=>_R(560+(i%2)*60,820-Math.floor(i/2)*44,54,40,'#FFF8E6',4,_OLs(3))).join('');
  // sayur
  e+=`<g transform="translate(860,840)">`+[-60,-20,20,60].map((x,i)=>`<path d="M${x},20 Q${x-10},-40 ${x+6},-70" stroke="${K.GRN}" stroke-width="22" stroke-linecap="round"/>`).join('')+`<circle cx="90" cy="10" r="24" fill="${K.RD}" stroke="${K.OL}" stroke-width="4"/></g>`;
  // timbangan
  e+=`<g transform="translate(980,700)"><circle r="50" fill="#F4F1EA" stroke="${K.OL}" stroke-width="5"/><path d="M0,0 L${f(30*Math.sin(t*0.8))},-30" stroke="${K.RD}" stroke-width="5"/><rect x="-60" y="50" width="120" height="20" fill="${eq}"/></g>`;
  e+=_papan(840,1050,300,70,'PASAR PAGI','#2F7D4F','#FFF3C4',38);
  e+=`</g>`;
  s+=e+_haze(th,0.15);
  s+=_lantai(t,th,'beton',mix('#9A9286',th.base,0.3));
  return s+_akhir(t,th,{fore:`<g transform="translate(140,1820) scale(2.3)"><path d="M-70,0 L70,0 L55,50 L-55,50Z" fill="${mix(K.OL,th.base,0.25)}"/></g><g transform="translate(960,1810) scale(2.2)"><ellipse rx="40" ry="50" fill="${mix('#F3D9A8',th.base,0.4)}"/></g>`});
}
function minimarketBg(t,th){ // rak minimarket: kulkas minuman, rak produk, kasir
  const px=_px(t), w=_dinding(th,'#F4F1EA',0.5), eq=mix(w,K.OL,0.5);
  let s=_R(0,0,1080,1920,w)+_R(0,0,1080,160,mix('#2F6FB0',th.base,0.2))+_R(0,160,1080,26,K.RD);
  s+=`<text x="560" y="100" text-anchor="middle" font-family="LG" font-size="46" fill="#FFF3C4" stroke="${K.OL}" stroke-width="4" paint-order="stroke" letter-spacing="4">MINIMARKET 24 JAM</text>`;
  for(let x=80;x<1080;x+=250)s+=_R(x,220,170,20,'#FFFFFF',10);
  let e=`<g transform="translate(${f(px(12))},0)">`;
  // kulkas kaca kiri
  e+=_R(30,320,380,860,mix('#B9C0C6',w,0.2),10,_OLs(5))+_R(50,340,340,820,'#BFE3EE',6,'opacity=".8"');
  for(let r=0;r<4;r++){e+=_R(50,520+r*190,340,10,eq);for(let c=0;c<6;c++)e+=_R(66+c*54,440+r*190,36,80,['#E2442F','#3E9C6B','#EBA92F','#3E6FB0','#F4F1EA','#8A5A3B'][(c+r)%6],8,_OLs(3));}
  e+=`<path d="M220,340 L220,1160" stroke="${K.OL}" stroke-width="4"/><path d="M${f(80+((t*50)%300))},340 l60,0 l-120,820 l-60,0Z" fill="#fff" opacity=".15"/>`;
  // rak produk kanan
  e+=_R(660,380,400,800,mix('#E8E2D6',w,0.2),6,_OLs(5));
  for(let r=0;r<5;r++){e+=_R(660,520+r*140,400,14,eq);for(let c=0;c<6;c++)e+=_R(676+c*64,446+r*140,50,74,['#EBA92F','#F4F1EA','#E2442F','#3E9C6B','#7E5BEF','#3E6FB0'][(c*2+r)%6],5,_OLs(3));}
  e+=`</g>`;
  s+=e+_haze(th,0.15);
  s+=_lantai(t,th,'keramik',mix('#EDEAE4',th.base,0.3));
  return s+_akhir(t,th,{fore:`<g transform="translate(140,1820) scale(2.2)"><path d="M-70,-40 L70,-40 L56,40 L-56,40Z" fill="${mix(K.RD,th.base,0.3)}"/><path d="M-50,-40 Q0,-100 50,-40" fill="none" stroke="${mix(K.RD,th.base,0.3)}" stroke-width="8"/></g>`});
}

const LATAR_FN={gym1:(t,th)=>gymBg(t,th),gym2:gym2Bg,gym3:gym3Bg,gym4:gym4Bg,rumah:rumahBg,kamar:kamarBg,dapur:dapurBg,warteg:wartegBg,padang:padangBg,makan:makanBg,kafe:kafeBg,mall:mallBg,resto:restoBg,kantor:kantorBg,pasar:pasarBg,minimarket:minimarketBg};
const LATARDEFS=`<pattern id="bata" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="none"/><path d="M0,0 L120,0 M0,30 L120,30 M60,0 L60,30 M0,30 L0,60 M120,30 L120,60" stroke="#1E1A18" stroke-width="4" opacity=".35"/></pattern>
<pattern id="ubin" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="#fff" opacity=".35"/><path d="M0,0 L70,0 L70,70" fill="none" stroke="#1E1A18" stroke-width="3" opacity=".22"/></pattern>
<pattern id="ubinL" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#fff" opacity=".4"/><rect x="60" y="60" width="60" height="60" fill="#fff" opacity=".4"/></pattern>
<pattern id="garisV" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="30" height="60" fill="#fff" opacity=".12"/></pattern>`;
function latarBg(t,th){const L=window.LATAR||{};const k=(L.scene||[])[th.i]||L.def||'gym1';return (LATAR_FN[k]||LATAR_FN.gym1)(t,th);}
if(window.LATAR) window.BGFN=latarBg;

// ---------------- PILIH LATAR per scene (otomatis dari kata yang diucapkan di scene itu) ----------------
// window.LATAR = {auto:true, hook:'padang', def:'dapur', gym:2} -> hasil di window.LATAR.scene (bisa dicek dari luar)
const LATAR_KATA=[
 ['resto',/\b(jepang|teriyaki|katsu|bowl|marugame|hokben)\b/g],
 ['mall',/\b(mall|resto|mcd|solaria|starbucks|food ?court)\b/g],
 ['kafe',/\b(kopi|ngopi|boba|kekinian|aren|latte|minuman)\b/g],
 ['minimarket',/\b(minimarket|zero sugar|whey|pelangsing)\b/g],
 ['padang',/\b(padang|rendang)\b/g],
 ['warteg',/\b(warteg|kantin|warung|lauk)\b/g],
 ['dapur',/\b(masak|resep|dapur|rebus|rebusan|kukus|bacem|balado|semur|bumbu|hambar|nimbang|brokoli)\b/g],
 ['pasar',/\b(belanja|belanjaan|telur|tempe|tahu|pasar|salmon|alpukat|budget)\b/g],
 ['makan',/\b(keluarga|bareng|kumpul|opor|lodeh|kondangan|martabak|nasi|centong|porsi|porsinya|kenyang|kelaparan|lapar|snack)\b/g],
 ['kantor',/\b(kantor|kantoran|kerja|sibuk|lembur|karyawan|pulang)\b/g],
 ['kamar',/\b(niat|semangat|males|malas|mager|malam|kalap|streak|konsisten|konsistensi|motivasi|nyerah)\b/g],
 ['rumah',/\b(rumah|matras|push ?up|squat|lunge|sirkuit|dumbbell|beban tubuh|beban badan|berat badan sendiri)\b/g],
 ['gym',/\b(gym|push pull|upper lower|latihan beban|barbel|otot|latihan|latihannya|olahraga)\b/g],
];
const LATAR_PRODUK=/\b(klik|link|sembilan puluh sembilan|99|sekali bayar|seribu seratus|langganan)\b/;
const LATAR_BUANG=/\b(daftar belanja|panduan olahraga|strategi diet hemat|program gym dan rumah|gym dan rumah|gym atau rumah)\b/g;
function latarAtur(SCX,WD,cfg){
  const GY=['gym1','gym2','gym3','gym4'];let gi=((cfg.gym||1)-1+4)%4;
  const nextGym=()=>{const g=GY[gi];gi=(gi+1)%4;return g;};
  const def=cfg.def||'gym1', out=[];let run=0;
  SCX.forEach((sc,i)=>{
    const a=sc.s+0.1,b=SCX[i+1]?SCX[i+1].s+0.1:1e9;
    const txt=' '+WD.filter(w=>w[0]>=a&&w[0]<b).map(w=>w[2]).join(' ').toLowerCase().replace(/[^a-z0-9 -]+/g,' ').replace(/-/g,' ')+' ';
    let pil=null;
    if(cfg.putar){   // video baru: ikut kata yang diucapin (nama produk nggak dihitung), kalau nggak ada -> latar setema, bukan lompat ke gym
      if(i===0&&cfg.hook) pil=cfg.hook;
      else{const t2=txt.replace(/diet hemat dan gym pintar/g,' ').replace(/gym pintar/g,' ').replace(/(?<![a-z])(?:tahu|pulang|malam)(?![a-z])/g,' ').replace(LATAR_BUANG,' ');let best=0;for(const [k,re] of LATAR_KATA){const n=(t2.match(re)||[]).length;if(n>best){best=n;pil=k;}}}
      const pv=out[i-1];
      if(pil==='gym') pil=cfg.putar.find(k=>/^gym/.test(k)&&k!==pv)||'gym1';
      if(!pil||pil==='produk'){ if(pv&&run<1) pil=pv; else pil=cfg.putar[(cfg.putar.indexOf(pv)+1)%cfg.putar.length]; }
      if(pil===pv) run++; else run=0;
      out.push(pil); return;
    }
    if(i===0&&cfg.hook) pil=cfg.hook;
    else if(LATAR_PRODUK.test(txt)) pil='produk';
    else{const t2=txt.replace(LATAR_BUANG,' ');let best=0;for(const [k,re] of LATAR_KATA){const n=(t2.match(re)||[]).length;if(n>best){best=n;pil=k;}}}
    const prev=out[i-1];
    if(pil==='gym'||pil==='produk') pil=(prev&&/^gym/.test(prev)&&run<2)?prev:nextGym();
    else if(!pil){ if(!prev) pil=def; else if(run<2) pil=prev; else pil=/^gym/.test(prev)?def:nextGym(); }
    if(pil===prev) run++; else run=0;
    out.push(pil);
  });
  return out;
}
if(window.LATAR&&window.LATAR.auto&&window.SC&&window.WORDS) window.LATAR.scene=latarAtur(window.SC,window.WORDS,window.LATAR);
