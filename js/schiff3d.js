// Echte 3D-Schiffe (WebGL2, ohne Bibliothek): die Bauarten in DREIS, im Seegefecht (warDrei) und im Hafen (hafen.js). Texturen aus werkzeug/schiffe3d/<name>_textur.py, die sechs fremden aus fremde_textur.py.
// Neue Bauart: Maße in ART, Rumpfform und Aufbauten in baue(), Textur, dann in DREIS eintragen.
// Modell: x zum Bug, y nach Steuerbord, z nach oben, Wasserlinie z = 0, Schiffslänge 1. Blick wie überall: 30 Grad von oben, ohne Perspektive.
// Geht etwas nicht (kein WebGL2, Bild fehlt), liefert zeichne false und das Spiel nimmt die 5-Grad-Bilder.
const SCHIFF3D=(()=>{
const BILD=1.56,MITTE=.31; // Bildausschnitt, Bildmitte über dem Wasser (für alle gleich)
// Je Bauart: R Rahsegel [Höhe der Rah, halbe Rah, Segeltiefe, Mast x, Breite unten zu oben], L dreieckige Segel [vorn x z, hinten oben x z, hinten unten x z, Mast x, wie weit sie mitdrehen (unter 0: sie schwingen nach Lee aus), bei vier Ecken noch vorn unten x z], GL Segel ohne Wappen {R:[…],L:[…]} (unterer Streifen im Bogen), FL Farbe der Flagge, TOP Flagge z, FX Flagge x, FLG weitere Flaggen [x, z, Größe, Farbe], leicht: wie lebhaft sie schaukelt
const ART={kogge:{R:[[.7,.3,.43,0,.93]],TOP:.88,FX:0,leicht:1},schnigge:{R:[[.72,.315,.47,0,.93]],TOP:.9,FX:0,leicht:1.35},
 holk:{R:[[.71,.315,.4,.07,.92],[.58,.185,.25,-.33,.92]],TOP:.98,FX:.07,leicht:.85},
 kraweel:{R:[[.64,.29,.4,0,.93],[.93,.185,.25,0,1.4],[.54,.2,.32,.285,.95],[.755,.125,.185,.285,1.4]],L:[[-.2,.36,-.5,.77,-.53,.4,-.335,.35]],TOP:1.12,FX:0,leicht:.8},
 ewer:{R:[[.7,.32,.44,0,.86]],TOP:.93,FX:0,leicht:1.2},
 kaperjolle:{R:[[.67,.24,.4,.02,.95]],TOP:.86,FX:.02,leicht:1.4},
 hulk:{R:[[.7,.265,.4,.04,.95],[.565,.165,.215,-.32,.95]],TOP:1,FX:.04,leicht:.8},
 orlog:{R:[[.72,.29,.43,.03,.95]],TOP:1.06,FX:.03,leicht:.85},
 windlaeufer:{R:[],L:[[.25,.25,-.28,.98,-.23,.3,0,.3],[-.2,.36,-.5,.76,-.49,.36,-.33,.3],[.49,.2,.07,.8,.1,.27,.29,.3]],TOP:1,FX:0,leicht:1.05},
 kriegsholk:{R:[[.66,.26,.36,0,.95],[.94,.155,.22,0,1.35],[.62,.165,.255,.3,.95]],L:[[-.19,.47,-.47,.87,-.46,.5,-.345,.35]],TOP:1.14,FX:0,leicht:.7},
 karacke:{R:[[.7,.27,.4,.02,.93],[.98,.145,.21,.02,1.35],[.63,.21,.31,.3,.95],[.78,.1,.15,-.235,1.4]],L:[[-.26,.38,-.53,.84,-.53,.47,-.39,.35]],TOP:1.17,FX:.02,leicht:.65},
 pirat:{R:[[.64,.28,.35,0,.95],[.95,.17,.26,0,1.25]],L:[[-.18,.38,-.5,.82,-.5,.42,-.335,.35],[.66,.29,.13,.7,.2,.34,0,0]],TOP:1.13,FX:0,leicht:.9,FL:[.05,.05,.06]},
 // Fremde Bauweisen, eine je Art, Segel und Farben nach ihrem Bild
 sturmschwalbe:{R:[],L:[[.49,.2,-.08,1.04,-.1,.2,.1,-.3],[-.09,.22,-.44,.86,-.49,.25,-.27,-.35]],TOP:.93,FX:.1,FLG:[[-.08,1.07,1.3],[-.44,.89,1.2]],leicht:1.3,FL:[.1,.42,.36]},
 eisenkrone:{R:[[.79,.31,.48,.02,.95],[.57,.21,.26,.31,.96],[.81,.16,.21,.31,1.3],[.63,.19,.24,-.21,.96],[.87,.15,.21,-.21,1.25]],GL:{R:[1,2,3,4]},TOP:1.15,FX:.02,FLG:[[.31,1.03,1.4],[-.21,1.09,1.4],[-.44,.76,1.3]],leicht:.55,FL:[.6,.13,.05]},
 sonnenfalke:{R:[[.71,.31,.43,.05,.96],[.96,.18,.2,.05,1.5]],L:[[-.1,.3,-.5,.72,-.47,.33,-.31,-.4]],GL:{R:[1],L:[0]},TOP:1.16,FX:.05,FLG:[[-.31,.74,1.4]],leicht:.85,FL:[.09,.1,.36]},
 walruecken:{R:[],L:[[.19,.74,-.12,.99,-.16,.37,.09,-.8,.21,.34],[.43,.6,.2,.79,.17,.35,.33,-.8,.45,.32],[-.06,.72,-.23,.85,-.24,.43,-.12,-.6,-.05,.41]],TOP:.95,FX:.09,FLG:[[.33,.77,.8],[-.12,.86,.7]],leicht:.5,FL:[.7,.24,.04]},
 seegurke:{R:[],L:[[.32,.58,-.2,.84,-.24,.34,.1,-.6,.24,.28]],TOP:.53,FX:-.37,leicht:1.7,FL:[.3,.44,.08]},
 nachtrochen:{R:[],L:[[.47,.2,.03,1,.02,.33,.25,-.4],[.05,.24,-.36,1,-.4,.36,-.13,-.4]],TOP:1.03,FX:.03,FLG:[[-.36,1.03,.8]],leicht:1.15,FL:[.1,.42,.38]}};
// Rumpf der neueren Bauarten: Reling, Kiel, halbe Breite, Decks [von u, bis u, Höhe], Stelle im Rumpfbild
const st=(x,w=.03)=>{const t=Math.max(0,Math.min(1,x/w+.5));return t*t*(3-2*t)},ee=u=>Math.abs(2*u-1);
const heckform=(b,q0,p=2.4,k=.64)=>u=>{const q=u>.5?(u-.5)/.5:(.5-u)/.5;return Math.max(.01,u>.5?b*(1-q**p)**k:b*(1-q0*q**2.3))};
const RUMPF={
 ewer:{xR:u=>-.46+.92*u,xK:u=>-.4+.77*u,zR:u=>.1+.085*Math.max(0,1-2*u)**2.2+.06*Math.max(0,2*u-1)**2,zK:u=>-.05+.015*ee(u)**3,b:u=>{const q=u>.47?(u-.47)/.53:(.47-u)/.47;return Math.max(.012,.168*(1-q**(u>.47?2.6:3.4))**.58)},decks:[[.31,1,u=>.045+.05*Math.max(0,2*u-1)**2.4],[0,.31,u=>.088+.03*(1-u/.31)]],bild:u=>u},
 kaperjolle:{xR:u=>-.455+.91*u,xK:u=>-.39+.75*u,zR:u=>.082+.09*Math.max(0,1-2*u)**2.3+.07*Math.max(0,2*u-1)**2.2,zK:u=>-.05+.02*ee(u)**3,b:u=>{const q=ee(u);return Math.max(.009,.118*(1-q**2.4)**.72)},decks:[[0,1,u=>.03+.07*ee(u)**2.6]],bild:u=>u},
 hulk:{xR:u=>-.465+.925*u,xK:u=>-.385+.735*u,zR:u=>.12+.085*st(.33-u,.07)+.02*Math.max(0,1-u/.33)+.05*Math.max(0,(u-.66)/.34)**1.4,zK:u=>-.088+.012*ee(u)**3,b:heckform(.162,.42),decks:[[.33,1,u=>.062+.05*Math.max(0,(u-.7)/.3)**2],[0,.33,()=>.15]],bild:u=>u<.33?u/.33*.21:.21+(u-.33)/.67*.79,heck:1},
 orlog:{xR:u=>-.455+.915*u,xK:u=>-.36+.69*u,zR:u=>.122+.085*st(.34-u,.07)+.02*Math.max(0,1-u/.34)+.06*Math.max(0,(u-.62)/.38)**1.6,zK:u=>-.09+.012*ee(u)**3,b:heckform(.158,.4),decks:[[.34,1,u=>.064+.07*Math.max(0,(u-.66)/.34)**2],[0,.34,()=>.155]],bild:u=>u<.34?u/.34*.25:.25+(u-.34)/.66*.75,heck:1},
 windlaeufer:{xR:u=>-.465+.92*u,xK:u=>-.4+.77*u,zR:u=>.105+.075*st(.3-u,.06)+.015*Math.max(0,1-u/.3)+.06*Math.max(0,(u-.62)/.38)**1.7,zK:u=>-.075+.012*ee(u)**3,b:heckform(.136,.45),decks:[[.3,1,u=>.052+.055*Math.max(0,(u-.7)/.3)**2],[0,.3,()=>.128]],bild:u=>u<.3?u/.3*.2:.2+(u-.3)/.7*.8,heck:1},
 kriegsholk:{xR:u=>-.45+.9*u,xK:u=>-.35+.67*u,zR:u=>.135+.1*st(.32-u,.06)+.015*Math.max(0,1-u/.32)+.04*Math.max(0,(u-.6)/.4)**1.6,zK:u=>-.094+.012*ee(u)**3,b:heckform(.17,.38,2.8,.62),decks:[[.32,1,u=>.08+.05*Math.max(0,(u-.66)/.34)**2],[0,.32,()=>.185]],bild:u=>u<.32?u/.32*.22:.22+(u-.32)/.68*.78,heck:1},
 karacke:{xR:u=>-.455+.91*u,xK:u=>-.34+.68*u,zR:u=>.145+.065*st(.37-u,.05)+.075*st(.2-u,.04)+.085*st(u-.72,.06)+.012*Math.max(0,1-u/.37),zK:u=>-.098+.012*ee(u)**3,b:heckform(.182,.36,3,.6),decks:[[.72,1,()=>.178],[.37,.72,()=>.082],[.2,.37,()=>.158],[0,.2,()=>.242]],bild:u=>u,heck:1},
 pirat:{xR:u=>-.455+.895*u,xK:u=>-.355+.665*u,zR:u=>.128+.08*st(.33-u,.07)+.03*Math.max(0,1-u/.33)+.035*Math.max(0,(u-.6)/.4)**1.6,zK:u=>-.09+.012*ee(u)**3,b:heckform(.152,.42,2.6,.64),decks:[[.33,1,u=>.07+.045*Math.max(0,(u-.66)/.34)**2],[0,.33,()=>.165]],bild:u=>u<.33?u/.33*.27:.27+(u-.33)/.67*.73,heck:1},
 holk:{xR:u=>-.445+.91*u,xK:u=>-.36+.69*u,zR:u=>.132+.095*ee(u)**2.3+(u>.5?.02*(2*u-1)**3:0),zK:u=>-.09+.012*ee(u)**3,b:u=>{const q=u>.47?(u-.47)/.53:(.47-u)/.47;return Math.max(.011,.172*(1-q**(u>.47?2.7:3.2))**.6)},decks:[[0,1,u=>.07+.075*ee(u)**2.4]],bild:u=>u},
 kraweel:{xR:u=>-.465+.91*u,xK:u=>-.37+.7*u,zR:u=>.118+.075*Math.max(0,(u-.7)/.3)**1.7+.078*st(.365-u)+.05*st(.165-u)+.02*Math.max(0,.36-u),zK:u=>-.088+.01*ee(u)**3,b:u=>{const q=u>.5?(u-.5)/.5:(.5-u)/.5;return Math.max(.01,u>.5?.152*(1-q**2.4)**.66:.152*(1-.45*q**2.3))},
  decks:[[.355,1,u=>.062+.06*Math.max(0,(u-.7)/.3)**2],[.155,.355,()=>.148],[0,.155,()=>.226]],bild:u=>u<.165?u/.165*.105:u<.365?.105+(u-.165)/.2*.241:.346+(u-.365)/.635*.654,heck:1},
 // Fremde Bauweisen: Relinglinien stehen auch in fremde_textur.py (FORM), damit die Wasserlinie im Bogen stimmt. paar: zwei Rümpfe, so weit aus der Mitte
 sturmschwalbe:{xR:u=>-.46+.955*u,xK:u=>-.4+.66*u,zR:u=>.098+.05*st(.25-u,.07)+.012*Math.max(0,1-u/.25)+.085*Math.max(0,(u-.55)/.45)**1.8,zK:u=>-.07+.014*ee(u)**3,b:heckform(.112,.5,2,.78),decks:[[.25,1,u=>.046+.07*Math.max(0,(u-.66)/.34)**2],[0,.25,()=>.118]],bild:u=>u,heck:1},
 eisenkrone:{xR:u=>-.45+.9*u,xK:u=>-.36+.68*u,zR:u=>.168+.07*st(.3-u,.05)+.01*Math.max(0,1-u/.3)+.05*st(u-.74,.06)+.03*Math.max(0,(u-.6)/.4)**1.6,zK:u=>-.1+.012*ee(u)**3,b:heckform(.172,.34,2.9,.62),decks:[[.74,1,()=>.182],[.3,.74,()=>.1],[0,.3,()=>.2]],bild:u=>u,heck:1},
 sonnenfalke:{xR:u=>-.46+.92*u,xK:u=>-.37+.68*u,zR:u=>.135+.085*st(.3-u,.06)+.012*Math.max(0,1-u/.3)+.07*Math.max(0,(u-.6)/.4)**1.7,zK:u=>-.09+.012*ee(u)**3,b:heckform(.15,.42,2.4,.66),decks:[[.3,1,u=>.072+.07*Math.max(0,(u-.66)/.34)**2],[0,.3,()=>.17]],bild:u=>u,heck:1},
 walruecken:{xR:u=>-.46+.92*u,xK:u=>-.34+.66*u,zR:u=>.17+.06*Math.max(0,1-2*u)**2.2+.085*Math.max(0,2*u-1)**2.2,zK:u=>-.1+.012*ee(u)**3,b:u=>{const q=ee(u);return Math.max(u>.5?.075:.1,.208*(1-q**(u>.5?2.7:3.4))**.52)},decks:[[.3,1,u=>.1+.07*Math.max(0,(u-.7)/.3)**2],[0,.3,()=>.2]],bild:u=>u,heck:1},
 seegurke:{xR:u=>-.42+.84*u,xK:u=>-.3+.6*u,zR:u=>.2+.05*ee(u)**2.4,zK:u=>-.09+.02*ee(u)**3,b:u=>Math.max(.05,.215*(1-ee(u)**2.6)**.55),decks:[[0,1,()=>.1]],bild:u=>u},
 nachtrochen:{paar:.165,xR:u=>-.47+.96*u,xK:u=>-.41+.8*u,zR:u=>.082+.035*Math.max(0,1-2.6*u)**1.6+.085*Math.max(0,(u-.62)/.38)**2,zK:u=>-.052+.02*ee(u)**3,b:u=>Math.max(.006,.05*(1-ee(u)**2.6)**.7),decks:[[0,1,u=>.05+.06*Math.max(0,(u-.7)/.3)**2]],bild:u=>u}};
const FELD={rumpf:[0,0,1024,384],planke:[0,392,1024,128],deck:[0,528,480,480],segel:[488,528,480,480],weiss:[984,540,32,440]};
const mix=(a,b,t)=>a+(b-a)*t,klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),abs=Math.abs,pi=Math.PI;

/* Modelle: gemeinsame Werkzeuge, dann Rumpf und Aufbauten je Bauart */
function baue(art){const{TOP,FX}=ART[art],[RAH,HALB]=ART[art].R[0]||[],klein=art==="schnigge",F=RUMPF[art];
 const P=[],N=[],T=[],C=[],M=[],I=[];let same=7;const zuf=()=>(same=(same*16807)%2147483647)/2147483647;
 const uvIn=(f,u,v)=>{const q=FELD[f];return[(q[0]+3+u*(q[2]-6))/1024,(q[1]+3+v*(q[3]-6))/1024]};
 const kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
 const ecke=(p,n,uv,c,m=[0,0,0,0])=>(P.push(...p),N.push(...n),T.push(...uv),C.push(...c),M.push(...m),P.length/3-1);
 const flaeche=(p,uv,c,m)=>{const n=norm(kreuz(minus(p[1],p[0]),minus(p[2],p[0]))),k=p.map((q,i)=>ecke(q,n,uv[i],c,m));I.push(k[0],k[1],k[2],k[0],k[2],k[3])};
 // Gewölbte Fläche: fn(u,v) → Punkt, tex(u,v) → Bildstelle, farbe(u,v)
 const netz=(fn,n,m,tex,farbe,teil)=>{const st=P.length/3,e=.004;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=i/n,v=j/m,p=fn(u,v),a=minus(fn(Math.min(1,u+e),v),fn(Math.max(0,u-e),v)),b=minus(fn(u,Math.min(1,v+e)),fn(u,Math.max(0,v-e)));ecke(p,norm(kreuz(a,b)),tex(u,v),farbe(u,v),teil?.(u,v))}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=st+i*(m+1)+j;I.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}};
 // Balken von a nach b, Breite w quer (Richtung q), Höhe h
 const HOLZ=[1,1,1],balken=(a,b,w,h,q=[0,1,0],c=HOLZ,feld="planke")=>{const l=norm(minus(b,a)),hoch=norm(kreuz(l,q)),s=norm(kreuz(hoch,l)),len=Math.hypot(...minus(b,a)),hell=.9+zuf()*.22,f=c.map(v=>v*hell),u0=zuf()*.6,du=Math.min(.38,len*1.3),v0=zuf()<.5?.04:.54,dv=Math.min(.4,Math.max(w,h)*9);
  const E=[a,b].map(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>plus3(plus3(p,s,i*w/2),hoch,j*h/2))),t=(u,v)=>uvIn(feld,u0+u*du,v0+v*dv);
  for(let i=0;i<4;i++){const j=(i+1)%4;flaeche([E[0][i],E[1][i],E[1][j],E[0][j]],[t(0,0),t(1,0),t(1,1),t(0,1)],f)}
  for(const k of E)flaeche(k,[t(0,0),t(.12,0),t(.12,1),t(0,1)],f.map(v=>v*.8))};
 const rohr=(a,b,r0,r1,n,c,{feld="planke",teilA=[0,0,0,0],teilB=teilA,deckel=false}={})=>{const l=norm(minus(b,a)),q=norm(kreuz(l,abs(l[2])>.9?[1,0,0]:[0,0,1])),s=kreuz(l,q),st=P.length/3,u0=zuf()*.4,du=Math.min(.5,Math.hypot(...minus(b,a))*1.2);
  for(let i=0;i<=n;i++){const w=i/n*2*pi,d=[0,1,2].map(k=>q[k]*Math.cos(w)+s[k]*Math.sin(w));ecke(plus3(a,d,r0),d,uvIn(feld,u0,i/n*.4+.05),c,teilA);ecke(plus3(b,d,r1),d,uvIn(feld,u0+du,i/n*.4+.05),c,teilB)}
  for(let i=0;i<n;i++){const k=st+i*2;I.push(k,k+1,k+3,k,k+3,k+2)}
  if(deckel){const m=ecke(b,l,uvIn(feld,.5,.2),c,teilB),e=P.length/3;for(let i=0;i<=n;i++){const w=i/n*2*pi;ecke([0,1,2].map(k=>b[k]+(q[k]*Math.cos(w)+s[k]*Math.sin(w))*r1),l,uvIn(feld,.5+.05*Math.cos(w),.2+.1*Math.sin(w)),c,teilB)}for(let i=0;i<n;i++)I.push(m,e+i,e+i+1)}};
 // Teil je Eckpunkt: [Gewicht, s, t, Art]. Art 0 fest, 1 Segel, 2 Flagge, 3 Tau/Rah (dreht mit Gewicht), 4 Tau ans Schothorn
 const HANF=[.5,.4,.27],TEER=[.17,.13,.1],tau=(a,b,{ta=[0,0,0,3],tb=[0,0,0,3],r=.0021,c=HANF}={})=>rohr(a,b,r,r,3,c,{feld:"weiss",teilA:ta,teilB:tb});

 // Rumpfform: u 0 Heck bis 1 Bug
 const e=ee,xReling=F?F.xR:klein?u=>-.47+.94*u:u=>-.43+.89*u,xKiel=F?F.xK:klein?u=>-.4+.76*u:u=>-.36+.67*u;
 const zReling=F?F.zR:klein?u=>.104+.09*e(u)**2.2:u=>.1+.085*e(u)**2.3+(u>.5?.04*(2*u-1)**3:0),zKiel=F?F.zK:klein?u=>-.055+.02*e(u)**3:u=>-.085+.012*e(u)**3,zDeck=F?u=>F.decks.find(d=>u>=d[0])[2](u):klein?u=>.049+.066*e(u)**2.6:u=>.05+.075*e(u)**2.4;
 const breit=F?F.b:u=>{const q=u>.49?(u-.49)/.51:(.49-u)/.49;return klein?Math.max(.009,.138*(1-q**2.35)**.74):Math.max(.011,.166*(1-q**(u>.49?2.5:3))**.62)};
 const rumpf=(u,h,k,innen=0)=>{const w=h*pi/2,s=Math.sin(w),voll=mix(.5,1.05,e(u)**2.2),y=(breit(u)*Math.cos(w)**voll*(1-.07*s)+.006*(1-e(u)))-innen;return[mix(xReling(u),xKiel(u),s),k*Math.max(.007,y),mix(zReling(u),zKiel(u),s)]};
 const hBei=(u,z)=>Math.asin(klemm((zReling(u)-z)/(zReling(u)-zKiel(u)),0,1))/(pi/2);
 for(const k of[-1,1]){
  netz((u,h)=>rumpf(u,h,k),F?72:44,11,(u,h)=>uvIn("rumpf",F?F.bild(u):u,Math.sin(h*pi/2)),(u,h)=>{const d=1.16-.3*h;return[d,d,d]});
  // Schanzkleid innen, Reling, Scheuerleiste
  netz((u,h)=>{const p=rumpf(u,h*hBei(u,zDeck(u)-.004),k,.009);return p},F?72:36,2,(u,h)=>uvIn("planke",u,.05+h*.38),(u,h)=>{const d=.86-.34*h;return[d,d,d]});
  const nr=F?72:40,rel=(u,dy,dz)=>{const p=rumpf(u,0,k);return[p[0],k*Math.max(.003,abs(p[1])+dy),p[2]+dz]},hell=()=>[1.36,1.3,1.22];
  netz((u,q)=>rel(u,mix(-.0135,.0065,q),.006),nr,1,(u,q)=>uvIn("planke",u,.56+q*.3),hell);
  netz((u,q)=>rel(u,.0065,mix(.006,-.007,q)),nr,1,(u,q)=>uvIn("planke",u,.56+q*.3),()=>[1.15,1.06,.95]);
  netz((u,q)=>rel(u,-.0135,mix(.006,-.007,q)),nr,1,(u,q)=>uvIn("planke",u,.56+q*.3),()=>[.9,.84,.76]);
  for(let i=0;i<30;i++){const a=.03+i*.0315,b=a+.0315,p=q=>{const r=rumpf(q,.2,k);r[1]+=k*.002;return r};rohr(p(a),p(b),.0042,.0042,4,[.8,.72,.64])}
  // Spanten innen
  for(let i=0;i<15;i++){const u=.17+i*.048,a=rumpf(u,0,k,.014),b=rumpf(u,hBei(u,zDeck(u)),k,.014);balken(b,a,.013,.01,[1,0,0],[.8,.76,.7])}
 }
 // Deck
 for(const[ua,ub,zf]of F?F.decks:[[0,1,zDeck]])netz((a,q)=>{const u=mix(ua,ub,a),z=zf(u),h=hBei(u,z),b=abs(rumpf(u,h,1,.006)[1]);return[rumpf(u,h,1)[0],mix(-b,b,q),z]},ub-ua<1?22:40,6,(a,q)=>{const u=mix(ua,ub,a);const b=Math.min(.495,breit(u)*3);return uvIn("deck",u,mix(.5-b,.5+b,q))},(u,q)=>{const d=1.12-.4*abs(2*q-1)**4;return[d,d,d*.98]});
 if(F?.paar){const n=P.length/3,m=I.length;for(let i=0;i<n;i++)ecke([P[i*3],P[i*3+1]+F.paar,P[i*3+2]],N.slice(i*3,i*3+3),T.slice(i*2,i*2+2),C.slice(i*3,i*3+3),M.slice(i*4,i*4+4));for(let i=0;i<m;i++)I.push(I[i]+n);for(let i=0;i<n;i++)P[i*3+1]-=F.paar}
 const rel2=(u,k)=>{const p=rumpf(u,0,k);return[p[0],p[1]-k*.004,p[2]+.004]},VORN=[.98,.9,.82],MAST=[1.2,1.06,.9],mit=[1,0,0,3],R=(y,z=RAH)=>[.021,y,z];
 const wanten=(h,n,mx=0,u0=.32,du=.045)=>{for(const k of[-1,1])for(let i=0;i<n;i++){const u=u0+i*du,p=rumpf(u,0,k);p[1]+=k*.003;const o=[mx,k*.008,h],m=[0,1,2].map(j=>mix(p[j],o[j],.09));tau(m,o,{c:TEER,r:.0023});tau([p[0],p[1],p[2]-.03],m,{c:HANF,r:.003});rohr([0,1,2].map(j=>mix(p[j],o[j],.075)),[0,1,2].map(j=>mix(p[j],o[j],.1)),.0062,.0062,6,[.3,.24,.19],{feld:"weiss",deckel:true})}};
 const kx0=-.462,kx1=-.212,kb=.112,kz=.214;
 if(F){
 const uBei=x=>klemm((x-xReling(0))/(xReling(1)-xReling(0)),.012,.988),DUNKEL=[.13,.11,.1],holz=()=>{const d=1+zuf()*.2;return[d,d*.91,d*.81]};
 const brett=(p,c=[1,.93,.84],u0=zuf()*.4,v0=.06)=>flaeche(p,[uvIn("deck",u0,v0),uvIn("deck",u0+.5,v0),uvIn("deck",u0+.5,v0+.4),uvIn("deck",u0,v0+.4)],c);
 const tuer=(x,y,z,b,h)=>{balken([x,y,z],[x,y,z+h],b,.006,[0,1,0],DUNKEL,"weiss");for(const k of[-1,1])balken([x+.003,y+k*b/2,z],[x+.003,y+k*b/2,z+h+.004],.006,.008,[0,1,0],VORN);balken([x+.003,y-b/2,z+h+.003],[x+.003,y+b/2,z+h+.003],.006,.008,[1,0,0],VORN)};
 const fass=(x,y,z)=>{const c=[1.2,.98,.74];rohr([x,y,z],[x,y,z+.017],.0125,.0155,9,c);rohr([x,y,z+.017],[x,y,z+.035],.0155,.0125,9,c,{deckel:true});for(const h of[.006,.027])rohr([x,y,z+h],[x,y,z+h+.004],.0152,.0156,9,[.2,.19,.19],{feld:"weiss"})};
 const luke=(x,z,l,b)=>{for(const k of[-1,1]){balken([x-l,k*b,z],[x+l,k*b,z],.011,.024,[0,1,0],[1.15,1.05,.92]);balken([x+k*l,-b,z],[x+k*l,b,z],.011,.024,[1,0,0],[1.15,1.05,.92])}balken([x-l,0,z+.002],[x+l,0,z+.002],b*1.8,.01,[0,1,0],[.5,.46,.42]);for(let i=0;i<6;i++)balken([x-l,mix(-b,b,(i+.5)/6),z+.008],[x+l,mix(-b,b,(i+.5)/6),z+.008],b*.2,.006,[0,1,0],[1,.94,.86])};
 const mast=(x,z0,top,r0,r1,ringe)=>{rohr([x,0,z0],[x,0,top],r0,r1,10,MAST,{deckel:true});for(const z of ringe)rohr([x,0,z],[x,0,z+.012],mix(r0,r1,(z-z0)/(top-z0))+.0022,mix(r0,r1,(z-z0)/(top-z0))+.0022,9,HANF,{feld:"weiss"})};
 // Rah i mit Bändseln, Toppnanten (von Höhe zt am Mast) und Brassen (zu ziel, je Seite gespiegelt)
 const rahe=(i,zt,ziel,n=11)=>{const[z,h,,x]=ART[art].R[i],m=[i+1,0,0,3],Q=y=>[x+.021,y,z];for(const k of[-1,1]){rohr(Q(0),Q(k*(h+.02)),.0062+h*.012,.0045+h*.004,8,MAST,{teilA:m,deckel:true});tau([x,0,zt],Q(k*h*.9),{tb:m,r:.0018});tau([ziel[0],k*ziel[1],ziel[2]],Q(k*h),{tb:m,r:.0018})}
  for(let j=0;j<n;j++){const y=-h+.012+j*(h*2-.024)/(n-1);rohr(Q(y-.0025),Q(y+.0025),.0085+h*.01,.0085+h*.01,6,HANF,{feld:"weiss",teilA:m})}};
 const schot=(i,k,p)=>tau(p,[0,0,0],{tb:[i+1,k,1,4],r:.0019}),topschot=(i,k)=>{const[z,h,,x]=ART[art].R[i-1];tau([x+.021,k*h,z],[0,0,0],{ta:[i,0,0,3],tb:[i+1,k,1,4],r:.0018})};
 // Bauteile für die übrigen Schiffe
 const GRIFF=[1.3,1.12,.92],WAAGE=[.95,.87,.77],dz=x=>zDeck(uBei(x));
 const leiter=(x0,z0,x1,z1,y,n)=>{for(const k of[-1,1])balken([x0,y+k*.017,z0],[x1,y+k*.017,z1],.006,.01,[0,1,0],GRIFF);for(let i=1;i<n;i++){const t=i/n;balken([mix(x0,x1,t),y-.017,mix(z0,z1,t)],[mix(x0,x1,t),y+.017,mix(z0,z1,t)],.009,.005,[1,0,0],GRIFF)}};
 const absatz=(u,z0,z1,yt,yl,vor=0)=>{const d=vor?-1:1,x=rumpf(u,hBei(u+d*.002,z0),1)[0],b=breit(u)-.012;brett([[x+d*.002,-b,z0],[x+d*.002,b,z0],[x+d*.002,b,z1],[x+d*.002,-b,z1]],[.95,.84,.73]);balken([x+d*.006,-b,z1+.002],[x+d*.006,b,z1+.002],.014,.014,[1,0,0],VORN);if(yt!=null)tuer(x+d*.006,yt,z0+.004,.034,Math.min(.066,z1-z0-.012));if(yl!=null)leiter(x+d*.05,z0,x+d*.004,z1+.01,yl,5)};
 const gelaender=(a,b,n,h=.042)=>{for(let i=0;i<=n;i++){const t=i/n,q=[0,1,2].map(j=>mix(a[j],b[j],t));balken(q,[q[0],q[1],q[2]+h],.0065,.0065,[1,0,0],holz())}for(const j of[h*.52,h+.002])balken([a[0],a[1],a[2]+j],[b[0],b[1],b[2]+j],.0085,.0075,[0,0,1],[1.15,1.03,.9])};
 const reling=(u0,u1,n,h)=>{for(const k of[-1,1])for(let i=0;i<n;i+=3)gelaender(rel2(mix(u0,u1,i/n),k),rel2(mix(u0,u1,Math.min(1,(i+3)/n)),k),3,h)};
 const spiegel=()=>{netz((q,h)=>{const p=rumpf(0,h,1);return[p[0]-.001,mix(-p[1],p[1],q),p[2]]},8,10,(q,h)=>uvIn("deck",.1+h*.55,.08+q*.3),(q,h)=>{const d=1.02-.35*h;return[d,d*.9,d*.8]});for(const h of[.02,.3,.52]){const p=rumpf(0,h,1);balken([p[0]-.006,-p[1]-.004,p[2]],[p[0]-.006,p[1]+.004,p[2]],.012,.012,[1,0,0],[.8,.72,.64])}
  for(const y of[-.036,.036])tuer(rumpf(0,.13,1)[0]-.006,y,rumpf(0,.13,1)[2]-.02,.026,.028)};
 const steven=(vorn=.02,hinten=0)=>{balken([xKiel(1)-.006,0,zKiel(1)-.006],[xReling(1)+.008,0,zReling(1)+vorn],.026,.034,[0,1,0],VORN);if(hinten)balken([xKiel(0)+.004,0,zKiel(0)-.006],[xReling(0)-.008,0,zReling(0)+hinten],.024,.028,[0,1,0],VORN);
  const f=.8,a=[xKiel(0)-.028,0,zKiel(0)-.008],b=[mix(xKiel(0),xReling(0),f)-.026,0,mix(zKiel(0),zReling(0),f)];balken(a,b,.014,.05,[0,1,0],[.82,.76,.7]);for(const q of[.3,.72])balken([mix(a[0],b[0],q)-.02,0,mix(a[2],b[2],q)],[mix(a[0],b[0],q)+.036,0,mix(a[2],b[2],q)+.01],.03,.01,[0,1,0],[.45,.44,.44])};
 const spriet=(a,b,r0,r1)=>{rohr(a,b,r0,r1,9,MAST,{deckel:true});for(const q of[.5,.72,.94]){const p=t=>[0,1,2].map(j=>mix(a[j],b[j],t)),R=mix(r0,r1,q)+.002;rohr(p(q),p(q+.02),R,R,8,HANF,{feld:"weiss"})}};
 // Kastell: Zinnen oder Palisaden, Seiten bis zur Reling verplankt oder offen auf Pfosten
 const kast=(x0,x1,b0,b1,z,lo,hi,nl,{offen=0,zaun=0,luecke=x0<0?1:-1}={})=>{
  for(const k of[-1,1]){if(!offen)netz((w,q)=>{const x=mix(x0+.012,x1-.012,w),a=rumpf(uBei(x),0,k);return[mix(a[0],x,q),mix(a[1],k*(mix(b0,b1,w)-.012),q),mix(a[2]-.004,z-.012,q)]},14,3,(w,q)=>uvIn("deck",.05+w*.55,.1+q*.24),()=>[.98,.88,.78]);
   balken([x0-.01,k*b0,z-.01],[x1+.01,k*b1,z-.01],.018,.02,[0,1,0],WAAGE);
   for(let i=0;i<4;i++){const w=.08+i*.28,x=mix(x0,x1,w),a=rumpf(uBei(x),0,k);balken([x,a[1]-k*(offen?.014:-.004),a[2]-.02],[x,k*(mix(b0,b1,w)-(offen?.012:-.002)),z-.016],offen?.017:.012,offen?.017:.012,[1,0,0],[.85,.77,.68]);if(offen&&i<3)balken([x,a[1]-k*.014,a[2]+.012],[mix(x0,x1,w+.12),k*(mix(b0,b1,w)-.012),z-.02],.01,.01,[0,1,0],[.8,.72,.63])}}
  for(const[x,b]of[[x0,b0],[mix(x0,x1,.5),mix(b0,b1,.5)],[x1,b1]])balken([x,-b-.01,z-.012],[x,b+.01,z-.012],.018,.02,[1,0,0],WAAGE);
  for(const[d,c]of[[.003,[1.12,1.08,1]],[-.014,[.4,.36,.32]]])flaeche([[x0,-b0,z+d],[x1,-b1,z+d],[x1,b1,z+d],[x0,b0,z+d]],[uvIn("deck",.05,.1),uvIn("deck",.6,.1),uvIn("deck",.6,.62),uvIn("deck",.05,.62)],c);
  const wand=(a,b,n,q,aus)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),h=(zaun?mix(lo,hi,zuf()):i%4<2?hi:lo)+zuf()*.003,br=Math.hypot(b[0]-a[0],b[1]-a[1])/n*.95,o=[x+aus[0]*h,y+aus[1]*h,z+h];balken([x,y,z-.014],o,br,.009,q,holz());if(zaun)balken(o,[o[0],o[1],o[2]+.011],br*.45,.007,q,holz())}};
  const nb=b=>Math.max(4,Math.round(b*2/(x1-x0)*nl));
  for(const k of[-1,1]){wand([x0,k*b0],[x1,k*b1],nl,[1,0,0],[0,k*.07]);balken([x0,k*(b0+.002),z+lo*.75],[x1,k*(b1+.002),z+lo*.75],.009,.01,[0,1,0],[1.2,1.08,.94])}
  for(const[x,b,s]of[[x0,b0,-1],[x1,b1,1]])if(s===luecke)for(const k of[-1,1])wand([x,k*b*.35],[x,k*b],Math.ceil(nb(b)*.33),[0,1,0],[s*.04,0]);else{wand([x,-b],[x,b],nb(b),[0,1,0],[s*.07,0]);balken([x,-b,z+lo*.75],[x,b,z+lo*.75],.009,.01,[1,0,0],[1.2,1.08,.94])}};
 const mars=(x,z,r,h=.034,zinnen=0)=>{rohr([x,0,z],[x,0,z+.016],r*.7,r,12,WAAGE,{deckel:true});const n=zinnen?16:14;for(let i=0;i<n;i++){const w=i/n*2*pi,c=Math.cos(w),q=Math.sin(w),hh=zinnen&&i%2?h*.62:h;balken([x+c*r*.97,q*r*.97,z+.01],[x+c*r*1.14,q*r*1.14,z+.016+hh],r*2.3*pi/n*.92,.006,[-q,c,0],holz())}
  if(!zinnen)for(let i=0;i<14;i++){const a=i/14*2*pi,b=(i+1)/14*2*pi,R=r*1.14;rohr([x+Math.cos(a)*R,Math.sin(a)*R,z+.016+h],[x+Math.cos(b)*R,Math.sin(b)*R,z+.016+h],.004,.004,4,GRIFF)}};
 const pforten=(us,h,deckel=1)=>{for(const k of[-1,1])for(const u of us){const p=rumpf(u,h,k),y=p[1];balken([p[0]-.016,y,p[2]],[p[0]+.016,y,p[2]],.008,.03,[0,1,0],DUNKEL,"weiss");if(deckel)balken([p[0]-.022,y+k*.012,p[2]+.022],[p[0]+.022,y+k*.012,p[2]+.022],.026,.007,[0,1,0],[1.05,.93,.8]);for(const d of[-1,1])balken([p[0]+d*.019,y+k*.002,p[2]-.017],[p[0]+d*.019,y+k*.002,p[2]+.017],.007,.01,[1,0,0],[.7,.62,.54]);rohr([p[0],y-k*.01,p[2]-.004],[p[0],y+k*.028,p[2]-.003],.0085,.0075,8,[.24,.25,.27],{feld:"weiss",deckel:true})}};
 // Rundschild mit Buckel, k Seite, FARB wechselnde Farben
 const FARB=[[1.25,.95,.5],[.42,.46,.52],[.95,.8,.6],[.85,.32,.24]],schild=(p,k,r,i,lage=.35)=>{const n=norm([0,k,lage]),q=d=>plus3(p,n,d),c=FARB[i%FARB.length];rohr(q(.002),q(.009),r,r*.96,14,[.5,.46,.42],{deckel:false});rohr(q(.004),q(.0095),r*.93,r*.93,14,c,{deckel:true});rohr(q(.009),q(.017),r*.24,r*.14,8,[.42,.43,.45],{feld:"weiss",deckel:true})};
 const webe=(ua,ub,x,z,n=8)=>{for(const k of[-1,1])for(let i=1;i<n;i++){const t=.12+i*.78/n,A=rumpf(ua,0,k),B=rumpf(ub,0,k),o=[x,k*.008,z],q=p=>[0,1,2].map(j=>mix(p[j],o[j],t));tau(q(A),q(B),{c:TEER,r:.0013})}};
 // Dreieckiges Segel i: an einer schrägen Rah (mast: Höhe des Falls) oder frei am Stag
 const GL=ART[art].GL,segUv=(glatt,u,v)=>GL?uvIn("segel",u,glatt?.845+.155*v:v*.815):uvIn("segel",u,v);
 // Latte am Segel i in der Höhe t (0 Rah, 1 Fuß) von s0 bis s1, macht den Bauch mit
 const latte=(i,t,r,c,s0=0,s1=1,n=8)=>{const L=ART[art].L[i],e=(s,t)=>{const o=j=>mix(mix(L[j],L[2+j],s),mix(L[8+j]??L[j],L[4+j],s),t);return[o(0),0,o(1)]},l=norm(minus(e(s1,t),e(s0,t))),h=norm(kreuz(l,[0,1,0])),b=P.length/3;for(let k=0;k<=n;k++)for(let j=0;j<=5;j++){const w=j/5*2*pi,d=[0,1,2].map(q=>(q===1?Math.cos(w):0)+h[q]*Math.sin(w));ecke(d.map(v=>v*r),d,uvIn("weiss",.5,.5),c,[i+1,mix(s0,s1,k/n),t,7])}for(let k=0;k<n;k++)for(let j=0;j<5;j++){const a=b+k*6+j;I.push(a,a+1,a+7,a,a+7,a+6)}};
 const latein=(i,mastz,clew,hals)=>{const L=ART[art].L[i],lt=[i+1,0,0,6],a=[L[0],0,L[1]],b=[L[2],0,L[3]],lg=Math.hypot(b[0]-a[0],b[2]-a[2]),ly=t=>[mix(a[0],b[0],t),mastz?.012:0,mix(a[2],b[2],t)];
  if(mastz){const R=.004+lg*.0085;rohr(ly(-.05),ly(.5),R*.65,R,8,MAST,{teilA:lt,deckel:true});rohr(ly(.5),ly(1.06),R,R*.5,8,MAST,{teilA:lt,deckel:true});const n=Math.round(8+lg*11);for(let j=0;j<n;j++)rohr(ly(j/n+.01),ly(j/n+.01+.004/lg),R*1.18,R*1.18,6,HANF,{feld:"weiss",teilA:lt});tau([L[6],0,mastz],ly(L[7]<0?(L[6]-a[0])/(b[0]-a[0]):.62),{tb:lt})}else tau(ly(-.04),ly(1.1),{c:TEER,r:.0022});
  netz((u,v)=>[mix(a[0],b[0],u),0,mix(a[2],b[2],u)-v*.3],20,14,(u,v)=>segUv(GL?.L?.includes(i),u,v),()=>[1,1,1],(u,v)=>[i+1,u,v,5]);
  for(const p of clew)tau(p,[0,0,0],{tb:[i+1,1,1,7]});if(hals)tau(hals,ly(0),{tb:lt})};
 const kiste=(x,y,l,b,h,c=[1.2,1.08,.9])=>{const z=dz(x)+h/2;balken([x-l/2,y,z],[x+l/2,y,z],b,h,[0,1,0],c)},ballen=(x,y,l=.05)=>{const z=dz(x)+.017;balken([x-l/2,y,z],[x+l/2,y,z],.036,.034,[0,1,0],[.44,.36,.26],"weiss");for(const d of[-.25,.25])balken([x+d*l-.002,y,z],[x+d*l+.002,y,z],.038,.036,[0,1,0],[.4,.32,.21],"weiss")};
 const fassA=(x,y)=>fass(x,y,dz(x)),spill=x=>{const z=dz(x);for(const k of[-1,1])balken([x,k*.045,z],[x,k*.045,z+.055],.014,.013,[1,0,0],VORN);rohr([x,-.06,z+.038],[x,.06,z+.038],.0105,.0105,8,[1.1,1,.88],{deckel:true})};
 // Bauteile der fremden Schiffe: Gold, Kugeln, Häuser, Dächer
 const GOLD=[.58,.375,.075],GDUN=[.38,.22,.04],kugel=(m,r,c,n=12,q=8)=>netz((u,v)=>{const a=u*2*pi,b=.05+v*(pi-.1);return[m[0]+r[0]*Math.cos(a)*Math.sin(b),m[1]+r[1]*Math.sin(a)*Math.sin(b),m[2]+r[2]*Math.cos(b)]},n,q,()=>uvIn("weiss",.5,.5),()=>c);
 // Leiste an beiden Seiten von u0 bis u1, t unter der Reling
 const gold=(u0,u1,t,d=.01,c=GOLD)=>{for(const k of[-1,1])netz((u,q)=>{const s=mix(u0,u1,u),p=rumpf(s,hBei(s,zReling(s)-t-q*d),k);return[p[0],p[1]+k*.005,p[2]]},60,1,()=>uvIn("weiss",.5,.5),()=>c)};
 const gelbrett=(u0,u1)=>{for(const k of[-1,1])for(let i=0;i<=8;i++){const p=rel2(mix(u0,u1,i/8),k);balken(p,[p[0],p[1],p[2]+.03],.006,.006,[1,0,0],GOLD,"weiss")}for(const k of[-1,1])balken(plus3(rel2(u0,k),[0,0,.03]),plus3(rel2(u1,k),[0,0,.03]),.008,.007,[0,1,0],GOLD,"weiss")};
 const kiste2=(x,y,l,b,h)=>balken([x-l/2,y,.128+h/2],[x+l/2,y,.128+h/2],b,h,[0,1,0],[1.1,.95,.74]);
 const kanone=(x,k)=>{const z=dz(x)+.02,b=breit(uBei(x));rohr([x,k*(b-.055),z],[x,k*(b+.012),z+.004],.0095,.007,9,[.16,.17,.18],{feld:"weiss",deckel:true});balken([x-.014,k*(b-.04),z-.012],[x+.014,k*(b-.04),z-.012],.034,.014,[0,1,0],[.8,.6,.45])};
 // Stückpforten t unter der Reling: goldener Rahmen, offener Deckel, Rohr
 const goldpf=(us,z)=>{for(const k of[-1,1])for(const u of us){const p=rumpf(u,hBei(u,z),k),y=p[1]+k*.002;balken([p[0]-.014,y,z],[p[0]+.014,y,z],.01,.028,[0,1,0],DUNKEL,"weiss");for(const d of[-1,1])balken([p[0]+d*.016,y+k*.002,z-.018],[p[0]+d*.016,y+k*.002,z+.018],.006,.012,[1,0,0],GOLD,"weiss");balken([p[0]-.019,y+k*.002,z-.017],[p[0]+.019,y+k*.002,z-.017],.012,.006,[0,1,0],GOLD,"weiss");balken([p[0]-.019,y+k*.012,z+.019],[p[0]+.019,y+k*.012,z+.019],.026,.006,[0,1,0],GOLD,"weiss");rohr([p[0],y-k*.01,z],[p[0],y+k*.026,z+.001],.008,.007,8,[.13,.13,.14],{feld:"weiss",deckel:true})}};
 const haus=(x0,x1,b,z0,z1,c,feld="weiss")=>{const t=[uvIn(feld,.1,.1),uvIn(feld,.6,.1),uvIn(feld,.6,.5),uvIn(feld,.1,.5)];for(const k of[-1,1])flaeche([[x0,k*b,z0],[x1,k*b,z0],[x1,k*b,z1],[x0,k*b,z1]],t,c);for(const x of[x0,x1])flaeche([[x,-b,z0],[x,b,z0],[x,b,z1],[x,-b,z1]],t,c)};
 // Galerie: dunkle Wand mit goldenen Säulen und Brüstung ringsum, oben ein Deck. zu: auch vorn Säulen
 const galerie=(x0,x1,b,z,h,n,zu=0)=>{haus(x0+.014,x1-.004,b-.014,z,z+h,[.16,.1,.07]);flaeche([[x0,-b,z+h],[x1,-b,z+h],[x1,b,z+h],[x0,b,z+h]],[uvIn("deck",.05,.1),uvIn("deck",.6,.1),uvIn("deck",.6,.62),uvIn("deck",.05,.62)],[1.12,1.02,.86]);
  for(const q of[z,z+h]){for(const k of[-1,1])balken([x0-.004,k*b,q],[x1+.004,k*b,q],.013,.012,[0,1,0],GOLD,"weiss");for(const x of zu?[x0,x1]:[x0])balken([x,-b,q],[x,b,q],.013,.012,[1,0,0],GOLD,"weiss")}
  const s=(x,y,q)=>{balken([x,y,z],[x,y,z+h],.009,.009,q,GOLD,"weiss");balken([x,y,z+h*.8],[x,y,z+h*.96],.019,.007,q,GDUN,"weiss")};for(const k of[-1,1])for(let i=0;i<=n;i++)s(mix(x0,x1,i/n),k*b,[1,0,0]);const m=Math.max(4,Math.round(n*b*2/(x1-x0)));for(const x of zu?[x0,x1]:[x0])for(let i=1;i<m;i++)s(x,mix(-b,b,i/m),[0,1,0]);
  for(const k of[-1,1])balken([x0,k*(b+.002),z+h*.36],[x1,k*(b+.002),z+h*.36],.008,.007,[0,1,0],GOLD,"weiss");balken([x0-.002,-b,z+h*.36],[x0-.002,b,z+h*.36],.008,.007,[1,0,0],GOLD,"weiss");for(const k of[-1,1])balken([x0,k*b,z+h+.024],[x1,k*b,z+h+.024],.007,.006,[0,1,0],GOLD,"weiss");balken([x0,-b,z+h+.024],[x0,b,z+h+.024],.007,.006,[1,0,0],GOLD,"weiss");for(const k of[-1,1])for(let i=0;i<=n*2;i++){const x=mix(x0,x1,i/n/2);balken([x,k*b,z+h],[x,k*b,z+h+.024],.005,.005,[1,0,0],GOLD,"weiss")}};
 // Dach über a, b (halbe Maße), steigt um h, steht um aus über und läuft oben auf first [x, y] zusammen, Ecken um lift hochgezogen, Rippen im Wechsel hell und dunkel
 const dach=(x,z,a,b,h,aus,first,c,lift=0,rippen=40)=>{for(const[d,f]of[[0,1],[-.006,.45]])netz((u,v)=>{const s=Math.min(3.9999,u*4),i=Math.floor(s),t=(s-i)*2-1,e=[[t,-1],[1,t],[-t,1],[-1,-t]][i];return[x+e[0]*a*mix(1+aus,first[0],v),e[1]*b*mix(1+aus,first[1],v),z+d+h*v**(lift?1.35:1)+lift*Math.abs(t)**4*(1-v)**2]},rippen,6,()=>uvIn("weiss",.5,.5),(u,v)=>{const k=(Math.round(u*rippen)%2?1.2:.72)*f*(v<.02?1.15:1);return c.map(q=>q*k)});};
 const bau={
 ewer(){steven(.075,.05);absatz(.31,.045,.09);spill(-.17);
  // Seitenschwerter, Kisten und Fässer mittschiffs
  for(const k of[-1,1]){const p=rumpf(.36,.12,k),y=p[1]+k*.014;netz((q,w)=>{const a=w*2*pi,c=Math.cos(a),s=Math.sin(a);return[p[0]+.004+q*.092*c*(1+.12*s),y+k*(.008-.004*q),.055+q*.07*s]},2,26,(q,w)=>uvIn("planke",.25+q*.12*Math.cos(w*2*pi),.25+q*.2*Math.sin(w*2*pi)),()=>[1.18,1.02,.84]);rohr([p[0]-.05,y-k*.012,.1],[p[0]-.05,y+k*.013,.1],.008,.008,8,[.3,.3,.31],{feld:"weiss",deckel:true});for(const d of[-.055,.045])balken([p[0]+d,y+k*.011,.002],[p[0]+d,y+k*.011,.108],.007,.004,[1,0,0],[.3,.29,.28],"weiss")}
  for(const[x,y]of[[.16,.04],[.19,.075],[.125,.07],[.225,.035]])fassA(x,y);kiste(.09,-.05,.055,.05,.045);kiste(.15,-.055,.05,.045,.036,[1.3,1.08,.8]);kiste(-.09,.075,.06,.05,.048);kiste(-.1,-.07,.07,.055,.05,[1,.9,.78]);ballen(-.29,.05,.06);ballen(-.28,-.06);kiste(-.36,0,.04,.05,.03);
  reling(.02,.26,9,.034);mast(0,.04,.87,.0185,.0135,[.07,.095,.66,.74,.84]);rohr([0,0,.87],[0,0,.945],.0055,.004,6,MAST,{deckel:true});rahe(0,.83,[-.42,.06,.2]);
  wanten(.82,3,0,.4,.05);tau([.46,0,.23],[0,0,.83],{c:TEER,r:.0025});for(const k of[-1,1]){tau(rumpf(.1,0,k),[0,0,.83],{c:HANF});schot(0,k,rumpf(.24,0,k));schot(0,k,rumpf(.78,0,k))}},
 kaperjolle(){steven(.07,.06);
  // Ruderbänke, Riemen, Schilde an der Reling
  for(let i=0;i<8;i++){const u=.28+i*.075,x=xReling(u),z=zReling(u)-.03,b=breit(u)-.008;balken([x,-b,z],[x,b,z],.03,.01,[1,0,0],[1.2,1.05,.88])}
  for(const k of[-1,1]){for(let i=0;i<8;i++){const p=rumpf(.24+i*.075,0,k);schild([p[0],p[1]+k*.004,p[2]-.004],k,.031,i+(k>0?1:0),.12)}
   for(let i=0;i<5;i++){const u=.32+i*.105,p=rumpf(u,0,k),a=[p[0]+.05,k*.03,p[2]+.04],e=[p[0]-.075,p[1]+k*.235,.012],t=q=>[0,1,2].map(j=>mix(a[j],e[j],q));rohr(a,t(.8),.0045,.0045,6,GRIFF);balken(t(.77),e,.008,.03,[0,0,1],[1.25,1.08,.88])}}
  // Plattform am Heck
  kiste(-.02,0,.05,.05,.02);const z=.215,x0=-.455,x1=-.27,b0=.07,b1=.098;for(const k of[-1,1])for(const[x,b]of[[x0+.03,b0],[x1-.01,b1]])balken([x,k*b*.8,dz(x)],[x,k*(b-.008),z],.014,.014,[1,0,0],[.85,.78,.7]);
  for(const k of[-1,1])balken([x0-.006,k*b0,z],[x1+.006,k*b1,z],.014,.026,[0,1,0],WAAGE);for(const[x,b]of[[x0,b0],[x1,b1]])balken([x,-b-.006,z],[x,b+.006,z],.014,.026,[1,0,0],WAAGE);flaeche([[x0,-b0,z+.012],[x1,-b1,z+.012],[x1,b1,z+.012],[x0,b0,z+.012]],[uvIn("deck",.05,.1),uvIn("deck",.5,.1),uvIn("deck",.5,.5),uvIn("deck",.05,.5)],[1.12,1.08,1]);
  for(const k of[-1,1])gelaender([x0,k*b0,z+.012],[x1,k*b1,z+.012],4,.04);gelaender([x0,-b0,z+.012],[x0,b0,z+.012],3,.04);gelaender([x1,-b1,z+.012],[x1,-.03,z+.012],2,.04);fassA(-.21,.04);ballen(.32,.02,.045);
  mast(.02,.03,.8,.014,.0085,[.06,.62,.7,.76]);rohr([.02,0,.8],[.02,0,.875],.0045,.0035,6,MAST,{deckel:true});rahe(0,.77,[-.29,.09,.25],9);spriet([.36,.016,.13],[.6,.008,.185],.0095,.006);
  wanten(.75,3,.02,.38,.04);tau([.59,.008,.185],[.02,0,.77],{c:TEER,r:.0022});tau([.6,.008,.183],[.4,0,.03],{r:.0018});for(const k of[-1,1]){schot(0,k,rumpf(.28,0,k));schot(0,k,rumpf(.76,0,k));tau(rumpf(.15,0,k),[.02,0,.77],{c:HANF})}},
 hulk(){spiegel();steven(.035);absatz(.33,.062,.15,-.055,.06);spill(.32);reling(.245,.325,3,.03);{const x=xReling(.32);gelaender([x,-.13,.152],[x,.02,.152],6,.036)}
  // Deckshaus mit Dach, Beiboot, Ersatzspiere, viel Ladung
  {const x0=-.45,x1=-.375,z=.15,b=.062;for(const k of[-1,1])brett([[x0,k*b,z],[x1,k*(b+.01),z],[x1,k*(b+.01),z+.075],[x0,k*b,z+.075]],[.95,.86,.76]);brett([[x1,-b-.01,z],[x1,b+.01,z],[x1,b+.01,z+.075],[x1,-b-.01,z+.075]],[1,.9,.8]);tuer(x1+.002,.02,z,.03,.052);brett([[x0-.012,-b-.02,z+.074],[x1+.016,-b-.026,z+.074],[x1+.016,b+.026,z+.074],[x0-.012,b+.02,z+.074]],[1.1,1.02,.92]);balken([x1+.014,-b-.026,z+.074],[x1+.014,b+.026,z+.074],.012,.01,[1,0,0],VORN)}
  {const X=.2,Y=-.06,Z=.082,l=.075;for(const k of[-1,1])netz((u,h)=>{const e=abs(2*u-1),b=.026*(1-e**2.6)**.7;return[X+(u-.5)*2*l*(1-.12*h),Y+k*b*Math.cos(h*pi/2),Z+.012*e*e+.016-.026*Math.sin(h*pi/2)]},14,4,(u,h)=>uvIn("planke",.1+u*.4,.1+h*.3),(u,h)=>[1.35-.3*h,1.15-.3*h,.9-.25*h]);for(const d of[-.03,.005,.035])balken([X+d,Y-.022,Z+.012],[X+d,Y+.022,Z+.012],.01,.005,[1,0,0],GRIFF)}
  rohr([-.1,.05,.155],[.3,.055,.15],.0085,.006,8,MAST,{deckel:true});balken([.27,.054,.075],[.27,.054,.146],.012,.012,[1,0,0],VORN);
  luke(-.055,.066,.045,.04);luke(.13,.066,.045,.036);for(const[x,y]of[[-.1,-.1],[-.07,-.112],[-.13,-.095],[0,-.09],[.03,-.105],[.06,.1],[.09,.108]])fassA(x,y);ballen(.21,.045);ballen(.235,.085,.045);ballen(.17,.1,.045);kiste(.07,-.07,.04,.036,.032);ballen(-.24,-.05);kiste(-.23,.06,.045,.04,.034);
  mast(.04,.05,.8,.018,.011,[.09,.115,.58,.73]);rohr([.04,0,.8],[.04,0,1.015],.0062,.004,6,MAST,{deckel:true});rohr([.04,0,.79],[.04,0,.802],.016,.02,9,VORN,{deckel:true});mast(-.32,.14,.7,.0105,.0055,[.19,.5,.6,.66]);rahe(0,.78,[-.31,.13,.21]);rahe(1,.67,[-.465,.09,.24],8);
  spriet([.33,.018,.15],[.64,.008,.275],.0125,.0075);wanten(.76,5,.04,.42,.035);webe(.42,.56,.04,.76);wanten(.6,3,-.32,.085,.035);
  tau([.63,.008,.272],[.04,0,.78],{c:TEER,r:.0024});tau([.63,.008,.272],[.04,0,.95],{r:.0018});tau([.0,0,.1],[-.32,0,.66],{c:TEER,r:.002});tau([.63,.008,.27],[.42,0,.06],{r:.0018});for(const k of[-1,1]){tau([-.45,k*.09,.24],[.04,0,.95],{r:.0016});schot(0,k,rumpf(.29,0,k));schot(0,k,rumpf(.72,0,k));schot(1,k,rumpf(.02,0,k));schot(1,k,rumpf(.3,0,k))}},
 orlog(){spiegel();steven(.04);absatz(.34,.064,.155,-.05,.065);{const x=xReling(.335);gelaender([x,-.13,.157],[x,.02,.157],6,.036)}
  kast(-.5,-.27,.115,.125,.305,.045,.07,18,{offen:1});kast(.265,.5,.125,.07,.262,.036,.058,15);brett([[.272,-.14,.08],[.272,.14,.08],[.272,.118,.25],[.272,-.118,.25]]);tuer(.269,.04,.085,.04,.08);
  for(const y of[-.045,.045])brett([[-.46,y,.155],[-.3,y,.155],[-.3,y,.292],[-.46,y,.292]]);brett([[-.3,-.045,.155],[-.3,.045,.155],[-.3,.045,.292],[-.3,-.045,.292]]);tuer(-.296,0,.158,.036,.075);leiter(-.2,.157,-.262,.33,.075,8);
  for(const k of[-1,1])for(let i=0;i<5;i++){const p=rumpf(.05+i*.052,.03,k);schild(p,k,.026,i,.05)}pforten([.47,.555],.2,0);
  luke(-.055,.068,.045,.045);luke(.1,.068,.055,.045);fassA(-.115,.1);fassA(-.085,.108);kiste(-.115,-.1,.045,.036,.034);
  mast(.03,.05,.8,.019,.0125,[.09,.115,.6,.74]);rohr([.03,0,.8],[.03,0,1.075],.0075,.0045,7,MAST,{deckel:true});mars(.03,.815,.034,.046,1);rahe(0,.79,[-.3,.125,.34]);
  spriet([.36,.02,.215],[.62,.012,.36],.0125,.0085);wanten(.8,6,.03,.385,.032);webe(.385,.545,.03,.8,9);
  tau([.61,.012,.356],[.03,0,.8],{c:TEER,r:.0025});tau([.61,.012,.356],[.03,0,1],{r:.0019});for(const k of[-1,1]){tau([-.48,k*.11,.34],[.03,0,1],{r:.0017});tau([-.3,k*.12,.34],[.03,0,.8],{c:TEER,r:.002});schot(0,k,rumpf(.3,0,k));schot(0,k,[.4,k*.09,.28])}
  // Anker und Taurollen vorn
  for(const k of[-1,1]){const p=rumpf(.73,.12,k);balken([p[0],p[1]+k*.014,p[2]-.055],[p[0]-.02,p[1]+k*.016,p[2]+.045],.008,.008,[0,1,0],[.3,.3,.32],"weiss");balken([p[0]-.035,p[1]+k*.014,p[2]-.035],[p[0],p[1]+k*.014,p[2]-.056],.008,.008,[0,1,0],[.3,.3,.32],"weiss");balken([p[0]+.03,p[1]+k*.014,p[2]-.03],[p[0],p[1]+k*.014,p[2]-.056],.008,.008,[0,1,0],[.3,.3,.32],"weiss")}},
 windlaeufer(){spiegel();steven(.05);absatz(.3,.052,.128,-.045,.05);reling(0,.27,9,.036);gelaender(rel2(0,-1),rel2(0,1),6,.036);{const x=xReling(.295);gelaender([x,-.108,.13],[x,.02,.13],6,.036)}pforten([.4,.52,.64],.2,0);
  luke(.09,.054,.05,.036);luke(-.09,.054,.03,.03);fassA(-.055,.07);fassA(-.03,.08);kiste(.17,-.045,.05,.036,.03);kiste(.2,-.07,.04,.036,.026);ballen(-.14,-.07,.045);spill(.2);kiste(-.38,.03,.045,.05,.022);
  mast(0,.04,.86,.0165,.0095,[.08,.105,.5,.72,.82]);rohr([0,0,.86],[0,0,1.012],.005,.0035,6,MAST,{deckel:true});mast(-.33,.12,.68,.0105,.006,[.16,.5,.62]);mast(.29,.05,.7,.0125,.007,[.09,.5,.64]);
  latein(0,.83,[rumpf(.22,0,1),rumpf(.22,0,-1)],[.3,0,.12]);latein(1,.65,[[-.53,0,.2]],rel2(.32,1));balken([-.45,0,.19],[-.545,0,.205],.012,.012,[0,1,0],MAST);latein(2,.67,[rumpf(.52,0,1),rumpf(.52,0,-1)],[.56,.006,.2]);
  spriet([.33,.016,.12],[.63,.006,.205],.0105,.0065);wanten(.8,5,0,.41,.032);webe(.41,.538,0,.8);wanten(.62,3,-.33,.07,.035);wanten(.64,4,.29,.73,.03);tau([.62,.006,.203],[.29,0,.66],{c:TEER,r:.0022});tau([.62,.006,.2],[.41,0,.04],{r:.0018});tau([.28,0,.1],[0,0,.82],{c:TEER,r:.0022})},
 kriegsholk(){spiegel();steven(.03);absatz(.32,.08,.185,-.055,.07);{const x=xReling(.315);gelaender([x,-.14,.187],[x,.02,.187],6,.034)}
  kast(-.475,-.245,.118,.135,.29,.045,.06,24,{zaun:1});brett([[-.25,-.12,.185],[-.25,.12,.185],[-.25,.12,.28],[-.25,-.12,.28]]);tuer(-.246,.02,.187,.036,.07);kast(.235,.445,.142,.085,.262,.042,.058,22,{zaun:1});brett([[.24,-.15,.09],[.24,.15,.09],[.24,.135,.25],[.24,-.135,.25]]);tuer(.237,.045,.094,.04,.085);
  // Galion, Schildreihen, Pforten
  balken([.43,0,.15],[.56,0,.2],.03,.03,[0,1,0],VORN);for(const k of[-1,1]){balken([.4,k*.07,.17],[.555,k*.03,.205],.012,.014,[0,1,0],WAAGE);gelaender([.44,k*.06,.18],[.555,k*.03,.208],4,.036);for(let i=0;i<13;i++){const p=rumpf(.3+i*.045,.04,k);schild([p[0],p[1]+k*.006,p[2]],k,.025,i,.05)}
   for(let i=0;i<5;i++)schild([-.455+i*.046,k*(.121+i*.0034),.312],k,.025,i+1,.05);for(let i=0;i<4;i++)schild([.26+i*.047,k*(.14-i*.0125),.287],k,.025,i,.05)}pforten([.4,.5,.6],.33);
  brett([[.44,-.055,.176],[.55,-.028,.202],[.55,.028,.202],[.44,.055,.176]]);luke(.04,.084,.05,.045);luke(-.08,.084,.03,.035);fassA(-.115,.1);fassA(.14,-.11);kiste(.15,.1,.045,.04,.034);
  mast(0,.06,.7,.019,.0145,[.1,.125,.56]);mast(.004,.69,1.04,.0115,.007,[.75,.88,1]);rohr([0,0,1.04],[0,0,1.155],.0045,.0035,6,MAST,{deckel:true});mast(.3,.07,.74,.0145,.0085,[.3,.52,.68]);rohr([.3,0,.74],[.3,0,.86],.0045,.003,6,MAST,{deckel:true});mast(-.345,.17,.82,.0105,.0055,[.33,.6,.72]);mars(0,.71,.03,.022);
  rahe(0,.76,[-.36,.12,.33]);rahe(1,1.02,[-.345,.006,.76],8);rahe(2,.72,[-.02,.012,.55],8);latein(0,.76,[[-.47,.02,.35]],[-.24,.1,.33]);
  spriet([.36,.02,.2],[.66,.012,.345],.0135,.0085);wanten(.69,6,0,.375,.032);webe(.375,.535,0,.69,9);tau([.65,.012,.34],[.3,0,.7],{c:TEER,r:.0024});tau([.3,0,.7],[0,0,1.02],{r:.0018});tau([.25,0,.27],[0,0,.7],{c:TEER,r:.0022});
  for(const k of[-1,1]){for(let i=0;i<3;i++)tau([.27+i*.035,k*(.135-i*.01),.3],[.3,k*.006,.68],{c:TEER,r:.002});for(let i=0;i<3;i++)tau([-.42+i*.035,k*.122,.32],[-.345,k*.006,.68],{c:TEER,r:.002});schot(0,k,rumpf(.28,0,k));schot(0,k,[.24,k*.13,.29]);schot(2,k,rumpf(.62,0,k));schot(2,k,[.5,k*.045,.22]);topschot(1,k)}},
 karacke(){spiegel();steven(.015);absatz(.37,.082,.158,-.06,.075);absatz(.2,.158,.242,.03,-.07);absatz(.72,.082,.178,.05,-.06,1);reling(0,.18,9,.032);gelaender(rel2(0,-1),rel2(0,1),8,.032);{let x=xReling(.195);gelaender([x,-.13,.244],[x,.13,.244],10,.034);x=xReling(.365);gelaender([x,-.15,.16],[x,.03,.16],7,.034);x=xReling(.725);gelaender([x,-.16,.18],[x,.16,.18],11,.034)}reling(.74,.98,9,.03);
  // Galerie am Heck: Fensterreihe mit Bögen, Brüstung
  for(const k of[-1,1]){for(let i=0;i<5;i++){const p=rumpf(.025+i*.036,.12,k);balken([p[0],p[1]+k*.001,p[2]-.016],[p[0],p[1]+k*.001,p[2]+.012],.016,.008,[1,0,0],DUNKEL,"weiss");balken([p[0]-.012,p[1]+k*.004,p[2]+.016],[p[0]+.012,p[1]+k*.004,p[2]+.016],.008,.007,[0,1,0],VORN)}for(const h of[.05,.21])balken(rumpf(0,h,k),rumpf(.19,h,k),.014,.012,[0,1,0],WAAGE);for(const h of[.06,.2])balken(rumpf(.76,h,k),rumpf(.9,h,k),.012,.011,[0,1,0],WAAGE)}
  pforten([.37,.47,.57,.67],.42);luke(.05,.086,.055,.05);luke(.15,.086,.03,.04);fassA(-.075,.12);fassA(-.045,.125);fassA(-.06,-.12);kiste(.13,-.12,.05,.04,.036);ballen(.13,.12);
  mast(.02,.06,.74,.0205,.016,[.1,.13,.6]);mast(.024,.73,1.06,.0125,.0085,[.8,.92,1.02]);mars(.02,.745,.034,.024);mars(.02,1.05,.026,.026);rohr([.02,0,1.05],[.02,0,1.185],.0055,.0035,6,MAST,{deckel:true});
  mast(.3,.17,.7,.0165,.012,[.22,.52,.66]);mars(.3,.71,.028,.026);rohr([.3,0,.71],[.3,0,.89],.0075,.0045,7,MAST,{deckel:true});mast(-.235,.15,.88,.012,.006,[.2,.55,.82]);mars(-.235,.6,.018,.01);mast(-.39,.23,.68,.009,.005,[.27,.62]);
  rahe(0,.76,[-.38,.13,.3]);rahe(1,1.04,[-.235,.006,.8],8);rahe(2,.69,[-.02,.014,.56],9);rahe(3,.86,[-.39,.006,.66],6);latein(0,.66,[[-.5,.02,.28]],rel2(.24,1));
  spriet([.36,.02,.215],[.68,.01,.35],.0145,.009);wanten(.73,6,.02,.41,.028);webe(.41,.55,.02,.73,9);wanten(.68,4,.3,.77,.028);wanten(.58,4,-.235,.215,.028);
  tau([.67,.01,.345],[.3,0,.69],{c:TEER,r:.0025});tau([.67,.01,.345],[.3,0,.86],{r:.0018});tau([.36,0,.2],[.02,0,.74],{c:TEER,r:.0025});tau([.3,0,.72],[.02,0,1.04],{r:.0018});tau([.02,0,.12],[-.235,0,.6],{c:TEER,r:.002});tau([.67,.01,.34],[.42,0,.06],{r:.002});
  for(const k of[-1,1]){schot(0,k,rumpf(.3,0,k));schot(0,k,rumpf(.72,0,k));schot(2,k,rumpf(.66,0,k));schot(2,k,rumpf(.97,0,k));topschot(1,k);for(const d of[-.012,.012])tau([.02+d,k*.032,.76],[.02,0,1.04],{c:TEER,r:.0018})}},
 pirat(){spiegel();steven(.02);absatz(.33,.07,.165,-.05,.06);reling(0,.3,9,.034);gelaender(rel2(0,-1),rel2(0,1),7,.034);{const x=xReling(.325);gelaender([x,-.12,.167],[x,.02,.167],6,.034)}reling(.74,.95,6,.026);pforten([.24,.33,.42,.51,.6,.69],.3);
  // Galion mit Figur, Netze und Taue an der Seite
  balken([.42,0,.13],[.55,0,.185],.022,.028,[0,1,0],VORN);balken([.55,0,.185],[.575,0,.225],.02,.024,[0,1,0],[1.4,1.05,.6]);for(const k of[-1,1]){balken([.38,k*.06,.14],[.54,k*.01,.19],.01,.013,[0,1,0],WAAGE);for(let i=0;i<5;i++){const a=rumpf(.72+i*.03,0,k),b=rumpf(.745+i*.03,0,k),m=[(a[0]+b[0])/2,(a[1]+b[1])/2+k*.012,a[2]-.05-.02*(i%2)];a[1]+=k*.008;b[1]+=k*.008;tau(a,m,{r:.002,c:[.3,.24,.17]});tau(m,b,{r:.002,c:[.3,.24,.17]})}}
  luke(.08,.074,.05,.042);luke(-.07,.074,.03,.034);fassA(-.115,.095);fassA(-.085,.105);fassA(-.1,.062);kiste(.16,-.09,.045,.04,.034);ballen(.15,.09);kiste(-.36,.04,.05,.04,.03);spill(.24);
  mast(0,.05,.69,.018,.014,[.09,.115,.56]);mast(.004,.68,1.03,.011,.007,[.74,.88,1]);mars(0,.7,.031,.028);rohr([0,0,1.03],[0,0,1.145],.0045,.0035,6,MAST,{deckel:true});mast(-.335,.15,.72,.0105,.006,[.2,.5,.66]);
  rahe(0,.75,[-.36,.11,.24]);rahe(1,1.02,[-.335,.006,.68],8);latein(0,.69,[[-.49,.02,.24]],rel2(.26,1));latein(1,0,[rumpf(.76,0,1),rumpf(.76,0,-1)]);
  spriet([.3,.018,.14],[.7,.006,.292],.013,.0075);wanten(.68,5,0,.4,.034);webe(.4,.536,0,.68);wanten(.62,3,-.335,.075,.035);tau([.69,.006,.288],[0,0,1.02],{r:.0018});tau([.004,0,.1],[-.335,0,.68],{c:TEER,r:.002});tau([.69,.006,.286],[.4,0,.03],{r:.002});
  for(const k of[-1,1]){schot(0,k,rumpf(.27,0,k));schot(0,k,rumpf(.7,0,k));topschot(1,k);for(const d of[-.012,.012])tau([d,k*.03,.72],[0,0,1],{c:TEER,r:.0018})}},
 /* Fremde Bauweisen */
 sturmschwalbe(){spiegel();steven(.045);absatz(.25,.048,.118,-.035,.04);reling(0,.22,9,.03);gelaender(rel2(0,-1),rel2(0,1),5,.03);{const x=xReling(.245);gelaender([x,-.085,.12],[x,.01,.12],5,.03)}
  gold(0,1,.004);luke(-.03,.05,.04,.034);luke(.24,dz(.24),.03,.026);for(const[x,k]of[[.17,1],[.17,-1],[.3,1],[.3,-1]])kanone(x,k);fassA(-.13,.05);fassA(-.1,.062);kiste(-.12,-.05,.045,.036,.03);ballen(-.36,.03,.04);
  // Goldene Ranken laufen am Steven zusammen
  for(const k of[-1,1])balken([.36,k*.028,.12],[.5,k*.004,.17],.007,.012,[0,1,0],GOLD,"weiss");kugel([.515,0,.19],[.012,.012,.016],GOLD);
  mast(.1,.05,.83,.0165,.0095,[.08,.4,.7]);rohr([.1,0,.83],[.1,0,.92],.0045,.0035,6,MAST,{deckel:true});mast(-.27,.12,.6,.0115,.007,[.16,.4]);
  latein(0,.78,[rumpf(.3,0,1),rumpf(.3,0,-1)],[.45,0,.17]);latein(1,.55,[[-.5,0,.19]],rel2(.36,1));balken([-.44,0,.16],[-.51,0,.2],.011,.011,[0,1,0],MAST);
  spriet([.3,.016,.13],[.62,.006,.25],.0115,.007);wanten(.76,4,.1,.53,.03);webe(.53,.62,.1,.76);wanten(.55,3,-.27,.11,.03);tau([.02,0,.1],[-.27,0,.56],{c:TEER,r:.002});tau([.61,.006,.247],[.1,0,.8],{c:TEER,r:.0022});for(const k of[-1,1])tau([-.44,k*.05,.17],[.1,0,.8],{r:.0017})},
 eisenkrone(){spiegel();steven(.02);absatz(.3,.1,.2,-.06,.07);absatz(.74,.1,.182,.05,-.06,1);{const x=xReling(.735);gelaender([x,-.15,.184],[x,.15,.184],10,.032)}reling(.76,.97,6,.028);gold(0,1,.004,.013);gold(.3,.74,.082,.008);gold(.3,.74,.134,.008);
  // Zwei Decks mit je zehn vergoldeten Stückpforten
  goldpf(Array.from({length:10},(_,i)=>.15+i*.066),.108);goldpf(Array.from({length:10},(_,i)=>.18+i*.066),.052);
  // Heckschloss in drei Stockwerken, darüber die Laterne
  galerie(-.5,-.27,.13,.2,.072,7);galerie(-.49,-.3,.122,.274,.066,6);galerie(-.48,-.35,.108,.342,.058,5,1);rohr([-.47,0,.4],[-.47,0,.46],.004,.004,6,GOLD,{feld:"weiss"});kugel([-.47,0,.475],[.014,.014,.018],[.95,.75,.35]);rohr([-.44,0,.4],[-.44,0,.78],.006,.004,7,MAST,{deckel:true});tuer(-.268,0,.205,.04,.06);leiter(-.2,.2,-.262,.35,.075,8);
  // Galion mit goldenem Löwen
  balken([.42,0,.12],[.55,0,.19],.024,.032,[0,1,0],VORN);for(const k of[-1,1]){balken([.36,k*.07,.15],[.54,k*.012,.2],.012,.016,[0,1,0],GOLD,"weiss");balken([.33,k*.075,.09],[.5,k*.012,.15],.009,.011,[0,1,0],GOLD,"weiss")}
  kugel([.53,0,.232],[.05,.025,.028],GOLD);kugel([.566,0,.262],[.022,.034,.035],GDUN);kugel([.578,0,.268],[.024,.022,.024],GOLD);kugel([.602,0,.259],[.014,.013,.011],GOLD);for(const k of[-1,1]){balken([.55,k*.018,.225],[.592,k*.02,.205],.013,.014,[0,1,0],GOLD,"weiss");balken([.5,k*.018,.225],[.52,k*.022,.195],.015,.016,[0,1,0],GOLD,"weiss");kugel([.571,k*.018,.292],[.007,.007,.009],GOLD)}
  luke(.05,.104,.06,.05);luke(-.09,.104,.03,.036);fassA(-.13,.12);fassA(-.13,-.125);kiste(.14,.12,.05,.04,.036);spill(.17);
  mast(.02,.08,.76,.0225,.017,[.12,.15,.6]);mast(.024,.75,1.09,.0135,.009,[.82,.95,1.05]);rohr([.02,0,1.08],[.02,0,1.165],.0055,.0035,6,MAST,{deckel:true});mast(.31,.17,.63,.0175,.0125,[.22,.5]);mast(.313,.62,.98,.0095,.006,[.7,.9]);mast(-.21,.19,.68,.0165,.0115,[.24,.55]);mast(-.207,.67,1.04,.0092,.006,[.75,.95]);
  for(const[x,z,r]of[[.02,.79,.036],[.31,.64,.03],[-.21,.7,.03],[.02,1.07,.024]]){mars(x,z,r,.026);rohr([x,0,z+.043],[x,0,z+.05],r*1.18,r*1.18,14,GOLD,{feld:"weiss"})}
  rahe(0,.85,[-.36,.13,.33]);rahe(1,.63,[-.03,.02,.5],8);rahe(2,.88,[-.02,.012,.76],7);rahe(3,.69,[-.45,.1,.4],8);rahe(4,.94,[-.44,.01,.7],7);
  spriet([.36,.02,.225],[.68,.01,.36],.015,.009);wanten(.76,6,.02,.41,.028);webe(.41,.55,.02,.76,9);wanten(.62,4,.31,.78,.028);wanten(.67,4,-.21,.23,.028);tau([.67,.01,.355],[.31,0,.63],{c:TEER,r:.0025});tau([.67,.01,.355],[.31,0,.95],{r:.0018});tau([.36,0,.2],[.02,0,.76],{c:TEER,r:.0025});tau([.31,0,.65],[.02,0,1.06],{r:.0018});tau([.02,0,.13],[-.21,0,.66],{c:TEER,r:.002});
  for(const k of[-1,1]){schot(0,k,rumpf(.3,0,k));schot(0,k,rumpf(.7,0,k));schot(1,k,rumpf(.68,0,k));schot(1,k,rumpf(.96,0,k));topschot(2,k);schot(3,k,rumpf(.16,0,k));schot(3,k,rumpf(.42,0,k));topschot(4,k)}},
 sonnenfalke(){spiegel();steven(.02);absatz(.3,.074,.17,-.05,.06);{const x=xReling(.295);gelaender([x,-.12,.172],[x,.02,.172],6,.036)}gold(0,1,.003,.011);
  // Goldener Heckbau mit Söller
  galerie(-.505,-.33,.112,.17,.074,5);galerie(-.5,-.4,.098,.246,.05,4,1);for(const k of[-1,1])rohr([-.33,k*.112,.24],[-.33,k*.112,.31],.004,.002,6,GOLD,{feld:"weiss"});reling(.18,.28,3,.032);gelbrett(.36,.62);
  // Falke am Bug, die Flügel liegen am Rumpf an
  balken([.42,0,.12],[.53,0,.185],.02,.026,[0,1,0],VORN);kugel([.535,0,.215],[.045,.022,.028],GOLD);kugel([.575,0,.25],[.02,.0155,.018],GOLD);balken([.588,0,.252],[.612,0,.24],.009,.01,[0,1,0],GDUN,"weiss");balken([.55,0,.225],[.572,0,.245],.022,.022,[0,1,0],GOLD,"weiss");for(const k of[-1,1]){kugel([.582,k*.0135,.255],[.0035,.0035,.0035],[.05,.04,.03],6,4);for(let i=0;i<8;i++){const q=i/7,a=[.535-q*.03,k*(.018+q*.016),.24+q*.006];balken(a,[.4-q*.055+q*q*.05,k*(.085+q*.03),.31-q*.13],.02,.0045,[0,k*.5,1],q<.35?GDUN:GOLD,"weiss")}balken([.52,k*.01,.2],[.535,k*.014,.17],.008,.009,[0,1,0],GDUN,"weiss")}
  luke(-.04,.078,.05,.042);luke(.14,.078,.03,.034);fassA(-.11,.1);fassA(-.08,.11);kiste(.08,-.09,.045,.04,.034);ballen(.2,.06);spill(.24);pforten([.36,.57],.21,0);
  mast(.05,.06,.74,.0195,.0145,[.1,.125,.58]);mast(.054,.73,1.08,.012,.0075,[.8,.92,1.02]);mars(.05,.75,.031,.028);rohr([.05,0,1.07],[.05,0,1.175],.0055,.0035,6,MAST,{deckel:true});kugel([.05,0,1.18],[.007,.007,.008],GOLD);mast(-.31,.16,.7,.0125,.007,[.22,.5,.6]);rohr([-.31,0,.7],[-.31,0,.76],.004,.003,6,MAST,{deckel:true});
  rahe(0,.8,[-.33,.12,.24]);rahe(1,1.03,[-.31,.006,.66],8);latein(0,.62,[[-.52,.02,.27]],rel2(.34,1));
  spriet([.34,.018,.17],[.68,.006,.33],.0135,.008);wanten(.73,5,.05,.44,.032);webe(.44,.57,.05,.73);wanten(.6,3,-.31,.09,.035);tau([.67,.006,.325],[.05,0,.75],{c:TEER,r:.0024});tau([.67,.006,.325],[.05,0,1.03],{r:.0018});tau([.02,0,.1],[-.31,0,.66],{c:TEER,r:.002});
  for(const k of[-1,1]){schot(0,k,rumpf(.3,0,k));schot(0,k,rumpf(.72,0,k));topschot(1,k)}},
 walruecken(){spiegel();absatz(.3,.1,.2,-.12,.13);gold(.02,.98,.004,.014,[.62,.27,.07]);
  // Stumpfer Bug mit zwei Hörnern
  netz((q,h)=>{const p=rumpf(1,h,1);return[p[0]+.001,mix(-p[1],p[1],q),p[2]]},6,8,(q,h)=>uvIn("deck",.1+h*.5,.1+q*.25),(q,h)=>{const d=.95-.3*h;return[d,d*.88,d*.78]});for(const h of[.02,.28,.5]){const p=rumpf(1,h,1);balken([p[0]+.006,-p[1]-.004,p[2]],[p[0]+.006,p[1]+.004,p[2]],.012,.014,[1,0,0],[.7,.6,.5])}for(const k of[-1,1])balken(rel2(.94,k),[xReling(1)+.03,k*.075,zReling(1)+.05],.016,.02,[0,1,0],[.95,.8,.62]);
  // Pagode: drei Stockwerke, grüne Dächer, Lampions
  const X=-.355,ROT=[.32,.045,.03],GRUEN=[.07,.24,.18],LAM=[.8,.17,.015],stock=(a,b,z,h,n)=>{haus(X-a,X+a,b,z,z+h,ROT);for(const k of[-1,1])for(let i=0;i<n;i++){const x=X-a+a*2*(i+.5)/n;balken([x,k*(b+.001),z+h*.22],[x,k*(b+.001),z+h*.78],a/n*1.25,.004,[1,0,0],[.75,.5,.12],"weiss")}for(const s of[-1,1])for(let i=0;i<n;i++){const y=-b+b*2*(i+.5)/n;balken([X+s*(a+.001),y,z+h*.22],[X+s*(a+.001),y,z+h*.78],b/n*1.25,.004,[0,1,0],[.75,.5,.12],"weiss")}},
   brust=(a,b,z)=>{for(const k of[-1,1])for(const h of[.012,.026])balken([X-a,k*b,z+h],[X+a,k*b,z+h],.006,.006,[0,1,0],ROT,"weiss");for(const s of[-1,1])for(const h of[.012,.026])balken([X+s*a,-b,z+h],[X+s*a,b,z+h],.006,.006,[1,0,0],ROT,"weiss");for(const k of[-1,1])for(let i=0;i<=5;i++)balken([X-a+a*.4*i,k*b,z],[X-a+a*.4*i,k*b,z+.03],.006,.006,[1,0,0],GOLD,"weiss")},
   lamp=(a,b,z)=>{for(const i of[-1,1])for(const k of[-1,1]){tau([X+i*a,k*b,z+.03],[X+i*a,k*b,z],{r:.0014});kugel([X+i*a,k*b,z-.008],[.0125,.0125,.014],LAM,9,6)}};
  haus(X-.112,X+.1,.14,.185,.222,[.5,.2,.08]);brust(.112,.14,.222);stock(.088,.108,.222,.1,5);dach(X,.322,.088,.108,.062,.42,[.72,.72],GRUEN,.03);lamp(.12,.148,.322);
  brust(.07,.086,.378);stock(.058,.074,.378,.078,4);dach(X,.456,.058,.074,.052,.46,[.7,.7],GRUEN,.026);lamp(.082,.104,.452);stock(.04,.05,.5,.058,3);dach(X,.558,.04,.05,.085,.55,[.05,.05],GRUEN,.024);lamp(.06,.074,.552);rohr([X,0,.63],[X,0,.7],.006,.002,7,GOLD,{feld:"weiss"});kugel([X,0,.655],[.011,.011,.013],GOLD,9,6);
  // Laderaum randvoll: Fässer gestapelt, Ballen, Kisten
  const liegend=(x,y,z,l=.05)=>{rohr([x-l/2,y,z],[x,y,z],.0175,.0205,10,[1.05,.9,.72],{deckel:true});rohr([x+l/2,y,z],[x,y,z],.0175,.0205,10,[1.05,.9,.72]);rohr([x+l/2,y,z],[x+l/2+.001,y,z],.0175,.0175,10,[1.1,.95,.78],{deckel:true});for(const d of[-.015,.015])rohr([x+d-.002,y,z],[x+d+.002,y,z],.0208,.0208,10,[.3,.27,.25],{feld:"weiss"})};
  for(let r=0;r<2;r++)for(let i=0;i<4-r;i++)for(const x of[-.2,-.145])liegend(x,-.075+i*.043+r*.021,.121+r*.036);for(const[x,y,z,l,b,h]of[[-.02,-.1,0,.07,.07,.06],[.06,-.1,0,.065,.07,.07],[.0,.1,0,.075,.075,.065],[.24,.07,0,.06,.06,.06],[.25,-.06,0,.07,.06,.05],[.18,.1,0,.05,.05,.05],[.0,.1,.066,.05,.05,.04],[-.09,.12,0,.05,.05,.05]])balken([x-l/2,y,.1+z+h/2],[x+l/2,y,.1+z+h/2],b,h,[0,1,0],[1.08,.92,.74]);
  for(const[x,y,z,l]of[[.15,-.03,0,.085],[.15,-.03,.062,.06],[-.05,.03,0,.075],[.16,-.12,0,.06]]){balken([x-l/2,y,.1+z+.03],[x+l/2,y,.1+z+.03],.07,.06,[0,1,0],[.5,.45,.35],"weiss");for(const d of[-.3,0,.3])balken([x+d*l-.002,y,.1+z+.03],[x+d*l+.002,y,.1+z+.03],.072,.062,[0,1,0],[.3,.21,.1],"weiss")}
  mast(.09,.1,.86,.021,.012,[.14,.4,.7]);rohr([.09,0,.86],[.09,0,.965],.006,.004,6,MAST,{deckel:true});mast(.33,.11,.7,.0165,.01,[.15,.4,.6]);rohr([.33,0,.7],[.33,0,.78],.005,.0035,6,MAST,{deckel:true});mast(-.12,.11,.78,.0145,.009,[.15,.5]);rohr([-.12,0,.78],[-.12,0,.87],.0045,.0035,6,MAST,{deckel:true});
  latein(0,.8,[[-.2,.05,.22]]);latein(1,.66,[[.02,.05,.16]]);latein(2,.74,[[-.23,.04,.25]]);for(let i=0;i<3;i++){for(const t of[.19,.38,.57,.77])latte(i,t,.0042,[.62,.46,.2],-.02,1.02);latte(i,1,.0062,[.6,.44,.22],-.03,1.04)}
  tau(rel2(.97,1),[.33,0,.68],{c:TEER,r:.0022});tau([.33,0,.68],[.09,0,.84],{r:.002});for(const k of[-1,1])tau(rumpf(.42,0,k),[.09,0,.8],{c:TEER,r:.0022})},
 seegurke(){steven(.03,.03);
  // Bänke quer, Flicken aufgenagelt
  for(const u of[.14,.6,.78]){const x=xReling(u),b=breit(u)-.008;balken([x,-b,.165],[x,b,.165],.05,.016,[1,0,0],[1.1,1,.88])}
  for(const[u,h,k,w,b,s]of[[.3,.22,1,.12,.085,.3],[.62,.3,1,.1,.1,-.2],[.45,.2,-1,.13,.09,.15],[.7,.26,-1,.1,.1,-.25]]){const p=rumpf(u,h,k);balken([p[0]-w/2,p[1]+k*.004,p[2]-s*w/2],[p[0]+w/2,p[1]+k*.004,p[2]+s*w/2],.012,b,[0,1,0],[1.25,1.2,1.08])}
  // Hütte mit Blechdach, schief zusammengenagelt
  haus(-.3,-.07,.105,.1,.29,[1,.95,.86],"deck");for(const k of[-1,1])for(let i=0;i<6;i++)balken([-.285+i*.041,k*.107,.105],[-.285+i*.041+(i%3-1)*.004,k*.108,.3+(i%2)*.008],.03,.006,[1,0,0],i%3===1?[.62,.72,.76]:holz(),i%3===1?"deck":"planke");balken([-.066,-.03,.105],[-.066,-.03,.255],.075,.006,[0,1,0],DUNKEL,"weiss");balken([-.066,.055,.19],[-.066,.055,.245],.045,.006,[0,1,0],DUNKEL,"weiss");
  for(const s of[-1,1])for(let r=0;r<3;r++)for(let i=0;i<6;i++){const y0=s*(.004+r*.047),y1=s*(.056+r*.047),z=y=>.385-Math.abs(y)*.62+r*-.002+(i%2)*.004,x=-.325+i*.05+(r%2)*.012+zuf()*.008;balken([x,(y0+y1)/2,(z(y0)+z(y1))/2],[x+.048,(y0+y1)/2,(z(y0)+z(y1))/2],Math.abs(y1-y0)*1.2,.008,[0,1,s*-.62],[[.36,.085,.05],[.28,.06,.04],[.42,.13,.08],[.3,.13,.09]][(i*3+r*2+(s>0))%4],"weiss")}
  for(const x of[-.3,-.07])flaeche([[x,-.105,.29],[x,.105,.29],[x,.004,.37],[x,-.004,.37]],[uvIn("deck",.1,.1),uvIn("deck",.4,.1),uvIn("deck",.3,.3),uvIn("deck",.2,.3)],[.9,.84,.76]);
  // Krummer Mast aus einem Ast, Rah wie im Bild schräg
  const AST=[1.05,.92,.78];rohr([.11,0,.1],[.095,.012,.42],.024,.02,9,AST);rohr([.095,.012,.41],[.12,-.006,.7],.02,.016,9,AST);rohr([.12,-.006,.69],[.075,.004,.95],.016,.011,8,AST,{deckel:true});rohr([.12,-.006,.68],[.17,.02,.78],.009,.006,6,AST,{deckel:true});for(const z of[.2,.44,.69,.72])rohr([.105,0,z],[.105,0,z+.012],.026,.026,9,HANF,{feld:"weiss"});
  latein(0,.74,[[-.36,.06,.3]],[.3,.02,.26]);
  // Galgen am Heck mit Eimer, Huhn am Bug mit Eimer darunter
  const EISEN=[.3,.31,.32],eimer=(x,y,z,o)=>{rohr([x,y,z],[x,y,z+.055],.02,.028,11,EISEN,{feld:"weiss"});rohr([x,y,z+.053],[x,y,z+.057],.0295,.0295,11,[.42,.43,.44],{feld:"weiss",deckel:true});for(const k of[-1,1])tau([x,y+k*.027,z+.055],[x,y,o],{r:.0022});};
  balken([-.37,.02,.12],[-.37,.02,.54],.024,.024,[1,0,0],AST);balken([-.36,-.1,.45],[-.38,.17,.44],.02,.02,[1,0,0],AST);eimer(-.38,.15,.3,.44);
  const B=xReling(1),HU=[.66,.4,.12],Z=zReling(1);balken([B-.05,.0,Z],[B+.12,.04,Z+.03],.026,.026,[0,1,0],AST);eimer(B+.105,.04,Z-.12,Z+.03);
  kugel([B-.03,0,Z+.085],[.055,.036,.04],HU,14,9);kugel([B-.045,0,Z+.07],[.04,.03,.028],[.78,.62,.36],12,8);balken([B+.008,0,Z+.1],[B+.03,0,Z+.15],.03,.03,[0,1,0],HU,"weiss");kugel([B+.034,0,Z+.158],[.02,.017,.019],HU);balken([B+.05,0,Z+.156],[B+.068,0,Z+.15],.008,.008,[0,1,0],[.8,.5,.06],"weiss");for(let i=0;i<3;i++)kugel([B+.02+i*.012,0,Z+.181-Math.abs(i-1)*.003],[.008,.004,.011],[.62,.04,.03],7,5);kugel([B+.048,0,Z+.14],[.005,.004,.009],[.62,.04,.03],6,4);for(const k of[-1,1])kugel([B+.043,k*.015,Z+.163],[.003,.003,.003],[.03,.03,.03],6,4);for(let i=0;i<4;i++)balken([B-.075,(i-1.5)*.008,Z+.1],[B-.125+i*.004,(i-1.5)*.016,Z+.14+i*.01],.012,.02,[0,1,0],i%2?[.35,.2,.07]:HU,"weiss");for(const k of[-1,1])rohr([B-.03,k*.012,Z+.05],[B-.026,k*.014,Z+.01],.004,.004,5,[.8,.5,.06],{feld:"weiss"});
  // Riemen, Leck mit Wasserstrahl, Hafenlaterne am Segel
  rohr([-.22,.15,.26],[-.33,.33,.03],.0085,.0085,7,AST);balken([-.325,.32,.045],[-.37,.4,-.05],.06,.012,[1,0,0],[1.2,1.05,.85]);{const p=rumpf(.547,.47,1);rohr([p[0],p[1]-.01,p[2]],[p[0],p[1]+.03,p[2]-.006],.012,.011,8,[.6,.72,.76],{feld:"weiss"});rohr([p[0],p[1]+.028,p[2]-.004],[p[0],p[1]+.052,-.01],.011,.007,8,[.72,.84,.88],{feld:"weiss"})}
  tau([.33,0,.57],[.33,0,.5],{tb:[1,0,0,6],ta:[1,0,0,6]});for(const k of[-1,1])tau(rumpf(.3,0,k),[.12,0,.68],{c:HANF});tau(rel2(.97,1),[.12,0,.68],{c:HANF})},
 nachtrochen(){const Y=F.paar,TUERK=[.045,.27,.24],KNO=[.6,.53,.38],bei=(u,h,k,s)=>{const p=rumpf(u,h,k);return[p[0],p[1]+s*Y,p[2]]};
  for(const s of[-1,1]){
   // Geschnitzter Bug mit Horn, Heckpfähle, Sitzbretter
   const a=bei(1,0,1,s);for(const[b,c,w]of[[[a[0]-.05,s*Y,a[2]-.012],[a[0]+.02,s*Y,a[2]+.012],.02],[[a[0]+.015,s*Y,a[2]+.01],[a[0]+.035,s*Y,a[2]+.05],.015],[[a[0]+.034,s*Y,a[2]+.046],[a[0]+.012,s*Y,a[2]+.08],.009]])balken(b,c,w,w*1.15,[0,1,0],KNO,"weiss");balken([a[0]-.12,s*Y,a[2]-.085],[a[0]+.012,s*Y,a[2]+.004],.014,.05,[0,1,0],KNO,"weiss");
   let q=[xReling(.05),s*Y,.1];for(let i=0;i<7;i++){const t=(i+1)/7,n=[xReling(.05)-.02+Math.sin(t*2.2)*.035,s*(Y+.012*t),.1+t*(s>0?.27:.33)];rohr(q,n,.0135,.0135,9,i%2?[.62,.55,.42]:[.2,.14,.1],{feld:"weiss",deckel:true});q=n}
   for(const u of[.2,.5,.72]){const p=bei(u,0,1,s),b=breit(u);balken([p[0],s*Y-b,p[2]-.004],[p[0],s*Y+b,p[2]-.004],.022,.008,[1,0,0],[1.15,1,.84])}
   // Drei Querbalken, mit türkisen Tauen festgezurrt
   for(const x of[-.27,-.02,.22])for(const d of[-.052,-.038,-.024,.024,.038,.052])rohr([x,s*Y+d-.0045,.1],[x,s*Y+d+.0045,.1],.0165,.0165,8,TUERK,{feld:"weiss",deckel:true})}
  for(const x of[-.27,-.02,.22])rohr([x,-Y-.09,.1],[x,Y+.09,.1],.0125,.0125,8,[1.05,.9,.7],{deckel:true});for(const k of[-1,1])rohr([-.33,k*.1,.114],[.28,k*.1,.114],.009,.009,7,[1.05,.9,.7],{deckel:true});
  // Plattform mit Geländer und strohgedeckter Hütte
  for(const[z,c]of[[.127,[1.15,1,.78]],[.118,[.45,.38,.3]]])flaeche([[-.31,-.125,z],[.21,-.125,z],[.21,.125,z],[-.31,.125,z]],[uvIn("deck",.02,.05),uvIn("deck",.9,.05),uvIn("deck",.9,.6),uvIn("deck",.02,.6)],c);for(const k of[-1,1])gelaender([-.31,k*.122,.127],[.21,k*.122,.127],11,.032);gelaender([.21,-.12,.127],[.21,-.03,.127],3,.032);gelaender([.21,.03,.127],[.21,.12,.127],3,.032);gelaender([-.31,-.12,.127],[-.31,.12,.127],6,.032);
  for(const x of[-.2,-.115,-.03,.055])for(const k of[-1,1])rohr([x,k*.083,.127],[x,k*.083,.225],.0055,.0055,6,[1.1,.95,.72]);kiste2(-.15,0,.06,.07,.035);kiste2(-.02,.03,.05,.05,.04);kiste2(-.02,-.04,.045,.04,.03);
  dach(-.072,.212,.135,.09,.1,.24,[.86,.03],[.44,.29,.09],0,56);dach(-.072,.24,.122,.075,.082,.1,[.92,.03],[.52,.36,.13],0,48);rohr([-.2,0,.322],[.055,0,.322],.0085,.0085,7,[.4,.26,.09],{feld:"weiss",deckel:true});
  for(let i=0;i<9;i++){const w=i*.7,r=.03+.012*(i%3);balken([-.255,.04,.13],[-.255+Math.cos(w)*r,.04+Math.sin(w)*r,.175+.012*(i%2)],.014,.003,[-Math.sin(w),Math.cos(w),0],[.16+.05*(i%2),.34,.1],"weiss")}
  // Beide Masten schräg gestellt, Krebsscherensegel
  for(const[x,z,i]of[[.25,.62,0],[-.13,.62,1]]){rohr([x-.02,0,.12],[x,0,z],.0135,.0095,9,MAST,{deckel:true});for(const q of[.17,.3,z-.03])rohr([x-.012,0,q],[x-.012,0,q+.022],.0155,.0155,8,TUERK,{feld:"weiss"});latein(i,z-.01,[[i?-.33:-.02,.09,.16],[i?-.33:-.02,-.09,.16]],[i?.06:.45,0,.13]);for(const k of[-1,1]){tau([x-.05,k*.12,.13],[x,0,z-.03],{c:HANF,r:.002});tau([x+.08,k*.12,.13],[x,0,z-.03],{c:HANF,r:.002})}}
  rohr([.2,0,.11],[.5,0,.13],.0105,.007,8,MAST,{deckel:true});for(const k of[-1,1])tau([.49,0,.13],bei(.93,0,1,k),{r:.002})}};
 if(bau[art])bau[art]();else if(art==="holk"){
 // Steven, Ruder, Barghölzer, kurzer Bugspriet
 balken([.325,0,-.092],[.48,0,.225],.028,.036,[0,1,0],VORN);balken([-.358,0,-.092],[-.452,0,.21],.026,.028,[0,1,0],VORN);balken([-.39,0,-.1],[-.475,0,.17],.015,.052,[0,1,0],[.82,.76,.7]);
 for(const q of[.25,.62])balken([mix(-.37,-.452,q)-.03,0,mix(-.09,.21,q)],[mix(-.37,-.452,q)+.03,0,mix(-.09,.21,q)+.012],.034,.011,[0,1,0],[.45,.44,.44]);
 rohr([.36,.02,.215],[.605,.02,.345],.0125,.0095,9,MAST,{deckel:true});for(let i=0;i<3;i++)rohr([.5+i*.006,.02,.289+i*.0032],[.505+i*.006,.02,.2917+i*.0032],.0125,.0125,8,HANF,{feld:"weiss"});
 // Kastell: Plattform mit Zinnen, die Seiten bis zur Reling verplankt
 const kastell=(x0,x1,b0,b1,z,lo,hi,nl,nq)=>{
  for(const k of[-1,1]){netz((w,q)=>{const x=mix(x0+.012,x1-.012,w),a=rumpf(uBei(x),0,k);return[mix(a[0],x,q),mix(a[1],k*(mix(b0,b1,w)-.012),q),mix(a[2]-.004,z-.012,q)]},14,3,(w,q)=>uvIn("deck",.05+w*.55,.1+q*.24),()=>[.98,.88,.78]);
   balken([x0-.01,k*b0,z-.01],[x1+.01,k*b1,z-.01],.018,.02,[0,1,0],[.95,.87,.77]);
   for(let i=0;i<4;i++){const w=.12+i*.25,x=mix(x0,x1,w),a=rumpf(uBei(x),0,k);balken([x,a[1]+k*.004,a[2]-.02],[x,k*(mix(b0,b1,w)+.002),z-.016],.012,.012,[1,0,0],[.85,.77,.68])}}
  for(const[x,b]of[[x0,b0],[x1,b1]])balken([x,-b-.01,z-.01],[x,b+.01,z-.01],.018,.02,[1,0,0],[.95,.87,.77]);
  for(const[d,c]of[[.003,[1.12,1.08,1]],[-.014,[.4,.36,.32]]])flaeche([[x0,-b0,z+d],[x1,-b1,z+d],[x1,b1,z+d],[x0,b0,z+d]],[uvIn("deck",.05,.1),uvIn("deck",.6,.1),uvIn("deck",.6,.62),uvIn("deck",.05,.62)],c);
  const wand=(a,b,n,q,aus)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),h=(i%4<2?hi:lo)+zuf()*.003,br=Math.hypot(b[0]-a[0],b[1]-a[1])/n*.95;balken([x,y,z-.014],[x+aus[0]*h,y+aus[1]*h,z+h],br,.009,q,holz())}};
  for(const k of[-1,1]){wand([x0,k*b0],[x1,k*b1],nl,[1,0,0],[0,k*.07]);balken([x0,k*(b0+.002),z+lo*.75],[x1,k*(b1+.002),z+lo*.75],.009,.01,[0,1,0],[1.2,1.08,.94])}return wand};
 const h=kastell(-.485,-.235,.112,.128,.262,.05,.078,18);h([-.485,-.112],[-.485,.112],14,[0,1,0],[-.07,0]);h([-.235,-.128],[-.235,-.04],6,[0,1,0],[.04,0]);h([-.235,.04],[-.235,.128],6,[0,1,0],[.04,0]);
 brett([[-.468,-.03,.19],[-.468,.03,.19],[-.482,.1,.25],[-.482,-.1,.25]]);brett([[-.24,-.14,.066],[-.24,.14,.066],[-.24,.12,.252],[-.24,-.12,.252]]);tuer(-.236,-.05,.085,.04,.085);tuer(-.236,.06,.15,.026,.03);
 const v=kastell(.285,.485,.128,.062,.252,.036,.056,14);v([.485,-.062],[.485,.062],8,[0,1,0],[.06,0]);for(const k of[-1,1])v([.285,k*.05],[.285,k*.128],5,[0,1,0],[-.03,0]);
 brett([[.29,-.15,.08],[.29,.15,.08],[.29,.12,.242],[.29,-.12,.242]]);tuer(.287,.045,.09,.04,.085);
 // Geschützpforten
 for(const k of[-1,1])for(const u of[.27,.4,.54]){const p=rumpf(u,.21,k),y=p[1];balken([p[0]-.017,y,p[2]],[p[0]+.017,y,p[2]],.008,.032,[0,1,0],DUNKEL,"weiss");balken([p[0]-.024,y+k*.006,p[2]+.021],[p[0]+.024,y+k*.006,p[2]+.021],.016,.008,[0,1,0],[1.05,.93,.8]);for(const d of[-1,1])balken([p[0]+d*.02,y+k*.002,p[2]-.018],[p[0]+d*.02,y+k*.002,p[2]+.018],.007,.01,[1,0,0],[.7,.62,.54]);rohr([p[0],y-k*.01,p[2]-.004],[p[0],y+k*.026,p[2]-.003],.0085,.0075,8,[.24,.25,.27],{feld:"weiss",deckel:true})}
 luke(.165,.076,.05,.045);fass(-.12,.09,.07);fass(-.155,.098,.071);fass(-.138,.06,.07);balken([-.09,-.1,.086],[-.045,-.1,.086],.04,.034,[0,1,0],[1.25,1.12,.92]);balken([-.16,-.095,.084],[-.115,-.095,.084],.034,.028,[0,1,0],[.5,.42,.31],"weiss");
 for(const k of[-1,1])balken([-.17,k*.018+.012,.07],[-.225,k*.018+.012,.3],.006,.011,[0,1,0],[1.3,1.12,.92]);for(let i=1;i<9;i++){const t=i/9.4;balken([mix(-.17,-.225,t),-.006,mix(.07,.3,t)],[mix(-.17,-.225,t),.03,mix(.07,.3,t)],.008,.005,[1,0,0],[1.3,1.12,.92])}
 // Masten, Mastkorb mit Zinnen
 mast(.07,.05,.985,.0185,.0065,[.09,.115,.62,.745,.9]);mast(-.33,.255,.775,.0115,.0065,[.3,.5,.6,.72]);
 rohr([.07,0,.795],[.07,0,.812],.026,.037,12,[.95,.84,.72],{deckel:true});for(let i=0;i<14;i++){const w=i/14*2*pi,c=Math.cos(w),q=Math.sin(w),hh=i%2?.032:.046;balken([.07+c*.036,q*.036,.806],[.07+c*.041,q*.041,.812+hh],.0158,.006,[-q,c,0],holz())}
 rahe(0,.8,[-.32,.118,.3]);rahe(1,.72,[-.485,.09,.32],8);
 wanten(.79,5,.07,.4,.04);for(const k of[-1,1])for(let i=0;i<3;i++){const x=-.4+i*.035;tau([x,k*.127,.28],[-.33,k*.006,.7],{c:TEER,r:.002})}
 for(const k of[-1,1])for(let i=1;i<9;i++){const t=i/11,a=rumpf(.4,0,k),b=rumpf(.56,0,k),o=[.07,k*.008,.79],q=(p,t)=>[0,1,2].map(j=>mix(p[j],o[j],.1+t*.85));tau(q(a,t),q(b,t),{c:TEER,r:.0014})}
 tau([.6,.02,.342],[.07,0,.79],{c:TEER,r:.0024});tau([.6,.02,.342],[.07,0,.92],{r:.0018});tau([.02,0,.1],[-.33,0,.7],{c:TEER,r:.0022});for(const k of[-1,1])tau([-.47,k*.1,.3],[.07,0,.92],{r:.0016});
 for(const k of[-1,1]){schot(0,k,rumpf(.3,0,k));schot(0,k,[.42,k*.09,.27]);schot(1,k,[-.46,k*.115,.3]);schot(1,k,rumpf(.32,0,k))}
 }else{
 // Kraweel: Heckspiegel, Steven mit Galion, langer Bugspriet
 netz((q,h)=>{const p=rumpf(0,h,1);return[p[0]-.001,mix(-p[1],p[1],q),p[2]]},8,10,(q,h)=>uvIn("deck",.1+h*.55,.08+q*.3),(q,h)=>{const d=1.02-.35*h;return[d,d*.9,d*.8]});
 for(const h of[.02,.3,.52]){const p=rumpf(0,h,1);balken([p[0]-.006,-p[1]-.004,p[2]],[p[0]-.006,p[1]+.004,p[2]],.012,.012,[1,0,0],[.8,.72,.64])}for(const y of[-.036,.036])tuer(rumpf(0,.13,1)[0]-.006,y,rumpf(0,.13,1)[2]-.02,.026,.028);
 balken([-.385,0,-.095],[-.475,0,.13],.014,.05,[0,1,0],[.82,.76,.7]);for(const q of[.3,.75])balken([mix(-.375,-.465,q)-.02,0,mix(-.09,.13,q)],[mix(-.375,-.465,q)+.03,0,mix(-.09,.13,q)+.01],.03,.01,[0,1,0],[.45,.44,.44]);
 balken([.325,0,-.09],[.452,0,.185],.026,.034,[0,1,0],VORN);balken([.44,0,.165],[.535,0,.232],.02,.026,[0,1,0],VORN);for(const k of[-1,1])balken([.4,k*.045,.15],[.525,k*.004,.222],.01,.013,[0,1,0],[.9,.82,.72]);
 rohr([.27,.018,.13],[.7,.006,.292],.0135,.0075,9,MAST,{deckel:true});for(const q of[.55,.7,.9])rohr([mix(.27,.7,q),mix(.018,.006,q),mix(.13,.292,q)],[mix(.27,.7,q+.02),mix(.018,.006,q+.02),mix(.13,.292,q+.02)],.0135-.004*q,.0135-.004*q,8,HANF,{feld:"weiss"});
 // Schotten zwischen den Decks mit Türen und Leitern, vorn ein Balken am Absatz
 for(const[u,z0,z1]of[[.355,.058,.148],[.155,.145,.226]]){const x=rumpf(u,hBei(u+.002,z0),1)[0],b=breit(u)-.012;brett([[x+.002,-b,z0],[x+.002,b,z0],[x+.002,b,z1],[x+.002,-b,z1]],[.95,.84,.73]);balken([x+.006,-b,z1+.002],[x+.006,b,z1+.002],.014,.014,[1,0,0],VORN);tuer(x+.006,u>.3?-.055:.02,z0+.004,.034,.066);
  const y=u>.3?.06:-.05;for(const k of[-1,1])balken([x+.05,y+k*.017,z0],[x+.004,y+k*.017,z1+.01],.006,.01,[0,1,0],[1.3,1.12,.92]);for(let i=1;i<5;i++){const t=i/5;balken([mix(x+.05,x+.004,t),y-.017,mix(z0,z1+.01,t)],[mix(x+.05,x+.004,t),y+.017,mix(z0,z1+.01,t)],.011,.005,[1,0,0],[1.3,1.12,.92])}}
 // Geländer auf dem Achterdeck
 const gel=(a,b,n)=>{for(let i=0;i<=n;i++){const t=i/n,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),z=mix(a[2],b[2],t);balken([x,y,z],[x,y,z+.042],.0065,.0065,[1,0,0],holz())}for(const h of[.022,.044])balken([a[0],a[1],a[2]+h],[b[0],b[1],b[2]+h],.0085,.0075,[0,0,1],[1.15,1.03,.9])};
 for(const k of[-1,1])gel(rel2(0,k),rel2(.14,k),9);gel(rel2(0,-1),rel2(0,1),8);{const x=rumpf(.155,.3,1)[0];gel([x,-.115,.228],[x,.115,.228],9)}
 luke(.13,.066,.055,.04);for(const k of[-1,1])balken([.225,k*.045,.06],[.225,k*.045,.115],.014,.013,[1,0,0],VORN);rohr([.225,-.06,.098],[.225,.06,.098],.0105,.0105,8,[1.1,1,.88],{deckel:true});
 fass(-.1,.095,.062);fass(-.068,.1,.062);balken([-.09,-.095,.08],[-.045,-.095,.08],.038,.034,[0,1,0],[.5,.42,.31],"weiss");balken([-.24,.03,.16],[-.2,.03,.16],.04,.02,[0,1,0],[1.2,1.08,.9]);
 // Masten mit Marsen
 mast(0,.05,.665,.018,.0145,[.08,.1,.55]);mast(.004,.66,1.03,.0115,.0075,[.72,.86,.99]);rohr([0,0,1.03],[0,0,1.13],.0045,.0035,6,MAST,{deckel:true});mast(.285,.06,.56,.0145,.0115,[.1,.12,.46]);mast(.288,.55,.87,.0092,.0055,[.6,.7,.83]);mast(-.335,.22,.72,.0105,.0055,[.25,.5,.58,.68]);
 for(const[x,z]of[[0,.675],[.285,.572]]){rohr([x,0,z],[x,0,z+.014],.02,.03,10,[.8,.7,.6],{deckel:true});for(const k of[-1,1])balken([x-.03,k*.012,z],[x+.03,k*.012,z],.007,.01,[0,1,0],VORN)}
 rahe(0,.7,[-.38,.1,.27]);rahe(1,1.02,[-.335,.006,.66],9);rahe(2,.59,[-.03,.012,.5],9);rahe(3,.86,[0,.012,.66],7);
 // Lateinrah: Segel und Rah drehen um den Besanmast
 const L=ART[art].L[0],lt=[1,0,0,6],a=[L[0],0,L[1]],b=[L[2],0,L[3]],ly=t=>[mix(a[0],b[0],t),.012,mix(a[2],b[2],t)];rohr(ly(-.05),ly(.5),.0055,.0085,8,MAST,{teilA:lt,deckel:true});rohr(ly(.5),ly(1.06),.0085,.0042,8,MAST,{teilA:lt,deckel:true});for(let i=0;i<14;i++)rohr(ly(i/13.4+.01),ly(i/13.4+.018),.0098,.0098,6,HANF,{feld:"weiss",teilA:lt});
 netz((u,v)=>[mix(a[0],b[0],u),0,mix(a[2],b[2],u)-v*.3],18,14,(u,v)=>uvIn("segel",u,v),()=>[1,1,1],(u,v)=>[1,u,v,5]);
 tau([-.47,0,.262],[0,0,0],{tb:[1,1,1,7]});tau([-.335,0,.7],ly(.62),{tb:lt});tau(rel2(.2,1),ly(0),{tb:lt});
 // Wanten, Stage, Schoten
 wanten(.66,5,0,.41,.032);wanten(.555,4,.285,.735,.03);wanten(.6,3,-.335,.055,.035);
 for(const k of[-1,1]){for(const[x,o,w,y]of[[0,1,.03,.69],[.285,.85,.028,.586]])for(const d of[-.012,.012])tau([x+d,k*w,y],[x,0,o],{c:TEER,r:.0018});
  for(const[ua,ub,x,z]of[[.41,.538,0,.66],[.735,.825,.285,.555]])for(let i=1;i<8;i++){const t=.12+i*.1,A=rumpf(ua,0,k),B=rumpf(ub,0,k),o=[x,k*.008,z],q=p=>[0,1,2].map(j=>mix(p[j],o[j],t));tau(q(A),q(B),{c:TEER,r:.0013})}
  schot(0,k,rumpf(.26,0,k));schot(0,k,rumpf(.64,0,k));schot(2,k,rumpf(.6,0,k));schot(2,k,[.47,k*.03,.2]);topschot(1,k);topschot(3,k)}
 tau([.69,.006,.29],[.285,0,.56],{c:TEER,r:.0022});tau([.69,.006,.29],[.285,0,.85],{r:.0018});tau([.4,0,.16],[0,0,.665],{c:TEER,r:.0023});tau([.285,0,.58],[0,0,1],{r:.0017});tau([.004,0,.1],[-.335,0,.68],{c:TEER,r:.002});tau([.535,0,.23],[.69,.006,.29],{r:.002});
 }
 }else if(!klein){
 // Steven und Ruder
 balken([.303,0,-.088],[.468,0,.232],.026,.034,[0,1,0],VORN);balken([.455,0,.206],[.497,0,.29],.024,.032,[0,1,0],VORN);
 balken([-.357,0,-.088],[-.437,0,.2],.024,.026,[0,1,0],VORN);balken([-.386,0,-.1],[-.456,0,.158],.014,.05,[0,1,0],[.82,.76,.7]);
 for(const q of[.25,.62])balken([mix(-.37,-.437,q)-.03,0,mix(-.09,.2,q)],[mix(-.37,-.437,q)+.03,0,mix(-.09,.2,q)+.012],.031,.011,[0,1,0],[.45,.44,.44]);
 // Durchgehende Querbalken
 for(const u of[.24,.4,.62,.79]){const x=xReling(u),z=zReling(u)-.024,b=breit(u)+.021;balken([x,-b,z],[x,b,z],.02,.017,[1,0,0],[.95,.86,.76])}
 // Vorn: Betingsbalken, Spill, kurzer Ausleger
 balken([.35,-.105,.2],[.35,.105,.2],.022,.018,[1,0,0],VORN);balken([.33,.022,.2],[.53,.022,.247],.016,.018,[0,1,0],VORN);
 for(const k of[-1,1])balken([.27,k*.062,.07],[.27,k*.062,.135],.018,.016,[1,0,0]);rohr([.27,-.075,.115],[.27,.075,.115],.014,.014,8,[1.1,1,.88],{deckel:true});
 // Luke mit Gräting, Fässer, Kiste, Ballen
 const L=[.135,0,.062];for(const k of[-1,1]){balken([.075,k*.05,L[2]],[.195,k*.05,L[2]],.012,.026,[0,1,0],[1.15,1.05,.92]);balken([.135+k*.06,-.055,L[2]],[.135+k*.06,.055,L[2]],.012,.026,[1,0,0],[1.15,1.05,.92])}
 for(let i=0;i<7;i++)balken([.082,-.042+i*.014,L[2]+.007],[.19,-.042+i*.014,L[2]+.007],.0115,.008,[0,1,0],[1,.94,.86]);
 const fass=(x,y,z=.052)=>{const c=[1.2,.98,.74];rohr([x,y,z],[x,y,z+.018],.0135,.0165,9,c);rohr([x,y,z+.018],[x,y,z+.037],.0165,.0135,9,c,{deckel:true});for(const h of[.007,.029])rohr([x,y,z+h],[x,y,z+h+.004],.0162,.0166,9,[.2,.19,.19],{feld:"weiss"})};
 fass(-.1,.075);fass(-.135,.088);fass(-.118,.052);balken([-.075,-.09,.07],[-.03,-.09,.07],.04,.036,[0,1,0],[1.25,1.12,.92]);balken([-.13,-.085,.064],[-.092,-.08,.064],.03,.024,[0,1,0],[.5,.42,.31],"weiss");
 // Achterkastell mit Zinnen
 for(const k of[-1,1])for(const x of[-.4,-.225])balken([x,k*(x<-.3?.045:.1),.07],[x,k*(x<-.3?.06:.1),kz],.02,.02,[1,0,0],[.85,.78,.7]);
 for(const x of[kx0+.018,-.375,-.3,kx1-.012])balken([x,-kb-.018,kz-.012],[x,kb+.018,kz-.012],.018,.02,[1,0,0],[.95,.87,.77]);
 for(const k of[-1,1])balken([kx0-.016,k*(kb-.006),kz-.006],[kx1+.018,k*(kb-.006),kz-.006],.016,.022,[0,1,0],[.95,.87,.77]);
 flaeche([[kx0,-kb,kz+.004],[kx1,-kb,kz+.004],[kx1,kb,kz+.004],[kx0,kb,kz+.004]],[uvIn("deck",.05,.1),uvIn("deck",.6,.1),uvIn("deck",.6,.62),uvIn("deck",.05,.62)],[1.12,1.08,1]);
 flaeche([[kx0,-kb,kz-.004],[kx1,-kb,kz-.004],[kx1,kb,kz-.004],[kx0,kb,kz-.004]],[uvIn("deck",.05,.1),uvIn("deck",.6,.1),uvIn("deck",.6,.62),uvIn("deck",.05,.62)],[.4,.36,.32]);
 const wand=(a,b,n,q,aus)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),zinne=i%5<2,hoch=(zinne?.092:.058)+zuf()*.003,br=Math.hypot(b[0]-a[0],b[1]-a[1])/n*.95,d=1.02+zuf()*.22;balken([x,y,kz-.014],[x+aus[0]*hoch,y+aus[1]*hoch,kz+hoch],br,.009,q,[d,d*.9,d*.8])}};
 for(const k of[-1,1])wand([kx0,k*kb],[kx1,k*kb],17,[1,0,0],[0,k*.09]);wand([kx0,-kb],[kx0,kb],17,[0,1,0],[-.09,0]);wand([kx1,-kb],[kx1,-.035],7,[0,1,0],[.05,0]);wand([kx1,.035],[kx1,kb],7,[0,1,0],[.05,0]);
 for(const k of[-1,1])balken([kx0+.01,k*(kb-.006),kz+.04],[kx1-.006,k*(kb-.006),kz+.04],.009,.01,[0,1,0],[1.2,1.08,.94]);balken([kx0+.008,-kb,kz+.04],[kx0+.008,kb,kz+.04],.009,.01,[1,0,0],[1.2,1.08,.94]);
 // Leiter
 for(const k of[-1,1])balken([-.16,k*.02,.055],[-.208,k*.02,kz+.05],.006,.011,[0,1,0],[1.3,1.12,.92]);for(let i=1;i<8;i++){const t=i/8.6;balken([mix(-.16,-.208,t),-.02,mix(.055,kz+.05,t)],[mix(-.16,-.208,t),.02,mix(.055,kz+.05,t)],.008,.005,[1,0,0],[1.3,1.12,.92])}
 // Mast, Mastkorb, Flaggenstock
 rohr([0,0,.04],[0,0,.8],.0165,.011,10,MAST);rohr([0,0,.8],[0,0,.822],.017,.017,9,[.75,.66,.56],{deckel:true});rohr([0,0,.82],[0,0,TOP+.012],.0055,.004,6,MAST,{deckel:true});
 for(const z of[.075,.1,.6,.745])rohr([0,0,z],[0,0,z+.013],.0185,.0185,9,HANF,{feld:"weiss"});
 }else{
 // Schnigge: offenes Boot, beide Steven ragen hoch über die Reling
 const vor=P.length;
 balken([.355,0,-.06],[.476,0,.17],.024,.032,[0,1,0],VORN);balken([.468,0,.15],[.51,0,.262],.024,.034,[0,1,0],VORN);
 balken([-.39,0,-.055],[-.472,0,.165],.02,.026,[0,1,0],VORN);balken([-.466,0,.145],[-.492,0,.25],.021,.026,[0,1,0],VORN);
 for(let i=0;i<4;i++){rohr([.4775+i*.0012,0,.17+i*.0055],[.479+i*.0012,0,.1755+i*.0055],.0235,.0235,8,[.4,.32,.21],{feld:"weiss"});rohr([-.4715-i*.0012,0,.172+i*.0055],[-.473-i*.0012,0,.1775+i*.0055],.0195,.0195,8,[.4,.32,.21],{feld:"weiss"})}
 // Ruder am Achtersteven mit Pinne
 balken([-.412,0,-.075],[-.487,0,.118],.012,.042,[0,1,0],[.82,.76,.7]);balken([-.487,0,.2],[-.37,.012,.187],.01,.011,[0,1,0],[1.2,1.05,.9]);
 // Spill: Welle quer hinter dem Mast auf zwei Pfosten
 for(const k of[-1,1])balken([-.09,k*.05,.02],[-.09,k*.05,.072],.014,.013,[1,0,0],VORN);rohr([-.09,-.064,.055],[-.09,.064,.055],.0095,.0095,8,[1.1,1,.88],{deckel:true});
 // Mastfuß, Taurollen, zwei Fässer und ein Sack
 balken([-.045,0,.028],[.05,0,.028],.05,.018,[0,1,0],[.92,.84,.75]);
 const rolle=(x,y,z,r)=>{for(let j=0;j<4;j++){const q=r*(1-.13*(j%2)),h=z+j*.0062,n=12;for(let i=0;i<n;i++){const a=i/n*2*pi,b=(i+1)/n*2*pi,o=j*.7;rohr([x+q*Math.cos(a+o),y+q*Math.sin(a+o),h],[x+q*Math.cos(b+o),y+q*Math.sin(b+o),h],.0042,.0042,4,[.4,.32,.21],{feld:"weiss"})}}};
 rolle(.2,.052,.042,.036);rolle(-.33,-.018,.072,.03);rolle(.29,-.03,.06,.026);
 const fass=(x,y,z)=>{const c=[1.2,.98,.74];rohr([x,y,z],[x,y,z+.017],.0125,.0155,9,c);rohr([x,y,z+.017],[x,y,z+.035],.0155,.0125,9,c,{deckel:true});for(const h of[.006,.027])rohr([x,y,z+h],[x,y,z+h+.004],.0152,.0156,9,[.2,.19,.19],{feld:"weiss"})};
 fass(-.2,.07,.028);fass(-.166,.082,.027);balken([-.215,-.07,.045],[-.168,-.07,.045],.034,.03,[0,1,0],[.4,.32,.22],"weiss");
 for(let i=vor+2;i<P.length;i+=3)P[i]+=.026; // Maße oben gelten ab Deck 0,02, das Boot liegt höher
 // Bänke, Bugplatte, Balken quer mit Belegklampen
 for(const[u,h]of[[.16,.024],[.8,.022]]){const x=xReling(u),z=zReling(u)-h,b=breit(u)-.006;balken([x,-b,z],[x,b,z],.036,.012,[1,0,0],[1.05,.95,.84])}
 for(const u of[.33,.64]){const x=xReling(u),b=breit(u)-.008;balken([x,-b,zDeck(u)+.012],[x,b,zDeck(u)+.012],.018,.018,[1,0,0],[.9,.82,.74])}
 for(const k of[-1,1])for(const u of[.26,.42,.7]){const p=rumpf(u,0,k);balken([p[0],p[1]-k*.004,p[2]-.03],[p[0],p[1]-k*.002,p[2]+.03],.012,.011,[1,0,0],[.98,.88,.78])}
 // Mast mit Taulagen und Knauf
 rohr([0,0,.02],[0,0,TOP-.015],.0158,.0095,10,MAST);rohr([0,0,TOP-.015],[0,0,TOP+.012],.0095,.008,8,MAST,{deckel:true});
 for(const z of[.05,.62,RAH+.035,.8,.812,TOP-.05])rohr([0,0,z],[0,0,z+.011],.0172-.007*z,.0172-.007*z,9,HANF,{feld:"weiss"});
 }
 // Rah mit Segelbändseln
 if(!F){for(const k of[-1,1])rohr(R(0),R(k*(HALB+.02)),.0098,.0058,8,MAST,{teilA:mit,deckel:true});
 for(let i=0;i<13;i++){const y=-HALB+.012+i*(HALB*2-.024)/12;rohr(R(y-.0025),R(y+.0025),.0118,.0118,6,HANF,{feld:"weiss",teilA:mit})}}
 // Segel, Verformung im Shader
 ART[art].R.forEach(([z,h,t,x],i)=>netz((u,v)=>[x+.03,(u*2-1)*h,z-v*t],22,18,(u,v)=>{const G=ART[art].GL;return G?uvIn("segel",u,G.R?.includes(i)?.845+.155*v:v*.815):uvIn("segel",u,v)},()=>[1,1,1],(u,v)=>[i+1,u*2-1,v,1]));
 // Flaggen: Stelle steckt im Eckpunkt, der Shader lässt sie im Wind auswehen. Größe g steht als g-1 im Gewicht
 for(const[x,z,g=1,c=ART[art].FL||[.62,.05,.06]]of[[FX,TOP],...ART[art].FLG||[]])netz((u,v)=>[x+u*.16,0,z-v*.03],14,2,()=>uvIn("weiss",.5,.5),()=>c,(u,v)=>[g-1,u,v,2]);
 // Stehendes Gut: Wanten mit Jungfern, Stage
 if(F);else if(!klein){
 wanten(.785,4);
 tau([.476,0,.262],[0,0,.79],{c:TEER,r:.0025});for(const k of[-1,1])tau([kx0+.02,k*(kb+.006),kz+.05],[0,0,.79],{c:TEER});
 // Laufendes Gut: Toppnanten, Brassen, Schoten
 for(const k of[-1,1]){tau([0,0,.8],R(k*.17,RAH+.008),{tb:mit});tau([0,0,.8],R(k*.28,RAH+.006),{tb:mit});tau([-.3,k*(kb+.004),kz+.045],R(k*HALB),{tb:mit});
  const s=rumpf(.2,0,k);tau([s[0],s[1],s[2]],[0,0,0],{tb:[1,k,1,4]});const b=rumpf(.74,0,k);tau([b[0],b[1],b[2]],[0,0,0],{tb:[1,k,1,4]})}
 }else{
 // Schnigge: drei Wanten je Seite, Vorstag am Bugsteven, zwei Achterstage, Brassen und Schoten an der Reling
 wanten(.79,3);tau([.488,0,.2],[0,0,.8],{c:HANF,r:.0024});for(const k of[-1,1]){const p=rumpf(.09,0,k);tau(p,[0,0,.8],{c:HANF})}
 for(const k of[-1,1]){tau([0,0,.8],R(k*.2,RAH+.006),{tb:mit});const a=rumpf(.07,0,k),s=rumpf(.22,0,k),b=rumpf(.78,0,k);tau(a,R(k*HALB),{tb:mit});tau(s,[0,0,0],{tb:[1,k,1,4]});tau(b,[0,0,0],{tb:[1,k,1,4]})}
 }

 // Schaumsaum: Umriss an der Wasserlinie, innen 0, außen 1
 const S=[],SI=[],n=48;for(const Y of F?.paar?[-F.paar,F.paar]:[0])for(const k of[-1,1]){const st=S.length/4;for(let i=0;i<=n;i++){const u=i/n,h=hBei(u,0),p=rumpf(u,h,k),q=rumpf(Math.min(1,u+.01),hBei(Math.min(1,u+.01),0),k),o=rumpf(Math.max(0,u-.01),hBei(Math.max(0,u-.01),0),k),tx=q[0]-o[0],ty=q[1]-o[1],l=Math.hypot(tx,ty)||1,nx=-ty/l*k,ny=tx/l*k,w=mix(.045,.105,(1-u)**1.5);
   for(const a of[0,1])S.push(p[0]+(a?nx*w-(1-u)*.05:-nx*.02),Y+p[1]+(a?ny*w:-ny*.02),a,u*k)}
  for(let i=0;i<n;i++){const a=st+i*2;SI.push(a,a+1,a+3,a,a+3,a+2)}}
 {const st=S.length/4,m=16;for(let i=0;i<=m;i++)for(const k of[-1,0,1])S.push(-.33-i/m*.42,k*(.05+i/m*.07),k?1:.15,2+i/m);for(let i=0;i<m;i++)for(const j of[0,1]){const a=st+i*3+j;SI.push(a,a+1,a+4,a,a+4,a+3)}}
 return{P,N,T,C,M,I,S,SI}}

/* Shader */
const KOPF=`#version 300 es
precision highp float;`;
const FORM=`
uniform vec4 u_seg[5]; // je Rahsegel: Rahhöhe, halbe Rah, Segeltiefe, Mast x
uniform float u_fuss[5];uniform vec4 u_lat[3],u_latb[3];uniform vec2 u_latc[3]; // je dreieckiges Segel: vorn, hinten oben | hinten unten, Mast x, wie weit es mitdreht | vorn unten
uniform float u_kurs,u_rah,u_schw,u_bauch,u_tuch,u_flat,u_t,u_rolle,u_stampf,u_hub,u_wind,u_dick;
layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec2 a_uv;layout(location=3)in vec3 a_c;layout(location=4)in vec4 a_m;
vec2 dreh(vec2 p,float w){float c=cos(w),s=sin(w);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 segel(int i,float s,float t){vec4 g=u_seg[i];float hoch=g.z*mix(.1,1.,u_tuch),b=sin(3.1416*(.06+.86*t))*(1.-.72*s*s)*u_bauch*min(1.,g.z/.43);
 float f=u_flat*t*(sin(s*4.+t*6.-u_t*7.)*.011+sin(s*9.-t*5.-u_t*11.)*.005);
 b+=(1.-u_tuch)*(.018*sin(t*3.1416)+.006*sin(s*38.)*sin(t*3.1416));
 return vec3(.03+b+f,s*g.y*mix(1.,u_fuss[i],t)*(1.-abs(u_bauch)*.45*t),g.x-t*hoch+.035*(1.-s*s)*t*u_tuch+abs(b)*.18*t);}
float lw(int i){float g=u_latb[i].w;return g<0.?-g*u_schw:g*u_rah;}
vec3 latein(int i,float s,float t){vec2 y=mix(u_lat[i].xy,u_lat[i].zw,s),f=mix(u_latc[i],u_latb[i].xy,s);t*=mix(.1,1.,u_tuch);vec2 q=mix(y,f,t);float seite=clamp(sin(u_wind)*3.,-1.,1.);
 return vec3(q.x,(sin(3.1416*(.04+.8*t))*sin(3.1416*min(1.,s*.85+.1))*abs(u_bauch)*.75+u_flat*t*s*sin(s*5.+t*4.-u_t*7.)*.007)*seite+.004*seite,q.y);}
vec3 lage(vec3 p){p.xz=dreh(p.xz,u_stampf);p.yz=dreh(p.yz,u_rolle);p.z+=u_hub;p.xy=dreh(p.xy,u_kurs);return p;}
vec3 richt(vec3 n){n.xz=dreh(n.xz,u_stampf);n.yz=dreh(n.yz,u_rolle);n.xy=dreh(n.xy,u_kurs);return n;}
void form(out vec3 p,out vec3 n){p=a_p;n=a_n;float art=a_m.w;
 if(art==1.){float s=a_m.y,t=a_m.z,e=.02;int i=int(a_m.x+.5)-1;p=segel(i,s,t);n=normalize(cross(segel(i,s+e,t)-segel(i,s-e,t),segel(i,s,t+e)-segel(i,s,t-e)));p.xy=dreh(p.xy,u_rah);p.x+=u_seg[i].w;n.xy=dreh(n.xy,u_rah);}
 else if(art==2.){float q=a_m.y,g=1.+a_m.x,w=sin(q*8.-u_t*9.)*.016*q;vec2 d=vec2(cos(u_wind),sin(u_wind));p=vec3(d*q*.16+vec2(-d.y,d.x)*w,-.004-mix(a_m.z,.5,q*.85)*.034-q*q*.025)*g+vec3(a_p.x-q*.16,a_p.y,a_p.z+a_m.z*.03);n=normalize(vec3(-d.y,d.x,.2)+vec3(d*cos(q*8.-u_t*9.)*.7,0.));}
 else if(art==5.){float s=a_m.y,t=a_m.z,e=.02;int i=int(a_m.x+.5)-1;s=max(s,.03);p=latein(i,s,t);n=normalize(cross(latein(i,s+e,t)-latein(i,s-e,t),latein(i,s,t+e)-latein(i,s,t-e)));float w=lw(i),X=u_latb[i].z;p.x-=X;p.xy=dreh(p.xy,w);p.x+=X;n.xy=dreh(n.xy,w);}
 else if(art>=6.){n=a_n;p+=n*u_dick;if(a_m.x>0.){int i=int(a_m.x+.5)-1;vec3 z=p;if(art==7.)z=latein(i,a_m.y,a_m.z)+p;float w=lw(i),X=u_latb[i].z;z.x-=X;z.xy=dreh(z.xy,w);z.x+=X;p=z;n.xy=dreh(n.xy,w);}}
 else if(art>=3.){n=a_n;p+=n*u_dick;if(a_m.x>0.){int i=int(a_m.x+.5)-1;float X=u_seg[i].w;vec3 z=p;z.x-=X;if(art==4.){z=segel(i,a_m.y,1.)+n*(.002+u_dick);}z.xy=dreh(z.xy,u_rah);z.x+=X;p=z;n.xy=dreh(n.xy,u_rah);}}
 p=lage(p);n=richt(n);}
vec4 bild(vec3 p){return vec4(p.x/${BILD/2},(p.z*.8660-p.y*.5-${MITTE})/${BILD/2},-(p.y*.8660+p.z*.5)*.7,1.);}`;
const LICHT=(()=>{const l=[-.5,.42,.86],n=Math.hypot(...l);return l.map(v=>v/n)})(),LV=`const vec3 L=vec3(${LICHT.map(v=>v.toFixed(5))});`;
const LMAT=(()=>{const L=LICHT,r=[-L[1],L[0],0],n=Math.hypot(...r),x=r.map(v=>v/n),y=[L[1]*x[2]-L[2]*x[1],L[2]*x[0]-L[0]*x[2],L[0]*x[1]-L[1]*x[0]],v=a=>`vec3(${a.map(q=>q.toFixed(5))})`;return`vec3 sonne(vec3 p){p.z-=.33;return vec3(dot(p,${v(x)}),dot(p,${v(y)}),-dot(p,${v(L)}))/.85;}`})();
const WELLE=`float welle(vec2 p){return .006*sin(p.x*17.+u_t*2.1)+.005*sin(p.y*23.-u_t*1.7+p.x*6.);}`;
const Q={
 tiefe:[KOPF+FORM+LMAT+`void main(){vec3 p,n;form(p,n);gl_Position=vec4(sonne(p),1.);}`,KOPF+`void main(){}`],
 // Schatten auf dem Wasser, läuft zum Bildrand hin aus (lange Schatten großer Schiffe wären sonst abgeschnitten)
 wasser:[KOPF+FORM+LV+`out float v_z;out vec2 v_r;void main(){vec3 p,n;form(p,n);v_z=p.z;p-=L*(p.z/L.z);gl_Position=bild(p);gl_Position.z=0.;v_r=gl_Position.xy;}`,KOPF+`uniform float u_da;in float v_z;in vec2 v_r;out vec4 o;void main(){if(v_z<0.)discard;float rand=1.-smoothstep(.8,.99,max(abs(v_r.x),abs(v_r.y)));o=vec4(0.,.02,.035,1.)*.34*u_da*rand;}`],
 schaum:[KOPF+`uniform float u_kurs;layout(location=0)in vec4 a_s;out vec2 v_q;out vec2 v_p;void main(){v_q=a_s.zw;v_p=a_s.xy;float c=cos(u_kurs),s=sin(u_kurs);vec2 p=vec2(a_s.x*c-a_s.y*s,a_s.x*s+a_s.y*c);gl_Position=vec4(p.x/${BILD/2},(-p.y*.5-${MITTE})/${BILD/2},0.,1.);}`,
  KOPF+`uniform float u_t,u_fahrt,u_da;in vec2 v_q;in vec2 v_p;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float a=v_q.x;vec2 p=v_p*vec2(26.,44.)+vec2(u_t*(.6+u_fahrt*5.),sin(u_t*.7)*.6);float g=r(p)*.6+r(p*2.3+7.)*.4,k;
 if(v_q.y>1.5){float w=v_q.y-2.;k=smoothstep(.35,.95,g+.25*(1.-w)-.18*abs(a-.55))*(1.-w)*(1.-smoothstep(.75,1.,a))*u_fahrt*.9;}
 else{float u=abs(v_q.y),bug=smoothstep(.62,1.,u)*u_fahrt;k=smoothstep(.3+.55*a-.25*bug,.75+.4*a,g+.2*(1.-a))*(1.-a)*(.45+.55*u_fahrt+bug*.5);k=max(k,smoothstep(.3,.12,a)*(.32+.4*u_fahrt));}
 k=clamp(k,0.,1.)*.88*u_da;o=vec4(vec3(.9,.97,.98)*k,k);}`],
 schiff:[KOPF+FORM+LMAT+`out vec3 v_n;out vec3 v_p;out vec2 v_uv;out vec3 v_c;out vec3 v_s;flat out float v_art;
void main(){vec3 n;form(v_p,n);v_n=n;v_uv=a_uv;v_c=a_c;v_art=a_m.w;v_s=sonne(v_p+n*.004)*.5+.5;gl_Position=bild(v_p);}`,
 KOPF+`uniform float u_t,u_da,u_flat;uniform vec4 u_farbe;uniform sampler2D u_tex;uniform highp sampler2DShadow u_sch;in vec3 v_n;in vec3 v_p;in vec2 v_uv;in vec3 v_c;in vec3 v_s;flat in float v_art;out vec4 o;`+LV+WELLE+`
void main(){float w=v_p.z-welle(v_p.xy);if(w<0.)discard;
 const vec3 V=vec3(0.,.866,.5);vec3 n=normalize(v_n);if(dot(n,V)<0.)n=-n;
 vec4 T=texture(u_tex,v_uv);bool tuch=v_art==1.||v_art==5.;if(tuch&&T.a<.5)discard;vec3 f=pow(T.rgb,vec3(2.2));
 if(tuch){f=f*1.55;if(u_farbe.a>0.)f=mix(f,dot(f,vec3(.33))*1.02*u_farbe.rgb,.92);}else{f*=pow(v_c,vec3(1.5))*1.42;f=mix(vec3(dot(f,vec3(.3,.5,.2))),f,.8);}
 float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(u_sch,vec3(v_s.xy+vec2(i,j)*.0011,v_s.z-.0035));s/=9.;
 float d=dot(n,L),sonne=max(d,0.);if(tuch||v_art==2.)sonne=max(d,0.)*.75+abs(d)*.12+.13;
 vec3 li=mix(vec3(.2,.24,.27),vec3(.46,.5,.55),n.z*.5+.5)+vec3(1.12,1.02,.88)*sonne*s;
 if(tuch)li+=vec3(.2,.18,.14)*max(-d,0.);
 vec3 c=f*li;c+=vec3(.5,.55,.55)*pow(max(dot(reflect(-L,n),V),0.),24.)*.05*s;
 float nass=smoothstep(.035,.004,w);c*=mix(1.,.5,nass);c=mix(c,vec3(.72,.82,.84),smoothstep(.011,.002,w)*.75);
 o=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.)*u_da;}`]};

/* Zeichnen */
let gl=null,cv=null,pr={},sch=null,schF=null,kaputt=false;const mods={},texe={};
function start(){
 cv=document.createElement("canvas");cv.width=cv.height=256;gl=cv.getContext("webgl2",{alpha:true,antialias:true,stencil:true,premultipliedAlpha:true});if(!gl)throw Error("kein WebGL2");
 cv.addEventListener("webglcontextlost",e=>{e.preventDefault();kaputt=true});
 for(const[k,[v,f]]of Object.entries(Q)){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(k+": "+gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(k+": "+gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}pr[k]={p,u}}
 sch=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sch);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 schF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,schF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sch,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
function modell(art){if(mods[art])return mods[art];
 const m=baue(art),puf=(a,ort,n)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(ort);gl.vertexAttribPointer(ort,n,gl.FLOAT,false,0,0)},idx=a=>{gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),gl.STATIC_DRAW)};
 if(m.P.length/3>65535)throw Error("Modell zu groß");
 const va=gl.createVertexArray();gl.bindVertexArray(va);puf(m.P,0,3);puf(m.N,1,3);puf(m.T,2,2);puf(m.C,3,3);puf(m.M,4,4);idx(m.I);
 const vs=gl.createVertexArray();gl.bindVertexArray(vs);puf(m.S,0,4);idx(m.SI);gl.bindVertexArray(null);return mods[art]={va,n:m.I.length,vs,sn:m.SI.length}}
function textur(art,img){const tex=texe[art]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,4);const e=gl.getExtension("EXT_texture_filter_anisotropic");if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}
// Rendert ein Schiff in die eigene Fläche. z: kurs (Boden), rah, bauch, tuch, flat, t, rolle, stampf, hub, wind (zum Schiff), fahrt 0 bis 1, da (Deckkraft), farbe
function rendere(art,z,n,X=0,Y=0){const mod=modell(art),tex=texe[art],A=ART[art];A.seg??=new Float32Array(20).map((_,i)=>A.R[i>>2]?.[i%4]||0);A.lat??=new Float32Array(12).map((_,i)=>A.L?.[i>>2]?.[i%4]||0);A.latb??=new Float32Array(12).map((_,i)=>A.L?.[i>>2]?.[4+i%4]||0);A.latc??=new Float32Array(6).map((_,i)=>A.L?.[i>>1]?.[8+i%2]??A.L?.[i>>1]?.[i%2]??0);A.fuss??=new Float32Array(5).map((_,i)=>A.R[i]?.[4]||1);
 const f=z.farbe?[1,3,5].map(k=>(parseInt(z.farbe.slice(k,k+2),16)/255)**2.2):null;
 const w={kurs:z.kurs,rah:z.rah,schw:z.schw,bauch:z.bauch,tuch:z.tuch,flat:z.flat,t:z.t%1000,rolle:z.rolle,stampf:z.stampf,hub:z.hub,wind:z.wind,dick:Math.max(0,.55*BILD/n-.0022),fahrt:z.fahrt,da:z.da};
 const an=k=>{const{p,u}=pr[k];gl.useProgram(p);for(const i in w)if(u["u_"+i])gl.uniform1f(u["u_"+i],w[i]);if(u["u_seg[0]"])gl.uniform4fv(u["u_seg[0]"],A.seg);if(u["u_fuss[0]"])gl.uniform1fv(u["u_fuss[0]"],A.fuss);if(u["u_lat[0]"]){gl.uniform4fv(u["u_lat[0]"],A.lat);gl.uniform4fv(u["u_latb[0]"],A.latb);gl.uniform2fv(u["u_latc[0]"],A.latc)}return u},mal=()=>gl.drawElements(gl.TRIANGLES,mod.n,gl.UNSIGNED_SHORT,0);
 gl.bindVertexArray(mod.va);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,schF);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);an("tiefe");mal();gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(X,Y,n,n);gl.enable(gl.SCISSOR_TEST);gl.scissor(X,Y,n,n);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);an("wasser");mal();gl.disable(gl.STENCIL_TEST);
 gl.bindVertexArray(mod.vs);an("schaum");gl.drawElements(gl.TRIANGLES,mod.sn,gl.UNSIGNED_SHORT,0);
 gl.bindVertexArray(mod.va);gl.enable(gl.DEPTH_TEST);const u=an("schiff");gl.uniform4f(u.u_farbe,...(f||[1,1,1]),f?1:0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sch);gl.uniform1i(u.u_sch,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(u.u_tex,0);mal();gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.disable(gl.SCISSOR_TEST)}
// Die Fläche wird nur größer, nie kleiner: jedes Umstellen kostet die Grafikkarte viel Zeit
const platz=(w,h)=>{if(cv.width<w)cv.width=w;if(cv.height<h)cv.height=h},feld=(c,lang)=>{const M=c.getTransform();return klemm(Math.ceil(lang*BILD*Math.hypot(M.a,M.b)/64)*64,64,1536)};
function bereit(art){if(kaputt||!ART[art])return false;try{if(!texe[art]){const img=pic("schiffe/drei/"+art);if(!img.complete||!img.naturalWidth)return false;if(!gl)start();modell(art);textur(art,img)}return true}catch(e){kaputt=true;console.warn("3D-Schiff aus:",e.message);return false}}
const um=a=>{a%=2*pi;return a>pi?a-2*pi:a<-pi?a+2*pi:a},boden=a=>Math.atan2(Math.sin(a)*2,Math.cos(a));
// Bewegung aus Kurs, Fahrt und Wind. o: a (Kurs am Bildschirm), wind (wohin er weht), t, fahrt 0 bis 1, segel 0 bis 1, hp, tot (Sekunden seit dem Untergang), phase, ruhig, farbe. m merkt sich die Trägheit
function haltung(m,o,leicht=1){
 const kurs=boden(o.a),wr=um(boden(o.wind)-kurs),dt=klemm(o.t-(m.t??o.t),0,.1),neu=m.t==null;m.t=o.t;
 const raum=Math.cos(wr),ziel=klemm(wr*.5,-.95,.95),vor=Math.max(0,Math.cos(wr-ziel)),drall=neu||!dt?0:um(kurs-m.kurs)/dt;m.kurs=kurs;
 const zieh=(k,v,s)=>m[k]=neu?v:mix(m[k],v,1-Math.exp(-dt*s));
 zieh("rah",ziel,1.8);zieh("schw",-klemm(Math.sin(wr)*2.5,-1,1)*(1+raum)*.5,1.5);zieh("bauch",(raum<-.55?-.02:.03+.1*vor)*mix(.4,1,o.segel),2);zieh("tuch",o.segel,2.5);zieh("kraeng",Math.sin(wr)*.1*o.segel-klemm(drall*.09,-.13,.13),1.6);zieh("fahrt",klemm(o.fahrt,0,1),2);
 const w=o.ruhig?0:leicht,t=o.t,f=o.phase||0,wund=o.hp<40?(40-Math.max(0,o.hp))/40:0,q=o.tot?klemm(o.tot/3.4,0,1):0,s=q*q;
 return{kurs,rah:m.rah,schw:m.schw,bauch:m.bauch,tuch:m.tuch,flat:(o.ruhig?0:1)*(raum<-.55?1.6:.55),t:o.ruhig?0:t,wind:wr,fahrt:m.fahrt*(1-q),farbe:o.farbe,
  rolle:-m.kraeng+w*(Math.sin(t*1.25+f)*.05+Math.sin(t*.73+f*2)*.02)+wund*.17+s*1.15,stampf:w*(Math.sin(t*1.02+f*1.7)*.035+m.fahrt*.012*Math.sin(t*2.1+f))+wund*.03+s*.42,hub:w*Math.sin(t*1.4+f)*.007-wund*.028-s*.62,da:q>.85?(1-q)/.15:1}}
// Zeichnet auf c mit der Wasserlinie des Masts bei x, y. lang wie bei drehDraw. false: 5-Grad-Bild nehmen
function zeichne(c,art,m,o,x,y,lang){if(o.tot>3.4)return true;if(!bereit(art))return false;const q=lang*BILD,n=feld(c,lang);platz(n,n);rendere(art,haltung(m,o,ART[art].leicht),n);if(kaputt)return false;c.drawImage(cv,0,cv.height-n,n,n,x-q/2,y-q*(.5+MITTE/BILD),q,q);return true}
// Viele Schiffe auf einmal (Seegefecht): alle in einem Rutsch auf ein Blatt, dann nur einmal herüberkopieren. L: [{art,m,o,lang}], jedes bekommt sein Feld in m.f
let blattC=null,blattX=null;
function blatt(c,L){const B=2048;let X=0,Y=0,H=0,W=0;const F=[];for(const e of L){e.m.f=null;if(e.o.tot>3.4||!bereit(e.art))continue;const n=Math.min(1024,feld(c,e.lang));if(X&&X+n>B){Y+=H+4;X=H=0}F.push([e,n,X,Y]);X+=n+4;H=Math.max(H,n);W=Math.max(W,X)}
 if(!F.length||kaputt)return;H+=Y;platz(W,H);for(const[e,n,x,y]of F)rendere(e.art,haltung(e.m,e.o,ART[e.art].leicht),n,x,y);if(kaputt)return;
 if(!blattC){blattC=document.createElement("canvas");blattC.width=blattC.height=1;blattX=blattC.getContext("2d")}if(blattC.width<W)blattC.width=W;if(blattC.height<H)blattC.height=H;
 blattX.globalCompositeOperation="copy";blattX.drawImage(cv,0,cv.height-H,W,H,0,0,W,H);for(const[e,n,x,y]of F)e.m.f=[x,H-y-n,n]}
function vomBlatt(c,m,x,y,lang){const f=m.f,q=lang*BILD;if(!f)return false;c.drawImage(blattC,f[0],f[1],f[2],f[2],x-q/2,y-q*(.5+MITTE/BILD),q,q);return true}
// Zeichnet der Browser ohne Grafikkarte, ist 3D viel zu langsam
let lahmW=null;function lahm(){if(lahmW!=null)return lahmW;lahmW=false;try{const g=document.createElement("canvas").getContext("webgl2"),e=g?.getExtension("WEBGL_debug_renderer_info");lahmW=!g||/swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g?.getExtension("WEBGL_lose_context")?.loseContext()}catch{}return lahmW}
return{lahm,zeichne,blatt,vomBlatt,bereit,BILD,MITTE,info:()=>({dreiecke:Object.fromEntries(Object.entries(mods).map(([k,m])=>[k,m.n/3])),kaputt})}})();
// Diese Bauart als 3D zeigen? Abschaltbar unter Seekarte
const DREIS=["kogge","schnigge","holk","kraweel","karacke","ewer","kaperjolle","hulk","orlog","windlaeufer","kriegsholk","pirat","sturmschwalbe","eisenkrone","sonnenfalke","walruecken","seegurke","nachtrochen"],dreiAn=n=>DREIS.includes(n)&&!S.layers?.flachShips;
