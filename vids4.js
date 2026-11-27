const V=window.VID;
const chef=(col)=>`<path d="M-60,0 C-90,-10 -90,-60 -50,-60 C-50,-100 10,-110 20,-74 C50,-100 100,-70 70,-30 C90,-10 70,10 60,0Z" fill="#fff" stroke="${K.OL}" stroke-width="7"/><rect x="-60" y="-4" width="120" height="40" rx="6" fill="#fff" stroke="${K.OL}" stroke-width="7"/><rect x="-60" y="14" width="120" height="10" fill="${col}"/>`;
function score(t,a,b){return card(-170,-70,340,140,{bg:'#2B2A29'})+`<text x="-80" y="30" text-anchor="middle" font-family="AN" font-size="80" fill="${K.YL}">${a}</text><text x="0" y="24" text-anchor="middle" font-family="AN" font-size="50" fill="#fff">:</text><text x="80" y="30" text-anchor="middle" font-family="AN" font-size="80" fill="${K.BLU}">${b}</text>`;}
function sunIc(t){return icSun(t);}
function moonIc(t){return `<path d="M30,-80 A86,86 0 1 0 80,40 A70,70 0 1 1 30,-80Z" fill="${K.YL}" stroke="${K.OL}" stroke-width="7"/>`;}
function bone(k=1){return `<g transform="scale(${f(k)})"><path d="M-120,-14 L120,-14 L120,14 L-120,14Z" fill="#F4EFE6" stroke="${K.OL}" stroke-width="7"/>`+[-1,1].map(d=>`<circle cx="${d*130}" cy="-22" r="30" fill="#F4EFE6" stroke="${K.OL}" stroke-width="7"/><circle cx="${d*130}" cy="22" r="30" fill="#F4EFE6" stroke="${K.OL}" stroke-width="7"/>`).join('')+`<rect x="-120" y="-12" width="240" height="24" fill="#F4EFE6"/></g>`;}
function granny(t,o={}){ // elderly = Bangfit-styled grey hair? use hero with white headband look-alike
  return withSkin(()=>runnerFront({x:o.x||300,y:o.y||900,s:o.s||0.44,t,a1L:30,a2L:-60,a1R:30,a2R:-60,...o}));}
function moveCard(t,s0,title,arrow,muscles,x,y){const k=popK(t,s0);if(k<=0)return'';
  let s=card(-190,-120,380,240,{bg:K.WHITE})+`<text x="-160" y="-76" font-family="AN" font-size="40" fill="${K.OL}">${title}</text>`;
  const A={front:'M-120,0 L60,0 M30,-30 L64,0 L30,30',up:'M-100,40 L-100,-60 M-130,-30 L-100,-64 L-70,-30',pull:'M60,0 L-120,0 M-90,-30 L-124,0 L-90,30',down:'M-100,-60 L-100,40 M-130,10 L-100,44 L-70,10',squat:'M-100,-50 Q-60,40 -100,60 M-130,30 L-100,64 L-70,30',hinge:'M-130,-40 Q-60,-50 -60,40 M-90,20 L-60,44 L-34,20'}[arrow];
  s+=`<g transform="translate(-60,30)"><path d="${A}" fill="none" stroke="${K.RD}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  muscles.forEach((m,i)=>{s+=`<g transform="translate(90,${-30+i*44})">${tag(m,{bg:i===0?K.YL:'#EFE8DA',fg:K.OL,size:18,pad:8,shadow:false})}</g>`;});
  return G(x,y,k,popO(t,s0),s);}
const SCN={};

// ---------- V1 BULKING / CUTTING / RECOMP ----------
SCN.v1=()=>{const a=T('yuk'),b=T('Ronde'),c=T('Ronde',36),d=T('Ronde',50),e=T('eh'),g=T('jadi',71),h=T('nah',80);
 const sc0=(t)=>{let A=0,B=0;if(t>T('poin',35))B++;if(t>T('poin',50))A++;return [A,B];};
 return [
sc(0,'cream','01 — BINGUNG',t=>{let o=titleSwap(t,0.1,T('mana',10),['KURUS TAPI BUNCIT?',90,K.YL],['MANA YANG BENER?',96,K.YL]);
  o+=BF(t,{x:540,expr:'think',look:[0,-0.6],headTilt:Math.sin(t*1.5)*4});
  o+=pop(220,700,t,T('bulking'),card(-150,-80,300,160,{bg:K.WHITE})+`<text y="14" text-anchor="middle" font-family="AN" font-size="52" fill="${K.GRN}">BULKING?</text>`,0.9,-4);
  o+=pop(RX,700,t,T('cutting'),card(-150,-80,300,160,{bg:K.WHITE})+`<text y="14" text-anchor="middle" font-family="AN" font-size="52" fill="${K.RD}">CUTTING?</text>`,0.9,4);return o;}),
sc(a-0.2,'dark','02 — ADU FAKTA',t=>{let o=titleAt(t,a,'ADU FAKTA',130,K.YL);
  o+=pop(220,700,t,T('kiri'),chef(K.GRN),1.1);o+=label(220,800,'KOKI BULKING',t,T('bulking',14),{bg:K.GRN,size:24});
  o+=pop(RX,700,t,T('kanan'),chef(K.RD),1.1);o+=label(RX,800,'KOKI CUTTING',t,T('cutting',16),{bg:K.RD,size:24});
  o+=BF(t,{x:540,y:930,s:0.38,expr:'worried',flex:0.1});o+=label(540,1250,'KLIEN: KURUS BUNCIT',t,T('kliennya'),{bg:K.WHITE,fg:K.OL,size:24});
  o+=label(540,580,'JURI: PENELITIAN',t,T('jurinya'),{bg:K.YL,fg:K.OL,size:26});return o;}),
sc(b-0.2,'cream2','03 — RONDE 1',t=>{let o=titleAt(t,b,'RONDE 1: BULKING',100,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:t>T('lemaknya')?'worried':'grin',overlayBody:`<ellipse cx="0" cy="345" rx="${f(L(126,180,eio(P(t,T('lemaknya'),1))))}" ry="${f(L(95,130,eio(P(t,T('lemaknya'),1))))}" fill="url(#tank)" stroke="${K.OL}" stroke-width="7.5"/>`});
  o+=pop(RX,620,t,T('makan',24),I.plate(true),0.7);o+=label(RX,760,'OTOT: GAK BEDA',t,T('ototnya',28),{bg:K.WHITE,fg:K.OL,size:22});
  o+=pop(700,920,t,T('15%'),cardTxt('+15%','lemak (makan banyak)',K.RD),0.6,-3);o+=pop(900,1080,t,T('3%'),cardTxt('+3%','lemak (makan biasa)',K.GRN),0.6,3);
  o+=G(540,1230,popK(t,T('poin',35)),popO(t,T('poin',35)),score(t,...sc0(t)));return o;}),
sc(c-0.2,'dark','04 — RONDE 2',t=>{let o=titleAt(t,c,'RONDE 2: CUTTING',100,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:'worried',flex:L(0.6,-0.5,eio(P(t,T('hilang',41),1)))});o+=stampAt(RX,640,'TERLALU KILAT',K.RD,t,T('kilat'),44,6);
  o+=pop(RX,820,t,T('otot',41),muscle({t,eyes:'sad',mouth:'sad'}),0.35);o+=label(RX,960,'0,5–1% BB / MINGGU',t,T('setengah'),{bg:K.GRN,size:24});
  o+=G(540,1230,1,1,score(t,...sc0(t)));return o;}),
sc(d-0.2,'teal','05 — RONDE 3',t=>{let o=titleSwap(t,d,T('recomp'),['RONDE 3',130,K.YL],['KOKI KETIGA: RECOMP',84,K.YL]);
  o+=BF(t,{x:300,s:0.46,expr:'grin',...BP.flex(t,T('otot',62))});o+=pop(RX,600,t,T('recomp'),chef(K.YL),1);
  [['LATIHAN BEBAN',T('latihan',56)],['KALORI ↓',T('kalori',59)],['PROTEIN TINGGI',T('proteinnya')]].forEach(([s,ts],k)=>{o+=label(RX,740+k*80,s,t,ts,{bg:k===1?K.WHITE:K.YL,fg:K.OL,size:22});});
  o+=label(300,1240,'OTOT +1,2 KG',t,T('otot',62),{bg:K.GRN,size:26});o+=label(RX,1050,'LEMAK −5 KG',t,T('lemak',63),{bg:K.RD,size:26});o+=stampAt(540,640,'DUNIA NYATA LEBIH PELAN',K.OL,t,T('nyata'),30,-4);return o;}),
sc(g-0.2,'yellow','06 — JADI?',t=>{let o=titleAt(t,g,'GAK HARUS PILIH',110,K.WHITE);
  o+=BF(t,{x:300,s:0.46,expr:'smile',...BP.up(t,T('latihan',75))});[['LATIHAN BEBAN',T('latihan',75)],['PROTEIN CUKUP',T('protein',78)],['KALORI −SEDIKIT',T('kalori',79)]].forEach(([s,ts],k)=>{const q=spr(P(t,ts,0.8));if(q>0)o+=G(L(1300,780,q),640+k*140,1,1,checkTag(s,t,ts,{size:24}),(1-q)*8);});return o;}),
sc(h-0.2,'teal','',t=>{let o=titleAt(t,h,'TIM MANA LO?',120,K.YL);o+=BF(t,{expr:'grin',...BP.wave(t,h+0.2)});
  [['BULKING',T('bulking',84),K.GRN],['CUTTING',T('cutting',85),K.RD],['RECOMP',T('recomp',86),K.YL]].forEach(([s,ts,c],k)=>{o+=G(220+k*300,600+Math.sin(t*3+k)*8,popK(t,ts),popO(t,ts),tag('TIM '+s,{bg:c,fg:c===K.YL?K.OL:'#fff',size:24}),(k-1)*4);});return o;}),
];};

// ---------- V2 POLA GERAKAN ----------
SCN.v2=()=>{const a=T('Dorong'),g=T('Save');return [
sc(0,'cream','01 — BINGUNG?',t=>{let o=titleAt(t,0.1,'NGELATIH OTOT APA?',90,K.YL);o+=BF(t,{expr:'think',look:[0.4,-0.6]});o+=label(540,1230,'LIHAT ARAH GERAKANNYA',t,T('arah'),{bg:K.YL,fg:K.OL,size:28});return o;}),
sc(a-0.2,'teal','02 — 6 POLA',t=>{let o=titleAt(t,a,'6 POLA GERAKAN',104,K.YL);
  const L6=[['DORONG DEPAN','front',['DADA','BAHU DEPAN','TRISEP'],T('Dorong')],['DORONG ATAS','up',['BAHU','TRISEP'],T('Dorong',7)],['TARIK KE BADAN','pull',['PUNGGUNG TENGAH','BISEP'],T('Tarik')],['TARIK DARI ATAS','down',['PUNGGUNG SAMPING','BISEP'],T('Tarik',15)],['JONGKOK','squat',['PAHA DEPAN','BOKONG'],T('Jongkoknya')],['BUNGKUK PINGGUL','hinge',['PAHA BELAKANG','BOKONG'],T('Bungkuk')]];
  L6.forEach(([n,ar,m,ts],k)=>{o+=moveCard(t,ts,n,ar,m,k%2?810:270,620+Math.floor(k/2)*270);});
  return o;}),
sc(g-0.2,'yellow','',t=>{let o=titleAt(t,g,'SAVE BUAT CONTEKAN',90,K.WHITE);o+=BF(t,{expr:'grin',...BP.wave(t,g+0.2)});o+=cta2(t,g+0.3,'KOMEN "POLA"','SAVE');return o;}),
];};

// ---------- V3 PAGI vs MALAM ----------
SCN.v3=()=>{const a=T('Yuk'),b=T('Ronde'),c=T('Ronde',31),d=T('Ronde',44),e=T('Tapi',53),g=T('Jadi',62),h=T('Nah',71);
 const sc0=t=>{let A=0,B=0;if(t>T('menang'))B++;if(t>T('Poin',42))A++;if(t>T('Seri'))[A,B]=[A+1,B+1];return [A,B];};
 return [
sc(0,'cream','01 — DEBAT',t=>{let o=titleSwap(t,0.1,T('Jadi',7),['PAGI vs MALAM',110,K.YL],['MANA YANG BENER?',96,K.YL]);
  o+=pop(220,660,t,0.2,sunIc(t),0.8);o+=pop(RX,660,t,T('Mending'),moonIc(t),0.9);o+=BF(t,{expr:'think',look:[0,-0.6]});
  o+=label(220,820,'BADAN SEGER',t,T('seger'),{bg:K.YL,fg:K.OL,size:22});o+=label(RX,820,'TENAGA PENUH',t,T('tenaganya'),{bg:K.BLU,size:22});return o;}),
sc(a-0.2,'dark','02 — ADU FAKTA',t=>{let o=titleAt(t,a,'ADU FAKTA',130,K.YL);
  o+=pop(220,700,t,T('matahari'),sunIc(t),0.9);o+=label(220,860,'TIM PAGI',t,T('pagi',12),{bg:K.YL,fg:K.OL,size:28});
  o+=pop(RX,700,t,T('bulan'),moonIc(t),1);o+=label(RX,860,'TIM MALAM',t,T('malam',14),{bg:K.BLU,size:28});
  o+=BF(t,{x:540,y:960,s:0.38,expr:'serious'});o+=label(540,1250,'WASIT: PENELITIAN',t,T('Wasitnya'),{bg:K.WHITE,fg:K.OL,size:24});return o;}),
sc(b-0.2,'cream2','03 — TENAGA',t=>{let o=titleAt(t,b,'RONDE 1: TENAGA',100,K.YL);
  o+=BF(t,{x:300,s:0.46,...BP.curl(t,b+0.3,1.2,1),expr:'strain'});o+=pop(RX,700,t,T('jam',25),icClock(t,0.55),0.8);o+=label(RX,880,'JAM 4 SORE – 8 MALAM',t,T('jam',25),{bg:K.BLU,size:20});
  o+=label(RX,960,'PUNCAK TENAGA',t,T('tinggi'),{bg:K.YL,fg:K.OL,size:22});o+=G(540,1230,popK(t,T('menang')),popO(t,T('menang')),score(t,...sc0(t)));return o;}),
sc(c-0.2,'cream','04 — ADAPTASI',t=>{let o=titleAt(t,c,'RONDE 2: ADAPTASI',94,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:t>T('naik',38)?'grin':'tired',...BP.flex(t,T('naik',38))});o+=pop(RX,700,t,T('menyesuaikan'),sunIc(t),0.7);
  o+=label(RX,880,'RUTIN PAGI = TENAGA PAGI ↑',t,T('rutin'),{bg:K.GRN,size:18});o+=label(RX,960,'SELISIH MENGECIL',t,T('selisihnya'),{bg:K.WHITE,fg:K.OL,size:22});o+=G(540,1230,1,1,score(t,...sc0(t)));return o;}),
sc(d-0.2,'teal','05 — HASIL',t=>{let o=titleSwap(t,d,T('Seri'),['RONDE 3: HASIL',100,K.YL],['SERI!',160,K.YL]);
  o+=BF(t,{expr:'grin',...BP.flex(t,T('Tambahan'))});o+=label(250,680,'11 PENELITIAN',t,T('Gabungan'),{bg:K.WHITE,fg:K.OL,size:24});o+=label(RX,680,'OTOT &amp; KEKUATAN SAMA',t,T('sama'),{bg:K.YL,fg:K.OL,size:20});o+=G(540,1230,1,1,score(t,...sc0(t)));return o;}),
sc(e-0.2,'dark','06 — SUSAH TIDUR?',t=>{let o=titleAt(t,e,'BIKIN SUSAH TIDUR?',94,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:t>T('nggak',56)?'grin':'worried'});o+=pop(RX,680,t,T('tidur',54),icMoon(t),0.8);o+=stampAt(RX,860,'TERNYATA NGGAK',K.GRN,t,T('nggak',56),40,5);o+=label(RX,1010,'SELESAI > 1 JAM SEBELUM TIDUR',t,T('selesai'),{bg:K.WHITE,fg:K.OL,size:16});return o;}),
sc(g-0.2,'yellow','07 — JAM TERBAIK',t=>{let o=titleAt(t,g,'JAM YANG BISA RUTIN',94,K.WHITE);o+=BF(t,{expr:'grin',...BP.up(t,T('rutin',63))});o+=pop(RX,700,t,T('jadwalnya'),calendarMini(),0.8);return o;}),
sc(h-0.2,'teal','',t=>{let o=titleAt(t,h,'TIM PAGI / MALAM?',100,K.YL);o+=BF(t,{expr:'grin',...BP.wave(t,h+0.2)});o+=pop(220,660,t,T('pagi',72),sunIc(t),0.6);o+=pop(RX,660,t,T('malam',73),moonIc(t),0.7);o+=label(540,1230,'TULIS DI KOMENTAR',t,T('Tulis'),{bg:K.OL,size:28});return o;}),
];};
function calendarMini(){let s=card(-170,-130,340,260,{bg:'#fff'})+`<rect x="-170" y="-130" width="340" height="56" rx="20" fill="${K.RD}" stroke="${K.OL}" stroke-width="6"/><text y="-92" text-anchor="middle" font-family="AN" font-size="32" fill="#fff">JADWAL RUTIN</text>`;for(let i=0;i<7;i++)s+=`<rect x="${-150+i*43}" y="-50" width="36" height="40" rx="6" fill="${[0,2,4].includes(i)?K.YL:'#F1ECE2'}" stroke="${K.OL}" stroke-width="3"/>`;for(let i=0;i<7;i++)s+=`<rect x="${-150+i*43}" y="0" width="36" height="40" rx="6" fill="${[0,2,4].includes(i)?K.YL:'#F1ECE2'}" stroke="${K.OL}" stroke-width="3"/>`;return s;}

// ---------- V4 LANSIA ----------
SCN.v4=()=>{const a=T('Pertama'),b=T('Tapi',25),c=T('Masih',40),d=T('Bonusnya'),e=T('Tapi',62),g=T('Jadi',73),h=T('Nah',80);return [
sc(0,'cream','01 — MITOS',t=>{let o=titleAt(t,0.1,'UDAH TUA, NGAPAIN GYM?',80,K.YL);
  o+=BF(t,{x:330,expr:'think',look:[0.6,-0.4]});o+=label(RX,640,'OTOT GAK NAMBAH?',t,T('nambah'),{bg:K.WHITE,fg:K.OL,size:24});o+=label(RX,740,'MALAH CEDERA?',t,T('cedera'),{bg:K.RD,size:24});o+=stampAt(RX,920,'KITA BONGKAR',K.OL,t,T('bongkar'),44,-5);return o;}),
sc(a-0.2,'dark','02 — SARKOPENIA',t=>{let o=titleAt(t,a,'SARKOPENIA',130,K.YL);
  o+=G(540,820,0.95,P(t,a,0.3),I.bars(t,[['MASSA OTOT −1%/TAHUN',K.YL,0.3,T('massa')],['KEKUATAN −3–4%/TAHUN',K.RD,0.8,T('Kekuatannya')]]).replace(/y="80"/g,'y="80"'));
  o+=label(540,1120,'MAKIN TUA, MAKIN PERLU LATIHAN',t,T('dilatih'),{bg:K.GRN,size:22});return o;}),
sc(b-0.2,'cream2','03 — RISET 1',t=>{let o=titleAt(t,b,'LANSIA ±90 TAHUN',100,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:'grin',...BP.up(t,T('Hasilnya',34))});o+=label(RX,600,'10 LANSIA, 8 MINGGU',t,T('10'),{bg:K.WHITE,fg:K.OL,size:22});
  o+=pop(RX,800,t,T('kekuatannya',35),cardTxt('×3','kekuatan naik',K.GRN),0.8,3);o+=label(RX,960,'JALAN LEBIH CEPAT',t,T('jalannya',39),{bg:K.YL,fg:K.OL,size:22});return o;}),
sc(c-0.2,'teal','04 — RISET 2',t=>{let o=titleAt(t,c,'PANTI JOMPO',124,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:'grin',...BP.flex(t,T('kekuatannya',49))});o+=label(RX,600,'100 LANSIA, UMUR 87',t,T('100'),{bg:K.WHITE,fg:K.OL,size:22});
  o+=pop(RX,800,t,T('kekuatannya',49),cardTxt('×2+','kekuatan naik',K.GRN),0.8,-3);o+=label(RX,960,'NAIK TANGGA LEBIH KUAT',t,T('tangga'),{bg:K.YL,fg:K.OL,size:20});return o;}),
sc(d-0.2,'yellow','05 — BONUS',t=>{let o=titleAt(t,d,'JARANG JATUH',124,K.WHITE);
  o+=BF(t,{x:300,s:0.46,expr:'happy'});o+=pop(RX,760,t,T('23'),cardTxt('−23%','angka jatuh',K.GRN),0.9,3);o+=label(RX,940,'59 PENELITIAN',t,T('59'),{bg:K.OL,size:24});return o;}),
sc(e-0.2,'dark','06 — TAPI INGAT',t=>{let o=titleAt(t,e,'MULAI PELAN',124,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:'serious',...BP.stop(t,e+0.3)});[['RINGAN DULU',T('ringan',63)],['NAIK BERTAHAP',T('bertahap')],['KONSULTASI DOKTER',T('konsultasi')],['DIDAMPINGI PELATIH',T('didampingi')]].forEach(([s,ts],k)=>{o+=label(RX,600+k*100,'✓ '+s,t,ts,{bg:k===2?K.RD:K.WHITE,fg:k===2?'#fff':K.OL,size:20});});return o;}),
sc(g-0.2,'teal','07 — GAK ADA PERCUMA',t=>{let o=titleAt(t,g,'GAK ADA KATA PERCUMA',86,K.YL);o+=BF(t,{expr:'grin',...BP.flex(t,g+0.3)});return o;}),
sc(h-0.2,'cream','',t=>{let o=titleAt(t,h,'TAG ORANG TUAMU',100,K.YL);o+=BF(t,{expr:'grin',...BP.wave(t,h+0.2)});o+=cta2(t,T('Tag'),'TAG DI KOMEN','SHARE');return o;}),
];};

// ---------- V5 BERAT vs RINGAN ----------
SCN.v5=()=>{const a=T('49'),b=T('Tapi',20),c=T('12',26),d=T('Jadi',32),e=T('Masalahnya'),g=T('Tapi',48),h=T('Patokannya'),j=T('Lo',61);return [
sc(0,'dark','01 — MITOS',t=>{let o=titleAt(t,0.1,'BEBAN BERAT = GEDE?',94,K.YL);o+=BF(t,{...BP.curl(t,0.3,1.4,1.2),expr:'grin'});o+=stampAt(540,640,'BIKIN KAGET',K.RD,t,T('kaget'),56,-6);return o;}),
sc(a-0.2,'cream','02 — EKSPERIMEN',t=>{let o=titleAt(t,a,'49 COWOK, 2 GRUP',100,K.YL);
  o+=BF(t,{x:300,s:0.44,...BP.curl(t,T('Raka'),1.6,1.3),expr:'strain'});o+=label(300,600,'RAKA: BERAT 8–12×',t,T('Raka'),{bg:K.RD,size:22});
  o+=runnerFront({x:790,y:880,s:0.44,t,a1L:30,a2L:-60,a1R:8,a2R:L(-6,-150,t>T('Dimas')?curlCycle(t,T('Dimas'),0.8):0),holdR:0.6,expr:'smile',mouth:undefined});o+=label(790,600,'DIMAS: RINGAN 20–25×',t,T('Dimas'),{bg:K.GRN,size:20});return o;}),
sc(b-0.2,'dark','03 — ATURANNYA',t=>{let o=titleAt(t,b,'SAMPAI GAK KUAT',110,K.YL);o+=BF(t,{x:330,...BP.curl(t,b+0.2,1,1.1),expr:'strain',sweat:sweatDrops(t)});o+=pop(RX,800,t,T('kuat',23),I.meter(L(0.4,1,eio(P(t,T('kuat',23),1.2))),t),0.9);return o;}),
sc(c-0.2,'cream2','04 — HASILNYA',t=>{let o=titleSwap(t,c,T('Hasilnya',28),['12 MINGGU KEMUDIAN',90,K.YL],['GEDENYA HAMPIR SAMA',90,K.YL]);
  o+=BF(t,{x:300,s:0.44,expr:'grin',...BP.flex(t,T('Hasilnya',28))});o+=runnerFront({x:790,y:880,s:0.44,t,expr:'grin',flex:0,...(()=>{const k=eio(P(t,T('Hasilnya',28),0.6));return {a1L:L(30,86,k),a2L:L(-60,108,k),a1R:L(30,86,k),a2R:L(-60,108,k)};})()});
  o+=pop(540,700,t,T('sama',30),`<circle r="56" fill="${K.YL}" stroke="${K.OL}" stroke-width="7"/><text y="22" text-anchor="middle" font-family="LG" font-size="64" fill="${K.OL}">≈</text>`,1);return o;}),
sc(d-0.2,'teal','05 — KUNCINYA',t=>{let o=titleAt(t,d,'DEKAT TITIK MENTOK',96,K.YL);o+=BF(t,{x:300,s:0.46,expr:'serious',...BP.up(t,T('dekat'))});o+=label(RX,640,'BUKAN SEBERAT APA',t,T('seberat'),{bg:K.WHITE,fg:K.OL,size:22});o+=pop(RX,880,t,T('mentok'),I.meter(0.95,t),0.8);return o;}),
sc(e-0.2,'dark','06 — MASALAHNYA',t=>{let o=titleAt(t,e,'STOP DI REP 15?',110,K.YL);o+=BF(t,{x:300,s:0.46,...BP.curl(t,e+0.2,1.1,0.6),expr:'smile'});
  o+=pop(RX,700,t,T('15'),cardTxt('REP 15','berhenti...',K.RD),0.8,3);o+=pop(RX,940,t,T('10',44),cardTxt('+10 LAGI','masih kuat!',K.GRN),0.8,-3);o+=stampAt(540,1150,'BELUM DIHITUNG',K.RD,t,T('dihitung'),44,-4);return o;}),
sc(g-0.2,'cream','07 — NGEJAR KUAT?',t=>{let o=titleAt(t,g,'MAU KUAT MAKSIMAL?',94,K.YL);o+=BF(t,{...BP.curl(t,g+0.2,1.6,1.4),expr:'strain'});o+=label(540,620,'BEBAN BERAT JUARANYA',t,T('juaranya'),{bg:K.RD,size:26});return o;}),
sc(h-0.2,'yellow','08 — PATOKAN',t=>{let o=titleAt(t,h,'SISAIN 1–3 REP',110,K.WHITE);o+=BF(t,{x:300,s:0.46,expr:'grin',...BP.up(t,T('sisain'))});o+=pop(RX,760,t,T('sisain'),cardTxt('1–3 REP','sisa di akhir set',K.GRN),0.85,3);o+=label(RX,960,'BERAT / RINGAN: JALAN',t,T('jalan',59),{bg:K.OL,size:20});return o;}),
sc(j-0.2,'teal','',t=>{let o=titleAt(t,j,'LO BERAPA REP?',110,K.YL);o+=BF(t,{expr:'grin',...BP.wave(t,j+0.2)});o+=label(540,1230,'TULIS DI KOMENTAR',t,T('Tulis'),{bg:K.OL,size:28});return o;}),
];};

// ---------- V6 MANFAAT ANGKAT BEBAN ----------
SCN.v6=()=>{const a=T('Mulai'),b=T('Studi'),c=T('Otot',28),d=T('Bagaimana'),e=T('Tapi',51),g=T('Angkat',59);return [
sc(0,'cream','01 — LEBIH LUAS',t=>{let o=titleSwap(t,0.1,T('Ternyata'),['CUMA BIKIN GEDE?',100,K.YL],['EFEKNYA LEBIH LUAS',90,K.YL]);o+=BF(t,{expr:'grin',...BP.flex(t,0.4)});
  o+=pop(220,700,t,T('Ternyata')+0.2,bone(0.45),1,-10);o+=pop(RX,700,t,T('Ternyata')+0.4,icHeart(t),0.6);return o;}),
sc(a-0.2,'teal','02 — TULANG',t=>{let o=titleAt(t,a,'TULANG MENGUAT',110,K.YL);o+=pop(540,700,t,a+0.1,bone(1),1,Math.sin(t*1.5)*4);
  o+=label(540,860,'JARINGAN HIDUP',t,T('jaringan'),{bg:K.WHITE,fg:K.OL,size:26});o+=label(540,950,'MENGUAT SAAT DIBERI BEBAN',t,T('menguat',10),{bg:K.YL,fg:K.OL,size:22});return o;}),
sc(b-0.2,'cream2','03 — STUDI LIFTMOR',t=>{let o=titleAt(t,b,'STUDI LIFTMOR',110,K.YL);
  o+=label(540,560,'2× SEMINGGU · 30 MENIT · 8 BULAN',t,T('2x'),{bg:K.OL,size:20});
  let ch=card(-330,-210,660,420);const k1=eio(P(t,T('naik',22),1)),k2=eio(P(t,T('turun',25),1));
  ch+=`<path d="M-300,40 L300,40" stroke="${K.OL}" stroke-width="5"/><rect x="-200" y="${f(40-170*k1)}" width="140" height="${f(170*k1)}" fill="${K.GRN}" stroke="${K.OL}" stroke-width="5"/><rect x="60" y="40" width="140" height="${f(70*k2)}" fill="${K.RD}" stroke="${K.OL}" stroke-width="5"/>`;
  ch+=`<text x="-130" y="${f(20-170*k1)}" text-anchor="middle" font-family="AN" font-size="44" fill="${K.GRN}">${k1>0.5?'+2,9%':''}</text><text x="130" y="${f(100+70*k2)}" text-anchor="middle" font-family="AN" font-size="44" fill="${K.RD}">${k2>0.5?'−1,2%':''}</text><text x="-130" y="190" text-anchor="middle" font-family="JB" font-weight="800" font-size="22" fill="${K.OL}">ANGKAT BEBAN</text><text x="130" y="190" text-anchor="middle" font-family="JB" font-weight="800" font-size="22" fill="${K.OL}">KONTROL</text>`;
  o+=G(540,880,0.9,P(t,b,0.3),ch);return o;}),
sc(c-0.2,'yellow','04 — OTOT',t=>{let o=titleAt(t,c,'GERAK LEBIH LINCAH',96,K.WHITE);o+=BF(t,{expr:'grin',...BP.flex(t,c+0.3)});o+=label(540,620,'USIA BERAPA PUN',t,T('berapapun'),{bg:K.OL,size:26});return o;}),
sc(d-0.2,'teal','05 — SUASANA HATI',t=>{let o=titleAt(t,d,'SUASANA HATI?',110,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:t>T('menurunkan')?'happy':'think'});o+=label(RX,600,'33 UJI KLINIS · 1.877 ORANG',t,T('Gabungan'),{bg:K.WHITE,fg:K.OL,size:18});
  o+=pop(RX,800,t,T('depresi'),cardTxt('GEJALA ↓','depresi',K.GRN),0.8,3);o+=label(RX,980,'BUKAN PENGGANTI MEDIS',t,T('pengganti'),{bg:K.RD,size:20});return o;}),
sc(e-0.2,'dark','06 — BUKAN OBAT AJAIB',t=>{let o=titleAt(t,e,'BUKAN OBAT AJAIB',100,K.YL);o+=BF(t,{x:300,s:0.46,expr:'serious',...BP.stop(t,e+0.3)});
  [['MULAI BERTAHAP',T('bertahap')],['UTAMAKAN TEKNIK',T('teknik')],['KONSULTASI DULU',T('konsultasi')]].forEach(([s,ts],k)=>{o+=label(RX,640+k*110,'✓ '+s,t,ts,{bg:k===2?K.RD:K.WHITE,fg:k===2?'#fff':K.OL,size:22});});return o;}),
sc(g-0.2,'teal','',t=>{let o=titleAt(t,g,'INVESTASI TUBUH',110,K.YL);o+=BF(t,{expr:'grin',...BP.flex(t,g+0.3)});o+=label(540,1230,'@lebihfit',t,g+0.6,{bg:K.OL,size:32});return o;}),
];};
window.SC=SCN[V]();
