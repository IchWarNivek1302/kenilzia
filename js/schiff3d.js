// Echte 3D-Schiffe (WebGL2, ohne Bibliothek): Kogge und Schnigge, im Seegefecht (warDrei) und im Hafen (hafen.js). Texturen aus werkzeug/schiffe3d/<name>_textur.py.
// Neue Bauart: Maße in ART, Rumpfform und Aufbauten in baue(), Textur, dann in DREIS eintragen.
// Modell: x zum Bug, y nach Steuerbord, z nach oben, Wasserlinie z = 0, Schiffslänge 1, Mast bei x = 0. Blick wie überall: 30 Grad von oben, ohne Perspektive.
// Geht etwas nicht (kein WebGL2, Bild fehlt), liefert zeichne false und das Spiel nimmt die 5-Grad-Bilder.
const SCHIFF3D=(()=>{
const BILD=1.56,MITTE=.31; // Bildausschnitt, Bildmitte über dem Wasser (für alle gleich)
// Je Bauart: Rahhöhe, halbe Rah, Segeltiefe, Flaggenhöhe, wie lebhaft sie schaukelt
const ART={kogge:{RAH:.7,HALB:.3,TIEF:.43,TOP:.88,leicht:1},schnigge:{RAH:.72,HALB:.315,TIEF:.47,TOP:.9,leicht:1.35}};
const FELD={rumpf:[0,0,1024,384],planke:[0,392,1024,128],deck:[0,528,480,480],segel:[488,528,480,480],weiss:[984,540,32,440]};
const mix=(a,b,t)=>a+(b-a)*t,klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),abs=Math.abs,pi=Math.PI;

/* Modelle: gemeinsame Werkzeuge, dann Rumpf und Aufbauten je Bauart */
function baue(art){const{RAH,HALB,TIEF,TOP}=ART[art],klein=art==="schnigge";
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
 const e=u=>abs(2*u-1),xReling=klein?u=>-.47+.94*u:u=>-.43+.89*u,xKiel=klein?u=>-.4+.76*u:u=>-.36+.67*u;
 const zReling=klein?u=>.104+.09*e(u)**2.2:u=>.1+.085*e(u)**2.3+(u>.5?.04*(2*u-1)**3:0),zKiel=klein?u=>-.055+.02*e(u)**3:u=>-.085+.012*e(u)**3,zDeck=klein?u=>.049+.066*e(u)**2.6:u=>.05+.075*e(u)**2.4;
 const breit=u=>{const q=u>.49?(u-.49)/.51:(.49-u)/.49;return klein?Math.max(.009,.138*(1-q**2.35)**.74):Math.max(.011,.166*(1-q**(u>.49?2.5:3))**.62)};
 const rumpf=(u,h,k,innen=0)=>{const w=h*pi/2,s=Math.sin(w),voll=mix(.5,1.05,e(u)**2.2),y=(breit(u)*Math.cos(w)**voll*(1-.07*s)+.006*(1-e(u)))-innen;return[mix(xReling(u),xKiel(u),s),k*Math.max(.007,y),mix(zReling(u),zKiel(u),s)]};
 const hBei=(u,z)=>Math.asin(klemm((zReling(u)-z)/(zReling(u)-zKiel(u)),0,1))/(pi/2);
 for(const k of[-1,1]){
  netz((u,h)=>rumpf(u,h,k),44,11,(u,h)=>uvIn("rumpf",u,Math.sin(h*pi/2)),(u,h)=>{const d=1.16-.3*h;return[d,d,d]});
  // Schanzkleid innen, Reling, Scheuerleiste
  netz((u,h)=>{const p=rumpf(u,h*hBei(u,zDeck(u)-.004),k,.009);return p},36,2,(u,h)=>uvIn("planke",u,.05+h*.38),(u,h)=>{const d=.86-.34*h;return[d,d,d]});
  const rel=(u,dy,dz)=>{const p=rumpf(u,0,k);return[p[0],k*Math.max(.003,abs(p[1])+dy),p[2]+dz]},hell=()=>[1.36,1.3,1.22];
  netz((u,q)=>rel(u,mix(-.0135,.0065,q),.006),40,1,(u,q)=>uvIn("planke",u,.56+q*.3),hell);
  netz((u,q)=>rel(u,.0065,mix(.006,-.007,q)),40,1,(u,q)=>uvIn("planke",u,.56+q*.3),()=>[1.15,1.06,.95]);
  netz((u,q)=>rel(u,-.0135,mix(.006,-.007,q)),40,1,(u,q)=>uvIn("planke",u,.56+q*.3),()=>[.9,.84,.76]);
  for(let i=0;i<30;i++){const a=.03+i*.0315,b=a+.0315,p=q=>{const r=rumpf(q,.2,k);r[1]+=k*.002;return r};rohr(p(a),p(b),.0042,.0042,4,[.8,.72,.64])}
  // Spanten innen
  for(let i=0;i<15;i++){const u=.17+i*.048,a=rumpf(u,0,k,.014),b=rumpf(u,hBei(u,zDeck(u)),k,.014);balken(b,a,.013,.01,[1,0,0],[.8,.76,.7])}
 }
 // Deck
 netz((u,q)=>{const z=zDeck(u),h=hBei(u,z),b=abs(rumpf(u,h,1,.006)[1]);return[rumpf(u,h,1)[0],mix(-b,b,q),z]},40,6,(u,q)=>uvIn("deck",u,mix(.5-breit(u)*3,.5+breit(u)*3,q)),(u,q)=>{const d=1.12-.4*abs(2*q-1)**4;return[d,d,d*.98]});
 const VORN=[.98,.9,.82],MAST=[1.2,1.06,.9],mit=[1,0,0,3],R=(y,z=RAH)=>[.021,y,z];
 const wanten=(h,n)=>{for(const k of[-1,1])for(let i=0;i<n;i++){const u=.32+i*.045,p=rumpf(u,0,k);p[1]+=k*.003;const o=[0,k*.008,h],m=[0,1,2].map(j=>mix(p[j],o[j],.09));tau(m,o,{c:TEER,r:.0023});tau([p[0],p[1],p[2]-.03],m,{c:HANF,r:.003});rohr([0,1,2].map(j=>mix(p[j],o[j],.075)),[0,1,2].map(j=>mix(p[j],o[j],.1)),.0062,.0062,6,[.3,.24,.19],{feld:"weiss",deckel:true})}};
 const kx0=-.462,kx1=-.212,kb=.112,kz=.214;
 if(!klein){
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
 for(const k of[-1,1])rohr(R(0),R(k*(HALB+.02)),.0098,.0058,8,MAST,{teilA:mit,deckel:true});
 for(let i=0;i<13;i++){const y=-HALB+.012+i*(HALB*2-.024)/12;rohr(R(y-.0025),R(y+.0025),.0118,.0118,6,HANF,{feld:"weiss",teilA:mit})}
 // Segel, Verformung im Shader
 netz((u,v)=>[.03,(u*2-1)*HALB,RAH-v*TIEF],22,18,(u,v)=>uvIn("segel",u,v),()=>[1,1,1],(u,v)=>[1,u*2-1,v,1]);
 // Flagge
 netz((u,v)=>[u*.16,0,TOP-v*.03],14,2,()=>uvIn("weiss",.5,.5),()=>[.62,.05,.06],(u,v)=>[0,u,v,2]);
 // Stehendes Gut: Wanten mit Jungfern, Stage
 if(!klein){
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
 const S=[],SI=[],n=48;for(const k of[-1,1]){const st=S.length/4;for(let i=0;i<=n;i++){const u=i/n,h=hBei(u,0),p=rumpf(u,h,k),q=rumpf(Math.min(1,u+.01),hBei(Math.min(1,u+.01),0),k),o=rumpf(Math.max(0,u-.01),hBei(Math.max(0,u-.01),0),k),tx=q[0]-o[0],ty=q[1]-o[1],l=Math.hypot(tx,ty)||1,nx=-ty/l*k,ny=tx/l*k,w=mix(.045,.105,(1-u)**1.5);
   for(const a of[0,1])S.push(p[0]+(a?nx*w-(1-u)*.05:-nx*.02),p[1]+(a?ny*w:-ny*.02),a,u*k)}
  for(let i=0;i<n;i++){const a=st+i*2;SI.push(a,a+1,a+3,a,a+3,a+2)}}
 {const st=S.length/4,m=16;for(let i=0;i<=m;i++)for(const k of[-1,0,1])S.push(-.33-i/m*.42,k*(.05+i/m*.07),k?1:.15,2+i/m);for(let i=0;i<m;i++)for(const j of[0,1]){const a=st+i*3+j;SI.push(a,a+1,a+4,a,a+4,a+3)}}
 return{P,N,T,C,M,I,S,SI}}

/* Shader */
const KOPF=`#version 300 es
precision highp float;`;
const FORM=`
uniform vec4 u_mass; // Rahhöhe, halbe Rah, Segeltiefe, Flaggenhöhe
uniform float u_kurs,u_rah,u_bauch,u_tuch,u_flat,u_t,u_rolle,u_stampf,u_hub,u_wind,u_dick;
layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec2 a_uv;layout(location=3)in vec3 a_c;layout(location=4)in vec4 a_m;
vec2 dreh(vec2 p,float w){float c=cos(w),s=sin(w);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 segel(float s,float t){float hoch=u_mass.z*mix(.1,1.,u_tuch),b=sin(3.1416*(.06+.86*t))*(1.-.72*s*s)*u_bauch;
 float f=u_flat*t*(sin(s*4.+t*6.-u_t*7.)*.011+sin(s*9.-t*5.-u_t*11.)*.005);
 b+=(1.-u_tuch)*(.018*sin(t*3.1416)+.006*sin(s*38.)*sin(t*3.1416));
 return vec3(.03+b+f,s*u_mass.y*mix(1.,.93,t)*(1.-abs(u_bauch)*.45*t),u_mass.x-t*hoch+.035*(1.-s*s)*t*u_tuch+abs(b)*.18*t);}
vec3 lage(vec3 p){p.xz=dreh(p.xz,u_stampf);p.yz=dreh(p.yz,u_rolle);p.z+=u_hub;p.xy=dreh(p.xy,u_kurs);return p;}
vec3 richt(vec3 n){n.xz=dreh(n.xz,u_stampf);n.yz=dreh(n.yz,u_rolle);n.xy=dreh(n.xy,u_kurs);return n;}
void form(out vec3 p,out vec3 n){p=a_p;n=a_n;float art=a_m.w;
 if(art==1.){float s=a_m.y,t=a_m.z,e=.02;p=segel(s,t);n=normalize(cross(segel(s+e,t)-segel(s-e,t),segel(s,t+e)-segel(s,t-e)));p.xy=dreh(p.xy,u_rah);n.xy=dreh(n.xy,u_rah);}
 else if(art==2.){float q=a_m.y,w=sin(q*8.-u_t*9.)*.016*q;vec2 d=vec2(cos(u_wind),sin(u_wind));p=vec3(d*q*.16+vec2(-d.y,d.x)*w,u_mass.w-.004-mix(a_m.z,.5,q*.85)*.034-q*q*.025);n=normalize(vec3(-d.y,d.x,.2)+vec3(d*cos(q*8.-u_t*9.)*.7,0.));}
 else if(art>=3.){n=a_n;p+=n*u_dick;if(a_m.x>0.){vec3 z=p;if(art==4.){z=segel(a_m.y,1.)+n*(.002+u_dick);}z.xy=dreh(z.xy,u_rah);p=z;n.xy=dreh(n.xy,u_rah);}}
 p=lage(p);n=richt(n);}
vec4 bild(vec3 p){return vec4(p.x/${BILD/2},(p.z*.8660-p.y*.5-${MITTE})/${BILD/2},-(p.y*.8660+p.z*.5)*.7,1.);}`;
const LICHT=(()=>{const l=[-.5,.42,.86],n=Math.hypot(...l);return l.map(v=>v/n)})(),LV=`const vec3 L=vec3(${LICHT.map(v=>v.toFixed(5))});`;
const LMAT=(()=>{const L=LICHT,r=[-L[1],L[0],0],n=Math.hypot(...r),x=r.map(v=>v/n),y=[L[1]*x[2]-L[2]*x[1],L[2]*x[0]-L[0]*x[2],L[0]*x[1]-L[1]*x[0]],v=a=>`vec3(${a.map(q=>q.toFixed(5))})`;return`vec3 sonne(vec3 p){p.z-=.33;return vec3(dot(p,${v(x)}),dot(p,${v(y)}),-dot(p,${v(L)}))/.85;}`})();
const WELLE=`float welle(vec2 p){return .006*sin(p.x*17.+u_t*2.1)+.005*sin(p.y*23.-u_t*1.7+p.x*6.);}`;
const Q={
 tiefe:[KOPF+FORM+LMAT+`void main(){vec3 p,n;form(p,n);gl_Position=vec4(sonne(p),1.);}`,KOPF+`void main(){}`],
 // Schatten auf dem Wasser
 wasser:[KOPF+FORM+LV+`out float v_z;void main(){vec3 p,n;form(p,n);v_z=p.z;p-=L*(p.z/L.z);gl_Position=bild(p);gl_Position.z=0.;}`,KOPF+`uniform float u_da;in float v_z;out vec4 o;void main(){if(v_z<0.)discard;o=vec4(0.,.02,.035,1.)*.34*u_da;}`],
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
 vec3 f=pow(texture(u_tex,v_uv).rgb,vec3(2.2));bool tuch=v_art==1.;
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
function rendere(art,z,n){const mod=modell(art),tex=texe[art],A=ART[art];
 if(cv.width!==n)cv.width=cv.height=n;
 const f=z.farbe?[1,3,5].map(k=>(parseInt(z.farbe.slice(k,k+2),16)/255)**2.2):null;
 const w={kurs:z.kurs,rah:z.rah,bauch:z.bauch,tuch:z.tuch,flat:z.flat,t:z.t%1000,rolle:z.rolle,stampf:z.stampf,hub:z.hub,wind:z.wind,dick:Math.max(0,.55*BILD/n-.0022),fahrt:z.fahrt,da:z.da};
 const an=k=>{const{p,u}=pr[k];gl.useProgram(p);for(const i in w)if(u["u_"+i])gl.uniform1f(u["u_"+i],w[i]);if(u.u_mass)gl.uniform4f(u.u_mass,A.RAH,A.HALB,A.TIEF,A.TOP);return u},mal=()=>gl.drawElements(gl.TRIANGLES,mod.n,gl.UNSIGNED_SHORT,0);
 gl.bindVertexArray(mod.va);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,schF);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);an("tiefe");mal();gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,n,n);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);an("wasser");mal();gl.disable(gl.STENCIL_TEST);
 gl.bindVertexArray(mod.vs);an("schaum");gl.drawElements(gl.TRIANGLES,mod.sn,gl.UNSIGNED_SHORT,0);
 gl.bindVertexArray(mod.va);gl.enable(gl.DEPTH_TEST);const u=an("schiff");gl.uniform4f(u.u_farbe,...(f||[1,1,1]),f?1:0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sch);gl.uniform1i(u.u_sch,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(u.u_tex,0);mal();gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);
 return cv}
function bereit(art){if(kaputt||!ART[art])return false;try{if(!texe[art]){const img=pic("schiffe/drei/"+art);if(!img.complete||!img.naturalWidth)return false;if(!gl)start();modell(art);textur(art,img)}return true}catch(e){kaputt=true;console.warn("3D-Schiff aus:",e.message);return false}}
const um=a=>{a%=2*pi;return a>pi?a-2*pi:a<-pi?a+2*pi:a},boden=a=>Math.atan2(Math.sin(a)*2,Math.cos(a));
// Bewegung aus Kurs, Fahrt und Wind. o: a (Kurs am Bildschirm), wind (wohin er weht), t, fahrt 0 bis 1, segel 0 bis 1, hp, tot (Sekunden seit dem Untergang), phase, ruhig, farbe. m merkt sich die Trägheit
function haltung(m,o,leicht=1){
 const kurs=boden(o.a),wr=um(boden(o.wind)-kurs),dt=klemm(o.t-(m.t??o.t),0,.1),neu=m.t==null;m.t=o.t;
 const raum=Math.cos(wr),ziel=klemm(wr*.5,-.95,.95),vor=Math.max(0,Math.cos(wr-ziel)),drall=neu||!dt?0:um(kurs-m.kurs)/dt;m.kurs=kurs;
 const zieh=(k,v,s)=>m[k]=neu?v:mix(m[k],v,1-Math.exp(-dt*s));
 zieh("rah",ziel,1.8);zieh("bauch",(raum<-.55?-.02:.03+.1*vor)*mix(.4,1,o.segel),2);zieh("tuch",o.segel,2.5);zieh("kraeng",Math.sin(wr)*.1*o.segel-klemm(drall*.09,-.13,.13),1.6);zieh("fahrt",klemm(o.fahrt,0,1),2);
 const w=o.ruhig?0:leicht,t=o.t,f=o.phase||0,wund=o.hp<40?(40-Math.max(0,o.hp))/40:0,q=o.tot?klemm(o.tot/3.4,0,1):0,s=q*q;
 return{kurs,rah:m.rah,bauch:m.bauch,tuch:m.tuch,flat:(o.ruhig?0:1)*(raum<-.55?1.6:.55),t:o.ruhig?0:t,wind:wr,fahrt:m.fahrt*(1-q),farbe:o.farbe,
  rolle:-m.kraeng+w*(Math.sin(t*1.25+f)*.05+Math.sin(t*.73+f*2)*.02)+wund*.17+s*1.15,stampf:w*(Math.sin(t*1.02+f*1.7)*.035+m.fahrt*.012*Math.sin(t*2.1+f))+wund*.03+s*.42,hub:w*Math.sin(t*1.4+f)*.007-wund*.028-s*.62,da:q>.85?(1-q)/.15:1}}
// Zeichnet auf c mit der Wasserlinie des Masts bei x, y. lang wie bei drehDraw. false: 5-Grad-Bild nehmen
function zeichne(c,art,m,o,x,y,lang){if(o.tot>3.4)return true;if(!bereit(art))return false;const M=c.getTransform(),q=lang*BILD,n=klemm(Math.ceil(q*Math.hypot(M.a,M.b)/64)*64,64,1536),k=rendere(art,haltung(m,o,ART[art].leicht),n);if(kaputt)return false;c.drawImage(k,x-q/2,y-q*(.5+MITTE/BILD),q,q);return true}
return{zeichne,bereit,BILD,MITTE,info:()=>({dreiecke:Object.fromEntries(Object.entries(mods).map(([k,m])=>[k,m.n/3])),kaputt})}})();
// Diese Bauart als 3D zeigen? Abschaltbar unter Seekarte
const DREIS=["kogge","schnigge"],dreiAn=n=>DREIS.includes(n)&&!S.layers?.flachShips;
