/* Angriff auf deine Stadt: Eine Piratenflotte sammelt sich und segelt auf eine Stadt zu, die euch gehört, die ihr regiert oder die eure Heimat ist. Ohne DOM, der Test lädt die Datei. Fenster und Karte dazu: wehrui.js.
   Die Flotte ist ein Eintrag in S.pir mit p.flot={t Stadt, ab Abfahrt, an Ankunft, bis Tag des Sturms (0: noch unterwegs), gv und f: gehört zu einem Großvorhaben der Familie f}.
   Unterwegs kann man sie abfangen, vor der Stadt kämpft man neben den eigenen Türmen (Gefecht „wehr“ in battle.js). Kommt keiner, stehen Türme und Stadtwache allein.
   S.flot={nx,n,w,l,lt}: frühester nächster Angriff, wie viele es gab, abgewehrt, geplündert, letzte Stadt. Gehört zur Welt, zwei Familien teilen es sich */
const FLOTAB=600,FLOTPAUSE=[330,540],FLOTREISE=[13,19],FLOTWART=4,FLOTNAH=40,FLOTMAX=6;
const FLOTN=["Der Rote Klaas","Die Schwarze Alheyd","Iwen Einohr","Tjark der Breite","Hela Sturmkind","Magnus Ohneland"];
const flotNeuS=()=>({nx:Math.max(FLOTAB,Math.floor(S.t)+60),n:0,w:0,l:0,lt:-1}),flotAn=()=>S.pir?.find(p=>p.flot)||null;
// Die Familie, die am weitesten ist, gibt vor, ob und wie stark sie kommen
const flotRang=()=>Math.max(S.rank||0,...famOthers().map(f=>f.rank||0));
const flotBest=()=>Math.max(bestShip(40),...famOthers().flatMap(f=>(f.ships||[]).filter(s=>!s.away).map(s=>(armPow(s)+s.crew)*Math.sqrt(tough(s)))));
// 3: eigene oder von einem von euch regierte Stadt, 2: Heimat, 0: geht euch nichts an
const flotMein=t=>isOwn(t)||mayor(t)||otherMayor(t)?3:t===HOME||famOthers().some(f=>f.home===t)?2:0;
// Ist es für die Familie, die gerade dran ist, ihre Stadt? Nur dann geht ein Fenster auf
const flotMeine=t=>t===HOME||mayor(t)||isMine(t);
function flotZiel(){const L=T.map((_,t)=>[t,flotMein(t)*(t===S.flot?.lt?.4:1)]).filter(x=>x[1]),g=sum(L.map(x=>x[1]));let z=R()*g;return(L.find(x=>(z-=x[1])<=0)||L[0])?.[0]??-1}
/* So stark wie gut zwei deiner besten Schiffe, aber mit festen Grenzen: Eine Stadt mit wenigen Türmen fällt allein, mit vier Bastionen und Stadtwache hält sie oft auch ohne dich */
const flotStark=()=>clamp(flotBest()*2.2,130,430)*dif("kampf");
// o: k mal so stark, n Schiffe, name, gv und f für ein Großvorhaben
function flotNeu(t=flotZiel(),o={}){if(!(t>=0)||flotAn())return null;const e=PORT[t],z=xy(e),Z=frist(Math.round(FLOTREISE[0]+R()*(FLOTREISE[1]-FLOTREISE[0])));let w=null;
 // Sammelplatz an einem Handelsweg, nicht zu nah und nicht zu weit, und nicht vor deiner Nase
 for(let k=0,m=0;k<400&&m<25&&!w;k++){const q=pirWeg();if(!q)continue;const d=Math.hypot(q[0]-z[0],q[1]-z[1]);if(d<220||d>780||engeZu(q)||k<300&&S.ships.some(s=>s.at<0&&Math.hypot(here(s)[0]-q[0],here(s)[1]-q[1])<130))continue;m++;const v=find(nearFree(q),e,q,z);if(v?.len>FLOTNAH*3&&v.len<1300)w=v}
 if(!w)return null;const a=flotStark()*(o.k||1),n=o.n||(a>300?5:a>200?4:3),k=pick(a/n>90?[8,8,10,3]:a/n>55?[8,6,3,6]:[6,6,1]),[x,y]=w.p[0];
 const p={n,id:S.nid++,name:o.name||FLOTN.find(q=>!S.pir.some(p=>p.name===q)&&R()<.4)||pick(FLOTN),x,y,w,dist:0,hp:90,cool:0,k,q:0,tr:rollTr(),flot:{t,ab:S.t,an:S.t+Z,bis:0,...(o.gv?{gv:o.gv,f:S.fi||0}:{})}};
 for(let i=0,aim=a;i<6;i++){Object.assign(p,gang(aim,n,Math.round(KINDS[k][6]*1.1)));const f=a/pstr(p);if(Math.abs(f-1)<.07)break;aim*=f}
 p.bounty=Math.round((300+armPow(p)*12+p.crew*10)/50)*50;p.hint=hintOf(p);S.pir.push(p);(S.flot??=flotNeuS()).n++;
 flotSag(()=>`Fischer warnen: ${p.name} hält mit ${n} Schiffen auf ${T[t][0]} zu. Am ${dstr(p.flot.an)} ist die Flotte da.`);return p}
// Meldung an alle Familien, tx entsteht je Familie
function flotSag(tx){const m=x=>{if(x)say(x)};m(tx());famEach(()=>m(tx()))}
// Unterwegs: genau so schnell, dass sie am genannten Tag ankommt. Davor ankern sie in Sichtweite der Stadt
function flotFahrt(p,d){const z=p.flot;if(z.bis){p.hp=Math.min(92,(p.hp??90)+.3*d);return}const k=clamp((S.t-z.ab)/Math.max(1,z.an-z.ab),0,1);p.dist=(p.w.len-FLOTNAH)*k;const q=along(p.w,p.dist);p.x=q.x;p.y=q.y;p.ang=q.ang;
 if(k>=1){z.bis=Math.floor(S.t)+frist(FLOTWART);p.w=null;flotSag(()=>`${p.name} ankert mit ${p.n===1?"einem Schiff":p.n+" Schiffen"} vor ${T[z.t][0]}. Am ${dstr(z.bis)} stürmen sie die Stadt.`)}}
function flotTag(){const F=S.flot??=flotNeuS(),p=flotAn();if(p){if(p.flot.bis&&S.t>=p.flot.bis&&!p.fight)flotSturm(p);return}
 if(S.t<F.nx||flotRang()<3||!pirOn()||R()>1/40)return;if(!flotNeu())F.nx=Math.floor(S.t)+10}
// Türme und Stadtwache gegen das, was von der Flotte übrig ist. Wer stürmt, muss an Land, darum zählen sie hier mehr als im Gefecht davor
const FLOTLAND=1.35,flotAllein=p=>winChance(defense(p.flot.t)*FLOTLAND,pstr(p));
function flotSturm(p){const t=p.flot.t;return R()<winChance(defense(t)*FLOTLAND*(.85+R()*.3),pstr(p))?flotHaelt(p,t):flotRaub(p,t)}
function flotZaehlt(p,gut){const F=S.flot??=flotNeuS(),z=p.flot;F[gut?"w":"l"]++;F.lt=z.t;F.nx=Math.floor(S.t+FLOTPAUSE[0]+R()*(FLOTPAUSE[1]-FLOTPAUSE[0]));if(z.gv)famDo(z.f||0,()=>{const a=S.gv?.act.find(a=>a.id===z.gv);if(!a)return;a.welle=Math.floor(S.t)+75;if(gut)gvHit(a,"wehr")})}
// Die Stadt hält ohne Hilfe. Umsonst ist es nicht: Türme bekommen etwas ab, je knapper, desto mehr
function flotHaelt(p,t){const w=S.tow[t],q=pstr(p)/(pstr(p)+defense(t)),L=w.at.map((x,k)=>x?[k,Math.round(100-(10+R()*110)*q)]:null).filter(Boolean),aus=wehrSchaden(t,L,R()<q&&guardN(t)?1:0);flotZaehlt(p,1);sinkPirate(p);let r="";
 flotSag(()=>{if(mayor(t)&&!isOwn(t))fame(t,5);if(mayor(t))ev("turmwehr",t);const x=`${T[t][0]} hat gehalten! Türme und Stadtwache schlagen ${p.name} in die Flucht.${turmTx(aus)}${mayor(t)&&!isOwn(t)?" Die Leute wissen, wem sie die Türme verdanken.":""}`;r||=x;return x});return r}
// Die Stadt fällt: Türme, Speicher, Stadtkasse, und wer dort ein Kontor hat, verliert einen Teil seiner Ware
function flotRaub(p,t){const w=S.tow[t],k=w.at.indexOf(Math.max(...w.at)),aus=wehrSchaden(t,w.at.map((x,i)=>x?[i,i===k?0:Math.round(35+R()*50)]:null).filter(Boolean),guardN(t)),kas=kasRaub(t,.25+R()*.3,30000);
 for(let g=0;g<NG;g++)S.stock[t][g]*=.55;S.pop[t]*=.96;p.raub=(p.raub||0)+kas;let r="";
 flotSag(()=>{const K=S.kon[t],teil=.15+R()*.12;let n=0;if(K)K.hold.forEach((h,g)=>{const m=Math.floor(h*teil);if(m){K.paid[g]-=K.paid[g]/h*m;K.hold[g]-=m;n+=m}});if(mayor(t)&&!isOwn(t))fame(t,-6);
  const x=`${p.name} hat ${T[t][0]} geplündert! Die Speicher sind leer${kas?`, aus der Stadtkasse fehlen ${f0(kas)} Taler`:""}${n?`, aus deinem Kontor ${n} Fass Ware`:""}.${turmTx(aus)} Die Flotte zerstreut sich${p.raub?", wer den Anführer versenkt, bekommt das Geld":""}.`;r||=x;return x});
 flotZaehlt(p,0);flotAuseinander(p);return r}
// Nach dem Raub fährt der Anführer mit höchstens zwei Schiffen als gewöhnlicher Pirat weiter
function flotAuseinander(p){flotRest(p,Math.max(0,(p.n||1)-2));delete p.flot;Object.assign(p,{hp:Math.min(p.hp,75),w:null,dist:0,cool:S.t+6,report:{x:p.x,y:p.y,t:nearest([p.x,p.y]),d:Math.floor(S.t)}});p.hint=hintOf(p)}
// weg Schiffe der Flotte sind gesunken oder geentert, hp ist der Zustand der übrigen
function flotRest(p,weg,hp){const n=p.n||1,r=Math.max(1,n-weg);if(r<n){p.arms=p.arms.map(c=>Math.round(c*r/n));p.guns=sum(p.arms);p.crew=Math.max(4*r,Math.round(p.crew*r/n));p.bounty=Math.round(p.bounty*r/n/10)*10;p.n=r}if(hp!=null)p.hp=clamp(Math.round(hp),15,100)}
const flotDank=t=>Math.round((1200+S.pop[t]*.35)*(1+(S.rank||0)*.12)/50)*50;
// Gerettet, auf See oder vor der Stadt: Dank des Rats, Ansehen und Verdienste
function flotRettung(p,s){const t=p.flot.t,g=flotDank(t);flotZaehlt(p,1);postGold("Dank der Stadt",g,T[t][0]);fame(t,12);fame(HOME,3);T.forEach((_,i)=>fame(i,1));merit(t,25);if(s)learn(s,2,.4);ev("stadtwehr",t);
 const n=S.famName;famEach(()=>say(`${n?`Familie ${n}`:"Ein anderes Handelshaus"} hat ${T[t][0]} vor ${p.name} gerettet.`));return` ${T[t][0]} ist gerettet! Der Rat dankt mit ${f0(g)} Talern, und dein Name ist in aller Munde.`}
// Sieg vor der Stadt. flucht: der Rest ist abgedreht, dann gibt es nur einen Teil des Kopfgelds
function flotSieg(p,s,flucht){const kopf=flucht?Math.round(p.bounty*.4/10)*10:p.bounty;postGold("Kopfgeld",kopf);S.bounty+=kopf;S.wins++;fear(2);ev("sieg");const x=(s&&!flucht?kaptTx(kaptOf(p).map(e=>kaptHeim(e,s,p))):"")+flotRettung(p,s);sinkPirate(p);
 return`${flucht?`${p.name} dreht ab, die Flotte flieht.`:`Sieg! Die Flotte von ${p.name} ist geschlagen.`} Kopfgeld ${f0(kopf)} Taler.${x}`}
// Deine Schiffe im Hafen, die auslaufen und kämpfen können, das stärkste führt
const flotKann=s=>!s.away&&!s.work&&!s.prise?.f&&!s.fight&&s.hp>=25&&s.crew>=Math.max(2,Math.ceil(minK(s.k)/2))&&!!(s.guns||s.knives);
const flotSchiffe=t=>S.ships.filter(s=>s.at===t&&flotKann(s)).sort((a,b)=>strength(b)-strength(a)).slice(0,FLOTMAX);
function flotWhy(t){const p=flotAn();if(!p||p.flot.t!==t)return"Vor der Stadt liegt keine Flotte.";if(!p.flot.bis)return`Die Flotte ist erst am ${dstr(p.flot.an)} hier.`;if(p.fight)return"Dort wird schon gekämpft.";
 if(!flotSchiffe(t).length)return S.ships.some(s=>s.at===t)?"Kein Schiff im Hafen ist bewaffnet und klar zum Auslaufen.":"Von dir liegt kein Schiff im Hafen.";return""}
const flotKraft=(t,L)=>{const d=defense(t);return Math.max((L.length?sum(L.map(strength))*capFight(L[0]):0)+d,d*FLOTLAND)},flotAussicht=(p,L=flotSchiffe(p.flot.t))=>winChance(flotKraft(p.flot.t,L),pstr(p));
// Schnell ausgekämpft: Schiffe, Türme und Stadtwache zusammen
function flotAuto(t){const w=flotWhy(t);if(w)return w;const p=flotAn(),L=flotSchiffe(t),s=L[0],mein=flotKraft(t,L),b=pstr(p),win=R()<winChance(mein,b),q=b/(mein+b),W=S.tow[t];S.fights++;
 for(const m of L){m.hp=Math.round(m.hp-((win?6:22)+R()*(win?45:55)*q)/tough(m));m.crew=Math.max(1,m.crew-Math.ceil(m.crew*(win?.18:.35)*R()));m.knives=Math.min(m.knives||0,m.crew);loseArm(m)}
 // Schlecht gelaufen kann es auch bei einem Sieg ein Schiff kosten, das Flaggschiff kommt durch
 s.hp=Math.max(s.hp,win?5:2);const weg=L.filter(m=>m.hp<=0);const V=verlNeu();for(const m of weg){bergen(m,L.filter(x=>!weg.includes(x)),V);lose(m)}const tot=weg.length?` Verloren: ${weg.map(m=>"die "+m.name).join(", ")}.${verlTx(V)}`:"";let r;
 if(win){const aus=wehrSchaden(t,W.at.map((x,k)=>x?[k,Math.round(100-R()*70*q)]:null).filter(Boolean),R()<q*.6&&guardN(t)?1:0);r=flotSieg(p,s)+turmTx(aus)}else{flotRest(p,Math.floor(p.n*R()*.6*(1-q)));r=`Deine Schiffe können ${p.name} nicht aufhalten. `+flotRaub(p,t)}
 say(r+tot);return r+tot}
/* Ergebnis des selbst gesteuerten Gefechts: weg Piratenschiffe sind gesunken oder geentert, hp ist der Zustand der übrigen.
   Türme und Wachschiffe hat gefechtEnde schon verrechnet. Wer verliert oder abdreht, überlässt den Rest den Türmen, die Piraten stürmen sofort */
function flotKampf(s,p,res,weg,hp){S.fights++;if(["won","taken","escaped"].includes(res)||weg>=(p.n||1))return flotSieg(p,s,res==="escaped");flotRest(p,weg||0,hp);
 return`${res==="lost"?"Deine Schiffe sind geschlagen":"Deine Schiffe drehen ab"}${weg?`, aber ${weg===1?"ein Pirat fehlt":weg+" Piraten fehlen"} jetzt`:""}. ${flotSturm(p)}`}
// Schiffe zu Hilfe rufen: alle bewaffneten, die nicht gebunden sind, mit Reisezeit. da: liegt schon im Hafen
const flotRufbar=s=>!s.lead&&!s.away&&!s.work&&!s.route&&!s.prise?.f&&!s.fight&&!stuck(s)&&members(s).some(m=>m.guns||m.knives);
function flotHilfe(p){const t=p.flot.t;return S.ships.filter(flotRufbar).map(s=>{const da=s.at===t,hin=s.to===t&&moving(s),w=da?null:hin?wayOf(s):plan(s,{t}),n=da?0:zuTief(s,t)?99:etaW(w,eff(s),hin?s.dist:0);return{id:s.id,da,hin,n,st:fleetStr(s)}}).filter(x=>x.n<99).sort((a,b)=>a.n-b.n||b.st-a.st)}
