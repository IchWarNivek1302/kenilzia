/* Küste im Seegefecht. Stadt: genau die Stadt aus der Stadtansicht (stadtKueste), das Ufer läuft schräg wie dort. Versteck: Piratenbucht oder Festung (kueste), Ufer waagrecht.
   Nur zum Ansehen, gerechnet wird in battle.js. Türme und Schanzen sind Einheiten mit u.still. */
// KOBEN: so viele Punkte darf die Karte unter die Tafeln oben rutschen, damit sie die Stadt nicht verdecken
const KOBEN=112,KUESTE=430,KBAY=250,KTIEF=62;
const kX=(k,mitte=AW/2)=>mitte+(k-4)*KBAY;
// Zickzack der Mauer: vorn an den Ecken, dazwischen bis KTIEF zurück
const kZick=(x,m)=>{const q=((x-m)/KBAY%1+1)%1;return KTIEF*2*Math.min(q,1-q)};
const kZufall=n=>{let s=(n*7919+17)%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647};
/* Die angegriffene Stadt: dieselbe Zeichnung wie in der Stadtansicht (cityScene) mit allen Bauten, Türmen und der Mauer, nur auf die Leinwand gemalt.
   SMASS: Größe, SY: Höhe des Ufers in der Mitte, Steigung ½ wie die Straßen. sWelt rechnet Felder der Stadt in Punkte des Gefechts um */
const SMASS=1.1,SY=1300;
const sWelt=(P,i,j)=>[AW/2+(isoX(P,i,j)-isoX(P,P.mi,P.WT-.5))*SMASS,SY+(isoY(P,i,j)-isoY(P,P.mi,P.WT-.5))*SMASS];
// Ausgebaute Türme der Stadt mit Platz k, Stufe st, Ort und Abstand zum Ufer (tief)
const stadtTuerme=t=>{const P=cityPlan(t);return P.tow.flatMap(([i,j],k)=>{const st=S.tow[t].at[k];if(!st)return[];const[x,y]=sWelt(P,i,j);return[{k,st,x,y,tief:(P.WT-.5-j)*TW/Math.sqrt(5)*SMASS}]})};
function stadtKueste(t){const P=cityPlan(t),alt=[hideLots,cityEdit,cityMv,bauWahl],o=[AW/2-isoX(P,P.mi,P.WT-.5)*SMASS,SY-isoY(P,P.mi,P.WT-.5)*SMASS];let z;
 [hideLots,cityEdit,cityMv,bauWahl]=[false,false,null,null];try{z=cityScene(t)}finally{[hideLots,cityEdit,cityMv,bauWahl]=alt}citySig="";
 const sn=snowy(),L=[],E=Math.SQRT1_2,NS="http://www.w3.org/2000/svg",lies=html=>{const g=document.createElementNS(NS,"svg");g.innerHTML=html;return g};
 const weg=".kzz,.gull,.swim,.lotfree,.geist,.pin,.idle,.person,defs,text",mat=e=>e.transform?.baseVal?.consolidate?.()?.matrix;
 // Zeichnung in eine Liste übersetzen: Bilder, Flächen und die Plätze der kämpfenden Türme
 const geh=(e,m)=>{if(e.matches?.(weg))return;if(e.dataset?.go==="info"&&TOWN.includes(e.getAttribute("aria-label"))&&S.tow[t].at[TOWN.indexOf(e.getAttribute("aria-label"))]){L.push({k:TOWN.indexOf(e.getAttribute("aria-label"))});return}
  const q=mat(e);if(q){const d=new DOMMatrix([q.a,q.b,q.c,q.d,q.e,q.f]);m=m?m.multiply(d):d}const a=n=>e.getAttribute(n),z=n=>+a(n)||0;
  if(e.tagName==="image"){const w=z("width"),h=z("height"),x=z("x"),y=z("y");L.push({p:a("href").slice(4,-5),x,y,w,h,m,l:(m?m.e+x*m.a+y*m.c:x)-w,o:(m?m.f+x*m.b+y*m.d:y),})}
  else if(e.tagName==="path"){const f=a("fill"),st=a("stroke");if(f==="transparent"||a("opacity")===".0")return;L.push({d:new Path2D(a("d")),f:f==="none"?null:f||"#000",s:st&&st!=="none"?st:null,b:z("stroke-width")||1,a:a("opacity")==null?1:z("opacity"),g:(a("stroke-dasharray")||"").split(" ").filter(Boolean).map(Number),c:a("stroke-linecap"),m})}
  for(const k of e.children)geh(k,m)};
 geh(lies(z.base.replace(/<defs>[^]*?<\/defs>/,"")),null);const boden=L.splice(0).filter(q=>!/#p[gw]\)/.test(q.f||""));geh(lies(z.L.join("")),null);
 // Wald über das gezeichnete Umland hinaus, damit auch weit herausgezoomt nichts leer bleibt
 const r=kZufall(t+3),fern=[],H=T[t][2]<950?["fichte","kiefer","tanne_k","birke"]:["eiche","buche","linde","fichte"],i0=-34,i1=P.n+34;for(let i=i0;i<i1;i++)for(let j=-60;j<P.Q-1;j++){const x=isoX(P,i,j),y=isoY(P,i,j),q=r(),q2=r();if(x>P.bx[0]-90&&x<P.bx[1]+90&&y>P.by[0]-60&&y<P.by[1]+200||q>.42||i===P.mi||j===P.mj)continue;const X=o[0]+x*SMASS,Y=o[1]+y*SMASS;if(X<-300||X>AW+300||Y<-300||Y>AH)continue;fern.push({p:"stadt/baum/"+(sn?"w_":"")+H[Math.floor(q2*4)],x:x-TW*.5,y:y+TH/2-TW*1.7,w:TW,h:TW*1.7,l:x-TW*1.5,o:y+TH/2-TW*1.7})}
 fern.sort((a,b)=>a.y-b.y);const weg0=new Image();weg0.src="data:image/svg+xml,"+encodeURIComponent(schotter(sn).replace(/<pattern[^>]*>/,`<svg xmlns="${NS}" width="96" height="96">`).replace("</pattern>","</svg>"));
 return{stadt:true,t,sn,o,boden,L:[...fern,...L],weg:weg0,muster:{pg:[GROUND.gras[sn?1:season()===2?2:0],1],pp:[GROUND.pflaster[sn?1:0],.5],pk:[GROUND.kai[0],.5]},kq:[isoX(P,P.mi-P.h-2,P.WT-.5),0]}}
function sMuster(c,K,f){const id=f&&/^url\(#(\w+)\)/.exec(f)?.[1];if(!id)return f;const key="s_"+id+K.sn+K.t;if(wpat[key])return wpat[key];const[p,k]=K.muster[id]||[],i=id==="ps"?K.weg:p&&pic(p);if(!i?.complete||!i.naturalWidth)return id==="ps"?"#b29a70":id==="pg"?K.sn?"#e8edf0":"#7c9a45":id==="pp"?"#8d8574":"#8a6238";
 const q=c.createPattern(i,"repeat"),e=id==="ps"?.75:k*256/i.naturalWidth;q.setTransform(new DOMMatrix([e,e/2,-e,e/2,0,0]));return wpat[key]=q}
function paintStadt(c,box,now){const K=war.kueste,[ox,oy]=K.o,x0=box[0]-60,x1=box[2]+60,oben=box[1]-60,land=d=>{c.beginPath();c.moveTo(x0,Math.min(oben,ufer(x0)));c.lineTo(x0,ufer(x0)+d);c.lineTo(x1,ufer(x1)+d);c.lineTo(x1,Math.min(oben,ufer(x0)));c.closePath()};
 if(ufer(x1)<box[1]-120)return;
 const w=calm.matches?0:Math.sin(war.t*.9)*3;for(const[d,f]of[[32+w,"#cfeee622"],[20+w,"#e6f7f044"],[11+w*.6,"#f4fbf6aa"]]){land(d);c.fillStyle=f;c.fill()}
 land(4);c.fillStyle=K.sn?"#c9cfd0":"#b89a63";c.fill();land(-5);c.fillStyle=K.sn?"#e9eef0":"#e2c98c";c.fill();
 land(-26);c.save();c.clip();c.translate(ox,oy);c.scale(SMASS,SMASS);c.fillStyle=sMuster(c,K,"url(#pg)");c.fillRect((x0-ox)/SMASS,(oben-oy)/SMASS,(x1-x0)/SMASS,(box[3]+120-oben)/SMASS);c.restore();
 c.save();c.translate(ox,oy);c.scale(SMASS,SMASS);const bx0=(box[0]-ox)/SMASS,bx1=(box[2]-ox)/SMASS,by0=(box[1]-oy)/SMASS,by1=(box[3]-oy)/SMASS;
 const mal=o=>{if(o.k!=null){const u=war.units.find(u=>u.turm===o.k);if(u){c.save();c.scale(1/SMASS,1/SMASS);c.translate(-ox,-oy);kTurm(c,u,K,now);c.restore()}return}
  if(o.p){if(o.l>bx1||o.l+o.w*3<bx0||o.o>by1||o.o+o.h*1.3<by0)return;const i=pic(o.p);if(!i.complete||!i.naturalWidth)return;const s=Math.min(o.w/i.naturalWidth,o.h/i.naturalHeight),w=i.naturalWidth*s,h=i.naturalHeight*s;if(o.m){c.save();c.transform(o.m.a,o.m.b,o.m.c,o.m.d,o.m.e,o.m.f)}c.drawImage(i,o.x+(o.w-w)/2,o.y+o.h-h,w,h);if(o.m)c.restore();return}
  c.save();if(o.m)c.transform(o.m.a,o.m.b,o.m.c,o.m.d,o.m.e,o.m.f);c.globalAlpha=o.a;if(o.f){c.fillStyle=sMuster(c,K,o.f);c.fill(o.d)}if(o.s){c.lineWidth=o.b;if(o.c)c.lineCap=o.c;c.setLineDash(o.g);c.strokeStyle=sMuster(c,K,o.s);c.stroke(o.d)}c.restore()};
 for(const o of K.boden)mal(o);for(const o of K.L)mal(o);c.restore()}
function kueste(foe){const r=kZufall(Math.round(foe.x*3+foe.y)),sn=foe.y<950?[10,11,0,1,2,3].includes(month()):season()===3,L=[],land=KUESTE,wahl=a=>a[Math.floor(r()*a.length)];
 // Bild mit Winterfassung wie in der Stadt; y ist die Standlinie, w die Breite
 const bild=p=>{if(/^stein/.test(p))return"stadt/"+(sn&&!p.includes("p_")?p.replace("/","/w_"):p);if(!sn)return"stadt/"+p;if(p.startsWith("baum/"))return"stadt/"+p.replace("/","/w_");if(p==="land/fels")return"stadt/land/fels_w";return"stadt/"+(W3.has(p)?"w/"+p:WINTER[p]||p)};
 const add=(p,x,y,w,o)=>L.push({p:bild(p),x,y,w,...o});
 const K={land,sn,L,xl:0,xr:0,stege:[]};
 const mauer=(k0,k1,b)=>{for(let k=k0;k<=k1;k++){const x=kX(k,K.m);for(const[s,d]of[[1,0],[1,1],[-1,0],[-1,1]]){if(k===k0&&s<0||k===k1&&s>0)continue;const cx=x+s*(KBAY/8+d*KBAY/4);L.push({p:bild("stein/"+b),x:cx,y:land-16-(KTIEF/4+d*KTIEF/2),mauer:1,flip:s<0})}}};
 const wald=(x0,x1,n)=>{for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=20+r()*(land-70);add("baum/"+wahl(["eiche","buche","birke","linde","fichte","kiefer","busch"]),x,y,46+r()*26)}};
  {const burg=!!foe.gv||!!foe.ma;K.m=2220+KBAY*4;const a=2220,b=2220+3*KBAY;K.xl=a-150;K.xr=b+150;if(burg)mauer(0,3,"p_o0");
  // Felsen als Rückwand und an beiden Seiten, davor Hütten, Netze und Beute
  for(let z=0;z<3;z++)for(let x=a-430+z*50;x<b+430;x+=112){add("land/fels",x+r()*40,56+z*46+r()*16,140+r()*130,{flip:r()<.5});if(r()<.35)add("baum/"+wahl(["kiefer","fichte","tanne_k"]),x+r()*90,64+z*46+r()*20,50+r()*20)}
  for(const s of[-1,1])for(let i=0;i<7;i++)add("land/fels",(s<0?a-210:b+210)+s*r()*170,190+i*36,110+r()*90,{flip:r()<.5});
  if(burg){const x=(a+b)/2;for(const[d,y,k]of[[-105,150,.5],[105,150,.5],[0,170,.62]])L.push({p:"stadt/stein/"+(d?"p_t2":"p_torn"),x:x+d,y:land-y,w:0,k,turm:d?[99,488]:[149,430]})}else add("werk/mine",(a+b)/2,land-190,150);
  const H=["haus/kate","haus/fischer","werk/boettcher","werk/hering","werk/kuerschner","werk/pech","werk/salz"];
  for(let i=0;i<8;i++){const x=a-90+i*(b-a+180)/7,y=land-(burg?165:105)-(i%2)*62;if(Math.abs(x-(a+b)/2)<(burg?170:90)&&(burg||i%2))continue;add(H[(i+Math.floor(r()*2))%H.length],x,y,92)}
  for(let k=0;k<3;k++){const x=a+KBAY*(k+.5);K.stege.push(x);for(const[p,d,w]of[[["gasse/netze",-34,40],["bau/faesser",30,34]],[["gasse/anker",-24,30],["gasse/saecke",26,30]],[["bau/faesser",-28,34],["bau/karren",30,34]]][k])add(p,x+d,land-14-r()*8,w);(K.boot??=[]).push([x+32,land+28])}
  wald(-250,a-470,85);wald(b+470,AW+250,85)}
 for(let i=0;i<190;i++)add("baum/"+wahl(["kiefer","fichte","tanne_k"]),-250+r()*(AW+500),-520+r()*535,48+r()*26);
 L.sort((p,q)=>p.y-q.y);return K}
// Uferlinie: am Kai gerade, sonst weich gewellt
const kUfer=(K,x)=>x>K.xl&&x<K.xr?K.land:K.land-12+Math.sin(x*.011)*13+Math.sin(x*.031+2)*6;
function kMuster(c,p,farbe,k){return picOk(p)?(wpat[k]||=c.createPattern(pic(p),"repeat")):farbe}
function paintKueste(c,box,now){const K=war.kueste;if(K?.stadt)return paintStadt(c,box,now);if(!K||box[1]>K.land+60)return;const x0=box[0]-60,x1=box[2]+60,oben=Math.min(0,box[1])-20,zug=(d,a=x0,b=x1)=>{c.beginPath();c.moveTo(a,oben);for(let x=a;x<b;x+=16)c.lineTo(x,kUfer(K,x)+d);c.lineTo(b,kUfer(K,b)+d);c.lineTo(b,oben);c.closePath()};
 // Brandung, nasser Sand, Sand, Wiese
 const w=calm.matches?0:Math.sin(war.t*.9)*3;for(const[d,f]of[[30+w,"#cfeee622"],[18+w,"#e6f7f044"],[9+w*.6,"#f4fbf6aa"]]){zug(d);c.fillStyle=f;c.fill()}
 zug(4);c.fillStyle=K.sn?"#c9cfd0":"#b89a63";c.fill();zug(-4);c.fillStyle=K.sn?"#e9eef0":"#e2c98c";c.fill();
 zug(-26);c.fillStyle=K.sn?kMuster(c,"stadt/boden/schnee","#e8edf0","kschnee"):kMuster(c,"karte/boden/wiese","#7c9a45","wiese");c.fill();
 if(K.xr>x0&&K.xl<x1){// Festgetretener Sand der Bucht
   const mx=(K.xl+K.xr)/2,bw=(K.xr-K.xl)/2;for(const[q,f]of K.sn?[[1.12,"#dfe5e844"],[1.05,"#dfe5e877"],[.97,"#dfe5e8aa"]]:[[1.14,"#cdb27a33"],[1.07,"#cdb27a55"],[1,"#cdb27a88"],[.92,"#cdb27acc"]]){c.fillStyle=f;c.beginPath();c.ellipse(mx,K.land-8,bw*q+20,250*q,0,Math.PI,0);c.closePath();c.fill()}}
 for(const x of K.stege)if(x>x0&&x<x1){c.fillStyle="#0b2a3355";c.fillRect(x-9,K.land+6,30,44);c.save();c.beginPath();c.rect(x-13,K.land-10,26,54);c.clip();c.translate(x-13,K.land-10);c.scale(.22,.22);c.fillStyle=kMuster(c,"stadt/boden/planken","#8a6238","kplank");c.fillRect(0,0,130,260);c.restore();c.fillStyle="#3a2817";for(const[a,b]of[[-14,6],[10,6],[-14,26],[10,26],[-14,42],[10,42]])c.fillRect(x+a,K.land+b-8,4,14)}
 for(const[x,y]of K.boot||[])if(x>x0&&x<x1)picDraw(c,"stadt/gasse/ruderboot",x,y+(calm.matches?0:Math.sin(war.t*1.6+x)*1.5)+12,38);
 // Bilder und Türme nach Tiefe gemischt
 const T0=war.units.filter(u=>u.still).sort((a,b)=>a.y-b.y);let i=0;
 for(const o of K.L){while(i<T0.length&&T0[i].y<=o.y)kTurm(c,T0[i++],K,now);if(o.x+o.w<x0||o.x-o.w>x1||o.y<box[1]||o.y-o.w*1.6-140>box[3])continue;if(o.mauer)kMauer(c,o);else if(o.turm){const i=pic(o.p);if(i.complete&&i.naturalWidth)c.drawImage(i,o.x-o.turm[0]*o.k,o.y-o.turm[1]*o.k,i.naturalWidth*o.k,i.naturalHeight*o.k)}else{if(!K.sn&&!/fels|land\/|baum/.test(o.p)){c.fillStyle="#1a140c2e";c.beginPath();c.ellipse(o.x+o.w*.12,o.y-o.w*.2,o.w*.52,o.w*.2,0,0,7);c.fill()}if(o.flip){c.save();c.translate(o.x,o.y);c.scale(-1,1);picDraw(c,o.p,0,0,o.w);c.restore()}else picDraw(c,o.p,o.x,o.y,o.w)}}
 while(i<T0.length)kTurm(c,T0[i++],K,now)}
// Mauerstück (Bild 250 × 280, Feldmitte 125, 195, ein Feld ist darin 160 breit): schließt lückenlos an
function kMauer(c,o){const i=pic(o.p);if(!i.complete||!i.naturalWidth)return;const k=KBAY/4/160;c.save();c.translate(o.x,o.y);if(o.flip)c.scale(-1,1);c.drawImage(i,-125*k,-195*k,250*k,280*k);c.restore()}
// Turm oder Schanze: Turm auf Steinsockel, Rohr zeigt aufs Ziel, je Schaden Rauch und Feuer, am Ende eine Ruine
function kTurm(c,u,K,now){const st=u.st||0,p=K.stadt?"stadt/stein/"+(K.sn?"w_":"")+"t"+st:war.foe.gv||war.foe.ma?"stadt/stein/p_t2":"stadt/stein/p_t0",k=K.stadt?.4*SMASS:.47,hoch={t0:236,t1:277,t2:300,t3:330}[p.slice(-2)]*k,x=u.x,y=u.y+(K.stadt?17:8),tot=u.dead||u.gone;
 if(!K.stadt){c.fillStyle="#0f0b0640";c.beginPath();c.ellipse(x+8,y-4,46,20,0,0,7);c.fill();c.fillStyle="#5f5a50";c.beginPath();c.ellipse(x,y-2,40,19,0,0,7);c.fill();c.fillStyle="#8d8677";c.beginPath();c.ellipse(x,y-8,40,19,0,0,7);c.fill()}
 if(tot){picDraw(c,"stadt/bau/bau1",x,y+8,74);kRauch(c,x,y-18,1,now);return}
 const a=u.aim??Math.PI/2,rohr=()=>{const bx=x+Math.cos(a)*13,by=y-hoch*.74+Math.sin(a)*8;c.save();c.translate(bx,by);c.rotate(Math.atan2(Math.sin(a)*.8,Math.cos(a)));c.fillStyle="#17181a";c.fillRect(-12,-7,38,14);c.fillStyle="#5b6167";c.fillRect(-12,-4,36,4);c.fillStyle="#2a2d30";c.fillRect(-14,-8.500,8,17);c.fillStyle="#08080a";c.fillRect(22,-8.500,6,17);c.restore()};
 if(Math.sin(a)<-.1)rohr();const i=pic(p);if(i.complete&&i.naturalWidth)c.drawImage(i,x-99*k,y-6-488*k,320*k,540*k);if(Math.sin(a)>=-.1)rohr();
 if(!K.stadt)pirFlagge(c,x-4,y-hoch-4,30,calm.matches?0:war.t+x);
 if(u.hp<70)kRauch(c,x,y-hoch*.7,1-u.hp/100,now);if(u.burn>0||u.hp<35)picDraw(c,"schiffe/kampf/feuer",x+6,y-hoch*.45,34);
 const h=clamp(u.hp,0,100)/100,by=y-hoch-(K.stadt?16:44);if(h<1||war.sel?.tgt===u){c.fillStyle="#0009";c.fillRect(x-23,by-1,46,7);c.fillStyle=h>.6?"#4cc26a":h>.3?"#f0b429":"#e0442f";c.fillRect(x-22,by,44*h,5)}}
function kRauch(c,x,y,n,now){const t=calm.matches?1:war.t;for(let i=0;i<5;i++){const q=(t*.35+i*.2)%1;c.fillStyle=`rgba(58,54,50,${(.42*(1-q)*Math.min(1,.4+n)).toFixed(3)})`;c.beginPath();c.arc(x+Math.sin(i*2.4+t*.6)*5+q*26*Math.cos(S.wind),y-q*62,6+q*17,0,7);c.fill()}}
