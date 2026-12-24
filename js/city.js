// Stadt in Iso-Ansicht (Rauten 2:1): füllt die ganze Seite, ziehen und zoomen zum Umschauen, Gebäude antippen öffnet die Bereiche.
// Jede Stadt hat einen festen Plan (cityPlan in stadtplan.js) und eine Blickrichtung, damit das Wasser dort liegt, wo es auch auf der Karte ist.
/* Stadt */
const ROOF=["#b5482f","#8e2415","#5d6b78","#7a4a2a","#9a3b5a"];
// Wappen: Schild in Stadtfarben mit der wichtigsten Ware
const crest=t=>{const r=seeded(t*131+7),a=ROOF[Math.floor(r()*ROOF.length)],b=["#f0b429","#f4ead2","#1d6b74"][Math.floor(r()*3)];
 return`<svg class="crest" viewBox="0 0 28 32" aria-hidden="true"><path d="M2 2H26V16Q26 27 14 31Q2 27 2 16Z" fill="${a}" stroke="#2a1b12" stroke-width="1.500"/><path d="M2 2H14V31Q2 27 2 16Z" fill="${b}" opacity=".55"/><g transform="translate(6 8) scale(.67)">${ICON[T[t][3][0]]}</g></svg>`};

const HOUSEIMG=["haus/kate","haus/haus_fach","haus/patrizier"];
const W3=new Set(["geb/bad","geb/brunnen","geb/kirche","geb/kontor","geb/kran","geb/lager","geb/leuchtturm","geb/markt","geb/pfand","geb/rathaus","geb/schenke","geb/schule","geb/tor","geb/werft","geb/zunft","haus/brauerei","haus/eck","haus/fischer","haus/haus_back","haus/haus_blau","haus/haus_creme","haus/haus_ocker","haus/haus_rot","haus/kate","haus/muehle","haus/patrizier","haus/schmiede","haus/weberei","haus/raeucherei","haus/saege","haus/werkstatt","haus/ziegelei","land/gemuese","land/hanf","land/hof","land/kuehe","land/kuehe_leer","land/obst","land/schafe","land/schafe_leer","land/wein","land/weizen","werk/bernstein","werk/boettcher","werk/flachs","werk/gerber","werk/glas","werk/gold","werk/hering","werk/imker","werk/kaese","werk/kerzen","werk/kuerschner","werk/lehm","werk/leinen","werk/met","werk/metzger","werk/mine","werk/pech","werk/salz","werk/schneider","werk/seiler"]);
const WINTER={"haus/haus_fach":"winter2/creme"};
const weide=p=>/^land\/(schafe|kuehe)$/.test(p)?p+"_leer":p;// Weide ohne gemalte Tiere, die laufenden setzt leute.js
// Tiere in img/fauna: erstes Bild, Breite; bei Kuh, Schaf, Schwein noch Rück- und Vorderansicht (schräg nach rechts)
const FA={elch:[0,46],ren:[4,40],wolf:[8,34],keiler:[12,32],hirsch:[16,42],reh:[20,36],fuchs:[24,28],hase:[28,22],hund:[32,28],katze:[36,22],pferd:[40,42],kuh:[44,40,96,100],schaf:[48,34,80,84],baer:[52,44],esel:[56,36],ziege:[60,30],schwein:[64,32,88,92],huhn:[68,18],hahn:[72,20],taube:[76,16]};
// Figuren mit echten Laufbildern (4 Schritte je Richtung in img/stadt/lauf)
const WALKERS=["haendler","marktfrau","matrose","magd","junge","dame","bauer","zimmermann","fischer"];

let hideLots=false;
// Umbau-Modus: an, gewähltes Ding (Kennung), letzte Schritte zum Zurücknehmen
let cityEdit=false,cityMv=null,cityUndo=[];

/* Zeichnen als SVG: Boden hinten zuerst, dann alle Dinge nach Tiefe (isoT) sortiert */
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
// Schotter für die Landstraßen: Erde mit Steinchen, flach in die Raute gelegt
const schotter=sn=>{const r=seeded(4711),c=sn?["#fbfcfd","#dfe3e6","#c4c6c6","#a59e93"]:["#d8c7a2","#c2ae88","#a08c68","#8d8a80","#b7b0a0","#7c6a4c"];let d="";
 for(let i=0;i<150;i++){const x=r()*96,y=r()*96,a=1+r()*2.6,f=c[Math.floor(r()*c.length)];for(const X of x>90?[x,x-96]:x<6?[x,x+96]:[x])for(const Y of y>90?[y,y-96]:y<6?[y,y+96]:[y])d+=`<ellipse cx="${X.toFixed(1)}" cy="${(Y+.6).toFixed(1)}" rx="${a.toFixed(1)}" ry="${(a*.8).toFixed(1)}" fill="#3a2f1c" opacity=".3"/><ellipse cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" rx="${a.toFixed(1)}" ry="${(a*.8).toFixed(1)}" fill="${f}"/>`}
 return`<pattern id="ps" patternUnits="userSpaceOnUse" width="96" height="96" patternTransform="matrix(.75 .375 -.75 .375 0 0)"><rect width="96" height="96" fill="${sn?"#e6e8ea":"#b29a70"}"/>${d}</pattern>`};
// Wohnhäuser wachsen mit den Einwohnern: erst Katen und schmale Häuser, später Bürgerhäuser, zuletzt Patrizierhäuser
const homeMix=t=>{const s=S.pop[t]/25000,g=S.pop[t]/Math.max(1500,T[t][5]);return[Math.round(12*clamp(.66-.6*s-.5*(g-1),.08,.66)),Math.round(12*clamp(.55*(s-.3)+.3*(g-1.1),0,.42))]};
const homeImg=(t,s,img)=>{const[lo,hi]=homeMix(t),q=(s*7+t*5)%12;return q<lo?(q%3===2?"haus/haus_back":"haus/kate"):q>=12-hi?"haus/patrizier":img==="haus/patrizier"?"haus/haus_creme":img};
// Ein Bild mit Fußpunkt unten Mitte; im Winter Schneebild oder weiße Schicht
function estateArt(img,x,y,w,stage){
 const extra=stage>=2?spr("geb/lager",x-w*.25,y-w*.15,w*.64):"";
 return extra+spr(img,x+(extra?w*.085:0),y,extra?w*.91:w)
  +(stage?spr("bau/faesser",x-w*.26,y-w*.025,w*.29):"")
  +(stage>=3?spr("bau/karren",x+w*.29,y-w*.03,w*.33):"")
}
function spr(p,x,y,w){const sn=snowy(),own=/^baum\//.test(p),win=sn&&(W3.has(p)?"w/"+p:WINTER[p]);const src=own?(sn?p.replace("/","/w_"):p.startsWith("baum/")&&season()===2?p.replace("/","/h_"):p):win?win:sn&&/^bau\//.test(p)?"schnee/"+p.replace("/","_"):p;const h=w*1.7,frost=sn&&!own&&!win&&!/^bau\//.test(p);
 const img=`<image href="img/stadt/${src}.webp" x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"${frost?' class="frost"':/^(geb|haus)\/(patrizier|rathaus|markt|kirche|haus_rot|haus_blau)$/.test(src)?' class="cityBrick"':""}${cityFace(src,x,y)}/>`;
 return p.startsWith("baum/")&&(x+y)%5===0?`<g class="sway" style="animation-delay:-${((x*7+y*3)%50/10).toFixed(1)}s">${img}</g>`:img}
// Ersatz, falls ein Bild fehlt: einfacher Iso-Körper (liegt unter dem Bild)
// Stadtbild als Teile: base (Boden), L (Dinge nach Tiefe), tail (Umbau, Schilder). cityBild tauscht nur, was sich geändert hat
// Fischerei am Ufer: Hütte auf dem Kai, davor ein Steg auf Pfählen und das Boot. In Betrieb fährt es hinaus und kommt zurück (regung.js)
const fischLauf=t=>{const k=S.kon[t];return!!k?.biz[2]&&bizStats(k,2).now>0};
function fischerei(P,o,lv,lauf){const X=(i,j)=>isoX(P,i,j),Y=(i,j)=>isoY(P,i,j),x=X(o.i,o.j),y=Y(o.i,o.j)+TH/2,p=(i,j,h=0)=>`${X(i,j)} ${Y(i,j)-h}`,um=P.um,a=o.i+.12,b=o.i+(lv>1?.5:.42),u=o.j+.42,v=o.j+(um?lv>1?2.7:2.4:lv>1?1.55:1.3),fx=X(o.i,o.j+4),fy=Y(o.i,o.j+4);
 const pf=(um?[[b,v],[b,(u+v)/2],[b,(u+3*v)/4]]:[[a,v],[b,v],[b,(u+v)/2]]).map(([i,j])=>`<path d="M${p(i,j,3)}V${Y(i,j)+13}" stroke="#4a3420" stroke-width="5" stroke-linecap="round"/>`).join("");
 KZTIERE.mark(Math.min(x,fx)-TW/2,Math.min(y-TW*.9,fy-TH),Math.max(x,fx)+TW/2,Math.max(y,fy+TH/2));
 const haus=spr(lv>2?"haus/raeucherei":"haus/fischer",x,y,TW*1.02),bx=o.i-(um?.3:.22),bj=o.j+(um?2.2:1.05),
  boot=`<g class="${lauf?"fang":"bob"}" style="animation-delay:-${o.i*17%60}s">${spr("gasse/ruderboot",X(bx,bj),Y(bx,bj)+TH*.3,TW*.5)}</g>`,kram=(p,i,j,h,w)=>spr(p,X(o.i+i,o.j+j),Y(o.i+i,o.j+j)+h,TW*w);
 // Wasser oben: Boot und Steg liegen hinter der Hütte, der Steg reicht weiter hinaus
 return(um?boot:haus)
  +pf+`<path d="M${p(a,u,4)}L${p(b,u,4)}L${p(b,v,4)}L${p(a,v,4)}Z" fill="url(#pk)" stroke="#3d2b1a" stroke-width="1.5"/><path d="M${p(um?b:a,um?u:v,4)}L${p(b,v,4)}v6L${p(um?b:a,um?u:v,-2)}Z" fill="#4f3822"/>`
  +(um&&lv>2?kram("gasse/netze",.32,2.5,7,.34):"")+(lv>1?kram("bau/faesser",.3,um?1.9:.95,8,.24):"")+(!um&&lv>2?kram("gasse/netze",.32,1.4,7,.34):"")
  +(um?haus:boot)}
function cityScene(t,v){KZTIERE.sceneStart();pinLayer="";snowT=t;const P=cityPlan(t,v),{n,g,um}=P,X=(i,j)=>isoX(P,i,j),Y=(i,j)=>isoY(P,i,j),r=seeded(P.seed),sea=season(),iced=snowy()&&ICY.includes(t);
 const sn=snowy(),E=P.E,dia=(i,j)=>{const x=Math.round(X(i,j)),y=Math.round(Y(i,j));return`M${x} ${y-TH/2}l${TW/2} ${TH/2}l${-TW/2} ${TH/2}l${-TW/2} ${-TH/2}z`};
 const pat=(id,src,k,m=1)=>`<pattern id="${id}" patternUnits="userSpaceOnUse" width="256" height="256" patternTransform="matrix(${m*k} ${k/2} ${-m*k} ${k/2} 0 0)"><image href="img/${src}.webp" width="256" height="256" preserveAspectRatio="none"/></pattern>`;
 const gsrc=GROUND.gras[sn?1:sea===2?2:0],wsrc=GROUND.wasser[iced?1:0];
 let s=`<defs>${pat("pg",gsrc,1)}${pat("pp",GROUND.pflaster[sn?1:0],.5)}${pat("pk",GROUND.kai[0],.5,P.sp?-1:1)}${schotter(sn)}${pat("pw",wsrc,1.2)}</defs>`;
 // große Flächen: Land bis weit hinaus, Meer ab der Wasserzeile
 const corner=(i,j)=>`${X(i,j)} ${Y(i,j)}`;
 s+=`<path d="M${corner(-E-30,-E-30)}L${corner(n+E+30,-E-30)}L${corner(n+E+30,P.WT-.5)}L${corner(-E-30,P.WT-.5)}Z" fill="url(#pg)"/>`;
 s+=`<path d="M${corner(-E-30,P.WT-.5)}L${corner(n+E+30,P.WT-.5)}L${corner(n+E+30,n+E+30)}L${corner(-E-30,n+E+30)}Z" fill="url(#pw)"/>`;
 // Straßen, Platz und Kai als je ein Pfad, damit keine Fugen entstehen
 const bebaut=o=>o&&!o.tree&&!o.ufer&&(o.lot==null||S.lots[t][o.lot]||!lotDa(t,o.lot)||lotTaken(t,o.lot))&&(o.found==null||has(t,o.found));
 let dp="",dk="";for(let i=P.i0;i<P.i1;i++)for(let j=P.j0;j<n;j++){const c=g[i][j];if(c.k==="kai")for(let k=um?1:1+KB;k<=1+KB;k++)dk+=dia(i,P.Q-1+k/(1+KB));else if(c.k==="pflaster"||bebaut(c.o)&&i>=P.a&&i<=P.b&&j>=P.c)dp+=dia(i,j)}// Wasser oben: der Kai ist im Bild breiter
 // Feldwege vor den Toren
 const rd=P.roads.map(q=>"M"+q.map(([i,j])=>corner(i,j)).join("L")).join("");
 for(const w of [[58,sn?"#cfd3d6":"#6f6a3c",.35,"3 5 6 4"],[52,sn?"#c9c6c0":"#8b7a57",.75,"9 2 5 3 12 2"],[46,"url(#ps)",1]])s+=`<path d="${rd}" fill="none" stroke="${w[1]}" stroke-width="${w[0]}" opacity="${w[2]}"${w[3]?` stroke-dasharray="${w[3]}"`:""}/>`;
 s+=`<path d="${dk}" fill="url(#pk)"/><path d="${dp}" fill="url(#pp)"/>`;
 // Dinge sammeln: [Tiefe, svg]
 const L=[];const add=(i,j,svg,dz=0)=>L.push([isoT(P,i,j)+dz+i*.001,svg]);
 // Neben Wehrtürmen im Umland nichts hinstellen
 const TPOS=P.tow.filter((_,k)=>S.tow[t].at[k]||S.tow[t].r?.[k]!=null||S.tow[t].b&&S.tow[t].bk===k),nearT=(i,j)=>TPOS.some(([a,b])=>Math.abs(a-i)<=1&&Math.abs(b-j)<=1);
 // Mauerbau: die neue Linie wächst Stück für Stück, vorn stehen Gerüst und Maurer
 const wb=S.wbau?.[t],neu=wb?mauerNeu(P,wb.k):[],fertig=wb?Math.floor(wb.p*neu.length):0,neuK=new Set(neu.map(q=>q[0]+","+q[1]));
 for(const[i,j,img]of P.out)if(!nearT(i,j)&&[[0,0],[-1,0],[0,-1]].every(([a,b])=>!neuK.has(isoNeben(P,i,j,a,b).join())))add(i,j,spr(weide(img),X(i,j),Y(i,j)+TH/2,TW*1.02));
 const lotsOk=!!S.kon[t];
 for(const o of P.objs){const vf=vornFeld(P,o),tz=(um&&o.j>=P.WT?-902:isoT(P,...vf))+o.i*.001,add=(i,j,svg)=>L.push([tz,cityEdit&&o.mv?`<g data-mv="${o.key}">${svg}</g>`:svg]);const x=X(...vf),y=Y(...vf)+TH/2,w=(o.big?TW*1.9:TW*(o.w||1.02))*(o.deco?.62:1);
  if(hideLots&&o.found!=null)continue;
  if(o.found!=null&&!has(t,o.found)){if(building(t,"f",o.found))add(o.i,o.j,spr("bau/bau2",x,y,TW)+pin(x,y-TW*1.1,FOUND[o.found][0]+" im Bau","site"));continue}
  const fam=o.lot!=null&&famOthers().find(f=>f.lots?.[t]?.[o.lot]),fl=fam&&fam.lots[t][o.lot];
  if(o.ufer&&o.lot!=null&&!S.lots[t][o.lot]){// Uferplatz: leer nur zu sehen, wenn man hier bauen darf, belegt von einer anderen Familie mit deren Hütte
   if(fl){add(o.i,o.j,fl.end?spr("bau/bau2",x,y,TW):hitBox("betrieb",bizName(2),x-TW*.45,y-TW*.9,TW*.9,TW*.9,fischerei(P,o,fl.lv||1,!iced),`data-biz="2" data-lot="${o.lot}"`));continue}
   if(!lotsOk||bauWahl&&!amUfer(bauWahl.w,bauWahl.i))continue}
  if(fl?.w==="b"&&!fl.end){add(o.i,o.j,hitBox("betrieb",bizName(fl.i),x-TW*.45,y-TW*1.3,TW*.9,TW*1.3,estateArt(BIZIMG[fl.i],x,y,TW,(fl.lv||1)-1),`data-biz="${fl.i}" data-lot="${o.lot}"`));continue}
  if(o.lot!=null){if(!S.lots[t][o.lot]&&(!lotDa(t,o.lot)||lotTaken(t,o.lot))){if(!o.out||lotTaken(t,o.lot))add(o.i,o.j,spr(homeImg(t,o.s,CHOUSES[(o.lot*7+t)%CHOUSES.length]),x,y,TW*1.02));else if(bauWahl)add(o.i,o.j,hitBox("lotzu","Bauplatz, noch nicht frei",x-TW*.36,y-TH*.86,TW*.72,TH*.72,`<g class="lotfree zu"><path d="M${x} ${y-TH*.9}l${TW*.4} ${TH*.4}l${-TW*.4} ${TH*.4}l${-TW*.4} ${-TH*.4}z"/></g>`,`data-lot="${o.lot}"`));continue}const l=S.lots[t][o.lot];if(hideLots&&l)continue;
   // Freier Bauplatz: nur eine abgesteckte Fläche, mit Kontor zum Antippen
   if(!l&&bauWahl&&!lotFuer(o.lot,bauWahl.w,bauWahl.i))continue;
   if(!l){const art=`<g class="lotfree${bauWahl?" wahl":""}"><path d="M${x} ${y-TH*.9}l${TW*.4} ${TH*.4}l${-TW*.4} ${TH*.4}l${-TW*.4} ${-TH*.4}z"/>${[[0,-.9],[.4,-.5],[0,-.1],[-.4,-.5]].map(([a,b])=>`<path class="pf" d="M${x+a*TW} ${y+b*TH}v-7"/>`).join("")}${lotsOk?`<path class="plus" d="M${x-9} ${y-TH*.5}h18M${x} ${y-TH*.5-9}v18"/>`:""}</g>${bauWahl?`<g class="geist">${estateArt(bauBild(bauWahl.w,bauWahl.i),x,y,TW,0)}</g>${bauWahl.w==="b"&&nbVor(t,bauWahl.i,o)?`<text class="nbv" x="${x}" y="${y-TH*.5+26}" text-anchor="middle">+${Math.round(nbVor(t,bauWahl.i,o)*100)} %</text>`:""}`:""}`;
    add(o.i,o.j,lotsOk?hitBox("lot",o.ufer?"Freier Uferplatz für eine Fischerei":"Freier Bauplatz",x-TW*.36,y-TH*.86,TW*.72,TH*.72,art,`data-lot="${o.lot}"`):art);continue}
   if(l.end){const k=clamp((S.t-(l.b??S.t-1))/Math.max(1,l.end-(l.b??l.end-1)),0,1);add(o.i,o.j,hitBox("lot","Baustelle",x-TW/2,y-TW*1.2,TW,TW*1.2,spr("bau/bau"+(1+Math.min(2,Math.floor(k*3))),x,y,TW)+person(x-20,y-10,"#6b3a7a","work")+pin(x,y-TW*1.35,`Fertig am ${dstr(l.end)}`,"site"),`data-lot="${o.lot}"`));continue}
   const img=l.w==="h"?HOUSEIMG[l.i]:l.w==="b"?BIZIMG[l.i]:"geb/schule";
   add(o.i,o.j,hitBox(l.w==="b"?"betrieb":"stadt",whatName(l.w,l.i),x-TW*.45,y-TW*1.3,TW*.9,TW*1.3,(o.ufer?fischerei(P,o,l.lv||1,!iced&&fischLauf(t)):estateArt(img,x,y,TW,l.w==="b"?(l.lv||1)-1:0))+ownFlag(x+TW*.18,y-TW*(!o.ufer?1.05:l.lv>2?.66:.5)),l.w==="b"?`data-biz="${l.i}" data-lot="${o.lot}"`:"")+pin(x,y-TW*1.4,whatName(l.w,l.i)+(l.w==="b"?" · "+(l.lv||1):l.w==="h"?" · "+(l.i+1):""),"own"));continue}
  let img=o.img;
  if(o.house&&img!=="haus/fischer")img=homeImg(t,o.s,img);
  if(o.house)r(); // Zufallsfolge für Personen und Dekoration beibehalten
  if(o.lot==null)img=weide(img);
  const stage=o.kontor&&S.kon[t]?storeStage(S.kon[t]):0;
  const art=o.kontor&&S.kon[t]?estateArt(stage===4?"geb/kontor_gold":img,x,y,w,stage)+ownFlag(x+TW*.22,y-TW*1.1):spr(img,x,y,w);
  if(o.ufer){add(o.i,o.j,hitBox("betrieb",o.name,x-TW*.45,y-TW*.9,TW*.9,TW*.9,fischerei(P,o,1,!iced),`data-biz="2"`));continue}
  if(!o.go){add(o.i,o.j,art);continue}
  const name=o.kontor?(S.kon[t]?"Dein Kontor · "+(stage+1):"Kontorhaus"):o.go==="rathaus"&&o.name==="Rathaus"&&S.offers.some(q=>q.t===t)?"Rathaus · Aufträge":o.pawn&&!S.debt?"Pfandhaus · schuldenfrei":o.name;
  const extra=o.biz!=null?`data-biz="${o.biz}"`:o.say?`data-say="${o.say.replace(/"/g,"")}"`:o.bath?`data-say="Im Badehaus erzählt man sich: ${gossip(t).replace(/"/g,"")}"`:"";
  const hh=o.big?TW*1.6:o.deco?TW*.5:TW*1.15,hw=o.big?TW*1.6:o.deco?TW*.55:TW*.85;
  add(o.i,o.j,hitBox(o.go,o.name,x-hw/2,y-hh,hw,hh,art,extra)+(o.pin?pin(x,y-hh-14,name,(o.kontor&&S.kon[t]?"own ":"")+"key"):""))}
 const wall=has(t,4),tw=S.tow[t];
 if(wall)stoneWall(P,X,Y,add,sn);
 if(!wb&&building(t,"f",4))s+=pin(X(P.mi,P.c-1),Y(P.mi,P.c-1)-TW*1.2,"Stadtmauer im Bau","site");
 neu.forEach(([i,j,n],k)=>{const x=X(i,j),y=Y(i,j);if(P.g[i]?.[j]?.o)return;if(k<fertig){for(const q of[].concat(n||[]))add(i,j,stein(steinName(P,q),x,y,sn))}else if(k<fertig+2)add(i,j,spr("bau/bau"+(k===fertig?2:1),x,y+TH/2,TW*.9)+(k===fertig?person(x-22,y+TH/2-6,"#6b3a7a","work")+pin(x,y-TW,`Stadtmauer ${Math.floor(wb.p*100)} %${wb.w?" · der Bau ruht":""}`,"site"):""));else add(i,j,`<path d="M${x-9} ${y}v-12M${x+9} ${y}v-12M${x-11} ${y-9}h22" stroke="#6b4a28" stroke-width="3" fill="none"/>`)});
 // Türme an den vier Ecken. Wo keiner steht, hat die Mauer nur eine niedrige runde Ecke. Zerschossene Türme bleiben als Ruine liegen, bis jemand sie neu baut
 P.tow.forEach(([i,j],k)=>{const st=tw.at[k],x=X(i,j),y=Y(i,j),bau=tw.b&&tw.bk===k,ru=tw.r?.[k];if(!st&&!bau&&ru==null&&!wall)return;
  const heil=Math.floor(turmHp(tw,k)*100),art=st?stein("t"+st,x,y,sn):bau?(wall?stein("e0",x,y,sn):"")+spr("bau/bau2",x,y+TH/2,TW):stein(ru!=null?"r0":"e0",x,y,sn),
   say=`${turmName(t,k)}: ${st?`${TSTAGE[st][0]}, Stufe ${st} von 3${heil<100?`, zerschossen auf ${heil} %, die Maurer flicken ihn`:""}`:ru!=null?`Ruine, zerstört am ${dstr(ru)}`:bau?"Baustelle":"Hier steht kein Turm, nur die Mauer"}.${bau?` Fertig am ${dstr(tw.b)}.`:mayor(t)?st<3?` ${st?"Ausbauen":ru!=null?"Neu bauen":"Bauen"} kannst du ihn im Rathaus.`:"":ru!=null?" Bis die Stadt ihn wieder aufbaut, vergehen Jahre.":st?" Ausbauen lässt ihn der Bürgermeister.":""}`,hh=TW*(st?1.15:.75);
  add(i,j,hitBox("info",turmName(t,k),x-TW*.24,y-hh,TW*.48,hh+TH*.3,art,`data-tk="${k}" data-say="${say}"`)+(bau?pin(x,y-hh-14,(ru!=null?"Wiederaufbau bis ":st?"Ausbau bis ":"Bau bis ")+dstr(tw.b),"site"):""),.02)});
 // Alles im Wasser liegt vor dem Kai und seinen Leuten, bei Wasser oben dahinter, untereinander nach Tiefe. Schiffe setzt hafen.js dazu
 let wl="";const wasser=(y,h)=>wl+=`<g data-y="${y}">${h}</g>`;
 if(!hideLots&&has(t,2)){const[i,j]=P.light,x=X(i,j),y=Y(i,j)+TH/2;wasser(y,hitBox("info","Leuchtturm",x-TW*.3,y-TW*1.6,TW*.6,TW*1.6,spr("geb/leuchtturm",x,y,TW*.9),`data-say="Leuchtturm von ${T[t][0]}: ${FOUND[2][3]}"`)+pin(x,y-TW*1.7,"Leuchtturm"))}
 else if(!hideLots&&building(t,"f",2)){const[i,j]=P.light;wasser(Y(i,j)+TH/2,spr("bau/bau1",X(i,j),Y(i,j)+TH/2,TW*.9)+pin(X(i,j),Y(i,j)-TW,"Leuchtturm im Bau","site"))}
 const boote=Math.min(P.h+1,docked(t).length+S.riv.filter(v=>v.at===t).length);for(let k=0;k<boote;k++){const i=P.mi-P.h+liegeplatz(P,k)*2,x=X(i,P.WT),y=Y(i,P.WT)+liegFuss(P);KZTIERE.mark(x-TW*.6,y-TW*1.3,x+TW*.6,y)}
 L.push([um?-900:900,`<g id="cwasser">${wl}</g>`]);if(um)L.push([901,'<g id="cnamen" pointer-events="none"></g>']);
 // Laufende Leute und Tiere setzt leute.js zwischen die Tiefenmarken. Hier stehen nur die, die etwas zu tun haben
 const idle=h=>`<g class="idle" style="animation-delay:-${(r()*3).toFixed(1)}s">${h}</g>`;
 const im=(p,x,y,w,h,ex="")=>`<image href="img/stadt/${p}.webp" x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"${ex}/>`,pk=a=>a[Math.floor(r()*a.length)];
 const kai=[];for(let i=0;i<n;i++)if(g[i][P.Q].k==="kai"&&!g[i][P.Q].o&&Math.abs(i-P.mi)<=P.h)kai.push([i,P.Q]);
 const near=(o,p)=>{if(!o)return;const q=[[1,0],[0,1],[1,1],[-1,1]].map(([a,b])=>isoNeben(P,...vornFeld(P,o),a,b)).find(([i,j])=>{const c=g[i]?.[j];return c&&!c.o&&c.k==="pflaster"});if(!q)return;const x=X(...q)-14,y=Y(...q)+2;KZTIERE.mark(x-20,y-60,x+20,y);add(q[0],q[1],idle(im("arbeit/"+p,x,y,40,62)),-.2)},ob=x=>P.objs.find(o=>o.img===x);
 near(ob("geb/kirche"),"prediger");near(ob("geb/schenke"),"laute");near(ob("gasse/st_gemuese"),"stand");
 // Wachen stehen innen am Tor, vor dem Betrachter: Lage im Bild je Mauerseite
 if(has(t,4))for(const[i,j]of P.gates){const q=isoNeben(P,i,j,...{n:[.42,.55],w:[.55,.42],o:[-.6,.42],s:[.42,-.6]}[steinName(P,"tor"+(j===P.c-1?"n":i<P.mi?"w":"o")).at(-1)]);add(...q,idle(im("arbeit/wache",X(...q),Y(...q),36,56)),0)}
 for(const p of["fisch","netz","kiste"].slice(0,Math.floor(kai.length/3))){const[i,j]=kai.splice(Math.floor(r()*kai.length),1)[0],x=X(i,j)+(r()-.5)*24,y=Y(i,j)+TH*.3;KZTIERE.mark(x-20,y-60,x+20,y);add(i,j,idle(im("arbeit/"+p,x,y,40,62)),.25)}
 // Möwen ziehen übers Wasser hinter den Segeln, Schwäne und Enten schwimmen, Möwen sitzen am Kai
 for(let k=0;k<5;k++){const x=r()*P.W,y=Y(um?P.mi-2:0,P.WT)+r()*220-60;L.push([899,`<g class="gull" style="--d:${10+r()*8}s;animation-delay:${-r()*10}s"><g class="flap" style="animation-delay:-${r().toFixed(2)}s"><g class="f1">${im("voegel/m1",x,y,34,26)}</g><g class="f2">${im("voegel/m3",x,y,34,26)}</g></g></g>`])}
 for(let k=0;k<3;k++){const i=P.mi-P.h+r()*2*P.h,j=P.WT+2.6+r(),x=X(i,j),y=Y(i,j);L.push([um?-901:0,`<g class="swim">${im(r()<.5?"voegel/schwan":"voegel/ente",x,y,r()<.5?30:22,26)}</g>`])}
 for(let k=0;k<Math.min(3,kai.length/4);k++){const[i,j]=pk(kai);KZTIERE.mark(X(i,j)+9,Y(i,j)+TH*.5-26,X(i,j)+31,Y(i,j)+TH*.5);add(i,j,im(r()<.5?"voegel/pfahl":"voegel/moewe",X(i,j)+20,Y(i,j)+TH*.5,22,26),.4)}
 // Auf dem breiten Kai liegt Kram
 if(um)for(let i=P.mi-P.h;i<=P.mi+P.h;i++)if(r()<.45){const j=P.Q-1+(r()<.5?1:2)/(1+KB);add(i,j,spr(pk(["bau/faesser","gasse/saecke","gasse/netze","bau/faesser","gasse/anker"]),X(i,j),Y(i,j)+TH*.4,TW*.44))}
 // Tiefenmarken und Platz für den seltenen Gast (tiere.js setzt ihn in die passende Ebene und prüft, dass nichts davor steht)
 for(let d=-2*E-2;d<=2*n+2*E+2;d++)L.push([d-.005,`<g class="kzz" data-z="${d}"></g>`]);
 L.sort((p,q)=>p[0]-q[0]);const base=s;s="";
 // Umbau: freie Felder grün, belegte golden (tauschen), das gewählte Ding obenauf
 if(cityEdit&&cityMv){let fr="",sw="";const me=P.objs.find(o=>o.key===cityMv);for(let i=P.i0;i<P.i1;i++)for(let j=P.j0;j<P.Q;j++)if(P.open(i,j)){const o=g[i][j].o;if(o!==me)o&&!(o.lot!=null&&o.out&&!lotDa(t,o.lot)&&!S.lots[t][o.lot])?sw+=dia(i,j):fr+=dia(i,j)}
  s+=`<g class="mvmap"><path d="${fr}" fill="#59c36a66" stroke="#eaffd9" stroke-width="2"/><path d="${sw}" fill="#f0b42933" stroke="#ffe08a88" stroke-width="1.500"/>`;
  if(me){const x=X(me.i,me.j),y=Y(me.i,me.j)+TH/2,l=me.lot!=null?S.lots[t][me.lot]:null,img=me.lot==null?me.img:!l?"bau/bauplatz":l.end?"bau/bau2":l.w==="h"?HOUSEIMG[l.i]:l.w==="b"?BIZIMG[l.i]:"geb/schule";s+=`<path d="${dia(me.i,me.j)}" fill="#fff6" stroke="#fff" stroke-width="3"/><g class="mvsel">${spr(img,x,y,TW*1.02)}</g>`}s+="</g>"}
 if(banned(t))s+=`<rect x="-2000" y="-2000" width="${P.W+4000}" height="${P.H+4000}" fill="#3a0a0a55"/>`+pin(P.W/2,TOP,"Du bist hier geächtet!","site");
 s+=pinLayer;pinLayer=null;return{base,L:L.map(x=>x[1]).filter(Boolean),tail:s}}
// Nur ausgetauschte Teile neu ins Bild setzen. Alles andere bleibt stehen: kein Flackern, Rauch und Bäume laufen weiter
let cbTeile=null;
const cbTeil=h=>h.startsWith('<g class="kzz"')||h.startsWith('<g id="cwasser"')?h:`<g>${h}</g>`;
function cityBild(z){const H=z.L.map(cbTeil);
 if(!cbTeile||!tsv.childElementCount){tsv.innerHTML=`<g id="cboden">${z.base}</g><g class="things">${H.join("")}</g><g id="cschild">${z.tail}</g>`;const th=tsv.querySelector(".things");cbTeile={base:z.base,tail:z.tail,L:H.map((h,i)=>[h,th.children[i]])};th.insertAdjacentHTML("beforeend",'<g id="kzgast" pointer-events="none"></g>');return}
 const c=cbTeile,th=tsv.querySelector(".things");if(c.base!==z.base){tsv.querySelector("#cboden").innerHTML=z.base;c.base=z.base}if(c.tail!==z.tail){tsv.querySelector("#cschild").innerHTML=z.tail;c.tail=z.tail}
 tsv.querySelectorAll(".akt").forEach(e=>e.remove());const wo=new Map;c.L.forEach(([h],i)=>{if(!wo.has(h))wo.set(h,[]);wo.get(h).push(i)});
 const neu=[],off=document.createElementNS("http://www.w3.org/2000/svg","g");let p=0,last=null;
 for(const h of H){const q=wo.get(h);while(q?.length&&q[0]<p)q.shift();let e;if(q?.length){const i=q.shift();for(;p<i;p++)c.L[p][1].remove();p=i+1;e=c.L[i][1]}else{off.innerHTML=h;e=off.firstElementChild;if(last)last.after(e);else th.prepend(e)}neu.push([h,e]);last=e}
 for(;p<c.L.length;p++)c.L[p][1].remove();c.L=neu;th.append(tsv.querySelector("#kzgast"))}
const ownFlag=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0V-21" stroke="#573419" stroke-width="1.6"/><path d="M0-20L15-19 10-15 14-11 0-12Z" fill="#932626" stroke="#f6ce7b" stroke-width=".8"/><path d="M4-20v8M0-16l11 1" stroke="#fff1bc" stroke-width="1.6"/></g>`;

/* Bedienung: Kamera ziehen und zoomen, Gebäude antippen */
// Klick oder Tippen in der Stadt: Lage im Raster (j ab P.WT ist Hafenwasser)
function cityXY(e){const P=cityPlan(cityOn),b=$("town").getBoundingClientRect(),k=CV.base*CV.z,ax=CV.x+(e.clientX-b.left)/k,ay=CV.y+(e.clientY-b.top)/k,[i,j]=isoFeld(P,ax,ay);return{P,ax,ay,i,j}}
// Ins Hafenwasser tippen holt das unten gewählte Schiff her, wenn es nicht schon hier liegt
function cityCall(e){if(cityOn<0)return false;const{P,j,ax,ay}=cityXY(e),s=ship()&&convLead(ship());if(!s||j<P.WT+.3)return false;if(ohneWahl())return true;if(mehrS().length>1&&mehrS().some(v=>v.at!==cityOn))return sailAll({t:cityOn}),true;
 if(s.at===cityOn){const u=Math.max(0,P.WT+.7-j);if(!HAFEN.hin(s.id,ax+P.see[0]*u*TW/2,ay+P.see[1]*u*TH/2,j<P.WT+1.5))return false;sfx("sail",.5);return true}
 if(s.at<0&&s.to===cityOn&&!s.anchor)return toast(`Die ${s.name} ist schon unterwegs hierher.`),true;
 const los=()=>sailTo({t:cityOn});if(s.route)askBox(`Die <b>${s.name}</b> fährt eine feste Route. Soll sie die Route unterbrechen und nach ${T[cityOn][0]} segeln?`,los,"Nein","Segel setzen");else los();return true}
let cityOn=-1,citySig="",buildAt=-1,cityLeut="",cityWart="";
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
 // Auf ganze Bildpunkte gerundet, sonst malt der Browser beim Schieben bei jedem Schritt alles neu
 const k=CV.base*CV.z,d=globalThis.devicePixelRatio||1,r=v=>Math.round(v*d)/d;
 const[x0,y0,bw,bh]=cBox();CV.x=clamp(CV.x,x0,x0+bw-vbW());CV.y=clamp(CV.y,y0,y0+bh-vbH());
 tsv.style.transform="translate3d("+r((x0-CV.x)*k)+"px,"+r((y0-CV.y)*k)+"px,0) scale("+k+")"
}
// Ausschnitt der Zeichnung: nah nur das Stadtgebiet, in den beiden fernsten Zoomstufen (Stufe unter ZNAH) auch der Wald ringsum (CV.fern)
const ZNAH=2,cBox=()=>{const P=cityPlan(cityOn);return CV.level<ZNAH&&CV.fern||[P.bx[0],P.by[0],P.bx[1]-P.bx[0],P.by[1]-P.by[0]]};
const sichtBox=()=>cBox().join(" ");
// Größe der Zeichnung setzen. Wald für den fernen Ausschnitt entsteht erst, wenn man so weit herauszoomt
function camBlatt(){const[,,bw,bh]=cBox();tsv.setAttribute("viewBox",sichtBox());tsv.style.width=bw+"px";tsv.style.height=bh+"px";tsv.classList.toggle("fern",CV.level<ZNAH);cityFern()}
function cityFern(){const th=tsv.querySelector(".things");if(!th||CV.level>=ZNAH)return;const t=cityOn,P=cityPlan(t),[x0,y0,bw,bh]=CV.fern,key=[t,CV.fern,snowy(),season(),S.wide[t]||0].join("|");if(tsv.querySelector("#cfern0")?.dataset.k===key)return;
 tsv.querySelectorAll("#cfern0,#cfern1").forEach(e=>e.remove());const r=seeded(P.seed+5),A=["",""],H=T[t][2]<950?["fichte","kiefer","tanne_k","birke"]:["eiche","buche","linde","fichte"],D=[];
 for(let i=-44;i<P.n+44;i++)for(let j=-44;j<P.Q-1;j++){const x=isoX(P,i,j),y=isoY(P,i,j),q=r(),q2=r();if(q>.5||i===P.mi||j===P.mj||x<x0-70||x>x0+bw+70||y<y0-40||y>y0+bh+200||x>P.bx[0]-90&&x<P.bx[1]+90&&y>P.by[0]-60&&y<P.by[1]+200)continue;D.push([isoT(P,i,j),x,y,H[Math.floor(q2*4)]])}
 D.sort((a,b)=>a[0]-b[0]);for(const[,x,y,b]of D)A[y<P.by[1]?0:1]+=spr("baum/"+b,x,y+TH/2,TW);
 th.insertAdjacentHTML("beforebegin",`<g id="cfern0" pointer-events="none"></g>`);th.insertAdjacentHTML("afterend",`<g id="cfern1" pointer-events="none"></g>`);const g=tsv.querySelector("#cfern0");g.innerHTML=A[0].replaceAll('class="sway"','');tsv.querySelector("#cfern1").innerHTML=A[1].replaceAll('class="sway"','');g.dataset.k=key}
function camSize(){
 const b=$("town").getBoundingClientRect();if(!b.width||cityOn<0)return;
 const P=cityPlan(cityOn),bw=P.bx[1]-P.bx[0],bh=P.by[1]-P.by[0];
 CV.w=b.width;CV.h=b.height;
 const min=Math.max(b.width/bw,b.height/bh);
 CV.base=Math.max(min*1.35,b.width/(TW*(b.width<700?6.5:9)));
 const lo=Math.max(.56,min/CV.base);
 // Zwei Stufen weiter heraus als das Stadtgebiet: dafür wächst der Ausschnitt um die Stadtmitte, bis er das Fenster füllt
 CV.levels=[lo/1.82,lo/1.35,lo,(lo+1)/2,1,1.22];CV.z=CV.levels[CV.level??4];
 {const k=CV.base*CV.levels[0]*.92,w=CV.w/k/2,h=CV.h/k/2,x=isoX(P,P.mi,P.mj+.5),y=isoY(P,P.mi,P.mj+.5),x0=Math.floor(Math.min(P.bx[0],x-w)),y0=Math.floor(Math.min(P.by[0],y-h));CV.fern=[x0,y0,Math.ceil(Math.max(P.bx[1],x+w))-x0,Math.ceil(Math.max(P.by[1],y+h))-y0]}
 camBlatt();camClamp()
}
function prosperity(t){
 return clamp(Math.floor((S.pop[t]/T[t][5]-1)*6+sum(S.homes[t])*.5+foundN(t)*.5+(S.wide[t]||0)+satisfaction(t)/32),0,5)
}
function streetCrowd(t){return clamp(8+Math.floor(S.pop[t]/650)+Math.ceil((S.residents?.[t]||0)/5),9,36)}
function cityKey(t){return[t,homeMix(t),month(),S.wide[t]||0,JSON.stringify(S.cpos?.[t]||0),cityEdit,cityMv,bauWahl?1:0,plots(t),fischLauf(t),JSON.stringify(S.lots[t]),S.found[t].join(),(S.fwork[t]||[]).map(f=>f.i+":"+f.end).join(),JSON.stringify(S.tow[t]),S.wbau?.[t]?Math.floor(S.wbau[t].p*50)+":"+(S.wbau[t].w?1:0):"",S.kon[t]?.cap||0,S.offers.some(o=>o.t===t),banned(t),!buildRight(t,"h"),S.debt?1:0,sites(t).length?Math.floor(S.t):0,famOthers().map(o=>[JSON.stringify(o.lots?.[t]||0),(o.found?.[t]||[]).join(),(o.fwork?.[t]||[]).map(x=>x.i+":"+x.end).join()]).join()].join("|")}
function cityRefresh(force){if(cityOn<0)return;
 $("trep").textContent=`Ansehen ${Math.floor(S.rep[cityOn])} · ${repWord(S.rep[cityOn])}`;const no=buildRight(cityOn,"h");$("tinfo").textContent="Wohlstand "+prosperity(cityOn)+"/5 · "+(no||`Du hast Baurecht · ${usedPlots(cityOn)} von ${plots(cityOn)} Bauplätzen belegt`);
 const k=cityKey(cityOn),lk=cityOn+"|"+streetCrowd(cityOn);if(!force&&(k===citySig||k===cityWart)){HAFEN.sync();if(lk!==cityLeut&&k===citySig){cityLeut=lk;KZLEUTE.rebuilt()}return}
 const scene=cityScene(cityOn),first=!tsv.childElementCount,wait=cityImages(scene.base+scene.L.join("")+scene.tail);
 // Neue Bilder erst laden, dann tauschen, sonst fehlt das Haus einen Augenblick
 if(!first&&!force&&!wait.da){const t=cityOn;cityWart=k;HAFEN.sync();Promise.race([wait,new Promise(r=>setTimeout(r,1200))]).then(()=>{if(cityWart!==k)return;cityWart="";if(cityOn===t)cityRefresh(true)});return}
 cityWart="";citySig=k;cityLeut=lk;if(tsv.getAttribute("viewBox")!==sichtBox())camSize();
 if(first)$("town").classList.add("arriving");
 cityBild(scene);cityFern();REGUNG.neu();HAFEN.sync();KZLEUTE.rebuilt();KZTIERE.cityRebuilt();
 if($("town").classList.contains("arriving")){
  const ticket=++cityTicket;
  Promise.race([wait,new Promise(r=>setTimeout(r,1400))]).then(()=>requestAnimationFrame(()=>{
   if(ticket===cityTicket)$("town").classList.remove("arriving")
  }))
 }
 tsv.classList.toggle("picking",!!cityMv)}
// In der Stadt läuft die Zeit langsam weiter (0,1×), außer man hat selbst ein anderes Tempo gewählt
function enterTown(t){if(cityOn!==t){bauEnde();editMode(false)}carUI("stadtrein");const fresh=cityOn!==t;if(fresh)sfx("gull",.5);if(fresh&&speed>.1&&!MP.on)setSpeed(.1);cityOn=t;view=t;citySig="";document.body.classList.add("intown");$("town").hidden=false;
 put($("tname"),`${crest(t)}${T[t][0]}`);if(fresh){CV.level=4;cityPinch=0}camSize();cityRefresh(true);if(fresh){// Blick auf Markt und Hafen, bei Wasser oben auf das Kontor am Kai, sonst verschwinden die Schiffe unter den Tafeln
  const P=cityPlan(t),[i,j,h]=P.um?[P.mi-1,P.Q-1,.5]:[P.mi+.5,P.mj+1.5,.45];CV.x=isoX(P,i,j)-vbW()/2;CV.y=isoY(P,i,j)-vbH()*h;camClamp()}dirty=true;draw()}
function leaveTown(){bauEnde();editMode(false);cityTicket++;KZTIERE.cityLeave();KZLEUTE.leave();bizShut();$("town").classList.remove("arriving");if(cityOn>=0)carUI("stadtraus");HAFEN.leer();cbTeile=null;cityOn=-1;buildAt=-1;$("town").hidden=true;document.body.classList.remove("intown");tsv.innerHTML="";if(sheet)shut();dirty=true}
// Die eigene Figur gibt es nicht mehr: Pfeiltasten verschieben die Ansicht
function cityStep(dt){if(cityOn<0)return;const kx=(CV.keys.r?1:0)-(CV.keys.l?1:0),ky=(CV.keys.d?1:0)-(CV.keys.u?1:0);if(kx||ky){CV.x+=kx*700*dt;CV.y+=ky*700*dt;movingCity();camClamp()}}
// Stadt umbauen: erst ein Gebäude antippen, dann das Ziel. Freies Feld = verschieben, belegtes = tauschen
function editMode(on){if(on&&!S.kon[cityOn])return toast("Umbauen kannst du nur, wo du ein Kontor hast.");if(cityEdit===on)return;
 cityEdit=on;cityMv=null;cityUndo=[];hover();$("tedit").textContent=on?"Fertig":"Umbauen";$("tedit").setAttribute("aria-pressed",String(on));$("tundo").hidden=$("treset").hidden=!on;$("thouse").hidden=$("toffice").hidden=$("tbauen").hidden=on;
 if(on){if(sheet)shut();if(hideLots)$("thouse").onclick();toast("Tippe ein Gebäude an, dann das Ziel.")}if(cityOn>=0)cityRefresh(true)}
function cityShift(key,i,j,back){const t=cityOn,o=cityPlan(t).objs.find(x=>x.key===key);if(!o)return;const from=[key,o.i,o.j];
 cmd("stadtUmbau",[t,key,i,j],x=>{if(x!=="ok")return toast(x);if(!back)cityUndo.push(from);cityMv=null;sfx("build",.4);save();if(cityOn===t)cityRefresh(true)})}
function cityEditTap(e){if(!cityMv){const el=pickHit(e.clientX,e.clientY,"[data-mv]");if(!el)return;cityMv=el.dataset.mv;cityRefresh(true);return}
 const q=cityXY(e),P=q.P,i=Math.round(q.i),j=Math.round(q.j);
 if(P.g[i]?.[j]?.o?.key===cityMv||!P.open(i,j)){cityMv=null;cityRefresh(true);return}cityShift(cityMv,i,j)}
// Karte am angeklickten Betrieb: wem er gehört, was und wie viel er herstellt
let bizEl=null;const bizShut=()=>{bizEl?.remove();bizEl=null};
function bizCard(el){bizShut();const t=cityOn,g=+el.dataset.biz,lot=el.dataset.lot,k=S.kon[t],mine=lot!=null&&S.lots[t][lot],fam=!mine&&lot!=null&&famOthers().find(f=>f.lots?.[t]?.[lot]),need=(NEED[g]||[]).map(([i])=>G[i][0]).join(", ");
 let who,rows;if(mine){const st=bizStats(k,g),lv=mine.lv||1,q=lv/Math.max(1,st.n);who=`Dein Betrieb · Stufe ${lv}`;
   rows=[["Stellt her",`${f(Math.round(st.now*q))} Fass ${G[g][0]} pro Woche`],["Voll besetzt",`${f(Math.round(st.max*q))} Fass`],...(st.n>lv?[["Alle hier",`${f(Math.round(st.now))} Fass aus ${st.n} Betriebsstufen${st.bonus>1?`, +${Math.round(st.bonus*100-100)} % Verbund`:""}`]]:[]),["Im Kontor",`${f(Math.round(k.hold[g]))} Fass`],["Auslastung",lastVon(k,g)[1]],["Zustand",plantStatus(k,g)]]}
 else if(fam){const lv=fam.lots[t][lot].lv||1;who=`Gehört ${fam.famName||"einer anderen Familie"} · Stufe ${lv}`;rows=[["Stellt her",`bis ${f(Math.round(bizOut(g)*bizSeason(g)*7*lv))} Fass ${G[g][0]} pro Woche`]]}
 else{who=`Gehört der Stadt ${T[t][0]}`;rows=[["Stellt her",`etwa ${f(Math.round(natural(t,g)*.56))} Fass ${G[g][0]} pro Woche`],["Am Markt",`${f(Math.round(S.stock[t][g]))} Fass, Preis ${f(buyP(t,g))}`]]}
 if(need)rows.push(["Braucht",need]);
 const d=document.createElement("div");d.className="bizcard";d.innerHTML=`<button class="x" aria-label="Schließen">✕</button><b>${ico(g)}${bizName(g)}</b><small>${who}</small><dl>${rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>${mine?'<button class="go">Im Kontor ansehen</button>':""}`;
 $("town").append(d);bizEl=d;const b=el.getBoundingClientRect(),W=$("town").getBoundingClientRect(),rand=W.right-$("rcol").getBoundingClientRect().left+6,x=clamp(b.left+b.width/2-d.offsetWidth/2-W.left,8,Math.max(8,W.width-d.offsetWidth-rand)),y=b.top-W.top-d.offsetHeight-6;
 d.style.left=x+"px";const ob=W.width<700?168:60;d.style.top=clamp(y>ob?y:b.bottom-W.top+6,ob,Math.max(ob,W.height-d.offsetHeight-90))+"px";d.querySelector(".x").onclick=bizShut;const go=d.querySelector(".go");if(go)go.onclick=()=>{bizShut();open(t,"kontor")}}
function cityAct(el,e){const go=el.dataset.go,t=cityOn;
 if(go==="leute")return KZLEUTE.tap(el);
 if(el.dataset.biz!=null){carUI("gebaeude");return bizCard(el)}
 if(go==="info"){carUI("gebaeude");toast(el.dataset.say);return}
 if(bauWahl)return bauTipp(el);
 if(go==="lot"){buildAt=+el.dataset.lot;open(t,"bauen");return}
 if(go==="ship"){const v=byId(el.dataset.id);if(v&&(multiAn||e&&mehrTaste(e)))return mehrTog(S.ships.indexOf(v));if(!v)return open(-1,"ladung");const i=S.ships.indexOf(v),nur=nurWahl(i);mehrAus();waehle(i);part=pool(ship(),cityOn)?.id||"s"+ship().id;return nur?wahlSagt(v):open(-1,"ladung")}
 if(go==="stadt"||go==="bauen")buildAt=-1;if(el.dataset.say&&go==="bad")toast(el.dataset.say);open(t,go)}
const cityTap=(el,e)=>cityAct(el,e);
// Bauen: im Baumenü aussuchen (bauStart), Platz antippen (bauTipp), Auftrag geben (bauLos)
let bauWahl=null;
function bauLos(t,w,i,L){const lot=w==="f"?L:L??freeLot(t,amUfer(w,i));
 return cmd(w==="h"?"buildHouse":w==="b"?"buildBiz":"found",[t,i,lot],ok=>{
  if(ok){sfx("build");buildAt=-1;bauEnde();save();if(cityOn===t){shut();cityRefresh(true);bauNochmal(t,w,i,lot);return}}else toast(whyNot(t,w,i,L)||"Das geht gerade nicht.");save();draw(true)})}
// Nach dem Auftrag kurz anbieten, dasselbe gleich noch einmal zu bauen. Verschwindet von selbst
let bauNoch=null;
const bauKnopf=(a,b)=>{put($("bauegal"),a);put($("bauweg"),b);$("baubar").hidden=false};
function bauNochmal(t,w,i,lot){const l=S.lots[t]?.[lot];if(w==="f"||!l?.end||whyNot(t,w,i))return;const x=bauNoch={w,i};put($("bauwas"),`<b>${bauName(w,i)}</b> ist in Auftrag, fertig am ${dstr(l.end)}.`);bauKnopf(`Noch einmal · ${f((w==="h"?HOUSE[i][1]:bizCost(i))+matCost(t,w,i))}`,"Fertig");setTimeout(()=>{if(bauNoch===x)bauEnde()},9000)}
function bauStart(t,w,i){bauNoch=null;const no=whyNot(t,w,i);if(no)return toast(no);if(cityOn!==t)return bauLos(t,w,i);
 if(cityEdit)editMode(false);if(hideLots)$("thouse").onclick();buildAt=-1;shut();bauWahl={w,i};put($("bauwas"),`Wohin mit <b>${w==="f"?FOUND[i][0]:w==="h"?HOUSE[i][0]:bizName(i)}</b>? ${TOUCH?"Tippe":"Klicke"} auf ein Feld mit Plus.${w==="b"&&cityPlan(t).lots.some(o=>lotOk(t,o.lot,w,i)&&nbVor(t,i,o))?" Prozente: Bonus durch passende Nachbarn.":""}`);bauKnopf("Platz egal","Abbrechen");document.body.classList.add("bauwahl");cityRefresh(true);
 // Nächsten freien Platz ins Bild holen
 const P=cityPlan(t),mx=CV.x+vbW()/2,my=CV.y+vbH()/2,o=P.lots.filter(o=>lotOk(t,o.lot,w,i)).map(o=>[isoX(P,o.i,o.j),isoY(P,o.i,o.j)]).sort((a,b)=>Math.hypot(a[0]-mx,a[1]-my)-Math.hypot(b[0]-mx,b[1]-my))[0];
 if(o){CV.x=o[0]-vbW()/2;CV.y=o[1]-vbH()/2;moveCity()}}
function bauTipp(el){const t=cityOn,{w,i}=bauWahl,L=+el.dataset.lot;
 if(el.dataset.go==="lotzu")return toast(isOwn(t)?"Dieser Platz wird frei, wenn deine Stadt wächst.":`Dieser Platz wird frei, wenn ${T[t][0]} ${f((L-5-8*(S.wide[t]||0))*1200)} Einwohner hat oder die Stadtmauer erweitert wird.`);
 if(el.dataset.go==="lot"&&lotOk(t,L,w,i))return bauLos(t,w,i,L);toast("Hier ist kein freier Bauplatz. Tippe auf ein Feld mit Plus.")}
function bauEnde(){if(bauNoch){bauNoch=null;$("baubar").hidden=true}if(!bauWahl)return;bauWahl=null;$("baubar").hidden=true;document.body.classList.remove("bauwahl");if(cityOn>=0)cityRefresh(true)}
$("bauegal").onclick=()=>{const{w,i}=bauWahl||bauNoch||{};if(w)bauWahl?bauLos(cityOn,w,i):bauStart(cityOn,w,i)};$("bauweg").onclick=()=>bauEnde();
$("tbauen").onclick=()=>{buildAt=-1;open(cityOn,"bauen")};
function cityZoom(step,cx,cy){
 const level=clamp(CV.level+step,0,CV.levels.length-1),um=level<ZNAH!==CV.level<ZNAH;if(level===CV.level)return;
 const b=$("town").getBoundingClientRect(),px=cx-b.left,py=cy-b.top;
 const dk=(1/CV.z-1/CV.levels[level])/CV.base;
 CV.x+=px*dk;CV.y+=py*dk;CV.level=level;CV.z=CV.levels[level];if(um)camBlatt();
 hoverPoint=null;CV.drag=performance.now();moveCity()
}
// Treffer nur auf sichtbaren Pixeln: Bilder haben durchsichtige Ränder, die sonst Nachbarn verdecken
const ALPHA=new Map;
function alphaAt(img,cx,cy){const r=img.getBoundingClientRect();if(cx<r.left||cx>r.right||cy<r.top||cy>r.bottom)return 0;const src=img.getAttribute("href");let c=ALPHA.get(src);
 if(!c){const im=townCache.get(src)?.img||new Image();if(!im.src)im.src=src;if(!im.complete||!im.naturalWidth){ALPHA.set(src,null);im.onload=()=>ALPHA.delete(src);return 255}try{const cv=document.createElement("canvas");cv.width=im.naturalWidth;cv.height=im.naturalHeight;const x=cv.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const rgba=x.getImageData(0,0,cv.width,cv.height).data,mask=new Uint8Array(cv.width*cv.height);for(let i=0;i<mask.length;i++)mask[i]=rgba[4*i+3];c={mask,w:cv.width,h:cv.height};if(ALPHA.size>=100)ALPHA.delete(ALPHA.keys().next().value);ALPHA.set(src,c)}catch{return 255}}
 const s=Math.min(r.width/c.w,r.height/c.h),ox=r.left+(r.width-c.w*s)/2,oy=r.bottom-c.h*s,px=(cx-ox)/s,py=(cy-oy)/s;if(px<0||py<0||px>=c.w||py>=c.h)return 0;return c.mask[(py|0)*c.w+(px|0)]}
function pickHit(cx,cy,sel="[data-go]"){const seen=new Set,list=[];for(const e of document.elementsFromPoint(cx,cy)){const h=e.closest?.("#tsv "+sel);if(h&&!seen.has(h)){seen.add(h);list.push(h)}}
 for(const h of list){if(h.dataset.go==="leute")return h;const im=h.querySelectorAll("image:not(.geist image)");if(!im.length||[...im].some(i=>alphaAt(i,cx,cy)>60))return h}return null}
// Namen nur beim Drüberfahren, Gebäude mit Fenster leuchten
let hovEl=null,hoverFrame=0,hoverPoint=null;
function queueHover(x,y){
 hoverPoint=[x,y];
 if(!hoverFrame)hoverFrame=requestAnimationFrame(()=>{hoverFrame=0;if(cityOn>=0&&hoverPoint)hover(...hoverPoint)})
}
function hover(cx,cy){const h=cx==null||cityMv?null:pickHit(cx,cy,cityEdit?"[data-mv]":bauWahl?":is([data-go=lot],[data-go=lotzu])":undefined);if(h===hovEl&&(!h||h.isConnected))return;hovEl?.classList.remove("hov");tsv.querySelectorAll(".pin.show").forEach(p=>p.classList.remove("show"));hovEl=h;tsv.style.cursor=h&&h.dataset.go!=="info"?"pointer":"";if(!h)return;h.classList.add("hov");
 const b=h.getBoundingClientRect();let best=null,bd=1e9;for(const p of tsv.querySelectorAll(".pin")){const q=p.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;if(x<b.left||x>b.right||y<b.top-60||y>b.top+b.height*.6)continue;const d=Math.abs(x-(b.left+b.width/2))+Math.abs(y-b.top);if(d<bd){bd=d;best=p}}best?.classList.add("show")}
{const pts=new Map;let moved=0;
 tsv.addEventListener("pointerdown",e=>{bizShut();cityPinch=0;hoverPoint=null;hover();tsv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=pts.size===1?0:99});
 tsv.addEventListener("pointermove",e=>{const o=pts.get(e.pointerId);if(!o){if(e.pointerType==="mouse"&&!tsv.classList.contains("moving"))queueHover(e.clientX,e.clientY);return}const n=[e.clientX,e.clientY],k=CV.base*CV.z;
  if(pts.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved>8){CV.x-=(n[0]-o[0])/k;CV.y-=(n[1]-o[1])/k;CV.drag=performance.now();moveCity()}}
  else{const m=[...pts].find(p=>p[0]!==e.pointerId)[1];cityPinch+=Math.log(Math.max(1,Math.hypot(n[0]-m[0],n[1]-m[1]))/Math.max(1,Math.hypot(o[0]-m[0],o[1]-m[1])));
   if(Math.abs(cityPinch)>.16){cityZoom(Math.sign(cityPinch),(n[0]+m[0])/2,(n[1]+m[1])/2);cityPinch=0}}pts.set(e.pointerId,n)});
 tsv.addEventListener("pointerup",e=>{if(!pts.delete(e.pointerId)||moved>8)return;if(cityEdit)return cityEditTap(e);const hit=bauWahl&&pickHit(e.clientX,e.clientY,":is([data-go=lot],[data-go=lotzu])")||pickHit(e.clientX,e.clientY);if(bauWahl&&!hit)return;if(hit)return cityTap(hit,e);if(cityCall(e))return;if(sheet&&!nearSheet(e))shut()});
 tsv.addEventListener("pointercancel",e=>pts.delete(e.pointerId));
 // Hafenwasser antippen (oder Rechtsklick): Liegt das gewählte Schiff hier, verholt es sich dorthin (nur fürs Auge), sonst setzt es Segel hierher
 tsv.addEventListener("contextmenu",e=>{e.preventDefault();if(!cityCall(e))toast("Klick ins Hafenbecken, dann kommt dein gewähltes Schiff dorthin.")});tsv.addEventListener("pointerleave",()=>{hoverPoint=null;hover()});
 tsv.addEventListener("wheel",e=>{e.preventDefault();const now=performance.now();if(e.deltaY&&now-(CV.wheel??-Infinity)>120){CV.wheel=now;cityZoom(-Math.sign(e.deltaY),e.clientX,e.clientY)}},{passive:false});
 tsv.addEventListener("keydown",e=>{const el=e.target.closest?.("[data-go]");if(el&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.stopPropagation();cityTap(el)}})}
$("tleave").onclick=leaveTown;
$("thouse").onclick=()=>{hideLots=!hideLots;$("thouse").textContent=hideLots?"Einblenden":"Ausblenden";$("thouse").setAttribute("aria-pressed",String(hideLots));cityRefresh(true)};
$("toffice").onclick=()=>open(cityOn,"kontor");
$("tedit").onclick=()=>editMode(!cityEdit);
$("tundo").onclick=()=>{const u=cityUndo.pop();if(!u)return toast("Nichts mehr zurückzunehmen.");cityShift(...u,true)};
let resetT=0;$("treset").onclick=()=>{if(performance.now()-resetT>4000){resetT=performance.now();return toast("Alles auf den Grundplan zurück? Noch einmal tippen.")}resetT=0;cmd("stadtGrundplan",[cityOn],()=>{cityUndo=[];cityMv=null;save();cityRefresh(true)})};
addEventListener("keydown",e=>{if(cityOn<0||sheet||war||$("enc").open||$("dlg").open||e.ctrlKey||e.metaKey||e.altKey)return;const k={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d"}[e.code];
 if(k){CV.keys[k]=true;e.preventDefault()}});
addEventListener("keyup",e=>{const k={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d"}[e.code];if(k)CV.keys[k]=false});
new ResizeObserver(()=>{if(cityOn>=0)camSize()}).observe($("town"));

// Bildquellen teilen, auch wenn ein Haus in einer Stadt mehrfach vorkommt.
const townCache=new Map();
let cityTicket=0;
function cityImages(scene){
 const urls=new Set(Array.from(scene.matchAll(/href="(img[^"]+\.webp)"/g),x=>x[1]));
 const alle=Promise.all([...urls].map(src=>{
  if(!townCache.has(src)){
   const img=new Image();img.decoding="async";img.src=src;
   const e={img,da:false};e.loaded=img.decode().then(()=>{e.da=true},()=>townCache.delete(src));
   townCache.set(src,e);
   if(townCache.size>350)townCache.delete(townCache.keys().next().value)
  }
  return townCache.get(src).loaded
 }));alle.da=[...urls].every(u=>townCache.get(u)?.da);return alle
}
function warmHarbour(){
 if(cityOn>=0||!S?.ships?.length||navigator.connection?.saveData)return;
 const t=ship().at>=0?ship().at:HOME;
 const old=snowT,z=cityScene(t);cityImages(z.base+z.L.join("")+z.tail);snowT=old
}

// Mauer, Tore und Türme aus werkzeug/mauer.py: [links, oben, breit, hoch] um die Mitte des Feldes
const STEINBOX={m:[-50,-78,100,112],tor:[-60,-152,172,196],t:[-40,-184,128,216]};
// t0 bis t3 Türme, e0 niedrige Mauerecke, r0 Ruine
const stein=(name,x,y,sn)=>{const[a,b,w,h]=STEINBOX[/^tor/.test(name)?"tor":/^[ter]/.test(name)?"t":"m"];return`<image href="img/stadt/stein/${sn?"w_":""}${name}.webp" x="${x+a}" y="${y+b}" width="${w}" height="${h}" pointer-events="none"/>`};
// Mauerstück aus dem Plan (n, w, o) so, wie es in der gedrehten Stadt liegt (s: die Seite vorn links). Läuft die Zeile andersherum, tauschen die halben Stücke 2 und 3
const steinName=(P,q)=>{const b=["nwo","wns","swo","ons"][(P.sp?1:0)+(P.um?2:0)],a=q.slice(0,-1),z=q.at(-1);return a==="tor"?a+b["nwo".indexOf(z)]:b["nwo".indexOf(a)]+(P.um&&a!=="n"&&z>1?5-z:z)};
// Kacheln 0 und 1 wechseln sich ab, 2 und 3 sind halbe Stücke, die in Ecktürme und Hafentürme laufen
// Neue Mauerlinie der k-ten Erweiterung: [i, j, Bild], vom Kai oder von links her. Leer bleibt der Weg vor dem Tor. k 0 ist die Mauer um die Altstadt, einmal rundherum
function mauerNeu(P,k){if(!k){const W=(ax,f)=>P.wall.filter(q=>q[2]===ax&&f(q[0]));return[...W("y",i=>i<P.mi).reverse(),...W("x",()=>1),...W("y",i=>i>P.mi)].map(q=>[q[0],q[1],mauerBild(P,q)])}const m=stadtMass(P.h,k),s=(k-1)%3,o=[],c=P.Q-m.top;if(s<2){const i=s?P.mi-m.bl-1:P.mi+m.br+1;for(let j=P.Q-1;j>=c;j--)o.push([i,j,j===P.mj?"":(s?"w":"o")+(j&1)])}
 else for(let i=P.mi-m.bl;i<=P.mi+m.br;i++)o.push([i,c-1,i===P.mi?"":"n"+(i&1)]);return o}
// Bilder für ein Feld der Mauer um die Altstadt
function mauerBild(P,[i,j,ax]){const w=ax==="x"?"n":i<P.mi?"w":"o";return P.gates.some(([a,b])=>a===i&&b===j)?["tor"+w]:j===P.c-1&&i===P.a-1?["n2","w2"]:j===P.c-1&&i===P.b+1?["n3","o2"]:[j===P.Q-1?w+3:w+((ax==="x"?i:j)&1)]}
function stoneWall(P,X,Y,add,sn){for(const q of P.wall)for(const n of mauerBild(P,q))add(q[0],q[1],stein(steinName(P,n),X(q[0],q[1]),Y(q[0],q[1]),sn))}
