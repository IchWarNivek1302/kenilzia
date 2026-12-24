/* Aufgaben für zwei (nur im Mehrspieler): gemeinsam eine hungernde Stadt versorgen ("hilf"), Wettlauf um eine Lieferung ("wett"), Wettstreit am Markt ("markt", nur mit zwei Familien).
   Ohne DOM, der Test lädt die Datei. Fenster dazu: zweiui.js.
   S.zwei gehört der Welt (FAMW): {nx,n,w,g,l,o}: nx frühestens wieder, n wie viele es gab, w[i] gewonnene Wettkämpfe, g gemeinsam geschafft, l letzte Art,
   o die laufende Aufgabe {id,art,t,need:[[Ware,Fass]],b,end,wer,von,bon}: wer sind die Beteiligten, von[i][Ware] geliefert (am Markt: Gewinn), bon Zusatzlohn.
   Beteiligte: bei zwei Familien die Nummer der Familie, im Koop die Nummer des Spielers. Ist einer nicht da (NET.da), ruht alles, Frist und Pause rücken mit */
const ZWAB=45,ZWPAUSE=[60,110],ZWZEIT={hilf:75,wett:60,markt:45},ZWTEIL=.7,ZWWARE=[0,4,3,1,2,18,6,16,10,15];
const zwNeuS=()=>({nx:0,n:0,w:{},g:0,l:"",o:null});
// Wer gerade mitspielt. Ohne Verbindung niemand
const zwDa=()=>{const d=NET?.da?.();return d?(S.fams?S.fams.map((_,i)=>i):Object.keys(S.players||{}).map(Number)).filter(i=>d.has(i)):[]};
const zwWer=pl=>S.fams?S.fi||0:pl||0,zwName=i=>(S.fams?famNameOf(i):S.players?.[i]?.name)||"Mitspieler";
const zwHeim=i=>(S.fams?i===(S.fi||0)?S.home:S.fams[i]?.home:S.players?.[i]?.home)??HOME;
// Gerechnet wird mit dem Ärmsten, damit beide es schaffen können
function zwWert(w){let m=1e12;if(S.fams)for(const i of w)famDo(i,()=>{m=Math.min(m,worth())});else m=worth()/Math.max(1,w.length);return Math.max(0,m)}
// Stadt, zu der es alle etwa gleich weit haben
function zwOrt(w){const h=w.map(zwHeim),z=f=>t=>{const d=h.map(x=>f(x,t));return(Math.max(...d)-Math.min(...d))/(sum(d)||1)},nah=z(townGap),weg=z((a,b)=>way(a,b).len);
 const c=T.map((_,t)=>t).filter(t=>!isOwn(t)&&!ICY.includes(t)&&!FLUSS[t]&&!h.includes(t)&&!S.pir.some(p=>p.block===t)).sort((a,b)=>nah(a)-nah(b)).slice(0,9).sort((a,b)=>weg(a)-weg(b));return c.length?pick(c.slice(0,4)):-1}
const zwMenge=(W,g)=>Math.round(clamp((60+Math.sqrt(W)*.42)*Math.min(1,34/G[g][1]),60,600)/10)*10;
// Meldung an einen Beteiligten: ins eigene Nachrichtenbuch und als Fenster (net.js verteilt S.fnote). Im Koop teilen sich beide das Buch, dort steht alle
function zwMeld(o,i,text,alle){if(S.fams)famDo(i,()=>say(text));else if(i===o.wer[0])say(alle||text);(S.fnote??=[]).push({f:i,text,fertig:1})}
const zwAndere=(o,i)=>o.wer.filter(j=>j!==i),zwNote=(o,i,text)=>{for(const j of zwAndere(o,i))(S.fnote??=[]).push({f:j,text})};
const zwAlles=o=>sum(o.need.map(x=>x[1])),zwIch=(o,i)=>sum(Object.values(o.von[i]||{})),zwSumme=(o,g)=>sum(o.wer.map(i=>o.von[i]?.[g]||0));
// Was i von der Ware noch bringen darf. Gemeinsam schafft es keiner allein: Höchstens ZWTEIL der ganzen Menge kommt von einem
const zwRest=(o,i,g)=>{const n=o.need.find(x=>x[0]===g)?.[1]||0;return o.art==="wett"?Math.max(0,n-(o.von[i]?.[g]||0)):o.art==="hilf"?Math.max(0,Math.min(n-zwSumme(o,g),Math.floor(zwAlles(o)*ZWTEIL)-zwIch(o,i))):0};
const zwText=o=>o.art==="hilf"?`In ${T[o.t][0]} sind die Speicher leer`:o.art==="wett"?`Wettlauf nach ${T[o.t][0]}`:`Wettstreit: ${G[o.need[0][0]][0]}`;
function zwNeu(w,art){const P=S.zwei,W=zwWert(w),krieg=S.fams&&w.some(i=>w.some(j=>j>i&&S.pact?.[pk(i,j)]?.st==="krieg")),A=["hilf","wett","markt"].filter(a=>a!==P.l&&!(a==="markt"&&!S.fams)&&!(a==="hilf"&&krieg));
 art??=pick(A);const t=art==="markt"?null:zwOrt(w);if(t===-1)return null;const ware=ZWWARE.filter(g=>t==null||natural(t,g)<=baseT(t,g)),g=pick(ware.length?ware:ZWWARE),g2=pick([2,18,4]);
 const need=art==="hilf"?[[0,zwMenge(W,0)],[g2,Math.round(zwMenge(W,g2)*.06)*10]]:[[g,art==="wett"?zwMenge(W,g):0]],d=Math.floor(S.t);
 P.n++;P.l=art;const o=P.o={id:S.nid++,art,t,need,b:d,end:d+frist(ZWZEIT[art]),wer:[...w],von:Object.fromEntries(w.map(i=>[i,{}])),bon:Math.round(clamp(W*.02,1500,60000)/100)*100};
 const tx=art==="hilf"?`${T[t][0]} hungert. Der Rat bittet euch beide um ${zwNeed(o)}, allein schafft das keiner.`:art==="wett"?`Wettlauf: Der Rat von ${T[t][0]} braucht ${zwNeed(o)}. Wer sie zuerst bringt, bekommt den Zuschlag.`:`Wettstreit am Markt: Wer macht bis ${dstr(o.end)} mehr Gewinn mit ${G[g][0]}?`;
 if(S.fams)for(const i of w)famDo(i,()=>say(tx));else say(tx);return o}
const zwNeed=o=>o.need.map(([g,n])=>`${f0(n)} Fass ${G[g][0]}`).join(" und ");
// Im Koop liefert jeder nur mit seinen eigenen Schiffen, das Kontor gehört beiden
const zwQuelle=(t,i)=>[...S.ships.filter(s=>s.at===t&&!s.away&&(S.fams||(s.pl||0)===i)),...(S.kon[t]?[S.kon[t]]:[])],zwHat=(t,g,i)=>sum(zwQuelle(t,i).map(x=>Math.floor(x.hold[g])));
function zwWhy(g,i){const o=S.zwei?.o;if(!o||o.t==null||!o.wer.includes(i))return"Hier wird gerade nichts gesammelt.";if(!atTown(o.t))return`Dafür musst du in ${T[o.t][0]} sein: mit einem Schiff im Hafen oder einem Kontor.`;
 if(zwRest(o,i,g)<1)return o.art==="hilf"&&zwSumme(o,g)<o.need.find(x=>x[0]===g)?.[1]?`Mehr als ${Math.round(ZWTEIL*100)} % darf einer nicht liefern. Den Rest bringt ${zwAndere(o,i).map(zwName).join(" oder ")}.`:"Davon ist genug da.";return zwHat(o.t,g,i)<1?"Davon hast du hier nichts.":""}
// Abgeben im Rathaus: Der Rat zahlt sofort den Grundpreis, der große Lohn kommt am Ende
function zwGeben(g,n,pl=0){const i=zwWer(pl),w=zwWhy(g,i);if(w)return w;const o=S.zwei.o,t=o.t,z=Math.min(Math.floor(n)||0,zwRest(o,i,g));let k=0;
 for(const x of zwQuelle(t,i)){const m=Math.min(z-k,Math.floor(x.hold[g]));if(m<1)continue;x.paid[g]-=x.paid[g]/x.hold[g]*m;x.hold[g]-=m;k+=m}if(!k)return"Nichts abgegeben.";
 (o.von[i]??={})[g]=(o.von[i][g]||0)+k;const lohn=Math.round(k*G[g][1]);postGold("Aufträge",lohn,zwText(o));ev("abgabe",t,g,k);
 if(o.art==="hilf"){if(o.need.every(([g,n])=>zwSumme(o,g)>=n)){zwGeschafft(o);return`${k} ${G[g][0]} abgegeben. Die Speicher sind voll!`}zwNote(o,i,`${zwName(i)} hat ${k} ${G[g][0]} nach ${T[t][0]} gebracht.`)}
 else if(o.von[i][g]>=o.need[0][1]){zwSieg(o,i);return`${k} ${G[g][0]} abgegeben. Du warst schneller!`}else zwNote(o,i,`${zwName(i)} hat in ${T[t][0]} schon ${f0(o.von[i][g])} von ${f0(o.need[0][1])} ${G[g][0]} abgegeben.`);
 return`${k} ${G[g][0]} abgegeben, ${f0(lohn)} Taler.`}
function zwEnde(){const P=S.zwei;P.o=null;P.nx=Math.floor(S.t)+frist(Math.round(ZWPAUSE[0]+R()*(ZWPAUSE[1]-ZWPAUSE[0])))}
// Für einen Beteiligten rechnen, und für alle: Im Koop ist es dieselbe Kasse, dort nur einmal
const zwFuer=(i,fn)=>S.fams?famDo(i,fn):fn(),zwJe=(o,fn)=>S.fams?o.wer.forEach(i=>famDo(i,fn)):fn(),zwPunkte=w=>`Es steht ${w.map(i=>`${zwName(i)} ${S.zwei.w[i]||0}`).join(" : ")}.`;
function zwGeschafft(o){const P=S.zwei;P.g++;const t=o.t,geld=Math.round(sum(o.need.map(([g,n])=>n*G[g][1]))*.5/o.wer.length)+o.bon;S.pop[t]=Math.round(S.pop[t]*1.03);
 zwJe(o,()=>{postGold("Aufträge",S.fams?geld:geld*o.wer.length,zwText(o));fame(t,10);merit(t,15);S.cust[t]=1;ev("zweihilf",t)});
 for(const i of o.wer)zwMeld(o,i,`${T[t][0]} ist gerettet! ${zwAndere(o,i).map(zwName).join(" und ")} und du, ihr habt die Speicher zusammen gefüllt. ${f0(geld)} Taler für jeden, und die Stadt ist ab heute euer Stammkunde.`,`${T[t][0]} ist gerettet, ihr habt die Speicher zusammen gefüllt. Die Stadt ist ab heute Stammkunde.`);zwEnde()}
function zwSieg(o,i){const P=S.zwei;P.w[i]=(P.w[i]||0)+1;const t=o.t,g=o.need[0][0],geld=o.art==="wett"?Math.round(o.need[0][1]*G[g][1]*.8)+o.bon:o.bon*2;
 zwFuer(i,()=>{postGold("Aufträge",geld,zwText(o));S.jokers=(S.jokers||0)+1;if(t!=null){fame(t,8);S.cust[t]=1}else fame(HOME,6);ev("zweisieg",t)});
 const st=zwPunkte(o.wer),alle=(o.art==="wett"?`${zwName(i)} war schneller, ${T[t][0]} hat seine ${zwNeed(o)}. `:`${zwName(i)} hat den Wettstreit gewonnen: ${f0(o.von[i][g]||0)} Taler Gewinn mit ${G[g][0]}. `)+st;zwMeld(o,i,o.art==="wett"?`Du warst schneller: ${T[t][0]} hat seine ${zwNeed(o)} von dir. ${f0(geld)} Taler, ein Meisterbrief, und die Stadt ist dein Stammkunde. ${st}`:`Du hast den Wettstreit gewonnen: ${f0(o.von[i][g]||0)} Taler Gewinn mit ${G[g][0]}. ${f0(geld)} Taler Preisgeld und ein Meisterbrief. ${st}`,alle);
 for(const j of zwAndere(o,i))zwMeld(o,j,o.art==="wett"?`${zwName(i)} war schneller, ${T[t][0]} hat seine ${zwNeed(o)}. Deine Fässer sind bezahlt. ${st}`:`${zwName(i)} hat den Wettstreit gewonnen: ${f0(o.von[i][g]||0)} Taler Gewinn mit ${G[g][0]}, du hattest ${f0(o.von[j][g]||0)}. ${st}`,alle);zwEnde()}
// Gewinn am Markt zählt mit (aus ev), jede Familie rechnet unter ihrem eigenen Namen
function zwEv(k,t,g,n){const o=S.zwei?.o;if(o?.art!=="markt"||k!=="gewinn"||g!==o.need[0][0]||!S.fams)return;const v=o.von[S.fi||0];if(v)v[g]=(v[g]||0)+n}
function zwDay(){const P=S.zwei??=zwNeuS(),o=P.o,da=zwDa(),d=Math.floor(S.t);
 if(!o){if(da.length<2){if(P.nx>d)P.nx++;return}if(d>=Math.max(ZWAB,P.nx)&&R()<1/8)zwNeu(da);return}
 if(!o.wer.every(i=>da.includes(i))){o.end++;return}
 if(o.art==="hilf")for(const[g]of o.need)S.stock[o.t][g]*=.9;if(d<o.end)return;
 if(o.art==="markt"){const g=o.need[0][0],L=o.wer.map(i=>[o.von[i][g]||0,i]).sort((a,b)=>b[0]-a[0]);if(L[0][0]>0&&L[0][0]>L[1][0])return zwSieg(o,L[0][1])}
 if(o.art==="hilf"){S.pop[o.t]=Math.max(1500,Math.round(S.pop[o.t]*.96));zwJe(o,()=>fame(o.t,-3))}
 const tx=o.art==="hilf"?`Zu spät für ${T[o.t][0]}: Es fehlten noch ${o.need.filter(([g,n])=>zwSumme(o,g)<n).map(([g,n])=>`${f0(n-zwSumme(o,g))} Fass ${G[g][0]}`).join(" und ")}. Viele Leute ziehen weg.`:o.art==="wett"?`Der Wettlauf nach ${T[o.t][0]} endet ohne Sieger, keiner hatte ${zwNeed(o)} zusammen. Was ihr gebracht habt, ist bezahlt.`:"Der Wettstreit am Markt endet unentschieden.";
 for(const i of o.wer)zwMeld(o,i,tx);zwEnde()}
