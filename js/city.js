// Stadt in Iso-Ansicht (Rauten 2:1): füllt die ganze Seite, ziehen und zoomen zum Umschauen, Gebäude antippen öffnet die Bereiche.
// Jede Stadt hat einen festen Plan (cityPlan, Zufall mit festem Samen). Hafen unten links, Marktplatz mit Rathaus und Kirche in der Mitte.
/* Stadt */
const seeded=n=>()=>(n=n*16807%2147483647)/2147483647;
const ROOF=["#b5482f","#8e2415","#5d6b78","#7a4a2a","#9a3b5a"],WALL=["#f4ead2","#e9d3a8","#e0894f","#d8c7b0","#c9d6d2","#f1cf7a"];
// Wappen: Schild in Stadtfarben mit der wichtigsten Ware
const crest=t=>{const r=seeded(t*131+7),a=ROOF[Math.floor(r()*ROOF.length)],b=["#f0b429","#f4ead2","#1d6b74"][Math.floor(r()*3)];
 return`<svg class="crest" viewBox="0 0 28 32" aria-hidden="true"><path d="M2 2H26V16Q26 27 14 31Q2 27 2 16Z" fill="${a}" stroke="#2a1b12" stroke-width="1.500"/><path d="M2 2H14V31Q2 27 2 16Z" fill="${b}" opacity=".55"/><g transform="translate(6 8) scale(.67)">${ICON[T[t][3][0]]}</g></svg>`};

/* Raster: Spalte i läuft nach rechts unten, Zeile j nach links unten. Wasser ab Zeile n-4, Kai davor. */
const TW=128,TH=64,TOP=300;
const isoX=(P,i,j)=>(i-j)*TW/2+P.n*TW/2,isoY=(P,i,j)=>(i+j)*TH/2+TOP;
// Bilder für Bürgerhäuser und Betriebe (Ware -> Bild)
const CHOUSES=["haus/haus_fach","haus/haus_back","haus/haus_creme","haus/haus_ocker","haus/haus_blau","haus/haus_rot","haus/haus_fach","haus/haus_back","haus/kate","haus/patrizier","haus/eck","haus/fischer"];
const HOUSEIMG=["haus/kate","haus/haus_fach","haus/patrizier"];
const BIZIMG=["land/hof","haus/saege","haus/raeucherei","werk/salz","haus/brauerei","haus/schmiede","haus/weberei","werk/bernstein","land/schafe","werk/imker","haus/ziegelei","werk/gerber","werk/kaese","land/wein","werk/kuerschner","haus/werkstatt",
 "land/hanf","werk/pech","werk/metzger","haus/werkstatt","werk/mine","land/kuehe","werk/lehm","werk/hering","werk/seiler","werk/schneider","werk/kuerschner","werk/boettcher","werk/gold","werk/met","werk/flachs","werk/leinen","werk/schneider","werk/imker","werk/kerzen","werk/lehm","werk/glas"];
const W3=new Set(["geb/bad","geb/brunnen","geb/kirche","geb/kontor","geb/kran","geb/lager","geb/leuchtturm","geb/markt","geb/pfand","geb/rathaus","geb/schenke","geb/schule","geb/tor","geb/werft","geb/zunft","haus/brauerei","haus/eck","haus/fischer","haus/haus_back","haus/haus_blau","haus/haus_creme","haus/haus_ocker","haus/haus_rot","haus/kate","haus/muehle","haus/patrizier","haus/schmiede","haus/weberei","haus/raeucherei","haus/saege","haus/werkstatt","haus/ziegelei","land/gemuese","land/hanf","land/hof","land/kuehe","land/obst","land/schafe","land/wein","land/weizen","werk/bernstein","werk/boettcher","werk/flachs","werk/gerber","werk/glas","werk/gold","werk/hering","werk/imker","werk/kaese","werk/kerzen","werk/kuerschner","werk/lehm","werk/leinen","werk/met","werk/metzger","werk/mine","werk/pech","werk/salz","werk/schneider","werk/seiler"]);
const WINTER={"haus/haus_fach":"winter2/creme"};
// Tiere in img/fauna: erstes Bild, Breite; bei Kuh, Schaf, Schwein noch Rück- und Vorderansicht (schräg nach rechts)
const FA={elch:[0,46],ren:[4,40],wolf:[8,34],keiler:[12,32],hirsch:[16,42],reh:[20,36],fuchs:[24,28],hase:[28,22],hund:[32,28],katze:[36,22],pferd:[40,42],kuh:[44,40,96,100],schaf:[48,34,80,84],baer:[52,44],esel:[56,36],ziege:[60,30],schwein:[64,32,88,92],huhn:[68,18],hahn:[72,20],taube:[76,16]};
// Bäume nach Jahreszeit, Leute aus Bildern
const TREES=["eiche","buche","linde","birke","fichte","kiefer","tanne_k","apfel","weide","fichte","kirsche"],ctree=r=>"baum/"+TREES[Math.floor(r()*TREES.length)];
// Figuren mit echten Laufbildern (4 Schritte je Richtung in img/stadt/lauf)
const WALKERS=["haendler","marktfrau","matrose","magd","junge","dame","bauer","zimmermann","fischer"];

const CP=new Map;let hideLots=false;
function cityPlan(t){const ck=t+"_"+(S.wide[t]||0);if(CP.has(ck))return CP.get(ck);const r=seeded(t*977+31),n=(T[t][5]>=5000?18:16)+2*(S.wide[t]||0),g=Array.from({length:n},()=>Array(n).fill(null));
 const Q=n-5,WT=Q+1;// Kai in Zeile Q, Wasser ab WT
 const a=2,b=n-3,mi=Math.floor(n/2)-1,mj=Math.floor(Q/2);// Stadtgebiet i,j in [a,b] bzw. [a,Q-1]; Mitte
 const inTown=(i,j)=>i>=a&&i<=b&&j>=a&&j<Q,set=(i,j,v)=>{if(g[i]?.[j]!==undefined)g[i][j]=v};
 // Boden: Wasser, Kai, Straßen, Platz
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)g[i][j]=j>=WT?{k:"wasser"}:j===Q?{k:"kai"}:{k:"gras"};
 const street=(i,j)=>{if(inTown(i,j)||j===Q)g[i][j]={k:"pflaster"}};
 for(let i=a;i<=b;i++){street(i,mj);street(i,a+1);if(Q-2>mj+1)street(i,Q-2)}
 for(let j=a;j<Q;j++){street(mi,j);street(a+1,j);street(b-1,j)}
 for(let i=mi-1;i<=mi+2;i++)for(let j=mj-1;j<=mj+2;j++)if(inTown(i,j))g[i][j]={k:"pflaster",plaza:1};
 const P={n,g,Q,WT,a,b,mi,mj,objs:[],lots:[],seed:t*577+13};
 const put=(i,j,o)=>{if(!g[i]||!g[i][j])return false;const c=g[i][j];if(c.o||c.k==="wasser")return false;c.o=o;o.i=i;o.j=j;P.objs.push(o);return true};
 const big=(i,j,o)=>{for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])if(!g[i+x]?.[j+y]||g[i+x][j+y].o||g[i+x][j+y].k==="wasser")return false;for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])g[i+x][j+y].o=o;o.i=i+1;o.j=j+1;o.big=1;P.objs.push(o);return true};
 // Platz: Rathaus und Kirche dahinter, Markt und Brunnen auf dem Platz
 big(mi-1,mj-3,{img:"geb/rathaus",go:"rathaus",name:"Rathaus",pin:1});{const k={img:"geb/kirche",go:"rathaus",name:"Kirche",pin:1};big(mi+2,mj-3,k)||big(mi+1,mj-3,k)}
 big(mi+1,mj+1,{img:"geb/markt",go:"markt",name:"Markt",pin:1,flat:1});put(mi-1,mj+1,{img:"geb/brunnen",found:0,flat:1});
 put(mi-1,mj-1,{img:"gasse/st_fisch",go:"markt",name:"Markt",deco:1});put(mi+2,mj-1,{img:"gasse/st_gemuese",go:"markt",name:"Markt",deco:1});put(mi-1,mj+2,{img:"gasse/st_tuch",go:"markt",name:"Markt",deco:1});
 // Freiraum an allen vier Eck- und Hafentürmen.
 for(const i of [a,b])for(const j of [a,Q-1])street(i,j);
 // Freie Bauflächen an Straßen, nach Abstand zur Mitte
 const nb=(i,j)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>g[i+x]?.[j+y]?.k==="pflaster");
 const cells=[];for(let i=a;i<=b;i++)for(let j=a;j<Q;j++){const c=g[i][j];if(c.k==="gras"&&!c.o&&nb(i,j))cells.push([i,j])}
 const dist=([i,j])=>Math.hypot(i-mi-.5,j-mj-.5)+r()*.8;cells.sort((x,y)=>dist(x)-dist(y));
 const take=f=>{const k=cells.findIndex(f||(()=>true));if(k<0)return null;return cells.splice(k,1)[0]};
 const putAt=(c,o)=>c&&put(c[0],c[1],o);
 putAt(take(([i,j])=>j===Q-1&&Math.abs(i-mi)<=3)||take(([,j])=>j===Q-1)||take(),{img:"geb/kontor",go:"kontor",name:"Kontorhaus",pin:1,kontor:1});putAt(take(),{img:"geb/schenke",go:"schenke",name:"Schenke · Kapitäne",pin:1});
 putAt(take(([i,j])=>j<mj),{img:"geb/bad",go:"bad",name:"Badehaus",pin:1,bath:1});putAt(take(),{img:"geb/pfand",go:"pfand",name:"Pfandhaus",pin:1,pawn:1});
 putAt(take(),{img:"haus/schmiede",go:"schmiede",name:"Waffenschmiede",pin:1});putAt(take(),{img:"geb/zunft",go:"info",name:"Zunfthaus",say:`Im Zunfthaus beraten die Meister von ${T[t][0]}. Wer hier baut, lässt die Zünfte gut verdienen.`});
 putAt(take(([i,j])=>j<mj-1),{img:"geb/schule",go:"info",name:"Schule",say:"In der Lateinschule lernen die Kinder der Kaufleute Rechnen und Schreiben."});
 putAt(take(([i,j])=>j>=Q-2),{img:"geb/lager",go:"info",name:"Lagerhaus",say:`Im Lagerhaus der Stadt liegen ${T[t][3].map(x=>G[x][0]).join(", ")}.`});
 T[t][3].filter(x=>x!==33).forEach(x=>putAt(take(([i,j])=>Math.abs(i-mi)>2||Math.abs(j-mj)>2),{img:BIZIMG[x],go:"info",name:bizName(x),say:`${bizName(x)} der Stadt: ${G[x][0]} gibt es hier auf dem Markt günstig.`}));
 // Bauplätze: die nächsten 30 freien Flächen
 for(let k=0;k<30&&cells.length;k++){const c=take();const o={lot:k};put(c[0],c[1],o);P.lots.push(o)}
 // Übrige Flächen: Bürgerhäuser, ab und zu ein Baum
 for(let i=a;i<=b;i++)for(let j=a;j<Q;j++){const c=g[i][j];if(c.k==="gras"&&!c.o)put(i,j,r()<.12?{img:ctree(r),tree:1}:{img:CHOUSES[Math.floor(r()*CHOUSES.length)],house:1})}
 // Werft am Kai, Kran, Leuchtturm im Wasser, Kram am Kai
 P.yard=r()<.5?a+1:b-1;g[P.yard][Q].o=null;put(P.yard,Q,{img:"geb/werft",go:"werft",name:"Werft",pin:1,w:1.5});
 put(mi+3,Q,{img:"geb/kran",found:1});for(let i=a;i<=b;i+=3)if(!g[i][Q].o)put(i,Q,{img:pick2(r,["gasse/poller","gasse/saecke","bau/faesser","gasse/anker","gasse/netze"]),deco:1,w:.7});
 P.light=[P.yard===a+1?b+1:a-1,WT+1];
 // Mauer: Ecken, Tore, Türme; außerhalb Umland
 P.wall=[];for(let i=a-1;i<=b+1;i++)P.wall.push([i,a-1,"x"]);for(let j=a;j<Q;j++){P.wall.push([a-1,j,"y"]);P.wall.push([b+1,j,"y"])}
 P.gates=[[mi,a-1],[a-1,mj],[b+1,mj]];
 const land=["land/weizen","land/hof","land/schafe","land/kuehe","land/obst","land/gemuese","land/birken","land/fels","land/teich","land/holz","haus/muehle","baum/fichte","baum/eiche","land/birken"];
 for(let i=0;i<n;i++)for(let j=0;j<Q;j++){if(i>=a-1&&i<=b+1&&j>=a-1)continue;if(r()<.55)put(i,j,{img:land[Math.floor(r()*land.length)],flat:/weizen|hanf|wein|schafe|kuehe|gemuese|teich/.test(land[0])?1:0})}
 // Ruderboot und Steg im Wasser
 put(a+1,WT+1,{img:"gasse/ruderboot",w:.8});
 // Umland ringsum: Felder, Wälder, Höfe; außen weiter Wiese und Meer
 P.out=[];const E=9,land2=["land/weizen","land/hof","land/schafe","land/kuehe","land/obst","land/gemuese","land/birken","land/fels","land/teich","land/holz","haus/muehle","land/hanf","land/wein","land/birken"];
 for(let i=-E;i<n+E;i++)for(let j=-E;j<WT;j++){if(i>=0&&i<n&&j>=0)continue;const q=r();if(q<.34&&j!==Q)P.out.push([i,j,q<.2?(r()<.8?ctree(r):"land/birken"):pick2(r,land2)])}
 P.W=n*TW;P.H=n*TH+TOP+60;P.E=E;P.bx=[isoX(P,0,n)-TW*1.5,isoX(P,n,0)+TW*1.5];P.by=[isoY(P,0,0)-TW*1.6,isoY(P,n,n)+TH];CP.set(ck,P);return P}
const pick2=(r,a)=>a[Math.floor(r()*a.length)];

/* Zeichnen als SVG: Boden hinten zuerst, dann alle Dinge nach i+j sortiert */
let snowT=-1;const snowy=()=>{const m=month();return snowT>=0&&T[snowT][2]<950?[10,11,0,1,2,3].includes(m):season()===3};
// Bodenmuster (nahtlos), in die Rautenebene gedreht
const GROUND={gras:["stadt/boden/gras","stadt/boden/schnee","karte/boden/grasland"],pflaster:["stadt/boden/pflaster","stadt/boden/pflaster_w"],kai:["stadt/boden/planken","stadt/boden/planken"],wasser:["stadt/boden/wasser","stadt/boden/eis"]};
let pinLayer=null;
// Am Handy stehen die wichtigen Gebäude immer klein und dezent angeschrieben (kein Drüberfahren möglich)
const pin=(x,y,txt,cls="")=>{const sm=TOUCH&&cls.includes("key"),w=txt.length*(sm?9.4:7.4)+(sm?14:18);if(pinLayer!==null)KZTIERE.mark(x-w/2,y-16,x+w/2,y+12);const m=sm?`<g class="pin ${cls} sm" transform="translate(${x} ${y+2})"><rect x="${-w/2}" y="-15" width="${w}" height="25" rx="8"/><text y="4.5" text-anchor="middle">${txt}</text></g>`:`<g class="pin ${cls}" transform="translate(${x} ${y})"><rect x="${-w/2}" y="-13" width="${w}" height="24" rx="8"/><text y="4" text-anchor="middle">${txt}</text></g>`;if(pinLayer===null)return m;pinLayer+=m;return""};
const hitBox=(go,label,x,y,w,h,inner,extra="")=>`<g class="hit" data-go="${go}" ${extra} role="button" tabindex="0" aria-label="${label}">${inner}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/></g>`;
const person=(x,y,c,cls="",who,flip)=>{who??="moench";return`<g transform="translate(${x} ${y})${flip?" scale(-1 1)":""}"><g class="${cls}"><image href="img/stadt/leute/${who}.webp" x="-17" y="-58" width="34" height="60" preserveAspectRatio="xMidYMax meet"/></g></g>`};
// Ansicht relativ zum Fußpunkt. Die beiden Dachachsen sollen mit den
// Straßen laufen (TH/TW = 1/2), senkrechte Gebäudekanten bleiben senkrecht.
// Pro Vorlage: Steigung links/rechts in Grad, Spiegelung, Breitenfaktor.
// Bei sehr flachen Vorlagen die Korrektur begrenzen, damit Türme nicht wachsen.
const CITY_FACES={
 "geb/kirche":[22,22,0,.92],"geb/markt":[21,21,0,.93],
 "geb/rathaus":[22,23,0,.94],"geb/lager":[25,25],"geb/zunft":[25,25],
 "haus/haus_blau":[28,28],"haus/haus_creme":[29,29,0,.95],
 "haus/haus_fach":[30,30,0,.80],"haus/haus_rot":[29,29],
 "haus/fischer":[29,29],"haus/brauerei":[26,26,1],
 "haus/raeucherei":[27,27,1],"haus/saege":[27,27,1],
 "haus/ziegelei":[27,27,1],"haus/patrizier":[22,22,0,.94],
 "werk/leinen":[26,26,1],"werk/glas":[25,25],"werk/kerzen":[25,25],
 "werk/flachs":[24,26],"werk/salz":[26,29],"werk/kaese":[29,30],
 "werk/gerber":[30,30],"werk/boettcher":[29,29],"werk/imker":[29,28],
 "werk/kuerschner":[30,29],"werk/metzger":[29,30],"werk/schneider":[30,29],
 "w/geb/kirche":[21,21,0,.92],"w/geb/markt":[21,21,0,.93],
 "w/geb/rathaus":[21,21,0,.94],"w/geb/lager":[25,25],"w/geb/zunft":[25,26],
 "w/haus/haus_blau":[25,25,1],"w/haus/haus_creme":[25,25],
 "w/haus/haus_rot":[25,26],"w/haus/patrizier":[28,28],
 "w/haus/brauerei":[25,25],"w/haus/fischer":[26,26],"w/haus/schmiede":[24,24],
 "winter2/creme":[26,26,0,.91]
};
function cityFace(src,x,y){
 const rule=CITY_FACES[src]||(/^w\/(werk|land)\/|^w\/haus\/(raeucherei|saege|ziegelei|werkstatt)$/.test(src)?CITY_FACES[src.slice(2)]:null)||(/^(w\/)?werk\//.test(src)?[30,30]:null);
 if(!rule)return "";
 const [l,r,mirror=0,size=1]=rule;
 const a=Math.tan(l*Math.PI/180),b=Math.tan(r*Math.PI/180);
 const sy=size*Math.min(1.14,Math.max(.86,2*TH/TW/(a+b)));
 const shear=(b-a)*sy/2,sx=mirror?-size:size;
 return ` transform="translate(${x} ${y}) matrix(${sx} ${shear.toFixed(4)} 0 ${sy.toFixed(4)} 0 0) translate(${-x} ${-y})"`
}
// Ein Bild mit Fußpunkt unten Mitte; im Winter Schneebild oder weiße Schicht
function estateArt(img,x,y,w,stage){
 const extra=stage>=2?spr("geb/lager",x-w*.25,y-w*.15,w*.64):"";
 return extra+spr(img,x+(extra?w*.085:0),y,extra?w*.91:w)
  +(stage?spr("bau/faesser",x-w*.26,y-w*.025,w*.29):"")
  +(stage>=3?spr("bau/karren",x+w*.29,y-w*.03,w*.33):"")
}
function spr(p,x,y,w){const sn=snowy(),own=/^(baum|turm|mauer)\//.test(p),win=sn&&(W3.has(p)?"w/"+p:WINTER[p]);const src=own?(sn?p.replace("/","/w_"):p.startsWith("baum/")&&season()===2?p.replace("/","/h_"):p):win?win:sn&&/^bau\//.test(p)?"schnee/"+p.replace("/","_"):p;const h=w*1.7,frost=sn&&!own&&!win&&!/^bau\//.test(p);
 const img=`<image href="img/stadt/${src}.webp" x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"${frost?' class="frost"':/^(geb|haus)\/(patrizier|rathaus|markt|kirche|haus_rot|haus_blau)$/.test(src)?' class="cityBrick"':""}${cityFace(src,x,y)}/>`;
 return p.startsWith("baum/")&&(x+y)%5===0?`<g class="sway" style="animation-delay:-${((x*7+y*3)%50/10).toFixed(1)}s">${img}</g>`:img}
// Ersatz, falls ein Bild fehlt: einfacher Iso-Körper (liegt unter dem Bild)
const block=(x,y,w,h,c)=>`<path d="M${x} ${y}l${-w/2} ${-w/4}v${-h}l${w/2} ${-w/4}l${w/2} ${w/4}v${h}z" fill="${c}" opacity=".0"/>`;
function cityScene(t){KZTIERE.sceneStart();pinLayer="";snowT=t;const P=cityPlan(t),{n,g}=P,X=(i,j)=>isoX(P,i,j),Y=(i,j)=>isoY(P,i,j),r=seeded(P.seed),sea=season(),iced=snowy()&&ICY.includes(t);
 const sn=snowy(),E=P.E,dia=(i,j)=>{const x=X(i,j),y=Y(i,j);return`M${x} ${y-TH/2}l${TW/2} ${TH/2}l${-TW/2} ${TH/2}l${-TW/2} ${-TH/2}z`};
 const pat=(id,src,k)=>`<pattern id="${id}" patternUnits="userSpaceOnUse" width="256" height="256" patternTransform="matrix(${k} ${k/2} ${-k} ${k/2} 0 0)"><image href="img/${src}.webp" width="256" height="256" preserveAspectRatio="none"/></pattern>`;
 const gsrc=GROUND.gras[sn?1:sea===2?2:0],wsrc=GROUND.wasser[iced?1:0];
 let s=`<defs>${pat("pg",gsrc,1)}${pat("pp",GROUND.pflaster[sn?1:0],.5)}${pat("pk",GROUND.kai[0],.5)}${pat("pw",wsrc,1.2)}</defs>`;
 // große Flächen: Land bis weit hinaus, Meer ab der Wasserzeile
 const corner=(i,j)=>`${X(i,j)} ${Y(i,j)}`;
 s+=`<path d="M${corner(-E-30,-E-30)}L${corner(n+E+30,-E-30)}L${corner(n+E+30,P.WT-.5)}L${corner(-E-30,P.WT-.5)}Z" fill="url(#pg)"/>`;
 s+=`<path d="M${corner(-E-30,P.WT-.5)}L${corner(n+E+30,P.WT-.5)}L${corner(n+E+30,n+E+30)}L${corner(-E-30,n+E+30)}Z" fill="url(#pw)"/>`;
 // Straßen, Platz und Kai als je ein Pfad, damit keine Fugen entstehen
 let dp="",dk="";for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=g[i][j];if(c.k==="pflaster")dp+=dia(i,j);else if(c.k==="kai")dk+=dia(i,j)}
 for(let i=-E;i<n+E;i++)if(i<0||i>=n)dk+=dia(i,P.Q);
 s+=`<path d="${dk}" fill="url(#pk)"/><path d="${dp}" fill="url(#pp)"/>`;
 // Dinge sammeln: [Tiefe, svg]
 const L=[];const add=(i,j,svg,dz=0)=>L.push([i+j+dz+i*.001,svg]);
 // Wehrtürme sind breiter als ein Feld: direkt daneben (Umland, einfache Häuser) nichts hinstellen
 const TPOS=[[P.a-1,P.mj-2],[P.b+1,P.mj-2],[P.mi+3,P.a-1],[P.a-1,P.Q-3],[P.b+1,P.Q-3]].slice(0,Math.max(S.tow[t].lv,S.tow[t].b?S.tow[t].lv+1:0)),nearT=(i,j)=>TPOS.some(([a,b])=>Math.abs(a-i)<=1&&Math.abs(b-j)<=1&&!(a===i&&b===j));
 const crops=new Set([...P.out,...P.objs.map(o=>[o.i,o.j,o.img])].filter(o=>/^land\/(weizen|hanf|wein|gemuese|holz|obst|hof)/.test(o[2])).map(([i,j])=>i+","+j));
 const crowds=(i,j,img)=>/^(baum\/|land\/birken)/.test(img)&&DIR.some(([di,dj])=>crops.has((i+di)+","+(j+dj)));
 for(const[i,j,img]of P.out)if(!nearT(i,j)&&!crowds(i,j,img))add(i,j,spr(img,X(i,j),Y(i,j)+TH/2,TW*(img.startsWith("bau/")?.95:1.02)));
 const lotsOk=!!S.kon[t];
 for(const o of P.objs){if(crowds(o.i,o.j,o.img))continue;const x=X(o.i,o.j),y=Y(o.i,o.j)+TH/2,w=(o.big?TW*1.9:TW*(o.w||1.02))*(o.deco?.62:1);
  if(hideLots&&o.found!=null)continue;
  if(o.found!=null&&!has(t,o.found)){if((S.fwork[t]||[]).some(f=>f.i===o.found))add(o.i,o.j,spr("bau/bau2",x,y,TW)+pin(x,y-TW*1.1,FOUND[o.found][0]+" im Bau","site"));continue}
  if(o.lot!=null){if(o.lot>=plots(t)||!S.lots[t][o.lot]&&lotTaken(t,o.lot)){add(o.i,o.j,spr(CHOUSES[(o.lot*7+t)%CHOUSES.length],x,y,TW*1.02));continue}const l=S.lots[t][o.lot];if(hideLots&&l)continue;
   if(!l){const art=spr("bau/bauplatz",x,y,TW*.95);if(!lotsOk){add(o.i,o.j,art);continue}const ok=!buildRight(t,"h");
    add(o.i,o.j,hitBox("lot","Bauplatz "+(o.lot+1),x-TW/2,y-TH*1.1,TW,TH*1.1,art+`<g transform="translate(${x} ${y-TH*.9})"><rect x="-18" y="-14" width="36" height="26" rx="6" fill="${ok?"#2f8a4b":"#8f8577"}"/><text y="6" text-anchor="middle" class="lotno">${o.lot+1}</text></g>`,`data-lot="${o.lot}"`));continue}
   if(l.end){const k=clamp((S.t-(l.b??S.t-1))/Math.max(1,l.end-(l.b??l.end-1)),0,1);add(o.i,o.j,hitBox("lot","Baustelle",x-TW/2,y-TW*1.2,TW,TW*1.2,spr("bau/bau"+(1+Math.min(2,Math.floor(k*3))),x,y,TW)+person(x-20,y-10,"#6b3a7a","work")+pin(x,y-TW*1.35,`Fertig am ${dstr(l.end)}`,"site"),`data-lot="${o.lot}"`));continue}
   const img=l.w==="h"?HOUSEIMG[l.i]:l.w==="b"?BIZIMG[l.i]:"geb/schule";
   add(o.i,o.j,hitBox(l.w==="b"?"kontor":"stadt",whatName(l.w,l.i),x-TW*.45,y-TW*1.3,TW*.9,TW*1.3,estateArt(img,x,y,TW,l.w==="b"?(l.lv||1)-1:0)+ownFlag(x+TW*.18,y-TW*1.05))+pin(x,y-TW*1.4,whatName(l.w,l.i)+(l.w==="b"?" · "+(l.lv||1):l.w==="h"?" · "+(l.i+1):""),"own"));continue}
  if(!o.go&&!o.big&&nearT(o.i,o.j))continue;
  let img=o.img;
  if(o.house){
   const wealth=prosperity(t),plot=(o.i*17+o.j*7+t)%12;
   if(plot<wealth)img="haus/patrizier";
   else if(plot<5)img=wealth<2?"haus/kate":"haus/haus_back"
  }
  if(o.house)r(); // Zufallsfolge für Personen und Dekoration beibehalten
  const stage=o.kontor&&S.kon[t]?storeStage(S.kon[t]):0;
  const art=o.kontor&&S.kon[t]?estateArt(stage===4?"geb/kontor_gold":img,x,y,w,stage)+ownFlag(x+TW*.22,y-TW*1.1):spr(img,x,y,w);
  if(!o.go){add(o.i,o.j,art);continue}
  const name=o.kontor?(S.kon[t]?"Dein Kontor · "+(stage+1):"Kontorhaus"):o.go==="rathaus"&&o.name==="Rathaus"&&S.offers.some(q=>q.t===t)?"Rathaus · Aufträge":o.pawn&&!S.debt?"Pfandhaus · schuldenfrei":o.name;
  const extra=o.say?`data-say="${o.say.replace(/"/g,"")}"`:o.bath?`data-say="Im Badehaus erzählt man sich: ${gossip(t).replace(/"/g,"")}"`:"";
  const hh=o.big?TW*1.6:o.deco?TW*.5:TW*1.15,hw=o.big?TW*1.6:o.deco?TW*.55:TW*.85;
  add(o.i,o.j,hitBox(o.go,o.name,x-hw/2,y-hh,hw,hh,art,extra)+(o.pin?pin(x,y-hh-14,name,(o.kontor&&S.kon[t]?"own ":"")+"key"):""))}
 const wall=has(t,4),tw=S.tow[t];
 if(wall)stoneWall(P,X,Y,add,sn,wallTile);
 if((S.fwork[t]||[]).some(f=>f.i===4))s+=pin(X(P.mi,P.a-1),Y(P.mi,P.a-1)-TW*1.2,"Stadtmauer im Bau","site");
 // Wehrtürme (Stufen) an der Mauer
 const tpos=[[P.a-1,P.mj-2],[P.b+1,P.mj-2],[P.mi+3,P.a-1],[P.a-1,P.Q-3],[P.b+1,P.Q-3]];
 for(let k=0;k<5;k++){const[i,j]=tpos[k],x=X(i,j),y=Y(i,j)+TH/2;
  if(k<tw.lv)add(i,j,spr("turm/t"+tw.lv,x,y,TW*(.66+tw.lv*.06))+(k===0?pin(x,y-TW*(1.3+tw.lv*.1),`${TOWER[tw.lv][0]} · Stufe ${tw.lv} von 5`):""),.5);else if(k===tw.lv&&tw.b)add(i,j,spr("bau/bau2",x,y,TW)+pin(x,y-TW*1.3,`${TOWER[tw.bl][0]} bis ${dstr(tw.b)}`,"site"),.5)}
 // Leuchtturm im Wasser
 if(!hideLots&&has(t,2)){const[i,j]=P.light,x=X(i,j),y=Y(i,j)+TH/2;add(i,j,hitBox("info","Leuchtturm",x-TW*.3,y-TW*1.6,TW*.6,TW*1.6,spr("geb/leuchtturm",x,y,TW*.9),`data-say="Leuchtturm von ${T[t][0]}: ${FOUND[2][3]}"`)+pin(x,y-TW*1.7,"Leuchtturm"))}
 else if(!hideLots&&(S.fwork[t]||[]).some(f=>f.i===2)){const[i,j]=P.light;add(i,j,spr("bau/bau1",X(i,j),Y(i,j)+TH/2,TW*.9)+pin(X(i,j),Y(i,j)-TW,"Leuchtturm im Bau","site"))}
 // Schiffe am Kai: deine zum Antippen, fremde nur zum Ansehen
 const mine=docked(t),theirs=S.riv.filter(v=>v.at===t),fleet=[...mine.map(v=>[v,1]),...theirs.map(v=>[v,0])].slice(0,Math.floor((P.b-P.a)/2)+1);
 fleet.forEach(([v,own],k)=>{const i=P.a+k*2+(P.yard===P.a-1?2:0),j=P.WT,x=X(i,j),y=Y(i,j)+TH*.7,gd=grade(v),w=TW*(.95+KINDS[v.k][1]/700);
  const art=`<g class="${gd>100?"glow":gd<100?"shabby":""}" style="--g:${Math.abs(gd-100)/100}"><g class="bob"><image href="${foreign(v.k)?rarePortrait(v.k):"img/karte/schiffe/"+(v.jolly?"pirat":MAPSHIP[v.k])+".webp"}" x="${x-w/2}" y="${y-w*1.1}" width="${w}" height="${w*1.1}" preserveAspectRatio="xMidYMax meet"/>${own?shipBanner(gd,x+w*.24,y-w*.9,w*.22):""}</g></g>`;
  KZTIERE.mark(x-w/2,y-w*1.15,x+w/2,y);const cs=CSHIP[v.id];add(i,j,own?`<g class="cship" data-cs="${v.id}" style="transform:translate(${cs?.dx||0}px,${cs?.dy||0}px)">`+hitBox("ship",v.name,x-w/2,y-w,w,w,art,`data-id="${v.id}" data-fx="${x}" data-fy="${y}"`)+pin(x,y-w*1.15,(capOf(v)?"🎖 ":"")+v.name+" "+gd+(capOf(v)?" · Kapitän "+capOf(v).name:""),"own")+`</g>`:art)});
 // Leute laufen hin und her, mit Bild je Richtung (0 rechts unten, 1 links unten, 2 rechts oben, 3 links oben)
 const idle=h=>`<g class="idle" style="animation-delay:-${(r()*3).toFixed(1)}s">${h}</g>`;
 const im=(p,x,y,w,h,ex="")=>`<image href="img/stadt/${p}.webp" x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"${ex}/>`,pk=a=>a[Math.floor(r()*a.length)];
 const pav=[],kai=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=g[i]?.[j];if(!c||c.o)continue;if(c.k==="pflaster")pav.push([i,j]);else if(c.k==="kai")kai.push([i,j])}
 const paved=(i,j)=>{const c=g[i]?.[j];return c&&!c.o&&c.k==="pflaster"},ways=[];for(const[i,j]of pav)for(const dir of[1,-1])for(const ax of[1,0]){const di=ax?dir:0,dj=ax?0:dir;if(paved(i+di,j+dj)&&paved(i+2*di,j+2*dj))ways.push([i,j,dir,ax])}
 for(let k=0;k<Math.min(streetCrowd(t),ways.length/3);k++){const[i,j,dir,ax]=pk(ways),x=X(i,j),y=Y(i,j)+TH*.2,dx=dir*(ax?TW:-TW)/2,dy=dir*TH/2,f=pk(WALKERS),d=dx>0?(dy>0?0:2):(dy>0?1:3);
  const T0=r()*.9,steps=q=>[0,1,2,3].map(s=>im(`lauf/${f}_${q}_${s}`,x,y,30,58,` class="lf" style="animation-delay:-${((4-s)*.225+T0).toFixed(3)}s"`)).join(""),one=steps;
  add(i,j,`<g class="istroll" style="--d:${3+r()*2}s;--dx:${dx}px;--dy:${dy}px"><g class="fw">${one(d)}</g><g class="bw">${one(3-d)}</g></g>`,dir>0?.6:-.4)}
 // Leute bei der Arbeit: am Markt und am Kai, dazu Tiere
 for(let k=0;k<Math.min(8,pav.length/6);k++){const[i,j]=pk(pav),x=X(i,j)+(r()-.5)*30,y=Y(i,j)+TH*.3;add(i,j,idle(im("arbeit/"+pk(["stand","prediger","laute","handschlag","besen","reifen","trinker","wache","bank","waesche"]),x,y,40,62)),.25)}
 // am Kai: einige stehen (in beide Richtungen gedreht), andere laufen den Kai entlang
 const flip=(h,x)=>r()<.5?`<g transform="translate(${2*x} 0) scale(-1 1)">${h}</g>`:h;
 for(let k=0;k<Math.min(6,kai.length/3);k++){const[i,j]=pk(kai),x=X(i,j)+(r()-.5)*30,y=Y(i,j)+TH*.3;add(i,j,idle(flip(im(pk(["hafen/kapitaen","hafen/steuermann","hafen/schiffsjunge","hafen/koch","hafen/seebaer","hafen/schreiber","hafen/traeger","hafen/fischfrau","hafen/winker","hafen/hafenmeister","hafen/truhe","arbeit/fass","arbeit/kiste","arbeit/netz","arbeit/seil","arbeit/fisch","arbeit/karre"]),x,y,40,62),x)),.25)}
 const onKai=(i,j)=>{const c=g[i]?.[j];return c&&!c.o&&c.k==="kai"},kways=[];for(const[i,j]of kai)for(const dir of[1,-1])if(onKai(i+dir,j)&&onKai(i+2*dir,j))kways.push([i,j,dir]);
 for(let k=0;k<Math.min(5,kways.length/3);k++){const[i,j,dir]=pk(kways),x=X(i,j),y=Y(i,j)+TH*.2,dx=dir*TW/2*(1+r()),dy=dir*TH/2*(1+r()),f=pk(WALKERS),d=dx>0?0:3,T0=r()*.9,
   one=q=>[0,1,2,3].map(s=>im(`lauf/${f}_${q}_${s}`,x,y,30,58,` class="lf" style="animation-delay:-${((4-s)*.225+T0).toFixed(3)}s"`)).join("");
  add(i,j,`<g class="istroll" style="--d:${4+r()*3}s;--dx:${dx}px;--dy:${dy}px"><g class="fw">${one(d)}</g><g class="bw">${one(3-d)}</g></g>`,dir>0?.6:-.4)}
 // Katzen und Hunde kommen nur noch als seltene Gäste (tiere.js); höchstens zwei Kleintiere, Zufallsfolge bleibt gleich
 let small=0;const pet=a=>/hund|katze/.test(a);
 for(let k=0;k<Math.min(6,pav.length/8);k++){const[i,j]=pk(pav),x=X(i,j)+(r()-.5)*40,y=Y(i,j)+TH*.35,a=pk(["tiere/hund","tiere/hund_sitz","tiere/katze","tiere/katze_sitz","tiere/huhn","tiere/hahn","voegel/taube","voegel/taube_pick"]),h=idle(im(a,x,y,22,22));if(pet(a)||small>=2)continue;small++;KZTIERE.mark(x-11,y-22,x+11,y);add(i,j,h,.2)}
 for(const[i,j,img]of P.out)if(/schafe|kuehe/.test(img)&&r()<.5){const x=X(i,j)+(r()-.5)*TW*.4,y=Y(i,j)+TH*(.25+r()*.2);add(i,j,idle(im(pk(img.includes("schafe")?["tiere/schaf_grast"]:["tiere/kuh_grast"]),x,y,30,30)),.9)}
 // Möwen ziehen übers Wasser, Schwäne und Enten schwimmen, Möwen sitzen am Kai
 for(let k=0;k<5;k++){const x=r()*P.W,y=Y(0,P.WT)+r()*220-60;L.push([999,`<g class="gull" style="--d:${10+r()*8}s;animation-delay:${-r()*10}s"><g class="flap" style="animation-delay:-${r().toFixed(2)}s"><g class="f1">${im("voegel/m1",x,y,34,26)}</g><g class="f2">${im("voegel/m3",x,y,34,26)}</g></g></g>`])}
 for(let k=0;k<3;k++){const i=P.a+r()*(P.b-P.a),j=P.WT+2.6+r(),x=X(i,j),y=Y(i,j);L.push([0,`<g class="swim">${im(r()<.5?"voegel/schwan":"voegel/ente",x,y,r()<.5?30:22,26)}</g>`])}
 for(let k=0;k<Math.min(3,kai.length/4);k++){const[i,j]=pk(kai);KZTIERE.mark(X(i,j)+9,Y(i,j)+TH*.5-26,X(i,j)+31,Y(i,j)+TH*.5);add(i,j,im(r()<.5?"voegel/pfahl":"voegel/moewe",X(i,j)+20,Y(i,j)+TH*.5,22,26),.4)}
 // Laufende Tiere (img/fauna, je 4 Bilder): in der Stadt Hund, Katze, Huhn, Taube; draußen Vieh und Wild
 const faWalk=(a,x,y,dx,dy,d)=>{const T0=r()*.9,view=q=>{const[b,w,bk,fr]=FA[a],s0=bk==null?b:q<2?fr:bk,ww=bk==null?w:w*.95;
   return`<g${q%2?` transform="translate(${2*x} 0) scale(-1 1)"`:""}>${[0,1,2,3].map(k=>`<image href="img/fauna/${String(s0+k).padStart(2,"0")}.webp" x="${x-ww/2}" y="${y-ww}" width="${ww}" height="${ww}" class="lf" style="animation-delay:-${((4-k)*.225+T0).toFixed(3)}s"/>`).join("")}</g>`},q=dx>0?(dy>0?0:2):(dy>0?1:3);
  return`<g class="istroll" style="--d:${d}s;--dx:${dx}px;--dy:${dy}px"><g class="fw">${view(q)}</g><g class="bw">${view(3-q)}</g></g>`};
 for(let k=0;k<Math.min(4,ways.length/8);k++){const[i,j,dir,ax]=pk(ways),x=X(i,j)+(r()-.5)*20,y=Y(i,j)+TH*.3,f=.6+r()*.5,a=pk(["hund","hund","katze","huhn","hahn","taube"]),dx=dir*(ax?TW:-TW)/2*f,dy=dir*TH/2*f,h=faWalk(a,x,y,dx,dy,3+r()*3);if(pet(a)||small>=2)continue;small++;const w=FA[a][1];KZTIERE.mark(x-w/2,y-w,x+dx+w/2,y+dy);add(i,j,h,dir>0?.6:-.4)}
 const wild=snowy()?["elch","ren","wolf","hirsch","reh","fuchs","hase","keiler"]:["elch","wolf","keiler","hirsch","reh","reh","fuchs","fuchs","hase","hase","baer"];let nw=0;
 for(const[i,j,img]of P.out){const farm=/schafe|kuehe|hof|weizen|gemuese/.test(img),wood=/^baum\/|birken|holz|fels/.test(img);if(!(farm&&r()<.45)&&!(wood&&nw<6&&r()<.12))continue;
  const a=farm?(img.includes("schafe")?"schaf":img.includes("kuehe")?"kuh":pk(["pferd","esel","ziege","schwein","schwein","huhn","hahn","kuh","schaf"])):wild[Math.floor(r()*wild.length)];if(!farm)nw++;
  const dir=r()<.5?1:-1,ax=r()<.5,f=farm?.15+r()*.1:.6+r()*.6,x=X(i,j)+(r()-.5)*TW*(farm?.25:.5),y=Y(i,j)+TH*(farm?.1+r()*.15:.65+r()*.3),dx=dir*(ax?TW:-TW)/2*f,dy=dir*TH/2*f;KZTIERE.mark(x-FA[a][1]/2,y-FA[a][1],x+dx+FA[a][1]/2,y+dy);add(i,j+(farm?.3:.6),faWalk(a,x,y,dx,dy,farm?4+r()*4:3+r()*3),.6)}
 // Tiefenmarken und Platz für den seltenen Gast (tiere.js setzt ihn in die passende Ebene und prüft, dass nichts davor steht)
 for(let d=-2*E-2;d<=2*n+2*E+2;d++)L.push([d-.005,`<g class="kzz" data-z="${d}"></g>`]);L.push([998.5,'<g id="kzgast" pointer-events="none"></g>']);
 L.sort((p,q)=>p[0]-q[0]);s+=L.map(x=>x[1]).join("");
 if(banned(t))s+=`<rect x="-2000" y="-2000" width="${P.W+4000}" height="${P.H+4000}" fill="#3a0a0a55"/>`+pin(P.W/2,TOP,"Du bist hier geächtet!","site");
 s+=pinLayer;pinLayer=null;return s}
const ownFlag=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0V-21" stroke="#573419" stroke-width="1.6"/><path d="M0-20L15-19 10-15 14-11 0-12Z" fill="#932626" stroke="#f6ce7b" stroke-width=".8"/><path d="M4-20v8M0-16l11 1" stroke="#fff1bc" stroke-width="1.6"/></g>`;

/* Bedienung: Kamera ziehen und zoomen, Gebäude antippen */
// Klick oder Tippen in der Stadt: Lage im Raster (j ab P.WT ist Hafenwasser)
function cityXY(e){const P=cityPlan(cityOn),b=$("town").getBoundingClientRect(),k=CV.base*CV.z,ax=CV.x+(e.clientX-b.left)/k,ay=CV.y+(e.clientY-b.top)/k,a=(ax-P.n*TW/2)/(TW/2),c=(ay-TOP)/(TH/2);return{P,ax,ay,j:(c-a)/2}}
// Ins Hafenwasser tippen holt das unten gewählte Schiff her, wenn es nicht schon hier liegt
function cityCall(e){if(cityOn<0)return false;const{P,j}=cityXY(e),s=ship();if(!s||j<P.WT+.3||s.at===cityOn)return false;if(s.lead)return toast(`Die ${s.name} fährt im Konvoi. Wähle das Führungsschiff.`),true;sailTo({t:cityOn});return true}
let cityOn=-1,citySig="",buildAt=-1,CSHIP={};
const CV={x:0,y:0,z:1,w:1,h:1,base:1,keys:{},drag:0};
const tsv=$("tsv");
const vbW=()=>CV.w/(CV.base*CV.z),vbH=()=>CV.h/(CV.base*CV.z);
// Feste Zeichenfläche: beim Ziehen nur die bereits gezeichnete Ebene verschieben.
let cityFrame=0,cityRest=0,cityPinch=0;
function movingCity(){
 if(!tsv.classList.contains("moving")){tsv.classList.add("moving")}
 clearTimeout(cityRest);
 cityRest=setTimeout(()=>{tsv.classList.remove("moving")},180)
}
function moveCity(){
 if(!cityFrame)cityFrame=requestAnimationFrame(()=>{cityFrame=0;if(cityOn>=0){movingCity();camClamp()}})
}
function camClamp(){
 if(cityOn<0)return;
 const P=cityPlan(cityOn),k=CV.base*CV.z;
 CV.x=clamp(CV.x,P.bx[0],P.bx[1]-vbW());CV.y=clamp(CV.y,P.by[0],P.by[1]-vbH());
 tsv.style.transform="translate3d("+((P.bx[0]-CV.x)*k)+"px,"+((P.by[0]-CV.y)*k)+"px,0) scale("+k+")"
}
function camSize(){
 const b=$("town").getBoundingClientRect();if(!b.width||cityOn<0)return;
 const P=cityPlan(cityOn),bw=P.bx[1]-P.bx[0],bh=P.by[1]-P.by[0];
 CV.w=b.width;CV.h=b.height;
 const min=Math.max(b.width/bw,b.height/bh);
 CV.base=Math.max(min*1.35,b.width/(TW*(b.width<700?6.5:9)));
 const lo=Math.max(.56,min/CV.base);
 CV.levels=[lo,(lo+1)/2,1,1.22];CV.z=CV.levels[CV.level??2];
 tsv.setAttribute("viewBox",[P.bx[0],P.by[0],bw,bh].join(" "));
 tsv.style.width=bw+"px";tsv.style.height=bh+"px";camClamp()
}
function prosperity(t){
 return clamp(Math.floor((S.pop[t]/T[t][5]-1)*6+sum(S.homes[t])*.5+S.found[t].length*.5+(S.wide[t]||0)+satisfaction(t)/32),0,5)
}
function streetCrowd(t){return clamp(8+Math.floor(S.pop[t]/650)+Math.ceil((S.residents?.[t]||0)/5),9,36)}
function cityKey(t){return[t,streetCrowd(t),prosperity(t),month(),S.wide[t]||0,plots(t),JSON.stringify(S.lots[t]),S.found[t].join(),(S.fwork[t]||[]).map(f=>f.i+":"+f.end).join(),JSON.stringify(S.tow[t]),S.kon[t]?.cap||0,docked(t).map(v=>v.id+":"+v.k+":"+grade(v)+(v.jolly?"j":"")).join(),S.riv.filter(v=>v.at===t).length,S.offers.some(o=>o.t===t),banned(t),!buildRight(t,"h"),S.debt?1:0,sites(t).length?Math.floor(S.t):0].join("|")}
function cityRefresh(force){if(cityOn<0)return;
 $("trep").textContent=`Ansehen ${Math.floor(S.rep[cityOn])} · ${repWord(S.rep[cityOn])}`;const k=cityKey(cityOn);if(!force&&k===citySig)return;citySig=k;const scene=cityScene(cityOn),first=!tsv.childElementCount;
 const wait=cityImages(scene);
 if(first)$("town").classList.add("arriving");
 tsv.innerHTML=scene;KZTIERE.cityRebuilt();
 if($("town").classList.contains("arriving")){
  const ticket=++cityTicket;
  Promise.race([wait,new Promise(r=>setTimeout(r,1400))]).then(()=>requestAnimationFrame(()=>{
   if(ticket===cityTicket)$("town").classList.remove("arriving")
  }))
 }
 const no=buildRight(cityOn,"h");$("tinfo").textContent="Wohlstand "+prosperity(cityOn)+"/5 · "+(no||`Du hast Baurecht · ${usedPlots(cityOn)} von ${plots(cityOn)} Bauplätzen belegt`)}
// In der Stadt läuft die Zeit langsam weiter (0,1×), außer man hat selbst ein anderes Tempo gewählt
function enterTown(t){carUI("stadtrein");const fresh=cityOn!==t;if(fresh)sfx("gull",.5);if(fresh&&speed>.1)setSpeed(.1);cityOn=t;view=t;citySig="";document.body.classList.add("intown");$("town").hidden=false;
 put($("tname"),`${crest(t)}${T[t][0]}`);if(fresh){CV.level=2;cityPinch=0}camSize();cityRefresh(true);if(fresh){const P=cityPlan(t);CV.x=isoX(P,P.mi,P.mj+2)-vbW()/2;CV.y=isoY(P,P.mi,P.mj+2)-vbH()*.45;camClamp()}dirty=true;draw()}
function leaveTown(){cityTicket++;KZTIERE.cityLeave();$("town").classList.remove("arriving");if(cityOn>=0)carUI("stadtraus");CSHIP={};cityOn=-1;buildAt=-1;$("town").hidden=true;document.body.classList.remove("intown");tsv.innerHTML="";if(sheet)shut();dirty=true}
// Die eigene Figur gibt es nicht mehr: Pfeiltasten verschieben die Ansicht
function cityStep(dt){if(cityOn<0)return;const kx=(CV.keys.r?1:0)-(CV.keys.l?1:0),ky=(CV.keys.d?1:0)-(CV.keys.u?1:0);if(kx||ky){CV.x+=kx*700*dt;CV.y+=ky*700*dt;movingCity();camClamp()}}
function cityAct(el){const go=el.dataset.go,t=cityOn;
 if(go==="info"){carUI("gebaeude");toast(el.dataset.say);return}
 if(go==="lot"){buildAt=+el.dataset.lot;open(t,"stadt");return}
 if(go==="ship"){const v=byId(el.dataset.id);if(v){cur=S.ships.indexOf(v);part="s"+v.id}open(-1,"ladung");return}
 if(go==="stadt")buildAt=-1;if(el.dataset.say&&go==="bad")toast(el.dataset.say);open(t,go)}
const cityTap=el=>cityAct(el);
function cityZoom(step,cx,cy){
 const level=clamp(CV.level+step,0,3);if(level===CV.level)return;
 const b=$("town").getBoundingClientRect(),px=cx-b.left,py=cy-b.top;
 const dk=(1/CV.z-1/CV.levels[level])/CV.base;
 CV.x+=px*dk;CV.y+=py*dk;CV.level=level;CV.z=CV.levels[level];
 hoverPoint=null;CV.drag=performance.now();moveCity()
}
// Treffer nur auf sichtbaren Pixeln: Bilder haben durchsichtige Ränder, die sonst Nachbarn verdecken
const ALPHA=new Map;
function alphaAt(img,cx,cy){const r=img.getBoundingClientRect();if(cx<r.left||cx>r.right||cy<r.top||cy>r.bottom)return 0;const src=img.getAttribute("href");let c=ALPHA.get(src);
 if(!c){const im=townCache.get(src)?.img||new Image();if(!im.src)im.src=src;if(!im.complete||!im.naturalWidth){ALPHA.set(src,null);im.onload=()=>ALPHA.delete(src);return 255}try{const cv=document.createElement("canvas");cv.width=im.naturalWidth;cv.height=im.naturalHeight;const x=cv.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const rgba=x.getImageData(0,0,cv.width,cv.height).data,mask=new Uint8Array(cv.width*cv.height);for(let i=0;i<mask.length;i++)mask[i]=rgba[4*i+3];c={mask,w:cv.width,h:cv.height};if(ALPHA.size>=100)ALPHA.delete(ALPHA.keys().next().value);ALPHA.set(src,c)}catch{return 255}}
 const s=Math.min(r.width/c.w,r.height/c.h),ox=r.left+(r.width-c.w*s)/2,oy=r.bottom-c.h*s,px=(cx-ox)/s,py=(cy-oy)/s;if(px<0||py<0||px>=c.w||py>=c.h)return 0;return c.mask[(py|0)*c.w+(px|0)]}
function pickHit(cx,cy){const seen=new Set,list=[];for(const e of document.elementsFromPoint(cx,cy)){const h=e.closest?.("#tsv [data-go]");if(h&&!seen.has(h)){seen.add(h);list.push(h)}}
 for(const h of list){const im=h.querySelectorAll("image");if(!im.length||[...im].some(i=>alphaAt(i,cx,cy)>60))return h}return null}
// Namen nur beim Drüberfahren, Gebäude mit Fenster leuchten
let hovEl=null,hoverFrame=0,hoverPoint=null;
function queueHover(x,y){
 hoverPoint=[x,y];
 if(!hoverFrame)hoverFrame=requestAnimationFrame(()=>{hoverFrame=0;if(cityOn>=0&&hoverPoint)hover(...hoverPoint)})
}
function hover(cx,cy){const h=cx==null?null:pickHit(cx,cy);if(h===hovEl&&(!h||h.isConnected))return;hovEl?.classList.remove("hov");tsv.querySelectorAll(".pin.show").forEach(p=>p.classList.remove("show"));hovEl=h;tsv.style.cursor=h&&h.dataset.go!=="info"?"pointer":"";if(!h)return;h.classList.add("hov");
 const b=h.getBoundingClientRect();let best=null,bd=1e9;for(const p of tsv.querySelectorAll(".pin")){const q=p.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;if(x<b.left||x>b.right||y<b.top-60||y>b.top+b.height*.6)continue;const d=Math.abs(x-(b.left+b.width/2))+Math.abs(y-b.top);if(d<bd){bd=d;best=p}}best?.classList.add("show")}
{const pts=new Map;let moved=0;
 tsv.addEventListener("pointerdown",e=>{cityPinch=0;hoverPoint=null;hover();tsv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=pts.size===1?0:99});
 tsv.addEventListener("pointermove",e=>{const o=pts.get(e.pointerId);if(!o){if(e.pointerType==="mouse"&&!tsv.classList.contains("moving"))queueHover(e.clientX,e.clientY);return}const n=[e.clientX,e.clientY],k=CV.base*CV.z;
  if(pts.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved>8){CV.x-=(n[0]-o[0])/k;CV.y-=(n[1]-o[1])/k;CV.drag=performance.now();moveCity()}}
  else{const m=[...pts].find(p=>p[0]!==e.pointerId)[1];cityPinch+=Math.log(Math.max(1,Math.hypot(n[0]-m[0],n[1]-m[1]))/Math.max(1,Math.hypot(o[0]-m[0],o[1]-m[1])));
   if(Math.abs(cityPinch)>.16){cityZoom(Math.sign(cityPinch),(n[0]+m[0])/2,(n[1]+m[1])/2);cityPinch=0}}pts.set(e.pointerId,n)});
 tsv.addEventListener("pointerup",e=>{if(!pts.delete(e.pointerId)||moved>8)return;const hit=pickHit(e.clientX,e.clientY);if(hit)return cityTap(hit);if(cityCall(e))return;if(sheet)shut()});
 tsv.addEventListener("pointercancel",e=>pts.delete(e.pointerId));
 // Rechtsklick ins Hafenwasser: das gewählte Schiff verholt sich dorthin (nur fürs Auge)
 tsv.addEventListener("contextmenu",e=>{e.preventDefault();if(cityCall(e))return;const{P,ax,ay,j}=cityXY(e);
  const s=ship(),g=s.at===cityOn?tsv.querySelector(`[data-cs="${s.id}"]`):null;if(!g)return toast("Wähle unten ein Schiff, das hier im Hafen liegt.");if(j<P.WT+.3)return toast("Das Schiff bleibt im Wasser. Klick rechts aufs Hafenbecken.");
  const h=g.querySelector("[data-fx]"),dx=ax-+h.dataset.fx,dy=ay-+h.dataset.fy;CSHIP[s.id]={dx,dy};g.style.transition="transform 3.5s ease-in-out";g.style.transform=`translate(${dx}px,${dy}px)`;sfx("sail",.5)});tsv.addEventListener("pointerleave",()=>{hoverPoint=null;hover()});
 tsv.addEventListener("wheel",e=>{e.preventDefault();const now=performance.now();if(e.deltaY&&now-(CV.wheel??-Infinity)>120){CV.wheel=now;cityZoom(-Math.sign(e.deltaY),e.clientX,e.clientY)}},{passive:false});
 tsv.addEventListener("keydown",e=>{const el=e.target.closest?.("[data-go]");if(el&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.stopPropagation();cityTap(el)}})}
$("tleave").onclick=leaveTown;
$("thouse").onclick=()=>{hideLots=!hideLots;$("thouse").textContent=hideLots?"Einblenden":"Ausblenden";$("thouse").setAttribute("aria-pressed",String(hideLots));cityRefresh(true)};
$("toffice").onclick=()=>open(cityOn,"kontor");
addEventListener("keydown",e=>{if(cityOn<0||sheet||war||$("enc").open||$("dlg").open||e.ctrlKey||e.metaKey||e.altKey)return;const k={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d"}[e.code];
 if(k){CV.keys[k]=true;e.preventDefault()}});
addEventListener("keyup",e=>{const k={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d"}[e.code];if(k)CV.keys[k]=false});
new ResizeObserver(()=>{if(cityOn>=0)camSize()}).observe($("town"));

// Bildquellen teilen, auch wenn ein Haus in einer Stadt mehrfach vorkommt.
const townCache=new Map();
let cityTicket=0;
function cityImages(scene){
 const urls=new Set(Array.from(scene.matchAll(/href="(img[^"]+\.webp)"/g),x=>x[1]));
 return Promise.all([...urls].map(src=>{
  if(!townCache.has(src)){
   const img=new Image();img.decoding="async";img.src=src;
   const loaded=img.decode().catch(()=>townCache.delete(src));
   townCache.set(src,{img,loaded});
   if(townCache.size>350)townCache.delete(townCache.keys().next().value)
  }
  return townCache.get(src).loaded
 }))
}
function warmHarbour(){
 if(cityOn>=0||!S?.ships?.length||navigator.connection?.saveData)return;
 const t=ship().at>=0?ship().at:HOME;
 const old=snowT;cityImages(cityScene(t));snowT=old
}

// Eine Kachel pro Abschnitt. Alle Kanten folgen denselben Achsen wie das Pflaster.
function stoneDef(snow){
 const r=seeded(912),tones=["#aa9f89","#b5aa94","#a39987","#bcb19b","#a9a18f","#c1b399","#9f998c"];
 let stones="";
 for(let row=0;row<8;row++){
  let a=0;
  while(a<128){
   const b=Math.min(128,a+(a===0&&row%2?5:9+Math.floor(r()*12))),y=row*7;
   stones+=`<path fill="${tones[Math.floor(r()*tones.length)]}" d="M${a+.4} ${y+1}l1 -.7H${b-.6}L${b-.25} ${y+5.8}l-1 .9H${a+.6}Z"/><path stroke="#eee3c5" opacity=".52" stroke-width=".65" d="M${a+1} ${y+.9}H${b-1}"/>`;a=b
  }
 }
 return `<defs><pattern id="fieldstone" width="128" height="56" patternUnits="userSpaceOnUse"><rect width="128" height="56" fill="#655f53"/>${stones}</pattern>
 <linearGradient id="stoneShade"><stop stop-color="#fff5ce" stop-opacity=".25"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#201e23" stop-opacity=".65"/></linearGradient>
 <linearGradient id="stoneFoot" x2="0" y2="1"><stop stop-color="#302b27" stop-opacity=".05"/><stop offset=".75" stop-color="#433f33" stop-opacity=".12"/><stop offset="1" stop-color="#322f22" stop-opacity=".59"/></linearGradient>
 <linearGradient id="slate"><stop stop-color="${snow?"#f6fcff":"#95a1a1"}"/><stop offset=".55" stop-color="${snow?"#bfcdd2":"#495966"}"/><stop offset="1" stop-color="#252e37"/></linearGradient></defs>`
}
function stoneBay(x,y,dir,gate,snow,offset=0){
 const top=snow?"#f7faff":"#d4c8ad",h=gate?81:53,d=dir*10;
 let s=`<g transform="matrix(1 ${dir*.5} 0 1 ${x} ${y})" pointer-events="none">
 <path fill="#342819" fill-opacity=".26" d="M-32 0H32v5h-64Z"/>
 <path fill="#60594e" stroke="#483f35" d="M${-32+d} -${h+10}h64v${h}h-64Z"/>
 <path fill="${top}" stroke="#594f40" d="M-32 -${h}l${d} -10h64l${-d} 10Z"/>
 <rect transform="translate(${-offset} 0)" x="${offset-32.25}" y="-${h}" width="64.5" height="${h}" fill="url(#fieldstone)"/>
 <rect x="-32.25" y="-${h}" width="64.5" height="${h}" fill="url(#stoneFoot)"/>
 <path stroke="#514b41" stroke-width="4" d="M-32 -${h-5}h64M-32 -4h64"/>
 <path stroke="#d3c7ac" stroke-width="2" d="M-32 -${h-6}h64M-32 -6h64"/>`;
 for(let p=-32;p<32;p+=16)s+=`<g transform="translate(${p} -${h})" stroke="#544e42" stroke-width=".8"><path fill="#756d5d" d="M${dir>0?9:0} 0v-10l${d} -10v10Z"/><path fill="url(#fieldstone)" d="M0 0v-10h9V0Z"/><path fill="${top}" d="M0 -10l${d} -10h9l${-d} 10Z"/></g>`;
 if(gate){
  s+=`<path fill="#29241f" stroke="#54483a" stroke-width="12" d="M-18 0v-27a18 18 0 0 1 36 0V0"/><path fill="none" stroke="#d6c6a9" stroke-width="9" stroke-dasharray="8 1.2" d="M-18 0v-27a18 18 0 0 1 36 0V0"/>
  <path fill="#736450" d="M-13 0h26v-6H-5Z"/><path fill="#ad873d" stroke="#473828" d="M-8 -70h16v10l-8 7-8-7Z"/><path fill="#234457" d="M-6 -68h12v7l-6 5-6-5Z"/><path stroke="#f4d293" stroke-width="2" d="M0 -67v9m-4-6h8"/>`;
  for(let i=-12;i<=12;i+=6)s+=`<path stroke="#191818" stroke-width="2" d="M${i} -35v12"/>`
 }
 for(const i of gate?[-23,23]:[0])s+=`<path stroke="#e2d4b8" stroke-width="4" d="M${i} -${h-15}v10"/><path stroke="#352e26" stroke-width="3" d="M${i-1} -${h-16}v10"/>`;
 return s+(dir>0?`<rect x="-32" y="-${h}" width="64" height="${h}" fill="#292331" opacity=".27"/>`:"")+"</g>"
}
function stoneTower(x,y,end,snow){
 let s=`<g transform="translate(${x} ${y}) scale(${end?.91:1.13})" pointer-events="none"><ellipse rx="39" ry="17" fill="#322617" fill-opacity=".32"/>`;
 for(const fill of ["url(#fieldstone)","url(#stoneShade)"])s+=`<path fill="${fill}" stroke="#433e36" d="M-31 -86h62v82c0 21-62 21-62 0Z"/>`;
 for(const z of [-12,-65,-82])s+=`<path transform="translate(0 ${z})" fill="#817768" stroke="#514838" d="M-33 0c0 22 66 22 66 0v6c0 22-66 22-66 0Z"/><path stroke="${snow?"white":"#d7c6a7"}" stroke-width="2" fill="none" d="M-33 ${z}c0 22 66 22 66 0"/>`;
 for(const i of [-22,0,22])s+=`<g transform="translate(${i} ${i?-50:-45})"><path stroke="#dccaaa" stroke-width="7" d="M0 0v16"/><path stroke="#282520" stroke-width="5" d="M-1 -1v16"/></g>`;
 for(let i=0;i<5;i++){const w=38-i*7,z=-85-i*10;s+=`<path transform="translate(0 ${z})" fill="url(#slate)" stroke="#303637" d="M-${w} 0L0 -${54-i*10} ${w} 0Q0 ${w*.86} -${w} 0Z"/>`}
 return s+`<path stroke="#443e2e" stroke-width="2" d="M0 -137v-21"/><path fill="#1e5266" stroke="#d9b469" d="M0 -157l24 5-24 6Z"/><circle cy="-158" r="2.5" fill="#f3cb70"/></g>`
}
function stoneWall(P,X,Y,add,sn,tile){
 for(const [i,j,ax] of P.wall){
  const x=X(i,j),y=Y(i,j)+9,gate=P.gates.some(([a,b])=>a===i&&b===j);
  const corner=j===P.a-1&&(i===P.a-1||i===P.b+1),end=j===P.Q-1;
  // Enden nur bis zur Turmachse führen.
  const shift=end||corner?(end||i===P.a-1?16:-16):0,dir=ax==="y"?-1:1;
  const bay=tile?tile(x,y,dir,gate,sn,(i-j)&1):stoneBay(x,y,dir,gate,sn,(i-j)*64);
  if(tile){
   if(!corner&&!end)add(i,j,bay);
   else add(i,j,tile(x,y,0,end,sn,0),1.2);
   continue
  }
  add(i,j,shift?`<g transform="translate(${x+shift} ${y+dir*shift/2}) matrix(.5 ${-dir*.25} 0 1 0 0) translate(${-x} ${-y})">${bay}</g>`:bay);
  if(corner||end)add(i,j,tile?tile(x,y,0,end,sn,0):stoneTower(x,y,end,sn),1.2)
 }
}

// Pro Saison und Form ein gemeinsames Bild statt Tausender animierter SVG-Nachbarn.
const wallTiles=new Map();
function wallTile(x,y,dir,detail,snow,odd){
 const path="img/stadt/stein/"+(snow?"w_":"");
 if(!dir)return `<image href="${path}turm.webp" x="${x-36}" y="${y-100}" width="72" height="112" pointer-events="none"/>`;
 if(!detail)return `<image href="${path}gang.webp" transform="translate(${x} ${y}) scale(${-dir} 1)" x="-36" y="-45" width="72" height="62" preserveAspectRatio="none" pointer-events="none"/>`;
 const key=[dir,detail,snow,odd].join("/");
 let url=wallTiles.get(key);
 if(!url){
  const shape=dir?stoneBay(0,0,dir,detail,snow,odd*64):stoneTower(0,0,detail,snow);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="660" viewBox="-50 -190 100 220">${stoneDef(snow)}${shape}</svg>`;
  url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
  wallTiles.set(key,url)
 }
 return `<image href="${url}" x="${x-50}" y="${y-190}" width="100" height="220" pointer-events="none"/>`
}
