// Le sol : peint une seule fois par carte dans une grande image (motifs, dalles, ornières, ombres de contact), puis simplement affiché.
// Tout ce qui est riche se calcule ici, au chargement ; l'image affichée ne coûte presque rien à chaque tour.
const SOLN = 3072, SOLL = 224; // côté de l'image en points, côté du terrain couvert en mètres
const PEINT = new V.ShaderMaterial({glslVersion:V.GLSL3,depthTest:false,depthWrite:false,side:V.DoubleSide,uniforms:{tex:U.tex,pA:U.pA,pE:U.pE,neige:U.neige,monde:{value:0}},
  vertexShader:`attribute vec4 mk;out vec3 vN,vP;out vec4 vK;void main(){vN=normal;vP=position;vK=mk;gl_Position=vec4(position.xz/${(SOLL/2).toFixed(1)},0.,1.);}`,
  fragmentShader:`uniform highp sampler2DArray tex;uniform vec3 pA,pE;uniform float neige,monde;in vec3 vN,vP;in vec4 vK;out vec4 o;
   const float R=${(SOLN/SOLL).toFixed(5)};
   vec3 T(vec2 u,float l){return textureLod(tex,vec3(u,l),0.).rgb*1.275;}
   float hz(vec2 p){p=mod(p,512.);return fract(sin(dot(p,vec2(41.3,289.1)))*4375.55);}
   float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+1.),f.x),f.y);}
   // Pavage : x distance au joint, y teinte propre à la pierre, z lumière du bord
   vec3 dalle(vec2 u,vec2 t,float jeu,float s){vec2 q=u/t;float l=floor(q.y);q.x+=hz(vec2(l,s))*.9;vec2 c=vec2(floor(q.x),l),f=(q-c)*t;vec2 a=vec2(hz(c+s),hz(c+s+31.))*jeu,b=t-vec2(hz(c+s+7.),hz(c+s+53.))*jeu;vec2 d=min(f-a,b-f);float m=min(d.x,d.y);return vec3(m,hz(c+s+11.),(f.y-a.y<.16||f.x-a.x<.13)?1.:(b.y-f.y<.13?-1.:0.));}
   // Cailloux ou fleurs semés : x plein, y tirage, z haut ou bas
   vec3 seme(vec2 u,float g,float part,float r,float s){vec2 c=floor(u/g);float t=hz(c+s);if(t>part)return vec3(0.);vec2 d=u-(c+.25+.5*vec2(hz(c+s+3.),hz(c+s+9.)))*g;float k=r*(.6+hz(c+s+17.)*.8);return vec3(step(length(d*vec2(1.,1.25)),k),hz(c+s+23.),d.y/k);}
   void main(){vec2 u=(floor(vP.xz*R)+.5)/R;vec3 n=normalize(vN);float br=(T(u*.21+.3,3.).g/1.275-.55)*.6+(T(u*.42,1.).g*.22+.63-.8)*.5,mac=.80+(vn(u*.16)*.65+vn(u*.55+7.)*.35-.5)*.62,fin=vn(u*2.3+40.);float det=0.;
    bool bourg=monde<.5&&length(vP.xz)<19.+fin*5.,cour=monde>1.5&&max(abs(vP.x),abs(vP.z))<50.;
    // Herbe : trois verts francs, touffes, puis brins clairs et fleurs minuscules
    vec3 A=pA;float ton=mac+br*.3;if(ton>.88&&neige<.5)A=pA*vec3(1.24,1.10,1.0);if(ton<.72)A=pA*vec3(.82,.82,.88);if(ton<.60)A=pA*vec3(.68,.72,.80);
    float tf=vn(u*1.1+90.)*.6+vn(u*3.1+20.)*.4;if(neige<.5){A*=tf>.66?1.12:tf<.36?.88:1.;}
    vec3 c=A;
    if(neige<.5){vec3 b=seme(u,.55,.30,.10,3.);if(b.x>.5)c=A*(b.z<0.?1.32:.78);vec3 f=seme(u+3.7,1.15,vn(u*.11+60.)>.55?.42:.06,.085,71.);if(f.x>.5&&monde<1.5)c=monde<.5?(f.y<.4?vec3(.86,.80,.66):f.y<.7?vec3(.80,.64,.26):vec3(.62,.50,.74)):vec3(.42,.62,.52);}
    else {float s=T(u*.16,3.).g/1.275;c=pA*(.86+.16*s);if(tf<.40)c*=vec3(.86,.91,1.);if(tf>.70)c*=1.07;vec3 b=seme(u,2.1,.34,.13,5.);if(b.x>.5)c=b.z<0.?vec3(.55,.56,.62):vec3(.34,.35,.42);}
    // Chemins : bord d'ombre, talus, terre battue, ornières et cailloux ; pavés dans le bourg et dans la cour
    float ch=vK.x+br*.6;vec3 E=pE;float te=vn(u*.8+11.)*.6+vn(u*2.6+5.)*.4;E*=te>.62?1.10:te<.38?.86:1.;
    if(ch>.32)c*=ch>.40?1.:.72;
    if(ch>.40){c=E*.74;det=.5;}
    if(ch>.52){c=E*1.04;if(vK.x>.86)c*=1.07;vec3 b=seme(u+9.,.62,.22,.12,13.);if(b.x>.5)c=E*(b.z<0.?1.45:.64);b=seme(u+1.3,1.9,.20,.24,29.);if(b.x>.5)c=(b.z<-.2?vec3(.62,.59,.55):b.z<.45?vec3(.49,.46,.44):vec3(.27,.24,.25));}
    if((bourg||cour)&&ch>.50){float us=vn(u*.35+130.)*.7+fin*.3;vec2 q=u;vec3 d;if(cour)d=dalle(q,vec2(1.25,1.05),.05,5.);else {float ca=.87758,sa=.47943;q=mat2(ca,-sa,sa,ca)*u;d=dalle(q,vec2(.62,.44),.05,17.);}
      if(us<.66){vec3 P=cour?vec3(.43,.435,.45):vec3(.49,.45,.41);P*=.84+d.y*.28;if(d.y>.86)P*=vec3(.92,.86,.80);if(d.y<.10)P*=vec3(.86,.95,.84);det=1.;c=d.x<.055?(neige>.5?pA*.80:mix(pA*.62,vec3(.29,.25,.24),.6)):P*(d.z>.5?1.13:d.z<-.5?.82:1.);if(us>.61)c*=.80;}}
    // Champs : sillons ; vase et mousse au marais
    if(vK.y+br*.5>.5&&vK.x<.4){float s=fract(u.x*.9+vn(u*.3)*.35);c=vec3(.55,.43,.24)*(s<.34?.72:s<.46?.88:s>.9?1.16:1.)*(.92+fin*.16);det=.4;}
    if(monde>.5&&monde<1.5&&vK.w>.20&&ch<.4){c=mix(c,vec3(.24,.24,.17)*(fin>.55?1.15:.92),step(.28,vK.w+br*.4));}
    // Corruption : croûte sombre, liseré, veines luisantes
    float m=vK.z+br*.7;vec3 q3=T(u*.3,3.);float ve=0.;if(m>.36)c*=.70;if(m>.42){det=.9;c=vec3(.32,.25,.36)*(q3.g*1.1)*(tf>.62?1.18:tf<.38?.78:1.);if(q3.g<.50*1.0&&m>.5)ve=1.;vec3 b=seme(u+5.,1.3,.22,.17,43.);if(b.x>.5&&ve<.5)c=b.z<0.?vec3(.52,.36,.62):vec3(.17,.11,.21);}
    // Roche des pentes
    if(n.y+br*.12<.76){det=1.;ve=0.;c=vec3(.50,.45,.41)*(.90+fin*.18);if(neige>.5)c=vec3(.47,.47,.53)*(.90+fin*.18);}else if(n.y+br*.12<.80)c*=.80;
    o=vec4(clamp(c,0.,1.),ve>.5?1.:det*.85);}`});
// Ombres de contact : chaque chose posée assombrit et salit la terre autour d'elle
const TACHE = new V.ShaderMaterial({glslVersion:V.GLSL3,depthTest:false,depthWrite:false,transparent:true,side:V.DoubleSide,blending:V.CustomBlending,blendSrc:V.ZeroFactor,blendDst:V.SrcColorFactor,blendSrcAlpha:V.ZeroFactor,blendDstAlpha:V.OneFactor,
  vertexShader:`attribute vec4 iA;attribute vec4 iB;out vec2 q,h;flat out float f;void main(){float c=cos(iB.x),s=sin(iB.x);vec2 e=position.xy*2.*(iA.zw+iB.y),p=vec2(c*e.x+s*e.y,-s*e.x+c*e.y)+iA.xy;gl_Position=vec4(p/${(SOLL/2).toFixed(1)},0.,1.);h=vec2(iA.z,iB.y);q=position.xy*2.;f=iB.z;}`,
  fragmentShader:`in vec2 q,h;flat in float f;out vec4 o;void main(){vec2 a=abs(q);float e=h.x/(h.x+h.y);float d=f<0.?length(q):length(pow(a,vec2(6.)));d=f<0.?d:pow(d,1./6.);float k=1.-smoothstep(e*.75,1.,d);vec2 g=floor(gl_FragCoord.xy);k*=k*(3.-2.*k);k=floor(k*7.+fract(sin(dot(g,vec2(12.9,78.2)))*43758.5))/7.;o=vec4(mix(vec3(1.),vec3(.58,.55,.64),k*abs(f)),1.);}`});
const EMPR = {maisonA:[2.8,3.5,1.6],maisonB:[3.1,2.6,1.6],maisonC:[2.6,3,1.6],eglise:[3.6,5.8,2],taverne:[5,4.6,2],forge:[3.4,3,1.6],tourmage:[-2.4,0,1.8],halle:[4,3,1.4],moulin:[-3,0,2],labo:[-4.6,0,2.4],cabane:[2,1.9,1.2],hutte:[-2,0,1.4],grandarbre:[-4,0,3],muraille:[4,1,1.3],tourelle:[-2.6,0,1.6],donjon:[6.6,5.6,2.4],puits:[-1.1,0,.9],fontaine:[-2,0,1.3],chene:[-.45,0,1.3],chene2:[-.45,0,1.3],chene3:[-.45,0,1.3],cerisier:[-.4,0,1.2],sapin:[-.4,0,1.1],sapinblanc:[-.4,0,1.1],saule:[-.45,0,1.3],mort:[-.4,0,1.1],buisson:[-.5,0,.7],rocher:[-.7,0,.6],souche:[-.45,0,.5],caisses:[.9,.7,.7],lanterne:[-.15,0,.5],tombe:[.35,.2,.4],meule:[-.8,0,.8],statue:[.7,.7,.8],colonne:[-.5,0,.7],brasero:[-.4,0,.6],etal:[1.2,.8,.7],banc:[.8,.3,.4],serre:[2,2.6,1.2],biblio:[3,3,1.6],tente:[1.6,1.6,1],catapulte:[1,1.6,.8],totem:[-.4,0,.6],moulineau:[2.2,2.2,1.4],champi:[-.4,0,.7],massif:[-.9,0,.5]};
let SOLT, SOLK = '';
function peindreSol() { const u = U, k = [MONDE,graine,...u.pA.value.toArray(),...u.pE.value.toArray(),u.neige.value,peindreSol.n|0].join(); if (k === SOLK || !SOLG) return; SOLK = k; SOLT ||= new V.WebGLRenderTarget(SOLN,SOLN,{depthBuffer:false,generateMipmaps:true,minFilter:V.LinearMipmapLinearFilter,magFilter:V.LinearFilter});
  PEINT.uniforms.monde.value = MONDE; const s = new V.Scene(), c = new V.Camera(), m = new V.Mesh(SOLG,PEINT); m.frustumCulled = false; s.add(m); const A = [], B = [];
  for (const k in EMPR) if (DECOR[k]?.L) for (const [x,,z,t,a] of DECOR[k].L) { const [w,d,r] = EMPR[k]; if (w < 0) { A.push(x,z,-w*t,-w*t); B.push(0,r*t,-1,0); } else { A.push(x,z,w*t,d*t); B.push(a,r*t,1,0); } }
  const g = new V.InstancedBufferGeometry(); g.setAttribute('position',new V.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)); g.setIndex([0,1,2,0,2,3]); g.setAttribute('iA',new V.InstancedBufferAttribute(new Float32Array(A),4)); g.setAttribute('iB',new V.InstancedBufferAttribute(new Float32Array(B),4)); g.instanceCount = A.length/4; const t = new V.Mesh(g,TACHE); t.frustumCulled = false; t.renderOrder = 1; if (A.length) s.add(t);
  const vieux = renderer.getRenderTarget(); renderer.setRenderTarget(SOLT); renderer.clear(); renderer.render(s,c); renderer.setRenderTarget(vieux); g.dispose(); TMAT.uniforms.solT.value = SOLT.texture; }
// Affichage : une lecture pour la peinture, une pour le grain de la matière, une ombre portée fixe, une ombre vive.
const TMAT = new V.ShaderMaterial({ glslVersion:V.GLSL3, uniforms:{...U,solT:{value:null}},
  vertexShader:VLUM+BRUME+`attribute vec4 mk; uniform mat4 shM,dyM; out vec3 vN,vP,vA,vB; out vec4 vS,vY,vF; void main(){ vN=normal; vP=position; vS=shM*vec4(position+normal*.1,1.); vY=dyM*vec4(position+normal*.05,1.); vA=ambiance(normal,position,1.-clamp(mk.w,0.,1.)*.5); vB=sunC*max(dot(normal,sun),0.)*nuages(position,time); vF=voile(position); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader:COMMUN+LUM+`uniform sampler2D solT; in vec3 vN,vP,vA,vB; in vec4 vS,vY,vF; out vec4 o;
   void main(){ vec2 u=vP.xz/${SOLL.toFixed(1)}+.5,dx=dFdx(u),dy=dFdy(u),p=u*${SOLN.toFixed(1)},w=clamp(fwidth(p),1e-3,1.),i=floor(p+.5); p=i+clamp((p-i)/w,-.5,.5); vec4 b=textureGrad(solT,p/${SOLN.toFixed(1)},dx,dy);
    vec3 a=abs(vN); vec2 d=(a.y<.80?(a.x>a.z?vP.zy:vP.xy):vP.xz)*.42; vec3 g=px(d,39.,1.).rgb; float k=min(b.a*1.18,1.),de=k<.5?mix(g.r,g.g,k*2.):mix(g.g,g.b,k*2.-1.),ve=smoothstep(.93,.98,b.a);
    vec3 so=vB*ombre1(vS,vY),pp=vec3(floor(vP.x*7.)/7.,vP.y,floor(vP.z*7.)/7.),lv=vives(pp,vN),r=b.rgb*(.62+de*.60)*(vA+(lampes(pp)+lv/(1.+dot(lv,vec3(.33))*.6))*(1.-.62*smoothstep(.1,.9,so.r))+so)*1.12;
    if(ve>.01)r=mix(r,vec3(.72,.22,.86)*(.7+.3*sin(time*1.6+floor(vP.x)*.4)),ve*.85); o=vec4(serre(mix(retrait(r),vF.rgb,vF.a)),0.); }` });
