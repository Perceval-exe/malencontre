// Variantes de créatures, nouvelles créatures, attributs d'élite et objets des sorts.
Object.assign(C,{fromage:'#e0b23c',croute:'#b5452e',citrouille:'#d9772a',bouleau:'#cfc6b4',sang:'#8a2a2c',oie:'#ece4d2',becs:'#e08a30',cochon:'#c98a7a',cochon2:'#9c6257',crabe:'#b04a34',crabe2:'#7c3226',bronze:'#8a7038',cuir:'#6e4a32',nuit:'#2f3446',vieilor:'#c9a24a',encre:'#3a4a78',papier:'#ece0bf'});
const TETE = P0(5,1.55,.1), BRD = P0(4,1.48,.05,.28), BRG = P0(3,1.48,.05,-.28);
const jupe = (g,c,h=.8,r=.44) => g.cyl(0,.24+h/2,0,r,.23,h,8,c,{l:L.tissu});
const manche = (g,x,y,z,h,rx,o,c=C.bois,e=.028) => g.cyl(x,y,z,e,e,h,6,c,{...o,l:L.bois,r:[rx,0,0]});
const yeux = (g,x,y,z,r,o={},c=C.malL) => { for (const s of [-1,1]) g.sph(s*x,y,z,r,r*1.15,r*.6,c,{l:L.lueur,...o}); };
const cornes = (g,x,y,z,h,o={},c=C.os,rz=.6) => { for (const s of [-1,1]) { g.cyl(s*x,y+h*.3,z,h*.17,h*.11,h*.6,5,c,{l:L.os,...o,r:[-.1,0,-s*rz]}); g.cyl(s*(x+Math.sin(rz)*h*.45),y+h*.78,z-.02,h*.11,.004,h*.55,5,c,{l:L.os,...o,r:[-.25,0,s*.15]}); } };
const VAR = {
};
Object.assign(MOD,{
  balle() { return new Geo().sph(0,0,0,.2,.2,.2,'#ff70d8',{l:L.lueur}).sph(0,.05,.06,.12,.12,.12,'#ffe8fa',{l:L.lueur}); },
  // ===== Attributs d'élite, portés au-dessus ou autour de la créature
  el_enrage() { const g = new Geo(); cornes(g,.2,.02,0,.62,{},'#5a2020',.9); for (let i = 0; i < 7; i++) { const a = i/7*TAU; g.cyl(Math.cos(a)*.17,.26+(i%2)*.1,Math.sin(a)*.17,.1,.003,.5+(i%2)*.2,4,i%2 ? '#ff4a2a' : '#ffa03a',{l:L.lueur,r:[Math.sin(a)*.3,0,-Math.cos(a)*.3]}); } return g; },
  el_cuirasse() { const g = new Geo(); for (let i = 0; i < 3; i++) { const a = i/3*TAU, x = Math.sin(a)*1.0, z = Math.cos(a)*1.0; g.box(x,0,z,.62,.8,.1,C.armure,{l:L.metal,r:[0,a,0],t:1.15}); g.box(x*1.05,0,z*1.05,.12,.7,.06,'#8fc0ff',{l:L.lueur,r:[0,a,0]}); g.box(x*1.05,.08,z*1.05,.46,.12,.06,'#8fc0ff',{l:L.lueur,r:[0,a,0]}); g.cyl(x,-.5,z,.31,.02,.3,4,C.armure2,{l:L.metal,r:[Math.PI,a+.78,0]}); } return g; },
  el_instable() { const g = new Geo(); for (let i = 0; i < 4; i++) { const a = i/4*TAU, x = Math.sin(a)*.95, z = Math.cos(a)*.95, y = i%2 ? .3 : -.2; g.sph(x,y,z,.2,.2,.2,C.noir,{l:L.metal}); g.cyl(x,y+.22,z,.06,.05,.1,5,C.fer2,{l:L.metal}); g.sph(x,y+.33,z,.08,.12,.08,'#ffd24a',{l:L.lueur}); g.box(x*1.16,y,z*1.16,.16,.07,.05,'#ff8a2a',{l:L.lueur,r:[0,a,0]}); } return g; },
  el_scinde() { const g = new Geo(); for (let i = 0; i < 6; i++) { const a = i/6*TAU; g.cyl(Math.cos(a)*.34,.16,Math.sin(a)*.34,.07,.004,.34,4,'#8dff8a',{l:L.lueur,r:[Math.sin(a)*-.35,0,Math.cos(a)*.35]}); } g.cyl(0,.02,0,.36,.36,.08,9,'#4fae58',{l:L.lueur,creux:1}); return g; },
  // ===== Objets des sorts
  fiole2() { const g = new Geo(); g.cyl(0,-.08,0,.3,.12,.42,7,'#4ac8f0',{l:L.lueur}); g.cyl(0,.24,0,.07,.07,.26,6,'#e8f8ff',{l:L.uni}); g.cyl(0,.4,0,.1,.1,.08,6,C.bois2,{l:L.bois}); return g; },
  fiole3() { const g = new Geo(); g.box(0,-.02,0,.36,.4,.36,'#ff9a3a',{l:L.lueur,t:.8}); g.cyl(0,.26,0,.09,.08,.18,6,'#fff0d8',{l:L.uni}); g.sph(0,.4,0,.09,.08,.09,C.croute,{l:L.uni}); return g; },
  livre() { const g = new Geo(); for (const s of [-1,1]) { const o = {p:s < 0 ? 3 : 4,pv:[0,0,s*.03]}; g.box(0,.0,s*.3,.72,.05,.54,'#7a2f3a',{...o,l:L.peau}); g.box(0,.075,s*.28,.62,.1,.46,C.papier,{...o,l:L.uni}); for (let i = 0; i < 3; i++) g.box(-.02,.13,s*(.14+i*.12),.44,.012,.04,'#6a5a48',{...o,l:L.uni}); for (const k of [-1,1]) g.box(k*.31,.0,s*.52,.12,.07,.12,C.vieilor,{...o,l:L.metal}); } g.cyl(0,-.02,0,.06,.06,.74,6,'#5a2028',{l:L.peau,r:[0,0,1.57]}); g.sph(0,.14,0,.07,.07,.07,C.malL,{l:L.lueur}); return g; },
  livre2() { const g = new Geo(); for (const s of [-1,1]) { const o = {p:s < 0 ? 3 : 4,pv:[0,0,s*.03]}; g.box(0,.0,s*.3,.72,.05,.54,'#2f5a6a',{...o,l:L.peau}); g.box(0,.075,s*.28,.62,.1,.46,C.papier,{...o,l:L.uni}); g.sph(0,.13,s*.28,.1,.02,.1,C.cyanL,{...o,l:L.lueur}); for (let i = 0; i < 4; i++) g.cyl(-.24+i*.16,.14,s*.53,.04,.004,.14,4,C.os,{...o,l:L.os,r:[s*1.2,0,0]}); } g.cyl(0,-.02,0,.06,.06,.74,6,'#1f4250',{l:L.peau,r:[0,0,1.57]}); return g; },
  page() { return new Geo().box(0,0,0,.34,.02,.46,C.papier,{l:L.lueur}).box(0,.015,0,.22,.02,.3,'#c8a8e8',{l:L.lueur}); },
  cage() { const g = new Geo(), O = C.vieilor; g.cyl(0,-.36,0,.4,.4,.08,8,O,{l:L.metal}); g.cyl(0,.1,0,.4,.4,.05,8,O,{l:L.metal,creux:1}); for (let i = 0; i < 8; i++) { const a = i/8*TAU; g.box(Math.cos(a)*.38,-.12,Math.sin(a)*.38,.035,.48,.035,O,{l:L.metal}); g.box(Math.cos(a)*.21,.28,Math.sin(a)*.21,.035,.46,.035,O,{l:L.metal,r:[Math.sin(a)*-.95,0,Math.cos(a)*.95]}); } g.sph(0,.46,0,.08,.08,.08,O,{l:L.metal}); g.cyl(0,.6,0,.12,.12,.04,7,O,{l:L.metal,r:[1.57,0,0],creux:1}); g.sph(0,-.12,0,.16,.19,.18,'#b8c8ff',{l:L.lueur}); for (const s of [-1,1]) { g.cyl(s*.08,.1,.02,.05,.004,.14,4,'#b8c8ff',{l:L.lueur}); g.box(s*.06,-.05,.16,.05,.06,.03,C.noir,{l:L.uni}); } return g; }, // une petite chouette fantôme dedans
  dalle() { const g = new Geo(); g.box(0,.1,0,.9,.5,.7,C.pierre2,{l:L.roche,r:[.5,0,.12]}); g.box(.32,-.05,.2,.44,.36,.4,C.pierre,{l:L.roche,r:[.3,.6,-.2]}); return g; },
  glacon() { const g = new Geo(); for (const [x,z,h,rx,rz] of [[0,0,1.5,.35,.05],[.3,.12,.95,.3,-.4],[-.28,.06,.85,.25,.45]]) g.cyl(x,h*.42,z,h*.15,.004,h,5,'#bff0ff',{l:L.lueur,f:1,r:[rx,0,rz]}); g.cyl(0,.5,.1,.1,.004,1.2,4,'#ffffff',{l:L.lueur,f:1,r:[.35,0,.05]}); return g; },
  etoile() { const g = new Geo(); for (let i = 0; i < 5; i++) { const a = i/5*TAU; g.cyl(Math.sin(a)*.24,Math.cos(a)*.24,0,.17,.004,.5,4,'#ffe27a',{l:L.lueur,r:[0,0,-a]}); } g.sph(0,0,0,.2,.2,.16,'#fffbe0',{l:L.lueur}); return g; },
  faucille() { const g = new Geo(); g.cyl(0,0,.75,.035,.035,1.2,6,C.bois2,{l:L.bois,r:[1.57,0,0]}); for (let i = 0; i < 6; i++) g.box(.14+i*.24,0,1.3-i*i*.035,.28,.05,.34-i*.05,i > 3 ? '#ffc8d0' : '#ff7a8a',{l:L.lueur,r:[0,.12+i*.13,0]}); return g; },
  crist() { const g = new Geo(); cristal(g,0,0,0,1.1,.1,.05); cristal(g,.26,0,.1,.7,.2,-.5); cristal(g,-.24,0,.05,.6,-.1,.55); return g; }
});
const bassinNb = k => 1+(VAR[k]?.length||0);
