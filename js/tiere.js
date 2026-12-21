// Seltene Tiere, nur fürs Auge: Meerestiere auf der Seekarte, kurze Gäste in der Stadt.
// Keine Befehle, nichts in S, kein Spielzufall, keine Töne. Eigene Uhren zählen nur aktive Sekunden.
// Daten: SEA (sichtungen.json), WEGE (wege.json, Weltpixel der Hauptkarte), CITY (stadttiere.json).
const KZTIERE=(()=>{
 const SEA={"version":1,"map":[2560,2060],"cell":[192,192],"anchor":[96,161],"columns":4,"clock":"visible_unpaused_map_seconds","intervalSeconds":[480,960],"retrySeconds":45,"maxActive":1,"minZoom":0.65,"fadeMs":[260,500],"species":{"buckelwal":{"path":"img/karte/meerestiere/buckelwal.webp","widthWorld":70,"weight":12,"months":[1,2,3,4,5,6,7,8,9,10,11,12],"frameMs":[340,440,280,620,340,480,500,410,400,670,350,620],"durationMs":5450,"cooldownSeconds":2700},"seehund":{"path":"img/karte/meerestiere/seehund.webp","widthWorld":28,"weight":48,"months":[1,2,3,4,5,6,7,8,9,10,11,12],"frameMs":[300,460,470,800,640,390,310,620],"durationMs":3990,"cooldownSeconds":900},"kegelrobbe":{"path":"img/karte/meerestiere/kegelrobbe.webp","widthWorld":34,"weight":32,"months":[1,2,3,4,5,6,7,8,9,10,11,12],"frameMs":[580,850,770,570],"durationMs":2770,"cooldownSeconds":900},"riesenhai":{"path":"img/karte/meerestiere/riesenhai.webp","widthWorld":54,"weight":8,"months":[6,7,8,9],"frameMs":[260,330,350,420,310,310,310,310,400,330,280,550],"durationMs":4160,"cooldownSeconds":3600}}},WEGE={"buckelwal":[[50,104,130,96],[130,96,210,104],[210,88,290,112],[290,104,370,96],[370,96,450,104],[450,88,530,112],[170,164,250,156],[410,164,490,156],[490,156,570,164],[50,176,130,184],[250,168,330,192],[330,184,410,176],[110,224,190,216],[190,228,270,252],[270,244,350,236],[390,244,470,236],[470,236,550,244],[50,284,130,276],[130,288,210,312],[210,304,290,296],[330,304,410,296],[410,308,490,332],[490,324,570,316],[50,356,130,364],[150,364,230,356],[270,364,350,356],[350,368,430,392],[430,384,510,376],[90,424,170,416],[210,424,290,416],[290,428,370,452],[370,444,450,436],[490,444,570,436],[150,484,230,476],[50,488,130,512],[230,488,310,512],[310,504,390,496],[430,504,510,496],[70,564,150,556],[150,556,230,564],[250,564,330,556],[370,564,450,556],[490,564,570,556],[190,624,270,616],[310,624,390,616],[430,624,510,616],[50,644,130,636],[370,684,450,676],[490,684,570,676],[50,716,130,724],[310,744,390,736],[430,744,510,736],[50,788,130,812],[370,804,450,796],[490,804,570,796],[290,824,370,816],[170,848,250,872],[430,864,510,856],[350,884,430,876],[230,896,310,904],[490,924,570,916],[170,944,250,936],[290,944,370,936],[410,944,490,936],[230,1004,310,996],[350,1004,430,996],[470,1004,550,996],[150,1024,230,1016]],"riesenhai":[[916,68,1004,52],[996,60,1084,60],[856,128,944,112],[936,132,1024,148],[776,172,864,188],[876,192,964,208],[716,220,804,220],[816,240,904,240],[656,280,744,280],[736,308,824,292],[576,348,664,332],[656,352,744,368],[496,392,584,408],[596,412,684,428],[536,460,624,460],[456,492,544,508],[176,532,264,548],[256,560,344,560],[496,560,584,560],[136,608,224,592],[316,620,404,620],[436,620,524,620],[216,648,304,632],[496,680,584,680],[296,700,384,700],[456,768,544,752],[516,828,604,812],[456,888,544,872],[516,948,604,932]],"seehund":[[138,898,182,922],[218,914,262,906],[498,898,542,922],[578,926,622,934],[158,974,202,966],[518,974,562,966],[238,978,282,1002],[598,1014,642,1006],[298,1026,342,1034],[98,1046,142,1054],[198,1054,242,1046],[658,1074,702,1066],[558,1078,602,1102],[738,1078,782,1102],[818,1094,862,1086],[258,1114,302,1106],[618,1138,662,1162],[698,1154,742,1146],[198,1174,242,1166],[778,1158,822,1182],[278,1178,322,1202],[678,1234,722,1226],[758,1226,802,1234],[1078,1218,1122,1242],[198,1246,242,1254],[278,1274,322,1266],[678,1306,722,1314],[758,1298,802,1322],[218,1334,262,1326],[298,1338,342,1362],[718,1374,762,1366],[358,1386,402,1394],[238,1398,282,1422],[1258,1434,1302,1426],[298,1446,342,1454],[718,1446,762,1454],[378,1474,422,1466],[618,1486,662,1494],[778,1494,822,1486],[318,1534,362,1526],[558,1534,602,1526],[678,1534,722,1526],[398,1538,442,1562],[458,1586,502,1594],[618,1594,662,1586],[358,1614,402,1606],[538,1614,582,1606],[418,1674,462,1666],[498,1678,542,1702],[458,1754,502,1746],[438,1834,482,1826]],"kegelrobbe":[[904,110,956,110],[984,102,1036,118],[1884,102,1936,118],[1824,150,1876,150],[784,170,836,170],[864,198,916,182],[944,190,996,190],[1804,230,1856,230],[764,250,816,250],[844,278,896,262],[764,322,816,338],[1684,362,1736,378],[1604,430,1656,430],[1604,502,1656,518],[1664,550,1716,550],[1564,578,1616,562],[64,638,116,622],[144,630,196,630],[224,622,276,638],[304,638,356,622],[464,622,516,638],[544,638,596,622],[1504,638,1556,622],[1624,638,1676,622],[364,698,416,682],[1564,698,1616,682],[24,702,76,718],[464,718,516,702],[1644,702,1696,718],[84,750,136,750],[304,758,356,742],[2164,770,2216,770],[484,782,536,798],[24,810,76,810],[104,838,156,822],[184,830,236,830],[264,822,316,838],[344,838,396,822],[544,830,596,830],[1644,822,1696,838],[1724,838,1776,822],[1804,842,1856,858],[484,890,536,890],[144,918,196,902],[224,910,276,910],[564,918,616,902],[1644,918,1696,902],[1744,902,1796,918],[984,978,1036,962],[1704,978,1756,962],[124,998,176,982],[204,990,256,990],[524,982,576,998],[604,998,656,982],[1604,982,1656,998],[284,1030,336,1030],[664,1058,716,1042],[1664,1042,1716,1058],[564,1062,616,1078],[1744,1070,1796,1070],[1824,1062,1876,1078],[224,1090,276,1090],[744,1098,796,1082],[824,1090,876,1090],[304,1118,356,1102],[604,1130,656,1130],[1664,1138,1716,1122],[684,1158,736,1142],[204,1170,256,1170],[764,1162,816,1178],[284,1198,336,1182],[1604,1210,1656,1210],[704,1222,756,1238],[1484,1222,1536,1238],[184,1250,236,1250],[264,1278,316,1262],[764,1270,816,1270],[1544,1270,1596,1270],[1444,1298,1496,1282],[684,1302,736,1318],[1344,1338,1396,1322],[224,1342,276,1358],[304,1358,356,1342],[744,1350,796,1350],[1504,1358,1556,1342],[1584,1350,1636,1350],[1424,1378,1476,1362],[684,1410,736,1410],[1304,1402,1356,1418],[244,1430,296,1430],[324,1422,376,1438],[1364,1450,1416,1450],[384,1470,436,1470],[744,1470,796,1470],[604,1490,656,1490],[324,1530,376,1530],[684,1530,736,1530],[804,1530,856,1530],[404,1558,456,1542],[544,1550,596,1550],[624,1590,676,1590],[344,1618,396,1602],[464,1618,516,1602],[544,1622,596,1638],[444,1698,496,1682],[524,1702,576,1718],[464,1762,516,1778],[444,1842,496,1858]]},CITY={"cell":[160,160],"anchor":[80,151],"clock":"visible_unpaused_city_seconds","firstSeconds":[30,90],"intervalSeconds":[120,300],"maxActive":1,"fadeMs":[250,350],"species":{"katze_schwarz":{"path":"img/stadt/gaeste/katze_schwarz.webp","width":22,"weight":19,"cooldownSeconds":180,"group":"katzen","zones":["Wohnhäuser","Kontor","Schenke"],"months":[1,2,3,4,5,6,7,8,9,10,11,12],"phases":[{"frames":[0,1,2,3,0,1,2,3,0,1,2,3],"durationMs":2400,"dx":66},{"frames":[0],"durationMs":830,"dx":0},{"frames":[0,1,2,3,0,1,2,3],"durationMs":1600,"dx":44}]},"katze_gefleckt":{"path":"img/stadt/gaeste/katze_gefleckt.webp","width":22,"weight":19,"cooldownSeconds":180,"group":"katzen","zones":["Marktrand","Fischerei","Lagerhaus"],"months":[1,2,3,4,5,6,7,8,9,10,11,12],"phases":[{"frames":[0,1,2,3,0,1,2,3,0,1,2,3],"durationMs":2220,"dx":66},{"frames":[0],"durationMs":830,"dx":0},{"frames":[0,1,2,3,0,1,2,3],"durationMs":1480,"dx":44}]},"hund":{"path":"img/stadt/gaeste/hund.webp","width":28,"weight":17,"cooldownSeconds":210,"group":"hund","zones":["Gasse","Stadttor","Schenke"],"months":[1,2,3,4,5,6,7,8,9,10,11,12],"phases":[{"frames":[0,1,2,3,0,1,2,3,0,1,2,3,0,1,2,3],"durationMs":2480,"dx":104},{"frames":[0],"durationMs":830,"dx":0},{"frames":[0,1,2,3,0,1,2,3],"durationMs":1240,"dx":52}]},"gans":{"path":"img/stadt/gaeste/gans.webp","width":24,"weight":10,"cooldownSeconds":300,"group":"gans","zones":["Brunnen","freier Kai","Hof"],"months":[1,2,3,4,5,6,7,8,9,10,11,12],"phases":[{"frames":[0,1,2,3,0,1,2,3,0,1,2,3],"durationMs":2880,"dx":58},{"frames":[0],"durationMs":830,"dx":0},{"frames":[0,1,2,3,0,1,2,3],"durationMs":1920,"dx":39}]},"eichhoernchen":{"path":"img/stadt/gaeste/eichhoernchen.webp","width":18,"weight":12,"cooldownSeconds":240,"group":"eichhoernchen","zones":["Baum auf freier Grünfläche","Obstgarten"],"months":[1,2,3,4,5,6,7,8,9,10,11,12],"phases":[{"frames":[0,1,2,3,0,1,2,3,0,1,2,3,0,1,2,3],"durationMs":2000,"dx":98},{"frames":[0],"durationMs":470,"dx":0},{"frames":[0,1,2,3,0,1,2,3],"durationMs":1000,"dx":49}]},"igel":{"path":"img/stadt/gaeste/igel.webp","width":16,"weight":8,"cooldownSeconds":360,"group":"igel","zones":["Hecke","Grünfläche am Stadtrand"],"months":[4,5,6,7,8,9,10],"phases":[{"frames":[0,1,2,3,0,1,2,3,0,1,2,3,0,1,2,3],"durationMs":4160,"dx":45},{"frames":[2],"durationMs":830,"dx":0},{"frames":[0,1,2,3,0,1,2,3],"durationMs":2080,"dx":23}]},"hausratte":{"path":"img/stadt/gaeste/hausratte.webp","width":14,"weight":6,"cooldownSeconds":420,"group":"hausratte","zones":["Lagerhaus","Getreidespeicher","freier Kai"],"months":[1,2,3,4,5,6,7,8,9,10,11,12],"phases":[{"frames":[0,1,2,3,0,1,2,3,0,1,2,3,0,1,2,3],"durationMs":1600,"dx":94},{"frames":[0,1,2,3,0,1,2,3],"durationMs":800,"dx":47}]},"dohle":{"path":"img/stadt/gaeste/dohle.webp","width":17,"weight":9,"cooldownSeconds":270,"group":"dohle","zones":["Kirchplatz","Marktrand","Brunnen"],"months":[1,2,3,4,5,6,7,8,9,10,11,12],"phases":[{"frames":[0,1,2,1,0,0,1,2,1,0],"durationMs":2100,"dx":0},{"frames":[0],"durationMs":830,"dx":0}]}}};
 // Eigener Zufall je Gerät (xorshift), unabhängig von R() und Math.random
 let rs=1;try{const a=new Uint32Array(1);crypto.getRandomValues(a);rs=a[0]||1}catch{rs=(Date.now()>>>0)||1}
 const rnd=()=>{rs=(rs^(rs<<13))>>>0;rs=(rs^(rs>>>17))>>>0;rs=(rs^(rs<<5))>>>0;return rs/4294967296};
 const uni=([a,b])=>a+rnd()*(b-a),one=a=>a[Math.floor(rnd()*a.length)];
 const pickW=(keys,w)=>{let s=0;for(const k of keys)s+=w(k);let u=rnd()*s;for(const k of keys)if((u-=w(k))<0)return k;return keys[keys.length-1]};
 const mon=()=>month()+1;
 // Verdeckt: Dialog, Gefecht, Blatt am Handy, Hintergrund, Pause
 const shown=id=>{const e=$(id);return!!e&&e.open};
 const busyUi=()=>!!war||shown("dlg")||shown("enc")||shown("fin")||shown("ask")||sheet&&innerWidth<800;
 const live=()=>!document.hidden&&!calm.matches&&speed!==0&&!busyUi();
 const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
 const uiRects=ids=>ids.map(id=>$(id)).filter(e=>e&&!e.hidden&&!e.classList.contains("off")&&e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}).filter(r=>r[2]>r[0]&&r[3]>r[1]);
 // Bögen erst dekodieren, dann in Einzelbilder schneiden (keine Nachbarbilder beim Skalieren)
 const sheets={};
 const cut=(p,cell,n)=>sheets[p]??=(()=>{const img=pic(p);return img.decode().then(()=>{if(!img.naturalWidth)throw 0;const cols=Math.floor(img.naturalWidth/cell);return Array.from({length:n},(_,i)=>{const c=document.createElement("canvas");c.width=c.height=cell;c.getContext("2d").drawImage(img,i%cols*cell,Math.floor(i/cols)*cell,cell,cell,0,0,cell,cell);return c})})})().catch(()=>{delete sheets[p];return null});
 const picPath=p=>p.replace(/^img\//,"").replace(/\.webp$/,"");

 /* ---------- Seekarte ---------- */
 // Bremsen bei Fluke und Schaum (Anteil der Strecke je Bild, Zeit bleibt frameMs)
 const SLOW={buckelwal:[1,1,1,1,1,1,1,.7,.35,.25,.3,.15],seehund:[1,1,1,1,1,1,.7,.3],kegelrobbe:[1,1,1,.55],riesenhai:[1,1,1,1,1,1,1,1,1,1,.8,.3]};
 const sea={clock:0,wait:uni(SEA.intervalSeconds),pend:null,cd:{},a:null,chk:0};
 const ostsee=x=>x>1150;
 // Strecken mit dem aktuellen Raster abgleichen: Linie und seitlicher Puffer bis 5 px frei, Wal auf offener See
 let OK=null;
 const pts=([x0,y0,x1,y1],st=4)=>{const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)/st)),o=[];for(let i=0;i<=n;i++)o.push([x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);return o};
 const seaOk=()=>OK??=Object.fromEntries(Object.keys(SEA.species).map(k=>[k,(WEGE[k]||[]).filter(w=>{const sp=SEA.species[k],l=Math.hypot(w[2]-w[0],w[3]-w[1])||1,nx=-(w[3]-w[1])/l*5,ny=(w[2]-w[0])/l*5,ex=(w[2]-w[0])/l,ey=(w[3]-w[1])/l,half=sp.widthWorld*.4;
  const line=pts([w[0]-ex*half,w[1]-ey*half,w[2]+ex*half,w[3]+ey*half]);
  if(!line.every(([x,y])=>[[0,0],[nx,ny],[-nx,-ny]].every(([a,b])=>isFree([x+a,y+b]))))return false;
  if(k==="buckelwal"&&!line.every(([x,y])=>openSea[(y/C|0)*NX+(x/C|0)]===1))return false;
  if(k==="buckelwal"&&PORT.some(c=>{const[px,py]=xy(c);return line.some(([x,y])=>Math.hypot(px-x,py-y)<100)}))return false;
  if(k==="riesenhai"&&line.some(([x])=>ostsee(x)))return false;
  if(k==="seehund"&&line.some(([x,y])=>x>1320||ostsee(x)&&y<1300))return false;
  return line.every(([x,y])=>T.every(([,a,b])=>Math.hypot(a-x,b-y)>=100))})]));
 // Sichtbare Schiffe und Kartensymbole (keine unentdeckten Piraten)
 const seaShips=()=>{const o=[];for(const v of S.ships)if(v.at<0&&!v.away){const p=pos(v);o.push([p.x,p.y])}for(const v of S.riv)if(v.at<0){const p=pos(v);o.push([p.x,p.y])}for(const p of S.pir)if(sighted(p))o.push([p.x,p.y]);for(const v of famShips())if(v.at<0&&!v.away){const p=pos(v);o.push([p.x,p.y])}return o};
 const seaMarks=()=>{const o=[];for(const l of S.loot)if(lootSeen(l))o.push([l.x,l.y]);for(const[x,y]of BERGS)o.push([x,y]);for(const d of DECOR||[])o.push([d[1],d[2]]);for(const k in DECOR_FAIR)o.push(DECOR_FAIR[k]);for(const n of S.nests||[])if(n.found)o.push([n.x,n.y]);if(mark)o.push(mark);return o};
 const away=(line,list,d)=>line.every(([x,y])=>list.every(([a,b])=>Math.hypot(a-x,b-y)>=d));
 // Sprite-Rechteck am Bildschirm (Anker 96,161 der Zelle)
 const seaBox=(sp,x,y)=>{const w=sp.widthWorld,c=SEA.cell[0],ax=SEA.anchor[0]/c,ay=SEA.anchor[1]/c,X=(x-V.x)*V.z,Y=(y-V.y)*V.z,k=V.z*w;return[X-ax*k,Y-ay*k,X+(1-ax)*k,Y+(1-ay)*k]};
 const seeable=(k,w)=>{const sp=SEA.species[k],[a,b]=pad(),m=16,ui=uiRects(["hud","minibox","dock","quests","foe","car","tip"]);
  return[[w[0],w[1]],[w[2],w[3]]].every(([x,y])=>{const r=seaBox(sp,x,y);return r[0]>=m&&r[1]>=m&&r[2]<=V.w-a-m&&r[3]<=V.h-b-m&&!ui.some(u=>hit(r,[u[0]-6,u[1]-6,u[2]+6,u[3]+6]))})};
 const inView=w=>{const x0=V.x,y0=V.y,x1=V.x+(V.w-pad()[0])/V.z,y1=V.y+(V.h-pad()[1])/V.z;return Math.max(w[0],w[2])>x0&&Math.min(w[0],w[2])<x1&&Math.max(w[1],w[3])>y0&&Math.min(w[1],w[3])<y1};
 const seaAvail=k=>SEA.species[k].months.includes(mon())&&sea.clock>=(sea.cd[k]||0);
 const seaNext=()=>{sea.pend=null;sea.wait=uni(SEA.intervalSeconds)};
 function seaTry(){
  const keys=Object.keys(SEA.species),k=sea.pend||pickW(keys,k=>SEA.species[k].weight);
  // Nicht verfügbar (Monat, Sperrzeit, Gegend): dieser Versuch entfällt
  if(!seaAvail(k))return seaNext();
  const near=(WEGE[k]||[]).filter(inView);if(!near.length)return seaNext();
  const ships=seaShips(),marks=seaMarks(),ice=k==="buckelwal"&&iceOn();
  const ok=seaOk()[k].filter(w=>inView(w)&&seeable(k,w)&&(!ice||Math.min(w[1],w[3])>ICE_Y+60)).filter(w=>{const l=pts(w,8);return away(l,ships,55)&&away(l,marks,40)});
  // Grundsätzlich keine freie sichtbare Strecke: nach 45 aktiven Sekunden noch einmal
  if(!ok.length){sea.pend=k;sea.wait=SEA.retrySeconds;return}
  sea.pend=null;const w=one(ok),back=rnd()<.5,sp=SEA.species[k],n=sp.frameMs.length,a={k,w:back?[w[2],w[3],w[0],w[1]]:w,t:0,fr:null,out:0};
  const sl=SLOW[k]||[],d=sp.frameMs.map((m,i)=>m*(sl[i]??1)),tot=d.reduce((s,v)=>s+v,0)||1;let acc=0;a.cum=d.map(v=>(acc+=v)/tot);
  sea.a=a;cut(picPath(sp.path),SEA.cell[0],n).then(fr=>{if(sea.a!==a)return;if(!fr){sea.a=null;return seaNext()}a.fr=fr;dirty=true})}
 const seaEnd=()=>{const a=sea.a;sea.a=null;if(a?.fr)sea.cd[a.k]=sea.clock+SEA.species[a.k].cooldownSeconds;seaNext();dirty=true};
 // Stand der Sichtung: Bild, Überblendung, Ort, Deckkraft
 const seaNow=a=>{const sp=SEA.species[a.k],F=sp.frameMs,tot=sp.durationMs;let t0=0,i=0;while(i<F.length-1&&a.t>=t0+F[i])t0+=F[i++];const e=Math.min(F[i],a.t-t0),u=e/F[i],prev=i?a.cum[i-1]:0,p=prev+(a.cum[i]-prev)*u,
   bl=Math.min(90,F[i]*.4),mix=i<F.length-1&&e>F[i]-bl?(e-(F[i]-bl))/bl:0,[fi,fo]=SEA.fadeMs;
  let al=Math.min(1,a.t/fi,(tot-a.t)/fo);if(a.out)al*=a.out/fo;
  return{i,mix,x:a.w[0]+(a.w[2]-a.w[0])*p,y:a.w[1]+(a.w[3]-a.w[1])*p,al:Math.max(0,al),dir:a.w[2]>=a.w[0]?1:-1}};
 function seaStep(dt){
  if(calm.matches){if(sea.a){sea.a=null;dirty=true}return}
  if(cityOn>=0||!live()||V.z<SEA.minZoom)return;
  sea.clock+=dt;const a=sea.a;
  if(!a){if((sea.wait-=dt)<=0)seaTry();return}
  if(!a.fr)return;
  const ms=dt*1000,fo=SEA.fadeMs[1];a.t+=ms;dirty=true;
  if(a.out){a.out=Math.max(0,a.out-ms);if(!a.out)return seaEnd()}
  if(a.t>=SEA.species[a.k].durationMs)return seaEnd();
  // Später kommt etwas zu nah: sanft ausblenden
  if(!a.out&&(a.chk=(a.chk||0)+ms)>200){a.chk=0;const n=seaNow(a),l=[[n.x,n.y]];if(!away(l,seaShips(),55)||!away(l,seaMarks(),40))a.out=Math.min(fo,(SEA.species[a.k].durationMs-a.t))}}
 function seaPaint(c){const a=sea.a;if(!a||!a.fr||calm.matches)return;const sp=SEA.species[a.k],n=seaNow(a);if(n.al<=0)return;
  const w=sp.widthWorld,cell=SEA.cell[0],k=w/cell,ax=SEA.anchor[0]*k,ay=SEA.anchor[1]*k;
  c.save();c.translate(n.x,n.y);if(n.dir<0)c.scale(-1,1);c.globalAlpha=n.al;c.drawImage(a.fr[n.i],-ax,-ay,w,w);
  if(n.mix>0){c.globalAlpha=n.al*n.mix;c.drawImage(a.fr[n.i+1],-ax,-ay,w,w)}c.restore()}

 /* ---------- Stadt ---------- */
 const city={clock:0,wait:uni(CITY.firstSeconds),cd:{},a:null};
 let busy=[],grid=null;
 const sceneStart=()=>{busy=[];grid=null;layers=null};
 const note=(x0,y0,x1,y1)=>busy.push([Math.min(x0,x1),Math.min(y0,y1),Math.max(x0,x1),Math.max(y0,y1)]);
 const cityLive=()=>cityOn>=0&&!$("town").hidden&&!$("town").classList.contains("arriving")&&live();
 // Raster der Stadt: Boden, belegte Felder, Verdecker mit Tiefe
 const cityGrid=()=>{if(grid&&grid.t===cityOn)return grid;const t=cityOn,P=cityPlan(t),X=(i,j)=>isoX(P,i,j),Y=(i,j)=>isoY(P,i,j),out=new Set(P.out.map(([i,j])=>i+","+j)),block=new Set;
  for(const o of P.objs)if(o.big)for(const[a,b]of[[0,0],[-1,0],[0,-1],[-1,-1]])block.add((o.i+a)+","+(o.j+b));
  for(const[i,j]of[[P.a-1,P.mj-2],[P.b+1,P.mj-2],[P.mi+3,P.a-1],[P.a-1,P.Q-3],[P.b+1,P.Q-3]])block.add(i+","+j);
  if(has(t,4))for(const[i,j]of P.wall)block.add(i+","+j);
  const cell=(i,j)=>{if(block.has(i+","+j))return null;const c=P.g[i]?.[j];if(c)return c.o?null:c.k;if(out.has(i+","+j))return null;return j>=P.WT?"wasser":j===P.Q?"kai":"gras"};
  return grid={t,P,X,Y,cell}};
 // Tiefenebenen der Stadt: leere Marken je ganzer Tiefe (i+j) aus cityScene; Bilder danach liegen davor
 let layers=null;
 const scr=r=>{const vb=tsv.viewBox?.baseVal,b=tsv.getBoundingClientRect();if(!vb||!vb.width||!b.width)return null;const s=b.width/vb.width;return[b.left+(r[0]-vb.x)*s,b.top+(r[1]-vb.y)*s,b.left+(r[2]-vb.x)*s,b.top+(r[3]-vb.y)*s]};
 const cityLayers=()=>{if(layers)return layers;const mk={},imgs=[];let n=0;
  for(const e of tsv.querySelectorAll(".kzz,image")){n++;if(e.classList.contains("kzz")){mk[e.dataset.z]=n;continue}if(e.closest("pattern,#kzgast"))continue;const r=e.getBoundingClientRect();if(r.width&&r.height)imgs.push([n,e,r])}
  return layers={mk,imgs}};
 const after=z=>{const L=cityLayers(),k=Object.keys(L.mk).map(Number).filter(v=>v>=z).sort((a,b)=>a-b)[0];return k==null?Infinity:L.mk[k]};
 // Liegt an einer Stelle des Tiers ein sichtbarer Pixel von etwas, das davor gezeichnet wird?
 const hidden=(r,z)=>{const a=scr(r);if(!a)return true;const from=after(Math.floor(z+.5)),L=cityLayers(),st=3;
  for(const[n,e,b]of L.imgs){if(n<from||b.right<=a[0]||b.left>=a[2]||b.bottom<=a[1]||b.top>=a[3])continue;
   for(let x=Math.max(a[0],b.left)+1;x<Math.min(a[2],b.right);x+=st)for(let y=Math.max(a[1],b.top)+1;y<Math.min(a[3],b.bottom);y+=st)if(alphaAt(e,x,y)>40)return true}
  return false};
 const toCell=(P,x,y)=>{const a=(x-P.n*TW/2)/(TW/2),c=(y-TOP)/(TH/2);return[(a+c)/2,(c-a)/2]};
 // Zonen: Feld passt, wenn es selbst oder ein Nachbar das Gebäude, den Baum oder den Ort hat
 const ZONE={
  "Wohnhäuser":[["pflaster"],o=>o.house||o.lot!=null],"Kontor":[["pflaster","kai"],o=>o.kontor],"Schenke":[["pflaster"],o=>o.go==="schenke"],
  "Marktrand":[["pflaster"],o=>o.img==="geb/markt"||/^gasse\/st_/.test(o.img||"")],"Fischerei":[["pflaster","kai"],o=>/haus\/fischer|werk\/hering|haus\/raeucherei/.test(o.img||"")],
  "Lagerhaus":[["pflaster","kai"],o=>o.img==="geb/lager"],"Getreidespeicher":[["pflaster","gras"],o=>/geb\/lager|land\/weizen|haus\/muehle/.test(o.img||"")],
  "Brunnen":[["pflaster"],o=>o.img==="geb/brunnen"],"Kirchplatz":[["pflaster"],o=>o.img==="geb/kirche"],
  "Hof":[["gras","pflaster"],o=>/land\/hof/.test(o.img||"")],"Obstgarten":[["gras"],o=>/land\/obst/.test(o.img||"")],
  "Baum auf freier Grünfläche":[["gras"],o=>o.tree||/^baum\//.test(o.img||"")],"Hecke":[["gras"],o=>/land\/(birken|holz|obst|gemuese)|baum\/busch/.test(o.img||"")],
  "Gasse":[["pflaster"],null],"Stadttor":[["pflaster","gras"],null],"freier Kai":[["kai"],null],"Grünfläche am Stadtrand":[["gras"],null]};
 const zoneCells=(G,z,rad=1)=>{const P=G.P,[surf,f]=ZONE[z]||[[],null],o=[],near=(i,j,list)=>list.some(([a,b])=>Math.max(Math.abs(a-i),Math.abs(b-j))<=rad);
  let src=null;if(f)src=[...P.objs.filter(f).flatMap(q=>q.big?[[q.i,q.j],[q.i-1,q.j],[q.i,q.j-1],[q.i-1,q.j-1]]:[[q.i,q.j]]),...P.out.filter(([,,img])=>f({img})).map(([i,j])=>[i,j])];
  for(let i=-3;i<P.n+3;i++)for(let j=-3;j<P.WT;j++){const k=G.cell(i,j);if(!k||!surf.includes(k))continue;const c=P.g[i]?.[j];
   if(src?near(i,j,src):z==="Gasse"?!c?.plaza&&k==="pflaster":z==="Stadttor"?P.gates.some(([a,b])=>Math.abs(a-i)+Math.abs(b-j)<=1+rad):z==="freier Kai"?true:
    z==="Grünfläche am Stadtrand"?!(i>=P.a-1&&i<=P.b+1&&j>=P.a-1)&&i>=P.a-3&&i<=P.b+3&&j>=P.a-3:false)o.push([i,j])}
  return o};
 const cityBox=(sp,x,y)=>{const w=sp.width*TW/128,c=CITY.cell[0],ax=CITY.anchor[0]/c,ay=CITY.anchor[1]/c;return[x-w*ax*.8,y-w*ay*.85,x+w*(1-ax)*.8,y+w*(1-ay)]};
 // Ganzer Weg samt Spritebreite: freier Boden der passenden Art, nichts davor, keine anderen Figuren, sichtbar
 const cityPath=(G,sp,surf,x0,y0,dir,slope)=>{const P=G.P,D=sp.phases.reduce((s,p)=>s+Math.abs(p.dx),0)*TW/128,x1=x0+dir*D,y1=y0+slope*(x1-x0),w=sp.width*TW/128;
  const zs=[[x0,y0],[x1,y1]].map(([x,y])=>{const[i,j]=toCell(P,x,y);return i+j}),z0=Math.min(...zs),z1=Math.max(...zs);
  for(let u=-w*.4;u<=D+w*.4+.1;u+=4){const x=x0+dir*u,y=y0+slope*dir*u,[fi,fj]=toCell(P,x,y),k=G.cell(Math.round(fi),Math.round(fj));if(!k||!surf.includes(k))return null}
  const b0=cityBox(sp,x0,y0),b1=cityBox(sp,x1,y1),r=[Math.min(b0[0],b1[0]),Math.min(b0[1],b1[1]),Math.max(b0[2],b1[2]),Math.max(b0[3],b1[3])];
  if(busy.some(o=>hit(r,o)))return null;
  return{x0,y0,x1,y1,dir,slope,r,z0,z1}};
 const cityShown=r=>{const vb=tsv.viewBox?.baseVal,b=tsv.getBoundingClientRect();if(!vb||!vb.width||!b.width)return false;const s=b.width/vb.width,tb=$("town").getBoundingClientRect(),a=[b.left+(r[0]-vb.x)*s,b.top+(r[1]-vb.y)*s,b.left+(r[2]-vb.x)*s,b.top+(r[3]-vb.y)*s],g=14;
  if(a[0]<tb.left+g||a[1]<tb.top+g||a[2]>tb.right-g||a[3]>tb.bottom-g)return false;
  return!uiRects(["tbar","tleave","dock","minibox","hud","quests","sheet","foe"]).some(u=>hit(a,[u[0]-6,u[1]-6,u[2]+6,u[3]+6]))};
 const cityOkSp=k=>{const sp=CITY.species[k];return sp.months.includes(mon())&&!(k==="igel"&&snowy())&&city.clock>=(city.cd[sp.group]||0)};
 const cityNext=()=>{city.wait=uni(CITY.intervalSeconds)};
 function cityTry(){layers=null;// Bildlagen frisch messen (Kamera kann sich bewegt haben)
  const keys=Object.keys(CITY.species).filter(cityOkSp);if(!keys.length)return cityNext();
  const k=pickW(keys,k=>CITY.species[k].weight),sp=CITY.species[k],G=cityGrid();let good=null;
  // Am liebsten direkt neben dem Gebäude oder Baum, sonst ein bis zwei Felder weiter (Platz, Kreuzung, Kai)
  for(let rad=1;rad<=3&&!good;rad++){const list=[];for(const z of sp.zones){const surf=ZONE[z]?.[0]||[];for(const[i,j]of zoneCells(G,z,rad))for(const[ox,oy]of[[0,.08],[.25,.2],[-.25,.2],[.25,-.1],[-.25,-.1],[0,.35]]){const x=G.X(i,j)+ox*TW,y=G.Y(i,j)+oy*TH;
   for(const slope of[0,.5,-.5])for(const dir of[1,-1]){const p=cityPath(G,sp,surf,x,y,dir,slope);if(p&&cityShown(p.r))list.push(p)}}}
   // Lieber kurz seitlich als schräg; dann die gezeichneten Bilder davor prüfen
   for(let n=0;n<40&&list.length;n++){const flat=list.filter(p=>!p.slope),q=one(flat.length&&rnd()<.6?flat:list);list.splice(list.indexOf(q),1);if(!hidden(q.r,q.z0)){good=q;break}}if(good)break}
  // Kein sicherer Platz im sichtbaren Bereich: Versuch auslassen
  if(!good)return cityNext();
  const p=good,a={k,p,t:0,el:null,img:null,out:0,town:cityOn};city.a=a;
  const src=sp.path,img=new Image();img.decoding="async";img.src=src;img.decode().then(()=>{if(city.a!==a)return;a.img=src;cityPut(a)}).catch(()=>{if(city.a===a){city.a=null;cityNext()}})}
 const NS="http://www.w3.org/2000/svg",mk=(n,at)=>{const e=document.createElementNS(NS,n);for(const k in at)e.setAttribute(k,at[k]);return e};
 function cityPut(a){const slot=tsv.querySelector("#kzgast");if(!slot)return;const zm=[...tsv.querySelectorAll(".kzz")].find(e=>+e.dataset.z>a.p.z1+.5);if(zm)zm.before(slot);const sp=CITY.species[a.k],w=sp.width*TW/128,c=CITY.cell[0],k=w/c;
  const g=mk("g",{"pointer-events":"none",opacity:"0"}),sh=mk("ellipse",{rx:(w*.3).toFixed(1),ry:(w*.075).toFixed(1),fill:"#2b1d10",opacity:".26"}),body=mk("g",{}),
   v=mk("svg",{x:(-CITY.anchor[0]*k).toFixed(2),y:(-CITY.anchor[1]*k).toFixed(2),width:w,height:w,viewBox:`0 0 ${c} ${c}`,overflow:"hidden",preserveAspectRatio:"none"}),im=mk("image",{href:a.img,width:c*4,height:c,preserveAspectRatio:"none"});
  v.appendChild(im);body.appendChild(v);g.append(sh,body);slot.replaceChildren(g);a.el={g,sh,body,v,last:""};cityDraw(a)}
 const cityNow=a=>{const sp=CITY.species[a.k],ph=sp.phases;let t0=0,u=0,f=ph[0].frames[0];for(const p of ph){if(a.t<t0+p.durationMs){const q=(a.t-t0)/p.durationMs;f=p.frames[Math.min(p.frames.length-1,Math.floor(q*p.frames.length))];u+=Math.abs(p.dx)*q;return{f,u}}t0+=p.durationMs;u+=Math.abs(p.dx)}return{f:ph[ph.length-1].frames.at(-1),u}};
 const cityTotal=a=>CITY.species[a.k].phases.reduce((s,p)=>s+p.durationMs,0);
 function cityDraw(a){const e=a.el;if(!e||!e.g.isConnected)return;const{f,u}=cityNow(a),p=a.p,d=u*TW/128,x=p.x0+p.dir*d,y=p.y0+p.slope*p.dir*d,[fi,fo]=CITY.fadeMs,tot=cityTotal(a);
  let al=Math.max(0,Math.min(1,a.t/fi,(tot-a.t)/fo));if(a.out)al*=a.out/fo;
  const key=`${f}|${x.toFixed(1)}|${y.toFixed(1)}|${al.toFixed(2)}`;if(key===e.last)return;e.last=key;
  e.g.setAttribute("opacity",al.toFixed(3));e.sh.setAttribute("cx",x.toFixed(2));e.sh.setAttribute("cy",(y-.5).toFixed(2));
  e.body.setAttribute("transform",`translate(${x.toFixed(2)} ${y.toFixed(2)})${p.dir<0?" scale(-1 1)":""}`);e.v.setAttribute("viewBox",`${f*CITY.cell[0]} 0 ${CITY.cell[0]} ${CITY.cell[1]}`)}
 const cityEnd=(next=true)=>{const a=city.a;city.a=null;if(a?.el)a.el.g.remove();if(a?.img)city.cd[CITY.species[a.k].group]=city.clock+CITY.species[a.k].cooldownSeconds;if(next)cityNext()};
 function cityStepG(dt){
  if(calm.matches){if(city.a)cityEnd(false);return}
  if(!cityLive())return;
  city.clock+=dt;const a=city.a;
  if(!a){if((city.wait-=dt)<=0)cityTry();return}
  if(!a.el)return;const ms=dt*1000;a.t+=ms;
  if(a.out){a.out=Math.max(0,a.out-ms);if(!a.out)return cityEnd()}
  if(a.t>=cityTotal(a))return cityEnd();
  cityDraw(a)}
 // Neuaufbau des SVG: Gast bleibt, wenn sein Weg frei ist, sonst blendet er aus
 function cityRebuilt(){grid=null;layers=null;const a=city.a;if(!a||!a.img)return;if(a.town!==cityOn)return cityEnd();const G=cityGrid(),sp=CITY.species[a.k],surf=[...new Set(sp.zones.flatMap(z=>ZONE[z]?.[0]||[]))],p=a.p;
  const q=cityPath(G,sp,surf,p.x0,p.y0,p.dir,p.slope);if(!a.out&&(!q||hidden(q.r,q.z0)))a.out=Math.min(CITY.fadeMs[1],Math.max(1,cityTotal(a)-a.t));cityPut(a)}
 // Stadt verlassen oder gewechselt: war ein Tier zu sehen, normale Wartezeit, sonst Restzeit behalten
 function cityLeave(){if(city.a){const seen=!!city.a.el;cityEnd(false);if(seen)cityNext()}grid=null;busy=[];layers=null}
 return{step(dt){dt=Math.min(.1,Math.max(0,dt||0));seaStep(dt);cityStepG(dt)},seaPaint,sceneStart,mark:note,cityRebuilt,cityLeave}
})();
