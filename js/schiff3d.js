// Echte 3D-Schiffe (WebGL2, ohne Bibliothek): Kogge, Schnigge, Holk und Kraweel, im Seegefecht (warDrei) und im Hafen (hafen.js). Texturen aus werkzeug/schiffe3d/<name>_textur.py.
// Neue Bauart: Maße in ART, Rumpfform und Aufbauten in baue(), Textur, dann in DREIS eintragen.
// Modell: x zum Bug, y nach Steuerbord, z nach oben, Wasserlinie z = 0, Schiffslänge 1. Blick wie überall: 30 Grad von oben, ohne Perspektive.
// Geht etwas nicht (kein WebGL2, Bild fehlt), liefert zeichne false und das Spiel nimmt die 5-Grad-Bilder.
const SCHIFF3D=(()=>{
const BILD=1.56,MITTE=.31; // Bildausschnitt, Bildmitte über dem Wasser (für alle gleich)
// Je Bauart: R Rahsegel [Höhe der Rah, halbe Rah, Segeltiefe, Mast x, Breite unten zu oben], L Lateinsegel [vorn x z, hinten oben x z, hinten unten x z, Mast x], TOP Flagge z, FX Flagge x, wie lebhaft sie schaukelt
const ART={kogge:{R:[[.7,.3,.43,0,.93]],TOP:.88,FX:0,leicht:1},schnigge:{R:[[.72,.315,.47,0,.93]],TOP:.9,FX:0,leicht:1.35},
 holk:{R:[[.71,.315,.4,.07,.92],[.58,.185,.25,-.33,.92]],TOP:.98,FX:.07,leicht:.85},
 kraweel:{R:[[.64,.29,.4,0,.93],[.93,.185,.25,0,1.4],[.54,.2,.32,.285,.95],[.755,.125,.185,.285,1.4]],L:[-.2,.36,-.5,.77,-.53,.4,-.335],TOP:1.12,FX:0,leicht:.8}};
// Rumpf der neueren Bauarten: Reling, Kiel, halbe Breite, Decks [von u, bis u, Höhe], Stelle im Rumpfbild
const st=(x,w=.03)=>{const t=Math.max(0,Math.min(1,x/w+.5));return t*t*(3-2*t)},ee=u=>Math.abs(2*u-1);
const RUMPF={holk:{xR:u=>-.445+.91*u,xK:u=>-.36+.69*u,zR:u=>.132+.095*ee(u)**2.3+(u>.5?.02*(2*u-1)**3:0),zK:u=>-.09+.012*ee(u)**3,b:u=>{const q=u>.47?(u-.47)/.53:(.47-u)/.47;return Math.max(.011,.172*(1-q**(u>.47?2.7:3.2))**.6)},decks:[[0,1,u=>.07+.075*ee(u)**2.4]],bild:u=>u},
 kraweel:{xR:u=>-.465+.91*u,xK:u=>-.37+.7*u,zR:u=>.118+.075*Math.max(0,(u-.7)/.3)**1.7+.078*st(.365-u)+.05*st(.165-u)+.02*Math.max(0,.36-u),zK:u=>-.088+.01*ee(u)**3,b:u=>{const q=u>.5?(u-.5)/.5:(.5-u)/.5;return Math.max(.01,u>.5?.152*(1-q**2.4)**.66:.152*(1-.45*q**2.3))},
  decks:[[.355,1,u=>.062+.06*Math.max(0,(u-.7)/.3)**2],[.155,.355,()=>.148],[0,.155,()=>.226]],bild:u=>u<.165?u/.165*.105:u<.365?.105+(u-.165)/.2*.241:.346+(u-.365)/.635*.654,heck:1}};
const FELD={rumpf:[0,0,1024,384],planke:[0,392,1024,128],deck:[0,528,480,480],segel:[488,528,480,480],weiss:[984,540,32,440]};
const mix=(a,b,t)=>a+(b-a)*t,klemm=(v,a,b)=>Math.max(a,Math.min(b,v)),abs=Math.abs,pi=Math.PI;

/* Modelle: gemeinsame Werkzeuge, dann Rumpf und Aufbauten je Bauart */
function baue(art){const{TOP,FX}=ART[art],[RAH,HALB,TIEF]=ART[art].R[0],klein=art==="schnigge",F=RUMPF[art];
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
 for(const[ua,ub,zf]of F?F.decks:[[0,1,zDeck]])netz((a,q)=>{const u=mix(ua,ub,a),z=zf(u),h=hBei(u,z),b=abs(rumpf(u,h,1,.006)[1]);return[rumpf(u,h,1)[0],mix(-b,b,q),z]},ub-ua<1?22:40,6,(a,q)=>{const u=mix(ua,ub,a);return uvIn("deck",u,mix(.5-breit(u)*3,.5+breit(u)*3,q))},(u,q)=>{const d=1.12-.4*abs(2*q-1)**4;return[d,d,d*.98]});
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
 if(art==="holk"){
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
 const L=ART[art].L,lt=[1,0,0,6],a=[L[0],0,L[1]],b=[L[2],0,L[3]],ly=t=>[mix(a[0],b[0],t),.012,mix(a[2],b[2],t)];rohr(ly(-.05),ly(.5),.0055,.0085,8,MAST,{teilA:lt,deckel:true});rohr(ly(.5),ly(1.06),.0085,.0042,8,MAST,{teilA:lt,deckel:true});for(let i=0;i<14;i++)rohr(ly(i/13.4+.01),ly(i/13.4+.018),.0098,.0098,6,HANF,{feld:"weiss",teilA:lt});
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
 ART[art].R.forEach(([z,h,t,x],i)=>netz((u,v)=>[x+.03,(u*2-1)*h,z-v*t],22,18,(u,v)=>uvIn("segel",u,v),()=>[1,1,1],(u,v)=>[i+1,u*2-1,v,1]));
 // Flagge
 netz((u,v)=>[FX+u*.16,0,TOP-v*.03],14,2,()=>uvIn("weiss",.5,.5),()=>[.62,.05,.06],(u,v)=>[0,u,v,2]);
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
 const S=[],SI=[],n=48;for(const k of[-1,1]){const st=S.length/4;for(let i=0;i<=n;i++){const u=i/n,h=hBei(u,0),p=rumpf(u,h,k),q=rumpf(Math.min(1,u+.01),hBei(Math.min(1,u+.01),0),k),o=rumpf(Math.max(0,u-.01),hBei(Math.max(0,u-.01),0),k),tx=q[0]-o[0],ty=q[1]-o[1],l=Math.hypot(tx,ty)||1,nx=-ty/l*k,ny=tx/l*k,w=mix(.045,.105,(1-u)**1.5);
   for(const a of[0,1])S.push(p[0]+(a?nx*w-(1-u)*.05:-nx*.02),p[1]+(a?ny*w:-ny*.02),a,u*k)}
  for(let i=0;i<n;i++){const a=st+i*2;SI.push(a,a+1,a+3,a,a+3,a+2)}}
 {const st=S.length/4,m=16;for(let i=0;i<=m;i++)for(const k of[-1,0,1])S.push(-.33-i/m*.42,k*(.05+i/m*.07),k?1:.15,2+i/m);for(let i=0;i<m;i++)for(const j of[0,1]){const a=st+i*3+j;SI.push(a,a+1,a+4,a,a+4,a+3)}}
 return{P,N,T,C,M,I,S,SI}}

/* Shader */
const KOPF=`#version 300 es
precision highp float;`;
const FORM=`
uniform vec4 u_seg[5]; // je Rahsegel: Rahhöhe, halbe Rah, Segeltiefe, Mast x
uniform float u_fuss[5];uniform vec2 u_top;uniform vec4 u_lat,u_latb; // Lateinsegel: vorn, hinten oben | hinten unten, Mast x
uniform float u_kurs,u_rah,u_bauch,u_tuch,u_flat,u_t,u_rolle,u_stampf,u_hub,u_wind,u_dick;
layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec2 a_uv;layout(location=3)in vec3 a_c;layout(location=4)in vec4 a_m;
vec2 dreh(vec2 p,float w){float c=cos(w),s=sin(w);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec3 segel(int i,float s,float t){vec4 g=u_seg[i];float hoch=g.z*mix(.1,1.,u_tuch),b=sin(3.1416*(.06+.86*t))*(1.-.72*s*s)*u_bauch*min(1.,g.z/.43);
 float f=u_flat*t*(sin(s*4.+t*6.-u_t*7.)*.011+sin(s*9.-t*5.-u_t*11.)*.005);
 b+=(1.-u_tuch)*(.018*sin(t*3.1416)+.006*sin(s*38.)*sin(t*3.1416));
 return vec3(.03+b+f,s*g.y*mix(1.,u_fuss[i],t)*(1.-abs(u_bauch)*.45*t),g.x-t*hoch+.035*(1.-s*s)*t*u_tuch+abs(b)*.18*t);}
vec3 latein(float s,float t){vec2 y=mix(u_lat.xy,u_lat.zw,s),f=mix(u_lat.xy,u_latb.xy,s);t*=mix(.1,1.,u_tuch);vec2 q=mix(y,f,t);float seite=clamp(sin(u_wind)*3.,-1.,1.);
 return vec3(q.x,(sin(3.1416*(.04+.8*t))*sin(3.1416*min(1.,s*.85+.1))*abs(u_bauch)*.75+u_flat*t*s*sin(s*5.+t*4.-u_t*7.)*.007)*seite+.004*seite,q.y);}
vec3 lage(vec3 p){p.xz=dreh(p.xz,u_stampf);p.yz=dreh(p.yz,u_rolle);p.z+=u_hub;p.xy=dreh(p.xy,u_kurs);return p;}
vec3 richt(vec3 n){n.xz=dreh(n.xz,u_stampf);n.yz=dreh(n.yz,u_rolle);n.xy=dreh(n.xy,u_kurs);return n;}
void form(out vec3 p,out vec3 n){p=a_p;n=a_n;float art=a_m.w;
 if(art==1.){float s=a_m.y,t=a_m.z,e=.02;int i=int(a_m.x+.5)-1;p=segel(i,s,t);n=normalize(cross(segel(i,s+e,t)-segel(i,s-e,t),segel(i,s,t+e)-segel(i,s,t-e)));p.xy=dreh(p.xy,u_rah);p.x+=u_seg[i].w;n.xy=dreh(n.xy,u_rah);}
 else if(art==2.){float q=a_m.y,w=sin(q*8.-u_t*9.)*.016*q;vec2 d=vec2(cos(u_wind),sin(u_wind));p=vec3(d*q*.16+vec2(-d.y,d.x)*w,u_top.x-.004-mix(a_m.z,.5,q*.85)*.034-q*q*.025);n=normalize(vec3(-d.y,d.x,.2)+vec3(d*cos(q*8.-u_t*9.)*.7,0.));p.x+=u_top.y;}
 else if(art==5.){float s=a_m.y,t=a_m.z,e=.02;s=max(s,.03);p=latein(s,t);n=normalize(cross(latein(s+e,t)-latein(s-e,t),latein(s,t+e)-latein(s,t-e)));float w=u_rah*.35;p.x-=u_latb.z;p.xy=dreh(p.xy,w);p.x+=u_latb.z;n.xy=dreh(n.xy,w);}
 else if(art>=6.){n=a_n;p+=n*u_dick;if(a_m.x>0.){vec3 z=p;if(art==7.)z=latein(1.,1.)+n*(.002+u_dick);float w=u_rah*.35;z.x-=u_latb.z;z.xy=dreh(z.xy,w);z.x+=u_latb.z;p=z;n.xy=dreh(n.xy,w);}}
 else if(art>=3.){n=a_n;p+=n*u_dick;if(a_m.x>0.){int i=int(a_m.x+.5)-1;float X=u_seg[i].w;vec3 z=p;z.x-=X;if(art==4.){z=segel(i,a_m.y,1.)+n*(.002+u_dick);}z.xy=dreh(z.xy,u_rah);z.x+=X;p=z;n.xy=dreh(n.xy,u_rah);}}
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
 vec3 f=pow(texture(u_tex,v_uv).rgb,vec3(2.2));bool tuch=v_art==1.||v_art==5.;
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
function rendere(art,z,n){const mod=modell(art),tex=texe[art],A=ART[art],L=A.L||[0,0,0,0,0,0,0];A.seg??=new Float32Array(20).map((_,i)=>A.R[i>>2]?.[i%4]||0);A.fuss??=new Float32Array(5).map((_,i)=>A.R[i]?.[4]||1);
 if(cv.width!==n)cv.width=cv.height=n;
 const f=z.farbe?[1,3,5].map(k=>(parseInt(z.farbe.slice(k,k+2),16)/255)**2.2):null;
 const w={kurs:z.kurs,rah:z.rah,bauch:z.bauch,tuch:z.tuch,flat:z.flat,t:z.t%1000,rolle:z.rolle,stampf:z.stampf,hub:z.hub,wind:z.wind,dick:Math.max(0,.55*BILD/n-.0022),fahrt:z.fahrt,da:z.da};
 const an=k=>{const{p,u}=pr[k];gl.useProgram(p);for(const i in w)if(u["u_"+i])gl.uniform1f(u["u_"+i],w[i]);if(u["u_seg[0]"])gl.uniform4fv(u["u_seg[0]"],A.seg);if(u["u_fuss[0]"])gl.uniform1fv(u["u_fuss[0]"],A.fuss);if(u.u_top)gl.uniform2f(u.u_top,A.TOP,A.FX);if(u.u_lat){gl.uniform4f(u.u_lat,...L.slice(0,4));gl.uniform4f(u.u_latb,L[4],L[5],L[6],0)}return u},mal=()=>gl.drawElements(gl.TRIANGLES,mod.n,gl.UNSIGNED_SHORT,0);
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
const DREIS=["kogge","schnigge","holk","kraweel"],dreiAn=n=>DREIS.includes(n)&&!S.layers?.flachShips;
