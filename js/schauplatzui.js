/* Schauplätze im Seegefecht (battle.js): Berginsel, Enge, Eisberge, Wracks, Strömung, Böen und drehender Wind, Gewitter, Nacht am Leuchtturm, Wale, Geisterschiff.
   Alles steht in war.sp und läuft nur im Gefecht des Kämpfers. An die Regeln (schauplatz.js) geht am Ende nur war.sp.fund.
   Zum Ausprobieren in der Konsole: spNur=["eis"] erzwingt Besonderheiten im nächsten Gefecht, [] schaltet alle ab, null ist wieder Zufall */
let spNur=null;
const SPOFFEN=["pirat","handel","duell","vorstoss","korsar"],SP0=[0,0],SPBERG=["berg1","berg2","berg3"];
// Der Wind im Gefecht hat einen eigenen Wert, weil er sich drehen kann, ohne die Seekarte zu ändern
const wW=()=>war?.wind??S.wind;
const SPTX={
 berg:["Hinter dem Berg sieht dich keiner. Dort ist aber auch Windschatten.","Versteck dich, lade nach und komm auf der anderen Seite heraus."],
 enge:["Zwei Berge, dazwischen eine schmale Enge.","Stell dich quer davor: Da kommt immer nur einer nach dem anderen durch."],
 eis:["Eisberge! Sie treiben mit dem Wind und halten Kugeln auf.","Nicht rammen, das reißt ein Leck. Kugeln sprengen Stücke ab."],
 strom:["Das helle Band ist eine starke Strömung.","Mit ihr geht es schnell, gegen sie kaum, und quer treibt sie dich ab."],
 boeen:["Dunkle Flecken sind Böen: Segel hinein, dann wirst du schneller.","Der Wind dreht hier ab und zu. Eine Glocke warnt dich vorher."],
 gewitter:["Ein Gewitter! Im Regen seht ihr nicht weit.","Glimmt ein Mast, schlägt dort gleich der Blitz ein. Segel weg hilft."],
 nacht:["Es ist Nacht. Man sieht nur, was nah ist oder im Licht des Leuchtturms liegt.","Laterne an: Du siehst weiter, aber sie sehen dich auch."],
 wal:["Hier sind Wale! Schieß lieber nicht auf sie.","Taucht einer neben dir auf, kippt ein kleines Schiff fast um."],
 geist:["Nacht und Nebel. Die Leute flüstern von einem Schiff ohne Mannschaft …"]};

/* ---------- Aufbau ---------- */
// Hindernis mit Bild aus img/gefecht. r ist der mittlere, rm der größte Halbmesser, sh die Uferlinie (isleR), fl spiegelt
function spDing(art,x,y,s=1,fl=false,o={}){const B=SPBILD[art],sh=B.sh.map((_,i)=>B.sh[fl?(36-i)%24:i]),r=sum(sh)/24;for(const e of["","_u"])pic("gefecht/"+art+e);return{x,y,r:r*s,rm:Math.max(...sh)*s,sh:sh.map(v=>v/r),art,s,fl,al:1,tr:[],fe:[],ph:R()*6.283,...o}}
// Eintragen und kleine Inseln darunter wegräumen
function spStell(o){const P=war.sp;war.isles=war.isles.filter(i=>i.art||i.wrack||Math.hypot(i.x-o.x,i.y-o.y)>i.r+o.rm+130);war.isles.push(o);if(o.berg){P.berge.push(o);if(war.sn)pic("gefecht/"+o.art+"_w")}if(o.eis)P.eis.push(o);spHoch();return o}
// Was die Sicht versperrt: Berge und große Eisberge
const spHoch=()=>{const P=war.sp;P.hoch=[...P.berge,...P.eis.filter(o=>o.r>50)]};
const spMitte=()=>{const m=me(),g=nearFoe(m)||m;return[(m.x+g.x)/2,(m.y+g.y)/2]};
// Freier Platz zwischen a und b Einheiten von cx, cy, mit Abstand w zu allen Schiffen
function spPlatz(r,cx,cy,a,b,w=120){const P=war.sp;for(let k=0;k<240;k++){const q=R()*6.283,d=a+R()*(b-a),x=cx+Math.cos(q)*d,y=cy+Math.sin(q)*d;
  if(x<r+230||x>AW-r-230||y<r+230||y>AH-r-230||war.units.some(u=>Math.hypot(u.x-x,u.y-y)<r+u.len+w)||[...P.berge,...P.eis].some(o=>Math.hypot(o.x-x,o.y-y)<o.rm+r+(o.berg?170:50))||P.strom&&Math.abs(spStromOrt(x,y)[1])<P.strom.b+r*.7)continue;return[x,y]}return null}
// Nach dem Aufstellen in startBattle: auswählen und aufbauen
function spAuf(){const offen=SPOFFEN.includes(war.kind),P=war.sp={offen,L:[],berge:[],eis:[],wracks:[],hoch:[],netz:null,hin:[],fund:{n:0,g:0,w:{},geist:0},spur:null,schau:0};war.wind=S.wind;
 if(offen){const fern=war.foe?.exp!=null,[x,y]=fern?SP0:here(war.s),hat=k=>P.L.includes(k);// Die ersten Gefechte bleiben schlicht
  P.L=spNur||(S.fights<3&&!inStorm(x,y)?[]:spWahl(x,y,{kind:war.kind,fern,sn:war.sn,zug:war.units.some(u=>u.ally)}));
  if(hat("strom"))spStromAuf();if(hat("nacht")||hat("geist"))spNachtAuf(hat("geist"));if(hat("enge"))spEngeAuf();else spInselAuf();if(hat("eis"))spEisAuf();if(hat("boeen"))spBoeenAuf();
  if(hat("gewitter"))P.gew={t:7+R()*5,blitz:null,zug:0};if(hat("wal"))spWalAuf();if(hat("geist"))P.geist=spGeistNeu();
  P.netz=spNetz();const K=P.L.length?P.L:spOft("berg",3)?["berg"]:[];K.forEach((k,i)=>SPTX[k].forEach((t,j)=>(!j||K.length<2||k==="nacht")&&P.hin.push([4.2+(i*2+j)*4.8,t])))}
 $("wlicht").hidden=!P.nacht||P.nacht.geist;spLicht();for(const u of war.units){u.ges=true;u.da=1}spSehen(1);for(const u of war.units)u.da=u.ges?1:0}
// Hinweise zur Berginsel nur die ersten Male
function spOft(k,n){try{const o=JSON.parse(localStorage.getItem("kz-sh")||"{}");if((o[k]||0)>=n)return false;o[k]=(o[k]||0)+1;localStorage.setItem("kz-sh",JSON.stringify(o));return true}catch{return true}}

// Berginsel: gehört auf offener See dazu. Ab und zu steht weiter draußen eine zweite
function spInselAuf(){const[cx,cy]=spMitte();for(let i=0,n=R()<.35?2:1;i<n;i++){const o=spDing(pick(SPBERG),0,0,(i?.58:.7)+R()*.28,false,{berg:1}),q=spPlatz(o.rm,cx,cy,i?900:300+o.r*.4,i?1500:640+o.r*.4);if(q){o.x=q[0];o.y=q[1];spStell(o)}}
 // Manchmal lauert der letzte Pirat dahinter, vom eigenen Schiff aus nicht zu sehen
 const P=war.sp,o=P.berge[0],V=war.units.filter(u=>u.pir&&u.side&&u.kid==null&&!u.still);if(war.kind!=="pirat"||!o||V.length<2||R()>.4)return;const u=V.at(-1),m=me(),w=Math.atan2(o.y-m.y,o.x-m.x),d=o.rm+u.len+34,x=o.x+Math.cos(w)*d,y=o.y+Math.sin(w)*d;
 if(x>200&&x<AW-200&&y>200&&y<AH-200&&Math.hypot(x-m.x,y-m.y)>480&&!inIsle(x,y,u.len)){Object.assign(u,{x,y,a:w+Math.PI+(R()<.5?1.2:-1.2)});P.lauert=u}}
/* Enge: zwei Berge, zwischen den Ufern SPENG Einheiten. Du kommst von Süden, die anderen von Norden. Händler fliehen vor dir hindurch */
const SPENG=150;
function spLuecke(l,r){const P=(o,a)=>{const d=isleR(o,a);return[o.x+Math.cos(a)*d,o.y+Math.sin(a)*d]},A=[],B=[];for(let i=-10;i<=10;i++){A.push(P(l,i*.13));B.push(P(r,Math.PI+i*.13))}let m=null;for(const a of A)for(const b of B){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(!m||d<m[0])m=[d,(a[0]+b[0])/2,(a[1]+b[1])/2]}return m}
function spEngeAuf(){const cx=AW/2,cy=AH/2,w=R()<.5,l=spDing(w?"berg2":"berg1",cx-300,cy,1+R()*.12,false,{berg:1}),r=spDing(w?"berg3":"berg2",cx+320,cy+(R()-.5)*90,1+R()*.12,false,{berg:1});
 for(let i=0;i<5;i++)r.x+=SPENG-spLuecke(l,r)[0];const[,mx,my]=spLuecke(l,r);for(const o of[l,r]){o.x+=cx-mx;spStell(o)}war.sp.eng=[cx,my];
 const zug=war.kind==="handel",own=war.units.filter(u=>!u.side&&!u.still),them=war.units.filter(u=>u.side&&!u.still);
 own.forEach((u,i)=>Object.assign(u,{x:cx+(i%2?1:-1)*Math.ceil(i/2)*62,y:my+(zug?800:430)+i*66,a:-Math.PI/2}));
 them.forEach((u,i)=>Object.assign(u,zug?{x:cx+(i%2?1:-1)*Math.ceil(i/2)*84,y:my+225+i*52,a:-Math.PI/2}:{x:cx+(i%2?-1:1)*Math.ceil(i/2)*76,y:my-430-i*62,a:Math.PI/2}));
 war.fog=war.fog.filter(f=>war.units.every(u=>Math.hypot(u.x-f.x,u.y-f.y)>f.r+260))}

/* ---------- Eisberge ---------- */
// Haltbarkeit und was übrig bleibt, wenn einer bricht
const SPEIS={eis1:[150,["eis3","eis4"]],eis2:[115,["eis3","eis4"]],eis3:[55,["eis4"]],eis4:[24,[]]};
const spEisberg=(art,x,y,s,o={})=>spStell(spDing(art,x,y,s,R()<.5,{eis:1,hp:SPEIS[art][0]*s,dr:.75+R()*.6,...o}));
function spEisAuf(){const[cx,cy]=spMitte();for(const art of["eis1","eis2","eis3","eis3","eis4","eis4","eis4",...(R()<.5?["eis1","eis3"]:[])]){const s=.8+R()*.35,r=Math.max(...SPBILD[art].sh)*s,q=spPlatz(r,cx,cy,90,760,60);if(q)spEisberg(art,q[0],q[1],s)}}
function spEisTakt(dt){const P=war.sp,w=wW();for(const o of P.eis){const s=spStrom(o.x,o.y),v=9*o.dr*(P.gew?1.4:1);o.vx=(o.vx||0)*Math.exp(-dt);o.vy=(o.vy||0)*Math.exp(-dt);const x=o.x+(Math.cos(w)*v+s[0]+o.vx)*dt,y=o.y+(Math.sin(w)*v+s[1]+o.vy)*dt;
  if(x<-150||x>AW+150||y<-150||y>AH+150||P.berge.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+o.r*.8))continue;o.x=x;o.y=y;
  for(const q of P.eis)if(q!==o){const dx=o.x-q.x,dy=o.y-q.y,d=Math.hypot(dx,dy)||1,k=o.r+q.r-d;if(k>0&&!P.berge.some(b=>Math.hypot(b.x-o.x,b.y-o.y)<b.r+o.r)){o.x+=dx/d*k*dt*.8;o.y+=dy/d*k*dt*.8}}}}
const spSplitter=(x,y,n,c=["#ffffff","#d5edf7","#9ccfe4"],v=1)=>{for(let i=0;i<n;i++){const a=R()*6.283,q=(25+R()*85)*v;war.fx.push({x:x+(R()-.5)*16,y:y+(R()-.5)*10,vx:Math.cos(a)*q,vy:Math.sin(a)*q*.55,z:8+R()*40,vz:40+R()*90,g:1.6+R()*3.6,d:R()*6,t:0,k:"brocken",c:pick(c)})}};
function spBricht(o){const P=war.sp;war.isles=war.isles.filter(i=>i!==o);P.eis=P.eis.filter(i=>i!==o);sfx("xeis",.7);spSplitter(o.x,o.y-o.r*.4,26,undefined,1.4);for(let i=0;i<7;i++)war.fx.push({x:o.x+(R()-.5)*o.r*1.6,y:o.y+(R()-.5)*o.r,t:-R()*.4,k:"splash"});
 SPEIS[o.art][1].forEach((art,i)=>{const a=R()*3+i*Math.PI;spEisberg(art,o.x+Math.cos(a)*o.r*.55,o.y+Math.sin(a)*o.r*.45,Math.min(1.1,o.s),{vx:Math.cos(a)*34,vy:Math.sin(a)*26})});spHoch()}
// Kugel trifft ein Hindernis: Eis splittert, im Wrack bleibt sie stecken
function spTreffer(o,b){if(o.eis){o.hp-=b.dmg;spSplitter(b.x,b.y-14,4);if(o.hp<=0){if(b.side===0)war.msg="Der Eisberg bricht auseinander!";spBricht(o)}}else if(o.wrack&&R()<.6)spSplitter(b.x,b.y-8,3,["#7d5c39","#a37d50","#5a3f24"],.7)}
// Schiff läuft auf: true, wenn hier schon alles erledigt ist
function spAuflauf(u,o){if(!o.eis&&!o.wrack)return false;if(!(u.auf>war.t)){u.auf=war.t+1.6;if(o.eis){u.hp-=Math.min(8,(u.v-18)*.16);u.leck=Math.max(u.leck||0,9);spSplitter((u.x+o.x)/2,(u.y+o.y)/2-10,10);o.vx=(o.vx||0)+Math.cos(u.a)*u.v*.3;o.vy=(o.vy||0)+Math.sin(u.a)*u.v*.3;if(!u.side&&!u.ally){war.msg=`Die ${u.name} rammt einen Eisberg! Wasser dringt ein.`;sfx("ground")}}
  else{u.hp-=Math.min(2.5,(u.v-18)*.05);if(u.me){war.msg=`Ihr schrammt am Wrack der ${o.wrack.name} entlang.`;sfx("ground",.5)}}}return true}
function spSinkt(u,tx){if(u.dead||u.gone||u.side===1&&deins(u))return;u.dead=.01;u.hp=0;sfx("sink");truemmer(u);war.msg=tx}

/* ---------- Wracks ---------- */
// Ein gesunkenes Schiff bleibt halb unter Wasser liegen: Kugeln bleiben darin stecken, alle fahren drum herum, und wer anlegt, holt etwas heraus
function spWrackAuf(u){const P=war.sp,a=u.len*.8,b=u.wid*1.3+4,r=(a+b)/2,own=!u.side,o={x:u.x,y:u.y,r:r*.3,r1:r,rm:a,sh:Array.from({length:24},(_,i)=>{const w=i/24*6.2832-u.a;return a*b/Math.hypot(b*Math.cos(w),a*Math.sin(w))/r}),tr:[],fe:[],wrack:u,t0:war.t,fo:0,voll:own?null:wrackFund(u.k,u.ref?.n>0?u.ref.g:null),leute:own&&!u.ally?Math.max(1,Math.round(u.crew*.35)):0};
 u.wrack=o;P.wracks.push(o);war.isles.push(o)}
function spWrackTakt(dt){const P=war.sp;for(const u of war.units)if(u.dead>=1.95&&!u.still&&!u.wrack&&P.wracks.length<9&&!(P.eng&&Math.hypot(u.x-P.eng[0],u.y-P.eng[1])<260)&&u.x>0&&u.x<AW&&u.y>(war.land?ufer(u.x)+u.len:0)&&u.y<AH)spWrackAuf(u);
 for(const o of P.wracks){o.r=o.r1*Math.min(1,.3+(war.t-o.t0)/2.4);if(o.leer||!o.voll&&!o.leute)continue;
  const u=war.units.filter(u=>!u.side&&!u.ally&&!u.still&&alive(u)&&!u.mel&&Math.abs(u.v)<48&&spNah(u,o)).sort((a,b)=>a.v-b.v)[0];if(!u){o.fo=Math.max(0,o.fo-dt*.4);continue}
  o.fo+=dt/2.2;if(o.fo<1)continue;o.leer=true;const F=P.fund;
  if(o.leute){const n=Math.min(o.leute,Math.max(0,KINDS[u.k][6]-Math.round(u.crew)));u.crew+=n;war.msg=n?`${n===1?"Einen Mann":n+" Mann"} von der ${o.wrack.name} aus dem Wasser gezogen!`:`Die ${u.name} ist voll, sie nimmt keinen mehr auf.`;sfx("bell")}
  else{const[g,w,n]=o.voll;F.n++;F.g+=g;F.w[w]=(F.w[w]||0)+n;war.msg=`Aus dem Wrack geborgen: ${f0(g)} Taler und ${n} Fass ${G[w][0]}.`;sfx("coin")}}}
// Wer lange gegen ein Wrack drückt, bringt es ganz zum Sinken. So bleibt niemand davor hängen
function spDruck(u,o,dt){if(u.sail<.4||(o.druck=(o.druck||0)+dt)<6)return;const P=war.sp;war.isles=war.isles.filter(i=>i!==o);P.wracks=P.wracks.filter(i=>i!==o);for(let i=0;i<9;i++)war.fx.push({x:o.x+(R()-.5)*o.rm*1.6,y:o.y+(R()-.5)*o.rm*.8,t:-R()*.7,k:"splash"});if(u.me)war.msg=`Das Wrack der ${o.wrack.name} rutscht weg und versinkt.`}
const spNah=(u,o)=>Math.hypot(u.x-o.x,u.y-o.y)<isleR(o,Math.atan2(u.y-o.y,u.x-o.x))+u.wid+u.len*.4+36;
// Kurs auf ein Wrack: längsseits gehen und die Segel wegnehmen, bis es leer ist
function spWrackKurs(u){const g=u.go,o=g.wr;if(o.leer||!war.isles.includes(o)){u.go=null;u.sail=g.s0;return}const w=Math.atan2(u.y-o.y,u.x-o.x),q=isleR(o,w)+u.wid+14;g.x=o.x+Math.cos(w)*q;g.y=o.y+Math.sin(w)*q;const d=Math.hypot(u.x-g.x,u.y-g.y);u.sail=spNah(u,o)?0:d<u.len+90?.3:1}

/* ---------- Wind, Böen, Strömung ---------- */
function spBoeenAuf(){const[cx,cy]=spMitte();war.sp.boe=Array.from({length:7},()=>{const a=R()*6.283,d=120+R()*900;return{x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d*.8,r:105+R()*75,al:0,t:R()*18,d:16+R()*14}});war.sp.dreh={t:26+R()*14,ph:0}}
const windName=a=>["Ost","Südost","Süd","Südwest","West","Nordwest","Nord","Nordost"][Math.round((((a+Math.PI)%6.2832+6.2832)%6.2832)/.7854)%8];
function spWindTakt(dt){const P=war.sp;
 if(P.boe){const m=me()||war.units[0],w=wW();for(const b of P.boe){b.t+=dt;b.x+=Math.cos(w)*24*dt;b.y+=Math.sin(w)*24*dt;b.al=clamp(Math.min(b.t/2.5,(b.d-b.t)/2.5),0,1);
   if(b.t>b.d){const a=R()*6.283,d=130+R()*760;Object.assign(b,{x:clamp(m.x+Math.cos(a)*d,80,AW-80),y:clamp(m.y+Math.sin(a)*d*.8,80,AH-80),r:105+R()*75,t:0,d:16+R()*14})}}}
 const D=P.dreh;if(!D)return;
 // Fünf Sekunden vorher läutet die Glocke, dann dreht der Wind in vier Sekunden
 if(!D.ph&&war.t>=D.t){D.ph=1;D.neu=war.wind+(R()<.5?-1:1)*(.75+R()*.95);sfx("bell",.8);war.msg=`Gleich dreht der Wind auf ${windName(D.neu)}!`;D.t=war.t+5}
 else if(D.ph===1&&war.t>=D.t){D.ph=2;D.alt=war.wind;D.t=war.t;sfx("sail",.7)}
 else if(D.ph===2){const k=clamp((war.t-D.t)/4,0,1);war.wind=D.alt+(D.neu-D.alt)*k*k*(3-2*k);if(k>=1){war.wind=ang(war.wind);D.ph=0;D.t=war.t+30+R()*24}}}
// Windschatten hinter einem Berg: 1 draußen, .5 dicht dahinter
function spLee(x,y){let f=1;const w=wW(),cx=Math.cos(w),cy=Math.sin(w);for(const o of war.sp.berge){const dx=x-o.x,dy=y-o.y,l=dx*cx+dy*cy;if(l<o.r*.4||l>o.r+320)continue;const q=Math.abs(dy*cx-dx*cy),b=o.r*.95-Math.max(0,l-o.r)*.22;if(q>b+40)continue;f=Math.min(f,1-.5*clamp((b+40-q)/70,0,1)*clamp((o.r+320-l)/220,0,1)*clamp((l-o.r*.4)/(o.r*.4),0,1))}return f}
// Strömung: ein geschwungenes Band quer durch das Gefecht. Ort im Band: [Strecke, Abstand von der Mitte, Richtung]
function spStromAuf(){const[cx,cy]=spMitte(),m=me(),g=nearFoe(m)||m,q=Math.atan2(g.y-m.y,g.x-m.x)+Math.PI/2+(R()-.5)*1.1+(R()<.5?Math.PI:0),d=(R()-.5)*260;war.sp.strom={x:cx+Math.cos(q+Math.PI/2)*d,y:cy+Math.sin(q+Math.PI/2)*d,a:q,b:135+R()*30,v:30+R()*7,A:70+R()*40,l:430+R()*150,ph:R()*6.283}}
function spStromOrt(x,y){const s=war.sp.strom,dx=x-s.x,dy=y-s.y,c=Math.cos(s.a),n=Math.sin(s.a),l=dx*c+dy*n;return[l,dy*c-dx*n-s.A*Math.sin(l/s.l+s.ph),s.a+Math.atan(s.A/s.l*Math.cos(l/s.l+s.ph))]}
function spStrom(x,y){const s=war.sp?.strom;if(!s)return SP0;const[,q,w]=spStromOrt(x,y),k=1-(q/s.b)**2;if(k<=0)return SP0;const v=s.v*Math.min(1,k*1.4);return[Math.cos(w)*v,Math.sin(w)*v]}
// Geschwindigkeit übers Wasser samt Strömung (Vorhalt beim Zielen)
const spFahrt=u=>{const s=spStrom(u.x,u.y);return[Math.cos(u.a)*u.v+s[0],Math.sin(u.a)*u.v+s[1]]};

/* ---------- Gewitter ---------- */
// Vor dem Einschlag glimmt der Mast anderthalb Sekunden. Hohe Masten trifft es öfter, geraffte Segel halbieren den Schaden
function spGewitterTakt(dt){const W=war.sp.gew,B=W.blitz;W.licht=Math.max(0,(W.licht||0)-dt*3.2);
 if(B){B.t-=dt;if(!B.da&&(B.t<=0||B.u&&!alive(B.u))){B.da=true;B.t=.45;W.licht=1;sfx("storm",.8);const u=B.u;if(u){[B.x,B.y]=[u.x,u.y-u.len*1.75];if(alive(u)){const k=u.sail<=.35?.45:1;u.hp-=(4+R()*4)*k;u.slow=Math.max(u.slow,4.5*k);if(k===1){u.burn=Math.min(8,u.burn+2.6);u.crew=Math.max(1,u.crew-(R()<.6?1:0))}u.hell=war.t+1.5;spSplitter(u.x,u.y-u.len,8,["#7d5c39","#c9bfa9","#a37d50"],.9);if(!u.side)war.msg=k<1?`Der Blitz trifft die ${u.name}, aber die Segel waren schon unten.`:`Der Blitz schlägt in den Mast der ${u.name}!`;else if(u.ges)war.msg=`Der Blitz trifft ${u.pir?"":"die "}${u.name}!`;if(u.hp<=0)spSinkt(u,`${u.name} ist vom Blitz getroffen und sinkt!`)}}}
  else if(B.da&&B.t<=0)W.blitz=null;return}
 W.t-=dt;if(W.t>0)return;W.t=6.5+R()*7.5;const m=me()||war.units[0],L=war.units.filter(u=>alive(u)&&!u.still&&Math.hypot(u.x-m.x,u.y-m.y)<1100),K=L.map(u=>u.len**2*(.25+.75*u.sail)),ges=sum(K);
 // Manchmal fährt er nur ins Wasser oder in den Berg
 if(R()<.3||!L.length){const a=R()*6.283,d=150+R()*330;W.blitz={u:null,t:.05,x:m.x+Math.cos(a)*d,y:m.y+Math.sin(a)*d};return}
 let r=R()*ges,i=0;while(i<L.length-1&&(r-=K[i])>0)i++;W.blitz={u:L[i],t:1.6};if(L[i]===sel()&&!war.auto)war.msg="Der Mast glimmt blau! Segel weg, gleich schlägt es ein!"}

/* ---------- Nacht ---------- */
// Lichtkegel: halber Winkel, Länge. Die Lampe sitzt oben im Turm, von dort aus zählt auch, wer im Licht ist
const SPKEGEL=[.2,1050];
function spNachtAuf(geist){const P=war.sp,N=P.nacht={a:R()*6.283,w:(R()<.5?-1:1)*.36,an:false,geist};if(geist)return;const[cx,cy]=spMitte(),o=spDing("warte",0,0,.92,false,{berg:1,turm:1}),q=spPlatz(o.rm,cx,cy,260,520,110)||spPlatz(o.rm,cx,cy,400,1100,90);pic("stadt/geb/leuchtturm");
 if(q){o.x=q[0];o.y=q[1];spStell(o);N.fels=o;N.x=o.x-2;N.y=o.y-182}
 // Händler und das erste Piratenschiff fahren mit Laterne, bis sie dich bemerken
 war.units.filter(u=>u.side).forEach((u,i)=>u.licht=!!u.flee||!i);for(const u of war.units)if(u.ally)u.licht=true}
const spImLicht=u=>{const N=war.sp.nacht;if(!N?.fels)return false;const dx=u.x-N.x,dy=u.y-N.y,d=Math.hypot(dx,dy);return d<SPKEGEL[1]&&Math.abs(ang(Math.atan2(dy,dx)-N.a))<SPKEGEL[0]&&spFrei(N.fels.x,N.fels.y,u.x,u.y,-12,war.sp.hoch.filter(o=>o!==N.fels))};
function spLicht(an){const N=war.sp?.nacht;if(!N)return;if(an!=null)N.an=an;for(const u of war.units)if(!u.side&&!u.ally)u.licht=N.an;const b=$("wlicht");b.setAttribute("aria-pressed",N.an);b.textContent=N.an?"Laterne: an":"Laterne: aus"}
$("wlicht").onclick=()=>{const N=war?.sp?.nacht;if(!N||war.over)return;sfx("click",.5);spLicht(!N.an);war.msg=N.an?"Laterne an: Ihr seht weiter, aber man sieht auch euch.":S.geist?.l?"Laterne aus. Das Licht des Geisterschiffs reicht euch.":"Laterne aus: Jetzt sieht man euch erst aus der Nähe."};
function spNachtTakt(dt){const P=war.sp,N=P.nacht;N.a=ang(N.a+N.w*dt);if(N.weg||!P.spur||N.geist||war.t<5)return;const L=war.units.filter(u=>u.side&&u.pir&&u.licht);N.weg=true;for(const u of L)u.licht=false;if(L.some(alive)){war.msg="Sie haben euch bemerkt und löschen die Laterne!"}}

/* ---------- Sicht ---------- */
// Wie weit man ein Schiff sieht. Nachts zählen Laterne, Leuchtturm, Mündungsfeuer und Brand
function spWeite(u,by){const P=war.sp;if(P.nacht){if(u.hell>war.t||u.burn>0)return 1000;if(P.nacht.geist)return 640;if(spImLicht(u))return 1150;return u.licht?660:by.licht||!by.side&&S.geist?.l?430:by.side?180:250}return P.gew?640:1e9}
// Freie Bahn zwischen zwei Punkten, mit Abstand pad zu den Ufern in L
function spFrei(x0,y0,x1,y1,pad,L){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;for(const o of L){const k=o.rm+pad,t=((o.x-x0)*dx+(o.y-y0)*dy)/l;if(t<-k||t>l+k||Math.abs((o.x-x0)*dy-(o.y-y0)*dx)/l>k)continue;
  const a=clamp(t-k,0,l),b=clamp(t+k,0,l),n=Math.max(1,Math.ceil((b-a)/20));for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,x=x0+dx/l*s-o.x,y=y0+dy/l*s-o.y;if(Math.hypot(x,y)<isleR(o,Math.atan2(y,x))+pad)return false}}return true}
const spKreis=(a,b,o,r)=>{const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(a.x+dx*t-o.x,a.y+dy*t-o.y)<r};
function spSieht(u,by){const P=war.sp,d=Math.hypot(u.x-by.x,u.y-by.y);if(d<90||u.mel&&u.mel===by.mel)return true;if(inFog(u)&&d>=140)return false;if(!P.offen)return true;
 return d<=spWeite(u,by)&&!(P.wal?.vor&&spKreis(by,u,P.wal,60))&&spFrei(by.x,by.y,u.x,u.y,-12,P.hoch)}
// Ist die Schusslinie frei? Zusätzlich zur Sicht stören Wracks und kleine Eisberge
const spLinie=(u,t)=>spFrei(u.x,u.y,t.x,t.y,-6,war.isles.filter(o=>o.art||o.wrack));
// Zehnmal je Sekunde: Wen sehen deine Schiffe (u.ges), wo haben die anderen dich zuletzt gesehen (spur)?
function spSehen(dt){const P=war.sp;if((P.schau-=dt)<=0){P.schau=.1;const O=war.units.filter(u=>!u.side&&alive(u)),F=war.units.filter(u=>u.side&&alive(u));for(const u of F)u.ges=O.some(o=>spSieht(u,o));if(P.lauert&&war.t>2&&P.lauert.ges){war.msg="Hinter dem Berg hat noch einer gelauert!";sfx("bell",.7);P.lauert=null}
  if(P.offen){let b=null,bd=1e9;for(const o of O)for(const u of F){const d=Math.hypot(u.x-o.x,u.y-o.y);if(d<bd&&spSieht(o,u)){b=o;bd=d}}if(b)P.spur={x:b.x,y:b.y,t:war.t}}}
 for(const u of war.units)if(u.side)u.da=clamp((u.da??1)+((u.ges||u.dead?1:0)-(u.da??1))*Math.min(1,dt*7),0,1)}
// Auf dem Bild und in den Anzeigen zählt, was irgendein eigenes Schiff sieht
const zeigt=(u,m)=>!u.side||(war.sp?!!u.ges:seen(u,m));
/* Gegner ohne Sicht: erst dorthin, wo sie dich zuletzt gesehen haben, dann suchen sie in der Gegend weiter */
function spSuche(u){const P=war.sp;if(!P.offen)return false;let z=u.such;if(P.spur&&war.t-P.spur.t<18&&!(u.dort>=P.spur.t)){z=P.spur;if(Math.hypot(z.x-u.x,z.y-u.y)<130)u.dort=war.t}
 else if(!z||war.t>z.bis||Math.hypot(z.x-u.x,z.y-u.y)<110){const t=nearFoe(u);if(!t)return false;const a=R()*6.283,d=R()*300;z=u.such={x:clamp(t.x+Math.cos(a)*d,150,AW-150),y:clamp(t.y+Math.sin(a)*d,150,AH-150),bis:war.t+11}}
 u.go={x:z.x,y:z.y};steerGo(u);u.go=null;u.sail=.85;return true}

/* ---------- Wege ---------- */
// Punkte rings um die Berge, verbunden, wo freie Fahrt ist. Damit findet jedes Schiff herum und durch die Enge
function spNetz(){const B=war.sp.berge,N=[];for(const o of B)for(let i=0;i<12;i++){const a=i/12*6.2832,r=Math.max(isleR(o,a),isleR(o,a-.14),isleR(o,a+.14))+56,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;if(x>50&&x<AW-50&&y>50&&y<AH-50&&spFrei(x,y,x,y,44,B))N.push([x,y])}
 if(war.sp.eng){const[x,y]=war.sp.eng;N.push([x,y])}
 return{N,E:N.map((p,i)=>N.map((q,j)=>i!==j&&spFrei(p[0],p[1],q[0],q[1],36,B)?Math.hypot(p[0]-q[0],p[1]-q[1]):0))}}
// Nächster Punkt auf dem Weg nach x, y. Ist die gerade Fahrt frei, das Ziel selbst
function spZu(u,x,y){const P=war.sp,B=P.berge;if(!P.netz||!B.length)return[x,y];const w=u.weg;if(w&&w.t>war.t&&Math.hypot(w.gx-x,w.gy-y)<80&&(w.ziel||Math.hypot(w.x-u.x,w.y-u.y)>44))return w.ziel?[x,y]:[w.x,w.y];
 const{N,E}=P.netz,pad=u.wid+10;u.weg={t:war.t+.5,gx:x,gy:y,ziel:true};if(spFrei(u.x,u.y,x,y,pad,B))return[x,y];
 // Dicht am Ufer gilt weniger Abstand, sonst käme man nie wieder weg
 const nah=Math.min(pad,...B.map(o=>Math.hypot(o.x-u.x,o.y-u.y)-isleR(o,Math.atan2(u.y-o.y,u.x-o.x))-2)),D=N.map(p=>spFrei(u.x,u.y,p[0],p[1],nah,B)?Math.hypot(p[0]-u.x,p[1]-u.y):1e9),V=N.map(()=>-1),Z=N.map(p=>spFrei(p[0],p[1],x,y,6,B)?Math.hypot(p[0]-x,p[1]-y):1e9),da=new Set();let best=1e9,bi=-1;
 for(;;){let i=-1;for(let j=0;j<N.length;j++)if(!da.has(j)&&D[j]<1e9&&(i<0||D[j]<D[i]))i=j;if(i<0||D[i]>=best)break;da.add(i);if(D[i]+Z[i]<best){best=D[i]+Z[i];bi=i}for(let j=0;j<N.length;j++)if(E[i][j]&&D[i]+E[i][j]<D[j]){D[j]=D[i]+E[i][j];V[j]=i}}
 if(bi<0)return[x,y];while(V[bi]>=0)bi=V[bi];Object.assign(u.weg,{ziel:false,x:N[bi][0],y:N[bi][1]});return N[bi]}
/* Ausweichen: der freie Kurs, der dem gewünschten am nächsten liegt. Wer sich für eine Seite entschieden hat, bleibt eine Weile dabei */
function spKurs(u,want,weit=1e9){const L=Math.min(weit,100+u.len*1.1+Math.abs(u.v)*1.3),pad=u.wid+13,H=[];for(const o of war.isles){const d=Math.hypot(o.x-u.x,o.y-u.y),k=o.rm||o.r*1.15;if(d<k+L+pad)H.push([o,Math.min(pad,d-isleR(o,Math.atan2(u.y-o.y,u.x-o.x))-1)])}
 if(!H.length){u.ks=0;return want}
 // Steht dicht voraus etwas im Weg, nimmt er Fahrt weg (spTakt)
 const vor=u.len+18+Math.abs(u.v)*1.1;if(u.v>16&&!H.every(([o])=>spFrei(u.x,u.y,u.x+Math.cos(u.a)*vor,u.y+Math.sin(u.a)*vor,u.wid,[o.rm?o:Object.assign(o,{rm:o.r*1.15})])))u.brems=.45;
 const frei=a=>H.every(([o,p])=>spFrei(u.x,u.y,u.x+Math.cos(a)*L,u.y+Math.sin(a)*L,p,[o.rm?o:Object.assign(o,{rm:o.r*1.15})]));
 if(frei(want)){if(!(u.kt>war.t))u.ks=0;return want}const s=u.ks||(ang(want-u.a)>=0?1:-1);for(let k=1;k<15;k++)for(const q of[s,-s])if(frei(want+q*k*.21)){if(q!==u.ks){u.ks=q;u.kt=war.t+1.6}return want+q*(k*.21+.06)}return want}

/* ---------- Wale ---------- */
// Bilder je Abschnitt aus karte/meerestiere/buckelwal: auftauchen, blasen, Rücken, Fluke. [Bilder, Dauer]
const SPWAL={auf:[[0,1],.9],blas:[[2,3,3,4],2.6],rueck:[[5,6,7],1.8],fluke:[[8,9,10,11],2]},SPWALF=["auf","blas","rueck","fluke"];
function spWalAuf(){const[cx,cy]=spMitte(),q=spPlatz(60,cx,cy,120,420,90)||[cx,cy+300];pic("karte/meerestiere/buckelwal");war.sp.wal={x:q[0],y:q[1],a:R()*6.283,ph:"tief",t:3+R()*3,n:0,wut:null,vor:false,ruhe:0}}
const spWalOben=()=>{const w=war.sp?.wal;return w&&w.ph!=="tief"&&w.ph!=="fluke"};
function spWalTakt(dt){const P=war.sp,W=P.wal,m=me()||war.units[0];W.t-=dt;W.vor=W.ph==="blas";
 let v=W.ph==="tief"?W.wut?92:32:13,z=W.wut&&alive(W.wut)?W.wut:null;if(W.wut&&!z)W.wut=null;if(!z&&W.ph==="tief"){z=W.zu;if(!z||Math.hypot(z.x-W.x,z.y-W.y)<60){const g=nearFoe(m)||m,a=R()*6.283,d=80+R()*320;z=W.zu={x:(m.x+g.x)/2+Math.cos(a)*d,y:(m.y+g.y)/2+Math.sin(a)*d}}}
 if(z&&W.ph==="tief")W.a+=clamp(ang(Math.atan2(z.y-W.y,z.x-W.x)-W.a),-1.7*dt,1.7*dt);
 const L=war.isles.filter(o=>Math.hypot(o.x-W.x,o.y-W.y)<(o.rm||o.r*1.2)+90);if(L.length&&!spFrei(W.x,W.y,W.x+Math.cos(W.a)*70,W.y+Math.sin(W.a)*70,20,L.map(o=>o.rm?o:Object.assign(o,{rm:o.r*1.15}))))W.a+=2.4*dt;
 const s=spStrom(W.x,W.y);W.x=clamp(W.x+(Math.cos(W.a)*v+s[0])*dt,60,AW-60);W.y=clamp(W.y+(Math.sin(W.a)*v+s[1])*dt,60,AH-60);
 // Wütend rammt er von unten
 if(W.ph==="tief"&&z===W.wut&&z&&Math.hypot(z.x-W.x,z.y-W.y)<z.len*.7+14){z.hp-=z.side?16:12;z.crew=Math.max(1,z.crew-2);z.slow=Math.max(z.slow,3);z.kipp=1.5;z.x+=Math.cos(W.a)*22;z.y+=Math.sin(W.a)*22;sfx("ground");for(let i=0;i<8;i++)war.fx.push({x:z.x+(R()-.5)*z.len*1.6,y:z.y+(R()-.5)*30,t:-R()*.3,k:"splash"});
  war.msg=z.side?W.lieb?`Der Wal mag euch! Er rammt ${z.pir?"":"die "}${z.name}!`:`Der Wal rammt ${z.pir?"":"die "}${z.name}!`:`Der Wal rammt die ${z.name}! Das war die Antwort.`;if(z.hp<=0)spSinkt(z,`${z.name} ist vom Wal leckgeschlagen und sinkt!`);W.wut=null;W.lieb=false;W.ruhe=war.t+20;W.t=0}
 if(W.t>0)return;
 if(W.ph==="tief"){if(W.wut&&(W.jagt=(W.jagt||0)+1)<9){W.t=1.2;return}W.jagt=0;W.wut=null;
  // Nicht mitten im Berg auftauchen
  if(!spFrei(W.x,W.y,W.x,W.y,44,war.isles.map(o=>o.rm?o:Object.assign(o,{rm:o.r*1.15})))){W.t=.6;return}
  W.ph="auf";W.t=SPWAL.auf[1];W.n++;sfx("splash",.8);
  for(const u of war.units){if(!alive(u)||u.still)continue;const d=Math.hypot(u.x-W.x,u.y-W.y);if(d>u.len+62)continue;const a=Math.atan2(u.y-W.y,u.x-W.x),kl=u.len<46;u.x+=Math.cos(a)*(kl?26:12);u.y+=Math.sin(a)*(kl?26:12);u.kipp=kl?1.7:.8;if(kl){u.slow=Math.max(u.slow,3);u.hp=Math.max(1,u.hp-4);u.crew=Math.max(1,u.crew-1)}if(!u.side)war.msg=kl?`Ein Wal taucht neben der ${u.name} auf, sie kippt fast um!`:`Ein Wal! Er taucht direkt neben der ${u.name} auf.`}return}
 const i=SPWALF.indexOf(W.ph);if(i<3){W.ph=SPWALF[i+1];W.t=SPWAL[W.ph][1];return}
 W.ph="tief";W.zu=null;W.t=W.wut?1.4:6+R()*6;
 // Wer ihn in Ruhe lässt, hat manchmal Glück
 if(!W.wut&&!W.sauer&&W.n>=2&&war.t>W.ruhe&&R()<.5){const F=war.units.filter(u=>u.side===1&&alive(u)&&!u.still&&!deins(u));if(F.length){W.wut=pick(F);W.lieb=true;W.t=1.4}}}
function spWalTreffer(b){const W=war.sp.wal;W.wut=b.by;W.lieb=false;if(!b.side)W.sauer=true;war.fx.push({x:b.x,y:b.y,t:0,k:"splash"});if(!W.sagt||war.t>W.sagt){W.sagt=war.t+6;war.msg=b.side?`${b.by.name} hat den Wal getroffen. Der wird jetzt böse!`:"Ihr habt den Wal getroffen! Jetzt ist er wütend auf euch."}if(W.ph!=="fluke"){W.ph="fluke";W.t=SPWAL.fluke[1]}}

/* ---------- Geisterschiff ---------- */
// Es leuchtet auf (glut), nur dann treffen Kugeln, verschwindet (weg) und taucht woanders wieder auf. Es fährt durch alles hindurch und schießt nicht, aber es macht Angst
const spGeistNeu=()=>({side:1,k:3,name:"Geisterschiff",x:0,y:0,a:0,v:34,sail:.8,hp:24,len:30+KINDS[3][1]/6,wid:11+KINDS[3][1]/25,glow:0,arms:NOARMS(),dead:0,gone:false,x0:1,ph:"warte",t:9+R()*3,al:0,leben:11,voll:11,geist:true});
const spGeistDa=()=>{const g=war.sp?.geist;return g&&g.ph==="glut"&&g.al>.5?g:null};
function spGeistTakt(dt){const P=war.sp,g=P.geist,m=me()||war.units[0];g.t-=dt;g.al=clamp(g.al+(g.ph==="glut"?dt*1.3:-dt*1.6),0,1);if(g.ph==="aus")return;
 if(g.t<=0){if(g.ph==="glut"){g.ph="weg";g.t=3.5+R()*2}
  else{const a=R()*6.283,L=war.units.filter(u=>alive(u)&&!u.still),z=g.z=R()<.62||!L.length?m:pick(L),d=230+R()*130;g.x=clamp(z.x+Math.cos(a)*d,120,AW-120);g.y=clamp(z.y+Math.sin(a)*d,120,AH-120);g.a=Math.atan2(z.y-g.y,z.x-g.x);const neu=g.ph==="warte";g.ph="glut";g.t=8+R()*2.5;sfx("horn",.35);if(neu)war.msg="Da! Ein Schiff, das leuchtet. An Bord ist niemand …"}}
 const z=g.z&&alive(g.z)?g.z:m;g.a+=clamp(ang(Math.atan2(z.y-g.y,z.x-g.x)-g.a),-.35*dt,.35*dt);g.x+=Math.cos(g.a)*g.v*dt;g.y+=Math.sin(g.a)*g.v*dt;if(g.ph!=="glut"||g.al<.5)return;
 for(const u of war.units){if(!alive(u)||u.still)continue;const d=Math.hypot(u.x-g.x,u.y-g.y);if(u.side&&d<230&&!(u.angst>war.t)){u.angst=war.t+8;if(u.ges&&!g.furcht){g.furcht=1;war.msg=`${u.name} dreht ab, so eine Angst haben die!`}}
  if(d<u.len+70){u.slow=Math.max(u.slow,1.2);if(!(u.kalt>war.t)){u.kalt=war.t+3.5;if(u.crew>2)u.crew--;if(!u.side)war.msg="Eiskalte Luft weht herüber, und einer springt vor Angst über Bord."}}}}
function spGeistTreffer(b){const g=war.sp.geist;g.leben--;war.fx.push({x:b.x,y:b.y-16,t:0,k:"glut"});sfx("hit",.6);
 if(g.leben<=0){g.ph="aus";g.t=3;war.sp.fund.geist=1;sfx("triumph",.7);for(let i=0;i<26;i++)war.fx.push({x:g.x+(R()-.5)*g.len*2,y:g.y-R()*90,t:-R()*.9,k:"glut"});war.msg="Das Licht erlischt. Das Geisterschiff ist erlöst!";return}
 if(!g.sagt){g.sagt=1;war.msg="Getroffen! Solange es leuchtet, kann man es treffen."}else if(g.leben===4)war.msg="Das Licht flackert. Noch ein paar Treffer!"}
// Alle Gegner sind weg, aber das Geisterschiff ist noch da: eine Weile darf man es noch jagen
function spWarten(){const g=war.sp?.geist;if(!g||g.ph==="aus"&&g.t<=0||war.auto&&g.leben>6)return false;if(g.frist==null){g.frist=war.t+40;if(g.ph!=="aus")war.msg="Gewonnen! Nur das Geisterschiff ist noch da. Ihr könnt es jagen oder abbrechen."}return war.t<g.frist}

/* ---------- Jeder Schritt ---------- */
function spTakt(dt){const P=war.sp;if(!P)return;
 // Hinweise warten, bis die letzte Meldung gelesen ist
 if(P.hin.length&&war.t>=P.hin[0][0]&&war.t>=(war.until||0)-.4){war.msg=P.hin.shift()[1];if(P.hin.length)P.hin[0][0]=Math.max(P.hin[0][0],war.t+4.4)}
 spWindTakt(dt);if(P.eis.length)spEisTakt(dt);if(P.gew)spGewitterTakt(dt);if(P.nacht)spNachtTakt(dt);if(P.wal)spWalTakt(dt);if(P.geist)spGeistTakt(dt);spWrackTakt(dt);
 const m=sel();for(const u of war.units){if(!alive(u)||u.still)continue;if(u.kipp>0)u.kipp-=dt;
  if(u.leck>0){u.leck-=dt;u.hp-=.8*dt;if(R()<dt*2)war.fx.push({x:u.x+(R()-.5)*u.len,y:u.y+u.wid,t:.2,k:"splash"});if(u.hp<=0)spSinkt(u,`${u.name} läuft voll und sinkt!`)}
  if(u.go?.wr)spWrackKurs(u);if(!P.offen)continue;const lee=P.berge.length?spLee(u.x,u.y):1,boe=P.boe?.some(b=>b.al>.4&&Math.hypot(u.x-b.x,u.y-b.y)<b.r)?1.36:1;u.bf=lee*boe*(P.gew?1.06:1)*(u.brems||1);u.brems=1;
  if(u===m){if(lee<.72&&!P.leeTx){P.leeTx=1;war.msg="Im Windschatten geht es nur langsam voran."}if(boe>1&&!(P.boeTx>war.t)){P.boeTx=war.t+25;war.msg="Eine Böe! Volle Fahrt!";sfx("sail",.5)}}
  if(P.strom&&!u.mel){const s=spStrom(u.x,u.y);if(s!==SP0){u.x+=s[0]*dt;u.y+=s[1]*dt;if(u===m&&!P.stromTx){P.stromTx=1;war.msg="Die Strömung packt euch!"}}}
  // Das Geisterschiff nehmen auch die Schiffe unter Beschuss, die man nicht selbst steuert
  const g=!u.side&&!u.ally&&(war.auto||u!==m)&&spGeistDa();if(g){const to=Math.atan2(g.y-u.y,g.x-u.x),d=Math.hypot(g.x-u.x,g.y-u.y);for(const sd of[0,1])if(Math.abs(ang(to-u.a-(sd?1:-1)*Math.PI/2))<.38)fire(u,sd,d,leadAng(u,g))}}
 if(P.strom)for(const f of war.treib){const s=spStrom(f.x,f.y);f.x+=s[0]*dt;f.y+=s[1]*dt}
 spSehen(dt)}
// Trifft die Kugel etwas, das kein Schiff ist? Ein Wal an der Oberfläche oder das leuchtende Geisterschiff
function spKugel(b){const P=war.sp;if(!P)return false;if(spWalOben()&&((b.x-P.wal.x)/62)**2+((b.y-P.wal.y)/30)**2<1){spWalTreffer(b);return true}
 const g=P.geist;if(g&&!b.side&&g.ph!=="aus"&&g.al>.05){const dx=b.x-g.x,dy=b.y-g.y,l=dx*Math.cos(g.a)+dy*Math.sin(g.a),q=dy*Math.cos(g.a)-dx*Math.sin(g.a);if((l/g.len)**2+(q/(g.wid+4))**2<1){if(spGeistDa()){spGeistTreffer(b);return true}if(!g.durch){g.durch=1;war.msg="Die Kugeln fliegen mitten hindurch!"}}}return false}
// Fund als einfache Werte für den Ergebnis-Befehl, null wenn nichts dabei ist
function spFund(){const F=war.sp?.fund;return F&&(F.n||F.geist)?{n:F.n,g:F.g,w:Object.entries(F.w).map(([g,n])=>[+g,n]),geist:F.geist}:null}

/* ---------- Zeichnen ---------- */
Object.assign(FXZ,{glut:1.3,brocken:1.5});
// Weiche Tupfen: Windschatten, Loch in der Dunkelheit, Geisterlicht, Glimmen am Mast, Laterne
const SPTUPF={lee:[[0,"rgba(96,166,184,.62)"],[.5,"rgba(96,166,184,.36)"],[1,"rgba(96,166,184,0)"]],loch:[[0,"rgba(0,0,0,1)"],[.45,"rgba(0,0,0,.76)"],[1,"rgba(0,0,0,0)"]],geist:[[0,"rgba(120,255,214,.8)"],[.5,"rgba(110,250,208,.3)"],[1,"rgba(110,250,208,0)"]],glimm:[[0,"rgba(225,240,255,1)"],[.3,"rgba(130,180,255,.75)"],[1,"rgba(90,140,255,0)"]],lampe:[[0,"rgba(255,240,190,1)"],[.25,"rgba(255,214,120,.7)"],[1,"rgba(255,190,90,0)"]]},spTupf=n=>warTupf("sp"+n,SPTUPF[n]);
const spImBild=(b,x,y,r)=>x+r>b[0]&&x-r<b[2]&&y+r>b[1]&&y-r<b[3],spZeit=()=>calm.matches?0:war.t;
// Bild eines Hindernisses. teil "_u" ist der Wasserteil darunter: Schatten, Schaum und Flachwasser
function spMal(c,o,teil=""){const B=SPBILD[o.art],p="gefecht/"+o.art+(teil||(o.berg&&war.sn&&picOk("gefecht/"+o.art+"_w")?"_w":""));if(!picOk(p))return false;const w=B.w*o.s,h=B.h*o.s;c.save();c.translate(o.x,o.y+(o.eis?Math.sin(spZeit()*.9+o.ph)*2.2:0));if(o.fl)c.scale(-1,1);if(!teil)c.globalAlpha=o.al;c.drawImage(pic(p),-w*B.fx,-h*B.fy,w,h);
 if(o.turm&&!teil&&picOk("stadt/geb/leuchtturm"))c.drawImage(pic("stadt/geb/leuchtturm"),40,0,304,400,-64,-206,136,179);c.restore();return true}
// Strömung: nahtlose Streifen, die Stück für Stück am Band entlanggelegt werden
let spBandB=null,spBandN=null;
function spBandBild(){if(spBandB)return spBandB;const W=1024,H=512,r=kZufall(5),mach=f=>{const v=document.createElement("canvas");v.width=W;v.height=H;f(v.getContext("2d"));return v};
 const strich=(x,n,al,b)=>{x.lineCap="round";for(let i=0;i<n;i++){const y=H*(.09+.82*r()),m=1-Math.abs(y/H-.5)*1.7,l=80+r()*240,X=r()*W,q=(r()-.5)*16;x.strokeStyle=`rgba(${r()<.4?"170,232,236":"236,252,252"},${(al*(.25+.75*r())*Math.max(.25,m)).toFixed(3)})`;x.lineWidth=b*(.5+r());for(const o of[-W,0,W]){if(X+o+l<0||X+o>W)continue;x.beginPath();x.moveTo(X+o,y);x.bezierCurveTo(X+o+l*.3,y+q,X+o+l*.7,y-q,X+o+l,y);x.stroke()}}};
 return spBandB=[mach(x=>strich(x,95,.42,3)),
  mach(x=>{strich(x,48,.6,4.4);x.lineCap="round";x.strokeStyle="rgba(240,253,253,.62)";for(let i=0;i<90;i++){const o=r()<.5,y=H*(o?.055+r()*.075:.87+r()*.075),X=r()*W,l=9+r()*22;x.lineWidth=1.6+r()*3;x.beginPath();x.moveTo(X,y);x.quadraticCurveTo(X+l*.5,y+(o?-7:7),X+l,y);x.stroke()}})]}
function spBandMal(c,box){const s=war.sp.strom,B=spBandBild(),t=spZeit(),E=[[box[0],box[1]],[box[2],box[1]],[box[0],box[3]],[box[2],box[3]]].map(p=>spStromOrt(p[0],p[1])[0]),q=64,ca=Math.cos(s.a),sa=Math.sin(s.a),von=Math.floor((Math.min(...E)-q)/q),bis=Math.ceil((Math.max(...E)+q)/q);
 // Grundton als breite Striche in einem kleinen Bild: das Vergrößern macht die Ränder weich
 const k0=.1,w0=Math.ceil(wcv.width*k0),h0=Math.ceil(wcv.height*k0),N=spBandN||=document.createElement("canvas"),M=c.getTransform();if(N.width!==w0||N.height!==h0){N.width=w0;N.height=h0}const x0=N.getContext("2d");x0.setTransform(1,0,0,1,0,0);x0.clearRect(0,0,w0,h0);x0.setTransform(M.a*k0,0,0,M.d*k0,M.e*k0,M.f*k0);x0.lineJoin="round";
 for(let j=0;j<9;j++){x0.lineWidth=s.b*(2-j*.2);x0.strokeStyle="rgba(66,176,188,.095)";x0.beginPath();for(let i=von-1;i<=bis+1;i++){const l=i*q,n=s.A*Math.sin(l/s.l+s.ph);x0.lineTo(s.x+l*ca-n*sa,s.y+l*sa+n*ca)}x0.stroke()}
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(N,0,0,w0,h0,0,0,w0/k0,h0/k0);c.restore();
 for(const[L,v]of[[0,s.v*1.5],[1,s.v*2.3]])for(let i=von;i<=bis;i++){const l=i*q,n=s.A*Math.sin(l/s.l+s.ph),x=s.x+l*ca-n*sa,y=s.y+l*sa+n*ca;if(!spImBild(box,x,y,s.b+60))continue;const w=s.a+Math.atan(s.A/s.l*Math.cos(l/s.l+s.ph));let u=((l-t*v)%1024+1024)%1024;c.save();c.translate(x,y);c.rotate(w);
   if(u+q<=1024)c.drawImage(B[L],u,0,q,512,-q/2-1,-s.b,q+2.5,s.b*2);else{const a=1024-u;c.drawImage(B[L],u,0,a,512,-q/2-1,-s.b,a+1.5,s.b*2);c.drawImage(B[L],0,0,q-a,512,-q/2+a-1,-s.b,q-a+2.5,s.b*2)}c.restore()}
 // Pfeile in Fließrichtung, sie wandern mit
 c.lineCap=c.lineJoin="round";c.strokeStyle="#f4fffe";for(let i=Math.floor(von*q/300)-1;i*300<bis*q+300;i++){const l=i*300+(t*s.v*1.2)%300,n=s.A*Math.sin(l/s.l+s.ph),x=s.x+l*ca-n*sa,y=s.y+l*sa+n*ca;if(!spImBild(box,x,y,40))continue;c.save();c.translate(x,y);c.rotate(s.a+Math.atan(s.A/s.l*Math.cos(l/s.l+s.ph)));c.globalAlpha=.55;c.lineWidth=6;for(const k of[0,24]){c.beginPath();c.moveTo(k-12,-22);c.lineTo(k+10,0);c.lineTo(k-12,22);c.stroke()}c.restore()}c.globalAlpha=1}
// Unter allem: glattes Wasser im Windschatten, Strömung, Böen, Wasserteile der Hindernisse, Ringe um Wal und Wrack
function spTief(c,box,now){const P=war.sp,t=spZeit(),w=wW();if(P.strom)spBandMal(c,box);
 for(const o of P.berge){if(o.turm||!spImBild(box,o.x,o.y,o.r+420))continue;const L=o.r*.7+170;c.save();c.translate(o.x+Math.cos(w)*(o.r*.75+L*.45),o.y+Math.sin(w)*(o.r*.75+L*.45));c.rotate(w);c.drawImage(spTupf("lee"),-L,-o.r*1.05,L*2,o.r*2.1);c.restore()}
 if(P.boe)for(const b of P.boe)if(b.al>.02&&spImBild(box,b.x,b.y,b.r*1.6))boeMal(c,b,now);
 for(const o of war.isles)if(o.art&&spImBild(box,o.x,o.y,o.rm*2+60))spMal(c,o,"_u");
 for(const o of P.wracks){if(!spImBild(box,o.x,o.y,150))continue;c.save();c.translate(o.x,o.y);c.rotate(o.wrack.a);c.strokeStyle="#eefaf6";for(let i=0;i<2;i++){const q=(t*.16+i*.5)%1;c.globalAlpha=Math.sin(Math.PI*q)*.42;c.lineWidth=1.4+1.6*q;c.beginPath();c.ellipse(0,0,o.wrack.len*(.8+q*.4),o.wrack.wid*(1.5+q*.9),0,0,7);c.stroke()}c.restore();
  // Was noch zu holen ist, schwimmt daneben
  if(!o.leer&&(o.voll||o.leute))[["karte/meer/fass",-.9,20],["karte/meer/kiste",.8,21],[o.leute?"karte/meer/ruderboot":"karte/meer/truhe",2.5,o.leute?40:25]].forEach(([p,a,b],i)=>{const d=o.wrack.len*.62+16;picDraw(c,p,o.x+Math.cos(a+o.wrack.a)*d,o.y+Math.sin(a+o.wrack.a)*d*.8+Math.sin(t*1.4+i*2)*1.6,b,.5,.62)})}
 const W=P.wal;if(W&&spImBild(box,W.x,W.y,120)){c.save();c.translate(W.x,W.y);if(W.ph==="tief"){c.rotate(W.a);c.globalAlpha=W.wut?.42:.2;c.fillStyle="#03202e";c.beginPath();c.ellipse(0,0,62,17,0,0,7);c.fill();c.beginPath();c.moveTo(-52,0);c.lineTo(-86,-20);c.lineTo(-76,0);c.lineTo(-86,20);c.fill()}
  else{c.scale(1,.5);c.strokeStyle="#e8f7f8";for(let i=0;i<3;i++){const q=(t*.35+i/3)%1;c.globalAlpha=(1-q)*.5;c.lineWidth=4.5-3*q;c.beginPath();c.arc(0,0,58+q*66,.2+i,5.5+i);c.stroke()}}c.restore()}
 const g=P.geist;if(g&&g.al>.02){c.save();c.globalCompositeOperation="lighter";c.globalAlpha=g.al*.55;c.drawImage(spTupf("geist"),g.x-190,g.y-95,380,190);c.restore()}c.globalAlpha=1}
// Das gesunkene Schiff wird einmal vom 3D-Blatt abgenommen und dann nur noch gestempelt
function spWrackMal(c,o){const u=o.wrack,px=c.getTransform().a,L=u.len*2.2,B=SCHIFF3D.BILD,q=L*B,ay=.5+SCHIFF3D.MITTE/B;if(o.bild&&o.px<px*.72)o.bild=null,o.n=0;
 // Erst nach ein paar Bildern abnehmen, dann steht es sicher frisch auf dem Blatt
 if(!o.bild&&(o.n=(o.n||0)+1)>5&&u.d3?.f&&warD3(warShip(u))){const n=Math.min(900,Math.ceil(q*px)),k=n/q,v=document.createElement("canvas");v.width=v.height=n;const x=v.getContext("2d");x.setTransform(k,0,0,k,n/2,n*ay);if(SCHIFF3D.vomBlatt(x,u.d3,0,0,L)){o.bild=v;o.px=k;u.d3.f=null}}
 if(o.bild)c.drawImage(o.bild,o.x-q/2,o.y+u.wid*.25-q*ay,q,q);
 else if(!warD3(warShip(u))&&picOk("g147/wrecks")){const w=u.len*3,j=u.pir&&!deins(u)?19:u.k??1;c.save();c.translate(o.x,o.y);c.rotate(u.a);c.drawImage(pic("g147/wrecks"),j%5*184,Math.floor(j/5)*184,184,184,-w*.42,-w*.42,w*.84,w*.84);c.restore()}
 else topShip(u)}
// Muss das Schiff noch vom 3D-Blatt? Ja, solange das Wrackbild fehlt oder viel zu grob ist
const spImBlatt=u=>!u.wrack||!u.wrack.bild||u.wrack.px<(wcx.getTransform().a||1)*.72;
function spGeistMal(c,g){const px=c.getTransform().a,L=g.len*2.2,q=L*1.75,n=Math.min(900,Math.ceil(q*px)),k=n/q,v=g.cv||=document.createElement("canvas");if(v.width!==n)v.width=v.height=n;const x=v.getContext("2d");x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation="source-over";x.clearRect(0,0,n,n);x.setTransform(k,0,0,k,n/2,n*.66);
 if(!(warD3(warShip(g))&&g.d3?.f&&SCHIFF3D.vomBlatt(x,g.d3,0,g.wid*.25,L)))drawHullView(x,warShip(g),g.a,g.len*2.15,0,null);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(140,255,222,.52)";x.fillRect(0,0,n,n);
 const f=calm.matches?1:.86+.14*Math.sin(war.t*(g.leben<5?17:5));c.save();c.globalCompositeOperation="lighter";c.globalAlpha=g.al*.55*f;const G=spTupf("geist");c.drawImage(G,g.x-130,g.y-175,260,250);c.globalCompositeOperation="source-over";c.globalAlpha=g.al*.9*f;c.drawImage(v,g.x-q/2,g.y-q*.66,q,q);c.restore();
 if(g.ph==="glut"){const w=g.len*1.3,y=g.y-g.len*1.9-14;c.globalAlpha=g.al;c.fillStyle="#0009";c.fillRect(g.x-w/2-1,y-1,w+2,7);c.fillStyle="#7dffd4";c.fillRect(g.x-w/2,y,w*g.leben/g.voll,5);c.globalAlpha=1}}
function spWalMal(c,W){if(W.ph==="tief")return;const p="karte/meerestiere/buckelwal";if(!picOk(p))return;const[F,d]=SPWAL[W.ph],i=F[Math.min(F.length-1,Math.floor((1-Math.max(0,W.t)/d)*F.length))],q=188;c.save();c.translate(W.x,W.y);if(Math.cos(W.a)<0)c.scale(-1,1);c.drawImage(pic(p),i%4*192,Math.floor(i/4)*192,192,192,-q/2,-q*.8,q,q);c.restore()}
// Schiffe, Berge, Eis, Wracks, Wal und Geisterschiff nach Tiefe sortiert. Steht ein Schiff hinter einem Berg, wird der Berg durchsichtig
function spEbene(c,da,box){const P=war.sp,L=da.filter(u=>!u.wrack).map(u=>[u.y,()=>spSchiff(c,u)]);
 for(const o of war.isles){if(o.art){const B=SPBILD[o.art],w=B.w*o.s,h=B.h*o.s;if(!spImBild(box,o.x,o.y-h*.25,Math.max(w,h)*.62))continue;const vor=o.r>40&&da.some(u=>alive(u)&&Math.abs(u.x-o.x)<w*.4&&u.y<o.y+6&&u.y>o.y-h*B.fy*.86);o.al+=((vor?.45:1)-o.al)*.12;L.push([o.y+(o.eis?0:o.r*.1),()=>{if(!spMal(c,o))paintIsle(c,o)}])}else if(o.wrack&&spImBild(box,o.x,o.y,o.rm*2.4))L.push([o.y,()=>spWrackMal(c,o)])}
 if(P.wal&&spImBild(box,P.wal.x,P.wal.y,150))L.push([P.wal.y,()=>spWalMal(c,P.wal)]);const g=P.geist;if(g&&g.al>.02&&spImBild(box,g.x,g.y,200))L.push([g.y,()=>spGeistMal(c,g)]);
 L.sort((a,b)=>a[0]-b[0]);for(const q of L)q[1]()}
function spSchiff(c,u){const kipp=u.kipp>0&&!calm.matches,al=u.side&&u.da<.98&&!u.dead;if(!kipp&&!al)return topShip(u);c.save();if(al)c.globalAlpha=Math.max(.05,u.da);if(kipp){const k=Math.min(1,u.kipp*1.3);c.translate(u.x,u.y);c.rotate(Math.sin(u.kipp*6.5)*.3*k);c.translate(-u.x,-u.y)}topShip(u);c.restore()}
// Marken über den Schiffen: Bergen am Wrack, Glimmen vor dem Blitz
function spMarken(c,z){const P=war.sp,t=spZeit();for(const o of P.wracks){if(o.leer||!o.fo)continue;const R0=26/z,x=o.x,y=o.y-o.wrack.wid*2-34/z;c.lineWidth=6/z;c.strokeStyle="rgba(9,46,57,.85)";c.beginPath();c.arc(x,y,R0*.62,0,7);c.stroke();c.strokeStyle="#ffd05e";c.beginPath();c.arc(x,y,R0*.62,-1.5708,-1.5708+6.2832*Math.min(1,o.fo));c.stroke();c.font="bold "+13/z+"px Alegreya Sans,sans-serif";c.textAlign="center";c.lineWidth=4/z;c.strokeStyle="#0c2a34";c.fillStyle="#ffe9b0";const s=o.leute?"Leute retten":"Bergen";c.strokeText(s,x,y-R0*.95);c.fillText(s,x,y-R0*.95)}
 const B=P.gew?.blitz;if(B?.u&&!B.da&&(!B.u.side||B.u.ges)){const u=B.u,k=1-B.t/1.6,r=16+k*30+(calm.matches?0:Math.sin(t*31)*4);c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.55+.45*k;c.drawImage(spTupf("glimm"),u.x-r,u.y-u.len*1.75-r,r*2,r*2);c.restore()}
 for(const f of war.fx)if(f.k==="glut"&&f.t>=0){const a=f.t,r=4+a*7;c.save();c.globalCompositeOperation="lighter";c.globalAlpha=Math.max(0,1-a/1.3);c.drawImage(spTupf("geist"),f.x-r*2,f.y-a*46-r*2,r*4,r*4);c.restore()}}

/* Dunkelheit in kleiner Auflösung, Lichter werden herausgestanzt. L: [x, y, Halbmesser, Stärke] */
let spBlatt=null,spKegelB=null;
function spDunkel(c,farbe,L,mehr){const q=.22,w=Math.max(1,Math.ceil(wcv.width*q)),h=Math.max(1,Math.ceil(wcv.height*q)),N=spBlatt||=document.createElement("canvas"),M=c.getTransform();if(N.width!==w||N.height!==h){N.width=w;N.height=h}const x=N.getContext("2d");x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation="copy";x.fillStyle=farbe;x.fillRect(0,0,w,h);
 x.setTransform(M.a*q,0,0,M.d*q,M.e*q,M.f*q);x.globalCompositeOperation="destination-out";const T=spTupf("loch");for(const[X,Y,r,a]of L){x.globalAlpha=a;x.drawImage(T,X-r,Y-r*.88,r*2,r*1.76)}x.globalAlpha=1;mehr?.(x);c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.imageSmoothingEnabled=true;c.drawImage(N,0,0,w,h,0,0,wcv.width,wcv.height);c.restore()}
// Lichtkegel des Leuchtturms: viele dünne Schichten, einmal gemalt und dann nur gedreht
function spKegelBild(){if(spKegelB)return spKegelB;const v=spKegelB=document.createElement("canvas");v.width=512;v.height=256;const x=v.getContext("2d");for(let i=0,n=46;i<n;i++){const k=SPKEGEL[0]*1.12*(1-i/n),q=1/n*2.2*(1-i/n*.55),g=x.createRadialGradient(0,128,0,0,128,512);g.addColorStop(0,`rgba(255,220,140,${q})`);g.addColorStop(.7,`rgba(255,220,140,${q*.8})`);g.addColorStop(1,"rgba(255,220,140,0)");x.fillStyle=g;x.beginPath();x.moveTo(0,128);x.arc(0,128,512,-k,k);x.closePath();x.fill()}return v}
const spKegelMal=(x,N)=>{const k=SPKEGEL[1]/512;x.save();x.translate(N.x,N.y);x.rotate(N.a);x.drawImage(spKegelBild(),0,-128*k,512*k,256*k);x.restore()};
// Gezackter Blitz mit Seitenästen, einmal gewürfelt
function spZacken(x0,y0,x1,y1){const P=(ax,ay,bx,by,n,s)=>{if(!n)return[[ax,ay]];const mx=(ax+bx)/2+(R()-.5)*s,my=(ay+by)/2+(R()-.5)*s*.35;return[...P(ax,ay,mx,my,n-1,s*.55),...P(mx,my,bx,by,n-1,s*.55)]},L=[...P(x0,y0,x1,y1,6,150),[x1,y1]];return[[L,1],...[[14,-90,115],[27,115,90],[40,-65,75]].map(([i,dx,dy])=>[[...P(L[i][0],L[i][1],L[i][0]+dx,L[i][1]+dy,4,55),[L[i][0]+dx,L[i][1]+dy]],.42])]}
// Über den Schiffen: Nacht, Regen, Blitz, Nebelschwaden
function spOben(c,box,z,now,r){const P=war.sp,t=spZeit(),N=P.nacht;
 if(N){const L=[];for(const u of war.units){if(!alive(u)||u.still)continue;if(!u.side)L.push([u.x,u.y-12,N.geist?330:u.licht||S.geist?.l&&!u.ally?430:250,u.licht?.95:.8]);else if(u.ges)L.push([u.x,u.y-12,u.licht?120:u.hell>war.t?190:78,u.hell>war.t?.85:.62]);if(u.burn>0&&(!u.side||u.ges))L.push([u.x,u.y-16,210,.8])}
  const g=P.geist;if(g&&g.al>.02)L.push([g.x,g.y-30,250,.85*g.al]);if(N.fels)L.push([N.x,N.y+40,185,.9]);
  spDunkel(c,N.geist?"rgba(6,20,30,.64)":"rgba(4,10,30,.8)",L,N.fels&&(x=>spKegelMal(x,N)));c.save();c.globalCompositeOperation="lighter";
  if(N.fels){c.globalAlpha=.2;spKegelMal(c,N);c.globalAlpha=.95;c.drawImage(spTupf("lampe"),N.x-62,N.y-62,124,124)}
  for(const u of war.units)if(alive(u)&&u.licht&&(!u.side||u.ges)){const q=u.side?22:18;c.globalAlpha=.9;c.drawImage(spTupf("lampe"),u.x-Math.cos(u.a)*u.len*.8-q,u.y-Math.sin(u.a)*u.len*.8-22-q,q*2,q*2)}c.restore()}
 if(P.geist)for(const[i,a,d,b,h,al]of[[0,.4,330,620,190,.5],[1,2.2,290,560,160,.6],[2,3.7,250,520,140,.42],[1,5.3,380,640,170,.5]]){const m=me()||war.units[0],x=m.x+Math.cos(a+t*.02)*d,y=m.y+Math.sin(a+t*.02)*d*.7;c.globalAlpha=al;c.drawImage(KZWETTER.bild("n",i),x-b/2+Math.sin(t*.12+i)*30,y-h/2,b,h)}c.globalAlpha=1;
 const W=P.gew;if(!W)return;const m=me()||war.units[0],B=W.blitz,hell=calm.matches?0:W.licht||0;
 spDunkel(c,`rgba(9,15,34,${(.56-.3*hell).toFixed(2)})`,[[m.x,m.y,560,.62],...(B?.da?[[B.x,B.y+20,360,.9]]:[])]);
 // Regen: alle Tropfen in einem Zug
 c.save();c.setTransform(r,0,0,r,0,0);c.strokeStyle="rgba(207,226,240,.36)";c.lineWidth=1.1;c.beginPath();const wx=Math.cos(wW())*.42,n=Math.round(clamp(WV.w*WV.h/2100,110,420)),q=kZufall(3);for(let i=0;i<n;i++){const k=.55+q()*.8,l=26*k,H=WV.h+60,y=(q()*H+t*980*k)%H-30,x=((q()*(WV.w+200)+t*980*k*wx)%(WV.w+200)+WV.w+200)%(WV.w+200)-100;c.moveTo(x,y);c.lineTo(x-l*wx,y-l)}c.stroke();
 if(hell>.02){c.fillStyle=`rgba(225,236,255,${(hell*.2).toFixed(3)})`;c.fillRect(0,0,WV.w,WV.h)}c.restore();
 if(B?.da){B.zug||=spZacken(B.x+70+R()*40,Math.min(box[1]-20,B.y-420),B.x,B.y);const a=clamp(B.t/.45,0,1);c.save();c.lineCap=c.lineJoin="round";for(const[L,b]of B.zug)for(const[f,k,al]of[[15,"rgb(120,170,255)",.16],[7,"rgb(170,205,255)",.45],[3,"#fff",1]]){c.globalAlpha=al*a;c.lineWidth=f*b;c.strokeStyle=k;c.beginPath();L.forEach((p,i)=>c[i?"lineTo":"moveTo"](p[0],p[1]));c.stroke()}c.globalCompositeOperation="lighter";c.globalAlpha=a;c.drawImage(spTupf("glimm"),B.x-60,B.y-60,120,120);c.restore()}}
// Übersicht: Strömung und Lichtkegel, die Hindernisse zeichnet battle.js in diesen Farben
const spKarteF=o=>o.eis?"#f4fcff":o.wrack?"#5a4431":o.berg?"#a39a88":"#d9c58a";
function spKarte(c,ox,oy,q){const P=war.sp;c.save();c.beginPath();c.rect(ox,oy,AW*q,AH*q);c.clip();if(P.strom){const s=P.strom;c.strokeStyle="#6fd0d888";c.lineWidth=s.b*1.7*q;c.beginPath();for(let l=-6400,i=0;l<=6400;l+=160,i++){const n=s.A*Math.sin(l/s.l+s.ph);c[i?"lineTo":"moveTo"](ox+(s.x+l*Math.cos(s.a)-n*Math.sin(s.a))*q,oy+(s.y+l*Math.sin(s.a)+n*Math.cos(s.a))*q)}c.stroke()}
 const N=P.nacht;if(N?.fels){c.fillStyle="#ffdf8a77";c.beginPath();c.moveTo(ox+N.x*q,oy+N.y*q);c.arc(ox+N.x*q,oy+N.y*q,SPKEGEL[1]*q,N.a-SPKEGEL[0],N.a+SPKEGEL[0]);c.fill()}if(P.boe){c.fillStyle="#06283a77";for(const b of P.boe)if(b.al>.4){c.beginPath();c.arc(ox+b.x*q,oy+b.y*q,Math.max(1.6,b.r*q),0,7);c.fill()}}c.restore()}
// Neuer Wind kündigt sich an: ein zweiter Pfeil am eigenen Schiff
function spWindPfeil(c,m,z){const D=war.sp?.dreh;if(!D||D.ph!==1)return;const w=D.neu,r=m.len*1.25,x=m.x+Math.cos(w)*r*1.5,y=m.y+Math.sin(w)*r*1.5;c.save();c.globalAlpha=calm.matches?.9:.55+.4*Math.sin(war.t*7);c.strokeStyle=c.fillStyle="#ffd05e";c.lineWidth=3.4;c.setLineDash([9,7]);c.beginPath();c.moveTo(m.x+Math.cos(w)*r*.7,m.y+Math.sin(w)*r*.7);c.lineTo(x,y);c.stroke();c.setLineDash([]);c.translate(x,y);c.rotate(w);c.beginPath();c.moveTo(18,0);c.lineTo(-6,-11);c.lineTo(-6,11);c.fill();c.restore();
 c.save();c.font="bold "+13/z+"px Alegreya Sans,sans-serif";c.textAlign="center";c.lineWidth=4/z;c.strokeStyle="#0c414c";c.fillStyle="#ffe6b0";const tx=x+Math.cos(w)*34/z,ty=y+Math.sin(w)*22/z+5/z;c.strokeText("Wind dreht",tx,ty);c.fillText("Wind dreht",tx,ty);c.restore()}

/* ---------- Kamera auf offener See ---------- */
/* Nah am eigenen Schiff: Einer gegen einen geht sie doppelt so weit heran wie früher, bei mehr Schiffen rückt sie von allein weg.
   Der Gegner bleibt im freien Feld zwischen Anzeigen, Übersicht und Knöpfen. Wer weiter weg ist, steht als Pfeil am Rand */
const SPNAH=[2,2,1.75,1.55,1.4,1.3];
function spFeld(){const s=WV.w<760,f=WV.h<500,fl=$("wfleet").childElementCount>0;return{x:f?90:42,o:f?66:s?164+Math.min(170,WV.w*.32)*AH/AW:118,u:f?fl?140:66:s?fl?238:178:fl?224:152}}
function spSicht(m,ships){const F=spFeld(),bw=WV.w-F.x*2,bh=Math.max(120,WV.h-F.o-F.u),weit=u=>Math.hypot(u.x-m.x,u.y-m.y),min=WV.w<760?.42:.56,g=spGeistDa();
 const kasten=L=>{const x0=Math.min(...L.map(u=>u.x-u.len*1.1)),x1=Math.max(...L.map(u=>u.x+u.len*1.1)),y0=Math.min(...L.map(u=>u.y-u.len*1.95-18)),y1=Math.max(...L.map(u=>u.y+u.len*.7));return[(x0+x1)/2,(y0+y1)/2,Math.min(WV.w<760?WV.z*SPNAH[Math.min(5,L.length-1)]:Math.min(1.25,WV.z*SPNAH[Math.min(5,L.length-1)]),bw/(x1-x0),bh/(y1-y0))]};
 // Erst der nächste Gegner, dann alle anderen, solange die Schiffe groß genug bleiben. In Schussweite ist er immer dabei, am Anfang auch von weitem
 const A=[...ships,...(g?[g]:[])].filter(u=>u!==m&&!u.ally).sort((a,b)=>weit(a)-weit(b)),n=A.find(u=>u.side);let L=[m],K=kasten(L);
 if(n&&(weit(n)<600||war.t<2.6)||n&&weit(n)<1000&&kasten([m,n])[2]>=min){L.push(n);K=kasten(L)}
 for(const u of A){if(L.includes(u)||weit(u)>(u.side?760:520))continue;const k=kasten([...L,u]);if(k[2]<min)break;L.push(u);K=k}
 let[x,y,z]=K;z=Math.max(WV.w<760?.27:.32,z);
 // Kein Gegner im Bild: ein Stück in seine Richtung schauen, sonst dorthin, wo das Schiff hinfährt
 if(!L.some(u=>u.side)){z=Math.min(z,WV.w<760?.78:1);const w=n?Math.atan2(n.y-m.y,n.x-m.x):m.a;x+=Math.cos(w)*bw*.2/z;y+=Math.sin(w)*bh*.2/z}
 return[x,y-(F.o-F.u)/2/z,z]}
