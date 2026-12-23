/* Küste im Seegefecht: Hafenfront einer Stadt oder Piratenbucht, schräg von oben wie die Stadtansicht, aus denselben Bildern.
   war.kueste = {land Uferlinie, L Bilder nach Tiefe sortiert, xl, xr Kai von/bis, ...}. Nur zum Ansehen, gerechnet wird in battle.js.
   Türme und Schanzen (u.still) stehen auf den Ecken der Mauer, ein Feld ist KBAY breit. */
// KOBEN: so viele Punkte darf die Karte unter die Tafeln oben rutschen, damit sie die Stadt nicht verdecken
const KOBEN=112,KUESTE=430,KBAY=250,KTIEF=62;
// Wo Türme stehen: Plätze 0 bis 8, die Mitte ist 4
const KTURM=[[],[4],[2,6],[2,4,6],[2,3,5,6],[2,3,4,5,6]];
const kX=(k,mitte=AW/2)=>mitte+(k-4)*KBAY;
// Zickzack der Mauer: vorn an den Ecken, dazwischen bis KTIEF zurück
const kZick=(x,m)=>{const q=((x-m)/KBAY%1+1)%1;return KTIEF*2*Math.min(q,1-q)};
const kZufall=n=>{let s=(n*7919+17)%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647};
function kueste(kind,foe){const stadt=kind==="stadt",r=kZufall(stadt?foe+3:Math.round(foe.x*3+foe.y)),kalt=stadt?T[foe][2]:foe.y,sn=kalt<950?[10,11,0,1,2,3].includes(month()):season()===3,L=[],land=KUESTE,m=AW/2,wahl=a=>a[Math.floor(r()*a.length)];
 // Bild mit Winterfassung wie in der Stadt; y ist die Standlinie, w die Breite
 const bild=p=>{if(/^stein/.test(p))return"stadt/"+(sn&&!p.includes("p_")?p.replace("/","/w_"):p);if(!sn)return"stadt/"+p;if(p.startsWith("baum/"))return"stadt/"+p.replace("/","/w_");if(p==="land/fels")return"stadt/land/fels_w";return"stadt/"+(W3.has(p)?"w/"+p:WINTER[p]||p)};
 const add=(p,x,y,w,o)=>L.push({p:bild(p),x,y,w,...o});
 const K={stadt,land,sn,L,m,xl:0,xr:0,mauer:false,stege:[]};
 const mauer=(k0,k1,b)=>{K.mauer=true;for(let k=k0;k<=k1;k++){const x=kX(k,K.m);for(const[s,d]of[[1,0],[1,1],[-1,0],[-1,1]]){if(k===k0&&s<0||k===k1&&s>0)continue;const cx=x+s*(KBAY/8+d*KBAY/4);L.push({p:bild("stein/"+b),x:cx,y:land-16-(KTIEF/4+d*KTIEF/2),mauer:1,flip:s<0})}}};
 const wald=(x0,x1,n)=>{for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=20+r()*(land-70);add("baum/"+wahl(["eiche","buche","birke","linde","fichte","kiefer","busch"]),x,y,46+r()*26)}};
 if(stadt){const pop=S.pop[foe],n=pop>9000?4:pop>4500?3:2,k0=4-n,k1=4+n,wall=has(foe,4),reihen=pop>9000?5:pop>4500?4:3;K.xl=kX(k0)-70;K.xr=kX(k1)+70;K.top=land-70-reihen*58-26;
  if(wall)mauer(k0,k1,"o0");
  const vorn=x=>land-(wall?62+kZick(x,m):58),HB={"haus/haus_fach":60,"haus/haus_back":68,"haus/eck":96,"haus/patrizier":92,"haus/kate":76,"haus/werkstatt":90,"werk/boettcher":86},H=["haus/haus_back","haus/haus_fach","haus/haus_creme","haus/haus_ocker","haus/haus_rot","haus/haus_blau","haus/patrizier","haus/eck"],A=["haus/kate","haus/werkstatt","haus/haus_fach","haus/haus_creme","werk/boettcher"];
  const gross=[["geb/kirche",m-150,1,150],["geb/rathaus",m+130,1,128],["geb/markt",m-20,2,120],["geb/lager",K.xl+190,0,104],["geb/zunft",K.xr-250,1,104],["geb/lager",K.xr-150,0,104]].map(([p,x,z,w])=>({p,x,y:vorn(x)-z*58,w}));
  for(const g of gross)add(g.p,g.x,g.y,g.w);
  for(let z=0;z<reihen;z++)for(let x=K.xl+40+(z%2)*42;x<K.xr-20;x+=84){const X=x+(r()-.5)*14,y=vorn(X)-z*58-r()*8;if(y<34||gross.some(g=>Math.abs(g.x-X)<(g.w+66)/2&&Math.abs(g.y-y)<44))continue;if(r()<.07){add("baum/linde",X,y-8,54);continue}const h=wahl(z>=reihen-1||pop<4500&&r()<.5?A:H);add(h,X,y,(HB[h]||84)+r()*8,{flip:r()<.5})}
  // Kai: Kran, Fässer, Netze, Stege mit Booten in den Buchten der Mauer
  for(let k=k0;k<k1;k++){const x=kX(k)+KBAY/2;K.stege.push(x);const a=[["geb/kran",-34,78],["gasse/saecke",22,30],["bau/faesser",48,30]],b=[["bau/karren",-34,32],["bau/faesser",28,30],["gasse/st_fisch",0,44]],c=[["gasse/netze",-26,36],["gasse/saecke",24,28]];for(const[p,d,w]of(k-k0)%3===0?a:(k-k0)%3===1?b:c)add(p,x+d,land-13-r()*8,w);if(r()<.75)K.boot=[...(K.boot||[]),[x+30,land+30]]}
  add("geb/leuchtturm",K.xr+150,land-14,92);add("geb/werft",K.xl-130,land-22,130);
  // Vor der Stadt: Höfe, Felder, Mühle, Wald
  for(const s of[-1,1]){const x0=s<0?K.xl:K.xr;[["haus/muehle",240,120,88],["land/weizen",330,210,130],["land/hof",470,150,116],["land/schafe_leer",560,260,130],["land/gemuese",250,300,110],["haus/fischer",380,land-40,86],["haus/kate",650,190,78]].forEach(([p,d,y,w])=>add(p,x0+s*d,y,w));if(s<0&&K.top>90)for(let x=K.xl+20;x<K.xr;x+=95){const q=r();if(q<.12)add(wahl(["land/weizen","land/gemuese","land/hanf"]),x,K.top-30,100);else if(q<.75)add("baum/"+wahl(["eiche","buche","linde","birke"]),x+r()*30,26+r()*(K.top-60),46+r()*24)}wald(s<0?-250:x0+700,s<0?x0-700:AW+250,70);wald(s<0?x0-700:x0+90,s<0?x0-90:x0+700,12)}
 }else{const burg=!!foe.gv||!!foe.ma;K.m=2220+KBAY*4;const a=2220,b=2220+3*KBAY;K.xl=a-150;K.xr=b+150;if(burg)mauer(0,3,"p_o0");
  // Felsen als Rückwand und an beiden Seiten, davor Hütten, Netze und Beute
  for(let z=0;z<3;z++)for(let x=a-430+z*50;x<b+430;x+=112){add("land/fels",x+r()*40,56+z*46+r()*16,140+r()*130,{flip:r()<.5});if(r()<.35)add("baum/"+wahl(["kiefer","fichte","tanne_k"]),x+r()*90,64+z*46+r()*20,50+r()*20)}
  for(const s of[-1,1])for(let i=0;i<7;i++)add("land/fels",(s<0?a-210:b+210)+s*r()*170,190+i*36,110+r()*90,{flip:r()<.5});
  if(burg){const x=(a+b)/2;for(const[d,y,k]of[[-105,150,.5],[105,150,.5],[0,170,.62]])L.push({p:"stadt/stein/"+(d?"p_t2":"p_torn"),x:x+d,y:land-y,w:0,k,turm:d?[99,488]:[149,430]})}else add("werk/mine",(a+b)/2,land-190,150);
  const H=["haus/kate","haus/fischer","werk/boettcher","werk/hering","werk/kuerschner","werk/pech","werk/salz"];
  for(let i=0;i<8;i++){const x=a-90+i*(b-a+180)/7,y=land-(burg?165:105)-(i%2)*62;if(Math.abs(x-(a+b)/2)<(burg?170:90)&&(burg||i%2))continue;add(H[(i+Math.floor(r()*2))%H.length],x,y,92)}
  for(let k=0;k<3;k++){const x=a+KBAY*(k+.5);K.stege.push(x);for(const[p,d,w]of[[["gasse/netze",-34,40],["bau/faesser",30,34]],[["gasse/anker",-24,30],["gasse/saecke",26,30]],[["bau/faesser",-28,34],["bau/karren",30,34]]][k])add(p,x+d,land-14-r()*8,w);(K.boot??=[]).push([x+32,land+28])}
  wald(-250,a-470,85);wald(b+470,AW+250,85)}
 for(let i=0;i<190;i++)add("baum/"+wahl(stadt?["eiche","buche","linde","fichte"]:["kiefer","fichte","tanne_k"]),-250+r()*(AW+500),-520+r()*535,48+r()*26);
 L.sort((p,q)=>p.y-q.y);return K}
// Uferlinie: am Kai gerade, sonst weich gewellt
const kUfer=(K,x)=>x>K.xl&&x<K.xr?K.land:K.land-12+Math.sin(x*.011)*13+Math.sin(x*.031+2)*6;
function kMuster(c,p,farbe,k){return picOk(p)?(wpat[k]||=c.createPattern(pic(p),"repeat")):farbe}
function paintKueste(c,box,now){const K=war.kueste;if(!K||box[1]>K.land+60)return;const x0=box[0]-60,x1=box[2]+60,oben=Math.min(0,box[1])-20,zug=(d,a=x0,b=x1)=>{c.beginPath();c.moveTo(a,oben);for(let x=a;x<b;x+=16)c.lineTo(x,kUfer(K,x)+d);c.lineTo(b,kUfer(K,b)+d);c.lineTo(b,oben);c.closePath()};
 // Brandung, nasser Sand, Sand, Wiese
 const w=calm.matches?0:Math.sin(war.t*.9)*3;for(const[d,f]of[[30+w,"#cfeee622"],[18+w,"#e6f7f044"],[9+w*.6,"#f4fbf6aa"]]){zug(d);c.fillStyle=f;c.fill()}
 zug(4);c.fillStyle=K.sn?"#c9cfd0":"#b89a63";c.fill();zug(-4);c.fillStyle=K.sn?"#e9eef0":"#e2c98c";c.fill();
 zug(-26);c.fillStyle=K.sn?kMuster(c,"stadt/boden/schnee","#e8edf0","kschnee"):kMuster(c,"karte/boden/wiese","#7c9a45","wiese");c.fill();
 if(K.xr>x0&&K.xl<x1){if(K.stadt){// Pflaster und Kaimauer mit Pfosten
   const P=kMuster(c,K.sn?"stadt/boden/pflaster_w":"stadt/boden/pflaster","#9a8f80",K.sn?"kpflw":"kpfl");const o=Math.max(-40,K.top),form=()=>{c.beginPath();c.moveTo(K.xl,K.land);c.lineTo(K.xl,K.land-80);c.quadraticCurveTo(K.xl,o+20,K.xl+190,o);c.lineTo(K.xr-190,o);c.quadraticCurveTo(K.xr,o+20,K.xr,K.land-80);c.lineTo(K.xr,K.land)};
   form();c.lineJoin="round";for(const[w,f]of K.sn?[[44,"#d3d9dc88"],[20,"#c3cbcfaa"]]:[[52,"#7a66403a"],[30,"#7a664066"],[12,"#75603caa"]]){c.lineWidth=w;c.strokeStyle=f;c.stroke()}
   c.save();form();c.clip();c.save();c.scale(.3,.3);c.fillStyle=P;c.fillRect(K.xl/.3,-60/.3,(K.xr-K.xl)/.3,(K.land+60)/.3);c.restore();c.fillStyle=K.sn?"#dfe6ea55":"#6b5a4270";c.fillRect(K.xl,-60,K.xr-K.xl,K.land+60);c.restore();
   const g=c.createLinearGradient(0,K.land-6,0,K.land+22);g.addColorStop(0,"#a79a86");g.addColorStop(.18,"#8b7e6c");g.addColorStop(1,"#3f3a33");c.fillStyle=g;c.fillRect(K.xl,K.land-4,K.xr-K.xl,26);c.fillStyle="#cfc3ac";c.fillRect(K.xl-3,K.land-8,K.xr-K.xl+6,6);
   c.strokeStyle="#2f2a2455";c.lineWidth=1;c.beginPath();for(let j=0;j<3;j++){const y=K.land+4+j*6;c.moveTo(K.xl,y);c.lineTo(K.xr,y);for(let x=K.xl+(j%2)*9;x<K.xr;x+=18)if(x>x0&&x<x1){c.moveTo(x,y-6);c.lineTo(x,y)}}c.stroke();
   c.fillStyle="#4b3522";for(let x=K.xl+20;x<K.xr;x+=62)if(x>x0&&x<x1)c.fillRect(x-2.500,K.land-13,5,38)}
  else{// Festgetretener Sand der Bucht
   const mx=(K.xl+K.xr)/2,bw=(K.xr-K.xl)/2;for(const[q,f]of K.sn?[[1.12,"#dfe5e844"],[1.05,"#dfe5e877"],[.97,"#dfe5e8aa"]]:[[1.14,"#cdb27a33"],[1.07,"#cdb27a55"],[1,"#cdb27a88"],[.92,"#cdb27acc"]]){c.fillStyle=f;c.beginPath();c.ellipse(mx,K.land-8,bw*q+20,250*q,0,Math.PI,0);c.closePath();c.fill()}}}
 for(const x of K.stege)if(x>x0&&x<x1){c.fillStyle="#0b2a3355";c.fillRect(x-9,K.land+6,30,44);c.save();c.beginPath();c.rect(x-13,K.land-10,26,54);c.clip();c.translate(x-13,K.land-10);c.scale(.22,.22);c.fillStyle=kMuster(c,"stadt/boden/planken","#8a6238","kplank");c.fillRect(0,0,130,260);c.restore();c.fillStyle="#3a2817";for(const[a,b]of[[-14,6],[10,6],[-14,26],[10,26],[-14,42],[10,42]])c.fillRect(x+a,K.land+b-8,4,14)}
 for(const[x,y]of K.boot||[])if(x>x0&&x<x1)picDraw(c,"stadt/gasse/ruderboot",x,y+(calm.matches?0:Math.sin(war.t*1.6+x)*1.5)+12,38);
 // Bilder und Türme nach Tiefe gemischt
 const T0=war.units.filter(u=>u.still).sort((a,b)=>a.y-b.y);let i=0;
 for(const o of K.L){while(i<T0.length&&T0[i].y<=o.y)kTurm(c,T0[i++],K,now);if(o.x+o.w<x0||o.x-o.w>x1||o.y<box[1]||o.y-o.w*1.6-140>box[3])continue;if(o.mauer)kMauer(c,o);else if(o.turm){const i=pic(o.p);if(i.complete&&i.naturalWidth)c.drawImage(i,o.x-o.turm[0]*o.k,o.y-o.turm[1]*o.k,i.naturalWidth*o.k,i.naturalHeight*o.k)}else{if(!K.sn&&!/fels|land\/|baum/.test(o.p)){c.fillStyle="#1a140c2e";c.beginPath();c.ellipse(o.x+o.w*.12,o.y-o.w*.2,o.w*.52,o.w*.2,0,0,7);c.fill()}if(o.flip){c.save();c.translate(o.x,o.y);c.scale(-1,1);picDraw(c,o.p,0,0,o.w);c.restore()}else picDraw(c,o.p,o.x,o.y,o.w)}}
 while(i<T0.length)kTurm(c,T0[i++],K,now)}
// Mauerstück (Bild 250 × 280, Feldmitte 125, 195, ein Feld ist darin 160 breit): schließt lückenlos an
function kMauer(c,o){const i=pic(o.p);if(!i.complete||!i.naturalWidth)return;const k=KBAY/4/160;c.save();c.translate(o.x,o.y);if(o.flip)c.scale(-1,1);c.drawImage(i,-125*k,-195*k,250*k,280*k);c.restore()}
// Turm oder Schanze: Turm auf Steinsockel, Rohr zeigt aufs Ziel, je Schaden Rauch und Feuer, am Ende eine Ruine
function kTurm(c,u,K,now){const st=K.stadt?Math.max(0,TOWER.findIndex(t=>t[0]===u.name)):0,p=K.stadt?"stadt/stein/"+(K.sn?"w_":"")+["t0","t0","t1","t2","t3","t3"][st]:war.foe.gv||war.foe.ma?"stadt/stein/p_t2":"stadt/stein/p_t0",k=.42+(K.stadt?st*.015:.05),hoch={t0:236,t1:277,t2:300,t3:330}[p.slice(-2)]*k,x=u.x,y=u.y+8,tot=u.dead||u.gone;
 c.fillStyle="#0f0b0640";c.beginPath();c.ellipse(x+8,y-4,46,20,0,0,7);c.fill();c.fillStyle=K.stadt?"#6d6254":"#5f5a50";c.beginPath();c.ellipse(x,y-2,40,19,0,0,7);c.fill();c.fillStyle=K.stadt?"#a2947f":"#8d8677";c.beginPath();c.ellipse(x,y-8,40,19,0,0,7);c.fill();
 if(tot){picDraw(c,"stadt/bau/bau1",x,y+8,74);kRauch(c,x,y-18,1,now);return}
 const a=u.aim??Math.PI/2,rohr=()=>{const bx=x+Math.cos(a)*13,by=y-hoch*.74+Math.sin(a)*8;c.save();c.translate(bx,by);c.rotate(Math.atan2(Math.sin(a)*.8,Math.cos(a)));c.fillStyle="#17181a";c.fillRect(-12,-7,38,14);c.fillStyle="#5b6167";c.fillRect(-12,-4,36,4);c.fillStyle="#2a2d30";c.fillRect(-14,-8.500,8,17);c.fillStyle="#08080a";c.fillRect(22,-8.500,6,17);c.restore()};
 if(Math.sin(a)<-.1)rohr();const i=pic(p);if(i.complete&&i.naturalWidth)c.drawImage(i,x-99*k,y-6-488*k,320*k,540*k);if(Math.sin(a)>=-.1)rohr();
 if(!K.stadt)pirFlagge(c,x-4,y-hoch-4,30,calm.matches?0:war.t+x);
 if(u.hp<70)kRauch(c,x,y-hoch*.7,1-u.hp/100,now);if(u.burn>0||u.hp<35)picDraw(c,"schiffe/kampf/feuer",x+6,y-hoch*.45,34);
 const h=clamp(u.hp,0,100)/100,by=y-hoch-(K.stadt?16:44);if(h<1||war.sel?.tgt===u){c.fillStyle="#0009";c.fillRect(x-23,by-1,46,7);c.fillStyle=h>.6?"#4cc26a":h>.3?"#f0b429":"#e0442f";c.fillRect(x-22,by,44*h,5)}}
function kRauch(c,x,y,n,now){const t=calm.matches?1:war.t;for(let i=0;i<5;i++){const q=(t*.35+i*.2)%1;c.fillStyle=`rgba(58,54,50,${(.42*(1-q)*Math.min(1,.4+n)).toFixed(3)})`;c.beginPath();c.arc(x+Math.sin(i*2.4+t*.6)*5+q*26*Math.cos(S.wind),y-q*62,6+q*17,0,7);c.fill()}}
