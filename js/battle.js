// Seegefecht zum selbst Steuern: Wind, Breitseiten, Entern. Ergebnis geht an die Regeln in logic.js.
/* Seegefecht */
let war=null;
// Fahrten ohne Gefecht (rennenui.js: Regatta, Nachtfahrt) nutzen Steuerung, Wind und Bild von hier und hängen sich mit eigenen Teilen ein:
// auf Aufstellung, ort Stadt am oberen Rand, inseln, nebel, name, msg, takt je Schritt (auch das Ende), wasser, unten und oben Zeichnen (unter den Inseln, unter den Schiffen, darüber), sicht Kamera, kopf Anzeige, karte Übersicht, ab Frage beim Abbrechen, fertig Ergebnis. Einheiten mit u.ki steuern sich selbst
const SONDER={};
// Große See: wer fliehen will, muss weit segeln. AGR: so weit außerhalb liegt der Rand, wer sie überquert, ist aus dem Gefecht
const AW=5200,AH=3600,AGR=60,BALL=300;
// Piraten halten im Gefecht mehr aus und treffen härter, je stärker dein Verband ist (sonst gewinnt ein Kriegsschiff immer)
const PIREDGE=.35,PIRTOUGH=1.1,NESTT=1.3,NESTD=1.15;
// Stadttürme je Stufe: Geschütze (Reihenfolge wie WPN) und Zähigkeit. Wenige Türme, dafür ist jeder ein Brocken
const TURMW={1:[[0,2,1,0,0],1.6],2:[[0,3,1,0,1],2.4],3:[[0,4,2,0,2],3.3]};
// Gegner zielen sichtbar: So lange vorher steht fest, wohin die Salve geht. Wer dann Kurs oder Tempo ändert, weicht aus.
const AIMT=.9;
// So viele Sekunden dreht ein frontal erwischter Gegner nur mit WENDEF seiner Wendigkeit
const WENDE=7,WENDEF=.3;
// Einheit im Gefecht aus einem Schiff, Piraten, Händler oder einer Batterie
function unitOf(x,side,o={}){const k=x.k??1,K=KINDS[k];return{x:0,y:0,a:0,v:0,side,ref:x,k,name:x.name||K[0],hp:x.hp??100,tough:tough(x),pool:60+K[1]*.3+K[7]*5,arms:WPN.map((_,i)=>x.arms?.[i]??(i===1?x.guns||0:0)),crew:x.crew??10,knives:x.knives??(x.pir||side===1&&S.pir?.includes(x)?Math.round((x.crew||10)*PKNIFE):0),min:K[5],
 spd:(x.spd||K[2]*npcSpdF(x))*loadF(x),turn:1.9/(.7+K[1]/220),rl:[NOARMS(),NOARMS()],burn:0,slow:0,len:30+K[1]/6,wid:11+K[1]/25,glow:Math.min(100,plus(x)),col:K[4],sail:1,steer:0,dead:0,gone:false,still:false,...o}}
function battery(x,y,arms,name){return{x,y,a:0,v:0,side:1,still:true,name,hp:100,tough:1.4,pool:90,arms,crew:20,min:0,rl:[NOARMS(),NOARMS()],burn:0,slow:0,len:30,wid:30,dead:0,gone:false,glow:0}}

function startBattle(kind,s,foe,kurs){speed=.1;const X=SONDER[kind],L=foe?.exp?xKampfer(xruns().find(c=>c.id===foe.exp)):X?[s]:kind==="wehr"?[s,...flotSchiffe(foe.flot.t).filter(x=>x!==s)].slice(0,FLOTMAX):[s,...flock(s)],ort=kind==="stadt"?foe:kind==="wehr"?foe.flot.t:X?.ort?X.ort(foe):null;mpWar(true,s,L);if(MP.on&&foe&&typeof foe==="object")foe.fight=(MP.pl||0)+1;const us=L.map((m,i)=>Object.assign(unitOf(m,0),{x:420-i*60,y:560+i*90,a:0,me:i===0}));let them=[],land=null,schr=0;bucht=ort!=null?stadtBucht(ort):kind==="nest"?nestBucht(foe):()=>0;
 const edge=kind==="vorstoss"?1:1+PIREDGE*clamp((fleetStr(s)-40)/160,0,1);const pirs=(foe,x0=1150)=>{const n=foe.n||1,part=(a,i)=>a.map(c=>Math.floor(c/n)+(i<c%n?1:0));return Array.from({length:n},(_,i)=>{const u=Object.assign(unitOf(foe,1),{x:x0+i*70,y:540+(i%2?-1:1)*i*110,a:Math.PI,pir:true,brave:R()<.5});if(i){u.ref={k:foe.k,arms:part(foe.arms,i),crew:Math.round(foe.crew/n),hp:foe.hp};u.name=foe.name+" ("+(i+1)+")";u.k=foe.k??1}u.arms=WPN.map((_,j)=>part(foe.arms,i)[j]||0);u.crew=Math.max(4,Math.round(foe.crew/n));u.knives=Math.round(u.crew*PKNIFE);u.tough*=edge*PIRTOUGH;u.df=edge*PIRTOUGH;return u})};
 // Gekaperte eigene Schiffe fahren beim Piraten mit (kid = Schiffs-id)
 if(kind==="pirat")them=[...pirs(foe),...kaptOf(foe).map((e,i)=>Object.assign(unitOf(e.s,1),{x:1240+i*70,y:540+(i%2?1:-1)*(170+i*60),a:Math.PI,pir:true,brave:R()<.5,kid:e.s.id,knives:Math.round(e.s.crew*PKNIFE)}))];
 // Überfall auf das Schatzschiff (geleit.js): Es flieht nach links, und die Angreifer sind hinter ihm her
 if(kind==="pirat"&&foe.tru)us.push(Object.assign(unitOf({k:7,name:truheAn()?.nm||"Hulk",arms:NOARMS(),crew:KINDS[7][5],hp:100},0),{x:520,y:660,a:Math.PI,ally:true}));
 // Der Vorstoß: drei Piraten weit rechts, zwei Händler der Hanse in der Mitte fliehen nach links aus dem Bild
 if(kind==="vorstoss"){them=pirs(foe,1300);for(const [i,k,nm] of [[0,7,"Hulk Margarethe"],[1,1,"Kogge Anna"]])us.push(Object.assign(unitOf({k,name:nm,arms:NOARMS(),crew:KINDS[k][5],hp:100},0),{x:640+i*40,y:470+i*200,a:Math.PI,ally:true}))}
 if(kind==="handel")them=[Object.assign(unitOf(foe,1),{x:980,y:540,a:Math.PI,flee:true}),...(foe.esc||[]).map((e,i,a)=>Object.assign(unitOf({...e,name:e.cargo?"Frachter":"Begleitschiff",hp:100-(e.dmg||0)},1),{ei:i,x:910,y:400+i*(a.length>2?220:280),a:Math.PI,flee:!!e.cargo})).map(u=>{if(u.flee)u.spd*=loadF(foe);return u})];
 // Korsaren auf einer Expedition (korsarui.js): jedes Schiff mit eigener Bauart, vorn manchmal ein fremdes
 if(kind==="korsar")them=korsarUnits(foe);
 // Duell: ihre Schiffe stehen in einer Reihe, entern auch und fliehen erst, wenn sie fast sinken
 if(kind==="duell")them=foe.L.map((e,i)=>Object.assign(unitOf(e,1),{x:1080+i*70,y:540+(i%2?-1:1)*Math.ceil(i/2)*115,a:Math.PI,duell:true,brave:R()<.6,knives:Math.round(e.crew*PKNIFE*.6)}));
 // Versteck: vier Türme und Schanzen mit je vier Geschützen, zwei auf den Landzungen, zwei am Strand. So zäh und wuchtig, wie das Versteck stark ist, dazu ein bis drei Wachschiffe, die auch entern
 if(kind==="nest"){land=KUESTE;const klein=foe.lager,PL=NESTPL[klein?2:nestBurg(foe)?1:0],nb=PL.length,q=(pstr(foe)/nb/80)**.75,G=foe.arms.flatMap((c,i)=>Array(c).fill(i));them=PL.map(([d,tief,bau,name],i)=>{const a=NOARMS();for(let k=0;k<4&&G.length;k++)a[G[Math.floor((i*4+k+.5)/(nb*4)*G.length)]]++;return Object.assign(battery(NESTM+d,KUESTE+bucht(NESTM+d)-tief,a,name),{bau,tief,fest:true,tough:NESTT*q,df:NESTD*q})});
  // Räuberlager: zwei Boote, die sofort herauskommen
  const g=klein?2:foe.crew>200?3:foe.crew>90?2:foe.crew>30?1:0,cr=klein?clamp(Math.round(foe.crew*.35),5,14):Math.round(Math.min(60,foe.crew*.4/Math.max(1,g)));for(let i=0;i<g;i++)them.push(Object.assign(unitOf({k:klein?0:cr>30?8:6,arms:kit(cr*.5,klein?4:8),crew:cr,q:0},1),{x:900+i*160,y:380+(i%2)*110,a:Math.PI,name:klein?["Räuberboot","Zweites Boot"][i]:g>1?"Wachschiff "+(i+1):"Wachschiff",pir:true,brave:R()<.6,knives:Math.round(cr*PKNIFE)}))}
 // Stadt: es stehen genau die Türme da, die man auch in der Stadt sieht, beschossene mit dem Schaden vom letzten Mal. tief: so weit hinter dem Ufer, so viel weiter wird von und nach dort geschossen
 // Bei „wehr“ stehen Türme und Stadtwache auf deiner Seite, sie kämpfen selbständig (ally). Die Flotte kommt von See herein
 if(ort!=null&&!X){land=160;const t=ort,mit=kind==="wehr";
  for(const q of stadtTuerme(t)){const[a,z]=TURMW[q.st],m=kasLeer(t)?.6:1;them.push(Object.assign(battery(q.x,q.y,WPN.map((_,i)=>a[i]||0),turmName(t,q.k)),{turm:q.k,st:q.st,bau:"t"+q.st,tief:q.tief,fest:true,tough:z,df:m,hp:Math.max(5,Math.round(turmHp(S.tow[t],q.k)*100)),...(mit?{side:0,ally:true}:{})}))}
  for(let i=0;i<guardN(t);i++)them.push(Object.assign(unitOf(guard(t),mit?0:1),{x:1150-i*130,y:480+i*130,a:Math.PI,...(i?{name:"Wachschiff "+(i+1)}:{}),...(mit?{ally:true,wache:true,x:1010+i*140,y:120+i*30,a:Math.PI*.4}:{})}));
  if(mit){us.forEach((u,i)=>Object.assign(u,{x:560+(i%3)*115-Math.floor(i/3)*40,y:110+(i%3)*22+Math.floor(i/3)*120,a:Math.PI*.4}));them.push(...pirs(foe).map((u,i,A)=>Object.assign(u,{x:800+(i-(A.length-1)/2)*190,y:1180+Math.abs(i-(A.length-1)/2)*85,a:-Math.PI/2,brave:R()<.2})))}}
 if(X){if(ort!=null){land=SY;schr=kSchr(ort)}them=X.auf(us,s,foe,land,schr)||[]}
 else if(ort!=null){schr=kSchr(ort);const re=schr<0,w=Math.atan(.5),cs=Math.cos(w),sn=Math.sin(w);land=SY;for(const u of[...us,...them]){if(u.fest)continue;const x=u.x-800,y=u.y-160+(u.side||kind==="wehr"?0:230)+(kind==="wehr"?160:0);u.x=AW/2+x*cs-y*sn;u.y=SY+x*sn+y*cs;u.a+=w;if(re){u.x=AW-u.x;u.a=Math.PI-u.a}if(kind==="wehr"&&!u.side){u.hx=u.x;u.hy=u.y}}}
 else{const dx=kind==="vorstoss"?800:(AW-1600)/2,dy=land?KUESTE+90:(AH-1100)/2;for(const u of[...us,...them])if(!u.fest){u.x+=dx-(land&&!u.side?150:0);u.y+=dy;if(land&&!u.side){u.y+=130;u.a=-.3}}}
 // Eingeholt: Lage und Kurs wie auf der Seekarte, beide mit Fahrt. Wer frontal erwischt wird, dreht anfangs nur schwer (u.traeg Sekunden)
 if(kurs&&(kind==="pirat"||kind==="handel")){const[b,f]=kurs,cx=AW/2-50,cy=AH/2,c=Math.cos(b),n=Math.sin(b),v=Math.max(0,frontal(kurs));for(const u of[...us,...them]){const x=u.x-cx,y=u.y-cy;u.x=cx+x*c-y*n;u.y=cy+x*n+y*c;u.a=u.side?f:b;u.v=70*u.spd*wf(u.a)*.7;if(u.side)u.traeg=WENDE*v}}
 war={kind,s,foe,ort,sn:foe?.exp?foe.sn:here(s)[1]<950?[10,11,0,1,2,3].includes(month()):season()===3,units:[...us,...them],treib:[],isles:X?.inseln?X.inseln([...us,...them],land,schr):isles(land,[...us,...them],schr,foe?.baum),fog:X?.nebel?X.nebel([...us,...them],land,schr):fogs(land,[...us,...them],schr),balls:[],fx:[],t:0,land,schr,kueste:null,msg:X?X.msg(foe):kind==="vorstoss"?"Bring die Händler nach links aus dem Bild. Schick ein schnelles Schiff vor!":foe?.tru?"Halt sie vom Schatzschiff fern, es flieht nach links!":kurs?kursTx(kurs):kind==="stadt"&&them.some(u=>u.turm!=null)?"Türme schießen weit und hart. Was du zerstörst, bleibt zerstört, auch wenn du abdrehst.":kind==="nest"?foe.lager?"Erst die beiden Boote, dann die Schanze am Strand.":"Nimm dir erst einen Turm auf den Landzungen vor, dann die Bucht.":kind==="duell"?"Ein Duell nach Regeln: Wer abdreht oder untergeht, hat verloren.":kind==="korsar"?foe.boss>=0?"Das fremde Schiff führt sie an. Enterst du es, gehört es dir!":"Korsaren! Was du enterst, gehört dir.":kind==="wehr"?them.some(u=>u.turm!=null)?"Bleib in Reichweite deiner Türme, sie schießen weit und hart.":"Ohne Türme steht hier nur die Stadtwache mit dir.":"Schiff ziehen oder Wasser wählen. Selbst feuern.",keys:{},auto:false,over:null,zm:1,sel:null,ord:"a",first:null};
 if(land)war.kueste=ort!=null?stadtKueste(ort):kueste(foe);// erst jetzt, die Uferlinie steht in war
 $("war").hidden=false;$("war").classList.toggle("wfahrt",!!X);$("war").classList.toggle("wohneauto",!!X?.selbst);$("warname").textContent=X?X.name(foe):kind==="stadt"?`Überfall auf ${T[foe][0]}`:kind==="wehr"?`Verteidigung von ${T[ort][0]}`:kind==="nest"?`Angriff auf ${foe.name}`:kind==="handel"?"Kaperfahrt":kind==="vorstoss"?"Der Vorstoß":kind==="duell"?`Duell gegen ${S.houses[foe.h].n}`:`Gefecht gegen ${foe.name}`;
 if(X)$("wlicht").hidden=true;else spAuf();
 war.contacts=new Set();war.points=new Map();warQNeu();wsize();warT0=performance.now();requestAnimationFrame(wframe)}
// Uferlinie an der Stelle x: vor Verstecken waagrecht (schr 0), vor Städten schräg wie in der Stadtansicht. bucht(x) legt je Gefecht Buchten und Landzungen dazu (kueste.js)
let bucht=()=>0;
const ufer=(x,l=war.land,s=war.schr)=>l?l+(s||0)*(x-AW/2)+bucht(x):0;
// So viel weiter fliegen Kugeln zu und von Türmen, die hinter dem Ufer in der Stadt stehen
const fern=(u,t)=>(u.tief||0)+(t?.tief||0);
// Kleine Inseln: Deckung vor Kugeln, Hindernis zum Umfahren. Auflaufen bremst und kostet Rumpf. sh: Form, tr: Bäume, fe: Felsen
function isles(land,units,schr,H=["kiefer","birke","fichte","eiche","busch"]){const L=[],n=7+Math.floor(R()*8);for(let k=0;k<400&&L.length<n;k++){const r=38+R()*48,x=430+R()*(AW-860),top=ufer(x,land,schr)+(schr?270:land&&Math.abs(x-NESTM)<950?620:210),y=top+R()*(AH-top-150);
  if(L.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+r+170)||units.some(u=>Math.hypot(u.x-x,u.y-y)<r+150))continue;
  const sh=Array.from({length:12},()=>.82+R()*.3),tr=Array.from({length:Math.floor(r/30)},()=>[R()*6.283,R()*.5,pick(H)]),fe=Array.from({length:Math.floor(R()*3.4)},()=>[R()*6.283,.35+R()*.6,.4+R()*.5]);L.push({x,y,r,sh,tr,fe})}return L}
// Nebelbänke: wer drin steckt, ist aus der Ferne unsichtbar. Sie ziehen langsam mit dem Wind.
function fogs(land,units=[],schr){const n=R()<.25?0:2+Math.floor(R()*7),L=[];for(let k=0;k<60&&L.length<n;k++){const x=350+R()*(AW-700),l=ufer(x,land,schr),y=l+200+R()*(AH-l-350);if(units.some(u=>Math.hypot(u.x-x,u.y-y)<420))continue;L.push({x,y,r:120+R()*90,p:Array.from({length:4},()=>[R()*6.283,.3+R()*.6,.5+R()*.4])})}return L}
const inFog=u=>war.fog.some(f=>Math.hypot(u.x-f.x,u.y-f.y)<f.r*.9);
const seen=(u,by)=>war.sp?spSieht(u,by):!inFog(u)||Math.hypot(u.x-by.x,u.y-by.y)<140;
const windWord=a=>{const w=wf(a);return w>.82?["Rückenwind","#7bd88f"]:w>.55?["Halber Wind","#f0d35a"]:["Gegenwind","#ff7a6b"]};
const isleR=(o,a)=>{const N=o.sh.length,k=(a/6.2832*N%N+N)%N,i=Math.floor(k)%N,f=(1-Math.cos((k-i)*Math.PI))/2;return o.r*(o.sh[i]*(1-f)+o.sh[(i+1)%N]*f)};
const inIsle=(x,y,pad=0)=>war.isles.find(o=>Math.hypot(x-o.x,y-o.y)<isleR(o,Math.atan2(y-o.y,x-o.x))+pad);
const me=()=>war.units.find(u=>u.me);
const alive=u=>!u.dead&&!u.gone;
// Windfaktor: Rückenwind 1, Gegenwind 0,35
const wf=a=>.35+.65*(1+Math.cos(a-wW()))/2;
// Größte Entfernung, aus der mindestens 60 % der Feuerkraft trifft
function wirkt(u){const k=u.arms.map((n,i)=>n*WPN[i][4]/WPN[i][5]),ges=sum(k);if(!ges)return 60;return WPN.map(w=>w[3]).sort((a,b)=>b-a).find(r=>sum(k.filter((_,i)=>WPN[i][3]>=r))>=ges*.6)}
// Verteidigung: Stadtwache und Auto warten vor den Türmen (hx, hy), bis die Piraten in Reichweite kommen, statt ihnen allein entgegenzufahren
const wehrNah=()=>war.nah||=war.t>80||war.units.some(o=>!o.side&&alive(o)&&war.units.some(f=>f.side&&alive(f)&&Math.hypot(f.x-o.x,f.y-o.y)<430+fern(o,f)));
// Entfernung zu einem Ziel. Beim Überfall auf ein Schatzschiff zieht es die Angreifer zuerst dorthin
const beute=(u,o)=>Math.hypot(o.x-u.x,o.y-u.y)*(o.ally&&u.side&&war.foe?.tru?.45:1);
/* Kaperfahrt: Die Wachen kämpfen, die Frachter fliehen. Stürzen sich alle auf die nächste Wache, ist die Beute weg. Darum teilen sich die eigenen Schiffe auf (auf „Auto“ alle, sonst die Begleiter mit „Angriff“):
   Die langsamen halten die Wachen auf, bis es reicht, die schnellen holen sich je einen Frachter, den sie vor dem Rand noch einholen. Neu verteilt wird jede Sekunde (war.jz) */
const fahrtU=u=>u.spd*(u.slow?.45:1)*Math.max(u.side?.18:.4,hpF(u.hp))*(u.crew>=u.min?1:.6);
function jagdTeil(){const m=new Map(),da=war.units.filter(alive),kr=o=>melee(o)+2*sum(o.arms),L=da.filter(o=>!o.side&&!o.ally&&!o.mel&&o.hp>=22&&!o.tgt&&(war.auto||o!==sel()||o.ord)&&"ae".includes(ordOf(o))).sort((a,b)=>fahrtU(a)-fahrtU(b)),
  W=da.filter(o=>o.side&&!o.flee&&!o.still&&!o.mel),F=da.filter(o=>o.side&&o.flee&&!o.mel&&L.some(u=>seen(o,u)));
  // So viele bleiben bei den Wachen. Bei klarer Übermacht jagt mindestens das schnellste
  let n=0,k=0;const soll=sum(W.map(kr))*1.3;while(n<L.length&&k<soll)k+=kr(L[n++]);if(n===L.length&&n&&k>soll*1.5)n--;
  const P=[];for(const u of L.slice(n))for(const o of F){const d=Math.hypot(o.x-u.x,o.y-u.y),v=fahrtU(u)-fahrtU(o)*o.sail,raus=(Math.min(o.x,AW-o.x,AH-o.y,war.land?1e9:o.y)+AGR)/(fahrtU(o)*55),t=Math.max(0,d-70)/(55*Math.max(.02,v));if(t<raus||d<260)P.push([t,u,o])}
  P.sort((a,b)=>a[0]-b[0]);const weg=new Set();for(const doppelt of[0,1])for(const[,u,o]of P)if(!m.has(u)&&(doppelt||!weg.has(o))){m.set(u,o);weg.add(o)}
  return m}
/* Ein Zug bleibt zusammen: Solange eine Wache kämpft, halten sich die Frachter hinter ihr und schießen mit. Einzeln fliehen sie erst ohne Wachen, schwer getroffen oder wenn ein stärkerer Gegner längsseits kommt.
   Ohne Wache in der Nähe ergibt sich, wer schon Treffer hat und einen viel stärkeren Gegner dicht neben sich sieht */
function zugHalt(u,t,d,dt){const F=war.units.filter(o=>o.side&&alive(o)),W=F.filter(o=>!o.flee&&!o.still&&o.hp>=22).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y)),g=W[0];
 if(d<230&&u.hp<70&&!u.mel&&melee(t)>=wehrt(u)*1.6&&!(g&&Math.hypot(g.x-u.x,g.y-u.y)<420)&&R()<dt*(u.hp<40?.45:.15)){u.gone=u.taken=true;sfx("board");war.msg=`${u.name} streicht die Flagge und ergibt sich der ${t.name}!`;war.fx.push({x:u.x,y:u.y-30,t:0,k:"shout",s:"Wir ergeben uns!"});return true}
 if(!g||u.hp<45||d<170&&melee(t)>wehrt(u))return false;
 const L=F.filter(o=>o.flee),i=L.indexOf(u)-(L.length-1)/2,w=Math.atan2(g.y-t.y,g.x-t.x),x=clamp(g.x+Math.cos(w)*250-Math.sin(w)*i*150,150,AW-150);goTo(u,x,clamp(g.y+Math.sin(w)*250+Math.cos(w)*i*150,ufer(x)+150,AH-150),90);broadside(u);return true}
function jagdZiel(u){if(war.kind!=="handel"||u.side||u.ally)return null;if(!(war.jz?.t>war.t-1))war.jz={t:war.t,m:jagdTeil()};const o=war.jz.m.get(u);return o&&alive(o)&&!o.mel?o:null}
function steerAI(u,dt,T0){if(u.hx!=null&&!T0&&(u.wache||war.auto)&&!wehrNah()){goTo(u,u.hx,u.hy,50);return broadside(u)}
 const foes=war.units.filter(o=>o.side!==u.side&&alive(o)&&(u.side===0||seen(o,u)));if(!T0&&!foes.length){if(war.sp&&spSuche(u))return;u.steer=Math.sin(war.t*.3+u.x)*.3;u.sail=.5;return}const t=T0||jagdZiel(u)||foes.sort((a,b)=>beute(u,a)-beute(u,b))[0];
 const d=Math.hypot(t.x-u.x,t.y-u.y),to=Math.atan2(t.y-u.y,t.x-u.x);if(u.flee&&u.side&&war.kind==="handel"&&zugHalt(u,t,d,dt))return;
 // Entern: gezählt wird, was gemeinsam herankommt. Eigene Schiffe entern bei klarer Übermacht, ohne Waffen oder auf Befehl; mutige Piraten auch. Wer kämpft, bekommt Hilfe.
 const own=u.side===0&&!u.ally,free=own&&(war.auto||u!==sel()||!!u.ord),can=(own?free:(u.pir||u.duell)&&(u.brave||t.mel)&&u.hp>=22)&&!t.still&&!u.flee&&!(u.bcool>war.t);
 if(can){const mates=war.units.filter(o=>o.side===u.side&&!o.ally&&!o.still&&!o.flee&&alive(o)&&(o===u||(o.mel?o.mel===t.mel:Math.hypot(o.x-t.x,o.y-t.y)<520&&(own?war.auto||o!==sel()||o.ord||o.armed:o.pir||o.duell)))),
   force=sum(mates.map(melee)),need=t.mel?gPow(t.mel,u.side?0:1):wehrt(t);
  const ram=own?ordOf(u)==="e"&&(!war.auto||!!u.ord||force>=need*1.1)||(t.mel?force>=need*.5:force>=need*(sum(u.arms)?1.6:1.25)):t.mel?force>=need*.6:war.t>12&&force>=need*1.45&&d<300;u.armed=ram;
  if(ram&&!(u.schuss>war.t)&&(d<300||t.mel||!sum(u.arms)||own&&ordOf(u)==="e")){if(!t.mel)aimAll(u,to,d,t);u.go={x:t.x,y:t.y};steerGo(u);u.go=null;u.sail=1;
   // Ist der Gegner schneller, jagen ihm die eigenen Schiffe nicht ewig nach, sondern schießen wieder. Solange sie näher kommen, bleiben sie dran
   if(own&&!t.mel&&(war.kind==="handel"||ordOf(u)!=="e")){if(war.kind==="handel"&&(u.jz!==t||d<u.jd-5)){u.jz=t;u.jd=d;u.jagt=0}if((u.jagt=(u.jagt||0)+dt)>6){u.jagt=0;u.jd=1e9;if(ordOf(u)==="e")u.schuss=war.t+9;else u.bcool=war.t+14}}return}}
 // Begleiter ohne Waffen halten sich hinter dem Flaggschiff
 {const m=me();if(u.side===0&&!u.ally&&m&&u!==m&&!sum(u.arms)&&u.hp>=22&&ordOf(u)!=="x"&&(war.auto||u!==sel()||u.ord))return goTo(u,m.x-Math.cos(to)*160,m.y-Math.sin(to)*160)}
 // Eigene Begleiter gehen so nah ran, dass der Großteil ihrer Waffen trifft, statt nur mit den Langrohren zu schießen
 const best=(own?wirkt(u):Math.max(...u.arms.map((n,i)=>n?WPN[i][3]:0),60))+fern(u,t);let want;const run=u.flee||u.angst>war.t||u.hp<22&&!u.me||u.side===0&&!u.ally&&!sum(u.arms);
 // Liegt ein Berg, Eis oder ein Wrack dazwischen, erst darum herum (schauplatzui.js)
 const zu=war.sp?(([x,y])=>Math.atan2(y-u.y,x-u.x))(spZu(u,t.x,t.y)):to;
 if(run)want=to+Math.PI;else if(d>best*.85||war.sp&&!spLinie(u,t))want=zu;else{const l=to+Math.PI/2,r=to-Math.PI/2;want=Math.abs(ang(l-u.a))<Math.abs(ang(r-u.a))?l:r;if(d<best*.4)want+=(want===l?.5:-.5)}
 if(!war.sp)for(const o of war.isles){const dx=o.x-u.x,dy=o.y-u.y,d2=Math.hypot(dx,dy),side=ang(Math.atan2(dy,dx)-u.a);if(d2<o.r+u.len+110&&Math.abs(side)<1.3)want=u.a-(side>0?1:-1)*1.1}
 const m=120;if(u.x<m||u.x>AW-m||war.land&&u.y<ufer(u.x)+m||u.y>AH-m)if(!run)want=Math.atan2(AH/2-u.y,AW/2-u.x);else if(war.land&&u.y<ufer(u.x)+m)want=(u.x<AW/2?Math.PI-.15:.15)+Math.atan(war.schr||0);
 // Piraten fahren Schlangenlinien, bis sie nah genug sind
 if(u.pir&&!run&&d>best*.6)want+=Math.sin(war.t*.8+u.len)*.3;
 if(war.sp)want=spKurs(u,want,run?1e9:d);
 u.steer=clamp(ang(want-u.a)*2,-1,1);u.sail=1;aimAll(u,to,d,t)}
// Feuern, wenn das Ziel vor einer Breitseite liegt. Eigene schießen sofort, aber nicht auf ein Schiff, auf dem die eigenen Leute kämpfen; Gegner zielen erst.
function aimAll(u,to,d,t){if(!u.side&&t.mel||war.sp&&!(seen(t,u)&&spLinie(u,t)))return;for(const sd of[0,1])if(Math.abs(ang(to-u.a-(sd?1:-1)*Math.PI/2))<.38)u.side?tele(u,sd,d,t):fire(u,sd,d)}
// Vorhalt: wohin zielen, damit die Kugel trifft, wenn das Ziel so weiterfährt
function leadAng(u,t,wait=0){const s=wait+Math.hypot(t.x-u.x,t.y-u.y)/BALL;const[tx,ty]=spFahrt(t),[ux,uy]=spFahrt(u);return Math.atan2(t.y+ty*s-u.y-uy*wait,t.x+tx*s-u.x-ux*wait)}
function tele(u,sd,d,t){if(u.tele||!warArms(u,sd).some((n,i)=>n&&!u.rl[sd][i]&&d<=WPN[i][3]*1.05+fern(u,t)))return;u.tele={sd,d,t:war.t+AIMT,aim:leadAng(u,t,AIMT)};if(u.still)u.aim=u.tele.aim}
const ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Berührung mit Ufer, Eis oder Wrack, a zeigt davon weg: Frontal bremst (Faktor k je Schritt), wer nur streift, gleitet entlang und dreht sich dabei frei
function streift(u,a,dt,k){const q=ang(u.a-a),st=-Math.cos(q);if(st<=0)return;u.a-=(st>.7&&Math.abs(u.steer)>.2?-Math.sign(u.steer):Math.sign(q)||1)*Math.min(st,.5)*1.6*dt;u.v*=1-(1-k)*clamp((st-.25)/.45,0,1)}
// Befehle an die Begleiter: f folgen, a angreifen, e gemeinsam entern, s Händler schützen, x abdrehen
const ORD=[["f","Folgen"],["a","Angriff"],["l","Flanke"],["e","Entern"],["s","Schutz"],["x","Abdrehen"]];
const nearFoe=(u,from=u)=>war.units.filter(o=>o.side!==u.side&&alive(o)&&!o.still).sort((a,b)=>Math.hypot(a.x-from.x,a.y-from.y)-Math.hypot(b.x-from.x,b.y-from.y))[0];
function broadside(u){const t=war.units.filter(o=>o.side!==u.side&&alive(o)).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-fern(u,a)-Math.hypot(b.x-u.x,b.y-u.y)+fern(u,b))[0];if(!t)return;aimAll(u,Math.atan2(t.y-u.y,t.x-u.x),Math.hypot(t.x-u.x,t.y-u.y),t)}
function goTo(u,x,y,stop=60){const d=Math.hypot(x-u.x,y-u.y);u.go={x,y};steerGo(u);u.go=null;u.sail=d<stop?.25:d<stop*3?.6:1}
/* Gruppe: war.grp = gewählte Schiffe (Kästchen, Strg, „Mehrere“). Ein Befehl an die Gruppe steht am Schiff (u.ord) und geht vor war.ord. Wer selbst gesteuert wird, verliert ihn */
const ordOf=u=>u.ord||war.ord,wGrp=()=>(war.grp||[]).filter(alive);
function wWahl(L){war.grp=L;if(L.length&&!L.includes(sel()))war.sel=L.find(u=>u.me)?null:L[0];if(L.length)war.msg=L.length>1?`${L.length} Schiffe gewählt. Befehl, Kurs oder Gegner wählen.`:`${L[0].name} gewählt.`}
function wTog(u){let L=wGrp();if(!L.length)L=[sel()];L=L.includes(u)?L.length>1?L.filter(x=>x!==u):L:[...L,u];wWahl(L)}
// Flanke: im Bogen auf die Seite des Gegners, die den anderen eigenen Schiffen gegenüberliegt (allein: hinter sein Heck), dann angreifen
function flankAI(u,dt){const t=u.tgt||nearFoe(u);if(!t)return steerAI(u,dt);const d=Math.hypot(u.x-t.x,u.y-t.y);if(u.flk===t&&d<480)return steerAI(u,dt,t);u.flk=null;
 const F=war.units.filter(x=>x.side===0&&!x.ally&&x!==u&&alive(x)&&ordOf(x)!=="l"),r=230,b=Math.atan2(u.y-t.y,u.x-t.x),w=F.length?Math.atan2(t.y-sum(F.map(x=>x.y))/F.length,t.x-sum(F.map(x=>x.x))/F.length):t.a+Math.PI,o=ang(w-b);
 if(Math.abs(o)<.6&&d<r*1.5){u.flk=t;return steerAI(u,dt,t)}const a=b+clamp(o,-.7,.7);goTo(u,clamp(t.x+Math.cos(a)*r,90,AW-90),clamp(t.y+Math.sin(a)*r,ufer(t.x+Math.cos(a)*r)+90,AH-90),0);broadside(u)}
function orderAI(u,dt){const o=ordOf(u),m=war.auto?me():sel();
 if(o==="l")return flankAI(u,dt);if(m===u&&o!=="x")return steerAI(u,dt,o==="e"?u.tgt||nearFoe(u):null);
 if(o==="a"||!m||m===u)return steerAI(u,dt);
 // Alle auf ein Schiff: das Ziel des gewählten, sonst das nächste vor dem gewählten. Auf „Auto“ sucht sich jedes selbst eins
 if(o==="e"&&war.auto)return steerAI(u,dt);if(o==="e")return steerAI(u,dt,m.mel?m.mel.b.find(alive):m.tgt&&alive(m.tgt)&&!m.tgt.still?m.tgt:nearFoe(u,m));
 if(o==="x"){const t=nearFoe(u);const away=t?Math.atan2(u.y-t.y,u.x-t.x):Math.PI;u.flee=true;goTo(u,u.x+Math.cos(away)*400,u.y+Math.sin(away)*400);u.flee=false;return}
 if(o==="s"){const g=war.units.filter(x=>x.ally&&alive(x)).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0]||m,t=nearFoe(u,g);
  if(t&&Math.hypot(t.x-g.x,t.y-g.y)<520)return steerAI(u,dt,t);goTo(u,g.x+Math.cos(g.a+2.4)*90,g.y+Math.sin(g.a+2.4)*90);return broadside(u)}
 const i=war.units.filter(x=>x.side===0&&!x.ally&&x!==m&&alive(x)).indexOf(u)+1;goTo(u,m.x-Math.cos(m.a)*(m.len+40)*i,m.y-Math.sin(m.a)*(m.len+40)*i);broadside(u)}
function allyAI(u){const t=nearFoe(u),ex=-140;let want=Math.PI;if(t&&Math.hypot(t.x-u.x,t.y-u.y)<260){const away=Math.atan2(u.y-t.y,u.x-t.x);want=ang(Math.PI*.6+away*.4)}u.go={x:u.x+Math.cos(want)*300,y:clamp(u.y+Math.sin(want)*300,ufer(u.x)+150,AH-150)};steerGo(u);u.go=null;u.sail=1;if(u.x<ex+80&&!u.gone){u.gone=true;u.safe=true;war.msg=`Die ${u.name} ist durch!`}}
// Mit der Maus befohlener Kurs: hinsegeln, Inseln ausweichen, am Ziel geradeaus weiter
function steerGo(u){const g=u.go,d=Math.hypot(g.x-u.x,g.y-u.y);if(d<(g.wr?40:u.len*1.3)){if(!g.wr)u.go=null;u.steer=0;return}let want=Math.atan2(g.y-u.y,g.x-u.x);
 if(war.sp){const[x,y]=spZu(u,g.x,g.y);want=spKurs(u,Math.atan2(y-u.y,x-u.x),d)}else for(const o of war.isles){const dx=o.x-u.x,dy=o.y-u.y,d2=Math.hypot(dx,dy),side=ang(Math.atan2(dy,dx)-u.a);if(d2<o.r+u.len+90&&d2<d&&Math.abs(side)<1.1)want=u.a-(side>0?1:-1)*1.1}
 u.steer=clamp(ang(want-u.a)*2.2,-1,1)}
const sel=()=>war.sel&&alive(war.sel)?war.sel:me();
// Breitseite: alle bereiten Waffen einer Seite; dist begrenzt die KI auf passende Reichweite
function warArms(u,sd){return u.still?u.arms:u.ref&&S.ships.includes(u.ref)?deckSide(u.ref,sd).map((c,i)=>Math.min(c,u.arms[i])):u.arms.map(c=>sd?Math.floor(c/2):Math.ceil(c/2));}
// Nächster Gegner vor dieser Breitseite, das angewählte Ziel zuerst
function inFront(u,sd){const p=u.a+(sd?1:-1)*Math.PI/2,ok=t=>t.side!==u.side&&alive(t)&&seen(t,u)&&Math.abs(ang(Math.atan2(t.y-u.y,t.x-u.x)-p))<.42;const g=!u.side&&war.sp&&spGeistDa();return u.tgt&&ok(u.tgt)?u.tgt:(g?[...war.units,g]:war.units).filter(t=>t===g?Math.abs(ang(Math.atan2(t.y-u.y,t.x-u.x)-p))<.42:ok(t)).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0]}
function fire(u,sd,dist=0,aim=null){if(u.crew===0||u.mel)return 0;let n=0;
 // Die Geschützmeister richten bis .38 rad aus der Senkrechten und halten vor. Ein Kapitän, der kämpfen kann, streut weniger
 const p0=u.a+(sd?Math.PI/2:-Math.PI/2),ft=aim==null&&!u.still?inFront(u,sd):null,line=u.still?u.aim:p0+clamp(ang((aim??(ft?leadAng(u,ft):p0))-p0),-.38,.38),spread=.2-(u.side===0&&!u.ally&&war.s?.02*(sk(war.s,2)-1):0);
 // Jede Breitseite feuert nur die Waffen ihrer Seite: eigene Schiffe nach Deck, alle anderen halb und halb (Türme drehen und feuern alles)
 const A=warArms(u,sd),weit=fern(u,u.still?null:inFront(u,sd));
 A.forEach((c,i)=>{if(!c||u.rl[sd][i]>0||dist>WPN[i][3]*1.05+weit)return;const shots=Math.min(c,5),dir=line;
 for(let k=0;k<shots;k++){const off=u.still?0:(k/(Math.max(1,shots-1))-.5)*u.len*1.2,sp=dir+(R()-.5)*spread,x=u.x+Math.cos(u.a)*off,y=u.y+Math.sin(u.a)*off;
  war.balls.push({x,y,vx:Math.cos(sp)*BALL,vy:Math.sin(sp)*BALL,life:(WPN[i][3]+weit)/BALL*(.9+R()*.2),dmg:WPN[i][4]*c/shots*(u.df||1),side:u.side,w:i,fx:WPN[i][8],by:u,h:u.still?rohrH(u):9});war.balls.at(-1).l0=war.balls.at(-1).life;
  if(i!==3){const mx=u.still?22:u.wid*1.3;war.fx.push({x:x+Math.cos(sp)*mx,y:y+Math.sin(sp)*mx*(u.still?.6:1)-(u.still?rohrH(u):6),a:sp,t:-k*.03,k:"puff"})}}
 u.rl[sd][i]=WPN[i][5]*(u.crew>=u.min?1:1.7)*(u.hp<30?1.3:1);n++});if(n){sfx("boom",u.me?1:.45);u.hell=war.t+1.3}return n}
const rohrH=u=>(KBAU[u.bau]?.[1]||60)*kMass(war.kueste);
// Ein Turm stürzt ein: Staub, Trümmer, die in hohem Bogen fliegen. Ein Schiff geht unter: Planken und Fässer treiben noch eine Weile
function truemmer(u){if(u.still){for(let i=0;i<16;i++){const a=R()*6.283,v=30+R()*120;war.fx.push({x:u.x+(R()-.5)*30,y:u.y+(R()-.5)*16,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.55,z:20+R()*70,vz:60+R()*120,g:2+R()*6,d:R()*6,t:0,k:"brocken"})}for(let i=0;i<14;i++)war.fx.push({x:u.x+(R()-.5)*90,y:u.y-R()*60+(R()-.5)*26,g:22+R()*26,t:-R()*.7,k:"staub"})}
 else for(let i=0,n=5+Math.floor(u.len/9);i<n;i++){const a=R()*6.283,r=R()*u.len*.9;(war.treib??=[]).push({x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r*.7,a:R()*6,w:4+R()*14,fass:R()<.25,t:0,p:R()*6})}}
function hit(u,b){const before=u.hp;sfx("hit",u.me||b.side===0?.9:.5);if(b.side===0&&u.side===1&&!war.first)war.first=b.by;u.hp-=b.dmg*100/(u.pool*u.tough);
 if(b.side===0&&u.side===1){
  const n=war.fx.filter(f=>f.k==="damage"&&f.unit===u&&f.t<.8).length;
  war.fx.push({k:"damage",unit:u,x:b.x,y:b.y,t:0,row:n%6,value:Math.min(before,before-u.hp)})
 }if(R()<b.dmg/18)u.crew=Math.max(0,u.crew-1);if(b.fx==="crew")u.crew=Math.max(0,u.crew-(R()<.7?1+Math.floor(R()*2):0));if(b.fx==="sails")u.slow=Math.max(u.slow,3);if(b.fx==="fire")u.burn=Math.min(8,u.burn+3);war.fx.push({x:b.x,y:b.y-(u.still?rohrH(u)*(.2+R()*.75):0),t:0,k:"hit"});if(u.hp<=15&&u.side===1&&deins(u)){u.hp=15;streicht(u);return}if(u.hp<=0&&!u.dead){u.dead=.01;u.hp=0;sfx(u.still?"boom":"sink");truemmer(u);war.msg=u.turm!=null?`Der ${u.name} stürzt ein! Er bleibt eine Ruine.`:`${u.name} ${u.still?"ist zerstört":"sinkt"}!`}}
// Kampfkraft beim Entern: jeder Mann zählt, mit Entermesser zählt er mehr
const melee=u=>u.crew+KNIFE*Math.min(u.knives||0,u.crew);
// Gegenwehr: Wer geentert wird, kämpft auf dem eigenen Deck. Ab 80 % Rumpf zählt dort jeder anderthalbfach, bei 30 % nur noch einfach. Also erst schießen, dann entern
const DECK=.5,wehrt=u=>melee(u)*(1+DECK*clamp((u.hp-30)/50,0,1));

const SHOUT=["Entern!","Hurra!","Für die Hanse!","Ergebt euch!","Haut sie!","Klar zum Entern!","Aaargh!","Die Taue fest!"];
/* Enterkampf in Runden: Gruppe g mit eigenen (a) und fremden Schiffen (b). Jede Runde fallen auf beiden Seiten Leute.
   Wer ein kämpfendes Schiff oder einen Verbündeten längsseits berührt, macht mit (über das Deck des Nachbarn). by: Seite des Angreifers */
const gPow=(g,i)=>sum((i?g.b:g.a).map(g.by===i?melee:wehrt)),gMen=L=>sum(L.map(u=>u.crew)),FRONT=3,CUT=.05;
function boardIt(o,m){
 if(!o||!m||!alive(o)||!alive(m)||m.mel||o.still||(m.bcool||0)>war.t)return;
 sfx("board");m.armed=false;m.tele=o.tele=null;
 if(o.mel){const g=o.mel;(m.side?g.b:g.a).push(m);g.n[m.side]+=m.crew;m.mel=g;m.v=0;war.msg=m.side?`${m.name} kommt seinen Leuten zu Hilfe!`:`Die ${m.name} legt mit an: ${m.crew} Mann mehr!`;return}
 sfx("horn",.4);const g={a:[m.side?o:m],b:[m.side?m:o],by:m.side,t0:war.t,next:war.t+1,n:[0,0],f:[0,0],dead:[0,0]};g.n=[gMen(g.a),gMen(g.b)];m.mel=o.mel=g;m.v=o.v=0;(war.mel??=[]).push(g);
 war.msg=m.side?`${m.name} entert die ${o.name}! Wehrt euch!`:`Enterkampf! ${Math.round(melee(m))} gegen ${Math.round(wehrt(o))}.${o.hp>=65?` Die ${o.name} ist noch heil und wehrt sich kräftig.`:""}`}
function meleeStep(dt){if(!war.mel?.length)return;for(const g of war.mel){
  for(const k of["a","b"])g[k]=g[k].filter(u=>{if(alive(u))return true;u.mel=null;return false});
  if(!g.a.length||!g.b.length){meleeFree(g);continue}
  const all=[...g.a,...g.b],o=(g.by?g.a:g.b)[0];for(const u of all)u.v=0;
  if(R()<dt*1.6){const u=pick(all);war.fx.push({x:(u.x+o.x)/2+(R()-.5)*90,y:(u.y+o.y)/2-30+(R()-.5)*30,t:0,k:"shout",s:pick(SHOUT)})}
  if(R()<dt*4){const u=pick(all);sfx("hit",.3);war.fx.push({x:(u.x+o.x)/2+(R()-.5)*40,y:(u.y+o.y)/2+(R()-.5)*20,t:0,k:"puff"})}
  if(war.t>=g.next){g.next=war.t+.7;meleeRound(g)}}
 war.mel=war.mel.filter(g=>!g.end)}
function meleeFree(g){g.end=true;for(const u of[...g.a,...g.b])if(u.mel===g){u.mel=null;u.armed=false}}
function meleeRound(g){
 // Auf dem Deck ist wenig Platz: höchstens dreifache Übermacht zählt, darum kostet auch ein sicherer Sieg Leute. Verteidiger kennen ihr Schiff
 const L=[g.a,g.b],P=[gPow(g,0)*(war.s?capFight(war.s):1),gPow(g,1)],E=[Math.min(P[0],P[1]*FRONT),Math.min(P[1],P[0]*FRONT)];
 for(const i of[0,1]){g.f[i]+=E[1-i]*CUT*(.5+R())*(g.by===i?1:.85);let n=0;
  while(g.f[i]>=1){g.f[i]--;const c=L[i].filter(u=>u.crew>0);if(!c.length)break;let r=R()*gMen(c),k=0;while(k<c.length-1&&(r-=c[k].crew)>0)k++;c[k].crew--;c[k].knives=Math.min(c[k].knives||0,c[k].crew);n++}
  if(n){g.dead[i]+=n;const u=pick(L[i]);war.fx.push({x:u.x+(R()-.5)*30,y:u.y-20,t:0,k:"shout",s:"−"+n+" Mann",c:i?"#ffd98a":"#ff9b8c"})}}
 for(const i of[1,0]){const men=gMen(L[i]),lo=men/Math.max(1,g.n[i]),out=P[1-i]>P[i]*1.3;
  // Angreifer brechen ab, bevor alle fallen. Deine gewählten Leute kämpfen länger; „Rückzug“ geht jederzeit
  if(men&&g.by===i&&out&&lo<=(i===0&&!war.auto&&L[0].includes(sel())?.2:.4))return meleeBreak(g,i);
  if(!men||lo<=.2&&P[1-i]>=P[i]*2)return meleeWon(g,1-i)}}
/* Gekapert: Der Pirat setzt eine Prisenmannschaft auf dein Schiff, es kämpft sofort gegen dich (u.lost, Seite 1). u.c0 = deine Leute unter Deck.
   Zurückentern holt es wieder auf deine Seite. Fast zerschossen streicht es die Flagge, statt zu sinken */
const deins=u=>u.lost||u.kid!=null,umkehr=u=>Object.assign(u,{tgt:null,go:null,ord:null,flk:null,tele:null,armed:false,steer:0,brave:false,flee:false}),staerkster=L=>L.reduce((a,b)=>b.crew>a.crew?b:a);
function entfuehrt(u,win){const w=staerkster(win),n=Math.max(0,Math.min(w.crew-2,Math.max(2,Math.round(w.crew*.35))));if(u.kid==null)u.c0=u.crew;w.crew-=n;w.knives=Math.min(w.knives||0,w.crew);umkehr(u);Object.assign(u,{side:1,pir:true,lost:true,crew:Math.max(2,n),bcool:war.t+8});u.knives=Math.round(u.crew*PKNIFE);if(war.sel===u)war.sel=null;if(war.grp)war.grp=war.grp.filter(x=>x!==u)}
function zurueck(u,win){const w=staerkster(win),n=Math.max(0,Math.min(w.crew-1,Math.max(2,Math.round(w.crew*.3))));w.crew-=n;w.knives=Math.min(w.knives||0,w.crew);umkehr(u);Object.assign(u,{side:0,pir:false,lost:false,crew:Math.max(1,n+(u.c0||0)),c0:0,knives:0,bcool:war.t+4})}
function streicht(u){if(u.side!==1||!deins(u)||u.gone||u.dead||u.hp>15)return;u.hp=Math.max(15,u.hp);u.gone=true;war.msg=`Die ${u.name} streicht die Flagge. Besiegst du den Piraten, gehört sie wieder dir.`}
function meleeWon(g,w){const win=w?g.b:g.a,los=w?g.a:g.b,names=los.map(u=>u.name).join(", ");meleeFree(g);for(const u of win)u.bcool=war.t+(w?6:1);for(const u of los){if(w&&raub()&&!u.ally)entfuehrt(u,win);else if(!w&&deins(u))zurueck(u,win);else{u.gone=true;u[w?"lost":"taken"]=true}}
 const d=g.dead[0];war.msg=w?`${los.length>1?names+" sind":"Die "+names+" ist"} überwältigt! ${raub()?`Piraten übernehmen das Steuer. Entere ${los.length>1?"sie":"das Schiff"} zurück!`:win[0].name+" plündert."}`:los.some(u=>u.side===0)?`Zurückgeholt! ${names} ${los.length>1?"kämpfen":"kämpft"} wieder für dich.`:`Geentert! ${names} ${los.length>1?"sind":"ist"} deine Prise. ${d===1?"Einer deiner Leute ist":d+" deiner Leute sind"} gefallen.`}
function meleeBreak(g,i){const L=i?g.b:g.a,o=(i?g.a:g.b)[0],d=g.dead[0];meleeFree(g);for(const u of L){u.bcool=war.t+9;u.brave=false;push(u,o)}for(const u of i?g.a:g.b)u.bcool=war.t+2;
 war.msg=i?`${L[0].name} gibt das Entern auf! ${d} deiner Leute sind gefallen.`:`Entern gescheitert, ${d} deiner Leute sind gefallen. Der Rest zieht sich zurück.`}
// Nach dem Lösen ein Stück Abstand, damit man sich nicht sofort wieder verhakt
function push(u,o){const a=Math.atan2(u.y-o.y,u.x-o.x);u.x+=Math.cos(a)*26;u.y+=Math.sin(a)*26;u.v=-20}
function meleeLeave(u){const g=u.mel;if(!g)return;const n=Math.min(u.crew-1,Math.ceil(u.crew*.1));u.crew-=n;u.knives=Math.min(u.knives||0,u.crew);g.a=g.a.filter(x=>x!==u);u.mel=null;u.armed=false;u.bcool=war.t+6;push(u,g.b[0]);
 if(!g.a.length){for(const x of g.b)x.bcool=war.t+8;meleeFree(g)}war.msg=`${g.by?"Taue gekappt":"Rückzug"}! ${n?n===1?"Einer fällt":n+" fallen":"Alle kommen heil"} beim Sprung zurück aufs eigene Deck.`}

// So lange sind Rauch, Treffer und Trümmer zu sehen (Sekunden)
const FXZ={smoke:2.4,damage:1.25,shout:1.6,fire:.8,puff:1.5,brocken:1.5,staub:2.1};
function wstep(dt){war.t+=dt;if(war.sp)spTakt(dt);meleeStep(dt);const m=me();for(const f of war.fog){f.x+=Math.cos(wW())*6*dt;f.y+=Math.sin(wW())*6*dt}
 for(const u of war.units){coolGuns(u.rl,dt);if(u.dead){if(!u.wrack)u.dead+=dt;continue}streicht(u);if(u.gone)continue;if(u.traeg>0)u.traeg-=dt;u.slow=Math.max(0,u.slow-dt);if(u.burn>0){u.burn-=dt;u.hp-=1.3*dt;if(R()<dt*6)war.fx.push({x:u.x+(R()-.5)*u.len,y:u.y+(R()-.5)*u.wid,t:0,k:"fire"});if(u.hp<=0&&!u.dead){u.dead=.01;u.hp=0;truemmer(u);war.msg=`${u.name} brennt nieder!`}}
  if(u.tele&&war.t>=u.tele.t){const w=u.tele;u.tele=null;fire(u,w.sd,w.d,w.aim)}
  if(u.still){const t=war.units.filter(o=>o.side!==u.side&&alive(o)&&(u.side||!o.mel)).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];if(t&&!u.tele){u.aim=Math.atan2(t.y-u.y,t.x-u.x);tele(u,0,Math.hypot(t.x-u.x,t.y-u.y),t)}continue}
  if(u.mel)continue;
  if(u.tgt&&(!alive(u.tgt)||u.tgt.side===u.side))u.tgt=null;
  // Ein gewähltes Ziel bleibt gewählt, auch wenn es kurz hinter einem Berg verschwindet
  if(u.tgt&&!(war.sp?zeigt(u.tgt,u):seen(u.tgt,u))){u.tweg=(u.tweg||0)+dt;if(!war.sp||u.tweg>8)u.tgt=null}else u.tweg=0;
  if(u.ki)u.ki(u,dt);
  else if(u.ally&&!u.wache)allyAI(u);
  else if(u.side===1||u.wache)steerAI(u,dt);
  else if(war.auto&&SONDER[war.kind]?.auto)SONDER[war.kind].auto(u,dt);
  else if(war.auto) {
   if(u.me&&!u.ord||u.tgt&&(!u.ord||u.ord==="a"))steerAI(u,dt,u.tgt);
   else orderAI(u,dt);
  // Manuell: das gewählte Schiff steuerst du selbst. Alle anderen folgen deinem Ziel, deinem Kurs oder dem Befehl und feuern selbst
  }else if(u!==sel()||u.ord){if(u.tgt&&(!u.ord||u.ord==="a"))steerAI(u,dt,u.tgt);else if(u.go){steerGo(u);u.sail=1;broadside(u)}else orderAI(u,dt)}
  else if(u.go)steerGo(u);
  // Fliehende Händler werfen ab und zu Ladung ab, um schneller zu werden
  if(u.flee&&u.ref?.n>1&&R()<dt*.05){const q=here(war.s),m=jettison(u.ref,q[0],q[1]);u.spd=(u.ref.spd||KINDS[u.k][2]*npcSpdF(u.ref))*loadF(u.ref);war.msg=`Die Händler werfen ${m} ${G[u.ref.g][0]} über Bord und werden schneller!`}
  // Tempo: Wind, Segel, Schäden und Mannschaft
  const top=70*u.spd*(u.bf||1)*u.sail*wf(u.a)*(u.slow?.45:1)*Math.max(u.side?.18:.4,hpF(u.hp))*(u.crew>=u.min?1:.6);u.v+=(top-u.v)*Math.min(1,dt*(top<u.v&&u===sel()&&!war.auto?1.8:.8));
  u.a+=u.steer*u.turn*(u.side===0?1.5:u.traeg>0?WENDEF:1)*dt*(.5+.5*Math.min(1,Math.abs(u.v)/50))*(.6+.4*u.hp/100);u.x+=Math.cos(u.a)*u.v*dt;u.y+=Math.sin(u.a)*u.v*dt;
  if(war.land&&!u.still&&u.y<ufer(u.x)+u.len*(war.schr?1.15:1)){u.y=ufer(u.x)+u.len*(war.schr?1.15:1);streift(u,Math.atan2(16,ufer(u.x-8)-ufer(u.x+8)),dt,.5)}
  for(const o of war.isles){const a=Math.atan2(u.y-o.y,u.x-o.x),R0=isleR(o,a)+u.wid+4,d=Math.hypot(u.x-o.x,u.y-o.y);if(d<R0){u.x=o.x+Math.cos(a)*R0;u.y=o.y+Math.sin(a)*R0;const X=SONDER[war.kind];if(u.v>18&&(X||Math.cos(u.a-a)<-.25)&&!(u.auf>war.t)&&!(war.sp&&spAuflauf(u,o))){u.hp-=Math.min(6,(u.v-18)*.12);u.auf=war.t+1.2;if(u.me){war.msg="Aufgelaufen! Der Rumpf ächzt.";sfx("ground")}}if(X)u.v*=.95;else streift(u,a,dt,o.wrack?.95:o.eis?.9:.3);if(o.wrack)spDruck(u,o,dt)}}
  const rand=Math.min(u.x,AW-u.x,AH-u.y,war.land?1e9:u.y)+AGR;
  if(u.me&&!u.gone&&rand>420)u.randW=0;if(u.me&&!u.gone&&rand<260&&!u.randW){u.randW=1;war.msg=SONDER[war.kind]?.rand||"Vor dir liegt der Rand des Gefechts. Dahinter bist du entkommen."}
  if(u.ki&&rand<0){u.x=clamp(u.x,-AGR,AW+AGR);u.y=clamp(u.y,-AGR,AH+AGR)}
  else if(!u.gone&&rand<0){u.gone=true;u.fled=true;if(u.ally)u.safe=true;war.msg=u.wache?`${u.name} dreht schwer beschädigt ab.`:u.ally?`Die ${u.name} ist durch!`:`${u.name} ist entkommen.`}
  if(u.hp<70&&R()<dt*(2+(70-u.hp)/6))war.fx.push({x:u.x+(R()-.5)*u.len*.6,y:u.y-u.len*.4+(R()-.5)*u.wid,t:0,k:"smoke",s:1+(70-u.hp)/70})}
 bump(dt);
 for(const b of war.balls){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;const st=inIsle(b.x,b.y);if(st||war.sp&&spKugel(b)){b.life=-1;if(st){war.fx.push({x:b.x,y:b.y,t:0,k:"hit"});if(war.sp)spTreffer(st,b)}continue}for(const u of war.units){if(u.side===b.side||!alive(u))continue;const dx=b.x-u.x,dy=b.y-u.y,lx=dx*Math.cos(u.a)+dy*Math.sin(u.a),ly=-dx*Math.sin(u.a)+dy*Math.cos(u.a);if((lx/u.len)**2+(ly/u.wid)**2<1){hit(u,b);b.life=-1;break}}if(b.life<=0&&b.life>-1){const an=war.land&&b.y<ufer(b.x);war.fx.push({x:b.x,y:b.y,t:0,k:an?"hit":"splash"});if(!an)sfx("splash",.4)}}
 war.balls=war.balls.filter(b=>b.life>0);war.fx=war.fx.filter(f=>(f.t+=dt)<(FXZ[f.k]||.7));war.treib=(war.treib||[]).filter(f=>{f.x+=Math.cos(wW())*5*dt;f.y+=Math.sin(wW())*5*dt;return(f.t+=dt)<34});
 // Ende des Gefechts
 if(SONDER[war.kind])return SONDER[war.kind].takt(dt,m);
 const foes=war.units.filter(u=>u.side===1&&!deins(u)),left=foes.filter(alive);
 if(m&&(m.dead||m.lost)){const n=war.units.find(u=>u.side===0&&!u.ally&&alive(u));if(n){m.me=false;n.me=true;war.sel=null;war.msg=`Die ${m.name} ${m.lost?"ist überwältigt":"sinkt"}! Die ${n.name} führt jetzt.`;return}}
 if(war.kind==="vorstoss"&&!war.units.some(u=>u.ally&&alive(u)))return end(war.units.some(u=>u.ally&&u.safe)?"won":"lost");
 if(!m||m.lost||m.dead>1.2)return end("lost");if(m.gone)return end(!left.length?siegArt():war.kind==="handel"&&foes.some(u=>u.taken)?"taken":"fled");if(!left.length&&!spWarten())return end(siegArt())}
const siegArt=()=>{const F=war.units.filter(u=>u.side===1&&!deins(u));return F.some(u=>u.taken)?"taken":F.every(u=>u.fled)||war.kind==="handel"&&F[0]?.fled?"escaped":"won"};

// Jedes Schiff als drei Kreise längs der Achse. Überlappen zwei, werden sie auseinander geschoben und bremsen.
const hullPts=u=>[-.55,0,.55].map(f=>[u.x+Math.cos(u.a)*u.len*f,u.y+Math.sin(u.a)*u.len*f]);
function bump(dt){const contacts=new Set(),previous=war.contacts;war.contacts=contacts;const L=war.units.filter(u=>alive(u)||u.dead&&u.dead<1);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.hypot(a.x-b.x,a.y-b.y)>a.len+b.len)continue;
 const r=(a.wid+b.wid)*.92;let px=0,py=0,hit=false;for(const[x1,y1]of hullPts(a))for(const[x2,y2]of hullPts(b)){const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy);if(d<r){const k=(r-d)/(d||1);px+=dx*k;py+=dy*k;hit=true}}
 if(!hit)continue;
 const key=war.units.indexOf(a)+"/"+war.units.indexOf(b);contacts.add(key);
 // Entern: beim neuen Rammstoß, oder sofort, wenn dort schon gekämpft wird (auch über das Deck eines Verbündeten)
 if(!a.still&&!b.still)for(const[m,o]of[[a,b],[b,a]])if(m.armed&&!m.mel&&(m.bcool||0)<=war.t&&(a.side!==b.side?o.mel||m.v>0&&!previous.has(key):o.mel)){
  if(a.side!==b.side)boardIt(o,m);else boardIt((m.side?o.mel.a:o.mel.b)[0],m);break}
 const wa=a.still?0:b.still?1:.5,wb=1-wa;a.x-=px*wa*.5;a.y-=py*wa*.5;b.x+=px*wb*.5;b.y+=py*wb*.5;// Bei der Kaperfahrt gleiten Freunde aneinander vorbei, sonst stehen sie sich im Weg, während die Beute flieht (in anderen Gefechten würde das den Kampf spürbar leichter machen)
 const br=SONDER[war.kind]?.995:war.kind==="handel"&&a.side===b.side&&!a.mel&&!b.mel?.5**dt:.9;a.v*=br;b.v*=br}}
/* Abbrechen: ist kein kampflustiger Gegner in der Nähe, geht es umsonst (auch die Jagd auf Fliehende). Sonst holt der Pirat dich ein und nimmt sich seinen Teil */
const raub=()=>war.kind==="pirat"||war.kind==="korsar";
function abbruchArt(){const U=war.units.filter(u=>u.side===0&&!u.ally&&alive(u));if(U.some(u=>u.mel))return raub()?"aufgabe":"mel";if(!raub())return"abbruch";
 return war.units.some(e=>e.side===1&&alive(e)&&e.hp>=22&&U.some(u=>Math.hypot(u.x-e.x,u.y-e.y)<ABNAH))?"aufgabe":"abbruch"}
const ABNAH=450;
function warAb(){if(!war||war.over)return;if(SONDER[war.kind])return askBox(SONDER[war.kind].ab(),()=>war&&!war.over&&end("fled"),"Weiterfahren","Aufgeben");if(war.sp?.geist?.frist!=null)return end(siegArt());const a=abbruchArt(),k=war.kind,f=war.units.filter(u=>raub()&&u.side===1&&(u.lost||u.kid!=null)).map(u=>"die "+u.name),beute=war.units.some(u=>u.side===1&&u.taken);
 if(a==="mel"){war.msg="Erst aus dem Enterkampf lösen: Rückzug.";return}
 askBox(`<b>Kampf abbrechen?</b><br>${a==="aufgabe"?`Der Gegner ist zu nah, um einfach wegzufahren. Er nimmt sich ${k==="korsar"?"Lösegeld aus der Reisekasse":war.units.some(u=>u.side===0&&u.ref?.hold&&load(u.ref))?`${WEGGIB*100} % der Ladung`:"Lösegeld, höchstens 800 Taler"}, dann lässt er euch ziehen.`:k==="stadt"?"Der Überfall ist dann gescheitert, und die Stadt ächtet dich 90 Tage. Zerstörte Türme bleiben zerstört.":k==="wehr"?`Dann stehen die Türme von ${T[war.ort][0]} allein da, und die Piraten stürmen sofort.`:k==="vorstoss"?"Die Händler sind dann verloren.":k==="nest"?"Ihr zieht euch zurück.":k==="duell"?`Das Duell ist dann verloren, und der Einsatz von ${f(war.foe.geld)} Talern geht an ${S.houses[war.foe.h].n}.`:"Ihr lasst den Gegner ziehen. Das kostet nichts."}${f.length?`<br>Er behält ${f.join(" und ")}.`:""}${beute&&k==="handel"?"<br>Was ihr geentert habt, gehört euch.":beute&&raub()?"<br>Geenterte Piratenschiffe lasst ihr zurück.":""}`,()=>war&&!war.over&&end(k==="handel"&&beute?"taken":raub()||k==="handel"?a:"fled"),"Weiterkämpfen","Abbrechen")}
$("waus").onclick=warAb;
/* Ergebnis an die Spielregeln geben */
function end(res){if(war.over)return;war.over=res;if(SONDER[war.kind])return SONDER[war.kind].fertig(res);if(war.foe?.exp)return korsarEnde(res);const{kind,s,foe}=war;
 // Das Gefecht läuft nur hier. Ergebnis als ein Befehl mit einfachen Werten, die Welt wendet es an (gefechtEnde in befehle.js)
 const fort=u=>["lost","fled","abbruch","aufgabe"].includes(res)||res==="escaped"&&u.fled,own=war.units.filter(u=>(u.side===0||u.lost)&&u.kid==null&&!u.ally&&u.ref).map(u=>[u.ref.id,Math.round(u.hp),Math.round(u.lost?u.c0??u.crew:u.crew),u.dead?1:u.lost?kind==="pirat"&&fort(u)?4:2:0,u.name]),
  // Schon früher gekaperte Schiffe: [id, 1 gesunken / 0 wieder deins, Leute]
  frei=war.units.filter(u=>u.kid!=null&&(u.dead||u.side===0||!fort(u))).map(u=>[u.kid,u.dead?1:0,u.side===0?Math.round(u.crew):0]),
  pir=kind==="wehr"?[]:war.units.filter(u=>u.side===1&&u.ref&&S.pir?.includes(u.ref)).map(u=>[u.ref.id,Math.round(u.hp)]),lead=war.units.find(u=>u.me&&alive(u))?.ref?.id??null;
 let vor=null;if(kind==="pirat"&&foe.tru)vor={tru:war.units.some(u=>u.ally&&(u.dead||u.lost))?1:0,frei:war.units.some(u=>u.ally&&u.safe)?1:0};if(kind==="vorstoss"){const mine=war.units.filter(u=>u.side===0&&!u.ally),pz=war.units.filter(u=>u.side===1);
  vor={lostA:war.units.filter(u=>u.ally&&(u.dead||u.lost)).length,fast:!!(war.first&&!war.first.ally&&war.first.side===0&&war.first.spd>=Math.max(...mine.map(u=>u.spd))-1e-9),share:pz.filter(u=>u.dead||u.taken).length/Math.max(1,pz.length),foe:{...foe}}}
 // Kaperfahrt: Welche Begleiter sind weg (vor.esc), und wie viele Schiffe des Zugs insgesamt (vor.weg)
 if(kind==="handel"){const L=war.units.filter(u=>u.side===1&&(u.dead||u.taken));const K=war.units.find(u=>u.side===1&&u.ref===foe);vor={esc:L.filter(u=>u.ei!=null).map(u=>u.ei),ent:L.filter(u=>u.ei!=null&&u.taken).map(u=>u.ei),kopf:K?.taken?2:K?.dead?1:0,weg:L.length}}
 if(kind==="pirat"){const L=war.units.filter(u=>u.side===1&&u.kid==null&&!u.lost);vor={...vor,ent:L.filter(u=>u.taken).length,tot:L.filter(u=>u.dead).length}}
 // Verteidigung: wie viele Piratenschiffe weg sind und wie es dem Rest geht
 if(kind==="wehr"){const A=war.units.filter(u=>u.side===1),da=A.filter(u=>!u.dead&&!u.taken);vor={weg:A.length-da.length,hp:da.length?Math.round(sum(da.map(u=>u.hp))/da.length):0}}
 const fid=kind==="stadt"?foe:kind==="vorstoss"?null:foe.id;
 // Weitere geenterte Schiffe: Beim Verband steckt das erste schon im normalen Sieg, beim Händlerzug nur das Handelsschiff selbst (vor.kopf), Wachschiffe zählen alle
 const zu=kind==="vorstoss"?[]:war.units.filter(u=>u.side===1&&u.taken&&u.kid==null).slice(kind==="pirat"||kind==="handel"&&vor.kopf===2?1:0),mehr=zu.map(u=>({k:u.k,q:u.ref===foe?0:u.ref?.q||0,tr:u.ref?.tr||"cap",arms:u.arms})),alt=new Set(S.ships.map(x=>x.id));
 // Vor der Stadt: jeder Turm mit seinem Rest in Prozent (0 = Ruine) und die Zahl der verlorenen Wachschiffe, egal wie das Gefecht ausgeht
 const wehr=war.ort!=null?[war.units.filter(u=>u.turm!=null).map(u=>[u.turm,u.dead?0:Math.max(1,Math.round(u.hp))]),war.units.filter(u=>(kind==="wehr"?u.wache:u.side===1&&!u.still)&&(u.dead||u.taken||u.lost)).length]:null;
 if(mpGuest())mpWar(false,s);cmd("gefechtEnde",[kind,s.id,fid,res,own,pir,lead,vor,mehr,frei,wehr,spFund()],r=>warShow(kind,s,foe,res,r,alt))}
function warShow(kind,s,foe,res,r,alt){r=r||"";const sl=s,PZ=res==="taken"?S.ships.filter(x=>x.prise&&!alt.has(x.id)&&x.prise.d>=Math.floor(S.t)-1):[],pz=PZ[0];save();const gut=res!=="lost"&&res!=="aufgabe"&&!/gekapert und segelt/.test(r)&&(kind==="wehr"?/gerettet|gehalten/:/Sieg|ausgehoben|plündert|kapert|entert|versenkt|gehört|schlägt|erlöst|entkommen\.( Aus |$)/).test(r);if(gut&&!["escaped","fled","abbruch","aufgabe"].includes(res))sfx("seesieg",.9);$("warend").innerHTML=`<h2>${gut?"Gefecht vorbei":res==="abbruch"?"Abgebrochen":res==="aufgabe"?"Aufgegeben":res==="fled"&&(kind==="stadt"||kind==="nest")?"Rückzug":"Bitter"}</h2>${kind==="handel"&&/entert/.test(r)&&!/Konvoi/.test(r)?kaperAnim(s,foe.k??1,/gehört jetzt dir/.test(r)):""}${siegHtml(r,foe?.k??1,kind==="pirat"||kind==="wehr"||kind==="nest")}<p>${beuteWeg(pz?r.replace(/ An Bord: [^.]*\./g,""):r)}</p>${beuteHtml(r)}${PZ.map(p=>`<div class="prise"><b>An Bord der ${p.name}</b>${prizeWare(p)}</div>`).join("")}${capHtml(sl,gut?"win":"lose")}<div class="row">${PZ.map(p=>`<button data-pz="${p.id}">${PZ.length>1?p.name:"Prise"} ansehen</button>`).join("")}<button class="go" id="warok">Weiter</button></div>`;$("warend").hidden=false;const ok=$("warok");ok.disabled=true;setTimeout(()=>{ok.disabled=false;ok.focus({preventScroll:true})},600)}
function closeWar(){logGesehen();war=null;$("war").hidden=true;$("warend").hidden=true;draw(true);dirty=true}

/* Zeichnen */
const wcv=$("wcv"),wcx=wcv.getContext("2d");let WV={w:1,h:1,z:1},warT0=0;const wpat={};
// Kommt der Rechner nicht mit, wird das Gefecht stufenweise in kleinerer Auflösung gezeichnet. Bringt eine Stufe nichts, geht es zurück und bleibt so. Jedes Gefecht versucht es wieder eine Stufe schöner. Stufe: [Auflösung, gemalte statt 3D-Schiffe]
const WQS=[[1,0],[.8,0],[.65,0],[.65,1],[.5,1]];let warQ=0,warM=null;
const warQNeu=()=>{warM=null;try{warQ=clamp((+localStorage.getItem("kz-wq")||0)-1,0,WQS.length-1)}catch{}},ohneKarte=()=>S.layers?.flachShips==null&&SCHIFF3D.lahm(),warD3=n=>!WQS[warQ][1]&&!ohneKarte()&&dreiAn(n);
const warQSet=q=>{warQ=q;wsize();try{localStorage.setItem("kz-wq",q)}catch{}};
function warTakt(ms){const M=warM||={n:-20,s:0,alt:0,fest:false};if(M.fest||document.hidden||ms>400)return;if(++M.n<=0)return;M.s+=ms;if(M.n<50)return;const a=M.s/M.n;M.n=-10;M.s=0;
 if(M.alt&&a>M.alt*.92){M.fest=true;warQSet(warQ-1);return}M.alt=0;if(a>21&&warQ<WQS.length-1){M.alt=a;warQSet(warQ+1)}}
// Rauch, Pulverdampf, Staub und Mündungsfeuer als weiche Tupfen
const RAUCH=[[0,"rgba(60,55,50,.8)"],[.45,"rgba(60,55,50,.42)"],[1,"rgba(60,55,50,0)"]],PULVER=[[0,"rgba(244,242,234,.95)"],[.45,"rgba(232,230,222,.55)"],[1,"rgba(225,224,216,0)"]],STAUB=[[0,"rgba(190,170,138,.95)"],[.5,"rgba(176,156,126,.5)"],[1,"rgba(170,150,120,0)"]],BLITZ=[[0,"rgba(255,250,215,1)"],[.3,"rgba(255,205,95,.9)"],[1,"rgba(255,130,30,0)"]];
// Weicher runder Fleck, einmal gemalt und dann nur noch gestempelt
const TUPF={};function warTupf(n,st){if(TUPF[n])return TUPF[n];const k=TUPF[n]=document.createElement("canvas");k.width=k.height=128;const x=k.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);for(const[a,f]of st)g.addColorStop(a,f);x.fillStyle=g;x.fillRect(0,0,128,128);return k}
// Welle oder Schaumkrone als Stempel, je Windrichtung und Bildgröße. mal zeichnet mit dem Wind (wx, wy) in Weltmaß um 0, 0
const WSTEMP={};function warStempel(n,rad,px,wx,wy,mal){const k=WSTEMP[n]||={},sig=Math.round(px*8)+"/"+Math.round(Math.atan2(wy,wx)*40);if(k.sig===sig)return k.cv;k.sig=sig;const cv=k.cv||=document.createElement("canvas");cv.width=cv.height=Math.max(8,Math.ceil(rad*2*px));const x=cv.getContext("2d");x.setTransform(px,0,0,px,cv.width/2,cv.height/2);x.lineCap="round";mal(x);return cv}
function wsize(){const b=wcv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1)*WQS[warQ][0];WV.w=b.width;WV.h=b.height;wcv.width=b.width*d;wcv.height=b.height*d;WV.z=clamp(Math.min(WV.w,WV.h)/760,.45,1)}
addEventListener("resize",()=>war&&wsize());
// Gemalte Schiffe (Schiffe 3): Bug zeigt je Bild etwas anders nach unten, BOW gleicht das aus
const BOW={k0:1.0,k1:1.75,k2:2.35,k3:2.55,pirat:1.7,kriegsholk:2.0};
const warImg=u=>u.pir&&!deins(u)?"pirat":u.wache||u.side===1&&war.kind==="stadt"?"kriegsholk":"k"+(u.len<40?0:u.len<52?1:u.len<66?2:3);
// Schräge Ansicht wie auf der Karte: Bild je Kurs, dazwischen leicht gedreht
const warShip=u=>u.pir&&!deins(u)&&!foreign(u.k)?(u.len<45?"kaperjolle":"pirat"):u.wache||u.side===1&&war.kind==="stadt"?"kriegsholk":MAPSHIP[u.k??1]||"kogge";
// Eigene Schiffe tragen auch im Gefecht die gewählte Segelfarbe
const mySail=u=>u.tuch||(u.side===0&&!u.ally&&u.ref&&!foreign(u.k)?shipCol(u.ref):null);
function isoShip(u){const n=warShip(u),[v,fl,rest]=shipView(u.a),p="karte/schiffe/r/"+n+"_"+v;if(S.layers?.classicShips&&!foreign(u.k)&&!DREH[n]&&!picOk(p))return false;const c=wcx,w=u.len*3;if(warDrei(c,n,u))return warBalken(u);c.save();c.translate(u.x,u.y);
 if(u.dead&&picOk("g147/wrecks")){const j=u.pir&&!deins(u)?19:u.k??1;c.globalAlpha=Math.max(0,1-u.dead/1.4);c.rotate(u.a);c.drawImage(pic("g147/wrecks"),j%5*184,Math.floor(j/5)*184,184,184,-w*.42,-w*.42,w*.84,w*.84);c.restore();return true}
 if(u.dead){c.globalAlpha=Math.max(0,1-u.dead/1.4);c.translate(0,u.dead*6);c.rotate(u.dead*.25)}else if(u.hp<40){const k=(40-u.hp)/40;c.translate(0,k*u.wid*.7);c.rotate(k*.18*(u.side?1:-1))}
 if(u.glow>0){c.shadowColor=`rgba(255,205,70,${Math.min(1,.35+u.glow/110)})`;c.shadowBlur=8+u.glow*.35}
 if(DREH[n]&&picOk("schiffe/dreh/"+n)){if(!calm.matches)c.rotate(Math.sin(war.t*1.3+u.x)*.018);if(!drehDraw(c,n,u.a,0,u.wid*.25,u.len*2.2,mySail(u)))drehDraw(c,n,u.a,0,u.wid*.25,u.len*2.2)}
 else if(S.layers?.classicShips&&!foreign(u.k)){
  c.rotate(rest*.5+Math.sin(war.t*1.3+u.x)*.025);if(fl)c.scale(-1,1);picDraw(c,p,0,u.wid*.9,w,.5,1,mySail(u))
 }else{
  if(!calm.matches)c.rotate(Math.sin(war.t*1.3+u.x)*.018);
  drawHullView(c,n,u.a,u.len*2.15,u.side===0&&u.ref?shipTier(grade(u.ref)):0,mySail(u))
 }
 c.shadowBlur=0;c.restore();return warBalken(u)}
// Echtes 3D-Schiff (js/schiff3d.js), Bauarten in DREIS. Schalter unter Seekarte (dreiAn). false: Bilder nehmen
function warDrei(c,n,u){if(!warD3(n))return false;const glanz=u.glow>0&&!u.dead;
 if(glanz&&SCHIFF3D.bereit(n)){c.save();c.translate(u.x,u.y);c.scale(1,.55);const g=c.createRadialGradient(0,0,u.len*.4,0,0,u.len*1.35);g.addColorStop(0,`rgba(255,205,70,${Math.min(.75,.25+u.glow/140)})`);g.addColorStop(1,"rgba(255,205,70,0)");c.fillStyle=g;c.beginPath();c.arc(0,0,u.len*1.35,0,7);c.fill();c.restore()}
 return u.dead>3.4||SCHIFF3D.vomBlatt(c,u.d3||={},u.x,u.y+u.wid*.25,u.len*2.2)}
// Alle sichtbaren 3D-Schiffe auf ein Blatt, höchstens gut 30-mal je Sekunde. Die Lage auf dem Wasser stimmt trotzdem in jedem Bild
let warBlattT=0;
function warBlatt(c,L,now){if(now-warBlattT<27&&L.every(u=>u.d3?.f||!warD3(warShip(u))))return;warBlattT=now;
 SCHIFF3D.blatt(c,L.filter(u=>warD3(warShip(u))).map(u=>({art:warShip(u),m:u.d3||={},lang:u.len*2.2,o:{a:u.a,wind:wW(),t:war.t,fahrt:u.v/70,segel:u.sail??1,hp:u.hp,tot:u.dead,phase:u.x0??=u.x,ruhig:calm.matches,farbe:mySail(u)}})))}
// Feuer, Punkt und Lebensbalken über dem Schiff, bei Piraten darüber die schwarze Flagge
function warBalken(u){const c=wcx;if(u.pir&&!u.dead)pirFlagge(c,u.x-u.len*.2,u.y-u.len*1.9-17,Math.max(20,u.len*.5),calm.matches?0:war.t);if(u.burn>0)picDraw(wcx,"schiffe/kampf/feuer",u.x,u.y,u.len*1.1);
 if(!u.dead){c.fillStyle=u.farbe||(u.side?"#d8382a":"#f0b429");c.beginPath();c.arc(u.x,u.y-u.len*1.9,u.ki?7:5,0,7);c.fill();if(u.ki)return true;const bw=u.len*1.3,by=u.y-u.len*1.9-14,h=clamp(u.hp,0,100)/100;c.fillStyle="#0009";c.fillRect(u.x-bw/2-1,by-1,bw+2,7);c.fillStyle=h>.6?"#4cc26a":h>.3?"#f0b429":"#e0442f";c.fillRect(u.x-bw/2,by,bw*h,5)}return true}
function topShip(u){if(isoShip(u))return;const n=warImg(u);if(picOk("schiffe/kampf/"+n)){const c=wcx;c.save();c.translate(u.x,u.y);
  if(u.dead){c.globalAlpha=Math.max(0,1-u.dead/1.4);picDraw(c,"schiffe/kampf/sinkt",0,0,u.len*2.6,.5,.5);c.restore();return}
  if(u.glow>0){c.shadowColor=`rgba(255,205,70,${Math.min(1,.35+u.glow/110)})`;c.shadowBlur=8+u.glow*.35}
  c.rotate(u.a-BOW[n]);picDraw(c,"schiffe/kampf/"+n,0,0,u.len*(n==="k0"?1.9:1.6),.5,.5);c.shadowBlur=0;c.restore();
  if(u.burn>0)picDraw(wcx,"schiffe/kampf/feuer",u.x,u.y+u.wid,u.len*1.1);
  c.fillStyle=u.side?"#d8382a":"#f0b429";c.beginPath();c.arc(u.x,u.y-u.len*1.1,5,0,7);c.fill();return}
 const c=wcx,L=u.len,Wd=u.wid;c.save();c.translate(u.x,u.y);c.rotate(u.a);if(u.dead){c.globalAlpha=Math.max(0,1-u.dead/1.2);c.scale(1-u.dead*.25,1-u.dead*.25)}
 if(u.glow>0){c.shadowColor=`rgba(255,205,70,${Math.min(1,.35+u.glow/110)})`;c.shadowBlur=8+u.glow*.35}
 const shabby=u.glow<0,hullC=shabby?"#6f675c":"#8a5230";c.fillStyle=hullC;c.beginPath();c.moveTo(L,0);c.quadraticCurveTo(L*.4,-Wd*1.15,-L*.8,-Wd);c.lineTo(-L,-Wd*.6);c.lineTo(-L,Wd*.6);c.lineTo(-L*.8,Wd);c.quadraticCurveTo(L*.4,Wd*1.15,L,0);c.fill();c.shadowBlur=0;
 c.fillStyle=shabby?"#9a9183":"#c08a55";c.beginPath();c.ellipse(-L*.05,0,L*.75,Wd*.65,0,0,7);c.fill();
 const sailC=u.pir?"#26262a":shabby?"#cfc6b4":"#f4efe2",bend=Math.cos(wW()-u.a)*.5;
 for(const mx of L>24?[L*.35,-L*.25]:[L*.1]){c.fillStyle=sailC;c.beginPath();c.moveTo(mx,-Wd*1.7);c.quadraticCurveTo(mx+6+bend*8,0,mx,Wd*1.7);c.lineTo(mx-3,Wd*1.7);c.quadraticCurveTo(mx+3+bend*8,0,mx-3,-Wd*1.7);c.fill();c.fillStyle=u.col||"#888";c.fillRect(mx-2,-Wd*.4,3,Wd*.8)}
 if(shabby){c.strokeStyle="#4a443c";c.lineWidth=1.5;c.beginPath();c.moveTo(-L*.5,-Wd*.3);c.lineTo(-L*.2,Wd*.2);c.moveTo(L*.1,-Wd*.5);c.lineTo(L*.3,-Wd*.1);c.stroke()}
 c.fillStyle=u.side?"#d8382a":"#f0b429";c.fillRect(-L-6,-3,7,6);c.restore()}
// Das Meer im Gefecht: dunkler als auf der Karte, je Gefecht eine andere Stimmung, mit tiefen und flachen Stellen, Wolkenschatten und Schaumkronen
const SEAS=[["#93b8cc","#04202f","#4fb0b4"],["#92bcba","#052b2c","#62bda6"],["#9dadbe","#111d2e","#8fb0c0"],["#86acca","#031a34","#4a9ac8"]];
function warSea(){if(war.sea)return war.sea;const rnd=Math.random,mood=war.foe?.mood||pick(SEAS),k=8,w=AW/k,h=AH/k,cv=document.createElement("canvas");cv.width=w;cv.height=h;const x=cv.getContext("2d"),blot=(col,n,a,lo,hi)=>{for(let i=0;i<n;i++){const X=rnd()*w,Y=rnd()*h,q=lo+rnd()*(hi-lo),g=x.createRadialGradient(0,0,0,0,0,q),dr=rnd()*3,fl=.35+rnd()*.5;g.addColorStop(0,col+a);g.addColorStop(1,col+"00");x.fillStyle=g;
  // Über den Rand hinaus auf der anderen Seite weiter, damit sich das Bild ohne Naht aneinanderlegen lässt
  for(const ox of[-w,0,w])for(const oy of[-h,0,h]){if(X+ox+q<0||X+ox-q>w||Y+oy+q<0||Y+oy-q>h)continue;x.save();x.translate(X+ox,Y+oy);x.rotate(dr);x.scale(1,fl);x.beginPath();x.arc(0,0,q,0,7);x.fill();x.restore()}}};
 blot(mood[1],60,"74",35,95);blot(mood[2],46,"48",18,65);blot(mood[1],36,"5c",15,40);
 return war.sea={mood,cv,caps:Array.from({length:620},()=>[rnd()*AW,rnd()*AH,9+rnd()*20,rnd()*6.283,rnd()]),rip:Array.from({length:1600},()=>[rnd()*AW,rnd()*AH,6+rnd()*9,rnd()]),clouds:Array.from({length:12},()=>[rnd()*AW,rnd()*AH,300+rnd()*330,.4+rnd()*.4])}}
// Das Wasser geht außerhalb des Gefechts weiter: box ist der sichtbare Ausschnitt, z der Zoom
function paintSea(c,now,box,z=1){const g=warSea(),[x0,y0,x1,y1]=box,bw=x1-x0,bh=y1-y0,KX=[],KY=[],t=war.t,wx=Math.cos(wW()),wy=Math.sin(wW()),wrap=(v,m)=>((v%m)+m)%m,still=calm.matches;
 const ok=picOk("karte/boden/see");if(ok&&!g.pat){// Farbstimmung gleich ins Muster gerechnet, das spart eine Lage über das ganze Bild
  const b=pic("karte/boden/see"),k=document.createElement("canvas"),kx=k.getContext("2d");k.width=b.naturalWidth;k.height=b.naturalHeight;kx.drawImage(b,0,0);kx.globalCompositeOperation="multiply";kx.fillStyle=g.mood[0];kx.fillRect(0,0,k.width,k.height);g.pat=c.createPattern(k,"repeat");g.pat2=c.createPattern(k,"repeat")}
 c.fillStyle=ok?g.pat:"#0f5566";c.fillRect(x0,y0,bw,bh);
 for(let i=Math.floor(x0/AW);i*AW<x1;i++)KX.push(i*AW);for(let i=Math.floor(y0/AH);i*AH<y1;i++)KY.push(i*AH);
 // Zweite, größere und gedrehte Lage darüber: so wiederholt sich das Muster nicht mehr sichtbar
 if(ok){g.pat2.setTransform?.(new DOMMatrix().translate(wx*t*5,wy*t*5).rotate(37).scale(2.6));c.globalAlpha=.45;c.fillStyle=g.pat2;c.fillRect(x0,y0,bw,bh);c.globalAlpha=1}
 for(const kx of KX)for(const ky of KY)c.drawImage(g.cv,kx,ky,AW,AH);
 for(const[X,Y,q,f]of g.clouds){const x=wrap(X+wx*t*14,AW+q*2)-q,y=wrap(Y+wy*t*14,AH+q*2)-q;if(x+q<x0||x-q>x1||y+q<y0||y-q>y1)continue;c.drawImage(warTupf("wolke",[[.2,"rgba(2,16,26,.3)"],[1,"rgba(2,16,26,0)"]]),x-q,y-q*f,q*2,q*2*f)}
 // Kleine Wellen und Schaumkronen laufen mit dem Wind, jede in ihrem eigenen Takt
 const far=(x,y)=>x<x0-30||x>x1+30||y<y0-30||y>y1+30,m=still?0:t*20,px=c.getTransform().a;
 const bogen=(x,l,b)=>{x.beginPath();x.moveTo(-wy*l,wx*l);x.quadraticCurveTo(wx*l*b,wy*l*b,wy*l,-wx*l);x.stroke()};
 const W=[0,1].map(lay=>warStempel("welle"+lay,14,px*1.3,wx,wy,x=>{x.strokeStyle=lay?"rgba(190,232,232,.3)":"rgba(150,205,212,.18)";x.lineWidth=lay?1.8:1.4;bogen(x,10.5,.7)}));
 for(const[X,Y,l,f]of g.rip){if(z<.3&&f*100%2<1)continue;const xa=wrap(X+wx*m*(.7+f*.6),AW),ya=wrap(Y+wy*m*(.7+f*.6),AH),q=14*l/10.5;for(const kx of KX)for(const ky of KY){const x=xa+kx,y=ya+ky;if(!far(x,y))c.drawImage(W[f>.5?1:0],x-q,y-q,q*2,q*2)}}
 const K=warStempel("krone",26,px*1.3,wx,wy,x=>{const l=19;x.strokeStyle="#eefafa";x.lineWidth=2.4;bogen(x,l,.45);x.lineWidth=1.2;x.beginPath();x.moveTo(-wy*l*.5-wx*7,wx*l*.5-wy*7);x.lineTo(wy*l*.35-wx*7,-wx*l*.35-wy*7);x.stroke()});
 for(const[X,Y,l,ph,f]of g.caps){const a=Math.sin((still?1:t)*(.5+f*.5)+ph);if(a<=.25)continue;const xa=wrap(X+wx*m*.8,AW),ya=wrap(Y+wy*m*.8,AH),q=26*l/19;for(const kx of KX)for(const ky of KY){const x=xa+kx,y=ya+ky;if(far(x,y))continue;c.globalAlpha=(a-.25)*.75;c.drawImage(K,x-q,y-q,q*2,q*2)}}c.globalAlpha=1}
/* Insel: Flachwasser, Sand, Gras, Felsen und Bäume werden einmal gemalt, sobald alle Bilder da sind (o.bild). Nur die Brandung läuft jedes Mal neu */
const isleM=o=>o.r*1.2+92;
// Palmen sehen das ganze Jahr gleich aus
const baumBild=(n,sn)=>"stadt/baum/"+(n.startsWith("palme")?"":sn?"w_":season()===2?"h_":"")+n;
function isleBild(o){if(o.bild)return o.bild;const sn=war.sn,gras=sn?"stadt/boden/schnee":"karte/boden/wiese",fels="stadt/land/fels"+(sn?"_w":""),L=[...o.tr.map(([a,f,n])=>({p:baumBild(n,sn),x:Math.cos(a)*o.r*f,y:Math.sin(a)*o.r*f+14,w:n==="busch"?30:44})),...o.fe.map(([a,f,g])=>({p:fels,x:Math.cos(a)*o.r*f,y:Math.sin(a)*o.r*f+8,w:o.r*g})),...(o.ding||[])].sort((a,b)=>a.y-b.y),
  da=[gras,...L.map(q=>q.p)].map(picOk).every(Boolean),M=isleM(o),k=Math.min(1.6,900/M),cv=document.createElement("canvas");cv.width=cv.height=Math.ceil(M*2*k);const x=cv.getContext("2d");x.setTransform(k,0,0,k,M*k,M*k);
 const path=(g,q=0)=>{x.beginPath();for(let i=0,n=Math.max(80,Math.round(o.r/3));i<=n;i++){const a=i/n*6.2832,r=isleR(o,a)+g+q*Math.sin(a*11+o.r)+q*.6*Math.sin(a*23);x[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r)}x.closePath()},hell=warSea().mood[2];
 for(const g of[78,68,59,50,42,34,27,20]){path(g);x.fillStyle=hell+"1c";x.fill()}for(const g of[24,18,12]){path(g);x.fillStyle="#d7efcf2a";x.fill()}
 path(8,1.2);x.fillStyle=sn?"#b9c3c6":"#a98c58";x.fill();path(4,1.2);x.fillStyle=kSand(x,sn);x.fill();
 path(-7,2.4);x.fillStyle=picOk(gras)?x.createPattern(pic(gras),"repeat"):sn?"#e8edf0":"#6f9a45";x.fill();x.save();x.clip();path(-7,2.4);x.strokeStyle=sn?"#8fa6b444":"#4f6a2577";x.lineWidth=9;x.stroke();const g=x.createLinearGradient(-o.r,-o.r,o.r,o.r);g.addColorStop(0,"rgba(255,250,210,.16)");g.addColorStop(1,"rgba(16,28,12,.26)");x.fillStyle=g;x.fillRect(-M,-M,M*2,M*2);x.restore();
 for(const q of L)kDing(x,q,sn);if(da)o.bild=cv;return cv}
function paintIsle(c,o){const M=isleM(o),t=calm.matches?0:war.t;c.drawImage(isleBild(o),o.x-M,o.y-M,M*2,M*2);
 c.strokeStyle="#eefaf6";for(let i=0;i<2;i++){const q=(t*.1+i*.5+o.r*.13)%1,g=26*(1-q)+8,n=Math.max(48,Math.round(o.r/5));c.beginPath();for(let j=0;j<=n;j++){const a=j/n*6.2832,r=isleR(o,a)+g+2.4*Math.sin(a*7+t*.3+i);c[j?"lineTo":"moveTo"](o.x+Math.cos(a)*r,o.y+Math.sin(a)*r)}c.globalAlpha=Math.sin(Math.PI*q)*.6;c.lineWidth=1.4+2.2*q;c.stroke()}c.globalAlpha=1}
// Treibgut gesunkener Schiffe: Planken und ein paar Fässer
function paintTreib(c,f){const t=calm.matches?0:war.t;c.save();c.globalAlpha=Math.min(1,f.t*2)*Math.min(1,(34-f.t)/8);c.translate(f.x,f.y+Math.sin(t*1.5+f.p)*1.4);if(f.fass)picDraw(c,"karte/meer/fass",0,5,17);else{c.rotate(f.a+Math.sin(t*.6+f.p)*.12);c.fillStyle="#0412183a";c.fillRect(-f.w,0,f.w*2,4);c.fillStyle="#7d5c39";c.fillRect(-f.w,-2,f.w*2,3.6);c.fillStyle="#a37d50";c.fillRect(-f.w,-2,f.w*2,1.1)}c.restore()}
// Grenze des Gefechts: draußen etwas dunkler, dazu ein schlichter Rahmen. An Land gibt es oben keine
function paintRand(c,box,z){const[x0,y0,x1,y1]=box,a=-AGR,X=AW+AGR,Y=AH+AGR,oben=war.land?ufer(a):a;if(x0>a&&x1<X&&(war.land||y0>a)&&y1<Y)return;
 c.save();c.fillStyle="rgba(3,18,32,.42)";c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.rect(a,Math.min(oben,y0),X-a,Y-Math.min(oben,y0));c.fill("evenodd");
 const zug=()=>{c.beginPath();if(war.land){c.moveTo(a,oben);c.lineTo(a,Y);c.lineTo(X,Y);c.lineTo(X,ufer(X))}else c.rect(a,a,X-a,Y-a)};
 zug();c.strokeStyle="rgba(255,240,200,.75)";c.lineWidth=2.5/z;c.stroke();c.restore()}
// Wohin ein Gegner gleich feuert: rote Bahn, die kurz vor der Salve kräftiger wird. Wer sie verlässt, ist ausgewichen
function paintAim(c,u,z){const w=u.tele;if(!w)return;const k=clamp(1-(w.t-war.t)/AIMT,0,1),p=u.a+(w.sd?1:-1)*Math.PI/2,a=u.still?u.aim:p+clamp(ang(w.aim-p),-.38,.38),L=Math.min(Math.max(...warArms(u,w.sd).map((n,i)=>n&&!u.rl[w.sd][i]?WPN[i][3]+fern(u,null):0)),w.d+90),h=u.still?16:u.len*.62;
 c.save();c.translate(u.x,u.y);c.rotate(a);const g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,`rgba(255,92,60,${.12+k*.3})`);g.addColorStop(1,"rgba(255,92,60,0)");c.fillStyle=g;c.beginPath();c.moveTo(0,-h);c.lineTo(L,-h-L*.08);c.lineTo(L,h+L*.08);c.lineTo(0,h);c.fill();c.restore()}
function paintRuf(c,u,z){const w=u.tele;if(!w)return;const k=clamp(1-(w.t-war.t)/AIMT,0,1);
 c.fillStyle="#ff6a4a";c.strokeStyle="#2a0d06";c.lineWidth=4/z;c.font="bold "+20/z+"px sans-serif";c.textAlign="center";c.globalAlpha=.4+k*.6;const y=u.still?u.y-(KBAU[u.bau]?.[0]||100)*kMass(war.kueste)-(war.kueste.stadt?30:58):u.y-u.len*1.9-22/z;c.strokeText("!",u.x,y);c.fillText("!",u.x,y);c.globalAlpha=1}
// Enterkampf: Tauziehen-Balken über den Schiffen, gold deine Leute, rot die anderen
function paintMelee(c,g,z){const L=[...g.a,...g.b];if(!L.length)return;const x=sum(L.map(u=>u.x))/L.length,y=Math.min(...L.map(u=>u.y-u.len*1.9))-30/z,a=gMen(g.a),b=gMen(g.b),pa=gPow(g,0),pb=gPow(g,1),w=150/z,h=12/z,q=pa/Math.max(1,pa+pb);
 c.fillStyle="#1b0f08e0";c.fillRect(x-w/2-2/z,y-2/z,w+4/z,h+4/z);c.fillStyle="#f0b429";c.fillRect(x-w/2,y,w*q,h);c.fillStyle="#d8382a";c.fillRect(x-w/2+w*q,y,w*(1-q),h);
 c.font="bold "+13/z+"px Alegreya Sans,sans-serif";c.lineWidth=3/z;c.strokeStyle="#1b0f08";c.fillStyle="#fff";c.textAlign="left";c.strokeText(a+" Mann",x-w/2,y-6/z);c.fillText(a+" Mann",x-w/2,y-6/z);c.textAlign="right";c.strokeText(b+" Mann",x+w/2,y-6/z);c.fillText(b+" Mann",x+w/2,y-6/z);c.textAlign="center"}
const ANFAHRT=3.5;
// Nebelbänke aus denselben ausgefransten Schwaden wie auf der Seekarte, sie ziehen gegeneinander
function warNebel(c,box){for(const f of war.fog){const w=f.r*3.1,h=f.r*2.3;if(f.x+w<box[0]||f.x-w>box[2]||f.y+h<box[1]||f.y-h>box[3])continue;f.p.forEach(([a,d,s],i)=>{const q=.55+s*.6,x=f.x+Math.cos(a+war.t*.04*(i%2?1:-1))*f.r*d*.42,y=f.y+Math.sin(a+war.t*.04)*f.r*d*.34;c.globalAlpha=i<2?.95:.6;c.drawImage(KZWETTER.bild("n",i%3),x-w*q/2,y-h*q/2,w*q,h*q)});c.globalAlpha=1}}
function wpaint(now){const c=wcx,r=wcv.width/WV.w,m=sel()||war.units[0];
 const ships=war.units.filter(u=>alive(u)&&zeigt(u,m)),sp=war.sp;
 // Die Kamera hält, was in der Nähe kämpft, und den nächsten Gegner. Weiter Entferntes zeigen der Pfeil am Rand und die Übersicht
 const weit=u=>Math.hypot(u.x-m.x,u.y-m.y),naechst=ships.filter(u=>u.side).sort((a,b)=>weit(a)-weit(b))[0];
 // Anfahrt: die ersten Sekunden zeigt sie die ganze Stadt oder Bucht mit allen Türmen, dann geht sie zu den Schiffen
 const an=war.land&&war.t<ANFAHRT&&!war.pan&&!war.zoom,im=an?war.units.filter(u=>u===m||u.fest&&alive(u)):ships.filter(u=>u===m||u===naechst&&weit(u)<1900||weit(u)<(u.still?700:900));
 const xs=im.map(u=>u.x).concat(m.x),ys=im.map(u=>u.y).concat(m.y);
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const fit=Math.min(WV.z*(war.land&&WV.w>700?.8:1),(WV.w-100)/(right-left+1),Math.max(130,WV.h-410)/(bottom-top+1));
 // Sanft nachziehen, statt zu springen, wenn ein Schiff dazukommt oder sinkt
 const frei=!war.pan&&!war.zoom,zz=Math.max(an?.16:.21,fit),ziel=[(left+right)/2,(top+bottom)/2+(WV.h>500?60/zz:0),zz],si=war.sicht;
 // Vor Stadt und Versteck rückt sie zum nächsten Turm, soweit die Schiffe im Bild bleiben. So sieht man, wogegen man kämpft
 if(war.land&&!an){const tu=war.units.filter(u=>u.fest&&alive(u)).sort((a,b)=>weit(a)-weit(b))[0];if(tu){const sx=Math.max(0,(WV.w/zz-(right-left))/2-130/zz),sy=Math.max(0,(WV.h/zz-(bottom-top))/2-(WV.h>500?270:130)/zz);ziel[0]+=clamp(tu.x-ziel[0],-sx,sx);ziel[1]+=clamp(tu.y-ziel[1],-sy,sy)}}
 if(SONDER[war.kind]?.sicht)[ziel[0],ziel[1],ziel[2]]=SONDER[war.kind].sicht(m);else if(sp?.offen)[ziel[0],ziel[1],ziel[2]]=spSicht(m,ships);
 if(frei)war.sicht=si&&!calm.matches?si.map((v,i)=>v+(ziel[i]-v)*(1-Math.exp(-Math.min(.1,(now-(war.sichtT||now))/1000)*(sp?.offen&&i===2?ziel[2]<v?3.6:1.2:2.8)))):ziel;war.sichtT=now;
 const z=war.zoom||(frei?war.sicht[2]:ziel[2]),P=AGR+Math.min(160,WV.w*.2/z);
 const [cx,cy]=war.pan||(war.zoom?[m.x,m.y]:war.sicht);
 const cxp=WV.w>(AW+2*P)*z?AW/2:clamp(cx,WV.w/2/z-P,AW+P-WV.w/2/z),cyp=WV.h>(AH+2*P)*z?AH/2:clamp(cy,WV.h/2/z-(war.land?WV.h>500?KOBEN/z:0:P),AH+P-WV.h/2/z),box=[cxp-WV.w/2/z,cyp-WV.h/2/z,cxp+WV.w/2/z,cyp+WV.h/2/z];
 if(war.pan)war.pan=[cxp,cyp];if(!frei)war.sicht=[cxp,cyp,z];war.cam=[cxp,cyp,z];c.setTransform(1,0,0,1,0,0);c.fillStyle="#0b3a4a";c.fillRect(0,0,wcv.width,wcv.height);c.setTransform(r*z,0,0,r*z,(WV.w/2-cxp*z)*r,(WV.h/2-cyp*z)*r);
 paintSea(c,now,box,z);paintRand(c,box,z);
 SONDER[war.kind]?.wasser?.(c,box,z,now,m);if(sp)spTief(c,box,now);
 for(const o of war.isles){if(sp&&(o.art||o.wrack))continue;const q=o.r*1.3+80;if(o.x+q>box[0]&&o.x-q<box[2]&&o.y+q>box[1]&&o.y-q<box[3])paintIsle(c,o)}
 for(const f of war.treib)paintTreib(c,f);
 SONDER[war.kind]?.unten?.(c,box,z,now,m);
 // Nacht und Gewitter liegen über den Schiffen, aber unter allen Anzeigen: Zielkegel, Reichweiten und Rufe bleiben hell
 const wx=Math.cos(wW()),wy=Math.sin(wW()),dunkel=sp&&(sp.nacht||sp.gew),ziele=()=>{for(const u of war.units)if(u.side===1&&alive(u)&&u.tele&&zeigt(u,m))paintAim(c,u,z)};
 if(!dunkel)ziele();
 if(war.land)paintKueste(c,box,now);
 const da=war.units.filter(u=>!u.still&&!u.gone&&(u.dead||zeigt(u,m))&&u.x>box[0]-u.len*2&&u.x<box[2]+u.len*2&&u.y>box[1]-u.len*2&&u.y<box[3]+u.len*3.2);if(sp){warBlatt(c,[...da.filter(spImBlatt),...(sp.geist?.al>.02?[sp.geist]:[])],now);spEbene(c,da,box)}else{warBlatt(c,da,now);for(const u of da)topShip(u)}
 if(dunkel){warNebel(c,box);spOben(c,box,z,now,r);ziele()}
 for(const u of war.units){if(u.side||u.still||!alive(u))continue;if(war.grp?.includes(u)){c.globalAlpha=.9;c.strokeStyle="#ffe68b";c.lineWidth=2/z;c.beginPath();c.arc(u.x,u.y,u.len*1.05,0,7);c.stroke()}const on=u===m;c.globalAlpha=on?.95:.45;c.lineWidth=on?2.5:1.5;
  if(on&&!u.mel&&!SONDER[war.kind])for(const sd of [0,1]){
   const a=warArms(u,sd),range=Math.max(...a.map((n,i)=>n?WPN[i][3]:0));if(!range)continue;
   const d=u.a+(sd?1:-1)*Math.PI/2,targets=u.tgt?[u.tgt]:ships.filter(t=>t.side);
   const inside=i=>targets.some(t=>Math.abs(ang(Math.atan2(t.y-u.y,t.x-u.x)-d))<.38&&Math.hypot(t.x-u.x,t.y-u.y)<=WPN[i][3]+fern(u,t));
   const rings=a.flatMap((n,i)=>n?[i]:[]).sort((i,j)=>WPN[j][3]-WPN[i][3]);
   c.save();
   for(const i of rings){
    const reach=WPN[i][3],ready=!u.rl[sd][i],col=!ready?"#ffd05e":inside(i)?"#55ff93":"#ffd6c9";
    c.beginPath();c.arc(u.x,u.y,reach,d-.38,d+.38);
    c.strokeStyle=col;c.lineWidth=(ready&&inside(i)?2:1)/z;c.setLineDash(ready?[]:[4/z,3/z]);c.stroke();
    if(ready&&inside(i)){c.lineTo(u.x,u.y);c.fillStyle=col+"0c";c.fill()}
   }
   c.setLineDash([]);c.strokeStyle="#ffffff55";c.lineWidth=1/z;
   for(const theta of [d-.38,d+.38]){c.beginPath();c.moveTo(u.x,u.y);c.lineTo(u.x+Math.cos(theta)*range,u.y+Math.sin(theta)*range);c.stroke()}
   const col=rings.some(i=>inside(i)&&!u.rl[sd][i])?"#55ff93":"#fff4d8";
   c.font="bold "+12/z+"px sans-serif";c.textAlign="center";c.fillStyle="#082e36";
   const labelDistance=Math.min(range*.8,Math.min(WV.w,WV.h)*.26/z);
   const x=u.x+Math.cos(d)*labelDistance,y=u.y+Math.sin(d)*labelDistance;
   c.fillRect(x-15/z,y-9/z,30/z,18/z);c.fillStyle=col;c.fillText(sd?"Stb.":"Bb.",x,y+4/z);c.restore()
  }
  c.setLineDash([7,6]);if(u.go){c.strokeStyle="#f0b429";c.beginPath();c.moveTo(u.x,u.y);c.lineTo(u.go.x,u.go.y);c.stroke();c.setLineDash([]);c.beginPath();c.arc(u.go.x,u.go.y,9,0,7);c.moveTo(u.go.x-5,u.go.y);c.lineTo(u.go.x+5,u.go.y);c.moveTo(u.go.x,u.go.y-5);c.lineTo(u.go.x,u.go.y+5);c.stroke()}
  if(u.tgt&&zeigt(u.tgt,m)){const t=u.tgt;c.strokeStyle="#ff5a4a";c.beginPath();c.moveTo(u.x,u.y);c.lineTo(t.x,t.y);c.stroke();c.setLineDash([]);c.lineWidth=3;c.beginPath();c.arc(t.x,t.y,t.len*1.15,0,7);c.stroke()}
  c.setLineDash([]);if(on){c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.ellipse(u.x,u.y,u.len*1.05,u.len*1.05,0,0,7);c.stroke()}c.globalAlpha=1}
 if(m&&alive(m)){const[,col]=windWord(m.a);c.strokeStyle=col;c.lineWidth=3;c.globalAlpha=.8;c.beginPath();c.arc(m.x,m.y,m.len*1.25,0,7);c.stroke();const wa=wW(),R1=m.len*1.25;c.fillStyle=col;c.save();c.translate(m.x+Math.cos(wa)*R1,m.y+Math.sin(wa)*R1);c.rotate(wa);c.beginPath();c.moveTo(10,0);c.lineTo(-6,-7);c.lineTo(-6,7);c.fill();c.restore();
  // Schnellste Richtung: mit dem Wind
  const L2=m.len*4.2,ex=m.x+Math.cos(wa)*L2,ey=m.y+Math.sin(wa)*L2;c.globalAlpha=.9;c.strokeStyle="#7bd88f";c.lineWidth=3;c.setLineDash([10,7]);c.beginPath();c.moveTo(m.x+Math.cos(wa)*R1*1.15,m.y+Math.sin(wa)*R1*1.15);c.lineTo(ex,ey);c.stroke();c.setLineDash([]);
  c.fillStyle="#7bd88f";c.save();c.translate(ex,ey);c.rotate(wa);c.beginPath();c.moveTo(14,0);c.lineTo(-8,-10);c.lineTo(-8,10);c.fill();c.restore();
  c.font="bold "+13/z+"px Alegreya Sans,sans-serif";c.textAlign="center";c.lineWidth=4/z;c.strokeStyle="#0c414c";const tx=ex+Math.cos(wa)*30/z,ty=ey+Math.sin(wa)*18/z+5/z;if(war.t<10){c.strokeText("Volle Fahrt",tx,ty);c.fillText("Volle Fahrt",tx,ty)}c.globalAlpha=1;if(sp)spWindPfeil(c,m,z)}
 for(const u of war.units)if(u.side===1&&alive(u)&&u.tele&&zeigt(u,m))paintRuf(c,u,z);
 for(const g of war.mel||[])paintMelee(c,g,z);
 if(!dunkel)warNebel(c,box);
 SONDER[war.kind]?.oben?.(c,box,z,now,m,r,[(WV.w/2-cxp*z)*r,(WV.h/2-cyp*z)*r]);if(sp)spMarken(c,z);
 for(const q of war.balls){const fl=clamp(1-q.life/(q.l0||1),0,1),hh=(q.h||0)*(1-fl)+(q.w===3?16:44)*fl*(1-fl),b=Object.create(q,{y:{value:q.y-hh}});if(hh>3){c.fillStyle="#04101a3a";c.beginPath();c.ellipse(q.x,q.y,3.4,1.8,0,0,7);c.fill()}const sp=Math.hypot(b.vx,b.vy),bi=b.w===5?"kette":b.w===6?"brandtopf":b.w===3?null:"kugel";if(bi&&picOk("schiffe/kampf/"+bi)){c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx)+(bi==="kugel"?.4:bi==="brandtopf"?-.5:0));picDraw(c,"schiffe/kampf/"+bi,0,0,b.w===7?22:b.w===2?17:14,.5,.5);c.restore();continue}if(b.w===3){c.strokeStyle="#2a2018";c.lineWidth=1.6;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx/sp*9,b.y-b.vy/sp*9);c.stroke();continue}
  if(b.w===5){c.strokeStyle="#333";c.lineWidth=1.5;c.beginPath();c.moveTo(b.x-b.vy/sp*5,b.y+b.vx/sp*5);c.lineTo(b.x+b.vy/sp*5,b.y-b.vx/sp*5);c.stroke()}
  c.fillStyle=b.w===6?"#ff7a1a":"#141414";c.beginPath();c.arc(b.x,b.y,b.w===7?5.5:b.w===2?4:b.w===6?3.4:2.6,0,7);c.fill()}
 for(const f of war.fx){const a=f.t;if(a<0)continue;const fi={splash:"spritzer",hit:"explosion",fire:"feuer"}[f.k];if(fi&&picOk("schiffe/kampf/"+fi)){c.globalAlpha=Math.max(0,1-a/(f.k==="fire"?.8:.7));picDraw(c,"schiffe/kampf/"+fi,f.x,f.y,(f.k==="hit"?26:f.k==="fire"?14:20)*(1+a*.8),.5,.5);c.globalAlpha=1;continue}if(f.k==="splash"){c.strokeStyle=`rgba(255,255,255,${.8-a})`;c.lineWidth=2;c.beginPath();c.arc(f.x,f.y,4+a*18,0,7);c.stroke()}
  if(f.k==="fire"){c.fillStyle=`rgba(255,${120+Math.random()*80|0},30,${.8-a})`;c.beginPath();c.arc(f.x,f.y-a*10,3+a*6,0,7);c.fill()}
  if(f.k==="hit"){c.fillStyle=`rgba(255,170,40,${.9-a*1.2})`;c.beginPath();c.arc(f.x,f.y,6+a*14,0,7);c.fill()}
  if(f.k==="puff"){const q=1-Math.exp(-a*4),d=(f.a==null?0:20)*q,x=f.x+Math.cos(f.a||0)*d+a*wx*24,y=f.y+Math.sin(f.a||0)*d*.8+a*wy*16-a*9,r=6+17*Math.sqrt(a);if(a<.11){const b=10+a*90;c.globalAlpha=1-a*6;c.drawImage(warTupf("blitz",BLITZ),x-b,y-b,b*2,b*2)}c.globalAlpha=Math.max(0,1-a/1.5)*.85;c.drawImage(warTupf("pulver",PULVER),x-r,y-r,r*2,r*2);c.globalAlpha=1}
  if(f.k==="smoke"){const r=(7+a*12)*(f.s||1);c.globalAlpha=Math.max(0,1-a/2.4)*.55;c.drawImage(warTupf("rauch",RAUCH),f.x+a*wx*28-r,f.y-a*34+a*wy*22-r,r*2,r*2);c.globalAlpha=1}
  if(f.k==="staub"){const r=f.g*(.5+Math.sqrt(a)*.9);c.globalAlpha=Math.max(0,1-a/2.1)*.8;c.drawImage(warTupf("staub",STAUB),f.x+a*wx*20-r,f.y-a*13-r,r*2,r*2);c.globalAlpha=1}
  if(f.k==="brocken"){const h=Math.max(0,f.z+f.vz*a-190*a*a),t1=h?a:Math.min(a,(f.vz+Math.sqrt(f.vz*f.vz+760*f.z))/380);c.globalAlpha=Math.min(1,(1.5-a)*3);c.save();c.translate(f.x+f.vx*t1,f.y+f.vy*t1-h);c.rotate(f.d+t1*7);c.fillStyle=f.c||(f.g>5?"#8d5a48":"#6f675c");c.fillRect(-f.g,-f.g*.7,f.g*2,f.g*1.4);c.restore();c.globalAlpha=1}
  if(f.k==="shout"){c.globalAlpha=Math.max(0,1-a/1.6);c.font="bold 17px Alegreya Sans,sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#2a1508";c.fillStyle=f.c||"#fff3d6";c.strokeText(f.s,f.x,f.y-a*30);c.fillText(f.s,f.x,f.y-a*30);c.globalAlpha=1}}
 const drag=war.drag;
 if(drag?.dest){
  const u=drag.hit&&!drag.hit.side?drag.hit:m,p=drag.dest;
  c.save();c.translate(u.x,u.y);c.rotate(Math.atan2(p.y-u.y,p.x-u.x));const len=Math.hypot(p.x-u.x,p.y-u.y);
  c.strokeStyle=inIsle(p.x,p.y,4)||p.y<ufer(p.x)?"#ff674e":"#ffe68b";c.lineWidth=3/z;
  c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.lineTo(len-12/z,-7/z);c.moveTo(len,0);c.lineTo(len-12/z,7/z);c.stroke();c.restore()
 }
 c.save();c.setTransform(r,0,0,r,0,0);c.textAlign="center";c.font="bold 15px sans-serif";c.lineWidth=3;c.strokeStyle="#392016";c.fillStyle="#ffec94";
 for(const f of war.fx)if(f.k==="damage"){
  const sx=(f.x-cxp)*z+WV.w/2,sy=(f.y-cyp)*z+WV.h/2;
  if(sx<0||sx>WV.w||sy<0||sy>WV.h)continue;
  const x=clamp(sx,35,WV.w-35),y=sy<175?sy+32+f.row*17+f.t*20:sy-24-f.row*17-f.t*32;
  const txt="−"+f.value.toFixed(1).replace(".",",")+" %";
  c.globalAlpha=Math.min(1,(1.25-f.t)*3);c.strokeText(txt,x,y);c.fillText(txt,x,y)
 }
 c.restore();
 // Gegner außerhalb des Bildes: Pfeil am Rand
 c.setTransform(r,0,0,r,0,0);for(const u of war.units){if(u.side!==1||u.ki||!alive(u))continue;const sx=(u.x-cxp)*z+WV.w/2,sy=(u.y-cyp)*z+WV.h/2;if(sx>0&&sx<WV.w&&sy>0&&sy<WV.h)continue;if(!zeigt(u,m))continue;const a=Math.atan2(sy-WV.h/2,sx-WV.w/2),ex=clamp(sx,24,WV.w-24),F=sp?.offen?spFeld():null;let ey=clamp(sy,F&&WV.w<760?118:70,WV.h-(F?F.u:120));if(F&&WV.h>=500&&ex>WV.w-Math.min(170,WV.w*.32)-24&&ey>140&&ey<F.o)ey=ey<200?140:F.o+6;c.save();c.translate(ex,ey);c.rotate(a);c.fillStyle="#d8382a";c.beginPath();c.moveTo(12,0);c.lineTo(-8,-8);c.lineTo(-8,8);c.fill();c.restore()}
 // Übersicht oben rechts: Inseln, Nebel, Schiffe, sichtbarer Ausschnitt
 const ow=Math.min(170,WV.w*.32),oh=ow*AH/AW,ox=WV.w-ow-8,oy=WV.h<500?-200:156,q=ow/AW;c.fillStyle="#0c414cdd";c.fillRect(ox,oy,ow,oh);c.strokeStyle="#cfe9ea88";c.lineWidth=1;c.strokeRect(ox,oy,ow,oh);
 if(war.land){c.fillStyle=war.sn?"#dfe7ea":"#6f9a45";c.beginPath();c.moveTo(ox,oy);for(let i=0;i<=40;i++)c.lineTo(ox+ow*i/40,oy+Math.max(0,ufer(AW*i/40))*q);c.lineTo(ox+ow,oy);c.fill()}
 if(sp?.offen)spKarte(c,ox,oy,q);
 for(const o of war.isles){c.fillStyle=spKarteF(o);c.beginPath();if(o.r>200||o.berg)for(let i=0;i<48;i++){const a=i/48*6.2832,r=isleR(o,a);c.lineTo(ox+(o.x+Math.cos(a)*r)*q,oy+(o.y+Math.sin(a)*r)*q)}else c.arc(ox+o.x*q,oy+o.y*q,Math.max(2,o.r*q),0,7);c.fill()}
 for(const f of war.fog){c.fillStyle="#e8ecec66";c.beginPath();c.arc(ox+f.x*q,oy+f.y*q,f.r*q,0,7);c.fill()}
 for(const u of war.units){if(!alive(u)||u.side===1&&!zeigt(u,m)&&!u.ki)continue;c.fillStyle=u.me?"#fff":u.farbe||(u.side?"#ff5a4a":"#f0b429");c.beginPath();c.arc(ox+u.x*q,oy+u.y*q,u.me?3.5:2.8,0,7);c.fill()}
 SONDER[war.kind]?.karte?.(c,ox,oy,q);
 {const x0=clamp(cxp-WV.w/2/z,0,AW),y0=clamp(cyp-WV.h/2/z,0,AH);c.strokeStyle="#f0b429";c.strokeRect(ox+x0*q,oy+y0*q,(clamp(cxp+WV.w/2/z,0,AW)-x0)*q,(clamp(cyp+WV.h/2/z,0,AH)-y0)*q)}}
// Ist ein sichtbarer Gegner im Feuerbereich dieser Seite?
const inArc=(u,sd,range)=>war.units.some(t=>t.side===1&&alive(t)&&seen(t,u)&&Math.abs(ang(Math.atan2(t.y-u.y,t.x-u.x)-u.a-(sd?1:-1)*Math.PI/2))<.38&&Math.hypot(t.x-u.x,t.y-u.y)<=range+fern(u,t))||!!war.sp&&(g=>!!g&&Math.abs(ang(Math.atan2(g.y-u.y,g.x-u.x)-u.a-(sd?1:-1)*Math.PI/2))<.38&&Math.hypot(g.x-u.x,g.y-u.y)<=range)(spGeistDa());
function whud(){const m=sel();if(!m)return;const t=m.tgt||war.units.filter(u=>u.side===1&&alive(u)&&zeigt(u,m)).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0];
 const bar=(u)=>`<div class="wb"><b>${u.name}${u.mel?" · im Enterkampf":u.armed?" · Entern ✓":""}</b><span>${Math.round(u.hp)} % · ${u.crew} Mann${u.knives?` (${Math.min(u.knives,u.crew)} mit Messer)`:""} · ${u.side?`Gegenwehr ${Math.round(wehrt(u))}`:`Enterkraft ${Math.round(melee(u))}`}</span><i style="width:${clamp(u.hp,0,100)}%"></i></div>`;
 const ww=windWord(m.a),X=SONDER[war.kind];put($("warhud"),X?X.kopf(m,bar,ww):bar(m).replace('</span>',` · <b style="color:${ww[1]}">${ww[0]}</b></span>`)+(t&&zeigt(t,m)?bar(t):""));if(war.lastMsg!==war.msg){war.lastMsg=war.msg;war.until=war.t+4}
 put($("warmsg"),war.t<war.until?war.msg:"");
 for(const sd of [0,1]){
  const b=$(sd?"wfr":"wfl"),a=warArms(m,sd),times=a.flatMap((n,i)=>n?[m.rl[sd][i]]:[]);
  const wait=Math.min(...times),ready=wait===0;
  const aus=war.auto||!ready||!!m.mel;if(b.disabled!==aus)b.disabled=aus;
  const details=a.flatMap((n,i)=>n?[n+" × "+WPN[i][0]+" · Reichweite "+WPN[i][3]+" · Schaden "+WPN[i][4]]:[]).join("\n");
  if(b.title!==details)b.title=details;
  const on=ready&&a.some((n,i)=>n&&!m.rl[sd][i]&&inArc(m,sd,WPN[i][3]));
  b.classList.toggle("ready",ready&&!war.auto);b.classList.toggle("trifft",on&&!war.auto);
  const lad=(Math.max(0,...a.map((n,i)=>n?1-m.rl[sd][i]/WPN[i][5]:0))*100).toFixed(1)+"%";if(b.lad!==lad)b.style.setProperty("--p",b.lad=lad);
  const wort=(sd?"Stb.":"Bb.")+" "+(!times.length?"–":ready?on?"Feuer!":"Feuer":wait.toFixed(1)+" s");if(b.textContent!==wort)b.textContent=wort
 }
 const bd=$("wbd"),auto=$("wauto");
 bd.disabled=!m.mel&&(m.bcool||0)>war.t;
 bd.setAttribute("aria-pressed",!!m.armed);
 bd.textContent=m.mel?m.mel.by?"Losmachen":"Rückzug":m.armed?"✓ Entern":"Entern";
 auto.setAttribute("aria-pressed",war.auto);
 auto.textContent=war.auto?"Auto":"Manuell";
 $("wsail").value=Math.round(m.sail*100);
 $("wspeed").textContent="Segel "+$("wsail").value+" %";
 $("warwind").style.transform=`rotate(${wW()}rad)`;fleetBar()}
// Leiste: eigene Schiffe zum Wählen (Zustand als Balken), Händler zum Ansehen, Befehle für die Begleiter
function fleetBar(){const own=war.units.filter(u=>u.side===0&&!u.ally),al=war.units.filter(u=>u.ally&&!u.still&&!u.wache),cur=sel(),G=wGrp();if(own.length+al.length<2){put($("wfleet"),"");return}
 const hp=u=>Math.round(clamp(u.hp,0,100)/5)*5;
 put($("wfleet"),`<div class="wf">${own.map((u,i)=>`<button data-wu="${war.units.indexOf(u)}" class="${u===cur?"on":""}${G.includes(u)?" grp":""}${alive(u)?"":" sunk"}" ${alive(u)?"":"disabled"}><b>${u.me?"⚑ ":""}${u.name}${u.mel?" ⚔":u.armed?" ✓":""}</b><i style="width:${hp(u)}%"></i></button>`).join("")}${al.map(u=>`<span class="ally${u.safe?" safe":alive(u)?"":" sunk"}"><b>${u.name}</b>${u.safe?"durch":alive(u)?`<i style="width:${hp(u)}%"></i>`:"gesunken"}</span>`).join("")}</div>${own.length>1?`<div class="wo"><small>${G.length?G.length+" gewählt:":"Begleiter:"}</small><button data-wm class="${war.mehr?"on":""}">${G.length?"× Auswahl":"Mehrere"}</button>${ORD.map(([k,n])=>`<button data-word="${k}" class="${(G.length?G.every(u=>u.ord===k):war.ord===k)?"on":""}">${n}</button>`).join("")}</div>`:""}`)}
$("wfleet").addEventListener("pointerdown",e=>{if(!war||war.over)return;const b=e.target.closest("[data-wu],[data-word],[data-wm]");if(!b||b.disabled)return;e.preventDefault();sfx("click",.4);
 if(b.dataset.wm!=null){if(wGrp().length||war.mehr){war.grp=[];war.mehr=false}else{war.mehr=true;war.msg="Tippe deine Schiffe an oder zieh ein Kästchen darum."}return}
 if(b.dataset.word&&wGrp().length){const k=b.dataset.word,L=wGrp();for(const u of L){u.ord=k==="f"&&u===sel()?null:k;u.go=null;u.flk=null;if(!"ale".includes(k))u.tgt=null}war.mehr=false;war.msg=`${L.length>1?L.length+" Schiffe":L[0].name}: ${ORD.find(o=>o[0]===k)[1]}.`;return}
 if(b.dataset.word){war.ord=b.dataset.word;war.msg=`Begleiter: ${ORD.find(o=>o[0]===war.ord)[1]}.`;for(const u of war.units)if(u.side===0&&u!==sel()){u.go=null;u.tgt=null;u.ord=null}return}
 const u=war.units[+b.dataset.wu];if(u&&alive(u)&&(war.mehr||mehrTaste(e)))return wTog(u);if(u&&alive(u)){war.grp=[];war.sel=u.me?null:u;war.msg=`${u.name} gewählt. Kurs durch Ziehen setzen.`}});
function edgePan(dt){
 if(!war.edge||!war.cam||war.over)return;
 const [x,y,z]=war.cam;
 war.zoom=z;war.pan=[x+war.edge[0]*dt*490/z,y+war.edge[1]*dt*490/z]
}
function wframe(now){if(!war)return;warTakt(now-warT0);const dt=Math.min(.05,(now-warT0)/1000);warT0=now;edgePan(dt);if(!war.over&&!$("ask").open){const m=sel(),fg=war.fing;if(fg&&m&&war.cam&&!war.auto)m.go=warWorld(fg.X,fg.Y);const kk=(war.keys.r?1:0)-(war.keys.l?1:0);if(m&&!war.auto){if(kk){m.go=null;m.ord=null;m.steer=kk}else if(!m.go)m.steer=0}wstep(dt);whud()}wpaint(now);requestAnimationFrame(wframe)}

/* Bedienung im Gefecht: halten zum Steuern, tippen zum Feuern */
function warMode(auto){
 if(war.auto===auto)return;
 war.auto=auto;war.keys={};
 for(const u of war.units)if(!u.side&&!u.ally){u.go=null;u.steer=0}
 war.msg=SONDER[war.kind]?auto?"Dein Steuermann übernimmt.":"Du steuerst selbst.":auto?war.kind==="handel"&&war.units.filter(u=>u.side===0&&!u.ally&&alive(u)).length>1&&war.units.some(u=>u.side&&alive(u)&&!u.flee)&&war.units.some(u=>u.side&&alive(u)&&u.flee)?"Auto: Ein Teil hält die Wachen auf, die anderen holen sich die Frachter.":"Auto steuert und feuert.":war.units.some(u=>u.side===0&&!u.ally&&alive(u)&&u!==sel())?"Manuell · Du steuerst die "+sel().name+", die anderen folgen dem Befehl.":"Manuell · Kurs und Feuer selbst bestimmen."
}
function warBoard(){
 if(!war||war.over)return;
 const m=sel();if(!alive(m))return;if(m.mel){meleeLeave(m);return whud()}if((m.bcool||0)>war.t)return;
 m.armed=!m.armed;war.msg=m.armed?"Entern beim nächsten Rammstoß. Mit dem Befehl „Entern“ kommen die Begleiter dazu.":"Entern ausgeschaltet.";whud()
}
$("wbd").onclick=warBoard;
$("wauto").onclick=()=>warMode(!war.auto);
// Bei Fahrten ohne Gefecht: links und rechts, solange der Knopf gehalten wird
for(const[id,k]of[["wl","l"],["wr","r"]]){const b=$(id),aus=()=>{if(war)war.keys[k]=false};b.onpointerdown=e=>{e.preventDefault();if(!war||war.over)return;warMode(false);try{b.setPointerCapture(e.pointerId)}catch{}war.keys[k]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=aus;b.oncontextmenu=e=>e.preventDefault()}
$("wfl").onclick=()=>!war.auto&&fire(sel(),0);
$("wfr").onclick=()=>!war.auto&&fire(sel(),1);
$("wsail").oninput=e=>{warMode(false);sel().ord=null;sel().sail=+e.target.value/100};
$("war").addEventListener("click",e=>{const pz=byId(e.target.dataset?.pz);if(pz){closeWar();cur=S.ships.indexOf(pz);if(cityOn>=0)leaveTown();centre(pos(pz));open(-1,"ladung");$("fleet").querySelector("[data-f][aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"center"});$("body").scrollTop=0;if(enc.length)showEnc();return}if(e.target.id==="warok"){closeWar();if(enc.length)showEnc()}});
addEventListener("keydown",e=>{
 if(!war||war.over||e.ctrlKey||e.altKey||e.metaKey)return;
 const m=sel(),k=e.code;
 if(SONDER[war.kind]&&["KeyF","Tab","KeyR","KeyQ","KeyE","Space"].includes(k)){e.preventDefault();return}
 if(k==="KeyF"){if(!e.repeat)warBoard();return}
 if(k==="KeyL"){if(!e.repeat&&!$("wlicht").hidden)$("wlicht").click();return}
 if(k==="Tab"||k==="KeyR"){
  e.preventDefault();const own=k==="Tab",list=war.units.filter(u=>alive(u)&&(own?!u.side&&!u.ally:u.side&&zeigt(u,m)));
  if(list.length){const next=list[(list.indexOf(own?m:m.tgt)+1)%list.length];if(own)war.sel=next;else m.tgt=next}
  return
 }
 const turn={KeyA:"l",ArrowLeft:"l",KeyD:"r",ArrowRight:"r"}[k];
 if(turn){e.preventDefault();warMode(false);war.keys[turn]=true;return}
 if(k==="KeyW"||k==="KeyS"){warMode(false);m.ord=null;m.sail=clamp(m.sail+(k==="KeyW"?.1:-.1),0,1)}
 if(k==="Space")e.preventDefault();
 if(war.auto)return;
 if(k==="KeyQ"||k==="Space")fire(m,0);
 if(k==="KeyE"||k==="Space")fire(m,1)
},true);
addEventListener("keyup",e=>{if(war){const k={KeyA:"l",ArrowLeft:"l",KeyD:"r",ArrowRight:"r"}[e.code];if(k)war.keys[k]=false}});
addEventListener("blur",()=>{if(war){war.edge=war.fing=null;war.keys={};war.points.clear();war.drag=null}});
function warWorld(X,Y){
 const [x,y,z]=war.cam;
 return {x:x+(X-WV.w/2)/z,y:y+(Y-WV.h/2)/z}
}
function warZoom(f){war.zoom=clamp((war.zoom||war.cam[2])*f,clamp(WV.w/(AW+600),.13,.21),2.4)}
$("whome").onclick=()=>{war.edge=null;war.pan=null;war.zoom=null};
wcv.onwheel=e=>{e.preventDefault();if(war?.cam)warZoom(Math.exp(-e.deltaY*.0015))};
wcv.oncontextmenu=e=>e.preventDefault();
function warPair(){
 const [a,b]=war.points.values();
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
}
wcv.onpointerdown=e=>{
 if(!war?.cam||war.over)return;
 const X=e.offsetX,Y=e.offsetY;
 war.edge=null;if(e.button===1)e.preventDefault();wcv.setPointerCapture(e.pointerId);war.points.set(e.pointerId,{x:X,y:Y});
 if(war.points.size>1){war.drag=war.fing=null;boxMal();war.pair=warPair();return}
 if(SONDER[war.kind]&&e.button===0){warMode(false);const m=sel();m.ord=null;war.fing={id:e.pointerId,X,Y};return}
 const p=warWorld(X,Y),dist=u=>u.still?Math.hypot(p.x-u.x,(p.y-u.y+45)*.6):Math.hypot(p.x-u.x,p.y-u.y);
 const hit=war.units.filter(u=>alive(u)&&!u.ally&&zeigt(u,sel())&&dist(u)<Math.max(u.len*1.3,21/war.cam[2])).sort((a,b)=>dist(a)-dist(b))[0];
 war.drag={X,Y,p,hit,button:e.button,id:e.pointerId}
};
wcv.onpointerleave=()=>{if(war)war.edge=null};
wcv.onpointermove=e=>{
 if(war&&e.pointerType==="mouse"){
  const axis=(v,n)=>clamp((v-n+26)/20,0,1)-clamp((26-v)/20,0,1);
  const x=axis(e.offsetX,WV.w),y=axis(e.offsetY,WV.h);
  war.edge=(x||y)&&!e.buttons&&!SONDER[war.kind]?[x,y]:null
 }
 if(!war?.points.has(e.pointerId)||war.over)return;
 const X=e.offsetX,Y=e.offsetY,d=war.drag;
 war.points.set(e.pointerId,{x:X,y:Y});
 if(war.points.size>1){
  const a=war.pair,b=warPair(),[x,y,z]=war.cam;
  warZoom(b.d/a.d);if(!SONDER[war.kind])war.pan=[x+(a.x-b.x)/z,y+(a.y-b.y)/z];war.pair=b;return
 }
 if(war.fing?.id===e.pointerId){war.fing.X=X;war.fing.Y=Y;return}
 if(!d||d.id!==e.pointerId||Math.hypot(X-d.X,Y-d.Y)<6&&!d.dest&&!d.box)return;
 if(d.button===0&&(!d.hit||mehrTaste(e))&&war.units.filter(u=>!u.side&&!u.ally&&alive(u)).length>1){d.box=true;const r=wcv.getBoundingClientRect(),[x,y,z]=war.cam;boxMal([r.left+(d.p.x-x)*z+WV.w/2,r.top+(d.p.y-y)*z+WV.h/2,e.clientX,e.clientY]);return}
 if(d.button===1){const z=war.cam[2],[x,y]=war.pan||war.cam;war.zoom=z;war.pan=[x+(d.X-X)/z,y+(d.Y-Y)/z];d.X=X;d.Y=Y;return}
 d.dest=warWorld(X,Y)
};
function warRelease(e){
 if(!war)return;
 war.points.delete(e.pointerId);
 if(war.fing?.id===e.pointerId){war.fing=null;return}
 const d=war.drag;war.drag=null;boxMal();
 if(!d||e.type==="pointercancel"||war.over||d.button===1||d.id!==e.pointerId)return;
 if(d.box){const q=warWorld(e.offsetX,e.offsetY),zw=(v,a,b)=>v>=Math.min(a,b)&&v<=Math.max(a,b),L=war.units.filter(u=>!u.side&&!u.ally&&alive(u)&&zw(u.x,d.p.x,q.x)&&zw(u.y,d.p.y,q.y));war.mehr=false;if(L.length)wWahl(L);else war.msg="In dem Kästchen ist keins deiner Schiffe.";return}
 const h=d.hit;
 if(h&&!alive(h))return;
 if(h&&!h.side&&!d.dest&&(war.mehr||mehrTaste(e)))return wTog(h);
 if(h&&!h.side&&d.button===0){if(!wGrp().includes(h)||!d.dest)war.grp=[];war.sel=h;if(!d.dest)return}
 const m=sel(),G=wGrp();
 if(G.length&&h?.side&&!d.dest&&d.button===0){const auf=G.every(u=>u.tgt===h);for(const u of G){u.tgt=auf?null:h;u.go=null;u.flk=null;u.ord=auf?null:"le".includes(u.ord||"-")?u.ord:"a"}war.mehr=false;war.msg=auf?"Ziel aufgehoben":`${G.length>1?G.length+" Schiffe":G[0].name} gegen ${h.name}.`;return}
 if(h?.side&&!d.dest&&d.button===0){m.tgt=m.tgt===h?null:h;war.msg=m.tgt?"Ziel · "+h.name:"Ziel aufgehoben";return}
 const p=warWorld(e.offsetX,e.offsetY);
 const da=inIsle(p.x,p.y,4)||war.sp?.wracks.find(o=>Math.hypot(o.x-p.x,o.y-p.y)<o.rm+16);
 // Ein Wrack antippen: längsseits gehen und bergen (spWrackKurs)
 if(da?.wrack&&!da.leer&&(da.voll||da.leute)){warMode(false);war.mehr=false;m.ord=null;m.go={x:da.x,y:da.y,wr:da,s0:m.go?.s0??Math.max(.5,m.sail)};war.msg=da.leute?`Kurs auf die Leute der ${da.wrack.name}.`:"Kurs aufs Wrack. Längsseits holt ihr heraus, was noch da ist.";sfx("click",.4);return}
 if(da||p.y<ufer(p.x)){war.msg=da?.wrack?"Das Wrack ist leer.":da?.eis?"Dort treibt ein Eisberg.":da?.berg?"Dort steht ein Berg.":"Dort ist Land.";return}
 warMode(false);war.mehr=false;
 // Gruppe: nebeneinander quer zur Fahrtrichtung aufstellen
 if(G.length>1){const n=G.length,a=Math.atan2(p.y-sum(G.map(u=>u.y))/n,p.x-sum(G.map(u=>u.x))/n)+Math.PI/2;[...G].sort((u,v)=>(u.x*Math.cos(a)+u.y*Math.sin(a))-(v.x*Math.cos(a)+v.y*Math.sin(a))).forEach((u,i)=>{const k=(i-(n-1)/2)*95;u.ord=u.tgt=u.flk=null;u.go={x:clamp(p.x+Math.cos(a)*k,-AGR-140,AW+AGR+140),y:clamp(p.y+Math.sin(a)*k,war.land?ufer(p.x+Math.cos(a)*k)+60:-AGR-140,AH+AGR+140)}});war.msg=`Kurs für ${n} Schiffe gesetzt.`;sfx("click",.4);return}
 m.ord=null;m.go={x:clamp(p.x,-AGR-140,AW+AGR+140),y:clamp(p.y,war.land?ufer(p.x):-AGR-140,AH+AGR+140)};
 war.msg="Kurs gesetzt.";sfx("click",.4)
}
wcv.onpointerup=wcv.onpointercancel=warRelease;
