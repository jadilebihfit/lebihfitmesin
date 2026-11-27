const V=window.VID;
const sc=(s,th,label,draw)=>({s,th,label,draw});
const RX=800;
const BP={
 hip:{a1L:30,a2L:-60,a1R:30,a2R:-60},
 cross:{a1L:-8,a2L:-122,a1R:-14,a2R:-112},
 up:(t,t0)=>{const k=eo(P(t,t0,0.45));return {a1L:30,a2L:-60,a1R:L(30,165,k),a2R:L(-60,-12,k)};},
 stop:(t,t0)=>{const k=eo(P(t,t0,0.45));return {a1L:30,a2L:-60,a1R:L(30,96,k),a2R:L(-60,84,k),palmR:k>0.3};},
 wave:(t,t0)=>{const k=eo(P(t,t0,0.45));return {a1L:30,a2L:-60,a1R:L(30,100,k),a2R:L(-60,70,k)+Math.sin((t-t0)*7)*16*k,palmR:k>0.3};},
 flex:(t,t0)=>{const k=eio(P(t,t0,0.6)),p=Math.sin(TAU*(t-t0)/1.6);return {a1L:L(30,86,k),a2L:L(-60,108+6*p,k),a1R:L(30,86,k),a2R:L(-60,108+6*p,k)};},
 arms:(t,t0)=>{const k=eo(P(t,t0,0.5));return {a1L:L(30,8,k),a2L:L(-60,-6,k),a1R:L(30,8,k),a2R:L(-60,-6,k)};},
 curl:(t,t0,per=1.6,w=1)=>{const c=t>t0?curlCycle(t,t0,per):0;return {a1L:30,a2L:-60,a1R:8,a2R:L(-6,-150,c),holdR:w,flex:0.5+0.5*c};},
 lateral:(t,t0,per=2.2)=>{const c=t>t0?curlCycle(t,t0,per):0;return {a1L:L(10,84,c),a2L:-8,a1R:L(10,84,c),a2R:-8,holdL:0.6,holdR:0.6,holdRotL:90,holdRotR:90};},
 pulldown:(t,t0,per=2.2)=>{const c=t>t0?curlCycle(t,t0,per):0;return {a1L:L(165,112,c),a2L:L(-10,-118,c),a1R:L(165,112,c),a2R:L(-10,-118,c)};},
};
function heading(t,s,n,txt,size=96){return titleAt(t,s+0.05,txt,size,K.YL)+(n?pop(130,560,t,s+0.1,numBadge(n,K.RD),0.7):'');}
// ---- icons ----
const I={
 brain:t=>`<path d="M-90,10 C-120,-40 -80,-100 -30,-96 C-10,-130 50,-124 64,-90 C110,-90 126,-30 100,0 C120,40 80,90 40,80 C20,110 -40,110 -56,80 C-100,84 -120,40 -90,10Z" fill="#F2A6B8" stroke="${K.OL}" stroke-width="8"/><path d="M-50,-60 Q-20,-30 -50,0 M0,-90 Q20,-50 0,-10 Q-20,30 10,60 M50,-60 Q30,-20 60,20" fill="none" stroke="#D66F8A" stroke-width="7" stroke-linecap="round"/>`+[0,1,2].map(i=>{const ph=((t*1.5+i/3)%1);return `<path d="M${-60+i*60},${-110-ph*40} l10,-20 l-14,0 l12,-22" fill="none" stroke="${K.YL}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="${f(1-ph)}"/>`}).join(''),
 bars:(t,items)=>{let s=card(-330,-200,660,400);items.forEach(([n,col,v,ts],i)=>{const y=-120+i*110;const k=eo(P(t,ts,v<0.5?3.5:1.0))*v;s+=`<text x="-300" y="${y}" font-family="JB" font-weight="800" font-size="24" fill="${K.OL}">${n}</text><rect x="-300" y="${y+14}" width="600" height="40" rx="12" fill="#E4DDCF" stroke="${K.OL}" stroke-width="5"/><rect x="-300" y="${y+14}" width="${f(600*k)}" height="40" rx="12" fill="${col}" stroke="${K.OL}" stroke-width="5"/>`;});return s;},
 tendon:(t,crack)=>`<path d="M-150,0 C-80,-30 -40,30 0,0 C40,-30 80,30 150,0" fill="none" stroke="${K.OL}" stroke-width="40" stroke-linecap="round"/><path d="M-150,0 C-80,-30 -40,30 0,0 C40,-30 80,30 150,0" fill="none" stroke="#F4E3C8" stroke-width="26" stroke-linecap="round"/>`+(crack>0?`<path d="M-10,-30 L10,-6 L-8,6 L12,30" fill="none" stroke="${K.RD}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${f(crack)}"/><circle r="${f(40+20*Math.sin(t*8))}" fill="none" stroke="${K.RD}" stroke-width="6" opacity="${f(crack*0.6)}"/>`:''),
 fat:(k=1)=>`<g transform="scale(${f(k)})"><path d="M-110,10 C-120,-70 -40,-100 0,-80 C50,-110 120,-70 110,0 C130,60 60,100 0,90 C-60,100 -130,70 -110,10Z" fill="#F6D57A" stroke="${K.OL}" stroke-width="7"/><circle cx="-30" cy="-10" r="8" fill="${K.OL}"/><circle cx="30" cy="-10" r="8" fill="${K.OL}"/><path d="M-16,20 Q0,30 16,20" fill="none" stroke="${K.OL}" stroke-width="5"/><ellipse cx="-60" cy="-40" rx="16" ry="10" fill="#fff" opacity=".5"/></g>`,
 plate:(full)=>`<ellipse cy="14" rx="170" ry="60" fill="${K.OL}"/><ellipse rx="170" ry="60" fill="#fff" stroke="${K.OL}" stroke-width="7"/><path d="M-100,10 Q-60,-60 0,-50 Q50,-40 40,10Z" fill="#FBF7EF" stroke="${K.OL}" stroke-width="5"/>`+(full?`<path d="M30,0 Q30,-50 80,-46 Q120,-40 110,0Z" fill="#C8752E" stroke="${K.OL}" stroke-width="5"/><ellipse cx="-110" cy="10" rx="30" ry="18" fill="${K.GRN}" stroke="${K.OL}" stroke-width="4"/>`:''),
 vshape:(k=1)=>`<g transform="scale(${f(k)})"><path d="M-170,-150 L170,-150 Q190,-140 180,-110 L70,150 L-70,150 L-180,-110 Q-190,-140 -170,-150Z" fill="${K.RD}" stroke="${K.OL}" stroke-width="8" stroke-linejoin="round"/><path d="M-170,-150 L0,150 L170,-150" fill="none" stroke="${K.YL}" stroke-width="10" stroke-dasharray="20 14"/></g>`,
 scale:(tilt)=>`<g transform="rotate(${f(tilt)})"><rect x="-200" y="-10" width="400" height="20" rx="8" fill="#7A746D" stroke="${K.OL}" stroke-width="6"/><path d="M-180,10 L-220,90 L-140,90Z M180,10 L140,90 L220,90Z" fill="none" stroke="${K.OL}" stroke-width="5"/><ellipse cx="-180" cy="94" rx="60" ry="14" fill="${K.YL}" stroke="${K.OL}" stroke-width="5"/><ellipse cx="180" cy="94" rx="60" ry="14" fill="${K.YL}" stroke="${K.OL}" stroke-width="5"/></g><path d="M0,0 L-30,180 L30,180Z" fill="#4A4F53" stroke="${K.OL}" stroke-width="6"/>`,
 drops:t=>{let s='';for(let i=0;i<6;i++){const ph=((t*0.9+i/6)%1);s+=`<path transform="translate(${-100+i*40},${f(-80+ph*160)}) scale(${f(0.8+0.3*Math.sin(i))})" d="M0,-22 C10,-6 16,4 16,12 A16,16 0 0 1 -16,12 C-16,4 -10,-6 0,-22Z" fill="${K.RD}" stroke="${K.OL}" stroke-width="4" opacity="${f(Math.sin(Math.PI*ph))}"/>`;}return s;},
 sofa:`<rect x="-180" y="-60" width="360" height="100" rx="30" fill="#6F5BA8" stroke="${K.OL}" stroke-width="7"/><rect x="-220" y="-90" width="60" height="150" rx="24" fill="#6F5BA8" stroke="${K.OL}" stroke-width="7"/><rect x="160" y="-90" width="60" height="150" rx="24" fill="#6F5BA8" stroke="${K.OL}" stroke-width="7"/><rect x="-150" y="40" width="20" height="40" fill="${K.OL}"/><rect x="130" y="40" width="20" height="40" fill="${K.OL}"/>`,
 rice:`<path d="M-90,0 L90,0 Q80,80 0,84 Q-80,80 -90,0Z" fill="#E4DDCF" stroke="${K.OL}" stroke-width="7"/><path d="M-80,0 Q-60,-60 0,-64 Q60,-60 80,0Z" fill="#fff" stroke="${K.OL}" stroke-width="6"/>`,
 trash:t=>`<rect x="-80" y="-60" width="160" height="170" rx="14" fill="#8A9096" stroke="${K.OL}" stroke-width="8"/><g transform="rotate(${f(-10+Math.sin(t*3)*6)},-90,-70)"><rect x="-100" y="-96" width="200" height="34" rx="10" fill="#6C7075" stroke="${K.OL}" stroke-width="7"/><rect x="-26" y="-120" width="52" height="28" rx="8" fill="#6C7075" stroke="${K.OL}" stroke-width="6"/></g><path d="M-40,-30 L-40,80 M0,-30 L0,80 M40,-30 L40,80" stroke="${K.OL}" stroke-width="7" stroke-linecap="round" opacity=".5"/>`,
 hourglass:t=>{const k=(t*0.3)%1;return `<path d="M-70,-110 L70,-110 L70,-90 Q70,-20 10,0 Q70,20 70,90 L70,110 L-70,110 L-70,90 Q-70,20 -10,0 Q-70,-20 -70,-90Z" fill="#FBF7EF" stroke="${K.OL}" stroke-width="8"/><path d="M${f(-50+30*k)},${f(-90+60*k)} L${f(50-30*k)},${f(-90+60*k)} L0,-6Z" fill="${K.YL}"/><path d="M-50,90 L50,90 L${f(30-24*k)},${f(90-50*k)} L${f(-30+24*k)},${f(90-50*k)}Z" fill="${K.YL}"/>`;},
 shield:(txt,col)=>`<path d="M0,-90 L80,-60 L74,10 C70,56 36,82 0,96 C-36,82 -70,56 -74,10 L-80,-60Z" fill="${col}" stroke="${K.OL}" stroke-width="8" stroke-linejoin="round"/><path d="M-30,0 L-8,22 L34,-20" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`+`<g transform="translate(0,140)">${tag(txt,{bg:K.WHITE,fg:K.OL,size:22})}</g>`,
 shirt:`<path d="M-90,-60 L-40,-80 Q0,-50 40,-80 L90,-60 L110,-10 L70,0 L70,90 L-70,90 L-70,0 L-110,-10Z" fill="#fff" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-30,-74 Q0,-40 30,-74" fill="none" stroke="${K.OL}" stroke-width="5"/><rect x="-24" y="10" width="48" height="30" rx="6" fill="${K.RD}"/>`,
 watch:`<rect x="-26" y="-110" width="52" height="220" rx="16" fill="#3A3A40" stroke="${K.OL}" stroke-width="7"/><circle r="56" fill="${K.YL}" stroke="${K.OL}" stroke-width="8"/><circle r="40" fill="#FBF7EF" stroke="${K.OL}" stroke-width="5"/><path d="M0,0 L0,-28 M0,0 L20,10" stroke="${K.OL}" stroke-width="6" stroke-linecap="round"/>`,
 price:(txt)=>`<path d="M-90,-40 L50,-40 L100,0 L50,40 L-90,40Z" fill="${K.YL}" stroke="${K.OL}" stroke-width="6" stroke-linejoin="round"/><circle cx="56" r="8" fill="#fff" stroke="${K.OL}" stroke-width="4"/><text x="-20" y="12" text-anchor="middle" font-family="AN" font-size="34" fill="${K.OL}">${txt}</text>`,
 mirror:`<rect x="-110" y="-160" width="220" height="320" rx="100" fill="#BFE6FA" stroke="${K.OL}" stroke-width="10"/><path d="M-60,-100 L-20,-140 M-70,-40 L20,-130" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>`,
 meter:(v,t)=>`<rect x="-40" y="-170" width="80" height="340" rx="20" fill="#fff" stroke="${K.OL}" stroke-width="7"/><rect x="-28" y="${f(158-316*v)}" width="56" height="${f(316*v)}" rx="12" fill="${v>0.9?K.RD:K.YL}"/>`+(v>0.9?`<text x="0" y="-200" text-anchor="middle" font-family="LG" font-size="44" fill="${K.RD}" stroke="${K.OL}" stroke-width="5" paint-order="stroke">FAILURE!</text>`:''),
 girl:`<circle r="70" fill="#F29090" stroke="${K.OL}" stroke-width="7"/><path d="M-50,10 C-60,-60 60,-60 50,10 L56,60 L-56,60Z" fill="#4A2C1E" stroke="${K.OL}" stroke-width="5"/><circle cy="-4" r="34" fill="#F6D3B3" stroke="${K.OL}" stroke-width="5"/><circle cx="-12" cy="0" r="4" fill="${K.OL}"/><circle cx="12" cy="0" r="4" fill="${K.OL}"/><path d="M-8,14 Q0,20 8,14" fill="none" stroke="${K.OL}" stroke-width="3"/>`,
};
function cardTxt(t1,t2,col){return card(-200,-100,400,200)+`<text y="-20" text-anchor="middle" font-family="AN" font-size="50" fill="${K.OL}">${t1}</text><text y="46" text-anchor="middle" font-family="JB" font-weight="800" font-size="26" fill="${col||K.OL}">${t2}</text>`;}
function cta2(t,s0,a='KOMEN',b='SHARE'){let o='';o+=pop(200,640,t,s0,`<path d="M-60,-50 Q-60,-80 -30,-80 L30,-80 Q60,-80 60,-50 L60,10 Q60,40 30,40 L-10,40 L-40,70 L-36,40 L-30,40 Q-60,40 -60,10Z" fill="#fff" stroke="${K.OL}" stroke-width="7" stroke-linejoin="round"/><path d="M-30,-30 L30,-30 M-30,-6 L14,-6" stroke="${K.OL}" stroke-width="7" stroke-linecap="round"/>`,1,-6+Math.sin(t*2)*4);
  o+=label(200,760,a,t,s0+0.15,{bg:K.OL,size:26});o+=pop(RX,640,t,s0+0.35,`<circle cx="-40" cy="0" r="24" fill="${K.SAL}" stroke="${K.OL}" stroke-width="7"/><circle cx="40" cy="-46" r="24" fill="${K.SAL}" stroke="${K.OL}" stroke-width="7"/><circle cx="40" cy="46" r="24" fill="${K.SAL}" stroke="${K.OL}" stroke-width="7"/><path d="M-20,-12 L20,-34 M-20,12 L20,34" stroke="${K.OL}" stroke-width="8"/>`,1,Math.sin(t*2)*6);o+=label(RX,760,b,t,s0+0.5,{bg:K.WHITE,fg:K.OL,size:26});return o;}
const SCN={};

// ---------- V1 KUAT DULUAN ----------
SCN.v1=()=>{const a=T('Di',4),b=T('Otot',12),c=T('Di',20),d=T('Aturan'),e=T('Ingat');return [
sc(0,'cream','01 — PERNAH?',t=>{let o=titleAt(t,0.1,'KUAT NAIK, OTOT ENGGAK?',84,K.YL);
  const kg=Math.min(3,Math.floor(t/0.9));o+=BF(t,{x:330,...BP.curl(t,0.3,1.4,0.8+kg*0.1),expr:t<T('normal')?'think':'grin'});
  o+=pop(RX,640,t,0.4,cardTxt(['20','22.5','25','27.5'][kg]+' KG','angkatan naik ↑',K.GRN),0.8,3);
  o+=pop(RX,900,t,T('otot'),muscle({t,eyes:'dot',mouth:'flat'}),0.45);o+=label(RX,990,'OTOT: SEGINI AJA',t,T('membesar'),{bg:K.WHITE,fg:K.OL,size:22});
  o+=stampAt(540,1180,'NORMAL',K.GRN,t,T('normal'),70,-6);return o;}),
sc(a-0.2,'teal','02 — ADAPTASI SARAF',t=>{let o=titleAt(t,a,'ADAPTASI SARAF',110,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:'smile',...BP.up(t,T('Otak'))});o+=pop(RX,720,t,T('saraf'),I.brain(t),0.95);
  o+=label(RX,900,'OTAK MAKIN PINTAR',t,T('Otak'),{bg:K.YL,fg:K.OL,size:24});o+=label(RX,990,'AKTIFKAN OTOT',t,T('mengaktifkan'),{bg:K.WHITE,fg:K.OL,size:22});return o;}),
sc(b-0.2,'cream2','03 — BEDA KECEPATAN',t=>{let o=titleAt(t,b,'BEDA KECEPATAN',104,K.YL);
  o+=G(540,820,0.95,P(t,b,0.3),I.bars(t,[['SARAF (MINGGU)',K.GRN,1,b+0.2],['OTOT (BULAN)',K.YL,0.55,T('membesar',12)],['TENDON &amp; TULANG',K.RD,0.25,T('tendon')]]));
  o+=label(540,1120,'PALING LAMBAT: TENDON',t,T('lambat'),{bg:K.RD,size:26});return o;}),
sc(c-0.2,'dark','04 — JEBAKANNYA',t=>{let o=titleAt(t,c,'JEBAKANNYA',124,K.RD);
  const fast=P(t,T('terlalu'),0.1)>0;o+=BF(t,{x:300,s:0.46,...BP.curl(t,c+0.2,fast?0.9:1.4,fast?1.15:0.8),expr:t>T('Padahal')?'worried':'grin',sweat:fast?sweatDrops(t):''});
  o+=label(RX,600,'NGERASA KUAT',t,T('merasa'),{bg:K.WHITE,fg:K.OL,size:24});o+=label(RX,690,'BEBAN NAIK KECEPETAN',t,T('terlalu'),{bg:K.YL,fg:K.OL,size:20});
  o+=pop(RX,900,t,T('tendonnya'),I.tendon(t,P(t,T('tendonnya')+0.3,0.4)),0.9);o+=stampAt(RX,1080,'BELUM SIAP',K.RD,t,T('siap'),50,-5);return o;}),
sc(d-0.2,'yellow','05 — ATURAN AMAN',t=>{let o=titleAt(t,d,'ATURAN PROGRESI',104,K.WHITE);
  o+=BF(t,{x:300,s:0.46,expr:'smile',...BP.up(t,T('Naikan'))});
  [['TARGET REPS',T('target')],['TEKNIK BAIK',T('teknik')],['2 SESI BERTURUT',T('2')]].forEach(([s,ts],k)=>{const q=spr(P(t,ts,0.8));if(q>0)o+=G(L(1300,780,q),640+k*140,1,1,checkTag(s,t,ts,{size:26}),(1-q)*8);});
  o+=label(780,1080,'BARU NAIK BEBAN ↑',t,T('berturut-turut')+0.3,{bg:K.GRN,size:24});return o;}),
sc(e-0.2,'teal','',t=>{let o=titleAt(t,e,'SABAR = PROGRES',104,K.YL);o+=BF(t,{expr:'grin',...BP.flex(t,e+0.3)});o+=label(540,1230,'@lebihfit',t,e+0.8,{bg:K.OL,size:32});return o;}),
];};

// ---------- V2 OTOT JADI LEMAK ----------
SCN.v2=()=>{const a=T('Otot',8),b=T('Pas',13),c=T('Di',17),d=T('makanya'),e=T('Kabar'),g=T('Share');return [
sc(0,'cream','01 — MITOS',t=>{let o=titleAt(t,0.1,'OTOT JADI LEMAK?',100,K.YL);
  o+=pop(300,760,t,0.3,muscle({t,eyes:'dot',mouth:'flat'}),0.6);o+=pop(540,760,t,0.6,`<path d="M-50,0 L40,0 M10,-30 L44,0 L10,30" fill="none" stroke="${K.OL}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`,1);o+=pop(780,760,t,0.9,I.fat(),0.8);
  o+=stampAt(540,760,'MITOS',K.RD,t,T('gak'),90,-8);o+=BF(t,{x:540,y:1000,s:0.34,expr:'smile'});
  o+=label(540,560,'2 PROSES TERPISAH',t,T('dua'),{bg:K.OL,size:26});o+=label(540,1250,'YANG SATU BISA DICEGAH',t,T('cegah'),{bg:K.GRN,size:24});return o;}),
sc(a-0.2,'teal','02 — BEDA JARINGAN',t=>{let o=titleAt(t,a,'2 JARINGAN BEDA',104,K.YL);
  o+=pop(270,800,t,a+0.2,card(-180,-180,360,360,{bg:K.WHITE})+G(0,-30,0.75,1,muscle({t,eyes:'dot',mouth:'smile'}))+`<text y="130" text-anchor="middle" font-family="AN" font-size="44" fill="${K.OL}">OTOT</text>`,1,-3);
  o+=pop(810,800,t,a+0.5,card(-180,-180,360,360,{bg:K.WHITE})+G(0,-30,0.9,1,I.fat())+`<text y="130" text-anchor="middle" font-family="AN" font-size="44" fill="${K.OL}">LEMAK</text>`,1,3);
  o+=pop(540,800,t,T('total'),`<circle r="60" fill="${K.RD}" stroke="${K.OL}" stroke-width="7"/><text y="26" text-anchor="middle" font-family="LG" font-size="70" fill="#fff">≠</text>`,1);o+=label(540,1100,'GAK BISA BERUBAH',t,T('berubah',10),{bg:K.RD,size:26});return o;}),
sc(b-0.2,'dark','03 — BERHENTI LATIHAN',t=>{let o=titleAt(t,b,'OTOT MENGECIL',110,K.YL);
  const sh=L(1,0.6,eio(P(t,T('mengecil'),1.5)));o+=BF(t,{x:300,s:0.46,expr:'worried',flex:L(0.6,-0.6,eio(P(t,T('mengecil'),1.5)))});
  o+=G(RX,780,0.7*popK(t,b+0.2)*sh,popO(t,b+0.2),muscle({t,eyes:'sad',mouth:'sad'}));o+=label(RX,950,'KARENA GAK DIPAKE',t,T('dipake'),{bg:K.WHITE,fg:K.OL,size:22});return o;}),
sc(c-0.2,'cream2','04 — MAKAN TETEP',t=>{let o=titleSwap(t,c,T('Padahal'),['MAKAN TETEP BANYAK',90,K.YL],['SISA = LEMAK',120,K.RD]);
  o+=BF(t,{x:300,s:0.46,expr:t<T('Padahal')?'grin':'worried',overlayBody:''});o+=pop(RX,640,t,T('porsi',17),I.plate(true),0.8);
  const fk=eio(P(t,T('disimpen'),1.2));o+=G(RX,950,0.3+0.6*fk,P(t,T('disimpen'),0.2),I.fat());o+=label(RX,1110,'KALORI GAK KEBAKAR',t,T('kebakar'),{bg:K.RD,size:22});return o;}),
sc(d-0.2,'yellow','05 — PAS REHAT',t=>{let o=titleAt(t,d,'PAS LAGI REHAT',104,K.WHITE);
  o+=BF(t,{x:300,s:0.46,expr:'smile',...BP.up(t,T('kurangin'))});o+=pop(RX,660,t,T('kurangin'),cardTxt('PORSI','kurangi sedikit ↓',K.RD),0.85,3);o+=pop(RX,920,t,T('protein',28),cardTxt('PROTEIN','tetep dijaga ✓',K.GRN),0.85,-3);return o;}),
sc(e-0.2,'teal','06 — KABAR BAIK',t=>{let o=titleAt(t,e,'MUSCLE MEMORY',110,K.YL);
  const g=eio(P(t,T('balik'),1.5));o+=BF(t,{expr:'grin',...BP.flex(t,T('latihan',37)),flex:L(0.2,1.2,g)});
  o+=label(250,700,'BALIK LEBIH CEPET',t,T('balik'),{bg:K.GRN,size:24,rot:-3});o+=label(RX,700,'PAS MULAI LAGI',t,T('mulai',36),{bg:K.WHITE,fg:K.OL,size:22,rot:3});
  if(t>g0())o+=cta2(t,g,'@lebihfit','SHARE');return o;
  function g0(){return g-0.1;}}),
];};

// ---------- V3 V-TAPER ----------
SCN.v3=()=>{const a=T('Cewek'),b=T('Pertama'),c=T('Kedua'),d=T('Ketiga'),e=T('Proporsi'),g=T('Buat',46);return [
sc(0,'dark','01 — STOP',t=>{let o=titleAt(t,0.1,'STOP ASAL GEDE!',104,K.RD);
  o+=BF(t,{expr:'serious',...BP.stop(t,0.2)});o+=stampAt(540,640,'KAYAK KULI',K.RD,t,T('kuli'),60,-6);return o;}),
sc(a-0.2,'cream','02 — YANG DICARI',t=>{let o=titleSwap(t,a,T('Gini'),['LEBAR ATAS, PINGGANG RAMPING',70,K.YL],['V-TAPER!',140,K.YL]);
  o+=BF(t,{x:300,s:0.46,expr:'smug',...BP.flex(t,a+0.3)});o+=pop(RX,800,t,T('Lebar'),I.vshape(0.75),1);
  o+=label(RX,620,'LEBAR DI ATAS',t,T('Lebar'),{bg:K.WHITE,fg:K.OL,size:24});o+=label(RX,1000,'PINGGANG RAMPING',t,T('ramping'),{bg:K.YL,fg:K.OL,size:24});return o;}),
sc(b-0.2,'teal','03 — BAHU',t=>{let o=heading(t,b,'1','LATERAL RAISE',110);
  o+=BF(t,{...BP.lateral(t,b+0.3),expr:'strain',pulses:[{x:-150,y:50,a:P(t,T('bahu'),0.3)},{x:150,y:50,a:P(t,T('bahu'),0.3)}]});
  o+=label(250,640,'BAHU SAMPING 3D',t,T('3D'),{bg:K.YL,fg:K.OL,size:24,rot:-3});o+=label(RX,640,'LEBAR &amp; TEGAP',t,T('lebar',16),{bg:K.WHITE,fg:K.OL,size:24,rot:3});return o;}),
sc(c-0.2,'cream2','04 — SAYAP',t=>{let o=heading(t,c,'2','LEBARIN SAYAP',110);
  o+=BF(t,{x:330,s:0.48,...BP.pulldown(t,c+0.3),expr:'strain'});o+=label(RX,600,'OTOT LATS',t,T('lats'),{bg:K.RD,size:28});
  o+=label(RX,700,'PULL UP',t,T('pull',23),{bg:K.WHITE,fg:K.OL,size:24});o+=label(RX,780,'LAT PULLDOWN',t,T('lat'),{bg:K.WHITE,fg:K.OL,size:24});
  o+=pop(RX,990,t,T('siluet'),I.vshape(0.45),1);o+=label(RX,1140,'DAMAGE-NYA PARAH',t,T('Damage-nya'),{bg:K.YL,fg:K.OL,size:22});return o;}),
sc(d-0.2,'dark','05 — PINGGANG',t=>{let o=heading(t,d,'3','JAGA PINGGANG',106);
  const sl=eio(P(t,T('ramping',35),1.2));o+=BF(t,{x:300,s:0.46,expr:sl>0.5?'grin':'worried',overlayBody:sl<1?`<ellipse cx="0" cy="345" rx="${f(L(200,120,sl))}" ry="${f(L(140,95,sl))}" fill="url(#tank)" stroke="${K.OL}" stroke-width="7.5" opacity="${f(1-sl)}"/>`:''});
  o+=stampAt(RX,640,'PERUT BUNCIT?',K.RD,t,T('buncit'),44,6);o+=label(RX,820,'DEFISIT KALORI',t,T('defisit'),{bg:K.GRN,size:26});o+=label(RX,910,'CLEAN EATING',t,T('clean'),{bg:K.WHITE,fg:K.OL,size:26});return o;}),
sc(e-0.2,'yellow','06 — PROPORSI',t=>{let o=titleSwap(t,e,T('Intinya'),['PROPORSI > BEBAN',100,K.WHITE],['JANGAN BANTET',120,K.WHITE]);
  o+=pop(540,700,t,e+0.2,I.scale(Math.sin(t*1.5)*6),0.9);o+=BF(t,{x:540,y:980,s:0.4,expr:'smile',...BP.up(t,T('proporsional'))});
  o+=label(RX,1120,'YANG PROPORSIONAL',t,T('proporsional'),{bg:K.OL,size:22});return o;}),
sc(g-0.2,'teal','',t=>{let o=titleAt(t,g,'PAMER DI KOMEN',104,K.YL);o+=BF(t,{expr:'grin',...BP.flex(t,g+0.2)});o+=cta2(t,T('pamer'),'PAMER V-MU','BERAPA LAMA?');return o;}),
];};

// ---------- V4 PUMP ----------
SCN.v4=()=>{const a=T('Ah'),b=T('Pas',9),c=T('Tapi',18),d=T('Terus',24),e=T('Kuncinya'),f2=T('Kedua'),g=T('Jadi',43),h=T('Ngaku');return [
sc(0,'dark','01 — PERNAH?',t=>{let o=titleSwap(t,0.1,T('tapi'),['GEDE PAS PUMP...',100,K.YL],['KEMPES DI RUMAH?',100,K.RD]);
  const kp=eio(P(t,T('kempes'),1.0));o+=BF(t,{...BP.flex(t,0.3),flex:L(1.3,0.1,kp),expr:kp>0.5?'worried':'grin'});
  o+=label(250,640,'PUMP 💪'.replace('💪',''),t,0.6,{bg:K.YL,fg:K.OL,size:28,rot:-4});o+=label(RX,640,'HABIS MANDI...',t,T('mandi'),{bg:K.WHITE,fg:K.OL,size:24,rot:4});return o;}),
sc(a-0.2,'cream','02 — TENANG',t=>{let o=titleAt(t,a,'LU GAK ANEH',120,K.YL);o+=BF(t,{expr:'happy',...BP.up(t,a+0.4)});return o;}),
sc(b-0.2,'teal','03 — KENAPA?',t=>{let o=titleSwap(t,b,T('namanya'),['DARAH NGUMPUL',110,K.YL],['TRANSIENT HYPERTROPHY',72,K.YL]);
  o+=BF(t,{x:330,s:0.48,...BP.curl(t,b+0.2,1.2,1),pulses:[{x:-150,y:120,a:P(t,T('darah'),0.3)},{x:150,y:120,a:P(t,T('darah'),0.3)}]});
  o+=G(RX,720,1,P(t,T('darah'),0.3),I.drops(t));o+=label(RX,880,'URAT KELUAR',t,T('urat'),{bg:K.RD,size:26});o+=label(RX,970,'BAJU KERASA SESEK',t,T('baju'),{bg:K.WHITE,fg:K.OL,size:22});return o;}),
sc(c-0.2,'cream2','04 — BALIK NORMAL',t=>{let o=titleAt(t,c,'BALIK NORMAL',116,K.YL);
  o+=pop(RX,700,t,T('rebahan'),I.sofa,0.7);o+=BF(t,{x:300,s:0.46,expr:'tired',flex:L(1.1,0.1,eio(P(t,T('nyusut'),1)))});
  o+=label(RX,860,'COOLING DOWN',t,T('cooling'),{bg:K.BLU,size:24});o+=label(RX,950,'OTOT NYUSUT',t,T('nyusut'),{bg:K.RD,size:26});return o;}),
sc(d-0.2,'dark','05 — CARANYA?',t=>{let o=titleAt(t,d,'BIAR TETEP GEDE?',100,K.YL);o+=BF(t,{expr:'think',look:[0.6,-0.6]});o+=pop(RX,640,t,e,numBadge('2',K.YL),1);o+=label(RX,770,'KUNCINYA',t,e+0.1,{bg:K.OL,size:28});return o;}),
sc(e+0.4,'yellow','06 — KARBO &amp; AIR',t=>{let o=heading(t,e+0.5,'1','KARBO &amp; AIR',116);
  o+=BF(t,{x:300,s:0.46,expr:'grin',...BP.up(t,T('karbo'))});o+=pop(700,700,t,T('karbo'),I.rice,0.9);o+=pop(880,700,t,T('air',30),icBottle(),0.8);
  o+=pop(RX,960,t,T('glikogen'),icBattery(L(0.3,1,eo(P(t,T('glikogen'),1.2))),t),0.9);o+=label(RX,1060,'GLIKOGEN = PADAT',t,T('glikogen')+0.2,{bg:K.GRN,size:22});return o;}),
sc(f2-0.2,'teal','07 — BASELINE',t=>{let o=heading(t,f2,'2','NAIKIN BASELINE',100);
  o+=BF(t,{x:300,s:0.46,...BP.curl(t,f2+0.2,1.4,1),expr:'serious'});
  let ch=card(-210,-150,420,300);const k=eio(P(t,T('progressive'),2.4));for(let i=0;i<5;i++){const h=50+i*30;ch+=`<rect x="${-180+i*76}" y="${f(110-h*k)}" width="60" height="${f(h*k)}" rx="6" fill="${K.GRN}" stroke="${K.OL}" stroke-width="5"/>`;}
  ch+=`<path d="M-190,110 L190,110" stroke="${K.OL}" stroke-width="5"/>`;o+=pop(RX,800,t,T('progressive')-0.1,ch,0.85);o+=label(RX,990,'UKURAN ASLI ↑',t,T('baseline'),{bg:K.YL,fg:K.OL,size:24});return o;}),
sc(g-0.2,'cream','08 — HASILNYA',t=>{let o=titleAt(t,g,'KEMPES PUN KEKAR',100,K.YL);o+=BF(t,{expr:'grin',...BP.flex(t,T('kekar')-0.3)});return o;}),
sc(h-0.2,'dark','',t=>{let o=titleAt(t,h,'NGAKU DEH...',120,K.YL);o+=pop(RX,800,t,T('ngaca'),I.mirror,0.9,4);o+=BF(t,{x:300,s:0.46,expr:'smug',...BP.flex(t,h+0.3)});o+=label(540,1230,'ABSEN DI KOMEN',t,T('absen'),{bg:K.YL,fg:K.OL,size:30});return o;}),
];};

// ---------- V5 JUNK VOLUME ----------
function kamu(t,o={}){return runnerFront({x:300,y:880,s:0.46,t,a1L:30,a2L:-60,a1R:30,a2R:-60,...o});}
SCN.v5=()=>{const a=T('Pasti'),b=T('Masalahnya'),c=T('Waktu'),d=T('Budi',42),e=T('Budi',50),g=T('Mulai',57),h=T('Save');return [
sc(0,'cream','01 — 3 JAM vs 45 MENIT',t=>{let o=titleAt(t,0.1,'3 JAM vs 45 MENIT',96,K.YL);
  o+=kamu(t,{expr:t>T('mentok')?'tired':'smile',sweat:t>T('mentok')?sweatDrops(t,1.3):''});o+=label(300,600,'KAMU: 3 JAM',t,0.3,{bg:K.WHITE,fg:K.OL,size:24});
  const bk=eo(P(t,T('Budi'),0.6));if(bk>0)o+=G(0,0,1,bk,BF(t,{x:790,s:0.46,expr:'grin',...BP.flex(t,T('jadi',10))}));o+=label(790,600,'BUDI: 45 MENIT',t,T('Budi'),{bg:K.GRN,size:24});
  o+=stampAt(300,1100,'MENTOK',K.RD,t,T('mentok'),56,-6);return o;}),
sc(a-0.2,'cream2','02 — KENAPA?',t=>{let o=titleSwap(t,a,T('Salah'),['RAHASIA BUDI?',110,K.YL],['SALAH BESAR!',120,K.RD]);
  o+=kamu(t,{expr:'think',look:[0.7,-0.6]});o+=pop(780,640,t,T('keras'),icBubble('kurang keras?',300),0.8);o+=pop(780,860,t,T('suplemen'),icBubble('suplemen rahasia?',360),0.8);o+=stampAt(540,1150,'BUKAN',K.RD,t,T('Salah'),70,-5);return o;}),
sc(b-0.2,'dark','03 — JUNK VOLUME',t=>{let o=titleSwap(t,b,T('Junk'),['BUKAN SOAL LAMA',100,K.YL],['JUNK VOLUME',124,K.YL]);
  o+=pop(300,780,t,T('lama',20),I.hourglass(t),1);o+=pop(780,800,t,T('Junk'),I.trash(t),1);o+=label(780,1000,'VOLUME SAMPAH',t,T('sampah'),{bg:K.RD,size:28});return o;}),
sc(c-0.2,'cream','04 — 45 MENIT PERTAMA',t=>{let o=titleAt(t,c,'45 MENIT PERTAMA',100,K.YL);
  let ch=card(-420,-230,840,460);const k=eio(P(t,c+0.3,2.5));ch+=`<rect x="-380" y="-170" width="${f(250*1)}" height="340" fill="${K.GRN}" opacity=".15"/><rect x="-130" y="-170" width="510" height="340" fill="${K.RD}" opacity="${f(0.15*P(t,T('Sisa'),0.5))}"/>`;
  ch+=`<path d="M-380,170 C-300,40 -200,-130 -130,-140 L380,-140" fill="none" stroke="${K.GRN}" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f(1-k)}"/><path d="M-380,170 L380,170" stroke="${K.OL}" stroke-width="6"/><text x="-130" y="210" text-anchor="middle" font-family="AN" font-size="34" fill="${K.OL}">45'</text><text x="380" y="210" text-anchor="end" font-family="AN" font-size="34" fill="${K.OL}">3 JAM</text><text x="-360" y="-190" font-family="JB" font-weight="800" font-size="22" fill="${K.OL}">STIMULUS OTOT</text>`;
  o+=G(540,840,0.9+0.1*eo(P(t,c,0.5)),P(t,c,0.3),ch);o+=label(250,1150,'UDAH MAKSIMAL',t,T('maksimal'),{bg:K.GRN,size:24});o+=label(RX,1150,'SISANYA BUANG TENAGA',t,T('buang'),{bg:K.RD,size:20});return o;}),
sc(d-0.2,'teal','05 — CARA BUDI',t=>{let o=titleAt(t,d,'4 ALAT, SAMPAI FAILURE',80,K.YL);
  o+=BF(t,{x:320,s:0.48,...BP.curl(t,d+0.2,1.1,1.1),expr:'strain',sweat:sweatDrops(t)});o+=pop(RX,800,t,T('failure'),I.meter(L(0.4,1,eio(P(t,T('fokus'),2.5))),t),0.9);
  o+=label(RX,560,'FOKUS TIAP SET',t,T('fokus'),{bg:K.WHITE,fg:K.OL,size:22});return o;}),
sc(e-0.2,'cream2','06 — PULANG',t=>{let o=titleAt(t,e,'PULANG DARI GYM',100,K.YL);
  o+=BF(t,{x:790,s:0.44,expr:'grin',...BP.flex(t,e+0.3)});o+=label(790,600,'OTOT SIAP TUMBUH',t,T('tumbuh'),{bg:K.GRN,size:22});
  o+=kamu(t,{expr:'tired',sweat:sweatDrops(t,1.4),...{a1L:8,a2L:-4,a1R:8,a2R:-4}});o+=label(300,600,'CAPEK &amp; KERING',t,T('capek'),{bg:K.RD,size:22});return o;}),
sc(g-0.2,'yellow','07 — MULAI BESOK',t=>{let o=titleAt(t,g,'STOP NONGKRONG',110,K.WHITE);
  o+=BF(t,{x:300,s:0.46,expr:'serious',...BP.stop(t,g+0.3)});[['DATANG',T('Datang')],['HAJAR 45 MENIT',T('hajar',61)],['PULANG',T('pulang',62)]].forEach(([s,ts],k)=>{o+=label(RX,640+k*120,`${k+1}. ${s}`,t,ts,{bg:k===1?K.RD:K.OL,size:26,rot:(k-1)*3});});return o;}),
sc(h-0.2,'teal','',t=>{let o=titleAt(t,h,'SAVE VIDEO INI',110,K.YL);o+=BF(t,{expr:'grin',...BP.wave(t,h+0.2)});o+=cta2(t,h+0.3,'SAVE','KASIH PAHAM');return o;}),
];};

// ---------- V6 VALUE DIRI ----------
SCN.v6=()=>{const a=T('Karena'),b=T('Baju'),c=T('Itu',16),d=T('Secara'),e=T('Logikanya'),g=T('Jadi',38),h=T('Buat',45);return [
sc(0,'dark','01 — KENAPA?',t=>{let o=titleAt(t,0.1,'KENAPA CEWEK RESPEK?',84,K.YL);
  o+=BF(t,{x:330,expr:'smug',...BP.cross});o+=pop(RX,760,t,T('cewek'),I.girl,0.9);o+=pop(RX+70,660,t,T('respek'),icHeart(t),0.4);return o;}),
sc(a-0.2,'cream','02 — GAK BISA DIBELI',t=>{let o=titleAt(t,a,'OTOT GAK BISA DIBELI',84,K.YL);o+=BF(t,{expr:'grin',...BP.flex(t,a+0.3)});o+=stampAt(540,1150,'GAK DIJUAL',K.RD,t,T('dibeli'),60,-5);return o;}),
sc(b-0.2,'cream2','03 — BEDANYA',t=>{let o=titleAt(t,b,'YANG BISA DIBELI',100,K.YL);
  o+=pop(230,680,t,b+0.1,I.shirt,0.8,-4);o+=pop(230,800,t,T('beli',9),I.price('BELI ✓'),0.8);o+=pop(540,680,t,T('jam'),I.watch,0.7,4);o+=pop(540,800,t,T('cicil'),I.price('CICIL ✓'),0.8);
  o+=pop(850,700,t,T('atletis'),muscle({t,eyes:'happy',mouth:'smile'}),0.4);o+=pop(850,800,t,T('pintasnya'),I.price('✗ NO'),0.8);o+=label(540,1150,'GAK ADA JALAN PINTAS',t,T('jalan'),{bg:K.RD,size:28});return o;}),
sc(c-0.2,'teal','04 — HASIL MURNI',t=>{let o=titleAt(t,c,'MURNI HASIL KERINGAT',86,K.YL);
  o+=BF(t,{x:300,s:0.46,...BP.curl(t,c+0.2,1.3,1),expr:'strain',sweat:sweatDrops(t)});[['KERINGAT',T('keringat'),K.BLU],['POLA MAKAN',T('pola'),K.GRN],['DISIPLIN',T('disiplin'),K.RD]].forEach(([s,ts,col],k)=>{o+=label(RX,640+k*120,s,t,ts,{bg:col,size:28,rot:(k-1)*3});});return o;}),
sc(d-0.2,'dark','05 — BUKTI KARAKTER',t=>{let o=titleAt(t,d,'BUKTI KARAKTER',110,K.YL);
  [['TAHAN BANTING',T('tahan'),K.RD],['GAK GAMPANG NYERAH',T('nyerah'),K.YL],['PEGANG KOMITMEN',T('komitmen'),K.GRN]].forEach(([s,ts,col],k)=>{o+=pop(200+k*340,720,t,ts,I.shield(s,col),0.8);});
  o+=BF(t,{x:540,y:1000,s:0.36,expr:'smug',...BP.cross});return o;}),
sc(e-0.2,'cream','06 — LOGIKANYA',t=>{let o=titleAt(t,e,'LOGIKANYA...',120,K.YL);
  o+=BF(t,{x:330,expr:'happy',...BP.cross});o+=pop(RX,760,t,T('ngejagain'),I.girl,0.9);o+=pop(RX,620,t,T('ngejagain')+0.3,icHeart(t),0.5);o+=label(330,560,'RAWAT DIRI TOTAL',t,T('setotalitas'),{bg:K.WHITE,fg:K.OL,size:24});return o;}),
sc(g-0.2,'yellow','07 — LANJUTIN',t=>{let o=titleAt(t,g,'NAIKIN VALUE DIRI',96,K.WHITE);
  o+=BF(t,{x:300,s:0.46,expr:'grin',...BP.flex(t,g+0.3)});o+=pop(RX,800,t,T('value'),icChart(t,T('value'),1.5),0.75);o+=label(RX,960,'BUKAN CUMA OTOT',t,T('otot',40),{bg:K.OL,size:22});return o;}),
sc(h-0.2,'teal','',t=>{let o=titleAt(t,h,'MASIH KONSISTEN?',100,K.YL);o+=BF(t,{expr:'grin',...BP.wave(t,h+0.2)});o+=cta2(t,T('absen'),'ABSEN','BERAPA LAMA?');return o;}),
];};
window.SC=SCN[V]();
