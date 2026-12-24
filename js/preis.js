/* Preiskampf: Ist ein Handelshaus PREISMAL so reich wie du und mindestens PREISAB schwer, reden seine Schreiber in der Schenke seiner Heimatstadt: in welcher Stadt es mit welcher Ware
   am meisten verdient, je Ware und gesamt. Dort kannst du es unterbieten, bis es den Handel aufgibt. Ohne DOM, der Test lädt die Datei. Fenster dazu: preisui.js.
   Die Zahlen sind echt: Reiche Häuser führen Buch (h.buch: Stadt*100+Ware → [Gewinn, Fass, Einkauf]), rival() schreibt jeden Verkauf hinein, jeden Monat verblasst ein Teil.
   S.preis={nx,n,aus,o}: nx frühestens wieder, n besiegte Häuser, aus[h] so lange Ruhe vor diesem Haus, o der laufende Kampf {id,h,ja,end,mal,w0,x,je,ges,L}:
   ja=1 ausgespäht, end Frist, mal so viel reicher war es, w0 sein Vermögen am Anfang, x was es schon verloren hat, je beste Stadt je Ware [g,t,Gewinn im Jahr], ges beste Städte [t,Gewinn im Jahr],
   L Posten {t,g,p,z,v}: p Preisgrenze, z Tage darunter, v Tag des letzten eigenen Verkaufs. h.raus[Stadt*100+Ware]: bis dahin handelt das Haus dort nicht mehr damit */
const PREISMAL=5,PREISAB=1e6,PREISN=5,PREISTAGE=30,PREISZEIT=540,PREISBUCH=4e5,PREISVK=30,PREISFASS=400;
// „Haus Vandersee“ verdient sein Geld, die Familien und Witwe Ahlers ihr Geld
const hsein=i=>/^Haus/.test(S.houses[i].n)?"sein":"ihr";
const preisNeuS=()=>({nx:0,n:0,aus:{},o:null}),preisAn=()=>S.preis?.o?.ja?S.preis.o:null;
function hausBuch(r,t,c){const h=S.houses[r.house||0];if(!h||h.w<PREISBUCH||!r.n)return;const B=h.buch??={},e=B[t*100+r.g]??=[0,0,0];e[0]+=Math.round(r.n*(price(t,r.g)-c));e[1]+=r.n;e[2]+=Math.round(c*r.n)}
function hausBuchDay(){const d=Math.floor(S.t);if(d%30)return;for(const h of S.houses){for(const k in h.raus||{})if(h.raus[k]<=d)delete h.raus[k];if(!h.buch)continue;if(h.w<PREISBUCH*.6){delete h.buch;continue}
 for(const k in h.buch){const e=h.buch[k];e.forEach((x,i)=>e[i]=Math.round(x*.85));if(e[1]<3||!T[Math.floor(k/100)])delete h.buch[k]}}}
// Was ein Haus wo verdient, das Beste zuerst: {t,g,x Gewinn,n Fass,c Einkauf je Fass}
const hausEin=i=>Object.entries(S.houses[i]?.buch||{}).map(([k,[x,n,c]])=>({t:Math.floor(k/100),g:k%100,x,n,c:c/n})).filter(e=>e.x>0&&T[e.t]&&!isOwn(e.t)).sort((a,b)=>b.x-a.x);
const hausJe=(L,s=new Set())=>L.filter(e=>!s.has(e.g)&&s.add(e.g));
function hausGes(L){const m={};for(const e of L)m[e.t]=(m[e.t]||0)+e.x;return Object.entries(m).map(([t,x])=>[+t,x]).sort((a,b)=>b[1]-a[1])}
// Taugt das Haus gerade für einen Preiskampf? Das Buch muss schon genug erzählen (PREISFASS)
const preisBuch=i=>{const L=hausEin(i);return hausJe(L).length>=PREISN&&sum(L.map(e=>e.n))>=PREISFASS};
// Verlangt die Karriere, die Tamms zu überholen (F21, F29), reden ihre Schreiber schon, sobald sie reicher sind als du
const preisMal=i=>i===3&&(S.car?.act?.F21||S.car?.act?.F29)?1:PREISMAL,malSo=o=>o.mal>1?`${o.mal}-mal so viel wie du`:"mehr als du";
const preisGeht=i=>{const h=S.houses[i];return!!h&&h.w>=PREISAB&&h.w>worth()*preisMal(i)&&S.rank>=2&&!h.ally&&S.fam?.spouse?.h!==i&&!((S.preis?.aus?.[i]||0)>S.t)&&preisBuch(i)};
const preisOpfer=()=>S.houses.map((h,i)=>[h.w,i]).sort((a,b)=>b[0]-a[0]).find(([,i])=>preisGeht(i))?.[1]??-1;
// In welcher Schenke die Schreiber sitzen: Nummer des Hauses oder -1
const preisHier=t=>{const o=S.preis?.o;return o?!o.ja&&S.houses[o.h].t===t?o.h:-1:S.houses.findIndex((h,i)=>h.t===t&&preisGeht(i))};
const preisRunde=()=>Math.round(clamp(worth()*.004,300,3000)/50)*50;
function preisWhy(t){if(preisHier(t)<0)return"Hier sitzen gerade keine Schreiber.";if(!atTown(t))return"Dafür musst du vor Ort sein: mit einem Schiff im Hafen oder einem Kontor in der Stadt.";const c=preisRunde();return S.gold<c?`Dir fehlen ${f0(c-S.gold)} Taler.`:""}
// Unter dieser Grenze bleibt dem Haus nach Einkauf und Fahrt nichts mehr übrig
const preisGrenze=(g,c)=>Math.round(clamp(c*1.1,G[g][1]*.82,G[g][1]*.98));
// Die Anteile kommen aus dem Buch, die Summe aus dem, was das Haus im Jahr insgesamt dazugewinnt (etwa 30 % seines Vermögens)
function preisSpion(t){const w=preisWhy(t);if(w)return w;const h=preisHier(t),H=S.houses[h],P=S.preis??=preisNeuS(),L=hausEin(h),je=hausJe(L),jahr=x=>Math.round(x/sum(L.map(e=>e.x))*H.w*.003)*100;if(je.length<PREISN)return"Die Schreiber wissen heute nichts Genaues.";postGold("Schenke",-preisRunde());
 P.o={id:P.o?.id??S.nid++,h,ja:1,end:Math.floor(S.t)+frist(PREISZEIT),mal:Math.floor(H.w/Math.max(1,worth())),w0:H.w,x:0,je:je.slice(0,8).map(e=>[e.g,e.t,jahr(e.x)]),ges:hausGes(L).slice(0,5).map(([t,x])=>[t,jahr(x)]),L:je.slice(0,PREISN).map(e=>({t:e.t,g:e.g,p:preisGrenze(e.g,e.c),z:0,v:-99}))};
 ev("ausgespaeht",t);return`Nach dem dritten Krug reden sie alle durcheinander. Jetzt weißt du, wo ${H.n} ${hsein(h)} Geld ${hvz(h,"verdient","verdienen")}. Die ${P.o.L.length} besten Märkte leuchten auf der Karte.`}
function preisNein(){const P=S.preis;if(!P?.o||P.o.ja)return false;P.aus[P.o.h]=Math.floor(S.t)+540;P.o=null;P.nx=Math.floor(S.t)+240;return true}
// Eigener Verkauf (aus trade): Nur wer dort selbst verkauft, unterbietet
function preisVerkauf(t,g){const l=preisAn()?.L.find(l=>l.t===t&&l.g===g);if(l)l.v=Math.floor(S.t)}
const preisUnten=l=>sellP(l.t,l.g)<=l.p,preisDabei=l=>S.t-l.v<PREISVK,preisFertig=l=>l.z>=PREISTAGE;
// Wie viele Fässer noch fehlen, bis der Verkaufspreis an der Grenze ist
function preisFehlt(l){const M=S.stock[l.t],s=M[l.g];let n=0;try{while(n<3000&&sellP(l.t,l.g)>l.p){n+=n<60?1:5;M[l.g]=s+n}}finally{M[l.g]=s}return n}
// Und wie viele am Tag nötig sind, damit er unten bleibt: Der Markt baut täglich 8 % des Überhangs ab
const preisAmTag=l=>Math.max(1,Math.ceil((S.stock[l.t][l.g]+preisFehlt(l)-natural(l.t,l.g))*.08));
// Ein Posten ist gewonnen: Das Haus zieht sich dort zwei Jahre zurück
function preisWeg(o,l){const H=S.houses[o.h],weg=Math.round(H.w*.08),k=l.t*100+l.g,n=o.L.filter(x=>!preisFertig(x)).length;H.w-=weg;o.x+=weg;hausWeh(H,.9);(H.raus??={})[k]=Math.floor(S.t)+720;if(H.buch)delete H.buch[k];fame(l.t,5);merit(l.t,10);mood(o.h,-8);ev("unterboten",l.t,l.g);
 // Nach dem zweiten verlorenen Markt schickt das Haus einen Kaperer
 let kap=0;if(n===o.L.length-2){const z=S.pir.length;feudPirate(o.h);kap=S.pir.length>z}
 if(n)finMsg(`${H.n} ${hvz(o.h,"gibt","geben")} auf: ${G[l.g][0]} nach ${T[l.t][0]} lohnt sich nicht mehr. Das kostet ${hvz(o.h,"das Haus","sie")} ${f0(weg)} Taler, und der Markt gehört zwei Jahre lang dir. Noch ${n} von ${o.L.length} Märkten.${kap?` Aber ${hvz(o.h,"das Haus wehrt","sie wehren")} sich: Ein Kaperfahrer jagt jetzt deine Schiffe.`:""}`)}
// Zwei Schiffe eines ruinierten Hauses gehen billig in die Werft seiner Heimatstadt
function hausAusverkauf(i,m=2){const h=S.houses[i],L=S.riv.filter(r=>(r.house||0)===i&&!r.legend&&!r.fight).slice(0,m);for(const r of L){sinkRival(r);(S.yard[h.t]??=[]).push({id:S.nid++,k:r.k??1,q:Math.min(QMAX,Math.max(0,r.q||0)),tr:r.tr||"cap",f:.7})}return L.length}
// Alle Märkte verloren: Danach hat das Haus nicht mal mehr halb so viel wie du und kommt nie wieder so weit nach oben
function preisSieg(o){const P=S.preis,H=S.houses[o.h],weg=Math.round(H.w-Math.min(H.w*.4,worth()*.45)),d=Math.floor(S.t);H.w-=weg;o.x+=weg;hausWeh(H,.35);P.o=null;P.n++;P.aus[o.h]=d+1080;P.nx=d+120;const lohn=Math.round(clamp(o.w0*.04,30000,400000)/1000)*1000,t=o.ges.map(x=>x[0]).find(t=>!S.cust[t]&&!isOwn(t)&&t!==HOME),n=hausAusverkauf(o.h);
 postGold("Aufträge",lohn,`Preiskampf gegen ${H.n}`);S.jokers=(S.jokers||0)+2;if(t!=null)S.cust[t]=1;fame(HOME,5);T.forEach((_,i)=>fame(i,1));ev("preissieg",H.t);
 finMsg(`${H.n} ${hvz(o.h,"ist","sind")} am Ende! Die Gläubiger stehen vor der Tür, in deinem Preiskampf ${hvz(o.h,"hat das Haus","haben sie")} ${f0(o.x)} Taler verloren. Die alten Kunden kaufen jetzt bei dir: ${f0(lohn)} Taler Handgeld und 2 Meisterbriefe.${t!=null?` ${T[t][0]} ist ab heute dein Stammkunde und zahlt für immer ${CUSTP*100} % mehr.`:""}${n?` ${n===1?"Eins der Schiffe steht":n+" der Schiffe stehen"} günstig in der Werft von ${T[H.t][0]}.`:""}`)}
function preisDay(){const P=S.preis??=preisNeuS(),o=P.o,d=Math.floor(S.t);
 if(!o){if(S.t<P.nx||R()>1/12)return;const h=preisOpfer();if(h<0)return;const H=S.houses[h],mal=Math.floor(H.w/Math.max(1,worth()));P.o={id:S.nid++,h,ja:0,end:d+frist(180),mal};
  say(`${H.n} ${hvz(h,"hat","haben")} inzwischen ${malSo(P.o)}. In der Schenke von ${T[H.t][0]} sitzen die Schreiber des Hauses, und die wissen, womit ${/^Haus/.test(H.n)?"es sein":hvz(h,"sie ihr","sie ihr")} Geld ${hvz(h,"verdient","verdienen")}.`);return}
 const H=S.houses[o.h];if(!o.ja){if(S.t>o.end||H.ally||H.w<worth()*Math.min(2,preisMal(o.h))){P.o=null;P.nx=d+240}return}
 for(const l of o.L)if(!preisFertig(l)&&preisDabei(l)&&preisUnten(l)){const weg=Math.round(H.w*.0008);H.w-=weg;o.x+=weg;if(++l.z>=PREISTAGE)preisWeg(o,l)}
 const n=o.L.filter(preisFertig).length;if(n===o.L.length)return preisSieg(o);
 if(S.t>o.end||H.ally){P.o=null;P.nx=d+240;P.aus[o.h]=d+360;finMsg(`Der Preiskampf gegen ${H.n} ist vorbei. ${n?`${n} von ${o.L.length} Märkten hast du ${hvz(o.h,"dem Haus","ihnen")} abgenommen, das hat ${f0(o.x)} Taler gekostet.`:"Die Liste der Schreiber stimmt nicht mehr."}`)}}
