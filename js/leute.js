// Leute und Tiere der Stadt: laufen zufällig von Feld zu Feld, bleiben stehen, lassen sich antippen.
// Eine Figur ist eine einzige Gruppe mit einem sichtbaren Bild. Was außerhalb des Bildes ist, ruht. Reine Anzeige: eigener Zufall, nichts in S.
const KZLEUTE=(()=>{
 const NS="http://www.w3.org/2000/svg",rnd=Math.random,one=a=>a[Math.floor(rnd()*a.length)],uni=(a,b)=>a+rnd()*(b-a);
 const DIRS=[[1,0],[0,1],[0,-1],[-1,0]];// im Bild wie lauf/<figur>_<0-3>: rechts unten, links unten, rechts oben, links oben. G.D: dieselben Schritte auf dem Plan
 const calmly=matchMedia("(prefers-reduced-motion:reduce)");
 let A=[],G=null,marks=null,acc=0,talk=null;
 const mk=(n,at)=>{const e=document.createElementNS(NS,n);for(const k in at)e.setAttribute(k,at[k]);return e};
 // Begehbar: Pflaster und Kai ohne Gebäude; Wild läuft über freies Gras
 function grid(t){const P=cityPlan(t),out=new Set(P.out.map(([i,j])=>i+","+j)),block=new Set(P.tow.map(p=>p.join()));
  if(has(t,4))for(const[i,j]of P.wall)if(!P.gates.some(([a,b])=>a===i&&b===j))block.add(i+","+j);
  const road=(i,j)=>j===P.mj&&(i<P.a||i>P.b)||i===P.mi&&j<P.c;
  return{t,P,D:DIRS.map(([a,b])=>isoNeben(P,0,0,a,b)),street:(i,j)=>{const c=P.g[i]?.[j];return!block.has(i+","+j)&&!!c&&!c.o&&(c.k==="pflaster"||c.k==="kai"&&Math.abs(i-P.mi)<=P.h)||road(i,j)&&i>P.a-8&&i<P.b+8&&j>P.c-8&&!c?.o},
   wild:(i,j)=>{const c=P.g[i]?.[j];return!out.has(i+","+j)&&j<P.Q-1&&!(c&&(c.o||c.k!=="gras"))&&!(i>=P.a-1&&i<=P.b+1&&j>=P.c-1)&&!road(i,j)}}}
 const cells=(f,P)=>{const o=[];for(let i=P.i0-6;i<P.i1+6;i++)for(let j=P.j0-6;j<P.WT;j++)if(f(i,j))o.push([i,j]);return o};
 // Bilder je Blickrichtung erst anlegen, wenn die Figur sich so dreht
 function face(a,d){if(a.d===d)return;if(a.views[a.d])a.views[a.d].g.style.display="none";a.d=d;let v=a.views[d];
  if(!v){const w=a.w,h=a.h,g=mk("g",{}),im=[];let src=s=>`img/stadt/lauf/${a.k}_${d}_${s}.webp`,flip=false;
   if(a.fa){const[b,,bk,fr]=a.fa,s0=bk==null?b:d<2?fr:bk;src=s=>`img/fauna/${String(s0+s).padStart(2,"0")}.webp`;flip=d%2===1}
   if(flip)g.setAttribute("transform","scale(-1 1)");
   for(let s=0;s<4;s++){const i=mk("image",{href:src(s),x:-w/2,y:-h,width:w,height:h,preserveAspectRatio:"xMidYMax meet"});if(s)i.style.display="none";g.append(i);im.push(i)}
   v=a.views[d]={g,im,s:0};a.el.insertBefore(g,a.hit)}
  v.g.style.display="";a.v=v}
 const frame=(a,s)=>{const v=a.v;if(!v||v.s===s)return;v.im[v.s].style.display="none";v.im[s].style.display="";v.s=s};
 function actor(o){const a={d:-1,views:{},s:0,wait:uni(0,2),...o,el:mk("g",{class:"akt hit","data-go":"leute"})};a.w=a.fa?a.fa[1]*(a.fa[2]?.95:1):30;a.h=a.fa?a.w:58;
  a.hit=mk("rect",{x:-a.w*.42,y:-a.h*(a.fa?.8:.95),width:a.w*.84,height:a.h*(a.fa?.8:.95),fill:"transparent"});a.el.append(a.hit);a.el.akt=a;return a}
 const okAt=(a,i,j)=>a.pen?Math.abs(i-a.pen[0])<=a.pen[2]&&Math.abs(j-a.pen[1])<=a.pen[2]:(a.zone==="wild"?G.wild(i,j)&&Math.hypot(i-a.home[0],j-a.home[1])<=2.6:G.street(i,j));
 // Nächstes Ziel: gern geradeaus, sonst abbiegen, umkehren nur in Sackgassen oder aus Laune
 function next(a){
  if(rnd()<(a.fa?.45:.13)){a.wait=a.fa?uni(1.5,6):uni(1,4.5);frame(a,0);if(a.fa&&rnd()<.4)face(a,one([0,1,2,3]));return}
  if(a.pen){for(let n=0;n<8;n++){const d=Math.floor(rnd()*4),l=uni(.1,.4),i=a.i+G.D[d][0]*l,j=a.j+G.D[d][1]*l;if(okAt(a,i,j)){a.to=[i,j];face(a,d);return}}a.wait=2;return}
  const ci=Math.round(a.i),cj=Math.round(a.j),can=[0,1,2,3].filter(d=>okAt(a,ci+G.D[d][0],cj+G.D[d][1]));if(!can.length){a.wait=3;return}
  const back=3-a.d,fwd=can.filter(d=>d!==back);let d=!fwd.length||rnd()<.06?one(can):can.includes(a.d)&&rnd()<.55?a.d:one(fwd);
  a.to=[ci+G.D[d][0],cj+G.D[d][1]];face(a,d)}
 // Tiefe: vor die erste Marke hängen, die weiter vorn liegt. Nur bei Wechsel anfassen
 function place(a){const P=G.P,x=isoX(P,a.i,a.j)+a.ox,y=isoY(P,a.i,a.j)+a.oy,z=Math.round(isoT(P,a.i,a.j))+1;a.x=x;a.y=y;
  a.el.setAttribute("transform",`translate(${x.toFixed(1)} ${y.toFixed(1)})`);if(a.z!==z||!a.el.isConnected){a.z=z;const m=marks[z];if(m)m.before(a.el)}}
 const wish=(t,P,street)=>({leute:Math.min(streetCrowd(t),Math.floor(street.length/3)),klein:3});
 // Nach jedem Neuzeichnen: vorhandene Figuren behalten, wenn ihr Platz noch frei ist, sonst neu verteilen
 function rebuilt(){if(cityOn<0)return;const t=cityOn,old=G&&G.t===t?A:[];G=grid(t);const P=G.P;marks={};for(const e of tsv.querySelectorAll(".kzz"))marks[e.dataset.z]=e;
  const street=cells(G.street,P),town=street.filter(([i,j])=>i>=P.a&&i<=P.b&&j>=P.c),W=wish(t,P,street);if(!town.length)return A=[];
  A=old.filter(a=>okAt(a,a.pen?a.i:Math.round(a.i),a.pen?a.j:Math.round(a.j)));for(const a of A){a.z=null;if(a.to&&!okAt(a,...a.to))a.to=null}
  const n=k=>A.filter(a=>a.sort===k).length,add=(sort,o)=>{const a=actor({sort,...o});A.push(a);face(a,Math.floor(rnd()*4))},at=l=>{const[i,j]=one(l);return{i,j,home:[i,j]}},off=()=>({ox:uni(-13,13),oy:uni(-2,14)});
  A=A.filter((a,q)=>a.sort!=="leute"||A.slice(0,q).filter(b=>b.sort==="leute").length<W.leute);
  for(let k=n("leute");k<W.leute;k++)add("leute",{k:one(WALKERS),zone:"street",v0:uni(.2,.31),...at(rnd()<.9?town:street),...off()});
  for(let k=n("klein");k<W.klein;k++){const f=one(["huhn","hahn","taube","huhn","hund","katze"]);add("klein",{k:f,fa:FA[f],zone:"street",v0:uni(.14,.24),...at(town),...off()})}
  // Vieh auf Weiden und Höfen bleibt im Zaun
  const pens=[...P.out,...P.objs.filter(o=>o.lot==null&&/^land\//.test(o.img||"")).map(o=>[o.i,o.j,o.img])];let far=0;
  for(const[i,j,img]of pens){const f=/schafe/.test(img)?["schaf",4]:/kuehe/.test(img)?["kuh",2]:/land\/hof/.test(img)?[one(["schwein","huhn","hahn","ziege","esel","pferd"]),2]:null;if(!f)continue;const id="w"+i+","+j,hof=/hof/.test(img);
   for(let k=n(id);k<f[1]&&far<90;k++,far++){const r=hof?.12:.3,b=[...isoNeben(P,i,j,hof?.3:0,hof?.3:0),r];add(id,{k:f[0],fa:FA[f[0]],pen:b,i:b[0]+uni(-r,r),j:b[1]+uni(-r,r),ox:0,oy:hof?4:TH*.06,v0:uni(.05,.1)})}}
  const wood=P.out.filter(([,,img])=>/^baum\/|birken|holz|fels/.test(img)),free=cells(G.wild,P).filter(([i,j])=>wood.some(([a,b])=>Math.abs(a-i)+Math.abs(b-j)===1)),kinds=snowy()?["elch","ren","wolf","hirsch","reh","fuchs","hase","keiler"]:["elch","wolf","keiler","hirsch","reh","reh","fuchs","fuchs","hase","hase","baer"];
  if(free.length)for(let k=n("wild");k<7;k++){const f=one(kinds);add("wild",{k:f,fa:FA[f],zone:"wild",v0:uni(.16,.34),...at(free),...off()})}
  for(const a of A)place(a)}
 const seen=a=>a.x>CV.x-60&&a.x<CV.x+vbW()+60&&a.y>CV.y-30&&a.y<CV.y+vbH()+80;
 function move(a,dt){if(talk&&talk.a===a)return;if(a.wait>0){a.wait-=dt;return}if(!a.to){next(a);if(!a.to)return}
  const di=a.to[0]-a.i,dj=a.to[1]-a.j,l=Math.hypot(di,dj),st=a.v0*dt/(G.P.um&&dj&&Math.max(a.j,a.to[1])>G.P.Q-1?1+KB:1);// quer über den breiten Kai ist der Weg länger
  if(l<=st){[a.i,a.j]=a.to;a.to=null}else{a.i+=di/l*st;a.j+=dj/l*st}
  a.s+=dt*(a.fa?5:4.6)*(a.pen?.75:1);frame(a,Math.floor(a.s)%4);place(a)}
 function step(dt){if(cityOn<0||!A.length||document.hidden)return;bubblePos();if(calmly.matches||tsv.classList.contains("moving"))return;
  acc+=Math.min(.2,dt);if(acc<.032)return;const d=acc;acc=0;for(const a of A)if(seen(a))move(a,d)}
 // Sprechblase über der Figur
 function bubblePos(){if(!talk)return;const{a,el}=talk;if(performance.now()>talk.end||!a.el.isConnected||cityOn<0){el.remove();talk=null;a.wait=Math.max(a.wait||0,.6);return}
  const k=CV.base*CV.z,x=(a.x-CV.x)*k,y=(a.y-a.h-CV.y)*k,w=el.offsetWidth,W=$("town").clientWidth;el.style.transform=`translate(${clamp(x-w/2,6,Math.max(6,W-w-6)).toFixed(1)}px,${Math.max(6,y-el.offsetHeight-8).toFixed(1)}px)`}
 function say(a,txt){talk?.el.remove();const el=document.createElement("div");el.className="blase";el.textContent=txt;$("town").append(el);talk={a,el,end:performance.now()+2600+txt.length*45};bubblePos()}
 function tap(el){const a=el.akt;if(!a)return;if(a.fa){tierlaut(a.k);say(a,LAUT[a.k]||"…");return}say(a,leuteSpruch(cityOn,a.k))}
 function leave(){A=[];G=null;marks=null;talk?.el.remove();talk=null}
 return{rebuilt,step,tap,leave,list:()=>A}})();

const LAUT={huhn:"Gack gack gack!",hahn:"Kikerikiii!",taube:"Gurr, gurr …",hund:"Wuff! Wuff!",katze:"Miau!",schaf:"Mäh!",kuh:"Muuuh!",schwein:"Oink, oink!",ziege:"Meck meck!",pferd:"Wiehiehie!",esel:"I-aah! I-aah!",elch:"Mööörh …",ren:"Grrmpf …",hirsch:"Röhr!",reh:"Fiep!",fuchs:"Käff!",hase:"Fiep …",wolf:"Auuuuh!",baer:"Brumm …",keiler:"Grunz!"};
// Was die Leute über dich sagen: nach Ansehen in der Stadt, dazu Amt, Ächtung und was gerade fehlt
const SPRUCH={
 acht:["Da! Der Geächtete! Holt die Wache!","Dass du dich hierher traust …","Mit dir rede ich nicht. Du bist geächtet!","Weg da, bevor der Vogt dich sieht."],
 fremd:["Kennen wir uns? Dein Gesicht sagt mir nichts.","Noch ein Krämer am Kai. Und wer bist du?","Nie von dir gehört. Handelst du mit Fisch?","Pass auf deinen Beutel auf, Fremder.","Ein Neuer? Na, mal sehen, wie lange du bleibst."],
 kennt:["Ach, du bist der mit dem Schiff im Hafen.","Man hört deinen Namen jetzt öfter.","Deine Preise sind … na ja, geht so.","Einen guten Tag. Bringst du heute was Brauchbares?"],
 gut:["Guten Tag! Mit dir handelt man gern.","Mein Schwager sagt, auf dein Wort ist Verlass.","Seit du hier handelst, ist der Markt voller.","Gott mit dir, Kaufmann! Und mit deinen Schiffen."],
 lieb:["Da bist du ja! Die ganze Gasse spricht von dir.","Ohne dich hätten wir im Winter gehungert.","Du solltest Bürgermeister werden, sage ich immer!","Meine Kinder spielen dich am Brunnen nach.","Für dich gibt es beim Bäcker immer ein Brot umsonst!"],
 chef:["Herr Bürgermeister! Welche Ehre.","Bürgermeister, die Straße vor meinem Haus …","Gut regiert, Herr Bürgermeister. Aber die Steuern!","Platz da, der Bürgermeister kommt!"],
 schlecht:["Dir kauf ich nichts mehr ab.","Halsabschneider!","Nach allem, was man über dich hört … geh weiter."]};
function leuteSpruch(t,k){const r=S.rep[t];const pick3=a=>a[Math.floor(Math.random()*a.length)];
 if(banned(t))return pick3(SPRUCH.acht);
 const need=T[t][4].filter(g=>S.stock[t][g]<baseT(t,g)*.35);
 if(need.length&&Math.random()<.35){const g=pick3(need);return pick3([`${G[g][0]} ist kaum noch zu kriegen.`,`Weißt du, wo man noch ${G[g][0]} bekommt?`])}
 if(mayor(t)&&Math.random()<.6)return pick3(SPRUCH.chef);
 if(k==="matrose"&&Math.random()<.3)return pick3(["Hast du Platz auf deinem Schiff? Ich kann anpacken.","Drei Wochen Nebel. Und dann der Zwieback!"]);
 return pick3(r<0?SPRUCH.schlecht:r<5?SPRUCH.fremd:r<15?SPRUCH.kennt:r<50?SPRUCH.gut:SPRUCH.lieb)}

// Tierlaute ohne Dateien: kurze Klänge aus Schwingkreisen. Jede Zeile: [Start s, Dauer s, Welle, Tonhöhen, Lautstärke, Filter Hz, Güte, Zittern Hz, Zittertiefe]
const LAUTE={
 huhn:[[0,.09,"sawtooth",[420,520,380],.5,1300,3],[.16,.08,"sawtooth",[430,520,390],.5,1300,3],[.31,.08,"sawtooth",[430,540,390],.5,1400,3],[.46,.24,"sawtooth",[460,760,520],.7,1600,3]],
 hahn:[[0,.16,"sawtooth",[520,700],.6,1700,3],[.18,.12,"sawtooth",[700,760],.6,1800,3],[.32,.2,"sawtooth",[640,900],.7,2000,3],[.54,.8,"sawtooth",[900,1020,960,560],.8,2000,3,9,.12]],
 taube:[[0,.5,"sine",[300,360,310],.7,900,1,22,.6],[.62,.7,"sine",[300,390,290],.7,900,1,22,.6]],
 hund:[[0,.16,"sawtooth",[260,420,180],.9,900,2,60,.4],[.3,.18,"sawtooth",[250,400,170],1,900,2,60,.4]],
 katze:[[0,.75,"sawtooth",[520,820,760,430],.45,1500,4,7,.1]],
 schaf:[[0,.85,"sawtooth",[330,300,290,270],.7,1050,4,13,.65]],ziege:[[0,.7,"sawtooth",[480,450,430,380],.6,1500,4,17,.7]],
 kuh:[[0,1.6,"sawtooth",[115,150,158,140,105],1,520,3,5,.08]],
 schwein:[[0,.18,"sawtooth",[95,140,90],1,700,2,45,.8],[.27,.16,"sawtooth",[100,150,90],1,750,2,45,.8],[.52,.24,"sawtooth",[105,170,85],1,800,2,42,.8]],
 keiler:[[0,.3,"sawtooth",[75,105,65],1,520,2,38,.8],[.42,.4,"sawtooth",[80,115,60],1,520,2,34,.8]],
 pferd:[[0,1.25,"sawtooth",[900,1050,820,560,330],.5,1500,3,14,.55]],
 esel:[[0,.38,"sawtooth",[620,700],.55,1500,4,28,.4],[.42,.5,"sawtooth",[230,190],.9,800,3,24,.5],[1.02,.34,"sawtooth",[620,690],.5,1500,4,28,.4],[1.38,.55,"sawtooth",[225,180],.9,800,3,24,.5]],
 hirsch:[[0,1.5,"sawtooth",[90,165,175,120,75],1,480,3,26,.35]],elch:[[0,1.2,"sawtooth",[140,190,170,110],.9,560,3,18,.3]],ren:[[0,.35,"sawtooth",[110,130,90],1,500,2,32,.7],[.5,.35,"sawtooth",[110,130,85],1,500,2,32,.7]],
 reh:[[0,.22,"sine",[1500,1900,1400],.4,3000,1]],hase:[[0,.12,"sine",[1700,2100],.3,3500,1],[.2,.12,"sine",[1700,2000],.3,3500,1]],
 fuchs:[[0,.14,"sawtooth",[520,820,420],.7,1500,2,70,.4],[.28,.14,"sawtooth",[520,840,420],.7,1500,2,70,.4],[.56,.16,"sawtooth",[540,860,400],.7,1500,2,70,.4]],
 wolf:[[0,2.2,"triangle",[330,560,590,570,400],.8,1300,2,5,.08]],baer:[[0,1.1,"sawtooth",[62,85,78,55],1,340,2,24,.6]]};
let lautCtx=null;
function lautBau(ac,k,ziel,t0=0){for(const[st,du,typ,hz,vol,ff,q,zh,zt]of LAUTE[k]||[]){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),a=t0+st;
  o.type=typ;hz.forEach((h,i)=>i?o.frequency.linearRampToValueAtTime(h,a+du*i/(hz.length-1)):o.frequency.setValueAtTime(h,a));f.type="bandpass";f.frequency.value=ff;f.Q.value=q*.5;
  g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(vol,a+Math.min(.05,du*.25));g.gain.setValueAtTime(vol,a+du*.6);g.gain.linearRampToValueAtTime(0,a+du);
  let out=f;if(zh){const z=ac.createOscillator(),zg=ac.createGain(),am=ac.createGain();z.frequency.value=zh;zg.gain.value=zt/2;am.gain.value=1-zt/2;z.connect(zg).connect(am.gain);f.connect(am);out=am;z.start(a);z.stop(a+du+.05)}
  o.connect(f);out.connect(g);g.connect(ziel);o.start(a);o.stop(a+du+.05)}}
function tierlaut(k){if(muted()||!VOL.fx||!LAUTE[k])return;const now=performance.now();if(now-(sndLast.tier||0)<250)return;sndLast.tier=now;
 try{lautCtx??=new(window.AudioContext||window.webkitAudioContext);lautCtx.resume?.();const g=lautCtx.createGain();g.gain.value=Math.min(1,VOL.fx*.9);g.connect(lautCtx.destination);lautBau(lautCtx,k,g,lautCtx.currentTime+.02)}catch{}}
