/* Oberfläche zu rennen.js: Regatta um Bornholm und die Nachtfahrt durch die Blockade. Gefahren wird im Fenster des Seegefechts (SONDER in battle.js), dazu Fenster, Karte, Zeilen in der Übersicht und Karten unter „Lage“ */
Object.assign(kzMotive,{regatta:["c6",13],nachtfahrt:["s2",16]});
const REGFARB=["#5d8fd6","#e8bf3e","#a077c4","#d2574c","#58a866","#45b3ba"],hausKurz=h=>S.houses[h].n.replace(/^(Haus|Familie|Witwe|Gebrüder) /,""),tempoTx=v=>Math.round(v*100);
// rennWart: Schiff, das gerade an den Start geht oder fährt. Ohne das gilt eine angefangene Fahrt als unterbrochen (Seite neu geladen)
let rennWart=0;
const abstandInsel=(p,o)=>{const a=Math.atan2(p.y-o.y,p.x-o.x);return[a,Math.hypot(p.x-o.x,p.y-o.y)]};

/* ---- Regatta: RG ist das laufende Rennen. insel Bornholm, dir Drehsinn, th Winkel der Startlinie, los Startzeit, boe Böen. Je Boot: w gesegelter Winkel, wa letzter Winkel, zt Zeit im Ziel, rand gewohnter Abstand zur Küste */
let RG=null;
// REGWIND: Bei der Regatta bremst Gegenwind weniger als im Gefecht, sonst zieht sich die halbe Runde
const REGWIND=.55,REGR=620,BORN=[1.1,.98,1.15,1,.88,.93,1.02,.95,1.16,.95,.86,.98],REGBOE=1.35,REGLOS=4.2;
function regInsel(th){const o={x:AW/2,y:AH/2,r:REGR,sh:BORN,tr:[],fe:[],ding:[]},ort=(a,p,w,tief)=>{const q=isleR(o,a)-tief;o.ding.push({p:"karte/orte/"+p,x:Math.cos(a)*q,y:Math.sin(a)*q+w*.3,w})};
 // Rønne liegt an der Startlinie, Hammershus auf der Nordspitze, zwei Dörfer am anderen Ufer
 ort(-2.12,"festung",170,135);ort(th,"hafen",175,120);for(const a of[th+2.1,th+4.1])if(Math.abs(ang(a+2.12))>.5)ort(a,"dorf",125,100);
 for(let k=0;k<400&&o.tr.length<84;k++){const a=R()*6.283,f=Math.sqrt(R())*.8,x=Math.cos(a)*REGR*f,y=Math.sin(a)*REGR*f;if(!o.ding.some(d=>Math.hypot(d.x-x,d.y-d.w*.3-y)<d.w*.75))o.tr.push([a,f,pick(["kiefer","birke","fichte","eiche","busch","busch"])])}
 for(let i=0;i<10;i++)o.fe.push([R()*6.283,.55+R()*.3,.05+R()*.06]);return o}
// Schären dicht vor der Küste: Wer die Insel eng nimmt, muss zwischen ihnen durch oder außen herum
function regSchaeren(I,th){const L=[];for(let k=0;k<300&&L.length<5;k++){const a=R()*6.283,r=18+R()*13;if(Math.abs(ang(a-th))<.4||L.some(o=>Math.abs(ang(o.a-a))<.55))continue;const q=isleR(I,a)+r+72+R()*24;L.push({a,x:I.x+Math.cos(a)*q,y:I.y+Math.sin(a)*q,r,sh:Array.from({length:12},()=>.82+R()*.3),tr:R()<.4?[[R()*6.283,R()*.3,"busch"]]:[],fe:Array.from({length:2},()=>[R()*6.283,.2+R()*.5,.6+R()*.4])})}return L}
function boeNeu(b,alt){const I=RG.insel,a=R()*6.283,q=isleR(I,a)+80+R()*330;return Object.assign(b,{x:I.x+Math.cos(a)*q,y:I.y+Math.sin(a)*q,r:95+R()*75,al:0,d:16+R()*14,t:alt?R()*14:0})}
const regRang=()=>[...war.units].sort((a,b)=>(a.zt||1e9)-(b.zt||1e9)||b.w-a.w),regZeit=()=>Math.max(0,war.t-RG.los);
// So steuert ein Haus: gewohnter Abstand zur Küste, um andere herum, die Guten nehmen eine Böe am Weg mit
function regKI(u){if(war.t<RG.los){u.steer=0;return}const I=RG.insel,[a,r]=abstandInsel(u,I);let q=u.rand;
 if(u.klug){let n=1e9;for(const b of RG.boe){if(b.al<.5)continue;const d=Math.hypot(b.x-u.x,b.y-u.y);if(d>400||d>n||Math.abs(ang(Math.atan2(b.y-u.y,b.x-u.x)-u.a))>.6)continue;const[ba,br]=abstandInsel(b,I),m=br-isleR(I,ba);if(m<100||m>320)continue;n=d;q=u.rand+(clamp(m,110,290)-u.rand)*.6}}
 for(const o of war.units){if(o===u||!alive(o))continue;const[oa,or]=abstandInsel(o,I),vor=ang(oa-a)*RG.dir*r,s=or-r;if(vor>-40&&vor<150&&Math.abs(s)<58)q+=(s>=0?-1:1)*(58-Math.abs(s))*1.3}
 const za=a+RG.dir*.3;let R0=isleR(I,za)+Math.max(q,80);
 for(const o of war.isles){if(o===I)continue;const vor=ang(o.a-a)*RG.dir;if(vor>-.12&&vor<.72){const aus=Math.hypot(o.x-I.x,o.y-I.y)+o.r+46;if(aus-isleR(I,o.a)>R0-isleR(I,za)-4)R0=Math.max(R0,aus-isleR(I,o.a)+isleR(I,za))}}
 u.steer=clamp(ang(Math.atan2(I.y+Math.sin(za)*R0-u.y,I.x+Math.cos(za)*R0-u.x)-u.a)*2.4,-1,1);u.sail=u.zt?.4:1}
SONDER.regatta={rand:"Dort endet die Strecke. Wer hinausfährt, gibt auf.",
 name:o=>`Regatta um Bornholm ${o.y}`,
 msg:()=>dv("Einmal um die Insel! {{Halt den Finger aufs Wasser, dein Schiff folgt ihm.|Steuern mit A und D oder mit gehaltener Maustaste.}}"),
 ab:()=>"<b>Regatta aufgeben?</b><br>Das Startgeld ist weg, und in die Wertung kommst du dieses Jahr nicht mehr.",
 auf(us,s,o){const dir=R()<.5?-1:1,th=R()*6.283,insel=regInsel(th);RG={o,dir,th,insel,los:REGLOS,z:9,pl:0,plt:0,aus:0,boe:[]};RG.boe=Array.from({length:12},()=>boeNeu({},1));
  // Zwei Reihen hinter der Linie, die besten Häuser stehen innen. Du startest in der ersten Reihe
  const L=[...o.L].sort((a,b)=>b.spd-a.spd),them=L.map((b,i)=>Object.assign(unitOf({k:b.k,name:b.nm,arms:NOARMS(),crew:KINDS[b.k][5],hp:100},1),{spd:b.spd,h:b.h,ki:regKI,farbe:REGFARB[b.h%6],tuch:REGFARB[b.h%6],klug:i<3,rand:88+i*18+R()*14})),me=us[0],platz=1+Math.floor(R()*2),reihe=[them[0],them[1],them[2]];reihe.splice(platz,0,me);reihe.push(them[3],them[4],them[5]);
  reihe.forEach((u,i)=>{const vorn=i<4,q=isleR(insel,th)+(vorn?112+i*62:140+(i-4)*62),w=-(vorn?52:150)/q;Object.assign(u,{x:insel.x+Math.cos(th+w*dir)*q,y:insel.y+Math.sin(th+w*dir)*q,a:th+w*dir+dir*Math.PI/2,w,wa:th+w*dir,zt:0,v:0,bf:1e-4})});
  me.farbe="#fff";me.knives=0;me.rand=112;return them},
 inseln:()=>[RG.insel,...regSchaeren(RG.insel,RG.th)],nebel:()=>[],
 auto:u=>regKI(u),
 sicht(m){const vor=war.t<RG.los?60:150,z=clamp(WV.w/(WV.w<700?800:1500),.42,.95);return[m.x+Math.cos(m.a)*vor,m.y+Math.sin(m.a)*vor+(WV.h>500?30/z:0),z]},
 takt(dt,m){for(const b of RG.boe){b.t+=dt;b.al=clamp(Math.min(b.t,b.d-b.t)/1.5,0,1);b.x+=Math.cos(S.wind)*26*dt;b.y+=Math.sin(S.wind)*26*dt;const[a,r]=abstandInsel(b,RG.insel),q=r-isleR(RG.insel,a);if(b.t>b.d||q<30||q>600)boeNeu(b)}
  for(const u of war.units){u.boe=RG.boe.some(b=>b.al>.5&&Math.hypot(b.x-u.x,b.y-u.y)<b.r);u.bf=war.t<RG.los?1e-4:(u.boe?REGBOE:1)*(REGWIND+(1-REGWIND)*(1+Math.cos(u.a-S.wind))/2)/wf(u.a);const[a]=abstandInsel(u,RG.insel);u.w+=ang(a-u.wa)*RG.dir;u.wa=a;if(!u.zt&&u.w>=Math.PI*2)u.zt=regZeit()}
  if(!m||m.gone)return end("fled");m.hp=Math.max(5,m.hp);
  if(war.t<RG.los){const n=Math.ceil(RG.los-war.t);if(n<RG.z){RG.z=n;if(n<4)sfx("click",.8)}return}
  if(RG.z){RG.z=0;war.msg="Leinen los!";sfx("horn",.7)}
  const L=regRang(),p=L.indexOf(m)+1;if(!RG.pl)RG.pl=p;if(p!==RG.pl&&!m.zt&&regZeit()>7&&war.t-RG.plt>1.4){const u=p<RG.pl?L[p]:L[p-2];war.msg=p<RG.pl?p===1?"Du führst!":`Vorbei an der ${u.name}! Platz ${p}.`:`Die ${u.name} zieht vorbei.`;if(p<RG.pl)sfx("ach",.35);RG.pl=p;RG.plt=war.t}
  if(!RG.halb&&m.w>3.2){RG.halb=1;war.msg=`Halbzeit! Platz ${p} von ${L.length}.`}if(!RG.fast&&m.w>5.3){RG.fast=1;war.msg="Die Ziellinie ist in Sicht!"}
  if(m.zt&&!RG.aus){RG.aus=war.t+2.2;war.msg=p===1?"Gewonnen!":`Im Ziel auf Platz ${p}.`;sfx(p===1?"rang":"bell",.8)}if(RG.aus&&war.t>RG.aus)end("ziel")},
 // Böen als dunkle, gekräuselte Flecken
 wasser(c,box,z,now){for(const b of RG.boe)if(b.al>.02&&b.x+b.r*1.6>box[0]&&b.x-b.r*1.6<box[2]&&b.y+b.r*1.6>box[1]&&b.y-b.r*1.6<box[3])boeMal(c,b,now)},
 // Start und Ziel
 unten(c){const I=RG.insel,r0=isleR(I,RG.th)+18,r1=r0+400;c.save();c.translate(I.x,I.y);c.rotate(RG.th);const n=20,s=(r1-r0)/n;c.globalAlpha=.9;for(let i=0;i<n;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?"#fff":"#1c2a33";c.fillRect(r0+i*s,(j-1)*9,s,9)}c.globalAlpha=1;c.restore();
  for(const r of[r0,r1])fahne(c,I.x+Math.cos(RG.th)*r,I.y+Math.sin(RG.th)*r,"#d2402f")},
 // Namen an den Booten, die man sieht
 oben(c,box,z,now,m){c.textAlign="center";c.font=`700 ${12/z}px "Alegreya Sans",system-ui,sans-serif`;c.lineWidth=3.5/z;c.strokeStyle="#0b2a35";for(const u of war.units){if(u===m||u.x<box[0]||u.x>box[2]||u.y<box[1]||u.y>box[3])continue;const y=u.y-u.len*1.9-13/z,t=hausKurz(u.h);c.strokeText(t,u.x,y);c.fillStyle=u.farbe;c.fillText(t,u.x,y)}},
 karte(c,ox,oy,q){const I=RG.insel,r0=isleR(I,RG.th),x=a=>ox+(I.x+Math.cos(RG.th)*a)*q,y=a=>oy+(I.y+Math.sin(RG.th)*a)*q;c.strokeStyle="#fff";c.lineWidth=1.5;c.beginPath();c.moveTo(x(r0),y(r0));c.lineTo(x(r0+400),y(r0+400));c.stroke();
  const t=war.t-RG.los;if(t>1.1)return;const n=t<0?Math.ceil(-t):0;if(n>3)return;const s=n?String(n):"Los!",k=n?1-(-t%1):t;c.save();c.globalAlpha=clamp(1.3-k*.7,0,1);c.font=`700 ${Math.round(Math.min(WV.w,520)*(.3-k*.05)*(n?1:.75))}px Georgia,serif`;c.textAlign="center";c.lineWidth=8;c.strokeStyle="#0b2a35";c.fillStyle="#ffe27a";c.strokeText(s,WV.w/2,WV.h*.4);c.fillText(s,WV.w/2,WV.h*.4);c.restore()},
 kopf(m,bar,ww){const L=regRang(),p=L.indexOf(m)+1,q=clamp(m.w/6.2832,0,1),o=L[p===1?1:p-2],vor=Math.abs(o.w-m.w)*(REGR+130)/70,ab=vor<1?"gleichauf":`${f(Math.round(vor))} ${Math.round(vor)===1?"Länge":"Längen"} ${p===1?"zurück":"voraus"}`;
  return`<div class="wb regk"><b>Platz ${p} von ${L.length} · ${sekTx(m.zt||regZeit())}</b><span>${m.boe?'<b class="boe">Böe!</b> ':""}<b style="color:${ww[1]}">${ww[0]}</b></span><i style="width:${(q*100).toFixed(1)}%"></i></div><div class="wb regk"><b><em style="background:${o.farbe}"></em>${o.name}</b><span>${o.zt?"im Ziel":ab}</span><i style="width:${clamp(o.w/.062832,0,100).toFixed(1)}%"></i></div>`},
 fertig(res){const s=war.s,m=me(),t=regZeit(),L=regRang(),ok=res==="ziel",zeit=u=>u.zt||t+Math.max(.1,(Math.PI*2-u.w)/Math.max(.02,u.w/Math.max(5,t))),A=L.map(u=>[u,zeit(u)]).sort((a,b)=>a[1]-b[1]),p=ok?A.findIndex(x=>x[0]===m)+1:0;mpWar(false,s,[s]);
  cmd("regattaZiel",[s.id,p,ok?m.zt:0,Math.round(m.hp),A.filter(x=>x[0]!==m).map(x=>x[0].h)],r=>{save();rennAus();if(p&&p<4)sfx("coin",.7);
   warFenster(`<h2>${p===1?"Gewonnen!":p?`Platz ${p} von ${A.length}`:"Aufgegeben"}</h2><ol class="regl">${(ok?A:A.filter(x=>x[0]!==m)).map(([u,z])=>`<li class="${u===m?"du":""}">${u===m?`<b>${u.name}</b>`:`${hausSvg(u.h,16)} <span>${u.name}, ${hausKurz(u.h)}</span>`}<em>${sekTx(z)}</em></li>`).join("")}</ol><p>${ohneKopf(r)}</p>`)})}};
// Der erste Satz steht schon als Überschrift da
const ohneKopf=r=>r.replace(/^(Gewonnen!|Erwischt!|Platz \d von \d\.) /,"");
// Böe: dunkler Fleck mit hellen Kräuseln, die mit dem Wind laufen. Beide Bilder werden einmal gemalt
let boeBild=null;
function boeMal(c,b,now){if(!boeBild){const m=f=>{const v=document.createElement("canvas");v.width=v.height=256;f(v.getContext("2d"));return v};
  boeBild=[m(x=>{const g=x.createRadialGradient(128,128,10,128,128,126);g.addColorStop(0,"rgba(3,30,52,.62)");g.addColorStop(.62,"rgba(3,30,52,.44)");g.addColorStop(1,"rgba(3,30,52,0)");x.fillStyle=g;x.fillRect(0,0,256,256)}),m(x=>{const r=kZufall(9);x.lineCap="round";for(let i=0;i<70;i++){const a=r()*6.283,d=Math.sqrt(r())*104,X=128+Math.cos(a)*d,Y=128+Math.sin(a)*d,l=5+r()*9;x.strokeStyle=`rgba(226,246,250,${(.75*(1-d/125)).toFixed(2)})`;x.lineWidth=1.3+r()*1.2;x.beginPath();x.moveTo(X-1,Y-l);x.quadraticCurveTo(X+l*.55,Y,X-1,Y+l);x.stroke()}})]}
 const w=b.r*2.5,t=calm.matches?0:now/1000;c.save();c.translate(b.x,b.y);c.rotate(S.wind);c.globalAlpha=b.al;c.drawImage(boeBild[0],-w/2,-w*.46,w,w*.92);for(let i=0;i<2;i++){const q=(t*.55+i*.5+b.r)%1;c.globalAlpha=b.al*Math.sin(Math.PI*q);c.drawImage(boeBild[1],-w/2+(q-.5)*46,-w*.46,w,w*.92)}c.restore();c.globalAlpha=1}
// Boje mit Wimpel
function fahne(c,x,y,far){const t=calm.matches?0:war.t,b=Math.sin(t*1.7+x)*2;c.save();c.translate(x,y+b);c.fillStyle="#04121840";c.beginPath();c.ellipse(2,4,15,6,0,0,7);c.fill();c.fillStyle="#7a4a24";c.beginPath();c.ellipse(0,0,11,7,0,0,7);c.fill();c.fillStyle="#a56a38";c.fillRect(-11,-8,22,8);c.beginPath();c.ellipse(0,-8,11,6,0,0,7);c.fill();c.strokeStyle="#4a2f18";c.lineWidth=3;c.beginPath();c.moveTo(0,-8);c.lineTo(0,-64);c.stroke();c.scale(Math.cos(S.wind)<0?-1:1,1);c.fillStyle=far;c.beginPath();c.moveTo(1,-64);c.quadraticCurveTo(20,-66+Math.sin(t*4)*4,42,-53+Math.sin(t*4+1)*4);c.quadraticCurveTo(20,-50,1,-40);c.fill();c.restore()}
// Ergebnis im Fenster des Gefechts
function warFenster(html){$("warend").innerHTML=`${html}<div class="row"><button class="go" id="warok">Weiter</button></div>`;$("warend").hidden=false;const ok=$("warok");ok.disabled=true;setTimeout(()=>{ok.disabled=false;ok.focus()},600)}
const rennAus=()=>{setTimeout(()=>{if(!war||war.over)rennWart=0},4000)};

/* ---- Nachtfahrt: NF ist die laufende Fahrt. zx, zy Ziel am Kai, ver Verdacht 0 bis 1, hell Morgengrauen 0 bis 1. Je Wachboot: weg Runde, i nächster Punkt, sieht Stärke, jagd 1 verfolgt, zul zuletzt gesehen, ztt wann
   NFL, NFK: Reichweite und halber Winkel des Lichtkegels, NFN: ringsum. Alles schrumpft mit weniger Segel und im Nebel */
let NF=null;
const NFL=385,NFK=.5,NFN=112,NFZEIT=135,NFJAGD=51,NFRUNDE=44;
const nachtSicht=m=>(.5+.5*m.sail)*(inFog(m)?.42:1)*(1+.9*NF.hell);
// Liegt eine Insel zwischen a und b?
const inselVor=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1;return war.isles.some(o=>{const t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/l,0,1);return Math.hypot(a.x+dx*t-o.x,a.y+dy*t-o.y)<o.r*.86})};
function nachtSieht(u,m){const dx=m.x-u.x,dy=m.y-u.y,d=Math.hypot(dx,dy),w=(Math.abs(ang(Math.atan2(dy,dx)-u.a))<NFK?NFL:NFN)*nachtSicht(m)*(u.jagd?1.25:1);return d>w||inselVor(u,m)?0:1-.7*d/w}
function wachKI(u,dt){const m=me(),s=u.sieht=nachtSieht(u,m);let v=NFRUNDE,p;
 if(u.jagd){if(s){u.zul=[m.x,m.y];u.ztt=war.t}v=NFJAGD;p=u.zul;if(war.t-u.ztt>4){u.jagd=0;NF.ver=Math.min(NF.ver,.45);war.msg=war.units.some(o=>o.jagd)?"Eins habt ihr abgehängt!":"Abgehängt! Sie suchen an der falschen Stelle.";sfx("up",.4)}}
 else{p=u.weg[u.i];if(Math.hypot(p[0]-u.x,p[1]-u.y)<80)u.i=(u.i+1)%u.weg.length}
 u.go={x:p[0],y:p[1]};steerGo(u);u.sail=1;u.bf=v/(70*u.spd*wf(u.a))}
SONDER.nacht={selbst:true,rand:"Dahinter liegt das offene Meer. Dann ist die Nacht verloren.",ort:o=>o.t,
 name:o=>`Bei Nacht nach ${T[o.t][0]}`,
 msg:()=>"Kurs auf die Laternen am Kai. Bleib aus dem Licht der Wachboote!",
 ab:()=>"<b>Umkehren?</b><br>Die Ladung bleibt an Bord, und du kannst es in einer anderen Nacht noch einmal versuchen.",
 auf(us,s,o,land,schr){const[a,b]=kaiVon(kPlan(o.t)),zx=(a+b)/2,U=x=>ufer(x,land,schr),zy=U(zx)+92,sd=R()<.5?-1:1,m=us[0];Object.assign(m,{x:zx+sd*(150+R()*750),y:AH-150,a:-Math.PI/2,farbe:"#fff",knives:0,randW:1});
  NF={o,zx,zy,d0:Math.hypot(m.x-zx,m.y-zy),ver:0,hell:0,z:0};const n=o.wb||4,tiefe=(x,f)=>{const y=U(x)+215;return y+f*(AH-620-y)},spd=KINDS[0][2];
  return Array.from({length:n},(_,i)=>{const f=i/n*.98,xc=i?zx+(R()-.5)*620:zx,W=i?430+R()*260:400,rl=R()<.5?-1:1,P=[[-1,0],[.1,.035],[1,.01],[.2,.075],[-.5,.06]].map(([x,d])=>{const X=clamp(xc+rl*x*W,120,AW-120);return[X,tiefe(X,f+d)]}),st=Math.floor(R()*P.length),q=P[st],z=P[(st+1)%P.length];
   return Object.assign(unitOf({k:0,name:"Wachboot",arms:NOARMS(),crew:14,hp:100},1),{x:q[0],y:q[1],a:Math.atan2(z[1]-q[1],z[0]-q[0]),v:NFRUNDE,spd,ki:wachKI,weg:P,i:(st+1)%P.length,farbe:"#ffb84a",jagd:0,sieht:0,wb:1})})},
 inseln(U,land,schr){const L=[],m=U[0];for(let k=0;k<600&&L.length<15;k++){const r=40+R()*52,x=NF.zx+(R()-.5)*3000,o=ufer(x,land,schr)+330,y=o+R()*(AH-o-330);if(x<200||x>AW-200||L.some(q=>Math.hypot(q.x-x,q.y-y)<q.r+r+150)||Math.hypot(m.x-x,m.y-y)<r+220||U.some(u=>u.wb&&Math.hypot(u.x-x,u.y-y)<r+90))continue;
   L.push({x,y,r,sh:Array.from({length:12},()=>.82+R()*.3),tr:Array.from({length:Math.floor(r/22)},()=>[R()*6.283,R()*.5,pick(["kiefer","birke","fichte","busch"])]),fe:Array.from({length:Math.floor(R()*3.4)},()=>[R()*6.283,.35+R()*.6,.4+R()*.5])})}return L},
 nebel(U,land,schr){const L=[];for(let i=0;i<5;i++){const x=NF.zx+(R()-.5)*2400,o=ufer(x,land,schr)+260;L.push({x,y:o+R()*(AH-o-420),r:150+R()*90,p:Array.from({length:4},()=>[R()*6.283,.3+R()*.6,.5+R()*.4])})}return L},
 // Erst der ganze Weg bis zum Kai, dann dicht am Schiff
 sicht(m){if(war.t<2.6){const l=Math.min(m.x,NF.zx)-260,r=Math.max(m.x,NF.zx)+260,z=clamp(Math.min(WV.w/(r-l),WV.h/(m.y-NF.zy+700)),.14,.5);return[(l+r)/2,(m.y+NF.zy)/2,z]}const z=clamp(WV.w/(WV.w<700?980:1900),.36,.75);return[m.x+Math.cos(m.a)*120,m.y+Math.sin(m.a)*120+(WV.h>500?30/z:0),z]},
 takt(dt,m){if(!m||m.gone)return end("fled");m.hp=Math.max(5,m.hp);NF.hell=clamp((war.t-NFZEIT)/40,0,1);if(!NF.warn&&war.t>NFZEIT-25){NF.warn=1;war.msg="Im Osten wird der Himmel grau. Beeil dich!";sfx("bell",.4)}
  const W=war.units.filter(u=>u.wb),jagt=W.some(u=>u.jagd),b=W.reduce((p,u)=>u.sieht>p.sieht?u:p,W[0]);if(!jagt)NF.ver=clamp(NF.ver+(b.sieht?b.sieht*.75+.08:-.22)*dt,0,1);
  if(!jagt&&NF.ver>=1){NF.al=(NF.al||0)+1;for(const u of W)if(u===b||Math.hypot(u.x-b.x,u.y-b.y)<480){u.jagd=1;u.zul=[m.x,m.y];u.ztt=war.t}war.msg="Alarm! Raus aus dem Licht, bring eine Insel oder Nebel zwischen euch!";sfx("horn",.9)}
  if(W.some(u=>Math.hypot(u.x-m.x,u.y-m.y)<(u.jagd?64:54))){war.msg="Sie haben euch!";return end("erwischt")}
  if(Math.hypot(m.x-NF.zx,m.y-NF.zy)<112){war.msg="Geschafft! Die Leinen fliegen an Land.";return end("da")}},
 oben(c,box,z,now,m,r,e){const k=nachtSicht(m),W=war.units.filter(u=>u.wb),L=NFL*k;nachtDunkel(c,z,r,e,m,W,L);
  c.save();c.globalCompositeOperation="lighter";for(const u of W){const w=L*(u.jagd?1.25:1),g=c.createRadialGradient(u.x,u.y,8,u.x,u.y,w),f=u.jagd?"255,96,52":u.sieht?"255,168,60":"255,214,130";g.addColorStop(0,`rgba(${f},.5)`);g.addColorStop(.55,`rgba(${f},.2)`);g.addColorStop(1,`rgba(${f},.05)`);c.fillStyle=g;c.beginPath();c.moveTo(u.x,u.y);c.arc(u.x,u.y,w,u.a-NFK,u.a+NFK);c.fill();const h=c.createRadialGradient(u.x,u.y-14,1,u.x,u.y-14,30);h.addColorStop(0,"rgba(255,232,170,.95)");h.addColorStop(1,"rgba(255,190,90,0)");c.fillStyle=h;c.beginPath();c.arc(u.x,u.y-14,30,0,7);c.fill()}
  // Laternen am Kai
  const[a,b]=war.kueste.kai;for(let x=a+30;x<b;x+=118){const y=ufer(x)-12,g=c.createRadialGradient(x,y,1,x,y,62);g.addColorStop(0,"rgba(255,214,120,.85)");g.addColorStop(.25,"rgba(255,180,80,.34)");g.addColorStop(1,"rgba(255,160,60,0)");c.fillStyle=g;c.beginPath();c.arc(x,y,62,0,7);c.fill()}c.restore();
  // So weit bist du ringsum zu sehen, und der Platz am Kai
  c.save();c.setLineDash([5/z,6/z]);c.lineWidth=1.6/z;c.strokeStyle="rgba(215,235,255,.5)";c.beginPath();c.arc(m.x,m.y,NFN*k,0,7);c.stroke();c.setLineDash([]);const q=calm.matches?0:Math.sin(now/300)*6;c.strokeStyle="#ffe27a";c.lineWidth=3/z;c.beginPath();c.arc(NF.zx,NF.zy,86+q,0,7);c.stroke();c.fillStyle="#ffe27a22";c.fill();c.font=`700 ${14/z}px "Alegreya Sans",system-ui,sans-serif`;c.textAlign="center";c.lineWidth=4/z;c.strokeStyle="#0b1a2a";c.strokeText("Hier anlegen",NF.zx,NF.zy+5/z);c.fillStyle="#ffe27a";c.fillText("Hier anlegen",NF.zx,NF.zy+5/z);c.restore()},
 // Übersicht: Kai und Lichtkegel, dazu ein Pfeil zum Kai am Bildrand
 karte(c,ox,oy,q){for(const u of war.units)if(u.wb){c.fillStyle=u.jagd?"#ff6a4a66":"#ffd27a55";c.beginPath();c.moveTo(ox+u.x*q,oy+u.y*q);c.arc(ox+u.x*q,oy+u.y*q,NFL*q,u.a-NFK,u.a+NFK);c.fill()}c.strokeStyle="#ffe27a";c.lineWidth=2;c.beginPath();c.arc(ox+NF.zx*q,oy+NF.zy*q,5,0,7);c.stroke();
  const[cx,cy,z]=war.cam,x=(NF.zx-cx)*z+WV.w/2,y=(NF.zy-cy)*z+WV.h/2,o=WV.h>500?112:12,un=WV.h>500?WV.h-150:WV.h-70;if(x>20&&x<WV.w-20&&y>o&&y<un)return;const X=clamp(x,26,WV.w-26),Y=clamp(y,o+14,un);c.save();c.translate(X,Y);c.rotate(Math.atan2(y-Y,x-X||.001));c.fillStyle="#ffe27a";c.strokeStyle="#0b1a2a";c.lineWidth=2;c.beginPath();c.moveTo(16,0);c.lineTo(-9,-10);c.lineTo(-4,0);c.lineTo(-9,10);c.closePath();c.fill();c.stroke();c.restore()},
 kopf(m,bar,ww){const d=Math.max(0,Math.hypot(m.x-NF.zx,m.y-NF.zy)-100),jagt=war.units.filter(u=>u.jagd).length,v=jagt?1:NF.ver,rest=NFZEIT-war.t,sg=Math.round(m.sail*100);
  return`<div class="wb regk"><b>Noch ${f(Math.round(d/20)*10)} Meter bis zum Kai</b><span><b style="color:${ww[1]}">${ww[0]}</b> · ${rest>0?`dunkel noch ${sekTx(rest)}`:"es wird hell"}</span><i style="width:${clamp(100-d/NF.d0*100,0,100).toFixed(1)}%"></i></div><div class="wb regk"><b>${jagt?jagt>1?`${jagt} Boote jagen euch!`:"Ein Boot jagt euch!":v>.55?"Da schaut einer genau hin":v>.03?"Jemand stutzt":"Niemand hat euch gesehen"}</b><span>${inFog(m)?"im Nebel, ":""}${sg>75?"volle Segel, gut zu sehen":sg>40?"halbe Segel, schwerer zu sehen":"kaum Segel, fast unsichtbar"}</span><i style="width:${Math.round(v*100)}%;background:${v>.7?"#ff5a3d":v>.35?"#f0b429":"#7bd88f"}"></i></div>`},
 fertig(res){const s=war.s,o=NF.o,m=me(),r0=res==="da"||res==="erwischt"?res:"";mpWar(false,s,[s]);
  cmd("nachtEnde",[s.id,r0,Math.round(m.hp)],r=>{save();rennAus();sfx(res==="da"?"coin":res==="erwischt"?"horn":"sail",.7);if(res==="da")centre({x:T[o.t][1],y:T[o.t][2]});warFenster(`<h2>${res==="da"?"Im Schutz der Nacht":res==="erwischt"?"Erwischt":"Umgekehrt"}</h2>${res==="da"?gelBild(gelQ("q-sund")):""}<p>${ohneKopf(r)}</p>`)})}};
// Die Nacht: dunkles Blatt in kleiner Auflösung, in das die Lichter Löcher schneiden
let nachtBlatt=null;
function nachtDunkel(c,z,r,[ex,ey],m,W,L){const q=.2,w=Math.max(1,Math.ceil(wcv.width*q)),h=Math.max(1,Math.ceil(wcv.height*q)),N=nachtBlatt||=document.createElement("canvas");if(N.width!==w||N.height!==h){N.width=w;N.height=h}const x=N.getContext("2d"),k=r*z*q;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation="source-over";x.clearRect(0,0,w,h);x.fillStyle=`rgba(4,11,34,${(.78-.5*NF.hell).toFixed(3)})`;x.fillRect(0,0,w,h);x.setTransform(k,0,0,k,ex*q,ey*q);x.globalCompositeOperation="destination-out";
 const licht=(X,Y,R0,al,a0,a1)=>{const g=x.createRadialGradient(X,Y,R0*.08,X,Y,R0);g.addColorStop(0,`rgba(0,0,0,${al})`);g.addColorStop(.6,`rgba(0,0,0,${al*.5})`);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.beginPath();if(a0!=null)x.moveTo(X,Y);x.arc(X,Y,R0,a0??0,a1??7);x.fill()};
 licht(m.x,m.y,330,.62);for(const u of W){licht(u.x,u.y,120,.8);licht(u.x,u.y,L*1.1,.6,u.a-NFK,u.a+NFK)}const[a,b]=war.kueste.kai;for(let X=a;X<=b+60;X+=150)licht(X,ufer(X)-30,250,.5);
 c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.drawImage(N,0,0,wcv.width,wcv.height);c.restore()}

/* ---- Fenster */
// An den Start: erst der Befehl, dann geht das Fenster auf
function rennLos(art,id,name,args){rennWart=id;cmd(name,args,r=>{if(r!=="ok"){rennWart=0;save();draw(true);return toast(r)}save();const s=byId(id);if(!s)return void(rennWart=0);startBattle(art,s,art==="nacht"?{...nachtAn()}:{...regAn()})})}
const regListe=o=>`<ul class="dur"><li><b>Start</b><span>${T[REGT][0]}, ${dstr(o.von)} bis ${dstr(o.bis)}</span></li><li><b>Gegner</b><span>${o.L.length} Häuser, das schnellste mit Tempo ${tempoTx(Math.max(...o.L.map(b=>b.spd)))}</span></li><li><b>Preise</b><span>${o.p.map(f).join(", ")} Taler für die ersten drei</span></li><li><b>Dazu</b><span>für den Sieger das Blaue Band und ein Meisterbrief</span></li><li><b>Startgeld</b><span>${f(o.ein)} Taler</span></li></ul>`;
const regSchnell=()=>[...S.ships].filter(s=>!s.away&&!s.lead).sort((a,b)=>b.spd-a.spd)[0];
function regFenster(){const o=regAn();if(!o||!duFrei())return;const s=regSchnell(),l=S.regatta.l;
 gelAuf("r"+o.y,`${gelBild(gelQ("q-wette"))}<h2>Regatta um Bornholm</h2><small>Der Rat von ${T[REGT][0]} lädt alle Häuser ein</small><p class="dus">„Einmal um die Insel, und dann wissen wir, wer die schnellsten Schiffe baut. ${l?.platz===1?"Verteidigt ihr das Blaue Band?":"Kommt ihr auch?"}“</p>${regListe(o)}${s?`<p>Dein schnellstes: die <b>${s.name}</b> mit Tempo <b>${tempoTx(s.spd)}</b>. Leer geladen und mit heilem Rumpf ist sie am schnellsten.</p>`:""}
 <div class="lpb"><button class="go" data-ge="1">Ich bin dabei</button><button data-ge="w">Nur wetten</button><button data-ge="0">Dieses Jahr nicht</button></div>`,(k,zu,weiter)=>{if(k==="w"){zu();return setTimeout(regWetten,60)}cmd("regattaJa",[+k],r=>{if(k==="0"){zu();save();draw(true);return}sfx("bell",.5);weiter(r,REGT)})},"bell",()=>regAn()?.y===o.y&&!regAn().ja)}
// regW: Auswahl in den Fenstern, s Schiff, g Einsatz, h Haus
let regW={s:0,g:0,h:-1};
const regStufen=()=>{const m=regEinsatz();return[0,.1,.25,.5,1].map(x=>Math.round(m*x/50)*50)},regGabel=(tx)=>`<div class="gab"><button data-rg="g:-1" aria-label="Weniger setzen">−</button><p><b>${regW.g?f(regW.g)+" Taler":"keine Wette"}</b><small>${tx}</small></p><button data-rg="g:1" aria-label="Mehr setzen">+</button></div>`;
const regMehr=v=>{const L=regStufen(),i=L.findIndex(x=>x>=regW.g);regW.g=Math.min(L[clamp((i<0?L.length-1:i)+v,0,L.length-1)],Math.max(0,Math.floor(S.gold)))};
const regBoote=(o,w)=>`<div class="regb${w?"":" eng"}">${[...o.L].sort((a,b)=>b.spd-a.spd).map(b=>{const z=`${hausSvg(b.h,18)}<span>${w?`<b>${b.nm}</b><small>${S.houses[b.h].n}</small>`:`<b>${hausKurz(b.h)}</b>`}</span><em>${tempoTx(b.spd)}</em>`;return w?`<button data-rg="h:${b.h}" aria-pressed="${regW.h===b.h}">${z}<i>${dez(b.qu)}</i></button>`:`<div>${z}</div>`}).join("")}</div>`;
const regWahl=(g,neu,tu)=>g.querySelectorAll("[data-rg]").forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.rg.split(":");if(k==="g"){regMehr(+v);sfx("click",.4)}else if(k==="s"||k==="h")regW[k]=+v;else return tu(k,v);const y=g.scrollTop;neu();g.scrollTop=y});
// Wetten auf ein Haus, ohne selbst zu fahren
function regWetten(){const o=regAn(),g=$("ask");if(!o||o.st||g.open&&!g.querySelector("[data-rg]"))return;const w=o.w,b=o.L.find(b=>b.h===(w?w.h:regW.h));
 g.innerHTML=`<div class="duk koew" tabindex="-1" autofocus><img src="img/dinge/kranz.webp" alt="" style="border-radius:0"><p><b>Wetten zur Regatta</b><small>Entschieden wird bis zum ${dstr(o.bis)}</small></p></div>${w?`<p>Du hast ${f(w.geld)} Taler auf die <b>${b?.nm}</b> gesetzt. Gewinnt sie, bekommst du ${f(w.geld*w.qu)} Taler.</p>${regBoote(o)}<div class="row"><button class="go" data-rg="zu:">Schließen</button></div>`
  :`<p class="ph">Vorn das Tempo, dahinter die Quote. Bei 3,0 bekommst du das Dreifache zurück.</p>${regBoote(o,1)}${regGabel(b&&regW.g?`Gewinn ${f(regW.g*b.qu)} Taler`:`höchstens ${f(regEinsatz())} Taler`)}<div class="row"><button data-rg="zu:">Schließen</button><button class="go" data-rg="los:" ${b&&regW.g>0?"":"disabled"}>Wetten</button></div>`}`;
 regWahl(g,regWetten,k=>{if(k==="zu")return g.close();cmd("regattaWette",[regW.h,regW.g],r=>{regW.g=0;sfx("coin",.6);toast(r);save();draw(true);if(g.open)regWetten()})});if(!g.open)g.showModal()}
// In Kopenhagen: Schiff wählen, auf sich selbst wetten, los
const regKand=()=>S.ships.filter(s=>s.at===REGT&&!s.away).sort((a,b)=>(regWhy(a)?1:0)-(regWhy(b)?1:0)||regMein(b)-regMein(a));
function regStart(){const o=regAn(),g=$("ask");if(!o||g.open&&!g.querySelector("[data-rg]"))return;if(o.st)return regWeiter();const L=regKand(),s=L.find(s=>s.id===regW.s&&!regWhy(s))||L.find(s=>!regWhy(s)),q=s?regQuoteMein(s):0,w=o.w;regW.s=s?.id||0;
 g.innerHTML=`<div class="duk koew" tabindex="-1" autofocus><img src="img/dinge/kranz.webp" alt="" style="border-radius:0"><p><b>An der Startlinie</b><small>Regatta um Bornholm, bis ${dstr(o.bis)}</small></p></div><h4>Dein Schiff</h4>${L.length?`<div class="gew">${L.slice(0,5).map(x=>{const y=regWhy(x),v=load(x)>0;return`<button data-rg="s:${x.id}" aria-pressed="${x===s}" ${y?"disabled":""}><b>${x.name}, Tempo ${tempoTx(regMein(x))}</b><small>${y||`${KINDS[x.k][0]}${v?`, ${f(load(x))} Fass an Bord bremsen sie`:", leer"}${x.hp<95?`, Rumpf ${Math.round(x.hp)} %`:""}`}</small></button>`}).join("")}</div>`:`<p class="why">In ${T[REGT][0]} liegt gerade keins deiner Schiffe.</p>`}
 <h4>Die anderen</h4>${regBoote(o)}${w?`<p class="ph">Deine Wette läuft: ${f(w.geld)} Taler auf die ${o.L.find(b=>b.h===w.h)?.nm}.</p>`:s?`<h4>Auf dich selbst wetten?</h4>${regGabel(`Quote ${dez(q)}${regW.g?`, also ${f(regW.g*q)} Taler`:""}`)}`:""}
 <div class="lpb"><button class="go" data-rg="los:" ${s?"":"disabled"}>Leinen los!<small>selbst steuern, etwa anderthalb Minuten, Startgeld ${f(o.ein)} Taler</small></button><button data-rg="auto:" ${s?"":"disabled"}>Den Steuermann fahren lassen</button><button data-rg="zu:">Noch nicht</button></div>`;
 askGilt(g,()=>regAn()?.y===o.y&&!regAn().st);regWahl(g,regStart,k=>{g.close();if(k==="zu")return;const id=regW.s,e=w?0:regW.g;regW.g=0;if(k==="los")return rennLos("regatta",id,"regattaLos",[id,e]);cmd("regattaAuto",[id,e],r=>{sfx("bell",.6);save();draw(true);infoBox(`<h2>Regatta um Bornholm</h2><p>${r}</p>`)})});if(!g.open)g.showModal()}
// Seite mitten im Rennen neu geladen
function regWeiter(){const o=regAn();if(!o?.st||!duFrei())return;const s=byId(o.sid);gelAuf("rw"+o.y,`<h2>Zurück an den Start?</h2><p>Das Rennen der ${s?.name||"Mannschaft"} wurde unterbrochen. Du kannst ohne neues Startgeld noch einmal starten.</p><div class="lpb"><button class="go" data-ge="1" ${s?.at===REGT?"":"disabled"}>Noch einmal starten</button><button data-ge="0">Aufgeben</button></div>`,(k,zu,weiter)=>{if(k==="1"){zu();return rennLos("regatta",o.sid,"regattaLos",[o.sid,0])}cmd("regattaZiel",[o.sid,0,0,s?.hp||50,[]],r=>weiter(r))},"page",()=>regAn()?.y===o.y&&!!regAn().st)}

const nacListe=o=>`<ul class="dur"><li><b>Ladung</b><span>${f(o.n)} Fass ${G[o.g][0]}, alles in einem Schiff</span></li><li><b>Start</b><span>${T[o.a][0]}, eine Nacht entfernt</span></li><li><b>Lohn</b><span>${f(o.lohn)} Taler und viel Ansehen in ${T[o.t][0]}</span></li><li><b>Zeit</b><span>${o.ja?`bis ${dstr(o.bis)}`:`${frist(NACZEIT)} Tage ab der Zusage`}</span></li></ul>`;
function nacFenster(){const o=S.nacht?.o;if(!o||o.ja||!duFrei())return;
 gelAuf("n"+o.id,`${gelBild(gelQ("q-blockade"))}<h2>${T[o.t][0]} ist abgeriegelt</h2><small>Ein Bote des Rates kommt heimlich zu dir</small><p class="dus">„${o.wer} hat seine Boote vor unseren Hafen gelegt. ${NACGR[o.gr]||""} Am Tag nehmen sie jedem die Ladung ab. Aber bei Nacht, ohne Laternen und nah an den Inseln, käme ein mutiger Kapitän vielleicht durch.“</p>${nacListe(o)}
 <div class="lpb"><button class="go" data-ge="ja">Zusagen</button><button data-ge="spaeter">Später entscheiden<small>gilt bis ${dstr(o.end)}, steht unter „Lage“</small></button><button data-ge="nein">Ablehnen</button></div>`,(k,zu,weiter)=>{if(k==="spaeter")return zu();if(k==="nein")return cmd("nachtNein",[],()=>{zu();save();draw(true)});cmd("nachtJa",[],r=>{sfx("bell",.5);weiter(r,nachtAn()?.a)})},"horn",()=>S.nacht?.o?.id===o.id&&!S.nacht.o.ja)}
const nacKand=()=>{const o=nachtAn();return o?S.ships.filter(s=>s.at===o.a&&!s.away).sort((a,b)=>(nachtWhy(a)?1:0)-(nachtWhy(b)?1:0)||b.spd-a.spd):[]};
// Wind vom Meer zum Hafen (nach oben im Bild) hilft, sonst rudern die Wachboote schneller
const nacWind=()=>{const w=wf(-Math.PI/2);return w>.78?["Der Wind steht gut, er bläst in den Hafen.","gut"]:w>.52?["Der Wind kommt von der Seite, das geht.",""]:["Der Wind bläst dir entgegen. In ein paar Tagen kann er sich gedreht haben.","weh"]};
function nacStart(){const o=nachtAn();if(!o||o.lauf||!duFrei())return;const L=nacKand(),[wi,kl]=nacWind();
 gelAuf("o"+o.id,`${gelBild(gelQ("q-sund"))}<h2>Bei Nacht nach ${T[o.t][0]}</h2><p>Die Boote von ${o.wer} sehen nur, was in ihr Licht kommt. <b>Weniger Segel, Nebel und Inseln verstecken dich.</b> Nach gut zwei Minuten wird es hell.</p><p class="nacw ${kl}">${wi}</p>
 <div class="lpb">${L.slice(0,4).map((s,i)=>{const w=nachtWhy(s);return`<button ${i||w?"":'class="go"'} data-ge="${s.id}" ${w?"disabled":""}>Mit der ${s.name} losfahren<small>${w||`${KINDS[s.k][0]}, Tempo ${tempoTx(s.spd*loadF(s))} mit Ladung${s.route?", die Route pausiert":""}`}</small></button>`}).join("")||`<p class="why">In ${T[o.a][0]} liegt gerade keins deiner Schiffe.</p>`}${L.some(s=>!nachtWhy(s))?`<button data-ge="auto">Den Steuermann fahren lassen<small>kommt in etwa ${Math.round(nachtChance(L[0])*100)} von 100 Nächten durch</small></button>`:""}<button data-ge="">Noch nicht</button></div>`,(k,zu,weiter)=>{if(k==="")return zu();if(k==="auto")return cmd("nachtAuto",[L[0].id],r=>{sfx("sail",.5);weiter(r)});zu();rennLos("nacht",+k,"nachtLos",[+k])},"page",()=>nachtAn()?.id===o.id&&nachtAn().lauf==null)}

// Von selbst aufgehen, je Anlass einmal. Der Start der Regatta nur, wenn ein schnelleres Schiff da ist als beim letzten Mal
let rennZeigt=new Set(),rennBest=0;
// Eine abgebrochene Fahrt räumt nur auf, wer sie gesteuert hat. Im Koop sähe sonst der Mitspieler die laufende Fahrt des anderen als abgebrochen.
// Ist der andere nicht mehr da und der Gastgeber spielt allein weiter, übernimmt er
const rennMein=o=>(o.pl||0)===(MP.on&&MP.pl||0)||!MP.on||!!MP.host&&!mpPeer(o.pl)&&!MP.halt;
function rennPop(){const o=S.regatta?.o,n=S.nacht?.o;if(!o&&!n||!duFrei())return;const auf=(k,f)=>{if(rennZeigt.has(k))return 0;rennZeigt.add(k);f();return 1};
 if(o){if(!o.ja&&auf("r"+o.y,regFenster))return;if(o.st){if(!rennWart&&rennMein(o)&&auf("rw"+o.y+S.t,regWeiter))return}else if(o.ja>0&&regLaeuft()){const s=regKand()[0];if(s&&!regWhy(s)&&regMein(s)>rennBest+.012){rennBest=regMein(s);regStart();return}}}else rennBest=0;
 if(!n)return;if(!n.ja){auf("n"+n.id,nacFenster);return}if(n.lauf){if(!rennWart&&rennMein(n)){rennWart=n.lauf;cmd("nachtEnde",[n.lauf,"",byId(n.lauf)?.hp||50],r=>{rennAus();if(r)toast(r);save();draw(true)})}return}
 const L=nacKand().filter(s=>!nachtWhy(s));if(L.length)auf("o"+n.id+"/"+n.vers+"/"+L.map(s=>s.id).join(),nacStart)}

// Karte: Segel vor Bornholm, solange die Regatta läuft, und Wachboote vor dem abgeriegelten Hafen
function rennMal(cx,on,boot,now,still){const o=S.regatta?.o,n=S.nacht?.o,e=1/V.z,t=still?0:now/1000,schild=(x,y,a,b,far)=>{cx.save();cx.translate(x,y);cx.scale(e,e);cx.font='700 13px "Alegreya Sans",system-ui,sans-serif';const w=Math.max(cx.measureText(a).width,b?cx.measureText(b).width:0)+16,h=b?34:20;cx.fillStyle=far;cx.strokeStyle="#f0c040";cx.lineWidth=1.3;cx.beginPath();cx.roundRect(-w/2,-h,w,h,6);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.textAlign="center";cx.fillText(a,0,-h+14);if(b){cx.font='500 12px "Alegreya Sans",system-ui,sans-serif';cx.fillStyle="#ffe6b0";cx.fillText(b,0,-6)}cx.restore()};
 if(o&&(o.ja>0||o.w)&&S.t>=o.von-20){const[x,y]=REGORT;if(on(x,y)){const los=S.t>=o.von;if(los)for(let i=0;i<4;i++){const a=t*.09+i*1.6;boot({x:x+Math.cos(a)*46,y:y+Math.sin(a)*30,ang:a+Math.PI/2},.55,700+i,MAPSHIP[i%2?6:0],{id:"reg"+i,k:i%2?6:0,q:0,house:i})}schild(x,y-(los?44:4),"Regatta um Bornholm",los?`noch bis ${dstr(o.bis)}`:`ab ${dstr(o.von)} in ${T[REGT][0]}`,"#24507aee")}}
 if(n){const w=way(n.a,n.t),p=along(w,Math.max(0,w.len-52));if(on(p.x,p.y)){for(let i=0;i<3;i++){const a=t*.13+i*2.1;boot({x:p.x+Math.cos(a)*34,y:p.y+Math.sin(a)*22,ang:a+Math.PI/2},.5,720+i,MAPSHIP[0],{id:"nac"+i,k:0,q:0,house:0})}schild(p.x,p.y-38,"Hafen abgeriegelt",n.wer,"#5a1f18ee")}}}

// Übersicht links
function rennRows(){const o=S.regatta?.o,n=S.nacht?.o,z=[],an=x=>!zielWeg.includes(zielKey(x)),ruf=(key,art,ti,un)=>`<div class="questRow"><button data-rennt="${art}"><b>${ti}</b>${un}</button><button data-zielweg="${key}" aria-label="Ausblenden">×</button></div>`;
 if(o&&!o.ja&&an("ree:"+o.y))z.push(ruf("ree:"+o.y,"ein","Einladung zur Regatta",`ab ${dstr(o.von)} in ${T[REGT][0]}`));
 if(o?.ja>0&&!o.st&&an("reg:"+o.y))z.push(zielZeile("reg:"+o.y,"Regatta um Bornholm",S.t<o.von?`Ab ${dstr(o.von)} in ${T[REGT][0]} anlegen`:`Jetzt in ${T[REGT][0]}, bis ${dstr(o.bis)}`,()=>`<small>Mit dem schnellsten Schiff, möglichst leer. Das beste Haus hat Tempo ${tempoTx(Math.max(...o.L.map(b=>b.spd)))}.</small>${regLaeuft()?'<button data-rennt="start">An die Startlinie</button>':o.w?"":'<button data-rennt="wette">Wetten</button>'}`,[REGT],"Im Kontorbuch öffnen"));
 if(n&&!n.ja&&an("nae:"+n.id))z.push(ruf("nae:"+n.id,"nacht",`${T[n.t][0]} ist abgeriegelt`,`Antworten bis ${dstr(n.end)}`));
 if(n?.ja&&an("nac:"+n.id))z.push(zielZeile("nac:"+n.id,`Bei Nacht nach ${T[n.t][0]}`,`${f(n.n)} Fass ${G[n.g][0]} nach ${T[n.a][0]} bringen`,()=>`<small>Alles in ein Schiff laden und in ${T[n.a][0]} anlegen, dann geht es bei Nacht los. ${f(n.lohn)} Taler, Frist ${dstr(n.bis)}.</small><button data-rennt="nachts">Losfahren</button>`,[n.a,n.t],"Im Kontorbuch öffnen"));return z.join("")}
// Hinweis im Hafen
function rennBox(t){const o=regAn(),n=S.nacht?.o;let h="";if(t===REGT&&o&&!o.st&&regLaeuft())h+=`<div class="card"><b>Regatta um Bornholm</b><p>Die Boote der Häuser liegen bereit, Start ist bis zum ${dstr(o.bis)}.</p><div class="row">${o.w?"":'<button data-rennt="wette">Wetten</button>'}<button class="go" data-rennt="start">An die Startlinie</button></div></div>`;
 if(n&&t===n.t)h+=`<div class="card"><b>Der Hafen ist abgeriegelt</b><p>${n.ja?`Bei Tag nehmen die Boote von ${n.wer} fast alles weg: ${G[n.g][0]} bringt hier nur ein Viertel, und zu kaufen gibt es sie kaum. Bei Nacht kommst du von ${T[n.a][0]} aus durch.`:`${n.wer} lässt niemanden durch, der dem Rat helfen will.`}</p>${n.ja?"":'<div class="row"><button class="go" data-rennt="nacht">Der Rat bittet um Hilfe</button></div>'}</div>`;
 if(n?.ja&&t===n.a)h+=`<div class="card"><b>Bei Nacht nach ${T[n.t][0]}</b><p>Mit ${f(n.n)} Fass ${G[n.g][0]} in einem Schiff kannst du von hier los.</p><div class="row"><button class="go" data-rennt="nachts">Losfahren</button></div></div>`;return h}
// Karten unter „Lage“
function rennKarten(){const D=S.regatta,o=D?.o,l=D?.l,N=S.nacht,n=N?.o,mein=l?.platz?`${l.y} wurdest du ${l.platz}. in ${sekTx(l.zeit)}.`:l?`${l.y} gewann ${S.houses[l.reihe?.[0]]?.n||"ein anderes Haus"}.`:"";
 return`${o?`<h3>Regatta um Bornholm</h3><div class="card">${regListe(o)}${o.w?`<p>Deine Wette: ${f(o.w.geld)} Taler auf die ${o.L.find(b=>b.h===o.w.h)?.nm||"eigene Fahrt"}.</p>`:""}<div class="row">${!o.ja?'<button class="go" data-rennt="ein">Antworten</button>':o.ja>0&&regLaeuft()?'<button class="go" data-rennt="start">An die Startlinie</button>':`<button data-gzeig="${REGT}">${T[REGT][0]} zeigen</button>`}${o.st?"":`<button data-rennt="wette">${o.w?"Boote ansehen":"Wetten"}</button>`}${o.ja<0?'<button data-rennt="doch">Doch mitfahren</button>':""}</div></div>`:""}${n?`<h3>Bei Nacht durch die Blockade</h3><div class="card"><p>${n.wer} hat ${T[n.t][0]} abgeriegelt.</p>${nacListe(n)}<div class="row">${n.ja?`<button data-gzeig="${n.a}">${T[n.a][0]} zeigen</button><button class="go" data-rennt="nachts">Losfahren</button>`:'<button class="go" data-rennt="nacht">Antworten</button>'}</div></div>`:""}${D&&(D.n||l)||N&&N.n+N.l?`<p class="ph">${[mein&&`Regatta: ${mein}${D.s?` Siege: ${D.s}.`:""}${D.best?` Deine Bestzeit: ${sekTx(D.best)}.`:""}`,N&&N.n+N.l?`Blockaden: ${N.n}-mal bei Nacht durchgekommen${N.l?`, ${N.l}-mal hat die Stadt aufgegeben`:""}.`:""].filter(Boolean).join(" ")}</p>`:""}`}
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-rennt]");if(!b||b.disabled||$("ask").open)return;const k=b.dataset.rennt;if(k==="doch")return cmd("regattaJa",[1],r=>{toast(r);save();draw(true)});({ein:regFenster,start:regStart,wette:regWetten,nacht:nacFenster,nachts:nacStart})[k]?.()});
