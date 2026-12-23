/* Rechenmeister: rechnet eine laufende Route mit den echten Marktregeln durch, sucht Verbesserungen und nimmt dafür Geld.
   Ohne DOM. Je Halt schreibt doStopX in r.prot mit, was nicht geklappt hat (rmMerk). rmSim spielt die Route im Kopf nach,
   rmPruef macht ein Angebot (s.rmA), rmKauf bezahlt es (s.rm), rmNimm trägt einen Rat in die Route ein.
   Lohn = rund das Dreifache des Mehrgewinns je Runde, je nach Monat und Schiff 20 % mehr oder weniger. */
const RMNAME="Magister Penning",RMRUNDEN=3,RMFRIST=30,RMKEEP=3,RMSICHER=.55; // RMSICHER: fremde Händler kaufen mit, echte Fahrten bringen im Schnitt nur gut die Hälfte des gerechneten Zugewinns
const rmSig=stops=>stops.map(x=>x.t).join();
// Fahrtenbuch: je Halt die letzten drei Besuche. kv = passte nicht ins Kontor, un = unverkauft, nk = nicht bekommen {Ware: [Menge, Grund]}
function rmMerk(r,i,o){const p=r.prot??={},l=p[i]??=[];l.unshift(o);if(l.length>RMKEEP)l.length=RMKEEP}

// Die Route im Kopf: R Runden, gemessen ab Runde W. Gibt den mittleren Gewinn aus Verkäufen je Runde. Die Bestände der Städte werden danach zurückgesetzt.
function rmSim(s,stops,R=6,W=3,eta0={}){
 const ms=members(s),cap=sum(ms.map(room)),sp=eff(s),dc=capDeal(s),old=new Map(),last=new Map(),nat=new Map();
 const akt=stops.filter(x=>(x.halt||"normal")==="normal"&&!zuTief(s,x.t));if(akt.length<2)return 0;
 const H=G.map((_,g)=>sum(ms.map(m=>m.hold[g]))),P=G.map((_,g)=>sum(ms.map(m=>m.paid[g]))),K={},KN={};let day=0,win=0,used=sum(H.map((n,g)=>n*BULK[g])),bind=0;
 // nz = nächste andere Stadt je Halt. Beim Einkauf auf „auto“ zählt deren zuletzt gesehener Preis, nur diese Preise merkt er sich (KNG: Stadt → Waren)
 const NZ=akt.map((x,i)=>{for(let j=1;j<akt.length;j++){const y=akt[(i+j)%akt.length];if(y.t!==x.t)return y.t}return x.t}),KNG={},da=new Set(),WG=new Set(akt.flatMap(x=>x.items.map(o=>o.g)));
 akt.forEach((x,i)=>{for(const o of x.items)if(o.k>=0)(KNG[NZ[i]]??=new Set()).add(o.g)});
 const st=(t,g)=>{const q=t*NG+g;if(!old.has(q)){old.set(q,S.stock[t][g]);last.set(q,0);nat.set(q,natural(t,g))}const d=day-last.get(q);if(d>0){const n=nat.get(q);S.stock[t][g]=n+(S.stock[t][g]-n)*.92**d;last.set(q,day)}return S.stock[t][g]};
 const kon=t=>{const k=S.kon[t];if(!k)return null;let c=K[t];if(!c){c=K[t]={h:[...k.hold],p:[...k.paid],fr:space(k),f:null,d:0,k};const f={};G.forEach((_,g)=>{if(!k.biz[g])return;const n=bizStats(k,g).now/7;f[g]=(f[g]||0)+n;for(const[i,q]of NEED[g]||[])f[i]=(f[i]||0)-n*q});c.f=f}
  const d=day-c.d;if(d>0){c.d=day;for(const g in c.f){const v=Math.max(-c.h[g],Math.min(c.f[g]*d,Math.max(0,c.fr)/BULK[g]));if(v<0&&c.h[g]>0)c.p[g]*=1+v/c.h[g];else c.p[g]+=v*G[g][1]*.6;c.h[g]+=v;c.fr-=v*BULK[g]}}return c};
 // n > 0 vom Schiff ins Kontor, n < 0 zurück
 const um=(c,g,n)=>{const q=n>0?Math.min(n,H[g],Math.floor(c.fr/BULK[g])):Math.min(-n,Math.floor(c.h[g]),Math.floor((cap-used)/BULK[g]));if(!(q>0))return;
  if(n>0){const v=P[g]/H[g]*q;H[g]-=q;P[g]-=v;c.h[g]+=q;c.p[g]+=v;c.fr-=q*BULK[g];used-=q*BULK[g]}else{const v=c.p[g]/c.h[g]*q;H[g]+=q;P[g]+=v;c.h[g]-=q;c.p[g]-=v;c.fr+=q*BULK[g];used+=q*BULK[g]}};
 const kauf=(t,g,n,ok)=>{let m=Math.min(n,Math.floor((cap-used)/BULK[g])),a=Math.max(1,Math.ceil(m/8));st(t,g);while(m>0){a=Math.min(a,m);const s0=S.stock[t][g];if(s0<a){if(a>1){a=a>>1;continue}break}S.stock[t][g]=s0-(a-1)/2;const p=buyP(t,g);if(!ok(p)){S.stock[t][g]=s0;if(a>1){a=a>>1;continue}break}S.stock[t][g]=s0-a;H[g]+=a;P[g]+=a*p*dc;used+=a*BULK[g];m-=a}};
 const verk=(t,g,n,ok)=>{let m=Math.min(n,H[g]),a=Math.max(1,Math.ceil(m/8)),q=0;st(t,g);while(m>0){a=Math.min(a,m);const s0=S.stock[t][g];S.stock[t][g]=s0+(a-1)/2;const p=sellP(t,g);if(!ok(p)){S.stock[t][g]=s0;if(a>1){a=a>>1;continue}break}const e=sellX(t,g,s),c=P[g]/H[g];S.stock[t][g]=s0+a;win+=a*(e-c);P[g]-=a*c;H[g]-=a;used-=a*BULK[g];m-=a;q+=a}return q};
 const geb=()=>sum(P)+sum(Object.values(K).map(c=>sum(c.p)));
 HMERK={};try{for(let r=0;r<R;r++){if(r===W){win=0;bind=geb()}
  for(let i=0;i<akt.length;i++){const x=akt[i],nx=akt[(i+1)%akt.length],t=x.t,nz=NZ[i],c=kon(t),gp=1+(x.gew||0)/100,sold=new Set(),its=x.items;
   for(const o of its){const g=o.g,b=Math.max(0,o.n);if(c&&o.l>=0)um(c,g,Math.min(H[g],o.l-c.h[g]));if(o.v>=0&&H[g]>b){const e=P[g]/H[g];if(verk(t,g,Math.min(H[g]-b,o.m>=0?o.m:1e6),p=>o.v>0?p>=o.v:p>=e*gp))sold.add(g)}if(c&&o.l===-2&&H[g]>b)um(c,g,Math.min(H[g]-b,o.v<0&&o.m>=0?o.m:1e6))}
   if(x.rest!==false)for(let g=0;g<NG;g++)if(H[g]>0&&!its.some(o=>o.g===g)){const e=P[g]/H[g];verk(t,g,H[g],p=>p>=e*gp)}
   if(x.ab&&c)for(let g=0;g<NG;g++)if(H[g]>0){const o=its.find(o=>o.g===g),b=o?Math.max(0,o.n):0;if(H[g]>b&&!(o?.m>=0))um(c,g,H[g]-b)}
   for(const o of its){const g=o.g,ziel=o.n>=0?o.n:o.k>=0||o.v<0&&o.l>=0?1e6:0;if(c&&(o.l>=0||o.l===-2&&o.n>=0)){const q=Math.min(ziel-H[g],Math.floor(c.h[g]-Math.max(0,o.l,bleibt(c.k,g))));if(q>0)um(c,g,-q)}
    if(o.k>=0&&!sold.has(g)){const f=c&&o.l>=0?Math.max(0,o.l-c.h[g]):0,kp=(KN[nz]?.[g]??S.known[nz].p[g])*.92;kauf(t,g,ziel-H[g]+f,p=>o.k>0?p<=o.k:nz===t||p<kp);if(f)um(c,g,Math.min(f,H[g]))}}
   if(!da.has(t)){da.add(t);for(const g of WG)st(t,g)}if(KNG[t]){const kn=KN[t]??={};for(const g of KNG[t]){st(t,g);kn[g]=sellP(t,g)}}
   if(nx.t!==t)day+=(eta0[t+"-"+nx.t]??=eta(t,nx.t,sp))}}
  // Ware, die sich Runde für Runde ansammelt, ist totes Geld
  return(win-.25*Math.max(0,geb()-bind))/(R-W)}
 finally{HMERK=null;for(const[q,v]of old)S.stock[q/NG|0][q%NG]=v}}

const rmKopie=stops=>stops.map(x=>({...x,halt:x.halt||"normal",rest:x.rest!==false,items:(x.items?rWaren(x.items):[]).map(o=>({...o}))}));
// Ein Rat besteht aus kleinen Änderungen: [Halt, Ware, neue Werte] (null streicht die Zeile) oder [Halt, "gew", %]
function rmEin(stops,ed){for(const[i,g,w]of ed){const x=stops[i];if(!x)continue;if(g==="gew"){x.gew=w;continue}const j=x.items.findIndex(o=>o.g===g);if(w===null){if(j>=0)x.items.splice(j,1);continue}if(j>=0)Object.assign(x.items[j],w);else x.items.push({g,a:"w",k:-1,v:-1,l:-1,n:-1,p:0,...w})}return stops}
// Alles, was er ausprobiert. Was ins Kontor soll, rührt er nicht an, das hat der Spieler so gewollt
function rmProben(s,stops,cap){const V=[],N=g=>G[g][0],O=t=>T[t][0],ok=x=>x.halt==="normal"&&!zuTief(s,x.t),kommt=new Set();
 for(const x of stops)for(const o of x.items)if(o.k>=0||o.v<0&&(o.l>=0||o.l===-2&&o.n>0))kommt.add(o.g);
 stops.forEach((x,i)=>{if(!ok(x))return;const t=x.t;
  for(const o of x.items){const g=o.g,mx=Math.floor(cap/BULK[g]);
   if(o.k>=0){const jetzt=o.n>=0?o.n:mx;for(const n of[15,30,50,80,120,180])if(n<mx*.95&&Math.abs(n-jetzt)>jetzt*.15)V.push({ed:[[i,g,{n}]],tx:n<jetzt?`In ${O(t)} nur ${n} ${N(g)} an Bord nehmen${o.n>=0?` statt ${o.n}`:""}. Mehr drückt dir den Verkaufspreis oder nimmt Platz weg.`:`In ${O(t)} mehr ${N(g)} mitnehmen: ${n} statt ${o.n}.`});
    if(o.n>=0&&o.n<mx*.9)V.push({ed:[[i,g,{n:-1}]],tx:`In ${O(t)} ${N(g)} laden, bis das Schiff voll ist, nicht nur ${o.n}.`});
    if(o.k>0)for(const f of[1.2,.85]){const k=Math.max(1,Math.round(o.k*f));if(k!==o.k)V.push({ed:[[i,g,{k}]],tx:`${N(g)} in ${O(t)} bis ${k} Taler kaufen statt bis ${o.k}.`})}
    V.push({ed:[[i,g,o.v>=0||o.l!==-1?{k:-1}:null]],tx:`${N(g)} in ${O(t)} nicht mehr kaufen. Das bringt unterwegs zu wenig.`})}
   if(o.v>0)for(const f of[.8,1.2]){const v=Math.max(1,Math.round(o.v*f));V.push({ed:[[i,g,{v}]],tx:`${N(g)} in ${O(t)} ab ${v} Taler verkaufen statt ab ${o.v}.`})}}
  for(const g of kommt)if(!x.items.some(o=>o.g===g)&&x.rest)for(const n of[20,40])V.push({ed:[[i,g,{v:0,n}]],tx:`In ${O(t)} nicht alles ${N(g)} verkaufen, ${n} für den nächsten Markt an Bord lassen.`});
  for(const w of[0,5,10,20,30])if(w!==(x.gew||0))V.push({ed:[[i,"gew",w]],tx:`In ${O(t)} schon ab ${w} % Gewinn verkaufen statt ab ${x.gew||0} %.`.replace("schon ab",w>(x.gew||0)?"erst ab":"schon ab")})});
 // Neue Waren: hier billig, an einem anderen Halt teuer
 const neu=[];stops.forEach((x,i)=>{if(!ok(x))return;stops.forEach((y,j)=>{if(i===j||x.t===y.t||!ok(y))return;for(let g=0;g<NG;g++){if(x.items.some(o=>o.g===g)||kommt.has(g))continue;const a=buyP(x.t,g),b=sellP(y.t,g);if(b<a*1.15||S.stock[x.t][g]<15)continue;neu.push({i,j,g,a,b,w:(b-a)*Math.min(cap*.4/BULK[g],S.stock[x.t][g]*.4,G[g][2]*.4)})}})});
 neu.sort((p,q)=>q.w-p.w);for(const{i,j,g,a,b}of neu.slice(0,10)){const k=Math.max(Math.round(a*1.05),Math.round(b*.87)),y=stops[j],vk=y.items.some(o=>o.g===g&&o.v>=0)||y.rest&&!y.items.some(o=>o.g===g)?[]:[[j,g,{v:0}]];
  for(const n of[25,60,120])if(n*BULK[g]<cap*.95)V.push({ed:[[i,g,{k,n}],...vk],tx:`Neu: in ${O(stops[i].t)} bis zu ${n} ${N(g)} kaufen, höchstens ${k} Taler, und in ${O(y.t)} verkaufen.`})}
 return V}
// Sucht nacheinander die besten Änderungen, jede baut auf den vorigen auf. Als Generator, damit die Oberfläche in Häppchen rechnen kann (rmRechne in panels.js): ein yield je Probe
function rmSuche(s,max){const g=rmSucheG(s,max);let r;do r=g.next();while(!r.done);return r.value}
function*rmSucheG(s,max=6){const cap=sum(members(s).map(room)),e={};let stops=rmKopie(s.route.stops),base=rmSim(s,stops,6,3,e);const tips=[],b0=base,grenze=Math.max(15,Math.abs(base)*.015);let V=rmProben(s,stops,cap),erst=true;
 while(tips.length<max&&V.length){for(const v of V){v.w=rmSim(s,rmEin(rmKopie(stops),v.ed),6,3,e)-base;yield}V=V.filter(v=>v.w>grenze*.3).sort((a,b)=>b.w-a.w);const b=V[0];if(!b||b.w<grenze)break;
  tips.push({tx:b.tx,ed:b.ed,win:Math.round(b.w*RMSICHER)});rmEin(stops,b.ed);base+=b.w;const weg=new Set(b.ed.map(x=>x[0]+":"+x[1]));V=V.filter(v=>v!==b&&!v.ed.some(x=>weg.has(x[0]+":"+x[1]))).slice(0,12)}
 return{tips,win:Math.round((base-b0)*RMSICHER),lap:Math.round(b0)}}

// Was ihm im Fahrtenbuch auffällt, je Stadt
function rmInfo(s){const r=s.route,cap=sum(members(s).map(room)),L=[];r.stops.forEach((x,i)=>{const p=r.prot?.[i],a=[],k=S.kon[x.t];if(!p?.length)return;const sam=f=>{const m={};for(const v of p)for(const g in v[f]||{}){const q=v[f][g],[n,w]=Array.isArray(q)?q:[q];(m[g]??=[0,w])[0]+=n/p.length;m[g][1]=w}return Object.entries(m).filter(q=>q[1][0]>=1).map(([g,[n,w]])=>[+g,Math.round(n),w])};
  const li=q=>q.map(([g,n])=>`${n} ${G[g][0]}`).join(", "),kv=sam("kv"),un=sam("un"),nk=sam("nk"),fr=sum(p.map(v=>v.fr))/p.length;
  if(kv.length)a.push(["warn",`Kontor voll: ${li(kv)} passten zuletzt nicht mehr hinein.${k&&k.cap<STOREMAX?` Lager ausbauen kostet ${storeCost(k)} Taler.`:""}`]);
  else if(k&&space(k)<k.cap*.08)a.push(["warn",`Das Kontor ist fast voll (${Math.round(load(k))} von ${k.cap}).`]);
  if(un.length)a.push(["warn",`Zu viel dabei: ${li(un)} blieben unverkauft an Bord, der Preis war zu niedrig.`]);
  const g=w=>nk.filter(q=>q[2]===w);
  if(g("platz").length)a.push(["warn",`Kein Platz mehr an Bord für ${li(g("platz"))}.`]);
  if(g("teuer").length)a.push(["",`Zu teuer beim Einkauf: ${g("teuer").map(q=>G[q[0]][0]).join(", ")}.`]);
  if(g("leer").length)a.push(["",`Der Markt gab nicht genug her: ${g("leer").map(q=>G[q[0]][0]).join(", ")}.`]);
  if(g("geld").length)a.push(["warn",`Das Geld reichte nicht für ${li(g("geld"))}.`]);
  if(fr>cap*.25)a.push(["",`Das Schiff läuft hier mit ${Math.round(fr/cap*100)} % leerem Laderaum aus, da passen noch etwa ${Math.floor(fr)} Fass hinein.`]);
  if(!a.length)a.push(["ok","Hier läuft es rund."]);L.push({t:x.t,a})});return L}

function rmWhy(s){const r=s?.route;if(!r)return"Das Schiff fährt keine Route.";if(!r.stops.every(x=>x.items))return"Für alte Routen einmal „Route ändern“ antippen und neu starten, dann kann er rechnen.";if(!(r.laps>=1))return"Fahr erst eine ganze Runde, dann hat er Zahlen zum Rechnen.";return""}
// Angebot s.rmA = {d Tag, sig, price, win, lap, tips, info}: gilt RMFRIST Tage oder bis sich die Route ändert, danach macht er ein neues.
// Jede Rechnung wird bezahlt, bevor man sie sieht. Bezahlt liegt sie in s.rm. Ist kaum etwas zu holen, nimmt er nur den Grundlohn.
const rmStand=s=>JSON.stringify(s.route.stops.map(x=>[x.t,x.halt,x.rest,x.gew,x.ab,x.items])),rmFrist=s=>s.rmA?Math.max(0,RMFRIST-(Math.floor(S.t)-s.rmA.d)):0;
const rmGilt=s=>!!s.rmA&&!!s.route&&rmFrist(s)>0&&s.rmA.sig===rmStand(s);
// Von der Oberfläche schon in Ruhe gerechnet: {id, sig, d, a}. Passt es noch, muss rmPruef nicht selbst suchen
let rmFertig=null;
function rmPruef(id){const s=byId(id),w=s?rmWhy(s):"Kein Schiff.";if(w)return w;if(rmGilt(s))return"ok";const F=rmFertig,a=F&&F.id===id&&F.sig===rmStand(s)&&F.d===Math.floor(S.t)?F.a:rmSuche(s),f=.8+((s.id*7919+Math.floor(S.t)*104729)%41)/100,grund=Math.max(100,a.lap*.4);
 s.rmA={d:Math.floor(S.t),sig:rmStand(s),price:Math.round(Math.max(grund,a.win*RMRUNDEN*f)/10)*10,win:a.win,lap:a.lap,tips:a.tips,info:rmInfo(s)};return"ok"}
function rmKauf(id){const s=byId(id),a=s?.rmA;if(!a)return"Kein Angebot.";if(!rmGilt(s))return"Die Route hat sich geändert, er macht dir ein neues Angebot.";if(S.gold<a.price)return`Er verlangt ${a.price} Taler, so viel hast du nicht.`;
 postGold("Rechenmeister",-a.price);const l=s.route.lapL||[];s.rm={d:Math.floor(S.t),sig:rmSig(s.route.stops),price:a.price,win:a.win,tips:a.tips,info:rmInfo(s),ok:1,base:l.length?Math.round(sum(l)/l.length):a.lap,n:-1,sum:0};delete s.rmA;return"ok"}
// i = Nummer des Rats, -1 = alle, die noch offen sind
function rmNimm(id,i){const s=byId(id),m=s?.rm;if(!m?.ok)return"Kein Rat da.";if(!s.route||rmSig(s.route.stops)!==m.sig)return"Die Route hat sich geändert. Lass ihn neu rechnen.";
 s.route.stops=rmKopie(s.route.stops);m.tips.forEach((t,j)=>{if(t.done||i>=0&&j!==i)return;rmEin(s.route.stops,t.ed);t.done=1});return"ok"}
// Nach jeder Runde: hat sich sein Rat gelohnt? Die angefangene Runde zählt nicht
function rmRunde(s,lap){const r=s.route,l=r.lapL??=[];l.unshift(lap);if(l.length>3)l.length=3;const m=s.rm;if(m?.ok&&m.base!=null){m.n++;if(m.n>0)m.sum+=lap}}
// Ware, die eine Route einkauft, die sich aber im Kontor sammelt, weil sie dort niemand abholt oder verkauft: [[Stadt, [[Ware, Menge, Einkauf], …]], …]
function routeLiegt(r){const st=r.stops,aus=[];for(const t of new Set(st.map(x=>x.t))){const k=S.kon[t];if(!k)continue;const W=[];
  G.forEach((_,g)=>{const q=Math.floor(k.hold[g]-bleibt(k,g)),w=q>0?k.paid[g]/k.hold[g]*q:0,m=k.mgr?.[g]?.[0]||0;
   if(w<200||m===1||m===3||!st.some(x=>x.items?.some(o=>o.g===g&&o.k>=0))||st.some(x=>x.t===t&&x.items?.some(o=>o.g===g&&o.l>=0&&o.k<0&&o.v<0)))return;W.push([g,q,w])});
  if(W.length)aus.push([t,W.sort((a,b)=>b[2]-a[2])])}return aus}
