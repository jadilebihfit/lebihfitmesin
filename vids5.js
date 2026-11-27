// ---------- SAMPLE: TIDUR & OTOT (30 detik) ----------
const V=window.VID;
const SCN={};
SCN.v1=()=>{const a=T('Otot',4),b=T('Waktu'),c=T('Kurang'),d=T('Jadi',16),e=T('Latihan',20),g=T('Lo',23);return [
sc(0,'cream','01 — PERNAH?',t=>{let o=titleAt(t,0.1,'OTOT GAK TUMBUH?',100,K.YL);
  o+=BF(t,{x:320,s:0.46,...BP.curl(t,0.3,1.3,1),expr:'strain',sweat:sweatDrops(t)});
  o+=label(RX,600,'UDAH LATIHAN KERAS',t,T('keras'),{bg:K.OL,size:24,rot:-3});
  o+=pop(RX,800,t,T('Coba'),icMoon(t),0.9);o+=label(RX,960,'CEK TIDUR LO!',t,T('tidur'),{bg:K.YL,fg:K.OL,size:30,rot:2});return o;}),
sc(a-0.2,'teal','02 — FAKTANYA',t=>{let o=titleAt(t,a,'TUMBUHNYA PAS ISTIRAHAT',84,K.YL);
  o+=BF(t,{x:300,s:0.46,expr:'think',...BP.cross});
  o+=stampAt(RX,640,'BUKAN PAS LATIHAN',K.RD,t,T('latihan',5),44,-8);
  o+=pop(RX,900,t,T('istirahat'),I.sofa,0.62);o+=label(RX,1030,'RECOVERY',t,T('istirahat')+0.2,{bg:K.GRN,size:28});return o;}),
sc(b-0.2,'dark','03 — TIDUR NYENYAK',t=>{let o=titleAt(t,b,'TIDUR = PERBAIKAN',100,K.YL);
  o+=pop(540,700,t,T('nyenyak')-0.3,I.bars(t,[['HORMON PERTUMBUHAN',K.GRN,0.95,T('pertumbuhan')],['PERBAIKAN OTOT',K.YL,0.9,T('diperbaiki')],['HORMON STRES',K.RD,0.15,T('pertumbuhan')]]),0.8);
  o+=BF(t,{x:540,y:1010,s:0.36,expr:'happy',...BP.flex(t,T('diperbaiki'))});return o;}),
sc(c-0.2,'yellow','04 — KURANG TIDUR',t=>{let o=titleAt(t,c,'KURANG TIDUR?',110,K.RD);
  o+=BF(t,{x:320,s:0.46,expr:'tired',...BP.arms(t,c),sweat:sweatDrops(t)});
  o+=pop(RX,620,t,c+0.2,icBattery(0.15,t),0.9);
  o+=label(RX,780,'STRES NAIK ↑',t,T('stres'),{bg:K.RD,size:28,rot:-3});
  o+=label(RX,900,'PEMULIHAN LAMBAT',t,T('pemulihan'),{bg:K.OL,size:24,rot:2});return o;}),
sc(d-0.2,'cream2','05 — TARGETNYA',t=>{let o=titleAt(t,d,'7-9 JAM TIAP MALAM',96,K.YL);
  o+=BF(t,{x:320,s:0.46,expr:'grin',...(t<e?BP.up(t,T('7')):BP.flex(t,e))});
  o+=pop(RX,700,t,T('7'),icClock(t,null,K.WHITE),0.85);
  o+=stampAt(RX,920,'TIDUR SERIUS',K.GRN,t,T('serius'),56,-6);return o;}),
sc(g-0.2,'teal','',t=>{let o=titleAt(t,g,'LO TIDUR BERAPA JAM?',90,K.YL);
  o+=BF(t,{expr:'grin',...BP.wave(t,g+0.2)});o+=cta2(t,T('Tulis'),'KOMEN','SHARE');return o;}),
];};
window.SC=SCN[V]();
