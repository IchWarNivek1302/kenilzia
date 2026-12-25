/* Schauplätze im Seegefecht, die Regeln dazu: was auf offener See wartet, was in einem Wrack steckt und was das Geisterschiff einbringt.
   Ohne Bild und ohne Fenster, damit der Test sie laden kann. Ablauf und Zeichnen: schauplatzui.js */
// Bilder in img/gefecht: w, h Größe in Einheiten, fx, fy Fußpunkt, sh Uferlinie in 24 Richtungen, ab Osten im Uhrzeigersinn. Diese eine Zeile schreibt werkzeug/gefecht/umriss.py
const SPBILD={berg1:{w:590,h:687.7,fx:.5,fy:.687,sh:[195,199,190,172,157,117,110,135,159,176,177,181,184,189,165,160,149,129,117,126,140,174,221,214]},berg2:{w:480,h:542,fx:.5,fy:.649,sh:[160,144,142,128,118,98,95,108,134,158,164,166,156,146,122,110,113,122,126,124,112,111,132,152]},berg3:{w:540,h:563.3,fx:.5,fy:.645,sh:[189,183,180,148,136,135,134,138,142,141,161,185,211,202,171,141,137,139,132,130,140,154,153,171]},eis1:{w:422,h:419.7,fx:.5,fy:.64,sh:[101,96,76,78,87,78,66,63,65,106,119,116,107,101,99,116,96,82,77,77,80,85,90,94]},eis2:{w:342,h:347,fx:.5,fy:.623,sh:[74,82,80,67,74,73,58,50,61,80,80,88,103,101,68,63,68,74,69,65,65,68,67,68]},eis3:{w:268,h:259,fx:.5,fy:.583,sh:[51,53,56,49,38,35,36,38,45,50,47,44,43,40,38,39,44,41,36,33,32,33,35,44]},eis4:{w:196,h:193.3,fx:.5,fy:.555,sh:[27,24,21,20,21,22,23,23,23,25,27,26,22,20,21,23,26,25,23,24,26,24,23,25]},warte:{w:343.8,h:305.3,fx:.5,fy:.548,sh:[114,107,92,84,75,70,68,74,80,91,100,104,108,111,100,86,78,74,70,74,75,80,88,101]}};
// Berginsel und Wracks gibt es auf offener See immer. Alles hier nur ab und zu, höchstens zwei Dinge auf einmal: Kennung → Grundchance
const SPART={enge:.09,eis:.36,strom:.09,boeen:.13,gewitter:.06,nacht:.11,wal:.09,geist:.02};
// Je Gegend öfter oder seltener. „fern“ sind Expeditionen
const SPGEG={norwegen:{enge:2.4,wal:2.2},nordsee:{enge:.6,boeen:2,gewitter:1.2,wal:2},kanal:{enge:.7,strom:3,boeen:1.6},belt:{strom:4,wal:.4},ostsee:{strom:.5,wal:.3,geist:1.3},fern:{}};
const spGegend=(x,y)=>x<620&&y>1650?"kanal":x<1000&&y<980?"norwegen":x>=950&&x<1290&&y>=1000&&y<1480?"belt":x<950?"nordsee":"ostsee";
// Eisberge treiben im Gefecht im Winter, im Norden (1) öfter als in der südlichen Ostsee, ganz oben auch kurz davor und danach. 0 heißt nie
const spKalt=(x,y)=>iceOn()?y<950?1:x>950?.45:0:[10,2,3].includes(month())&&y<700?1:0;
// Passt nicht zusammen. Das Geisterschiff bringt Nacht und Nebel selbst mit und bleibt allein
const SPNIE=[["nacht","gewitter"],["enge","eis"],["enge","strom"],["enge","wal"]];
// Je Jahreszeit (Frühling, Sommer, Herbst, Winter)
const SPZEIT={gewitter:[1,1.7,1,.5],nacht:[1,.7,1.2,1.5],boeen:[1,.8,1.4,1.1]};
// Was zuletzt dran war, kommt nicht gleich wieder
let spLetzt=[];
/* Chance einer Besonderheit am Ort x, y der Seekarte. o: kind Art des Gefechts, fern Expedition, sn dort liegt Schnee, zug eigene Händler fliehen mit (dann keine Enge) */
function spChance(k,x,y,o={}){
 if(k==="eis"&&!(o.fern?o.sn:spKalt(x,y))||k==="geist"&&(o.fern||!["pirat","handel"].includes(o.kind))||k==="enge"&&o.zug)return 0;
 // Wer sich auf der Seekarte in einem Gewitter trifft, kämpft auch darin
 if(k==="gewitter"&&!o.fern&&inStorm(x,y))return 1;
 // Wer schon oft gekämpft und noch nie eines gesehen hat, trifft eher auf ein Geisterschiff
 return Math.min(1,SPART[k]*(k==="eis"&&!o.fern?spKalt(x,y):1)*(k==="geist"&&!S.geist&&S.fights>9?2:1)*(SPGEG[o.fern?"fern":spGegend(x,y)][k]??1)*(SPZEIT[k]?.[season()]??1)*(spLetzt.includes(k)?.3:1))}
function spWahl(x,y,o={}){const L=[],A=Object.keys(SPART).map(k=>[k,spChance(k,x,y,o),R()]).sort((a,b)=>(b[1]===1)-(a[1]===1)||a[2]-b[2]);
 for(const[k,p]of A)if(L.length<2&&R()<p&&!L.some(l=>SPNIE.some(n=>n.includes(l)&&n.includes(k))))L.push(k);
 return spLetzt=L.includes("geist")?["geist"]:L}
/* Wrack: ein paar Taler und Fässer, je größer das Schiff, desto mehr. g: was es geladen hatte, sonst Seemannskram. [Taler, Ware, Fässer] */
const WRACKG=[2,4,4,5,6,13,17,23,24],wrackFund=(k,g)=>{const c=KINDS[k]?.[1]||60;return[10*Math.round(2+c*(.06+R()*.08)),g??pick(WRACKG),Math.max(1,Math.round(2+c/45*(.6+R()*.8)))]};
/* Was im Gefecht nebenbei zusammenkam: fund = {n Wracks, g Taler, w [[Ware, Fässer]], geist 1}. Die Zahlen kommen vom Gerät des Kämpfers, darum sind sie hier gedeckelt.
   Zurück kommt der Satz für die Meldung, beuteHtml macht daraus den Kasten */
function fundWerte(fund){const n=clamp(Math.floor(+fund?.n||0),0,12);return{n,geld:n?clamp(Math.round(+fund.g||0),0,n*600):0,W:n?(fund.w||[]).slice(0,12).map(([g,m])=>[clamp(Math.floor(+g||0),0,NG-1),clamp(Math.floor(+m||0),0,n*14)]).filter(x=>x[1]>0):[]}}
const fundAus=n=>` Aus ${n===1?"einem Wrack":n+" Wracks"} geborgen.`;
function fundRein(L,fund){L=L.filter(s=>S.ships.includes(s));if(!fund||!L.length)return"";const{n,geld,W}=fundWerte(fund);let r="";
 if(n&&(geld||W.length)){const rest=W.map(x=>[...x]);beuteRein(L,rest);if(geld)postGold("Beute",geld,"Wracks");r=fundAus(n)+beuteTx(W,rest,geld)}
 return r+(fund.geist?geistLohn():"")}
/* Das Geisterschiff ist erlöst. S.geist = {n wie oft, l Laterne an Bord, t Tag}: Mit seiner Laterne sehen eigene Schiffe im Nachtgefecht weiter, ohne selbst aufzufallen */
function geistLohn(){const neu=!S.geist?.l,o=S.geist={n:0,...S.geist},g=100*Math.round(clamp(worth()*.02,800,2e4)/100);o.n++;o.l=1;o.t=Math.floor(S.t);postGold("Beute",g,"Geisterschiff");S.jokers=(S.jokers||0)+1;
 return` Das Geisterschiff ist erlöst! In der Kajüte liegen ein alter Meisterbrief und ein Beutel mit ${f0(g)} Talern.${neu?" Seine Laterne hängt jetzt an eurem Mast: Nachts seht ihr damit weiter, und trotzdem sieht euch keiner.":""}`}
