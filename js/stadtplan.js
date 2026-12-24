// Stadtplan ohne DOM: feste Viertel statt Zufall. Zeichnung in city.js, Umbau durch den Spieler über cmd("stadtUmbau").
// Raster 26 × 26 (große Städte mehr, auch mit negativen Nummern), Spalte i nach rechts unten, Zeile j nach links unten (so weit die Stadt nicht gedreht ist, siehe BLICK). Gerechnet wird mit u (Spalte ab der Hauptstraße) und d (Reihen ab dem Kai).
// Alle Plätze sind fest: Wächst die Stadt, rückt nur die Mauer weiter, nichts springt.
const seeded=n=>()=>(n=n*16807%2147483647)/2147483647,pick2=(r,a)=>a[Math.floor(r()*a.length)];
// Bilder für Bürgerhäuser und Betriebe (Ware -> Bild)
const CHOUSES=["haus/haus_fach","haus/haus_back","haus/haus_creme","haus/haus_ocker","haus/haus_blau","haus/haus_rot","haus/haus_fach","haus/haus_back","haus/kate","haus/patrizier","haus/eck","haus/fischer"];
const BIZIMG=["land/hof","haus/saege","haus/fischer","werk/salz","haus/brauerei","haus/schmiede","haus/weberei","werk/bernstein","land/schafe","werk/imker","haus/ziegelei","werk/gerber","werk/kaese","land/wein","werk/kuerschner","haus/werkstatt",
 "land/hanf","werk/pech","werk/metzger","haus/werkstatt","werk/mine","land/kuehe","werk/lehm","werk/hering","werk/seiler","werk/schneider","werk/kuerschner","werk/boettcher","werk/gold","werk/met","werk/flachs","werk/leinen","werk/schneider","werk/imker","werk/kerzen","werk/lehm","werk/glas"];
// Felder zu je 2 × 2 Flächen
const FARMS=[["weizen","weizen","weizen","weizen"],["hof","gemuese","weizen","weizen"],["schafe","schafe","obst","obst"],["obst","obst","obst","obst"],["muehle","weizen","weizen","weizen"],["hof","kuehe","kuehe","gemuese"],["hanf","hanf","hanf","hanf"],["hof","schafe","gemuese","obst"],["wein","wein","wein","wein"]];
const CP=new Map;
/* Blickrichtung: Jede Stadt liegt im Bild so an der Küste wie auf der Karte. Eine Ziffer je Stadt, wo das Wasser ist: 0 unten links, 1 unten rechts, 2 oben rechts, 3 oben links.
   BLICK gilt für T, SBLICK für die Bauorte SITES, beide nach Index (Neues hinten anhängen). Regeln, Bauplätze und Spielstand rechnen immer mit denselben Feldern i und j, nur das Bild
   dreht sich: P.sp spiegelt es, P.um holt das Wasser nach oben. Dann ist der Kai im Bild KB Reihen breiter, sonst stünden die Häuser vor den Schiffen. P.see: Richtung aufs Wasser hinaus */
const TW=128,TH=64,TOP=300,KB=2,BLICK="011010330022231010333312",SBLICK="2112133000331330301",blickVon=t=>+(isOwn(t)?SBLICK[own(t)?.s]:BLICK[t])||0;
// Zeile im Bild, Mitte des Feldes im Bild, Tiefe (mehr = weiter vorn) und zurück vom Punkt zum Feld mit Nachkommastellen
const isoV=(P,j)=>P.um?2*P.mj-(j<=P.Q-1?j:j<P.Q?P.Q-1+(j-P.Q+1)*(1+KB):j+KB):j,isoT=(P,i,j)=>i+isoV(P,j),
 isoX=(P,i,j)=>((P.sp?-1:1)*(i-isoV(P,j))+P.n)*TW/2,isoY=(P,i,j)=>(i+isoV(P,j))*TH/2+TOP,
 isoFeld=(P,x,y)=>{const a=(P.sp?-1:1)*(x/(TW/2)-P.n),c=(y-TOP)/(TH/2),v=(c-a)/2,j=2*P.mj-v;return[(a+c)/2,!P.um?v:j<=P.Q-1?j:j<P.Q+KB?P.Q-1+(j-P.Q+1)/(1+KB):j-KB]},
 // Nachbarfeld im Bild: du Felder nach rechts unten, dv nach links unten. vornFeld: vorderstes Feld eines Gebäudes (die großen belegen 2 × 2)
 isoNeben=(P,i,j,du,dv)=>{const[a,b]=P.sp?[dv,du]:[du,dv];return[i+a,P.um?j-b:j+b]},vornFeld=(P,o)=>o.big&&P.um?[o.i,o.j-1]:[o.i,o.j];
// Stadtgebiet je Zahl der Erweiterungen w: Felder links (bl) und rechts (br) der Hauptstraße, Reihen ab dem Kai (top). Erst Osten, Westen, Norden je sechs Felder, dann noch einmal je drei
const halb=t=>T[t][5]>=5000?7:6,stadtMass=(h,w)=>({bl:h+(w>1?6:0)+(w>4?3:0),br:h+(w>0?6:0)+(w>3?3:0),top:10+(w>2?6:0)+(w>5?3:0)});
// Neue Bauplätze [u,d] der k-ten Erweiterung. Reihenfolge und Zahl (höchstens WLN) nie ändern, die Nummern stehen im Spielstand. Türme brauchen freie Ecken
const WLC=new Map,weitLots=(h,k)=>{const id=h*10+k;if(WLC.has(id))return WLC.get(id);const o=[],D=[3,4,6,7,9,10,1],D2=[...D,12,13,15,16],n=[1,2,4,5,6,7].filter(u=>u<=h),ns=[...n,...n.map(u=>-u)];
 if(k===1){for(const u of[h+5,h+6])for(const d of D)o.push([u,d]);for(const q of[[h+2,1],[h+2,9],[h+2,10],[h+3,1],[h+3,10]])o.push(q)}
 if(k===2){for(const u of[-h-5,-h-6])for(const d of D)o.push([u,d]);o.push([-h-3,1])}
 if(k===3)for(const d of[15,16])for(const u of ns)o.push([u,d]);
 if(k===4||k===5)for(const u of[h+8,h+9])for(const d of D2)o.push([k===4?u:-u,d]);
 if(k===6)for(const d of[18,19])for(const u of ns)o.push([u,d]);
 const m=stadtMass(h,k),r=o.filter(([u,d])=>!((u===m.br||u===-m.bl)&&(d===1||d===m.top)));WLC.set(id,r);return r};
// v: Blickrichtung, sonst die der Stadt. Das Seegefecht nimmt immer 0
function cityPlan(t,v=blickVon(t)){const w=S.wide[t]||0,pos=S.cpos?.[t]||{},ck=w+JSON.stringify(pos)+(isOwn(t)?ownKey(t):""),old=CP.get(t*4+v);if(old?.ck===ck&&old.S===S)return old.P;
 const r=seeded(t*977+31),n=26,mi=12,Q=18,WT=Q+1,h=halb(t);// h: halbe Breite der Altstadt
 // RL, RR und DR: dahinter beginnt links, rechts und oben das Umland. Die große Stadt braucht Felder mit negativen Nummern (i0, j0), so bleibt alles Alte an seinem Platz
 const{bl,br,top}=stadtMass(h,w),RL=Math.max(h+4,bl+1),RR=Math.max(h+4,br+1),R=Math.max(RL,RR),DR=Math.max(14,top+1),a=mi-bl,b=mi+br,c=Q-top,mj=Q-5,i0=Math.min(0,mi-RL-1),i1=Math.max(n,mi+RR+2),j0=Math.min(0,Q-DR-1);
 const g=[];for(let i=i0;i<i1;i++){g[i]=[];for(let j=j0;j<n;j++)g[i][j]={k:j>=WT?"wasser":j===Q&&i>=mi-RL&&i<=mi+RR?"kai":"gras"}}
 const P={t,sp:v&1,um:v>>1,see:[v===1||v===2?1:-1,v>1?-1:1],n,g,i0,i1,j0,Q,WT,a,b,c,mi,mj,h,R,DR,objs:[],lots:[],seed:t*577+13};
 const at=(u,d)=>g[mi+u]?.[Q-d],mine=new Set(Object.values(pos).map(p=>p.join())),inside=(u,d)=>u>=-bl&&u<=br&&d>=1&&d<=top;
 // Straßen: drei Reihen, drei Spalten, dazu die alten Mauerlinien nach einer Erweiterung. Was du draußen aufgestellt hast, bleibt stehen
 const street=(u,d)=>{const x=at(u,d);if(x&&inside(u,d)&&!mine.has([mi+u,Q-d].join()))x.k="pflaster"};
 const LU=[1,4,7,10].map(x=>h+x);
 for(let d=2;d<=top;d+=3)for(let u=-bl;u<=br;u++)street(u,d);
 for(const u of [-3,0,3,...LU,...LU.map(x=>-x)])if(u>=-bl&&u<=br)for(let d=1;d<=top;d++)street(u,d);
 for(let u=-2;u<=2;u++)for(let d=3;d<=7;d++){const x=at(u,d);x.k="pflaster";x.plaza=1}
 // Nicht bebaubar: Mauerlinien (jetzige und spätere), Eckplätze der Türme, Wege vor den Toren
 const res=(u,d)=>{const x=at(u,d);if(x&&x.k==="gras")x.res=1};
 for(let d=1;d<=DR;d++)for(const u of LU){res(u,d);res(-u,d)}
 for(let u=-R;u<=R;u++)for(const d of [11,14,17,20])res(u,d);
 for(let k=0;k<=w;k++){const m=stadtMass(h,k);for(const x of [m.br,-m.bl])for(const y of [1,m.top])res(x,y)}
 for(let u=h+1;u<=R;u++){res(u,5);res(-u,5)}for(let d=11;d<=DR;d++)res(0,d);
 P.open=(i,j)=>{const x=g[i]?.[j];return!!x&&x.k==="gras"&&!x.res&&i-mi<RR&&mi-i<RL&&j<Q&&j>Q-DR};
 const put=(i,j,o)=>{const x=g[i]?.[j];if(!x||x.o||x.k==="wasser")return false;x.o=o;o.i=i;o.j=j;P.objs.push(o);return true};
 const big=(u,d,o)=>{const i=mi+u,j=Q-d;for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])g[i+x][j+y].o=o;o.i=i+1;o.j=j+1;o.big=1;P.objs.push(o)};
 // Marktplatz mit freier Sicht, dahinter Rathaus und Kirche
 big(-2,10,{img:"geb/rathaus",go:"rathaus",name:"Rathaus",pin:1});big(1,10,{img:"geb/kirche",go:"rathaus",name:"Kirche",pin:1});
 big(1,5,{img:"geb/markt",go:"markt",name:"Markt",pin:1});put(mi,Q-6,{img:"geb/brunnen",found:0});
 [[-2,6,"st_fisch"],[-2,4,"st_gemuese"],[-2,3,"st_tuch"]].forEach(([u,d,p])=>put(mi+u,Q-d,{img:"gasse/"+p,go:"markt",name:"Markt",deco:1}));
 // Verschiebbares: [Kennung, u, d, Ding]. Die Kennung ist der Platz im Grundplan (Bauplätze: L und Nummer) und darf sich nie ändern
 const list=[],used=new Set,def=(u,d,o,key)=>{used.add(u+","+d);o.key=key||u+","+d;o.mv=1;o.s=(mi+u)*17+(Q-d)*7;o.d0=[mi+u,Q-d];list.push(o)};
 // Hafenviertel
 def(1,1,{img:"geb/kontor",go:"kontor",name:"Kontorhaus",pin:1,kontor:1});def(2,1,{img:"geb/lager",go:"info",name:"Lagerhaus",say:`Im Lagerhaus der Stadt liegen ${T[t][3].map(x=>G[x][0]).join(", ")}.`});
 def(-1,1,{img:"geb/schenke",go:"schenke",name:"Schenke · Kapitäne",pin:1});def(-2,1,{img:"haus/eck",house:1});
 // Bürgerviertel im Westen: öffentliche Häuser am Markt, dahinter Wohnhäuser
 def(-4,3,{img:"geb/bad",go:"bad",name:"Badehaus",pin:1,bath:1});def(-4,4,{img:"geb/pfand",go:"pfand",name:"Pfandhaus",pin:1,pawn:1});
 def(-4,6,{img:"geb/zunft",go:"bauen",name:"Zunfthaus",pin:1});
 def(-4,7,{img:"geb/schule",go:"info",name:"Schule",say:"In der Lateinschule lernen die Kinder der Kaufleute Rechnen und Schreiben."});
 // Gewerbe der Stadt im Nordosten, Höfe und Weiden draußen an der Weststraße
 def(4,9,{img:"haus/schmiede",go:"schmiede",name:"Waffenschmiede",pin:1});
 const biz=[[5,9],[6,9],[4,10],[5,10],...(h>6?[[7,9],[6,10]]:[])],farm=[4,6,3,7,2].map(d=>[-RL-1,d]);
 let fisch=null;for(const x of T[t][3].filter(x=>x!==33)){const o={img:BIZIMG[x],biz:x,go:"info",name:bizName(x),say:`${bizName(x)} der Stadt: ${G[x][0]} gibt es hier auf dem Markt günstig.`};
  // Fischt die Stadt selbst, steht ihre Fischerei am Ufer. Auf dem alten Platz wohnt jemand (ohne Zufallszahl, sonst verschiebt sich der Rest)
  if(x===2){fisch=o;const q=biz.shift();if(q)def(...q,{img:CHOUSES[t%CHOUSES.length],house:1});continue}
  if(o.img.startsWith("land/")||!biz.length){const[u,d]=farm.shift();put(mi+u,Q-d,o)}else def(...biz.shift(),o)}
 // Bauplätze: Handwerkerviertel im Osten, Hafen, dann die Wiesen im Osten, Norden und Westen
 const lots=[];for(const[p,q]of[[4,3],[7,6]])for(let u=4;u<=h;u++)lots.push([u,p],[u,q]);
 for(let u=4;u<h;u++)lots.push([u,1]);
 for(const u of [h+2,h+3])for(const d of [6,7,4,3])lots.push([u,d]);
 for(let u=1;u<h+4;u++)if(u!==3&&u!==h+1)for(const d of [12,13])if(!(u===h+3&&d===13))lots.push([u,d]);
 lots.splice(LOTSIN);for(const u of [-h-2,-h-3])for(const d of [6,7,4,3,9,10])lots.push([u,d]);// Vorstadt im Westen, ab Nummer LOTSIN
 lots.forEach(([u,d],k)=>{const o={lot:k,out:!(Math.abs(u)<=h&&d<=10)};def(u,d,o,"L"+k);P.lots.push(o)});
 for(let k=1;k<=w;k++)weitLots(h,k).forEach(([u,d],x)=>{const o={lot:WL0+(k-1)*WLN+x};def(u,d,o,"L"+o.lot);P.lots.push(o)});
 // Bürgerhäuser und ein paar Bäume, auf den Wiesen vor der Mauer nur einzelne Bäume
 for(let u=-h;u<=h;u++)for(const d of [1,3,4,6,7,9,10]){const x=at(u,d);if(used.has(u+","+d)||x.o||x.res||(u>=-3&&u<=3))continue;
  def(u,d,d===1?{img:r()<.6?"haus/fischer":pick2(r,CHOUSES),house:1}:r()<.1?{img:"baum/"+pick2(r,["linde","apfel","kirsche","eiche"]),tree:1}:{img:pick2(r,CHOUSES),house:1})}
 for(const[u,d]of[[-h-2,9],[-h-3,3],[-5,13],[-h-2,1],[h+3,9],[-2,12]])if(!used.has(u+","+d))def(u,d,{img:"baum/"+pick2(r,["linde","eiche","buche","birke","apfel"]),tree:1});
 // Erst was der Spieler verschoben hat, dann der Rest. Ist ein Platz belegt (alter Stand), das nächste freie Feld
 const free=(i,j)=>P.open(i,j)&&!g[i][j].o,near=([x,y])=>{let m=null,e=1e9;for(let i=i0;i<i1;i++)for(let j=j0;j<Q;j++)if(free(i,j)){const q=Math.hypot(i-x,j-y);if(q<e){e=q;m=[i,j]}}return m};
 const todo=[];for(const o of list){const p=pos[o.key];if(p&&free(p[0],p[1]))put(p[0],p[1],o);else todo.push(o)}
 const late=todo.filter(o=>!(free(...o.d0)&&put(o.d0[0],o.d0[1],o)));for(const o of late){const q=near(o.d0);if(q)put(q[0],q[1],o)}
 // In den neuen Vierteln wohnen Bürger auf allem, was kein Bauplatz ist (ohne Zufallszahl, damit der Rest der Stadt gleich bleibt)
 if(w)for(let u=-bl;u<=br;u++)for(let d=1;d<=top;d++){if(u>=-h&&u<=h&&d<=10||used.has(u+","+d)||!free(mi+u,Q-d))continue;const q=(Math.imul(u+40,73856093)^Math.imul(d+9,19349663)^Math.imul(t+3,83492791))>>>7,o=q%6===0?{img:"baum/"+["linde","apfel","kirsche","eiche"][q%4],tree:1}:{img:CHOUSES[q%CHOUSES.length],house:1};def(u,d,o);put(mi+u,Q-d,o)}
 // Kai: Werft, Kran und Kram
 const side=r()<.5?-1:1;P.yard=mi+side*(h-1);put(P.yard,Q,{img:"geb/werft",go:"werft",name:"Werft",pin:1,w:1.5});put(mi+2,Q,{img:"geb/kran",found:1});
 for(let u=-h;u<=h;u+=3)if(!g[mi+u][Q].o)put(mi+u,Q,{img:pick2(r,["gasse/poller","gasse/saecke","bau/faesser","gasse/anker","gasse/netze"]),deco:1,w:.7});
 // Fischerufer neben der Werft, vor der Mauer: erst die Fischerei der Stadt, dann die Uferplätze ab Nummer UF0
 for(let k=0;k<=UFER;k++){const i=mi+side*(h+1+k);g[i][Q].k="kai";if(k){const o={lot:UF0+k-1,ufer:1,s:i};if(put(i,Q,o))P.lots.push(o)}else if(fisch)put(i,Q,Object.assign(fisch,{ufer:1}))}
 P.light=[mi-side*(h+2),WT+1];put(mi-h+1,WT+1,{img:"gasse/ruderboot",w:.8});
 if(isOwn(t))ownPlan(t,P);
 // Mauer, Tore, Plätze der Wehrtürme (neben Straßen, damit nichts verdeckt wird)
 P.wall=[];for(let i=a-1;i<=b+1;i++)P.wall.push([i,c-1,"x"]);for(let j=c;j<Q;j++){P.wall.push([a-1,j,"y"]);P.wall.push([b+1,j,"y"])}
 P.gates=[[mi,c-1],[a-1,mj],[b+1,mj]];// Turmplätze: die vier Ecken der Mauer, 2 und 3 am Hafen. Reihenfolge fest, S.tow[t].at zählt danach
 P.tow=[[a-1,c-1],[b+1,c-1],[a-1,Q-1],[b+1,Q-1]];
 // Wege vor den Toren
 P.roads=[[[a,mj],[-34,mj]],[[b,mj],[n+34,mj]],[[mi,c],[mi,-38]]];
 // Ausschnitt der Kamera, dann das Umland darin: Felder in Blöcken, am Rand Wald
 P.W=n*128;P.H=n*64+360;P.E=14+(w?6:0)+(w>3?6:0)+(P.um?4:0);
 {const E=[mi-RL,mi+RR].flatMap(i=>[Q,Q-DR].map(j=>[isoX(P,i,j),isoY(P,i,j)])),X=E.map(e=>e[0]),Y=E.map(e=>e[1]),li=P.see[0]<0;// oben mehr Luft, wenn dort die Schiffe liegen
  P.bx=[Math.min((n-22)*64,Math.min(...X)-(li?256:128)),Math.max((n+22)*64,Math.max(...X)+(li?128:256))];P.by=[Math.min(236,Math.min(...Y)-(P.um?440:192)),Math.max(1804,Math.max(...Y)+160)]}
 P.out=[];const cold=T[t][2]<950,wood=cold?["fichte","fichte","kiefer","tanne_k","birke"]:["eiche","buche","fichte","linde","birke","kiefer"];
 const kinds=FARMS.filter(f=>!(cold&&/wein|hanf/.test(f[0]))),plan={};
 for(let i=-P.E;i<n+P.E;i++)for(let j=-P.E;j<Q;j++){const u=i-mi,d=Q-j,q=r(),q2=r(),x=isoX(P,i,j),y=isoY(P,i,j);
  if(u>=-RL&&u<=RR&&d<=DR||x<P.bx[0]-90||x>P.bx[1]+90||y<P.by[0]-60||y>P.by[1]+200)continue;
  if(d===5||u===0||g[i]?.[j]?.o)continue;
  const lv=Math.max(u-RR,-u-RL,d-DR);
  if(lv<=(cold?3:5)){// Feldblöcke zwischen den Wegen: Zeilen und Spalten mit Rest 2 bleiben frei
   const v=u>RR?u-RR-1:u<-RL?-u-RL-1:u+60,y0=d>5?d-6:d+2,bu=Math.floor(v/3)+(u>RR?50:u<-RL?100:0),bd=Math.floor(y0/3),mu=v%3,md=y0%3;
   if(mu===2||md===2)continue;const id=bu+","+bd,f=plan[id]??=kinds[Math.floor(q*kinds.length)],m=f[mu+md*2];P.out.push([i,j,m==="muehle"?"haus/muehle":"land/"+m]);continue}
  if(q<.66)P.out.push([i,j,q2<.07?"land/birken":q2<.1?"land/holz":q2<.13?"land/fels":"baum/"+wood[Math.floor(q2*wood.length)]])}
 CP.set(t*4+v,{ck,S,P});return P}
// Umbau: Ding mit Kennung key auf ein freies Feld setzen oder mit einem anderen tauschen. Gibt "ok" oder den Grund zurück
function cityMove(t,key,i,j){if(!S.kon[t])return"Umbauen kannst du nur, wo du ein Kontor hast.";
 const P=cityPlan(t),o=P.objs.find(x=>x.mv&&x.key===key),q=P.g[i]?.[j]?.o,no=x=>x.lot!=null&&!S.lots[t][x.lot]&&lotTaken(t,x.lot);
 if(!o)return"Das lässt sich nicht verschieben.";if(!P.open(i,j))return"Hier ist kein Platz. Straßen, Mauer und Wege bleiben frei.";if(q===o)return"ok";
 if(no(o)||q&&no(q))return"Dieser Bauplatz gehört einer anderen Familie.";if(q&&!q.mv)return"Das lässt sich nicht verschieben.";
 const p=(S.cpos??={})[t]??={},set=(x,a,b)=>{if(x.d0[0]===a&&x.d0[1]===b)delete p[x.key];else p[x.key]=[a,b]},from=[o.i,o.j];
 set(o,i,j);if(q)set(q,...from);return"ok"}
const cityReset=t=>{if(!S.kon[t])return false;delete S.cpos?.[t];return true};

// Eigene Stadt: Was noch nicht steht, ist ein Bauplatz (öffnet das Rathaus-Blatt), Bürgerhäuser kommen mit den Einwohnern
const OBJB={Rathaus:"rathaus",Kirche:"kirche",Markt:"markt","Schenke · Kapitäne":"schenke",Badehaus:"bad",Pfandhaus:"pfand",Zunfthaus:"zunft",Schule:"schule",Waffenschmiede:"schmiede",Werft:"werft"};
const ownKey=t=>{const o=own(t);return[o?.s,o?.n,o?.more,o?.st,o?.b,o?.w.map(w=>w.id),Math.floor(S.pop[t]/110)].join(":")};
function ownPlan(t,P){let k=0;const n=Math.floor(S.pop[t]/110);P.objs=P.objs.filter(o=>{const id=OBJB[o.name];
  if(id&&!built(t,id)){if(!o.deco){const w=ownBusy(t,id);Object.assign(o,{img:w?"bau/bau2":"bau/bauplatz",go:"rathaus",name:w?`${bauOf(id)[1]}: fertig am ${dstr(w.end)}`:"Bauplatz: "+bauOf(id)[1],pin:1});delete o.say;delete o.bath;delete o.pawn;return true}}
  else if(o.house&&k++<n||!o.house&&!(o.say&&/der Stadt: /.test(o.say)&&own(t).st<1))return true;
  if(P.g[o.i]?.[o.j]?.o===o)P.g[o.i][o.j].o=null;return false})}
