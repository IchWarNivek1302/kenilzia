// Kamera und Zeichnen der Karte
/* Kartenansicht. Das offene Blatt verdeckt einen Teil, darum zählt nur die freie Fläche. */
const wide=()=>V.w>=800,pad=()=>sheet&&wide()?[Math.min($("sheet").offsetWidth+86,V.w*.6),0]:[0,0];// am Handy deckt das Blatt fast alles, die Karte bleibt, wo sie ist
const clampAxis=(v,vis,world)=>vis>=world?(world-vis)/2:Math.min(world-vis,Math.max(0,v));
const mapScale=z=>clamp(z,Math.min(6,Math.max(V.w/W,V.h/H*.68)),6);
const limit=()=>{const[a,b]=pad();V.z=mapScale(V.z);V.x=clampAxis(V.x,(V.w-a)/V.z,W);V.y=clampAxis(V.y,(V.h-b)/V.z,H);dirty=true};
const zoom=(k,x=(V.w-pad()[0])/2,y=(V.h-pad()[1])/2)=>{if(!Number.isFinite(k)||k<=0)return;carUI(k>1?"zoomrein":"zoomraus");const a=V.x+x/V.z,b=V.y+y/V.z;V.z=mapScale(V.z*k);V.x=a-x/V.z;V.y=b-y/V.z;limit();if(k<1&&V.z===mapScale(0))carUI("weltkarte")};
// Liegt ein Schiff still, zeigt es weiter in seine letzte Fahrtrichtung
const pos=s=>{if(moving(s)){const p=along(wayOf(s),s.dist);s.ang=p.ang;return p}return{x:here(s)[0],y:here(s)[1],ang:s.at>=0?0:s.ang||0}};
// Weiches Rauchwölkchen in einer Farbe, einmal gemalt und dann nur noch kopiert
const rauchB={};
function rauchBild(f){if(rauchB[f])return rauchB[f];const c=document.createElement("canvas");c.width=c.height=48;const x=c.getContext("2d"),g=x.createRadialGradient(24,24,2,24,24,24);g.addColorStop(0,f);g.addColorStop(.45,f+"bb");g.addColorStop(1,f+"00");x.fillStyle=g;x.fillRect(0,0,48,48);return rauchB[f]=c}
const spots=()=>{const n={};return S.ships.map(s=>{const p={...pos(s)};if(s.at>=0){const k=n[s.at]=(n[s.at]||0)+1;p.x+=(k-1)%3*34*(p.x>W/2?-1:1);p.y+=((k-1)/3|0)*26}return p})};
const centre=p=>{const[a,b]=pad();V.x=p.x-(V.w-a)/V.z/2;V.y=p.y-(V.h-b)/V.z/2;limit()};
const near=p=>{const[a,b]=pad(),x=(p.x-V.x)*V.z,y=(p.y-V.y)*V.z;if(x<60||y<130||x>V.w-a-60||y>V.h-b-(sheet?45:130))centre(p)};
function line(w,d,col){const a=along(w,d);cx.beginPath();cx.moveTo(a.x,a.y);for(let i=a.i;i<w.p.length;i++)cx.lineTo(...w.p[i]);cx.strokeStyle=col;cx.lineWidth=2.6/V.z;cx.setLineDash([1,8/V.z]);cx.lineCap="round";cx.stroke();cx.setLineDash([])}
// Gemalte Landschaft (img/map.webp, aus Höhendaten vorberechnet): deckt x 0..W und y -480..H+480
const TERR=new Image();TERR.onload=()=>{dirty=true;if(S)mini()};TERR.src="img/map.webp";
// Scharfe Kacheln (img/karte/k/X_Y.webp, je 256 Weltpixel, 2 px je Weltpixel), geladen erst wenn sichtbar und nah genug
const KT=new Map,KTW=256,KNX=10,KNY=12;
const ktile=(x,y)=>{const k=x+"_"+y;let i=KT.get(k);if(!i){i=new Image();i.onload=()=>dirty=true;i.src=`img/karte/k/${k}.webp`;KT.set(k,i)}return i};
function tiles(z){if(z<.9)return;const x0=Math.max(0,Math.floor(V.x/KTW)),x1=Math.min(KNX-1,Math.floor((V.x+V.w/V.z)/KTW)),y0=Math.max(0,Math.floor((V.y+480)/KTW)),y1=Math.min(KNY-1,Math.floor((V.y+V.h/V.z+480)/KTW));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=ktile(x,y);if(i.complete&&i.naturalWidth)cx.drawImage(i,x*KTW,y*KTW-480,i.naturalWidth/2,i.naturalHeight/2)}}
// Übersichtskarte oben links: zeigt den Ausschnitt, Tippen springt dorthin
const mcv=$("mini"),mcx=mcv.getContext("2d"),MH=W*151/128,MZ=[1,1.6,2.5,4,6];
let mz=0,mhit=[],mcen=null,mdrag=null;try{const o=JSON.parse(localStorage.getItem("kz-mini")||"{}");mz=o.z|0;if(o.w)$("minibox").style.width=o.w+"px"}catch{}
const miniSave=()=>{try{localStorage.setItem("kz-mini",JSON.stringify({z:mz,w:$("minibox").offsetWidth}))}catch{}};
// sichtbarer Ausschnitt der Übersicht in Weltkoordinaten (y ab -480)
function mview(){const z=MZ[mz],w=W/z,h=MH/z,s=ship(),c=mcen&&mz?mcen:cityOn>=0?pos(s):{x:V.x+V.w/V.z/2,y:V.y+V.h/V.z/2};
 return{x:clamp(c.x-w/2,0,W-w),y:clamp(c.y-h/2,-480,MH-480-h),w,h}}
function mini(){if(!TERR.naturalWidth)return;const d=Math.min(2,devicePixelRatio||1),bw=mcv.clientWidth,bh=mcv.clientHeight;if(!bw)return;
 if(mcv.width!==Math.round(bw*d)){mcv.width=Math.round(bw*d);mcv.height=Math.round(bh*d)}
 const w=mcv.width,h=mcv.height,m=mview(),k=w/m.w,q=TERR.naturalWidth/W,P=(x,y)=>[(x-m.x)*k,(y-m.y)*k];
 mcx.drawImage(TERR,m.x*q,(m.y+480)*q,m.w*q,m.h*q,0,0,w,h);mhit=[];
 if(cityOn<0){const[a,b]=pad(),[x,y]=P(V.x,V.y);mcx.strokeStyle="#f0b429";mcx.lineWidth=2*d;mcx.strokeRect(x,y,(V.w-a)/V.z*k,(V.h-b)/V.z*k)}
 const r=d*Math.min(4,1.6+mz*.6);
 T.forEach((t,i)=>{const[x,y]=P(t[1],t[2]);if(x<-5||y<-5||x>w+5||y>h+5)return;mcx.beginPath();mcx.arc(x,y,r,0,7);mcx.fillStyle=S.kon[i]?"#f0b429":"#c0392b";mcx.fill();mcx.lineWidth=d;mcx.strokeStyle="#fff";mcx.stroke();mhit.push({x:x/d,y:y/d,t:i})});
 for(const l of S.loot)if(lootMini(l)){const[x,y]=P(l.x,l.y);mcx.fillStyle="#ffda54";mcx.strokeStyle="#452808";mcx.lineWidth=d;mcx.fillRect(x-2*d,y-2*d,4*d,4*d);mcx.strokeRect(x-2*d,y-2*d,4*d,4*d)}
 for(const p of S.pir)if(sighted(p)){const[x,y]=P(p.x,p.y);mcx.fillStyle="#111";mcx.fillRect(x-r,y-r,2*r,2*r)}
 S.ships.forEach((s,i)=>{if(s.lead!=null&&S.ships.some(v=>v.id===s.lead))return;const p=pos(s),[x,y]=P(p.x,p.y);mcx.beginPath();mcx.arc(x,y,r*1.3,0,7);mcx.fillStyle="#2a62c9";mcx.fill();mcx.lineWidth=(i===cur?2.5:1)*d;mcx.strokeStyle=i===cur?"#fff":"#10272d";mcx.stroke();mhit.push({x:x/d,y:y/d,s:i})})}
const mworld=e=>{const b=mcv.getBoundingClientRect(),m=mview(),k=b.width/m.w;return{X:e.clientX-b.left,Y:e.clientY-b.top,x:m.x+(e.clientX-b.left)/k,y:m.y+(e.clientY-b.top)/k}};
const mnear=(X,Y,f)=>mhit.filter(f).sort((a,b)=>Math.hypot(a.x-X,a.y-Y)-Math.hypot(b.x-X,b.y-Y)).find(h=>Math.hypot(h.x-X,h.y-Y)<12);
// Rechtsklick oder lange drücken: gewähltes Schiff fährt hin (Zeitraffer)
// Hinsegeln über die Übersicht; ist der Klick nicht eindeutig, zoomt sie dort hinein
function mzoomAt(o,why){if(mz>=MZ.length-1)return false;mz++;mcen={x:o.x,y:o.y};miniSave();mini();toast(why+" Die Übersicht zoomt hinein, tippe noch einmal.");return true}
function mgo(e,fast){const o=mworld(e),near=mhit.filter(h=>h.t!=null&&Math.hypot(h.x-o.X,h.y-o.Y)<14);
 if(near.length>1&&mzoomAt(o,"Da liegen mehrere Städte dicht beieinander."))return;
 const h=near.sort((a,b)=>Math.hypot(a.x-o.X,a.y-o.Y)-Math.hypot(b.x-o.X,b.y-o.Y))[0];if(h)return sailTo({t:h.t},fast);
 const p=[o.x,o.y],c=isFree(p)?p:xy(nearFree(p)),d=Math.hypot(c[0]-o.x,c[1]-o.y);if(d>70){if(!mzoomAt(o,"Dort ist Land."))toast("Dort ist Land. Wähle eine Stadt oder das Meer.");return}
 if(d>25&&mz<2&&mzoomAt(o,"Nicht ganz klar, wohin."))return;sailTo({p:c},fast)}
let mhold=null;
mcv.onpointerdown=e=>{if(e.button===2)return;if(e.button===1)e.preventDefault();mcv.setPointerCapture(e.pointerId);const m=mview();mdrag={x:e.clientX,y:e.clientY,c:{x:m.x+m.w/2,y:m.y+m.h/2},moved:0,mid:e.button===1};if(e.button)return;const ev={clientX:e.clientX,clientY:e.clientY};mhold=setTimeout(()=>{mhold=0;try{navigator.vibrate?.(25)}catch{}mgo(ev,true)},HOLD)};
mcv.onpointermove=e=>{if(!mdrag||!mz)return;const dx=e.clientX-mdrag.x,dy=e.clientY-mdrag.y;mdrag.moved=Math.max(mdrag.moved,Math.hypot(dx,dy));if(mdrag.moved<6)return;clearTimeout(mhold);mhold=null;const k=mcv.getBoundingClientRect().width/mview().w;mcen={x:mdrag.c.x-dx/k,y:mdrag.c.y-dy/k};const m=mview();mcen={x:m.x+m.w/2,y:m.y+m.h/2};mini()};
mcv.onpointercancel=()=>{clearTimeout(mhold);mhold=null;mdrag=null};
mcv.addEventListener("wheel",e=>{e.preventDefault();carUI("minizoom");mz=clamp(mz+(e.deltaY<0?1:-1),0,MZ.length-1);if(!mz)mcen=null;miniSave();mini()},{passive:false});
mcv.onpointerup=e=>{const dr=mdrag;mdrag=null;if(e.button)return;if(dr&&dr.moved>=6&&mz)return;if(mhold===0){mhold=null;return}clearTimeout(mhold);mhold=null;const o=mworld(e),h=mnear(o.X,o.Y,h=>h.s!=null);
 if(h){waehle(h.s);toast(`${S.ships[cur].name} gewählt. Klick auf die Übersicht schickt sie hin, Rechtsklick im Zeitraffer.`);draw(true);dirty=true;return}
 mgo(e,false)};
mcv.onauxclick=e=>{if(e.button===1)e.preventDefault()};
mcv.oncontextmenu=e=>{e.preventDefault();clearTimeout(mhold);mhold=null;mgo(e,true)};
$("mzi").onclick=()=>{carUI("minizoom");mz=Math.min(MZ.length-1,mz+1);miniSave();dirty=true;mini()};$("mzo").onclick=()=>{carUI("minizoom");mz=Math.max(0,mz-1);if(!mz)mcen=null;miniSave();dirty=true;mini()};
// Größe am Griff ziehen
$("mgrip").onpointerdown=e=>{e.preventDefault();carUI("minigross");const g=$("mgrip"),bx=$("minibox"),x0=e.clientX,w0=bx.offsetWidth;g.setPointerCapture(e.pointerId);
 g.onpointermove=ev=>{bx.style.width=clamp(w0+ev.clientX-x0,110,Math.min(innerWidth*.7,520))+"px";mini()};g.onpointerup=()=>{g.onpointermove=null;miniSave();mini()}};
let portHits=[],labHits=[],famHits=[],seeShow=null,suchId=null;
function paint(now){const r=cv.width/V.w,z=V.z*r,A=V.x-100,B=V.x+V.w/V.z+100,D=V.y-40,E=V.y+V.h/V.z+120,on=(x,y)=>x>A&&x<B&&y>D&&y<E,s=ship(),still=calm.matches;
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle="#1f5482";cx.fillRect(0,0,cv.width,cv.height);
 cx.setTransform(z,0,0,z,-V.x*z,-V.y*z);cx.lineJoin="round";cx.lineCap="round";
 if(TERR.complete&&TERR.naturalWidth)cx.drawImage(TERR,0,-480,W,H+960);else{cx.fillStyle="#7d8f55";cx.fill(L,"evenodd")}
 tiles(z);
 // Winter: Packeis im Norden bremst die Schiffe
 if(iceOn()){const g=cx.createLinearGradient(0,ICE_Y-140,0,ICE_Y);g.addColorStop(0,month()===11?"#e8f6f855":"#eef9fbb0");g.addColorStop(1,"#eef9fb00");cx.fillStyle=g;cx.fillRect(-1400,-1400,4900,ICE_Y+1400)}
 // Wellenkämme wölben sich in Windrichtung und laufen mit dem Wind
 const c=Math.cos(S.wind),q=Math.sin(S.wind),lay=[[],[],[]];waves.forEach(([x,y],i)=>{if(i%3||!on(x,y))return;const u=still?.5:(now/3600+i*.381)%1,k=(u-.5)*64;lay[Math.min(2,Math.sin(u*Math.PI)*3|0)].push([x+c*k,y+q*k])});
 lay.forEach((l,i)=>{cx.beginPath();for(const[x,y]of l)for(const[b,h]of[[0,13],[-10,8]]){const X=x+c*b,Y=y+q*b;cx.moveTo(X+q*h-c*5,Y-c*h-q*5);cx.quadraticCurveTo(X+c*8,Y+q*8,X-q*h-c*5,Y+c*h-q*5)}cx.strokeStyle=["#e6f4f418","#e6f4f440","#eef8f870"][i];cx.lineWidth=1.8;cx.stroke()});
 const st=cur<0?null:s.route?s.route.stops:sheet&&tab===1&&draft[s.id];
 if(st)st.forEach((a,i)=>{const b=st[(i+1)%st.length];if(a.t!==b.t)line(way(a.t,b.t),0,"#f0b429")});
 if(cur>=0&&moving(s))line(wayOf(s),s.dist,pv?"#ffffff77":"#fff");if(pv)line(pv,0,"#ffe08a");
 const bob=i=>still?0:Math.sin(now/600+i*2);
 for(const l of S.loot)if(on(l.x,l.y)&&lootSeen(l)){cx.beginPath();cx.arc(l.x,l.y,Math.max(23,13/V.z),0,7);cx.lineWidth=4/V.z;cx.strokeStyle="#422c19";cx.stroke();cx.lineWidth=2/V.z;cx.strokeStyle="#ffda54";cx.stroke();if(!picDraw(cx,"karte/meer/"+lootImg(l),l.x,l.y+10+bob(l.x)*2,l.rich?46:38))stamp(crate,l.x,l.y+bob(l.x)*2,1)}
 // Eisberge treiben auf der Stelle
 for(const[x,y,k,big]of BERGS)if(on(x,y)){const b=still?0:Math.sin(now/1400+x)*.6;if(!picDraw(cx,"karte/meer/"+(k<3?"eisberg"+(k+1):"schollen"),x,y+(big?22:14)+b,big?66:40)){cx.fillStyle="#eef8fb";cx.beginPath();cx.arc(x,y,16,0,7);cx.fill()}}
 // Kartenschmuck: Robben, Vogelfelsen, Wale, Tonnen, Wracks, Fischerdörfer … (feste Plätze, nur nah)
 if(V.z>.32){DECOR??=decorInit();for(const[k,x,y,w,sea]of DECOR)if(on(x,y)){picDraw(cx,(sea?"karte/meer/":"karte/orte/")+k,x,y+(sea&&!/fels|robben/.test(k)?bob(x)*1.5:0),w)}cx.globalAlpha=1}
 // Seltene Meerestiere (tiere.js): nach dem Wasser, vor Orten, Schiffen und Markierungen
 KZTIERE.seaPaint(cx);
 // Orte als Bild unter dem Stadtpunkt
 if(V.z>.32)T.forEach(([,x,y],i)=>{if(on(x,y))picDraw(cx,"karte/orte/"+townImg(i),x,y+12,i===HOME||T[i][5]>=6000?56:46)});
 // Bauorte für eigene Städte: kleine Fahne am Ufer, nur solange das Vorhaben „Eigene Stadt“ läuft
 if(V.z>.32&&ownSeek())SITES.forEach((q,i)=>{if(!siteFree(i)||!on(q.x,q.y))return;cx.fillStyle="#f4ead2cc";cx.strokeStyle="#6b4a1c";cx.lineWidth=2;cx.setLineDash([5,4]);cx.beginPath();cx.ellipse(q.x,q.y,17,10,0,0,7);cx.fill();cx.stroke();cx.setLineDash([]);cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(q.x,q.y-24);cx.stroke();cx.fillStyle="#f0b429";cx.beginPath();cx.moveTo(q.x,q.y-24);cx.lineTo(q.x+15,q.y-19);cx.lineTo(q.x,q.y-13);cx.fill();
  if(V.z>.6){cx.font=`600 ${12/V.z}px "Alegreya Sans",system-ui,sans-serif`;cx.textAlign="center";cx.lineWidth=3/V.z;cx.strokeStyle="#10272dcc";cx.fillStyle="#f4ead2";cx.strokeText(q.n,q.x,q.y+24/V.z);cx.fillText(q.n,q.x,q.y+24/V.z)}});
 // Wegweiser: Städte mit Aufgabenziel
 {const gt=zielOrte(),pz=still?0:Math.sin(now/400)*3;cx.lineWidth=3/V.z;cx.strokeStyle="#ffd34d";cx.setLineDash([]);gt.forEach(t=>{const[,x,y]=T[t];if(!on(x,y))return;cx.globalAlpha=.85;cx.beginPath();cx.arc(x,y,30+pz,0,7);cx.stroke();cx.globalAlpha=1})}
 // Piratenverstecke: gefundene als Totenkopfhütte, gesuchte als Suchgebiet
 paintTradeLayers(cx);
 for(const l of S.loot)if(l.tip&&!lootSeen(l)){cx.fillStyle="#f0b42914";cx.strokeStyle="#f0b429";cx.lineWidth=2.5/V.z;cx.setLineDash([4/V.z,6/V.z]);for(const o of l.tip.b?[l.tip,l.tip.b]:[l.tip]){cx.beginPath();for(let i=0;i<96;i++){const w=i/96*6.2832,r=tipRand(o,w);cx[i?"lineTo":"moveTo"](o.x+Math.cos(w)*r,o.y+Math.sin(w)*r)}cx.closePath();cx.fill();cx.stroke()}
  cx.setLineDash([]);cx.font=`700 ${14/V.z}px "Alegreya Sans",system-ui,sans-serif`;cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#7a5a10";cx.lineWidth=4/V.z;for(const o of l.tip.b?[l.tip,l.tip.b]:[l.tip]){const x=l.tip.b?"Treibgut hier oder dort?":"Treibgut?";cx.strokeText(x,o.x,o.y);cx.fillText(x,o.x,o.y)}}
 S.nests?.forEach(n=>{if(!n.found&&n.tips&&n.hint?.r){const h=n.hint;cx.fillStyle="#d8382a14";cx.strokeStyle="#d8382a";cx.lineWidth=2.5/V.z;cx.setLineDash([4/V.z,6/V.z]);cx.beginPath();cx.arc(h.x,h.y,h.r,0,7);cx.fill();cx.stroke();cx.setLineDash([]);
   cx.font=`700 ${15/V.z}px "Alegreya Sans",system-ui,sans-serif`;cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#7a1d14";cx.lineWidth=4/V.z;const lb=(n.gv?"Festung: ":n.lager?"Räuberlager: ":"Versteck: ")+n.name;cx.strokeText(lb,h.x,h.y);cx.fillText(lb,h.x,h.y)}
  if(!n.found||!on(n.x,n.y))return;const pic=n.gv?"karte/orte/festung":"karte/orte/nest";if(picOk(pic)){picDraw(cx,pic,n.x,n.y+9,n.gv?52:n.lager?28:38);cx.font='700 10px "Alegreya Sans",system-ui,sans-serif';cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#111";cx.lineWidth=3;cx.strokeText(n.name,n.x,n.y+18);cx.fillText(n.name,n.x,n.y+18);return}cx.save();cx.translate(n.x,n.y);cx.scale(.55,.55);cx.fillStyle="#3b2b20";cx.beginPath();cx.moveTo(-16,4);cx.lineTo(-16,-10);cx.lineTo(0,-22);cx.lineTo(16,-10);cx.lineTo(16,4);cx.fill();
   cx.fillStyle="#e9e3d3";cx.beginPath();cx.arc(0,-8,6,0,7);cx.fill();cx.fillStyle="#111";cx.fillRect(-3,-10,2,2);cx.fillRect(1,-10,2,2);cx.strokeStyle="#111";cx.lineWidth=1.5;cx.beginPath();cx.moveTo(26,4);cx.lineTo(26,-30);cx.stroke();cx.fillStyle="#111";cx.fillRect(26,-30,14,9);
   cx.font='700 13px "Alegreya Sans",system-ui,sans-serif';cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#111";cx.lineWidth=3;cx.strokeText(n.name,0,22);cx.fillText(n.name,0,22);cx.restore()});
 // Stürme
 KZWETTER.unten(cx,on,now,still);
 // Güte: über 100 goldener Schein, unter 100 trüber Schatten
 const aura=(v,p,k)=>{const g=plus(v);if(v.legend&&!still){const t=now/600;cx.strokeStyle="#ffd24a";cx.lineWidth=3/V.z;cx.globalAlpha=.55+.45*Math.sin(t*2);cx.beginPath();cx.arc(p.x,p.y-14*k,(58+6*Math.sin(t*2))*k,0,7);cx.stroke();cx.globalAlpha=1}if(g>0?g<25:g>-15)return;const a=Math.min(1,Math.abs(g)/100),rr=(34+26*a)*k,gr=cx.createRadialGradient(p.x,p.y-14*k,4,p.x,p.y-14*k,rr);
  gr.addColorStop(0,g>0?`rgba(255,150,60,${.2+.4*a})`:`rgba(60,45,30,${.2+.35*a})`);gr.addColorStop(1,"rgba(0,0,0,0)");cx.fillStyle=gr;cx.beginPath();cx.arc(p.x,p.y-14*k,rr,0,7);cx.fill();
  if(g>=50&&!still){const t=now/400+p.x;cx.fillStyle="#fff6c8";for(let m=0;m<(g>=75?6:3);m++){const q=t+m*2.1;cx.globalAlpha=.5+.5*Math.sin(q*1.7);cx.fillRect(p.x+Math.cos(q)*rr*.7-1.5,p.y-14*k+Math.sin(q*1.3)*rr*.5-1.5,3,3)}cx.globalAlpha=1}};
 // Verband: kleine Zahl über dem Führungsschiff
 const hat=(x,y,r)=>{cx.fillStyle="#f0b429";cx.strokeStyle="#10272d";cx.lineWidth=1.2;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.stroke();cx.fillStyle="#10272d";cx.beginPath();cx.ellipse(x,y+r*.28,r*.72,r*.2,0,0,7);cx.fill();cx.beginPath();cx.moveTo(x-r*.42,y+r*.25);cx.quadraticCurveTo(x-r*.45,y-r*.5,x,y-r*.5);cx.quadraticCurveTo(x+r*.45,y-r*.5,x+r*.42,y+r*.25);cx.fill()};
 const capHat=(v,p,k)=>{if(members(v).some(capOf))hat(p.x-15*k,p.y-44*k,6)};
 const routeHat=(v,p,k)=>{if(v.route)routeMarkC(cx,p.x+(flock(v).length?25:12)*k,p.y-42*k,2.6)};
 // Zustand: Balken nur unter dem gewählten Schiff, sonst sagt es der Rauch, je kaputter desto dichter
 const rauch=(v,p,k,i)=>{const st=v.work?0:hpStufe(hpTief(v));if(!st)return;const[n,r,o,farbe,auf]=RAUCHST[st],g=Math.max(k*.62,.34/V.z),B=rauchBild(farbe);
  if(st===4&&!still){cx.globalAlpha=.45+.25*Math.sin(now/130+i*3);cx.drawImage(rauchBild("#ff7a1e"),p.x-9*g,p.y-22*g,18*g,16*g)}
  for(let j=0;j<n;j++){const t=((still?0:now/4200)+j/n+i*.37)%1,q=(r*.55+t*r*1.5)*g;cx.globalAlpha=Math.min(1,t*6)*(1-t)*Math.min(1,o*1.5);cx.drawImage(B,p.x+(t*16+Math.sin(t*6+j*2)*4-3)*g-q,p.y-(16+t*auf)*g-q,2*q,2*q)}cx.globalAlpha=1};
 const hpMap=(v,p,k,sel)=>{if(!sel)return;const h=hpTief(v);const w=Math.max(52*k,46/V.z);cx.imageSmoothingQuality="high";cx.drawImage(hpBild(h),p.x-w/2,p.y+15*k,w,w/HPBR)};
 const badge=(p,n,k)=>{if(n<2)return;const x=p.x+14*k,y=p.y-44*k;cx.fillStyle="#10272d";cx.strokeStyle="#f0b429";cx.lineWidth=1;cx.beginPath();cx.roundRect(x-5,y-5,10,10,2.5);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.font='700 8px "Alegreya Sans",system-ui,sans-serif';cx.textAlign="center";cx.textBaseline="alphabetic";const m=cx.measureText(n);cx.fillText(n,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)};
 // Platz für die Schiffe im Hafen: neben oder unter der Stadt, dort wo am wenigsten Wasser ist
 const portSpot=(a,b,wd)=>{const nass=(x,y)=>{let n=0;for(let i=0;i<4;i++)for(const d of[-9,9])if(isFree([V.x+(x+wd*(i+.5)/4)/V.z,V.y+(y+d)/V.z]))n++;return n},r=clamp(20*V.z,14,38),L=[[a+r,b-3],[a-wd/2,b+46],...(S.fams?[]:[[a-r-wd,b-3]])];let m=L[0],k=99;for(const q of L){const w=nass(q[0],q[1])+(q[0]<4||q[0]+wd>V.w-4||q[1]>V.h-20?9:0);if(w<k){k=w;m=q}}return m};
 const boat=(o,p,k,i,img,owner,mine=false,sail=null)=>{
  k*=SHIPK;cx.save();cx.translate(p.x,p.y+bob(i*1.7)*1.2);
  // Stark beschädigt: Schlagseite, kurz vorm Sinken liegt es auch tiefer
  if(mine&&!owner.work&&owner.at<0){const st=hpStufe(owner.hp??100);if(st>2)cx.rotate((Math.cos(p.ang||0)<0?-1:1)*(st>3?.17:.07));if(st>3)cx.translate(0,3*k)}
  if(owner.silver)img="silberflotte";
 // Piraten fahren alle das echte Piratenschiff mit dunklen Segeln, die vier Berüchtigten etwas größer. Die gemalten nur, bis das Bild geladen ist
 if(img==="pirat"){sail=null;const j=["Die Rabenkrone","Der Eiserne Hai","Schwarzes Segel","Die Witwenmacherin"].indexOf(owner.name);if(j>=0)k*=1.25;if(!picOk("schiffe/dreh/pirat"))img=KZ147.models[j<0?22+Math.abs(owner.id||i)%8:18+j]}
 const special=KZ147.models.indexOf(img)>=17;
 const fine=!mine&&grade(owner)>=PRACHT;
 if(!special&&DREH[img]&&picOk("schiffe/dreh/"+img)){const angle=easedCourse(owner,p.ang||0,now,still),tier=mine||fine?shipTier(grade(owner)):0;
   cx.scale(k,k);cx.rotate(bob(i)*.026);if(tier>=2){const v=Math.max(0,KZ147.models.indexOf(img==="pirat"?"kriegsholk":img));KZ147.select(v);KZ147.power(cx,v,tier,63/110,false)}
   if(!drehDraw(cx,img,angle,0,4,60,sail))drehDraw(cx,img,angle,0,4,60)
  }else if(!S.layers?.classicShips||special||fine||mine&&(foreign(owner.k)||grade(owner)>=150)){
   const angle=easedCourse(owner,p.ang||0,now,still);
   cx.scale(k,k);cx.rotate(bob(i)*.026);drawHullView(cx,img,angle,63,mine||fine?shipTier(grade(owner)):0,img==="silberflotte"||special?null:sail)
  }else{
   const[sv,sf]=shipView(p.ang||0),rp="karte/schiffe/r/"+img+"_"+sv,ok=img&&picOk(rp);
   cx.scale((ok?sf:Math.cos(p.ang)<-.01)?-k:k,k);cx.rotate(bob(i)*.05);
   if(!img||!picDraw(cx,ok?rp:"karte/schiffe/"+img,0,10,ok?60:52,.5,1,img==="pirat"?null:sail))stamp(o,0,0)
  }
  if(mine){cx.fillStyle="#f0b429";cx.strokeStyle="#5b3a12";cx.lineWidth=1.5;cx.beginPath();cx.moveTo(-2,-41);cx.lineTo(10,-38);cx.lineTo(-2,-35);cx.closePath();cx.fill();cx.stroke()}cx.restore()};
 // Piratenflagge, auch weit herausgezoomt noch gut zu sehen
 const flagge=(p,i)=>pirFlagge(cx,p.x,p.y+bob(i*1.7)*1.2-34*SHIPK,Math.max(17,15/V.z),still?0:now/1000+i);
 const jolly=S.ships.filter(v=>v.jolly&&!v.lead);
 // Dunkler Auftrag und Kaperkrieg: die Schiffe des Hauses sind rot umrandet
 const rot=S.houses.map((_,h)=>jagdHaus(h));
 S.riv.forEach((v,i)=>{if(v.at<0){const p=pos(v);if(on(p.x,p.y)&&!verhuellt(p.x,p.y)){aura(v,p,.55);if(rot[v.house||0]){cx.strokeStyle="#d8382a";cx.lineWidth=2.5/V.z;cx.beginPath();cx.arc(p.x,p.y-8,29,0,7);cx.stroke()}if(v.rich){cx.strokeStyle="#f0c040";cx.lineWidth=2.5/V.z;cx.setLineDash([6/V.z,4/V.z]);cx.beginPath();cx.arc(p.x,p.y-8,24,0,7);cx.stroke();cx.setLineDash([])}boat(foe,p,.8,v.id??i,MAPSHIP[v.k??1],v);badge(p,1+(v.esc?.length||0),.8);const wb=!S.layers?.keinWappen&&hausBild(v.house||0);if(wb){const h=Math.max(7,6.5/V.z);cx.imageSmoothingQuality="high";cx.globalAlpha=.6;cx.drawImage(wb,p.x-3-h*.87,p.y-7-h,h*.87,h);cx.globalAlpha=1}
  // Unter schwarzer Flagge: Siegchance gegen Händler in der Nähe
  const j=jolly.find(o=>{const q=pos(o);return Math.hypot(q.x-p.x,q.y-p.y)<320});if(j){const n=Math.round(winChance(fleetStr(j),rstr(v))*100);cx.font=`700 ${13/V.z}px "Alegreya Sans",system-ui,sans-serif`;cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#111";cx.lineWidth=3/V.z;const sy=p.y-Math.max(48,34+11/V.z);cx.strokeText(`Sieg ${n} %`,p.x,sy);cx.fillText(`Sieg ${n} %`,p.x,sy)}}}});
 flotMal(cx,on,now,still);duellMal(cx,on,(q,k,i,img,e)=>boat(foe,q,k,i,img,e),now,still);gelMal(cx,on,(q,k,i,img,e)=>boat(foe,q,k,i,img,e),now,still);rennMal(cx,on,(q,k,i,img,e)=>boat(foe,q,k,i,img,e),now,still);
 // Die Silberflotte (Piratenauftrag) und Westphals Silberschiff (Karriere): immer markiert, auch im Hafen
 for(const r of S.riv)if(r.silver){const gv=S.gv?.act.some(a=>a.rid===r.id),name=gv?"Silberflotte":"Westphals Silber";if(!gv&&!(S.car?.act?.F114&&S.car.silber===r.id))continue;const p=r.at>=0?{x:T[r.at][1],y:T[r.at][2]}:pos(r);if(!on(p.x,p.y))continue;cx.strokeStyle="#e8e8f0";cx.lineWidth=3/V.z;cx.setLineDash([8/V.z,5/V.z]);cx.beginPath();cx.arc(p.x,p.y-8,48,0,7);cx.stroke();cx.setLineDash([]);
  cx.font=`700 ${14/V.z}px "Alegreya Sans",system-ui,sans-serif`;cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#2a2a3a";cx.lineWidth=4/V.z;cx.strokeText(name,p.x,p.y-62);cx.fillText(name,p.x,p.y-62)}
 const hunt=new Set([...S.jobs.filter(j=>j.type==="jagd").map(j=>j.pid),...(S.kapt||[]).map(e=>e.p)]);
 // Suchgebiet nur für Piraten mit Auftrag, erfragte Berichte (q) und den zuletzt angetippten. Alle zeigt der Schalter „Piratenberichte“ der Seekarte. Alte Hinweise verblassen
 S.pir.forEach(p=>{const h=recentReport(p);if(!h||sighted(p)||!(hunt.has(p.id)||h.q||p.id===suchId||S.layers?.danger))return;cx.globalAlpha=clamp((h.d+7-S.t)/3,.3,1);cx.fillStyle="#d8382a1c";cx.strokeStyle="#d8382a";cx.lineWidth=2.5/V.z;cx.setLineDash([10/V.z,7/V.z]);cx.beginPath();cx.arc(h.x,h.y,190,0,7);cx.fill();cx.stroke();cx.setLineDash([]);
  cx.font=`700 ${15/V.z}px "Alegreya Sans",system-ui,sans-serif`;cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#7a1d14";cx.lineWidth=4/V.z;cx.strokeText("Suchgebiet: "+p.name,h.x,h.y);cx.fillText("Suchgebiet: "+p.name,h.x,h.y);cx.globalAlpha=1});
 S.pir.forEach((p,i)=>{if(!on(p.x,p.y)||!sighted(p))return;if(hunt.has(p.id)){cx.strokeStyle="#d8382a";cx.lineWidth=3/V.z;cx.setLineDash([6/V.z,5/V.z]);cx.beginPath();cx.arc(p.x,p.y-14,40,0,7);cx.stroke();cx.setLineDash([])}aura(p,p,.82);boat(rogue,{x:p.x,y:p.y,ang:p.ang||0},.9,i+30,"pirat",p);flagge(p,i+30);badge({x:p.x-31,y:p.y+2},(p.n||1)+kaptOf(p).length,.9)});
 // Sichtweiten nach dem Antippen eines Piraten: rot seine, blau die deiner Schiffe
 // Eigene Sicht immer leicht sichtbar: blau für Schiffe, gold für Treibgut (wächst mit der Weitsicht des Kapitäns)
 for(const v of S.ships){if(v.at>=0||(v.lead!=null&&S.ships.some(o=>o.id===v.lead)))continue;const q=here(v);if(!on(q[0],q[1]))continue;cx.setLineDash([6/V.z,8/V.z]);cx.lineWidth=1.5/V.z;
  cx.strokeStyle="#7fb8ff66";cx.beginPath();cx.arc(q[0],q[1],seeR(v),0,7);cx.stroke();cx.strokeStyle="#f0b42999";cx.fillStyle="#f0b42910";cx.beginPath();cx.arc(q[0],q[1],lootSee(v),0,7);cx.fill();cx.stroke();cx.setLineDash([])}
 if(seeShow&&seeShow.until>now){const p=S.pir.find(q=>q.id===seeShow.id),ring=(x,y,r,c,t)=>{cx.fillStyle=c+"18";cx.strokeStyle=c;cx.lineWidth=2.5/V.z;cx.setLineDash([8/V.z,6/V.z]);cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.stroke();cx.setLineDash([]);cx.font=`700 ${13/V.z}px "Alegreya Sans",system-ui,sans-serif`;cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#10272d";cx.lineWidth=3.5/V.z;cx.strokeText(t,x,y-r-6/V.z);cx.fillText(t,x,y-r-6/V.z)};
  if(p){ring(p.x,p.y,PIRSEE,"#d8382a","Sicht von "+p.name);for(const v of S.ships){if(v.at>=0||v.lead)continue;const q=here(v);if(Math.hypot(q[0]-p.x,q[1]-p.y)<1200)ring(q[0],q[1],seeR(v),"#2a62c9",`Sicht der ${v.name} (${watchStars(v)}★)`)}}}else seeShow=null;
 const bubbles=t=>{const st=infoLive(t)?S.stock[t]:knownOk(t)?S.known[t].s:null;if(!st)return[];const prev=marketSignals.get(st)?.raw||[],had=(g,d)=>prev.some(x=>x[0]===g&&x[1]===d),need=T[t][4].map(g=>[g,st[g]/baseT(t,g)]).filter(x=>x[1]<(had(x[0],1)?.2:.16)).sort((a,b)=>a[1]-b[1]).map(x=>[x[0],1]),cheap=T[t][3].map(g=>[g,st[g]/baseT(t,g)]).filter(x=>x[1]>(had(x[0],-1)?2:2.1)).sort((a,b)=>b[1]-a[1]).map(x=>[x[0],-1]);const u=knownUrg(t);if(u&&!need.concat(cheap).some(x=>x[0]===u.g))(u.d>0?need:cheap).unshift([u.g,u.d]);return stableMarketBubbles(st,[...need,...cheap],[...need.slice(0,2),...cheap.slice(0,2),...need.slice(2),...cheap.slice(2)].slice(0,4),performance.now())};
 const P=spots();S.ships.forEach((v,i)=>{if(v.at>=0)return;if(v.lead!=null&&S.ships.some(o=>o.id===v.lead))return;const k=BS[v.k]*SHIPM;aura(v,P[i],k);if(i===cur||multi.has(v.id)){cx.strokeStyle="#f0b429";cx.lineWidth=2.6;cx.beginPath();cx.ellipse(P[i].x,P[i].y+8,38*k,13*k,0,0,7);cx.stroke()}boat(boats[v.k],P[i],BS[v.k],i+9,v.jolly&&!foreign(v.k)?"pirat":MAPSHIP[v.k],v,true,v.jolly?null:shipCol(v));mpMark(cx,v,P[i]);badge(P[i],1+flock(v).length,k);capHat(v,P[i],k);routeHat(v,P[i],k);rauch(v,P[i],k,i);hpMap(v,P[i],k,istWahl(v))});
 // Schiffe der anderen Familien (Mehrspieler mit zwei Familien): sehen aus wie fremde Händler
 for(const v of famShips()){if(v.at>=0||v.away||v.lead!=null)continue;const p=pos(v);if(!on(p.x,p.y)||verhuellt(p.x,p.y))continue;boat(foe,p,.8,v.id,MAPSHIP[v.k],v,false,plCol(v.pl));famMark(cx,v,p);const n=famShips().filter(o=>o.lead===v.id).length;if(n)badge(p,1+n,.8)}
 KZWETTER.oben(cx,on,now,still);
 mini();cx.setTransform(r,0,0,r,0,0);
 if(mark){const x=(mark[0]-V.x)*V.z,y=(mark[1]-V.y)*V.z;cx.strokeStyle="#ffe08a";cx.lineWidth=3;cx.beginPath();cx.arc(x,y,11,0,7);cx.moveTo(x-4,y-4);cx.lineTo(x+4,y+4);cx.moveTo(x+4,y-4);cx.lineTo(x-4,y+4);cx.stroke()}
 // Ortsschilder in fester Größe, Überlappungen fallen weg
 cx.font='700 13px "Alegreya Sans",system-ui,sans-serif';cx.textAlign="center";cx.textBaseline="middle";const used=[],sel=sheet?view:-1;
 const order=T.map((_,i)=>i).sort((a,b)=>(b===sel)-(a===sel)||(b===s.at)-(a===s.at)||(b===s.to)-(a===s.to));
 // Städte als Punkte: rot fremd, blau Heimat, rot mit blauem Kern Kontor, goldener Ring Bürgermeister; daneben Schiffe im Hafen
 portHits=[];labHits=[];famHits=[];const dots=[];T.forEach(([,x,y],i)=>{const a=(x-V.x)*V.z,b=(y-V.y)*V.z;if(!(a<-40||a>V.w+40||b<-40||b>V.h+40))dots.push([i,a,b])});
 // Blasen: rot mit Pfeil hoch = gebraucht, grün mit Pfeil runter = billig, höchstens vier
 if(V.z>.4)for(const[i,a,b]of dots){const L=bubbles(i);if(!L.length)continue;const bs=Math.min(1,.55+V.z*.35),wd=30*bs,x0=a-(L.length*wd)/2+wd/2;const u=knownUrg(i);
  L.forEach(([g,d],k)=>{const c=d>0?"#b92f1d":"#2f8a3c",bx=x0+k*wd,by=b-24*bs-14;cx.save();cx.translate(bx,by);cx.scale(bs,bs);cx.fillStyle=c;cx.beginPath();cx.arc(0,0,14,0,7);cx.fill();cx.beginPath();cx.moveTo(-5,11);cx.lineTo(0,19);cx.lineTo(5,11);cx.fill();
   cx.fillStyle="#fff";cx.beginPath();cx.arc(0,0,11.5,0,7);cx.fill();stamp(gIcon[g],-9,-9,.75);cx.strokeStyle=c;cx.lineWidth=2.4;cx.beginPath();cx.moveTo(11,-5+4*d);cx.lineTo(11,-5-4*d);cx.moveTo(8,-5-1*d);cx.lineTo(11,-5-4*d);cx.lineTo(14,-5-1*d);cx.stroke();if(u&&u.g===g&&d>0){cx.fillStyle="#d81e1e";cx.strokeStyle="#fff";cx.lineWidth=1.5;cx.beginPath();cx.arc(-12,-12,7,0,7);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.font="900 11px system-ui,sans-serif";cx.textAlign="center";cx.textBaseline="middle";cx.fillText("!",-12,-11.5)}cx.restore()})}
 for(const[i,a,b]of dots){
  if(mayor(i)){cx.strokeStyle="#f0b429";cx.lineWidth=3.5;cx.beginPath();cx.arc(a,b,11.5,0,7);cx.stroke()}
  cx.fillStyle=i===HOME?"#2a62c9":"#c0392b";cx.strokeStyle="#fff";cx.lineWidth=2;cx.beginPath();cx.arc(a,b,7.5,0,7);cx.fill();cx.stroke();
  if(S.kon[i]&&i!==HOME){cx.fillStyle="#2a62c9";cx.beginPath();cx.arc(a,b,3.6,0,7);cx.fill()}
  // Aushang zum Abholen: kleine Schriftrolle links oben am Punkt
  if(S.car?.post&&Object.values(S.car.post).some(q=>q.t===i)){cx.font='15px system-ui,sans-serif';cx.textAlign="center";cx.textBaseline="middle";cx.fillText("📜",a-15,b-13)}
  if(i===sel){cx.strokeStyle="#ffe08a";cx.lineWidth=2.5;cx.beginPath();cx.arc(a,b,15,0,7);cx.stroke()}
  // Deine Schiffe im Hafen neben dem Punkt, ab sechs nur die Zahl
  const hb=S.ships.filter(v=>v.at===i&&!v.away&&!mitImHafen(v)),n=hb.length,pw=n<6?n*27:50,sp=n?portSpot(a,b,pw):null;if(n&&n<6)hb.forEach((v,k)=>{const bx=sp[0]+13.5+k*27,by=sp[1],j=S.ships.indexOf(v);cx.fillStyle="#f3e4bf";cx.strokeStyle=cur>=0&&convLead(ship())===v||multi.has(convLead(v).id)?"#f0b429":"#4a2c12";cx.lineWidth=cur>=0&&convLead(ship())===v||multi.has(convLead(v).id)?3:1.8;cx.beginPath();cx.arc(bx,by,12.5,0,7);cx.fill();cx.stroke();if(foreign(v.k)){cx.save();cx.translate(bx,by+8);drawHullView(cx,MAPSHIP[v.k],.27,24,shipTier(grade(v)));cx.restore()}else if(!picDraw(cx,"karte/schiffe/"+(v.jolly?"pirat":MAPSHIP[v.k]),bx,by+9,24,.5,1,v.jolly?null:shipCol(v)))stamp(boats[0],bx-8,by-8,.22);if(capOf(v))hat(bx-9,by-10,4.5);if(flock(v).length){cx.fillStyle="#10272d";cx.strokeStyle="#f0b429";cx.lineWidth=1;cx.beginPath();cx.arc(bx+9,by-9,6,0,7);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.font='700 9px "Alegreya Sans",system-ui,sans-serif';cx.textAlign="center";cx.textBaseline="middle";cx.fillText(1+flock(v).length,bx+9,by-8.5)}portHits.push([bx,by,j])});
  // Schiffe der anderen Familien im Hafen: links vom Punkt, Ring in ihrer Farbe; Heimat eines Partners mit Ring
  if(S.fams){const fb=famShips().filter(v=>v.at===i&&!v.away);(fb.length<5?fb:fb.slice(0,1)).forEach((v,k)=>{const bx=a-21-k*21,by=b-4;cx.fillStyle="#10272dd0";cx.strokeStyle=plCol(v.pl)+"c0";cx.lineWidth=2;cx.beginPath();cx.arc(bx,by,10,0,7);cx.fill();cx.stroke();
    if(foreign(v.k)){cx.save();cx.translate(bx,by+6);drawHullView(cx,MAPSHIP[v.k],.27,19,shipTier(grade(v)));cx.restore()}else if(!picDraw(cx,"karte/schiffe/"+MAPSHIP[v.k],bx,by+7,19,.5,1,shipCol(v)))stamp(boats[0],bx-6,by-6,.17);famHits.push([bx,by,v])});
   if(fb.length>=5){cx.fillStyle="#fff";cx.font='700 11px "Alegreya Sans",system-ui,sans-serif';cx.textAlign="center";cx.fillText(fb.length,a-21,b+14)}
   S.fams.forEach((f,fi)=>{if(f&&fi!==S.fi&&f.home===i&&pactOf(fi).st==="partner"){cx.strokeStyle=plCol(fi)+"b0";cx.lineWidth=2;cx.setLineDash([4,3]);cx.beginPath();cx.arc(a,b,19,0,7);cx.stroke();cx.setLineDash([])}})}
  if(n>=6){const bx=sp[0],by=sp[1];cx.fillStyle="#f3e4bf";cx.strokeStyle="#4a2c12";cx.lineWidth=1.8;cx.beginPath();cx.roundRect(bx,by-12.5,50,25,12.5);cx.fill();cx.stroke();if(!picDraw(cx,"karte/schiffe/"+MAPSHIP[0],bx+15,by+9,24,.5,1,shipCol(hb[0])))stamp(boats[0],bx+7,by-8,.22);cx.fillStyle="#2a1707";cx.font='700 15px "Alegreya Sans",system-ui,sans-serif';cx.textAlign="center";cx.textBaseline="middle";cx.fillText(n,bx+36,by+1);portHits.push([bx+25,by,S.ships.indexOf(hb.find(v=>S.ships.indexOf(v)===cur)||hb[0]),i])}}
 cx.font='700 13px "Alegreya Sans",system-ui,sans-serif';cx.textAlign="center";
 for(const i of order){const[n0,x,y]=T[i],n=(i===HOME?"🏠 ":"")+n0+(ICY.includes(i)?" ❄":""),w=cx.measureText(n).width+12,a=(x-V.x)*V.z-w/2,b=(y-V.y)*V.z+11;if(a+w<0||b<-25||a>V.w||b>V.h||used.some(u=>a<u[0]+u[2]+3&&u[0]<a+w+3&&Math.abs(u[1]-b)<22))continue;used.push([a,b,w]);labHits.push([a,b,w,i]);
  cx.fillStyle=i===sel?"#b92f1dee":"#10272dcc";cx.beginPath();cx.roundRect(a,b,w,19,5);cx.fill();cx.fillStyle="#fff";cx.fillText(n,a+w/2,b+10)}
 // Ring füllt sich beim langen Drücken
 if(hold){const u=Math.min(1,(now-hold.t-90)/(HOLD-90));if(u>0){cx.lineWidth=6;cx.strokeStyle="#0c414c88";cx.beginPath();cx.arc(hold.x,hold.y,36,0,7);cx.stroke();cx.strokeStyle="#f0b429";cx.beginPath();cx.arc(hold.x,hold.y,36,-1.57,-1.57+u*6.283);cx.stroke()}}}

function paintTradeLayers(ctx){
 const layers=S.layers;if(!layers)return;
 ctx.save();ctx.lineWidth=2/V.z;
 if(layers.routes){
  ctx.strokeStyle="#ffc44b";ctx.setLineDash([6/V.z,4/V.z]);
  for(const s of S.ships)if(s.route){
   const stops=s.route.stops;
   stops.forEach(({t},i)=>{
    const dest=stops[(i+1)%stops.length].t;if(t===dest)return;
    const points=way(t,dest).p;ctx.beginPath();
    points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()
   })
  }
  ctx.setLineDash([])
 }
 T.forEach(([,x,y,make],t)=>{
  const k=S.kon[t],tags=[];
  if(layers.stores&&k)tags.push(["K","#0c414c"]);
  if(layers.plants&&k&&sum(k.biz))tags.push(["B","#915511"]);
  if(layers.goods>=0&&make.includes(layers.goods))tags.push([G[layers.goods][0],"#186346"]);
  if(layers.jobs&&S.jobs.some(j=>j.t===t||j.to===t))tags.push(["!","#9d3321"]);
  tags.forEach(([label,col],i)=>{
   ctx.save();ctx.translate(x,y);ctx.scale(1/V.z,1/V.z);ctx.translate(0,-62-i*20);
   ctx.font="bold 12px sans-serif";ctx.textAlign="center";const w=ctx.measureText(label).width+14;
   ctx.fillStyle=col;ctx.fillRect(-w/2,-13,w,18);ctx.fillStyle="white";ctx.fillText(label,0,0);ctx.restore()
  })
 });
 ctx.restore()
}

const marketSignals=new WeakMap();
// Kurze Marktspitzen ausblenden. Die Schwellenwerte nutzen weiterhin das Rohsignal.
function stableMarketBubbles(stock,raw,next,now){
 let state=marketSignals.get(stock);
 if(!state){
  marketSignals.set(stock,{raw,shown:next});
  return next
 }
 state.raw=raw;
 const has=([g,d])=>next.some(([a,b])=>a===g&&b===d);
 const keep=state.shown.filter(has);
 if(keep.length===state.shown.length&&keep.length===next.length){
  state.pending=null;
  return state.shown
 }
 // Nur die Zusammensetzung zählt, wechselnde Dringlichkeit vertauscht keine Plätze.
 const key=next.map(x=>x.join(":")).sort().join(",");
 if(state.pending!==key){
  state.pending=key;
  state.since=now;
  // Auch bei Pause und reduzierter Bewegung noch einmal zeichnen.
  setTimeout(()=>{dirty=true},810)
 }else if(now-state.since>=800){
  state.shown=keep.concat(next.filter(([g,d])=>!keep.some(([a,b])=>a===g&&b===d)));
  state.pending=null
 }
 return state.shown
}

// Kartenschmuck an festen Plätzen (gleicher Samen in jedem Spiel). Meer: Wasserzellen an Küsten oder auf offener See, Land: Ufer nahe einer Stadt.
let DECOR=null,ZOLLP=null;const DECOR_FAIR={};
function decorInit(){let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,out=[];
 const far=(x,y,d)=>T.every(([,a,b])=>Math.hypot(a-x,b-y)>d)&&out.every(o=>Math.hypot(o[1]-x,o[2]-y)>90);
 const shore=(x,y)=>isLand(x,y)&&[[40,0],[-40,0],[0,40],[0,-40]].some(([a,b])=>!isLand(x+a,y+b));
 const sea=(k,n,w,ok)=>{for(let i=0,f=0;f<n&&i<4000;i++){const x=rnd()*W,y=rnd()*H;if(isFree([x,y])&&ok(x,y)&&far(x,y,110)){out.push([k,x,y,w,1]);f++}}};
 const near=(k,t,w,d0=70,d1=150,sea=0)=>{const[,tx,ty]=T[t];for(let i=0;i<300;i++){const a=rnd()*7,d=d0+rnd()*(d1-d0),x=tx+Math.cos(a)*d,y=ty+Math.sin(a)*d;if((sea?isFree([x,y]):shore(x,y))&&out.every(o=>Math.hypot(o[1]-x,o[2]-y)>70)&&T.every(([,a2,b2],j)=>j===t||Math.hypot(a2-x,b2-y)>90)){out.push([k,x,y,w,sea]);return[x,y]}}return null};
 sea("vogelfels",5,46,(x,y)=>coast(x,y));sea("robben",5,46,(x,y)=>coast(x,y));
 sea("walflosse",3,40,(x,y)=>openSea[(y/C|0)*NX+(x/C|0)]===1&&y<1100);sea("wal",1,56,(x,y)=>coast(x,y)&&y<900);
 [9,17,18].forEach(t=>near("ruderboot",t,20,40,75,1));
 // Robben und Wale gibt es nur noch als seltene Sichtungen (tiere.js); die Plätze der übrigen bleiben gleich
 return out.filter(o=>!["robben","walflosse","wal"].includes(o[0]))}
