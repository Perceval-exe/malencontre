// Rendu : matières peintes par le code, kit de modèles, réserves d'instances, ombres et effets.
const V = THREE, TAU = Math.PI*2;
const rnd = (a=1,b) => b === undefined ? Math.random()*a : a+Math.random()*(b-a), pickOf = a => a[Math.random()*a.length|0];
const clamp = (v,a,b) => v < a ? a : v > b ? b : v, lerp = (a,b,k) => a+(b-a)*k, smooth = (a,b,v) => { v = clamp((v-a)/(b-a),0,1); return v*v*(3-2*v); };
const rgb = h => { const n = parseInt(h.slice(1),16); return [(n>>16)/255,(n>>8&255)/255,(n&255)/255]; };
const hash = (x,y,s=0) => { let h = Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177); h = Math.imul(h^h>>>13,1103515245); return ((h^h>>>16)>>>0)/4294967296; };
function noise(x,y,s=0,per=0) { const X = Math.floor(x), Y = Math.floor(y), fx = x-X, fy = y-Y, u = fx*fx*(3-2*fx), v = fy*fy*(3-2*fy), w = n => per ? ((n%per)+per)%per : n;
  return lerp(lerp(hash(w(X),w(Y),s),hash(w(X+1),w(Y),s),u),lerp(hash(w(X),w(Y+1),s),hash(w(X+1),w(Y+1),s),u),v); }

// --- Textures 64×64 façon PS1 : matières posterisées, puis lutins et visages peints au pixel.
const L = {uni:0,herbe:1,terre:2,roche:3,brique:4,ecorce:5,feuille:6,ble:7,bois:8,peau:9,metal:10,tissu:11,lueur:12,os:13,chaume:14,torchis:15,herbeS:16,bleS:17,feuS:18,fleurS:19,fougS:20,pinS:21,visage:22,epouv:23,boul:24,masque:25,fenetre:26,porte:27,vitrail:28,torse:29,oeil:30,visiere:31,plume:32,lavande:33,tourne:34,pavot:35,rose:36,lierre:37,bleuet:38,grain:39};
const TX = 256, TEX = (() => {
  const N = 40, S = 64, D = new Uint8Array(S*S*4*N), F = (x,y,f,s) => noise(x/TX*f,y/TX*f,s,f), fb = (x,y,f,s) => F(x,y,f,s)*.55+F(x,y,f*2,s+50)*.28+F(x,y,f*4,s+90)*.17, T = [];
  const vor = (x,y,f,s) => { const X = x/TX*f, Y = y/TX*f, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9, id = 0; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const p = ((i+u)%f+f)%f, q = ((j+v)%f+f)%f, dx = i+u+.15+hash(p,q,s)*.7-X, dy = j+v+.15+hash(p,q,s+1)*.7-Y, d = Math.sqrt(dx*dx+dy*dy); if (d < a) { b = a; a = d; id = hash(p,q,s+2); } else if (d < b) b = d; } return [a,b-a,id]; };
  const g = (v,h,r=1,b=1) => [v*r,v,v*b,h];
  T[0] = T[12] = () => [1,1,1,.5];
  T[1] = (x,y) => { const a = fb(x,y,6,1), b = F(x+F(x,y,12,3)*18,y,64,2)*.6+F(x,y,40,4)*.4, p = fb(x,y,14,6); const v = .62+a*.34+b*.24; return [v*(.86+p*.28),v,v*(.72+p*.2),b]; };
  T[2] = (x,y) => { const a = fb(x,y,5,8), [d,e,id] = vor(x,y,18,9), p = id > .72 ? smooth(.42,.25,d) : 0; const v = .66+a*.34+p*(.1+id*.12)+F(x,y,90,11)*.08; return [v,v*(.96+p*.04),v*(.9+p*.1),a*.5+p*.5]; };
  T[3] = (x,y) => { const w = fb(x,y,4,12)*60, [d,e,id] = vor(x+w*.4,y+w,5,13), c = smooth(0,.07,e), a = fb(x,y,9,14), m = smooth(.56,.7,fb(x,y,5,15)); const v = (.6+id*.16+a*.34)*(.62+.38*c); return [v*(1-m*.16),v*(1+m*.02),v*(1-m*.28),c*.7+a*.3]; };
  T[4] = (x,y) => { const h = 42.67, r = Math.floor(y/h), W = 64, X = (x+(r%2)*32+hash(r,1,16)*10)%TX, k = Math.floor(X/W), bx = X%W+F(x,y,24,17)*5-2.5, by = y%h+F(x,y,24,18)*5-2.5, e = Math.min(bx,W-bx,by,h-by), c = smooth(1.5,7,e), id = hash(k,r,19); const v = lerp(.42,.7+id*.24+fb(x,y,10,20)*.2,c); return [v*(1+(id-.5)*.08),v,v*(1-(id-.5)*.12),c*.8+F(x,y,30,21)*.2]; };
  T[5] = (x,y) => { const a = Math.abs(F(x+F(x,y,6,22)*26,y*.22,26,23)-.5)*2, c = smooth(0,.4,a), m = smooth(.6,.75,fb(x,y,5,24)); const v = .46+c*.4+fb(x,y,12,25)*.18; return [v*(1-m*.2),v*(.97+m*.06),v*(.92-m*.25),c]; };
  T[6] = (x,y) => { const [d,e,id] = vor(x,y,13,26), c = smooth(0,.22,e), n = Math.abs(Math.sin(d*22))*.06; const v = .52+id*.34+c*.18-n; return [v*(.88+id*.2),v,v*(.74+id*.1),c*.6+id*.4]; };
  T[7] = (x,y) => { const b = F(x+F(x,y,8,27)*14,y*.2,52,28), a = fb(x,y,6,29); const v = .58+b*.32+a*.2; return [v,v*.97,v*.82,b]; };
  T[8] = (x,y) => { const p = Math.floor(y/42.67), e = y%42.67, s = (x+hash(p,1,30)*200)%TX, k = F(x*.3,y+F(x,y,5,31)*16,44,32), c = Math.min(smooth(0,3.5,e),smooth(0,3.5,42.67-e),smooth(0,3,s)), n = Math.hypot(Math.min(Math.abs(s-9),Math.abs(s-TX+7)),e-21) < 3 ? -.3 : 0; const v = (.6+hash(p,2,33)*.18+k*.3)*(.5+.5*c)+n; return [v,v*.97,v*.9,c*.75+k*.25]; };
  T[9] = (x,y) => { const a = fb(x,y,7,34), [d,e] = vor(x,y,30,35); const v = .78+a*.26+smooth(0,.3,e)*.05; return [v,v*(.97+a*.03),v*(.95+a*.05),a*.6+e*.3]; };
  T[10] = (x,y) => { const a = F(x*.25,y,60,36), b = fb(x,y,5,37), r = smooth(.58,.72,b), c = hash(x>>3,y>>1,38) > .985 ? .2 : 0; const v = .72+a*.16+b*.18+c; return [v*(1+r*.02),v*(1-r*.12),v*(1.02-r*.3),a*.4+b*.6]; };
  T[11] = (x,y) => { const w = (Math.sin(x/TX*TAU*64)+Math.sin(y/TX*TAU*64))*.25+.5, a = fb(x,y,5,39), t = smooth(.62,.7,fb(x,y,9,40)); const v = .72+a*.26+w*.08-t*.1; return [v,v,v,w*.35+a*.65]; };
  T[13] = (x,y) => { const [d,e] = vor(x,y,6,41), c = smooth(0,.05,e), a = fb(x,y,8,42); const v = (.74+a*.28)*(.76+.24*c); return [v,v*.98,v*.93,c*.6+a*.4]; };
  T[14] = (x,y) => { const r = Math.floor(y/32), e = y%32, b = F(x+F(x,y,10,43)*8,y*.12,70,44), k = smooth(0,9+b*10,e), a = fb(x,y,5,45); const v = (.52+b*.36+a*.18)*(.55+.45*k); return [v,v*(.97-a*.03),v*(.88-a*.06),b*.5+k*.5]; };
  T[15] = (x,y) => { const a = fb(x,y,5,46), [d,e] = vor(x,y,7,47), c = 1-(1-smooth(0,.035,e))*smooth(.5,.62,fb(x,y,3,48)); const v = (.78+a*.24)*(.8+.2*c); return [v,v*(.985),v*(.94+a*.04),a*.7+c*.3]; };
  // Pinceau : y part du haut. a = 1 plein, .5 lumineux, 0 découpé
  const toile = fn => { const p = new Float32Array(S*S*4), set = (x,y,c,a=1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= S || y >= S) return; const i = ((S-1-y)*S+x)*4; p[i] = c[0]; p[i+1] = c[1]; p[i+2] = c[2]; p[i+3] = a; }, R = (x,y,w,h,c,a=1,g=.08) => { c = rgb(c); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const k = 1+(hash(x+i,y+j,71)-.5)*g*2; set(x+i,y+j,c.map(v => v*k),a); } }, O = (x,y,rx,ry,c,a=1,g=.08) => { c = rgb(c); for (let i = -rx; i <= rx; i++) for (let j = -ry; j <= ry; j++) if ((i/rx)**2+(j/ry)**2 <= 1) { const k = 1+(hash(x+i,y+j,72)-.5)*g*2-(j/ry)*.1; set(x+i,y+j,c.map(v => v*k),a); } }; fn(set,R,O); return p; };
  const mel = (a,b,k) => a.map((v,i) => lerp(v,b[i],k)), Z = {};
  // Masses de feuilles : des bouquets superposés, chacun éclairé d'en haut à gauche en quatre tons francs
  const masse = (set,B,ton,dent=1) => { const id = new Int16Array(S*S).fill(-1), dd = new Float32Array(S*S); B.forEach(([cx,cy,r],i) => { for (let y = Math.max(0,cy-r-3|0); y < Math.min(S,cy+r+4); y++) for (let x = Math.max(0,cx-r-3|0); x < Math.min(S,cx+r+4); x++) { const a = Math.atan2(y-cy,x-cx), k = Math.round(a/TAU*r*2.1), R = r*(.94+(hash(k,i,77)-.5)*.24*dent+Math.abs(((a/TAU*r*2.1-k)))*-.22*dent), d = Math.hypot(x-cx,(y-cy)*1.12)/R; if (d <= 1) { id[y*S+x] = i; dd[y*S+x] = ((x-cx)*-.42+(y-cy)*-.80)/r-(d > .8 ? .22 : 0); } } });
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = id[y*S+x]; if (i < 0) continue; const X = x>>1, Y = y>>1, v = dd[y*S+x]+(hash(X+(Y%2)*3,Y,31+i)-.5)*.42, n = y+2 < S ? id[(y+2)*S+x] : -1; set(x,y,ton(n > i ? 0 : v > .42 ? 3 : v > .02 ? 2 : v > -.42 ? 1 : 0,i)); } };
  const LISTE = (n,s,r,r0,r1,dy=0) => Array.from({length:n},(_,i) => { const a = i*2.39996+s, q = Math.sqrt((n-i)/n)*r; return [32+Math.cos(a)*q,32+dy+Math.sin(a)*q*.94,lerp(r0,r1,hash(i,s|0,5))]; });
  const lame = (set,x0,y0,h,ln,w,c,o,cr=1) => { for (let k = 0; k < h; k++) { const t = k/h, x = Math.round(x0+ln*Math.pow(t,1.7)), L = Math.max(1,Math.round(w*(1-Math.pow(t,cr*1.6)))), v = .46+t*.62; for (let q = 0; q < L; q++) set(x+q,y0-k,(q === 0 && L > 1 || t > .82 ? c : o).map(z => z*v)); } };
  Z[16] = toile(set => { for (let i = 0; i < 19; i++) { const x0 = 9+(i*29%46)+hash(i,1,1)*3, m = 1-Math.abs(x0-32)/50, h = (20+hash(i,2,1)*36)*m, b = i < 8 ? .72 : 1, c = mel(rgb('#a5ae5c'),rgb('#7f9650'),hash(i,4,1)); lame(set,x0,63,h,(x0-32)*.42+(hash(i,3,1)-.5)*12,4,c.map(q => q*b*1.08),c.map(q => q*b*.8)); } });
  Z[17] = toile(set => { for (let i = 0; i < 13; i++) { const x0 = 4+(i*23%56), h = 36+hash(i,2,2)*13, ln = (hash(i,3,2)-.5)*10, b = i < 5 ? .8 : 1; for (let k = 0; k < h; k++) { const t = k/h, x = Math.round(x0+ln*t*t), c = mel(rgb('#6f5428'),rgb('#c39c50'),t).map(q => q*b); set(x,63-k,c); set(x+1,63-k,c.map(q => q*.8)); } const X = Math.round(x0+ln); for (let k = 0; k < 13; k++) { const w = k < 2 || k > 11 ? 1 : 2, y = 63-h-k+3; for (let q = -w; q <= w; q++) set(X+q,y,(k%3 === 0 ? rgb('#b07f36') : q < 0 ? rgb('#f0cc78') : q ? rgb('#c8944a') : rgb('#dcb05a')).map(z => z*b)); } if (i%2) { set(X-1,63-h-11,rgb('#f0cc78')); set(X-2,63-h-12,rgb('#f0cc78')); set(X+1,63-h-12,rgb('#dcb05a')); } } });
  Z[18] = toile(set => masse(set,LISTE(13,2,19,10,13),(t,i) => { const v = [.40,.60,.80,1.0][t]*(.95+(i%3)*.04); return [v,v*(t > 2 ? 1.0 : .97),v*(.92-t*.02)]; }));
  Z[19] = toile(set => { for (let i = 0; i < 11; i++) { const x0 = 9+(i*19%46); lame(set,x0,63,14+hash(i,2,1)*16,(x0-32)*.3,3,[.52,.62,.32],[.38,.46,.24]); } for (let i = 0; i < 6; i++) { const x = 9+i*9+Math.round(hash(i,3,1)*3), y = 16+Math.round(hash(i,4,1)*22), c = rgb(['#f2ead2','#dd6a48','#eab64a'][i%3]); for (let k = y; k < 63; k++) set(x,k,[.36,.46,.24]); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const d = Math.abs(a)+Math.abs(b), m = Math.max(Math.abs(a),Math.abs(b)); if (d <= 5 && m <= 3 && !(m === 3 && Math.min(Math.abs(a),Math.abs(b)) === 0 && 0)) set(x+a,y+b,c.map(q => q*(b > 1 ? .74 : a < 0 && b < 1 ? 1.06 : .92))); } for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) set(x+a,y+b,b > 0 ? rgb('#9a6420') : rgb('#e0a030')); } });
  Z[20] = toile(set => { for (const i of [0,6,1,5,2,4,3]) { const a = (i/6-.5)*2.3, L0 = 40+hash(i,1,5)*10, b = .72+(3-Math.abs(i-3))*.1; for (let k = 0; k < L0; k++) { const t = k/L0, x = 32+Math.sin(a)*k*.92, y = 62-Math.cos(a*.8)*k*1.12+t*t*20, w = Math.round(Math.sin(Math.min(1,t*1.15)*2.9)*7), f = k%5; if (f < 3) for (let q = -w; q <= w; q++) set(x+q*Math.cos(a),y+Math.abs(q)*.55+q*Math.sin(a)*.6,(q < 0 ? [.52,.68,.36] : [.36,.50,.27]).map(v => v*b*(f === 2 ? .74 : 1)*(.7+t*.42))); set(x,y,[.58,.62,.34].map(v => v*b)); } } });
  Z[21] = toile(set => { for (let r = 7; r >= 0; r--) { const y0 = r*7, W = 7+r*3.4; for (let x = 0; x < 64; x++) { const d = Math.abs(x-31.5); if (d > W) continue; const dent = Math.abs(((x+r*3)%8)-3.5), bas = y0+13-dent*1.7-d*d*.004+(hash((x+r*3)>>3,r,7)-.5)*3; for (let y = y0+(d*d*.012|0); y < bas; y++) { const t = (y-y0)/13, q = t < .3 ? 1.0 : t < .62 ? .82 : .64, e = dent < 1 ? .1 : 0; set(x,y,[(q+e)*.90,q+e,(q+e)*.92]); } } } });
  const peau = (R,O,c,c2) => { R(0,0,64,64,c,1,.1); R(0,0,64,9,c2); R(0,0,7,64,c2); R(57,0,7,64,c2); O(32,30,22,24,c); };
  Z[22] = toile((set,R,O) => { peau(R,O,'#a79a78','#7d7259'); R(8,17,20,6,'#6e634d'); R(36,17,20,6,'#6e634d'); O(19,27,9,7,'#231a26'); O(45,27,9,7,'#231a26'); O(20,27,4,3,'#d85cff',.5); O(44,27,4,3,'#d85cff',.5); R(19,26,2,2,'#ffe6ff',.5); R(43,26,2,2,'#ffe6ff',.5); R(29,24,6,15,'#b9ab86'); R(35,26,2,14,'#7d7259'); R(28,38,9,2,'#5d523f'); O(32,50,14,8,'#1d1218'); for (let i = 0; i < 6; i++) { R(20+i*4,43+(i%2),3,4,'#cfc094'); if (i%3) R(21+i*4,54,3,3,'#b8a878'); } for (let i = 0; i < 16; i++) { set(6+i*.8,62-i*2.2,rgb('#a63fd0')); set(57-i*.5+Math.sin(i)*2,6+i*2,rgb('#8a34b0')); } R(10,36,6,8,'#8d8064'); R(48,36,6,8,'#8d8064'); });
  Z[23] = toile((set,R,O) => { R(0,0,64,64,'#a8936a',1,.2); for (let i = 0; i < 64; i += 4) for (let k = 0; k < 64; k++) if ((k+i)%3) set(i,k,rgb('#8f7a55')); O(18,26,9,10,'#1c151d'); O(46,24,9,11,'#1c151d'); O(18,27,4,5,'#d85cff',.5); O(46,25,4,5,'#d85cff',.5); for (let x = 9; x < 56; x++) { const y = 46+Math.sin((x-9)/47*3.1)*8; R(x,y,1,3,'#1c151d'); if (x%6 === 0) R(x,y-4,2,11,'#3b2a20'); } R(30,33,5,6,'#5a4630'); R(2,2,12,14,'#7c5a44'); for (let i = 0; i < 5; i++) R(14,2+i*3,3,1,'#2c201a'); });
  Z[24] = toile((set,R,O) => { peau(R,O,'#c2a588','#97795f'); O(14,40,9,8,'#b07a62'); O(50,40,9,8,'#b07a62'); R(9,17,18,4,'#5c4434'); R(37,17,18,4,'#5c4434'); O(20,26,6,5,'#231a26'); O(44,26,6,5,'#231a26'); O(20,26,3,2,'#d85cff',.5); O(44,26,3,2,'#d85cff',.5); O(32,34,7,6,'#b98468'); R(13,42,38,6,'#5c4434'); R(9,44,6,8,'#5c4434'); R(49,44,6,8,'#5c4434'); R(22,50,20,6,'#2a171a'); });
  Z[25] = toile((set,R,O) => { // grand-duc : disques de plumes, sourcils en V, bec crochu
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const k = .8+hash(x>>1,y>>2,40)*.3; set(x,y,[.36*k,.27*k,.19*k]); }
    for (const cx of [17,46]) for (let y = 6; y < 56; y++) for (let x = 0; x < 64; x++) { const dx = (x-cx)/16.5, dy = (y-30)/20, d = Math.hypot(dx,dy); if (d > 1 || (cx < 32 ? x > 32 : x < 32)) continue; const a = Math.atan2(dy,dx), st = Math.sin(a*17) > .3 ? .1 : 0, v = d > .88 ? .22 : .50+d*.22-st; set(x,y,d > .88 ? [.17,.11,.09] : [v*1.12,v*.90,v*.66]); }
    for (const cx of [18,45]) { O(cx,29,10,10,'#1a1110'); O(cx,29,8,8,'#f08c1e',.5,.08); O(cx,29,6,6,'#ffb832',.5,.06); O(cx,29,3,4,'#120a0c'); R(cx-4,25,2,2,'#fff3c8',.5); }
    for (let i = 0; i < 27; i++) for (const s2 of [-1,1]) { const x = 32+s2*i, y = 24-i*.62; for (let k = 0; k < 7; k++) set(x,y-k+1,k < 2 ? [.13,.08,.07] : [.66-k*.05,.55-k*.05,.40-k*.04]); }
    for (let y = 30; y < 52; y++) { const w = Math.round(5*(1-Math.pow((y-30)/22,1.6))); for (let q = -w; q <= w; q++) set(32+q,y,q < 0 ? [.42,.38,.36] : [.24,.21,.22]); } R(31,33,1,10,'#8d857d'); R(29,37,1,2,'#0c0808'); R(35,37,1,2,'#0c0808');
    for (let y = 50; y < 64; y++) for (let x = 6; x < 58; x++) { const v = (x*2+y*3)%9 < 3 ? .34 : .74; set(x,y,[v,v*.88,v*.70]); } });
  Z[26] = toile((set,R) => { R(0,0,64,64,'#4a3526'); for (const x of [6,34]) for (const y of [6,25,44]) { R(x,y,24,14,'#e39a42',.5,.1); R(x+2,y+2,12,6,'#ffd584',.5,.06); R(x,y+11,24,3,'#a8602c',.5); } R(0,0,64,2,'#6d5038'); R(0,60,64,4,'#2e2018'); });
  Z[27] = toile((set,R,O) => { for (let i = 0; i < 6; i++) { R(i*11,0,10,64,['#6d4a30','#5f4029','#75512f'][i%3],1,.18); R(i*11+10,0,1,64,'#24180f'); } for (const y of [9,48]) { R(0,y,50,6,'#3a3a40'); R(0,y,50,1,'#6a6a72'); for (let i = 0; i < 4; i++) O(6+i*13,y+3,1,1,'#8d8d96'); } O(53,34,4,4,'#8a6a34'); O(53,34,2,2,'#1a120c'); R(0,0,64,3,'#2c1e14'); });
  Z[28] = toile((set,R) => { R(0,0,64,64,'#2a2430'); const c = ['#c8442e','#e0a03a','#3f6f9a','#7a3f94','#4d8a5a']; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) R(3+x*10,2+y*8,8,6,c[(hash(x < 3 ? x : 5-x,y,9)*5)|0],.5,.14); });
  Z[29] = toile((set,R) => { R(0,0,64,64,'#c4b592',1,.12); for (let i = 0; i < 9; i++) R(4+i*7,0,2,64,'#a89a78',1,.1); R(28,0,8,34,'#7d6f56'); for (let i = 0; i < 5; i++) { R(26,3+i*6,12,1,'#5a4430'); R(30,4+i*6,4,2,'#5a4430'); } R(8,34,16,15,'#8c6a4a',1,.12); for (let i = 0; i < 5; i++) { R(7,34+i*3,2,1,'#3c2a1c'); R(23,35+i*3,2,1,'#3c2a1c'); } R(42,40,14,18,'#6d3a3e',1,.2); for (let x = 0; x < 64; x++) R(x,58+hash(x>>1,1,4)*4,1,6,'#6e6048'); });
  Z[30] = toile((set,R,O) => { R(0,0,64,64,'#2a2028'); O(32,32,31,31,'#6d6068'); O(32,32,27,27,'#c44ae8',.5,.12); O(32,32,20,20,'#f0a0ff',.5,.1); O(32,32,6,18,'#170d1c'); for (let i = 0; i < 14; i++) { const a = i/14*TAU; for (let k = 20; k < 27; k++) set(32+Math.cos(a+k*.04)*k,32+Math.sin(a+k*.04)*k,rgb('#7a1f9c')); } });
  Z[31] = toile((set,R,O) => { R(0,0,64,64,'#5b5f66',1,.16); R(0,0,64,6,'#3b3e45'); R(4,22,56,13,'#17141b'); R(8,26,48,5,'#d85cff',.5); R(20,27,24,2,'#ffe6ff',.5); R(30,0,4,22,'#80858d'); R(30,35,4,29,'#80858d'); for (let i = 0; i < 4; i++) for (const x of [12,20,42,50]) R(x,42+i*5,3,3,'#17141b'); for (const [x,y] of [[5,12],[57,12],[5,40],[57,40]]) O(x,y,2,2,'#a3a8b0'); });
  Z[32] = toile(set => { for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const w = y>>3, X = (x+(w%2)*4)%8-3.5, Y = y%8, e = Math.abs(X)*.9+Y*.55, id = hash(((x+(w%2)*4)&63)>>3,w,41), v = .42+id*.26+(Y < 3 ? .14 : 0)-(e > 5.6 ? .24 : 0)-(Math.abs(X) < .6 ? .12 : 0); set(x,y,id > .8 ? [v*1.35,v*1.2,v*.95] : [v*1.08,v*.84,v*.62]); } });
  // Fleurs et lierre : tiges, puis corolles peintes au pixel
  const corolle = (set,x,y,r,c,co,n=6) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const d = Math.hypot(a,b), k = r*(.72+.28*Math.cos(Math.atan2(b,a)*n)); if (d <= k+.35) set(x+a,y+b,c.map(q => q*(b > 0 ? .78 : a < 0 ? 1.12 : .98))); } for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (r > 2 || !a && !b) set(x+a,y+b,co); };
  const tiges = (set,n,s,h0,h1,fin,c0='#4f6b34',c1='#86a04c') => { for (let i = 0; i < n; i++) { const x0 = 5+hash(i,1,s)*54, h = h0+hash(i,2,s)*(h1-h0), ln = (x0-32)*.16+(hash(i,3,s)-.5)*6; for (let k = 0; k < h; k++) { const t = k/h, x = Math.round(x0+ln*t*t), c = mel(rgb(c0),rgb(c1),t); set(x,63-k,c); set(x+1,63-k,c.map(q => q*.76)); if (k > 5 && k%12 === 6) for (let q = 1; q < 6; q++) for (let e = 0; e < (q < 4 ? 2 : 1); e++) set(x+(k%24 === 6 ? q+1 : -q),62-k-Math.round(q*.6)+e,rgb(c1).map(z => z*(e ? .8 : 1.05))); } fin(x0+ln,63-h,i); } };
  Z[33] = toile(set => { tiges(set,9,71,26,46,(x,y,i) => { x = Math.round(x); y = Math.round(y); for (let k = -3; k < 17; k++) { const w = k < -1 ? 1 : k%4 === 3 ? 1 : k < 12 ? 3 : 2; for (let q = -w; q <= w; q++) set(x+q,y+k,rgb(k%4 === 3 ? '#6d4fae' : q < -1 ? '#cdb4f4' : q < 1 ? '#a988e2' : '#8464c4')); } },'#56703c','#8fa85c'); });
  Z[34] = toile(set => { tiges(set,5,83,40,54,(x,y,i) => { corolle(set,x,y+3,7,rgb(i%2 ? '#f2b72e' : '#e8a21e'),rgb('#5a3418'),12); for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (a*a+b*b < 10) set(x+a,y+3+b,rgb((a+b)&1 ? '#6b4020' : '#472a14')); },'#4a6a2e','#7a9a40'); });
  Z[35] = toile(set => { tiges(set,8,97,16,40,() => {}); tiges(set,6,101,24,50,(x,y,i) => corolle(set,Math.round(x),Math.round(y)+2,6,rgb(['#e2402c','#d43326','#f0603c'][i%3]),rgb('#2a1512'),4)); });
  Z[36] = toile(set => { masse(set,LISTE(12,4,18,9,12,2),(t,i) => mel(rgb('#2f4a2a'),rgb('#86a052'),[.05,.35,.68,1][t])); for (let i = 0; i < 10; i++) { const a = i*2.39996+1, r = Math.sqrt((i+.6)/10)*22, x = Math.round(32+Math.cos(a)*r), y = Math.round(33+Math.sin(a)*r); for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const d = Math.hypot(u,v); if (d > 3.9) continue; set(x+u,y+v,(d < 1.3 ? rgb('#d8a8a0') : v > 1 || d > 3 && u > 0 ? rgb('#c9b6b2') : rgb('#ffffff')).map(q => q*.96)); } } });
  Z[37] = toile(set => { const F = []; for (let i = 0; i < 95; i++) { const x = hash(i,1,8)*62+1, y = Math.pow(hash(i,2,8),1.2)*62, lim = 60-Math.abs(Math.sin(x*.21+1))*24-hash(x>>3,2,9)*12; if (y < lim) F.push([Math.round(x),Math.round(y),hash(i,3,8)]); } for (const [x,y,k] of F) { const c = mel(rgb('#456a34'),rgb('#93b056'),k), M = ['.###.','#####','#####','.###.','..#..']; M.forEach((l,j) => [...l].forEach((h,i) => h === '#' && set(x+i-2,y+j-2,c.map(q => q*(j > 2 ? .62 : i < 2 ? 1.12 : i === 2 ? .8 : .94))))); } });
  Z[38] = toile(set => { tiges(set,7,111,14,36,() => {}); tiges(set,8,115,18,48,(x,y,i) => corolle(set,Math.round(x),Math.round(y)+2,i%3 ? 5 : 4,rgb(['#5f8fe8','#f2ead6','#f0a4c4','#7a6be0'][i%4]),rgb('#f6cf56'),5)); });
// Matières : moyenne de quatre points, sept tons francs, puis on retire les pixels isolés (ceux qui font la bouillie)
  const K = new Uint8Array(S*S), K2 = new Uint8Array(S*S), tein = new Float32Array(S*S*3); let o = 0; for (let l = 0; l < N; l++) { if (l === 39) { for (let i = 0; i < S*S; i++) { for (const [k,m] of [[0,1],[1,2],[2,3]]) D[o+k] = D[(m*S*S+i)*4+1]; D[o+3] = 255; o += 4; } continue; } if (Z[l]) { for (let i = 0; i < S*S*4; i += 4) { for (let k = 0; k < 3; k++) D[o++] = clamp(Z[l][i+k]*200,0,255); D[o++] = Z[l][i+3]*255; } continue; } const uni = l === 0 || l === 12;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = [0,0,0]; if (uni) c.fill(1); else for (const [a,b] of [[0,0],[2,0],[0,2],[2,2]]) { const q = T[l](x*4+a+.5,y*4+b+.5); for (let k = 0; k < 3; k++) c[k] += q[k]*.25; } const v = Math.max(c[0],c[1],c[2]), i = y*S+x; K[i] = uni ? 9 : clamp(Math.round(v*9),0,20); for (let k = 0; k < 3; k++) tein[i*3+k] = c[k]/v; }
    if (!uni) for (let n = 0; n < 2; n++) { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y*S+x, v = K[i]; let m = 0, h = 0, b = 0; for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) if (d || e) { const w = K[((y+d)&63)*S+((x+e)&63)]; if (w === v) m++; else if (w > v) h++; else b++; } K2[i] = m > 2 ? v : h > b ? v+1 : b > h ? v-1 : v; } K.set(K2); }
    for (let i = 0; i < S*S; i++) { for (let k = 0; k < 3; k++) D[o++] = clamp(tein[i*3+k]*K[i]/9*200,0,255); D[o++] = 255; } }
  const t = new V.DataArrayTexture(D,S,S,N); t.magFilter = V.LinearFilter; t.minFilter = V.LinearMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = t.wrapT = V.RepeatWrapping; t.anisotropy = 1; t.needsUpdate = true; return t;
})();

// --- Kit de modèles : arêtes adoucies, usure des bords, creux assombris.
// o : l matière, p partie animée, pv pivot, r rotation, t/tz rétrécissement du haut, d densité, j irrégularité, b biseau, f facettes
class Geo {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.A = []; this.B = []; this.V = []; this.R = []; }
  piece(d,m) { this.R.push([d,this.P.length/3,m]); return this; } // m : 0 toujours, 1 de près, 2 de loin
  tris(vs,ns,fs,x,y,z,col,o,vol,loin) { const deb = this.P.length/3; if (loin) { o = {...o,sh:hash(this.P.length,7)*3}; this.tris(vs,ns,loin,x,y,z,col,{...o,vide:1},vol); this.R[this.R.length-1][2] = 2; const d0 = this.P.length/3; this.tris(vs,ns,fs,x,y,z,col,o,vol); this.R[this.R.length-1][2] = 1; return this; } // fs : [a,b,c,usure]
    const c = rgb(col), m = new V.Matrix4().makeRotationFromEuler(new V.Euler(...(o.r||[0,0,0]),'YXZ')), pv = o.pv||[0,0,0], d = o.d||.6, w = vs.map(v => new V.Vector3(...v).applyMatrix4(m)), e1 = new V.Vector3(), e2 = new V.Vector3(), gn = new V.Vector3(), t = new V.Vector3(), sh = o.sh ?? hash(this.P.length,7)*3;
    const wn = ns.map(n => new V.Vector3(...n).normalize().applyMatrix4(m)); let lo = 1e9, hi = -1e9; for (const v of vs) { lo = Math.min(lo,v[1]); hi = Math.max(hi,v[1]); }
    for (let [a,b,q,us] of fs) { gn.subVectors(w[b],w[a]).cross(e2.subVectors(w[q],w[a])); if (gn.lengthSq() < 1e-12) continue; gn.normalize(); t.copy(wn[a]).add(wn[b]).add(wn[q]); if (gn.dot(t) < 0) { [b,q] = [q,b]; gn.negate(); }
      e1.copy(gn).applyMatrix4(m.clone().transpose()); const ax = Math.abs(e1.x), ay = Math.abs(e1.y), az = Math.abs(e1.z);
      for (const i of [a,b,q]) { const v = vs[i], uv = o.uv ? [o.uv[i][0]+(o.uv[i][2] && Math.max(o.uv[a][0],o.uv[b][0],o.uv[q][0])-o.uv[i][0] > o.uv[i][2]*.6 ? o.uv[i][2] : 0),o.uv[i][1]] : ax >= ay && ax >= az ? [v[2],v[1]] : ay >= az ? [v[0],v[2]] : [v[0],v[1]], s = (o.l === L.lueur ? 1 : lerp(.8,1.05,(v[1]-lo)/((hi-lo)||1)))*(us ? 1.2 : 1), n = o.f ? gn : wn[i]; if (o.rot) uv.reverse();
        this.P.push(w[i].x+x,w[i].y+y,w[i].z+z); this.N.push(n.x,n.y,n.z); this.U.push(uv[0]*d+sh,uv[1]*d+sh); { const q = o.cv ? o.cv[i] : c; this.C.push(q[0]*s,q[1]*s,q[2]*s); } this.A.push(o.l||0,o.p||0,pv[1],pv[2]); this.B.push(pv[0],1); } }
    if (o.l !== L.lueur && !o.vide) this.V.push({m:m.clone().transpose(),x,y,z,...vol}); return this.piece(deb,0); }
  box(x,y,z,w,h,d,col,o={}) { const W = w/2, H = h/2, D = d/2, t = o.t ?? 1, tz = o.tz ?? t, vs = [], ns = [], fs = [], c = (X,Y,Z,n) => { const k = Y > 0; vs.push([X*W*(k ? t : 1),Y*H,Z*D*(k ? tz : 1)]); ns.push(n); };
    for (const [n,u,v] of [[[1,0,0],1,2],[[0,1,0],0,2],[[0,0,1],0,1]]) for (const s of [-1,1]) { const b = vs.length, m = n.map(k => k*s); if (n[0]) m[1] = (1-t)*W/h; if (n[2]) m[1] = (1-tz)*D/h; for (const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]) { const e = n.map(k => k*s); e[u] = p; e[v] = q; c(...e,m); } fs.push([b,b+1,b+2],[b,b+2,b+3]); }
    return this.tris(vs,ns,fs,x,y,z,col,o,{k:0,w:W*(1+t)/2,h:H,d:D*(1+tz)/2}); }
  // plaque : image peinte (visage, fenêtre, feuillage…) posée face à +z
  plaque(x,y,z,w,h,l,o={}) { const deb = this.P.length/3, m = new V.Matrix4().makeRotationFromEuler(new V.Euler(...(o.r||[0,0,0]),'YXZ')), pv = o.pv||[0,0,0], c = rgb(o.c||'#ffffff'), n = new V.Vector3(...(o.n||[0,0,1])); if (!o.n) n.applyMatrix4(m); const Q = [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]; for (const i of [0,1,2,0,2,3]) { const v = new V.Vector3(Q[i][0]*w*(Q[i][1] > 0 ? o.t ?? 1 : 1),Q[i][1]*h,0).applyMatrix4(m), s = o.bas ? lerp(o.bas,1.08,Q[i][1]+.5) : 1; this.P.push(v.x+x,v.y+y,v.z+z); this.N.push(n.x,n.y,n.z); this.U.push(Q[i][0]+.5,Q[i][1]+.5); this.C.push(c[0]*s,c[1]*s,c[2]*s); this.A.push(l,o.p||0,pv[1],pv[2]); this.B.push(pv[0],1); } return this.piece(deb,0); }
  croix(l,w,h,n=2,o={}) { for (let i = 0; i < n; i++) this.plaque(o.x||0,h/2-.04,o.z||0,w,h,l,{r:[0,i/n*Math.PI+(o.a||0),0],n:[0,1,0],p:9,bas:.62,c:o.c}); return this; }
  cyl(x,y,z,r0,r1,h,n,col,o={}) { n = Math.min(n > 11 ? 10 : n > 7 ? 7 : n > 5 ? 6 : n,10); const vs = [], ns = [], fs = [], sl = (r0-r1)/h, j = o.j||0; for (let i = 0; i <= n; i++) { const a = i/n*TAU, q = 1+(j ? (hash(i%n,o.g||3,8)-.5)*j : 0), X = Math.cos(a), Z = Math.sin(a); vs.push([X*r0*q,-h/2,Z*r0*q],[X*r1*q,h/2,Z*r1*q],[X*r0*q,-h/2,Z*r0*q],[X*r1*q,h/2,Z*r1*q]); ns.push([X,sl,Z],[X,sl,Z],[0,-1,0],[0,1,0]); }
    const cb = vs.length; vs.push([0,-h/2,0],[0,h/2,0]); ns.push([0,-1,0],[0,1,0]); for (let i = 0; i < n; i++) { const a = i*4, b = a+4; fs.push([a,a+1,b+1,0],[a,b+1,b,0]); if (!o.creux) { fs.push([cb,a+2,b+2,0]); if (r1 > .002) fs.push([cb+1,a+3,b+3,0]); } }
    return this.tris(vs,ns,fs,x,y,z,col,o,{k:1,r0,r1,h:h/2}); }
  sph(x,y,z,rx,ry,rz,col,o={}) { const m = Math.max(rx,ry,rz), g = new V.IcosahedronGeometry(1,o.k ?? (m > .5 ? 2 : m > .12 ? 1 : 0)), p = g.attributes.position, vs = [], ns = [], fs = [], M = {}, ix = []; for (let i = 0; i < p.count; i++) { const v = [p.getX(i),p.getY(i),p.getZ(i)], k = v.map(q => (q+0).toFixed(3)).join().replace(/-0\.000/g,'0.000'); if (M[k] === undefined) { M[k] = vs.length; const j = 1+(o.j ? (noise(v[0]*1.7+9,v[1]*1.7+v[2]*2.3+9,o.g||1)-.5)*2*o.j : 0); vs.push([v[0]*rx*j,v[1]*ry*j,v[2]*rz*j]); ns.push([v[0]/rx,v[1]/ry,v[2]/rz]); } ix.push(M[k]); } for (let i = 0; i < ix.length; i += 3) fs.push([ix[i],ix[i+1],ix[i+2],0]); let loin = null; if (fs.length > 20) { const q = new V.IcosahedronGeometry(1,0).attributes.position, l = []; for (let i = 0; i < q.count; i++) { const k = [q.getX(i),q.getY(i),q.getZ(i)].map(q => (q+0).toFixed(3)).join().replace(/-0\.000/g,'0.000'); l.push(M[k]); } if (l.every(k => k !== undefined)) { loin = []; for (let i = 0; i < l.length; i += 3) loin.push([l[i],l[i+1],l[i+2],0]); } }
    return this.tris(vs,ns,fs,x,y,z,col,o,{k:2,w:rx,h:ry,d:rz},loin); }
  // --- Sculpture. Une peau tendue sur des sections : S = [[x,y,z,largeur,profondeur,ton],…], n côtés. Le quart de tour est toujours devant (ou dessus si le corps est couché).
  // pr relief par côté (liste, ou fonction k,i), plis étoffe froncée vers le bas, dents bord déchiré, j irrégularité, ton(k,i) couleur, ouvert 1 début 2 fin 3 les deux, net bouts à arête vive, en [x,y,z] position
  corps(S,n,col,o={}) { const K = S.length, vs = [], cv = [], fs = [], loin = [], c0 = rgb(col), v3 = a => new V.Vector3(a[0],a[1],a[2]), t = new V.Vector3(), u = new V.Vector3(), w = new V.Vector3(), w0 = new V.Vector3(), cen = [], uv = [], rep = [], tr = TAU*S.reduce((a,q) => a+q[3]+(q[4] ?? q[3]),0)/K/2; let lg = 0;
    for (let k = 0; k < K; k++) { const q = S[k], a = q[3], b = q[4] ?? a; t.subVectors(v3(S[Math.min(k+1,K-1)]),v3(S[Math.max(k-1,0)])).normalize(); if (!k) u.set(1,0,0).set(...(Math.abs(t.x) > .8 ? [0,1,0] : [1,0,0])); u.addScaledVector(t,-t.dot(u)).normalize(); w.crossVectors(u,t); if (!k ? (Math.abs(w.y) > Math.abs(w.z) ? w.y : w.z) < 0 : w.dot(w0) < 0) w.negate(); w0.copy(w); rep.push([u.clone(),t.clone(),w.clone()]);
      const tk = q[5] === undefined ? c0 : typeof q[5] === 'string' ? rgb(q[5]) : c0.map(z => z*q[5]); cen.push(v3(q)); if (k) lg += cen[k].distanceTo(cen[k-1]); for (let i = 0; i < n; i++) { uv.push([i/n*tr,-lg,tr]); const an = i/n*TAU, pl = (o.plis||0)*k/(K-1)*(i%2 ? -1 : 1); let m = (typeof o.pr === 'function' ? o.pr(k,i) ?? 1 : o.pr ? o.pr[i%o.pr.length] : 1)*(1+pl); if (o.j) m *= 1+(hash(i+k*31,o.g||3,9)-.5)*2*o.j; const X = Math.cos(an)*a*m, Z = Math.sin(an)*b*m, d = o.dents && k === K-1 ? o.dents*((i%2 ? -.6 : .6)+(hash(i,o.g||5,4)-.5)*1.2) : 0; vs.push([q[0]+u.x*X+w.x*Z+t.x*d,q[1]+u.y*X+w.y*Z+t.y*d,q[2]+u.z*X+w.z*Z+t.z*d]); const f = o.ton?.(k,i), c = f === undefined || f === null ? tk : typeof f === 'string' ? rgb(f) : tk.map(z => z*f), g = 1+Math.min(0,pl)*2.6; cv.push(c.map(z => z*g)); } }
    const quad = (F,k,l,e) => { for (let i = 0; i < n; i += e) { const a = k*n+i, b = k*n+(i+e)%n, c = l*n+i, d = l*n+(i+e)%n; F.push([a,b,d,0],[a,d,c,0]); } }, pas = n > 5 && n%2 === 0 ? 2 : 1; for (let k = 0; k < K-1; k++) quad(fs,k,k+1,1); { const R = []; for (let k = 0; k < K; k++) if (K < 5 || !k || k === K-1 || k%2 === 0) R.push(k); for (let r = 0; r < R.length-1; r++) quad(loin,R[r],R[r+1],pas); }
    for (const [k,s,b] of [[0,-1,1],[K-1,1,2]]) { const q = S[k], r = Math.min(q[3],q[4] ?? q[3]); if (r < .004 || (o.ouvert||0)&b) continue; t.subVectors(cen[s < 0 ? 0 : K-1],cen[s < 0 ? 1 : K-2]).normalize(); let base = k*n; if (o.net) { base = vs.length; for (let i = 0; i < n; i++) { vs.push([...vs[k*n+i]]); uv.push(uv[k*n+i]); cv.push(o.net === 1 ? cv[k*n+i] : rgb(o.net)); } } const m = vs.length; uv.push([uv[k*n][0]+tr/2,uv[k*n][1]-r*.5*s,0]); const h = o.net ? 0 : r*(o.bout ?? .45); vs.push([q[0]+t.x*h,q[1]+t.y*h,q[2]+t.z*h]); cv.push(o.net && o.net !== 1 ? rgb(o.net) : cv[k*n]); for (let i = 0; i < n; i++) fs.push(s < 0 ? [base+(i+1)%n,base+i,m,0] : [base+i,base+(i+1)%n,m,0]); for (let i = 0; i < n; i += pas) loin.push([base+i,base+(i+pas)%n,m,0]); }
    const ns = this.lisse(vs,fs); let or = 0; for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) { const a = k*n+i; or += ns[a][0]*(vs[a][0]-cen[k].x)+ns[a][1]*(vs[a][1]-cen[k].y)+ns[a][2]*(vs[a][2]-cen[k].z); } if (or < 0) for (const q of ns) for (let i = 0; i < 3; i++) q[i] *= -1;
    const E = o.en||[0,0,0], M = new V.Matrix4().makeRotationFromEuler(new V.Euler(...(o.r||[0,0,0]),'YXZ')); if (o.l !== L.lueur && !o.vide) for (let k = 0; k < K-1; k++) { const p = cen[k], q = cen[k+1], a = S[k], b = S[k+1], r = (a[3]+b[3])/2, d = p.distanceTo(q), nb = Math.min(4,Math.ceil(d/Math.max(r,.05)/1.4)); for (let i = 0; i < nb; i++) { const c = p.clone().lerp(q,(i+.5)/nb).applyMatrix4(M), dp = ((a[4] ?? a[3])+(b[4] ?? b[3]))/2, X = rep[k].map(e => e.clone().applyMatrix4(M)); this.V.push({m:new V.Matrix4().makeBasis(...X).transpose(),x:c.x+E[0],y:c.y+E[1],z:c.z+E[2],k:2,w:r,h:Math.max(d/nb*.72,.012),d:dp}); } }
    return this.tris(vs,ns,fs,...E,col,{...o,cv,uv,vide:1},null,loin); }
  lisse(vs,fs) { const N = vs.map(() => [0,0,0]); for (const [a,b,c] of fs) { const A = vs[a], B = vs[b], D = vs[c], x = B[0]-A[0], y = B[1]-A[1], z = B[2]-A[2], X = D[0]-A[0], Y = D[1]-A[1], Z = D[2]-A[2], n = [y*Z-z*Y,z*X-x*Z,x*Y-y*X]; for (const i of [a,b,c]) for (let k = 0; k < 3; k++) N[i][k] += n[k]; } return N.map(n => { const l = Math.hypot(...n)||1; return n.map(k => k/l); }); }
  // pointe courbe : corne, griffe, croc, bec, queue. P = points, r = rayon de base
  pointe(P,r,col,o={}) { const K = P.length; return this.corps(P.map((p,i) => { const q = Math.pow(1-i/(K-1),o.e||.8); return [p[0],p[1],p[2],r*q+(i === K-1 ? 0 : .002),(o.b||1)*(r*q+(i === K-1 ? 0 : .002)),o.fonce ? 1-(1-o.fonce)*i/(K-1) : undefined]; }),o.n||4,col,{ouvert:1,...o}); }
  // lame : ruban entre deux fils [xa,ya,xb,yb], épais au milieu
  lame(S,e,col,o={}) { const vs = [], fs = [], ns = [], K = S.length; for (const z of [1,-1]) { const d = vs.length; for (const [a,b,c,f] of S) { vs.push([a,b,0],[lerp(a,c,o.dos ?? .5),lerp(b,f,o.dos ?? .5),z*e],[c,f,0]); ns.push([(a-c)*.6,(b-f)*.6,z*.5],[0,0,z],[(c-a)*.6,(f-b)*.6,z*.5]); } for (let k = 0; k < K-1; k++) for (const q of [0,1]) { const i = d+k*3+q; fs.push([i,i+1,i+4,0],[i,i+4,i+3,0]); } } if (o.plan) for (const l of [vs,ns]) l.forEach((v,i) => l[i] = [v[2],v[1],v[0]]); return this.tris(vs,ns,fs,...(o.en||[0,0,0]),col,{...o,vide:1},null); }
  // drap : rangées de points, étoffe à deux faces ; dents = bas effrangé
  drap(R,col,o={}) { const vs = [], fs = [], cv = [], c0 = rgb(col), m = R[0].length; R.forEach((r,k) => r.forEach((p,i) => { const d = o.dents && k === R.length-1 ? o.dents*((i%2 ? 1 : -.4)+(hash(i,o.g||7,2)-.5)) : 0; vs.push([p[0],p[1]+d,p[2]]); const f = o.ton?.(k,i), q = f === undefined || f === null ? lerp(1,o.bas ?? .72,k/(R.length-1)) : f; cv.push(typeof q === 'string' ? rgb(q) : c0.map(z => z*q)); })); for (let k = 0; k < R.length-1; k++) for (let i = 0; i < m-1; i++) { const a = k*m+i; fs.push([a,a+1,a+m+1,0],[a,a+m+1,a+m,0]); } const ns = this.lisse(vs,fs), D = o.dir||[0,0,1]; let q = 0; for (const n of ns) q += n[0]*D[0]+n[1]*D[1]+n[2]*D[2]; if (q < 0) for (const n of ns) for (let i = 0; i < 3; i++) n[i] *= -1; return this.tris(vs,ns,fs,...(o.en||[0,0,0]),col,{...o,cv,vide:1},null); }
  // feuillage : grandes images découpées, tournées dans tous les sens
  touffe(x,y,z,rx,ry,rz,n,s,col,o={}) { const vif = !o.p; for (let i = 0; i < n; i++) { const u = (i+.5)/n*2-1, a = i*2.39996, r = Math.sqrt(1-u*u), nx = r*Math.cos(a), nz = r*Math.sin(a), q = s*(.85+hash(i,o.g||1,61)*.35)*(vif ? .88 : 1), k = lerp(.60,1.16,(u+1)/2), X = x+nx*rx*(vif ? .66 : .55), Y = y+u*ry*(vif ? .68 : .6), Z = z+nz*rz*(vif ? .66 : .55); this.plaque(X,Y,Z,q,q,L.feuS,{r:vif ? [0,0,(hash(i,3,64)-.5)*.9] : [-u*.7,Math.PI/2-a,(hash(i,3,64)-.5)*1.2],n:[nx,u*.9+.35,nz],p:vif ? 11 : o.p,pv:vif ? [X,Y,Z] : [0,o.py||0,0],c:'#'+rgb(col).map(v => Math.round(clamp(v*k,0,1)*255).toString(16).padStart(2,'0')).join('')}); } return this; }
  brin(x,z,h,w,a,pl,col,o={}) { const deb = this.P.length/3, c = rgb(col), dx = Math.cos(a), dz = Math.sin(a), nx = -dz, nz = dx, P = [[-w,0,0],[w,0,0],[w*.8,h*.55,pl*.35],[-w*.8,h*.55,pl*.35],[0,h,pl]]; for (const f of [[0,1,2],[0,2,3],[3,2,4]]) for (const j of f) { const p = P[j], s = lerp(.5,1.15,p[1]/h); this.P.push(x+dx*p[0]+nx*p[2],(o.y||0)+p[1],z+dz*p[0]+nz*p[2]); this.N.push(nx*.3,1,nz*.3); this.U.push(p[0],p[1]); this.C.push(c[0]*s,c[1]*s,c[2]*s); this.A.push(o.l ?? L.uni,9,0,0); this.B.push(0,lerp(.55,1,p[1]/h)); } return this.piece(deb,0); }
  creux() { // occlusion : grille d'occupation, puis quelques rayons par sommet
    if (!this.V.length) return; let lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9]; for (let i = 0; i < this.P.length; i++) { lo[i%3] = Math.min(lo[i%3],this.P[i]); hi[i%3] = Math.max(hi[i%3],this.P[i]); }
    const cel = Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/40+1e-4, n = lo.map((l,i) => Math.ceil((hi[i]-l)/cel)+3), O = new Uint8Array(n[0]*n[1]*n[2]), q = new V.Vector3();
    for (const v of this.V) { const R = v.k === 1 ? Math.hypot(Math.max(v.r0,v.r1),v.h) : Math.hypot(v.w,v.h,v.d), c = [v.x,v.y,v.z], a = c.map((k,i) => Math.max(0,Math.floor((k-R-lo[i])/cel))), b = c.map((k,i) => Math.min(n[i]-1,Math.ceil((k+R-lo[i])/cel)));
      for (let i = a[0]; i <= b[0]; i++) for (let j = a[1]; j <= b[1]; j++) for (let k = a[2]; k <= b[2]; k++) { q.set(lo[0]+(i+.5)*cel-v.x,lo[1]+(j+.5)*cel-v.y,lo[2]+(k+.5)*cel-v.z).applyMatrix4(v.m); let d; if (v.k === 0) d = Math.abs(q.x) < v.w && Math.abs(q.y) < v.h && Math.abs(q.z) < v.d; else if (v.k === 1) { const r = lerp(v.r0,v.r1,clamp((q.y+v.h)/(2*v.h),0,1)); d = Math.abs(q.y) < v.h && q.x*q.x+q.z*q.z < r*r; } else d = (q.x/v.w)**2+(q.y/v.h)**2+(q.z/v.d)**2 < 1; if (d) O[(k*n[1]+j)*n[0]+i] = 1; } }
    const mem = new Map(); for (let i = 0, k = 0; i < this.P.length; i += 3, k++) { if (this.A[k*4+1] === 9 || this.A[k*4] === L.lueur || this.A[k*4] > 15) continue; const X = this.P[i], Y = this.P[i+1], Z = this.P[i+2], nx = this.N[i], ny = this.N[i+1], nz = this.N[i+2], key = `${X.toFixed(2)},${Y.toFixed(2)},${Z.toFixed(2)},${nx.toFixed(1)},${ny.toFixed(1)},${nz.toFixed(1)}`; let a = mem.get(key);
      if (a === undefined) { let oc = 0, tot = 0; for (let r = 0; r < 14; r++) { const u = (r+.5)/7-1, t = r*2.39996, s = Math.sqrt(1-u*u); let dx = nx*1.05+s*Math.cos(t), dy = ny*1.05+u, dz = nz*1.05+s*Math.sin(t); const l = Math.hypot(dx,dy,dz)||1; dx /= l; dy /= l; dz /= l; tot++; for (let e = 1; e <= 6; e++) { const D = cel*(.6+e*1.15), px = Math.floor((X+nx*cel*.8+dx*D-lo[0])/cel), py = Math.floor((Y+ny*cel*.8+dy*D-lo[1])/cel), pz = Math.floor((Z+nz*cel*.8+dz*D-lo[2])/cel); if (px >= 0 && py >= 0 && pz >= 0 && px < n[0] && py < n[1] && pz < n[2] && O[(pz*n[1]+py)*n[0]+px]) { oc += 1-(e-1)/7; break; } } } a = clamp(1.06-oc/tot*1.15,.22,1); mem.set(key,a); } this.B[k*2+1] = a; } }
  build() { this.creux(); const g = new V.InstancedBufferGeometry(), n = this.P.length/3, S = [[this.P,3],[this.N,3],[this.U,2],[this.C,3],[this.A,4],[this.B,2]], M = new Map(), im = new Uint32Array(n), O = S.map(() => []); let nv = 0, r2 = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) { let k = ''; for (const [a,s] of S) for (let q = 0; q < s; q++) k += Math.round(a[i*s+q]*400)+','; let v = M.get(k); if (v === undefined) { v = nv++; M.set(k,v); S.forEach(([a,s],e) => { for (let q = 0; q < s; q++) O[e].push(a[i*s+q]); }); } im[i] = v; const x = this.P[i*3], y = this.P[i*3+1], z = this.P[i*3+2]; x0 = Math.min(x0,x); x1 = Math.max(x1,x); y0 = Math.min(y0,y); y1 = Math.max(y1,y); z0 = Math.min(z0,z); z1 = Math.max(z1,z); }
    ['position','normal','uv','col','aX','aP'].forEach((k,e) => g.setAttribute(k,new V.Float32BufferAttribute(O[e],S[e][1])));
    // près : tout ; loin : sans les détails plus petits que deux pixels
    const pr = [], lo = [], T = this.R.map((p,i) => [p[0],i+1 < this.R.length ? this.R[i+1][0] : n,p[2]]), seuil = Geo.seuil; for (const [a,b,m] of T) { let d = 0; if (m !== 1) { const l = [1e9,1e9,1e9], h = [-1e9,-1e9,-1e9]; for (let i = a*3; i < b*3; i++) { l[i%3] = Math.min(l[i%3],this.P[i]); h[i%3] = Math.max(h[i%3],this.P[i]); } d = Math.hypot(h[0]-l[0],h[1]-l[1],h[2]-l[2]); } for (let i = a; i < b; i++) { if (m !== 2) pr.push(im[i]); if (m !== 1 && d > seuil) lo.push(im[i]); } }
    g.setIndex(pr); g.userData = {loin:lo.length ? lo : pr, nv, nvl:new Set(lo).size, cy:(y0+y1)/2, ray:Math.hypot(Math.max(-x0,x1),(y1-y0)/2,Math.max(-z0,z1)), feuille:this.A.some((v,i) => i%4 === 0 && (v > 15.5 && v < 21.5 || v > 32.5))}; return g; }
}

Geo.seuil = .2;
// --- Lumière façon PS1 : calculée aux sommets, polygones calés sur les pixels, couleurs tramées
const SUN = new V.Vector3(-.52,.62,-.58).normalize();
const NL = 8, U = { cou:{value:Array.from({length:8},() => new V.Vector4())}, calme:{value:0}, tex:{value:TEX}, sun:{value:SUN}, sunC:{value:new V.Color()}, skyC:{value:new V.Color()}, gndC:{value:new V.Color()}, fogC:{value:new V.Color()}, fogS:{value:new V.Color()}, fog:{value:new V.Vector2(18,112)}, nuit:{value:0}, rouge:{value:0}, gris:{value:0}, lmF:{value:1}, time:{value:0}, res:{value:new V.Vector2(480,270)}, shM:{value:new V.Matrix4()}, shT:{value:null}, shOn:{value:0}, dyM:{value:new V.Matrix4()}, dyT:{value:null}, dyOn:{value:0}, lmT:{value:null}, lmOn:{value:0}, lp:{value:Array.from({length:NL},() => new V.Vector4(0,-999,0,1))}, lc:{value:Array.from({length:NL},() => new V.Color(0,0,0))}, hero:{value:new V.Vector4(0,0,0,0)}, heroC:{value:new V.Color(.34,.20,.09)}, mal:{value:0}, zen:{value:new V.Color(.30,.36,.46)}, pA:{value:new V.Color(.31,.43,.29)}, pE:{value:new V.Color(.44,.41,.38)}, neige:{value:0}, eauA:{value:new V.Color(.30,.38,.36)}, eauB:{value:new V.Color(.15,.23,.27)}, vit:{value:1}, dech:{value:0} };
// Lumière commune : ambiance ciel/sol, carte des lampes de la carte, puis lumières vives (sorts, explosions)
const LUM = ` uniform vec4 lp[${NL}]; uniform vec3 lc[${NL}]; uniform highp sampler2D lmT; uniform float lmOn,lmF;
 vec3 vives(vec3 p,vec3 n){ vec3 s=vec3(0.); for(int i=0;i<${NL};i++){ if(lc[i].r+lc[i].g+lc[i].b<.004)break; vec3 d=lp[i].xyz-p; float l=length(d),a=max(1.-l/lp[i].w,0.); s+=lc[i]*a*a*(max(dot(n,d/max(l,.01)),0.)*.65+.35); } return s; }
 vec3 lampes(vec3 p){ if(lmOn<.5)return vec3(0.); vec4 t=texture(lmT,p.xz/256.+.5); return t.rgb*2.2*lmF*(1.-smoothstep(.8,6.5,p.y-t.a*40.)); }
 float nuages(vec3 p,float t){ vec2 u=p.xz*.021+vec2(t*.011,t*.006); float a=sin(u.x*2.1+sin(u.y*1.7)*1.3)+sin(u.y*2.7-u.x*1.1+1.7)+sin((u.x+u.y)*3.9)*.45; return mix(.42,1.,smoothstep(-1.1,.0,a)); }
`;
// Étalonnage : ombres froides, hautes lumières dorées, léger contraste. Puis 5 bits par couleur et tramage.
// La compression des hautes lumières se fait à la peinture, le reste une seule fois par point, dans la passe finale.
const SERRE = ` vec3 serre(vec3 c){ return c/(1.+max(c-.72,0.)*.62); }
`;
const ETAL = ` float trame(){ ivec2 p=ivec2(gl_FragCoord.xy); int a=p.x^p.y; return (float(((a&1)<<3)|((p.y&1)<<2)|(a&2)|((p.y>>1)&1))+.5)/16.-.5; }
 vec3 grain(vec3 c){ float l=dot(c,vec3(.3,.59,.11)); c=mix(c,c*c*(3.-2.*c),.34); c=mix(c*vec3(.90,.97,1.17),c*vec3(1.05,1.,.93),smoothstep(.08,.55,l)); return floor(clamp(c,0.,1.)*140.+trame()*.5+.5)/140.; }
`;
// Brume calculée aux sommets : couleur et épaisseur
const BRUME = ` uniform vec3 fogC,fogS; uniform vec2 fog;
 vec4 voile(vec3 p){ vec3 d=p-cameraPosition; float l=length(d),f=smoothstep(fog.x,fog.y,l); f*=mix(1.,.8,smoothstep(6.,24.,p.y)); f=max(f,(1.-smoothstep(.8,3.4,p.y))*smoothstep(6.,30.,l)*.42); float s=dot(d,sun)/l*.5+.5,q=s*s; return vec4(mix(fogC,fogS,q*q*s*.85),f); }
`;
const VLUM = LUM+` uniform float calme; uniform vec3 sun,sunC,skyC,gndC,heroC; uniform vec2 res; uniform float time; uniform vec4 hero;
 vec3 ambiance(vec3 n,vec3 p,float ao){ vec3 d=hero.xyz-p; return mix(gndC,skyC,n.y*.5+.5)*ao+heroC*hero.w*(max(dot(n,normalize(d)),0.)*.6+.4)/(1.+dot(d,d)*.16); }
 vec4 cale(vec4 g){ return g; }`;
const COMMUN = SERRE+`
 uniform highp sampler2DArray tex; uniform highp sampler2DShadow shT,dyT; uniform vec3 sun,sunC; uniform float shOn,dyOn,time,calme;
 vec4 px(vec2 u,float l,float b){ vec2 p=u*64.,fw=fwidth(p),w=clamp(fw,1e-3,1.),i=floor(p+.5); p=i+clamp((p-i)/w,-.5,.5); if(l>15.5&&abs(l-32.)>.5){ vec2 m=clamp(fw*b*.75,.5,24.); p=clamp(p,m,64.-m); } // lutins : ne pas lire l'autre bord
  return textureGrad(tex,vec3(p/64.,l),dFdx(u)*b,dFdy(u)*b); } // pixels nets, bords lissés
 vec3 retrait(vec3 c){ return mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.70,.70,.80),calme*.42); } // mêlée : le décor s'efface
 bool dans(vec4 s){return s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.;}
 float ombre(vec4 s,vec4 d){ float a=1.; if(shOn>.5&&dans(s)){ vec2 q=vec2(.45,-.3)/2048.; float z=s.z-.0014; a=(texture(shT,vec3(s.xy+q,z))+texture(shT,vec3(s.xy-q.yx,z)))*.5; } if(dyOn>.5&&dans(d))a=min(a,texture(dyT,vec3(d.xy,d.z-.003))); return a; }
 float ombre1(vec4 s,vec4 d){ float a=1.; if(shOn>.5&&dans(s))a=texture(shT,vec3(s.xy,s.z-.0014)); if(dyOn>.5&&dans(d))a=min(a,texture(dyT,vec3(d.xy,d.z-.003))); return a; }`;
const VPART = `
 uniform vec4 cou[8]; attribute vec3 col; attribute vec4 aX; attribute vec2 aP; attribute vec4 iP,iR,iC;
 mat2 R2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void pose(inout vec3 p,inout vec3 n){ // iR : cap, inclinaison, phase, amplitude
  float id=aX.y,ph=iR.z,am=iR.w; vec3 v=vec3(aP.x,aX.zw); float a=0.;
  if(id>.5&&id<8.5){ if(id<1.5)a=sin(ph)*am; else if(id<2.5)a=-sin(ph)*am; else if(id<3.5)a=-sin(ph)*am*.8; else if(id<4.5)a=sin(ph)*am*.8; else if(id<5.5)a=sin(ph*2.)*am*.08;
   if(id<5.5){p-=v;p.yz=R2(a)*p.yz;n.yz=R2(a)*n.yz;p+=v;}
   else if(id<6.5){a=sin(ph*1.3+p.z*2.)*.25;p-=v;p.xz=R2(a)*p.xz;n.xz=R2(a)*n.xz;p+=v;}
   else if(id<7.5){a=time*1.1+ph;p-=v;p.xy=R2(a)*p.xy;n.xy=R2(a)*n.xy;p+=v;}
   else {a=ph;p-=v;p.yz=R2(a)*p.yz;n.yz=R2(a)*n.yz;p+=v;} }
  if(id>9.5&&id<10.5){ a=sin(ph*2.+.6)*(.12+am*.75)*(p.x<v.x?-1.:1.); p-=v; p.xy=R2(a)*p.xy; n.xy=R2(a)*n.xy; p+=v; } // 10 : aile qui bat
  vec3 fa=p-v; if(id>10.5){ p=v; }
  if(id<7.5)p.y+=abs(cos(ph))*am*.09;
  p*=iP.w; p.yz=R2(iR.y)*p.yz; n.yz=R2(iR.y)*n.yz; mat2 r=R2(-iR.x); p.xz=r*p.xz; n.xz=r*n.xz;
  if(id>10.5){ vec3 dr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),ht=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); float ba=sin(time*1.1+iP.x*.4+aX.z*1.7+aP.x*2.)*.06; fa.xy=R2(ba)*fa.xy; p+=(dr*fa.x+ht*fa.y)*iP.w; p.x+=sin(time*1.3+iP.z*.35+aX.z)*.03*aX.z*.4; } // 11 : bouquet de feuilles face à l'œil
  if(id>8.5&&id<9.5){ float h=max(p.y-aX.z*iP.w,0.); p.xz+=vec2(sin(time*1.4+iP.x*.35+p.x*.5),cos(time*1.2+iP.z*.35))*min(h*.06,.09);
   if(p.y<2.2)for(int i=0;i<8;i++){ if(cou[i].w<=0.)break; vec2 d=iP.xz+p.xz-cou[i].xy; float l=length(d),k=(1.-smoothstep(cou[i].z*.62,cou[i].z,l))*cou[i].w*(1.-smoothstep(1.4,2.2,p.y)); p.xz+=d/max(l,.3)*k*p.y*.55; p.y*=1.-k*.86; } } }`;
// iC.a : 0 décor ; créature -1, créature devant le héros -3, héros -5, élite ou boss -7 ; la partie décimale est l'éclat du coup reçu
const matiere = (...D) => new V.ShaderMaterial({ glslVersion:V.GLSL3, uniforms:U, side:V.DoubleSide, defines:Object.fromEntries(D.map(d => [d,1])),
  vertexShader:VLUM+BRUME+VPART+`uniform mat4 shM,dyM; uniform highp sampler2DArray tex; out vec3 vC,vA,vB,vP; out vec2 vW; flat out float vL; out vec4 vS,vF; flat out vec4 vT; flat out vec3 vM;
#ifndef LOIN
   out vec4 vY;
#endif

   void main(){ vec3 p=position,n=normal; pose(p,n); p+=iP.xyz; n=normalize(n); vC=col*iC.rgb; vL=aX.x; vT=iC; vP=p; vS=shM*vec4(p+n*.08,1.); vF=voile(p); vM=vec3(0.);
#ifndef LOIN
    vY=dyM*vec4(p+n*.10+sun*.12,1.);
#endif
#ifdef FEUILLE
    if(vL>15.5&&vL<21.5||vL>32.5){ vec4 my=textureLod(tex,vec3(.5,.5,vL),6.); vM=my.rgb*1.275/max(my.a,.1); }
#endif
    float nl=dot(n,sun); if((vL>15.5&&vL<21.5||vL>32.5))nl=nl*.5+.5; vA=ambiance(n,p,aP.y); if(iC.a<0.){ vec3 e=normalize(cameraPosition-p); vA=vA*1.22+vec3(.50,.40,.34)*(1.+calme*.8)*pow(1.-abs(dot(e,n)),2.); }
    { float k=-iC.a; vT.a=k<.5?0.:fract(k+.0001); vT.r=k<.5?0.:k<2.5?.2+.6*exp(-distance(iP.xyz,cameraPosition)*.045):k<4.5?0.:k<6.5?1.:.9; vT.g=k>2.9&&k<4.5?1.:0.; } vA+=lampes(p)*mix(.5,1.,aP.y)*(.55+.25*n.y)
#ifndef LOIN
#endif
 ;
#ifndef LOIN
    { vec3 lv=vives(p,n)*.85; vA+=lv/(1.+dot(lv,vec3(.33))*(iC.a<0.?1.1:.6)); } // une explosion éclaire sans effacer les couleurs
#endif
    vB=sunC*max(nl,0.)*mix(.6,1.,aP.y)*nuages(p,time); if((vL>15.5&&vL<21.5||vL>32.5))vB+=sunC*pow(max(dot(normalize(p-cameraPosition),sun),0.),3.)*.55;
    vec4 g=cale(projectionMatrix*viewMatrix*vec4(p,1.)); vW=uv; gl_Position=g;
#ifdef HEROS
    gl_Position.z-=.055*min(g.w,9.);
#endif
   }`,
  fragmentShader:COMMUN+`in vec3 vC,vA,vB,vP; in vec2 vW; flat in float vL; in vec4 vS,vF; flat in vec4 vT; flat in vec3 vM; out vec4 o;
#ifndef LOIN
   in vec4 vY;
#endif

   uniform vec4 hero;
   void main(){ float fondu=0.,cv=1.;
#ifdef FONDU
    if((vT.r<.1||vT.g>.5)&&hero.w>0.){ // entre la caméra et le héros : transparence tramée
     vec3 h=hero.xyz-cameraPosition,q=vP-cameraPosition; float t=clamp(dot(q,h)/dot(h,h),0.,1.),e=(1.-smoothstep(1.4,2.3,length(q-h*t)))*(1.-smoothstep(.88,.97,t)); e=max(e,(1.-smoothstep(1.8,3.4,length(q)))); 
#ifdef COUV
     cv=1.-e*.97;
#else
     ivec2 f2=ivec2(gl_FragCoord.xy)&1; float s2=f2.x==0?(f2.y==0?.2:.8):(f2.y==0?.6:.4); if(s2<e*.97)discard; fondu=e>.2?1.:0.;
#endif
    }
#endif
    vec2 u=vW; bool cut=(vL>15.5&&vL<21.5||vL>32.5); vec4 t=px(u,vL,cut?1.5:1.);
#ifdef FEUILLE
#ifdef COUV
    if(cut)cv*=clamp(t.a*1.3-.10,0.,1.);
#else
    if(cut&&t.a<.5)discard;
#endif
#endif
    vec3 c=vC*t.rgb*1.275; if(cut){ c/=max(t.a,.15); float dl=distance(vP,cameraPosition),k=smoothstep(5.,26.,dl)*.8; c=mix(c,vC*vM,k); }
    bool e=vL>11.5&&vL<12.5||vL>21.5&&vL<32.5&&t.a<.75; vec3 r=e?(vL<13.?c*(.86+.5*length(vB)+.12*vA):c*1.32):c*(vA+vB*
#ifdef LOIN
     ombre1(vS,vec4(-1.))
#else
     ombre(vS,vY)
#endif
    )*1.12; if(vT.r<.1)r=retrait(r); o=vec4(serre(mix(r*(1.+vT.a*.8)+vec3(.24,.17,.08)*vT.a,vF.rgb,vF.a)),fondu>.5?.05:vT.r);
#ifdef COUV
    if(!(cv>=.12))discard; o.a=cv;
#endif
   }` });
// Les choses pleines sont opaques (la puce graphique élimine alors ce qui est caché) ; seul ce qui passe devant le héros prend la version « fondu ».
const MATS = {}, matDe = (loin,f,d,fo) => { if (loin && !f) d = 0; if (d && !f && !fo) d = 0; const k = !!loin+'|'+!!f+'|'+!!d+'|'+!!fo; if (MATS[k]) return MATS[k]; const m = MATS[k] = matiere(...[loin && 'LOIN',f && 'FEUILLE',d && 'COUV',fo && 'FONDU'].filter(Boolean)); m.ordre = f || fo ? 3 : 0;
  // Décor : la transparence devient une couverture de pixel, puis l'alpha écrit repasse à 0 (il sert de code aux contours)
  if (d) Object.assign(m,{alphaToCoverage:true,blending:V.CustomBlending,blendSrc:V.OneFactor,blendDst:V.ZeroFactor,blendSrcAlpha:V.ZeroFactor,blendDstAlpha:V.ZeroFactor}); return m; };
const MATO = new V.ShaderMaterial({ glslVersion:V.GLSL3, uniforms:U, side:V.DoubleSide, vertexShader:`uniform float time;`+VPART+`out vec3 vU;void main(){vec3 p=position,n=normal;pose(p,n);vU=vec3(uv,aX.x);gl_Position=projectionMatrix*viewMatrix*vec4(p+iP.xyz,1.);}`, fragmentShader:`in vec3 vU;uniform highp sampler2DArray tex;out vec4 o;void main(){if((vU.z>15.5&&vU.z<21.5||vU.z>32.5)&&texture(tex,vU).a<.5)discard;o=vec4(1.);}` });

let scene, camera, renderer, SOMBRE = [];
const scOmb = new V.Scene(), PLANS = new Float32Array(20); let cX = 0, cY = 0, cZ = 0, BOUGE = 1, OMBI = 1, FIN = 1; const _fr = new V.Frustum(), _pm = new V.Matrix4(), _der = {x:1e9,y:0,z:0,a:0,b:0,c:0,f:0};
// Une fois par image, avant tout envoi : ce que voit la caméra
function cadrer() { camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); for (let i = 0; i < 4; i++) { const p = _fr.planes[i]; PLANS[i*4] = p.normal.x; PLANS[i*4+1] = p.normal.y; PLANS[i*4+2] = p.normal.z; PLANS[i*4+3] = p.constant; }
  const e = camera.matrixWorld.elements, d = _der; cX = e[12]; cY = e[13]; cZ = e[14]; BOUGE = (cX-d.x)**2+(cY-d.y)**2+(cZ-d.z)**2 > .5 || e[8]*d.a+e[9]*d.b+e[10]*d.c < .9994 || Math.abs(camera.fov-d.f) > 1; if (BOUGE) { d.x = cX; d.y = cY; d.z = cZ; d.a = e[8]; d.b = e[9]; d.c = e[10]; d.f = camera.fov; } }
const vue = (x,y,z,r) => { const p = PLANS; for (let i = 0; i < 16; i += 4) if (p[i]*x+p[i+1]*y+p[i+2]*z+p[i+3] < -r) return false; return true; };
// Le point est-il à moins de r du trajet entre l'œil et le héros ?
const devant = (x,y,z,r) => { const h = U.hero.value, a = h.x-cX, b = h.y-cY, e = h.z-cZ, t = clamp(((x-cX)*a+(y-cY)*b+(z-cZ)*e)/(a*a+b*b+e*e),0,1); return (x-cX-a*t)**2+(y-cY-b*t)**2+(z-cZ-e*t)**2 < r*r; };
class Lot { // un appel de dessin : une finesse d'un modèle et ses exemplaires
  constructor(geo,ix,max,mat,sc) { const g = this.g = new V.InstancedBufferGeometry(); for (const k in geo.attributes) g.setAttribute(k,geo.attributes[k]); g.setIndex(ix); this.d = new Float32Array(max*12); this.b = new V.InstancedInterleavedBuffer(this.d,12,1); this.b.setUsage(V.DynamicDrawUsage); ['iP','iR','iC'].forEach((k,i) => g.setAttribute(k,new V.InterleavedBufferAttribute(this.b,4,i*4))); g.instanceCount = 0; this.max = max; this.n = 0; this.m = new V.Mesh(g,mat); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = mat.ordre||0; this.sc = sc; sc.add(this.m); }
  copie(s,i) { if (this.n >= this.max) return; const d = this.d, o = this.n++*12; i *= 12; for (let k = 0; k < 12; k++) d[o+k] = s[i+k]; }
  envoi() { this.g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) { const b = this.b; b.clearUpdateRanges(); b.addUpdateRange(0,this.n*12); b.needsUpdate = true; } this.n = 0; }
  jette() { this.sc.remove(this.m); this.g.dispose(); }
}
class Pool { // une forme, plein d'exemplaires
  constructor(geo,max,o={}) { const u = this.u = geo.userData; this.max = max; this.n = 0; this.s = new Float32Array(max*12); this.D2 = (o.loin||18)**2; this.pr = new Lot(geo,geo.index,max,o.mat||matDe(false,u.feuille),scene); this.fo = null; this.sc = scene; this.geo = geo; this.lo = o.seul || u.loin.length > geo.index.count*.92 ? null : new Lot(geo,u.loin,max,matDe(true,u.feuille),scene); this.om = o.vif === false ? null : new Lot(geo,u.loin,max,MATO,scOmb); this.pr.m.userData.nv = u.nv; if (this.lo) this.lo.m.userData.nv = u.nvl; if (this.om) this.om.m.userData.nv = u.nvl; }
  put(x,y,z,s,yaw=0,ph=0,am=0,pi=0,r=1,g=1,b=1,fl=0) { if (this.n >= this.max) return; const i = this.n++*12, d = this.s; d[i] = x; d[i+1] = y; d[i+2] = z; d[i+3] = s; d[i+4] = yaw; d[i+5] = pi; d[i+6] = ph; d[i+7] = am; d[i+8] = r; d[i+9] = g; d[i+10] = b; d[i+11] = fl; }
  flush(tout) { const d = this.s, u = this.u, h = U.hero.value, om = OMBI && this.om; for (let i = 0, k = 0; i < this.n; i++, k += 12) { const x = d[k], y = d[k+1], z = d[k+2], r = u.ray*d[k+3]; if (om && (x-h.x)**2+(z-h.z)**2 < (13+r)**2) om.copie(d,i); if (!tout && !vue(x,y+u.cy*d[k+3],z,r+.3)) continue; (d[k+11] < -2.9 && d[k+11] > -4 && (!this.fo || this.fo.n < this.fo.max) ? this.devant() : this.lo && !tout && (x-cX)**2+(y-cY)**2+(z-cZ)**2 > this.D2*FIN ? this.lo : this.pr).copie(d,i); } this.pr.envoi(); this.lo?.envoi(); this.fo?.envoi(); if (om) om.envoi(); this.n = 0; }
  devant() { if (!this.fo) { this.fo = new Lot(this.geo,this.geo.index,Math.min(this.max,64),matDe(false,this.u.feuille,0,1),this.sc); this.fo.m.userData.nv = this.u.nv; } return this.fo; }
  jette() { this.pr.jette(); this.lo?.jette(); this.fo?.jette(); this.om?.jette(); }
}
class Fixe { // décor : liste complète, puis seulement ce qui est proche et dans le champ
  constructor(geo,max,o={}) { const u = this.u = geo.userData, c = Math.min(max,3200); this.L = []; this.v = []; this.max = max; this.R = o.R||140; this.sans = o.sans; this.pr = new Lot(geo,geo.index,c,matDe(false,u.feuille,1,u.feuille),scene); this.fo = u.feuille ? null : new Lot(geo,geo.index,Math.min(c,24),matDe(false,0,1,1),scene); if (this.fo) this.fo.m.userData.nv = u.nv; this.lo = u.loin.length > geo.index.count*.92 ? null : new Lot(geo,u.loin,c,matDe(true,u.feuille,1),scene); this.pr.m.userData.nv = u.nv; if (this.lo) this.lo.m.userData.nv = u.nvl; if (!o.sans) this.pr.m.userData.fixe = 1; }
  add(...a) { while (a.length < 8) a.push(0); while (a.length < 11) a.push(1); if (a.length < 12) a.push(0); const pi = a[7]; a[7] = a[6]; a[6] = a[5]; a[5] = pi; this.L.push(a); return a; }
  // Végétation basse : une touffe sur deux s'efface en rapetissant avec la distance, le reste au bord du tapis
  pousse() { const u = this.u, b = this.R-3, a0 = b*.52, L = this.pr, d = L.d; for (let i = 0; i < this.v.length; i++) { const a = this.v[i], q = Math.sqrt((a[0]-cX)**2+(a[2]-cZ)**2), k = i&1 ? (a0+7-q)/7 : (b-q)/6; if (k <= .05 || q < 1.7 || !vue(a[0],a[1]+u.cy*a[3],a[2],u.ray*a[3]+1.1+q*.03)) continue; const n = L.n; L.copie(a,0); if (L.n > n) d[n*12+3] *= Math.min(1,k)*(i&1 ? 1 : 1+Math.min(.18,Math.max(0,q-a0)*.02)); } L.envoi(); }
  voir(x,z,R) { this.v = this.L.filter(a => (a[0]-x)**2+(a[2]-z)**2 < R*R); this.tri(); }
  tout() { for (const a of this.L) this.pr.copie(a,0); this.pr.envoi(); this.lo?.envoi(); }
  tri() { const u = this.u, fo = (U.fog.value.y+6)**2; if (this.sans) { this.pousse(); return; } for (const a of this.v) { const r = u.ray*a[3], d = (a[0]-cX)**2+(a[1]-cY)**2+(a[2]-cZ)**2; if (r < 1.6 && d < 3.6 || d > fo+r*r+2*r*110 || !vue(a[0],a[1]+u.cy*a[3],a[2],r+1.1+Math.sqrt(d)*.045)) continue; (this.lo && d > 676*FIN+r*r ? this.lo : this.fo && d < 400+r*r && devant(a[0],a[1]+u.cy*a[3],a[2],r+3.6) ? this.fo : this.pr).copie(a,0); } this.pr.envoi(); this.lo?.envoi(); this.fo?.envoi(); }
}

// --- Effets : un seul appel pour tous. mode 0 face caméra, 1 au sol, 2 rayon, 3 lame orientée
const FXV = `attribute vec4 iA,iB,iC; attribute vec3 iD; out vec2 vU; out vec4 vC; flat out float vT; flat out float vN; out float vD; uniform vec2 res;
 void main(){ vec2 q=position.xy; vU=q+.5; vC=iC; vT=iB.x; vec3 p; float md=iB.y,s=iA.w,r=iB.z; if(md<.5&&iB.x>1.5)s*=smoothstep(1.2,4.2,distance(cameraPosition,iA.xyz)); mat2 m=mat2(cos(r),sin(r),-sin(r),cos(r));
  if(md<.5){ vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); q=m*q*vec2(1.,iB.w); p=iA.xyz+(X*q.x+Y*q.y)*s; }
  else if(md<1.5){ q=m*q; p=iA.xyz+vec3(q.x,0.,q.y)*s; }
  else if(md<2.5){ vec3 d=iD-iA.xyz,c=normalize(cross(d,cameraPosition-iA.xyz)); p=iA.xyz+d*(q.y+.5)+c*q.x*s; }
  else { vec3 f=vec3(sin(r),0.,cos(r)),d=vec3(f.z,0.,-f.x); p=iA.xyz+(d*q.x*iD.x+vec3(0.,1.,0.)*q.x*iD.y+f*q.y)*s; }
  vec4 v=viewMatrix*vec4(p,1.); vD=-v.z; float px=s*projectionMatrix[1][1]*res.y*.5/max(1.5,-(viewMatrix*vec4(iA.xyz,1.)).z)*(md>.5&&md<1.5?.75:1.)*.5; vN=px<20.?16.:px<30.?24.:px<42.?32.:px<58.?48.:px<82.?64.:px<118.?96.:px<170.?140.:200.; gl_Position=projectionMatrix*v; if(md>.5&&md<1.5)gl_Position.z-=.0006*gl_Position.w; }`;
const FXF = `precision highp float; float tr(){ivec2 p=ivec2(gl_FragCoord.xy)&3;int M[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(M[p.x+p.y*4])+.5)/16.;} in vec2 vU; in vec4 vC; flat in float vT; flat in float vN; in float vD; out vec4 o; uniform float time;
 float sx(float e,float x){ float d=x-e; return clamp(d/clamp(fwidth(d),1e-4,.2)+.5,0.,1.); }
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 void main(){ float fi=clamp(56./vN,.42,1.); vec2 u=vU*2.-1.; float r=length(u),a=0.,ad=0.; vec3 c=vC.rgb;
  if(vT<.5){a=(1.-smoothstep(.0,1.,r));a*=a;ad=1.;}                                        // 0 lueur
  else if(vT<1.5){float d=abs(r-.9);a=sx(d,.06*fi)+sx(r,.9)*.16;ad=.3;}                 // 1 cercle au sol
  else if(vT<2.5){float k=min(abs(u.x),abs(u.y));a=sx(k,.16*(1.-r))+sx(r,.22);a=min(a,1.);ad=.8;} // 2 étincelle
  else if(vT<3.5){float n=h(floor(u*5.));a=sx(r+n*.22,.9);c*=.86+.2*sx(u.y,.25)*-1.+.2;ad=0.;} // 3 bouffée
  else if(vT<4.5){float d=length(u+vec2(0.,.35));float w=smoothstep(-.55,.25,u.y);a=sx(d,1.28)*sx(1.28-.62*w,d)*sx(-.35,u.y);ad=.55;c=mix(c,vec3(1.25),sx(1.1,d)*.8);} // 4 entaille
  else if(vT<5.5){a=1.;ad=0.;}                                                            // 5 carré
  else if(vT<6.5){float k=abs(u.x);a=sx(k,.9);c=mix(vec3(1.4),c,sx(.35,k));ad=.6;}      // 6 rayon
  else if(vT<7.5){a=sx(r,1.)*(1.-r*.55);ad=0.;}                                         // 7 ombre
  else if(vT<8.5){float an=atan(u.y,u.x),n=sin(an*5.+time*2.+r*6.)*.07;a=sx(r+n,.92)*(.42+.3*sx(.78,r+n));ad=.15;} // 8 flaque
  else if(vT<9.5){float an=atan(u.y,u.x);float s=fract(an/6.283*3.+r*1.4-time*.9);a=sx(r,1.)*(.22+.62*sx(.6,s))*smoothstep(0.,.25,r)*(1.-smoothstep(.7,1.,r));c*=.35+r;ad=0.;} // 9 tourbillon
  else if(vT<10.5){a=sx(max(abs(u.x),abs(u.y)),1.)*sx(r,1.)*sx(1.-.28*fi,r);ad=.7;}                  // 10 anneau
  else if(vT<11.5){float x=vU.x*2.-1.;a=(1.-x*x)*smoothstep(0.,.45,vU.y)*(1.-smoothstep(.75,1.,vU.y));ad=1.;} // 11 rai de lumière
  else if(vT<12.5){float w=.46*(1.-u.y*u.y)*(1.-.25*u.y);a=sx(abs(u.x),w);c*=abs(u.x)<.09?.68:u.x>0.?1.12:.92;ad=0.;} // 12 feuille
  else if(vT<13.5){float k=u.y*.5+.5,w=(1.-k)*(.35+.9*k)*1.25,s=sin(k*7.-time*17.+vD*3.)*.16*k;a=sx(abs(u.x+s),w);c=mix(c,vec3(1.25,1.05,.55),sx(abs(u.x+s)*2.1+k*.55,w));c=mix(c,vec3(1.35,1.3,1.05),sx(abs(u.x+s)*4.+k*1.1,w*.9));ad=.35;} // 13 flamme
  else if(vT<14.5){float an=atan(u.y,u.x),q=mod(an+.5236,1.0472)-.5236;vec2 v=r*vec2(cos(q),abs(sin(q)));a=sx(v.y,.10)*sx(r,.95);a=max(a,sx(abs(v.x-v.y*.6-.52),.09)*sx(v.y,.30));ad=.45;} // 14 flocon
  else if(vT<15.5){float an=atan(u.x,u.y),q=mod(an+.6283,1.2566)-.6283;a=sx(r*(cos(q)+abs(sin(q))*1.55),.62+.0*r);c=mix(c,vec3(1.4,1.35,1.2),sx(r,.34));ad=.4;} // 15 étoile
  else if(vT<16.5){float w=.34*(1.-pow(abs(u.y),2.4))*(u.y<-.6?.4:1.);a=sx(abs(u.x),w);a*=1.-sx(.5,fract(u.y*3.+abs(u.x)*2.))*sx(w*.62,abs(u.x));c=mix(c*(u.y>.35?.62:1.),vec3(1.2),sx(abs(u.x),.07));ad=.1;} // 16 plume
  else if(vT<17.5){float k=abs(u.x)*2.1+abs(u.y);a=sx(k,.95);c=u.x<0.?c*1.35:u.y>0.?c:c*.62;ad=.35;} // 17 cristal
  else if(vT<18.5){a=sx(r,.92)*(.10+sx(1.-.22*min(1.,fi*1.2),r+.08)*.74);a=max(a,sx(length(u-vec2(-.34,.36)),.24));c=mix(c,vec3(1.2),sx(length(u-vec2(-.34,.36)),.24));ad=.3;} // 18 bulle
  else if(vT<19.5){float ap=abs(sin(time*13.+vD*2.))*.75+.25;vec2 v=vec2(abs(u.x)/ap,u.y);a=sx(length(v-vec2(.46,.28)),.46);a=max(a,sx(length(v-vec2(.36,-.36)),.32));a=max(a,sx(abs(u.x),.07)*sx(abs(u.y),.6)*.99);c=mix(c,vec3(.12,.08,.10),sx(abs(u.x),.07));ad=0.;} // 19 papillon
  else if(vT<20.5){float an=atan(u.y,u.x);a=sx(abs(r-.93),.035*fi)+sx(abs(r-.70),.025*fi);float tr1=max(-u.y,max(u.x*.866+u.y*.5,-u.x*.866+u.y*.5)),tr2=max(u.y,max(u.x*.866-u.y*.5,-u.x*.866-u.y*.5));a+=sx(abs(tr1-.35),.028*fi)+sx(abs(tr2-.35),.028*fi);a+=sx(.70,r)*sx(r,.93)*sx(.62,fract(an*2.546))*sx(abs(fract(r*9.)-.5),.3);a=min(a,1.)+sx(r,.9)*.14;ad=.5;} // 20 glyphe
  else if(vT<21.5){float n=sin(u.x*7.+sin(u.y*5.+time*1.3)*1.4)*sin(u.y*8.+sin(u.x*6.-time)*1.3),e=r+n*.13;a=sx(e,.92);float f=sx(abs(n+sin(time*3.+u.x*4.)*.12),.17);c=mix(vec3(.13,.05,.04),c,max(f,sx(.74,e)));c=mix(c,vec3(1.3,1.05,.5),max(f,sx(.74,e))*sx(abs(n),.07));a*=.9;ad=max(f,sx(.74,e))*.3;} // 21 sol en feu
  else if(vT<22.5){float an=atan(u.y,u.x),q=an*1.432+sin(r*9.+an*3.)*.22,k=abs(fract(q)-.5);a=sx(.5-k,.10*(1.05-r)/max(r,.12))*sx(r,.96);c=mix(c,c*.25,sx(.5-k,.05*(1.-r)/max(r,.12)));ad=0.;} // 22 fissures
  else if(vT<23.5){vec2 v=abs(u);a=sx(v.x,.72)*sx(v.y,.9);c*=sx(.5,fract(u.y*3.6))*sx(v.x,.52)*sx(v.y,.75)>.5?.55:1.;ad=0.;} // 23 page
  else {vec2 v=u-vec2(0.,.16);a=sx(length(v*vec2(1.,1.12)),.66)+sx(abs(u.x),.36)*sx(abs(u.y+.6),.24);a=min(a,1.);a*=1.-sx(length(abs(v)-vec2(.27,.02)),.18);a*=1.-sx(abs(u.x),.07)*sx(abs(u.y+.27),.09);a*=1.-sx(abs(abs(u.x)-.13),.04)*sx(u.y,-.55);ad=.35;} // 24 crâne
  a*=vC.a; if(vT<.5||vT>10.5&&vT<11.5)a=floor(a*72.+tr())/72.; if(a<.01)discard; o=vec4(c*a,a*(1.-ad)); }`;
class Effets {
  constructor(max,haut) { this.att = 1; const g = this.g = new V.InstancedBufferGeometry(); g.setAttribute('position',new V.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)); g.setIndex([0,1,2,0,2,3]); this.max = max; this.n = 0;
    this.a = [['iA',4],['iB',4],['iC',4],['iD',3]].map(([k,s]) => { const b = new V.InstancedBufferAttribute(new Float32Array(max*s),s); b.setUsage(V.DynamicDrawUsage); g.setAttribute(k,b); return b; }); this.t = this.a.map(b => b.array);
    this.m = new V.Mesh(g,new V.ShaderMaterial({glslVersion:V.GLSL3,uniforms:U,vertexShader:FXV,fragmentShader:FXF,transparent:true,depthWrite:false,side:V.DoubleSide,blending:V.CustomBlending,blendSrc:V.OneFactor,blendDst:V.OneMinusSrcAlphaFactor,blendSrcAlpha:V.ZeroFactor,blendDstAlpha:V.OneFactor,depthTest:!haut})); this.m.frustumCulled = false; this.m.renderOrder = haut ? 7 : 5; scene.add(this.m); }
  add(t,md,x,y,z,s,c,a,r=0,asp=1,dx=0,dy=0,dz=0) { if (this.n >= this.max) return; const i = this.n++, q = i*4, A = this.t[0], B = this.t[1], C = this.t[2], D = this.t[3]; A[q] = x; A[q+1] = y; A[q+2] = z; A[q+3] = s; B[q] = t; B[q+1] = md; B[q+2] = r; B[q+3] = asp; C[q] = c[0]; C[q+1] = c[1]; C[q+2] = c[2]; C[q+3] = a*this.att; D[i*3] = dx; D[i*3+1] = dy; D[i*3+2] = dz; }
  face(t,x,y,z,s,c,a=1,r=0,asp=1) { this.add(t,0,x,y,z,s,c,a,r,asp); }
  sol(t,x,y,z,s,c,a=1,r=0) { this.add(t,1,x,y,z,s,c,a,r); }
  rayon(x,y,z,X,Y,Z,w,c,a=1,t=6) { this.add(t,2,x,y,z,w,c,a,0,1,X,Y,Z); }
  lame(x,y,z,s,yaw,tilt,c,a=1,sens=1) { this.add(4,3,x,y,z,s,c,a,yaw,1,Math.cos(tilt)*sens,Math.sin(tilt)); }
  flush() { this.g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) for (const b of this.a) { b.clearUpdateRanges(); b.addUpdateRange(0,this.n*b.itemSize); b.needsUpdate = true; } this.n = 0; }
}

// --- Passe finale : contours des créatures, silhouette du héros, vignette et éclairs. Remplace trois calques de la page.
let imRT; const scF = new V.Scene(), camF = new V.Camera(), FINAL = new V.ShaderMaterial({glslVersion:V.GLSL3,depthTest:false,depthWrite:false,uniforms:{im:{value:null},vg:{value:new V.Vector4(.06,.02,.09,.55)},ec:{value:new V.Vector4(1,1,1,0)},cont:{value:1}},vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:ETAL+`uniform sampler2D im;uniform vec4 vg,ec;uniform float cont;out vec4 o;
   void main(){ ivec2 p=ivec2(gl_FragCoord.xy),t=textureSize(im,0)-1; vec4 c=texelFetch(im,p,0),c1=texelFetch(im,min(p+ivec2(1,0),t),0),c2=texelFetch(im,min(p+ivec2(0,1),t),0),c3=texelFetch(im,min(p+1,t),0); vec4 fl=vec4(c.a,c1.a,c2.a,c3.a); if(c.a<.97&&any(lessThan(abs(fl-.035),vec4(.029))))c.rgb=(c.rgb+c1.rgb+c2.rgb+c3.rgb)*.25; float a=c.a<.07?0.:c.a,m=0.,he=0.,bo=0.; for(int i=0;i<4;i++){ ivec2 d=i==0?ivec2(1,0):i==1?ivec2(-1,0):i==2?ivec2(0,1):ivec2(0,-1); float b=texelFetch(im,clamp(p+d,ivec2(0),t),0).a,b2=texelFetch(im,clamp(p+d*2,ivec2(0),t),0).a,z=texelFetch(im,clamp(p-d,ivec2(0),t),0).a; if(b<.07)b=0.; float e=b-a; if(e<.007||a>.1&&z>a+.007)continue; // joint entre deux facettes : pas de trait
    
     if(b2>.985)he=max(he,e); else if(abs(b2-.9)<.012&&a<.88)bo=max(bo,e*1.12); m=max(m,(a>.1&&z>.1?1.:min(1.,e/max(max(b,b2),.01)))*(b2<.07&&a<.07?.3:1.)); }
    { float k=smoothstep(0.,.15,cont); c.rgb*=1.-min(m,1.)*k*mix(.42,a<.1?.72:.60,cont)*(1.-max(he,bo)); c.rgb=mix(c.rgb,vec3(1.,.36,.10),min(bo,1.)*.85*k); c.rgb=mix(c.rgb,vec3(1.,.93,.66),min(he,1.)*k*mix(.30,.92,cont)); }
    vec2 u=(gl_FragCoord.xy/vec2(t+1)-.5)*vec2(1.7,1.9); float v=smoothstep(.55,1.45,length(u))*vg.a; c.rgb=mix(c.rgb,vg.rgb,v); c.rgb=mix(c.rgb,ec.rgb,ec.a); o=vec4(grain(c.rgb),1.); }`});
function rendre() { peindreSol(); renderer.properties.get(imRT).__ignoreDepthValues = true; renderer.setRenderTarget(imRT); renderer.render(scene,camera); oublie(); renderer.setRenderTarget(null); renderer.render(scF,camF); }
// Une fois l'image lissée, on dit à la puce de jeter les échantillons et la profondeur au lieu de les écrire en mémoire (gros gain de chauffe sur iPhone)
function oublie() { const gl = renderer.getContext(), f = renderer.properties.get(imRT).__webglMultisampledFramebuffer; if (!f || !gl.invalidateFramebuffer) return; renderer.state.bindFramebuffer(gl.FRAMEBUFFER,f); gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]); }
let LIGNES = 300; // hauteur réelle de l'image, agrandie sans lissage par un facteur entier
function initGfx(cv) {
  V.ColorManagement.enabled = false; renderer = new V.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'default'}); renderer.outputColorSpace = V.LinearSRGBColorSpace; renderer.info.autoReset = false; cv.style.imageRendering = 'pixelated';
  scene = new V.Scene(); imRT = new V.WebGLRenderTarget(8,8,{minFilter:V.NearestFilter,magFilter:V.NearestFilter,generateMipmaps:false,samples:4}); FINAL.uniforms.im.value = imRT.texture; scF.add(new V.Mesh(new V.PlaneGeometry(2,2),FINAL)); scF.children[0].frustumCulled = false; camera = new V.PerspectiveCamera(56,1,.2,420);
  shRT = cible(2048); dyRT = cible(512); for (const t of [shRT,dyRT]) { renderer.setRenderTarget(t); renderer.clear(); } renderer.setRenderTarget(null); U.shT.value = shRT.depthTexture; U.dyT.value = dyRT.depthTexture;
}
// Finesse : 590 lignes environ (pixels de 2 sur un iPhone récent), 390 puis 295 quand il faut soulager le téléphone
let CIBLE = 590; function taille(w,h) { const px = h*devicePixelRatio; LIGNES = Math.round(px/Math.max(1,Math.round(px/CIBLE))); const l = Math.round(LIGNES*w/h/2)*2; renderer.setPixelRatio(1); renderer.setSize(l,LIGNES,false); renderer.domElement.style.width = w+'px'; renderer.domElement.style.height = h+'px'; imRT.setSize(l,LIGNES); U.res.value.set(l,LIGNES); camera.aspect = w/h; camera.updateProjectionMatrix(); }
const SOLO = new V.ShaderMaterial({glslVersion:V.GLSL3,side:V.DoubleSide,vertexShader:`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`out vec4 o;void main(){o=vec4(1.);}`});
// Ombres du décor : calculées une seule fois par carte, gratuites ensuite. Les créatures ont une ombre ronde.
let shRT, dyRT; const camD = new V.OrthographicCamera(-1,1,1,-1,1,120), BIAIS = new V.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
// Créatures : petite carte de 512 pixels autour du héros, refaite à chaque image
const cible = n => { const t = new V.WebGLRenderTarget(n,n,{depthBuffer:true}), d = t.depthTexture = new V.DepthTexture(n,n,V.UnsignedIntType); d.compareFunction = V.LessEqualCompare; d.magFilter = d.minFilter = V.LinearFilter; return t; };
function ombresVives(x,y,z,R=19) { { const e = camD.matrixWorld.elements, p = R/256; if (!camD.prete) { camD.position.copy(SUN); camD.lookAt(0,0,0); camD.updateMatrixWorld(); camD.prete = 1; } const a = Math.round((x*e[0]+y*e[1]+z*e[2])/p)*p, b = Math.round((x*e[4]+y*e[5]+z*e[6])/p)*p, c = Math.round(x*e[8]+y*e[9]+z*e[10]); x = a*e[0]+b*e[4]+c*e[8]; y = a*e[1]+b*e[5]+c*e[9]; z = a*e[2]+b*e[6]+c*e[10]; } camD.left = camD.bottom = -R; camD.right = camD.top = R; camD.position.copy(SUN).multiplyScalar(50); camD.position.x += x; camD.position.y += y; camD.position.z += z; camD.lookAt(x,y,z); camD.updateMatrixWorld(); camD.updateProjectionMatrix();
  renderer.setRenderTarget(dyRT); renderer.clear(); renderer.render(scOmb,camD); renderer.setRenderTarget(null); U.dyT.value = dyRT.depthTexture; U.dyM.value.copy(BIAIS).multiply(camD.projectionMatrix).multiply(camD.matrixWorldInverse); U.dyOn.value = 1; }
function cuireOmbres(size) {
  const c = new V.OrthographicCamera(-size,size,size,-size,1,size*4+60); c.position.copy(SUN).multiplyScalar(size*2+30); c.lookAt(0,4,0); c.updateMatrixWorld(); c.updateProjectionMatrix(); const back = [];
  for (const m of scene.children) { if (!m.isMesh) continue; back.push([m,m.visible,m.material]); if (m.userData.fixe) { m.visible = true; m.material = MATO; } else if (m.userData.sol) m.material = SOLO; else m.visible = false; }
  renderer.setRenderTarget(shRT); renderer.clear(); renderer.render(scene,c); renderer.setRenderTarget(null); for (const [m,v,k] of back) { m.visible = v; m.material = k; }
  U.shT.value = shRT.depthTexture; U.shM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); U.shOn.value = 1; }

const BRT = (() => { const n = 256, per = 16, d = new Uint8Array(n*n); const q = (x,y,f,s) => noise(x*f,y*f,s,per*f); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x/n*per, v = y/n*per; d[y*n+x] = clamp(q(u,v,1,61)*.52+q(u,v,2,62)*.26+q(u,v,4,63)*.14+q(u,v,8,64)*.08,0,1)*255; } const t = new V.DataTexture(d,n,n,V.RedFormat); t.wrapS = t.wrapT = V.RepeatWrapping; t.magFilter = V.LinearFilter; t.minFilter = V.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
U.brT = {value:BRT};
const BRS = `uniform sampler2D brT;float h(vec2 p){p=floor(p);return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float fb(vec2 p){return texture(brT,p/16.).r;}`;
