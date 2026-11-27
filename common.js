// ===== Themes =====
const TH={
 cream:{base:K.CREAM,ink:K.OL,accent:K.RD,light:true,c1:[930,560],c2:[150,1150]},
 yellow:{base:K.YL,ink:K.OL,accent:K.WHITE,light:true,c1:[160,560],c2:[940,1160]},
 teal:{base:K.TEAL,ink:K.WHITE,accent:K.YL,light:false,c1:[930,1100],c2:[150,560]},
 dark:{base:K.DARK,ink:K.WHITE,accent:K.RD,light:false,c1:[160,1100],c2:[930,600]},
 cream2:{base:'#E8E3D3',ink:K.OL,accent:K.GRN,light:true,c1:[150,600],c2:[940,1150]},
 tealD:{base:K.TEALD,ink:K.WHITE,accent:K.YL,light:false,c1:[540,900],c2:[180,1250]},
};
function titleAt(t,s,str,size,fill,y=420,stroke=K.OL){
  const k=popK(t,s,0.6), o=popO(t,s);
  return G(540,y,0.55+0.45*k,o,title(str,size,fill,stroke),(1-k)*-6);
}
function titleSwap(t,a,swap,A,B,y=420){
  const out=P(t,swap-0.05,0.22);
  let s='';
  if(out<1){const k=popK(t,a,0.6);s+=G(540,y,(0.55+0.45*k)*(1-0.3*eo(out)),popO(t,a)*(1-out),title(A[0],A[1],A[2]),(1-k)*-6);}
  s+=titleAt(t,swap+0.1,B[0],B[1],B[2],y);
  return s;
}
// kg counter text
function counter(v,size,fill){return `<text text-anchor="middle" font-family="AN" font-size="${size}" fill="${fill}" stroke="${K.OL}" stroke-width="${size*0.08}" paint-order="stroke">${Math.round(v)}<tspan font-size="${size*0.45}"> KG</tspan></text>`;}

