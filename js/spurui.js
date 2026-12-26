/* Oberfläche zu spur.js: Fenster zum neuen Suchkreis (die Zeit steht), Kreis auf Karte und Übersicht, Karten unter „Lage“, Zeilen in der Aufgabenliste, Meldung, wenn der Dieb in Sicht kommt */
const spurPirat=o=>S.pir.find(p=>p.id===o.p),spurTitel=o=>spurSchiffe(o).length>1?`Hol deine ${spurSchiffe(o).length} Schiffe zurück`:`Hol ${spurTx(o)} zurück`;
const spurStand=o=>{const k=spurKreis(o),p=spurPirat(o);return p&&sighted(p)?"Gerade in Sicht!":k?`Suchkreis auf der Karte, noch ${flotNoch(k.bis)}`:`Keine Spur. Nächster Hinweis in etwa ${flotTage(o.nx)}`};
// Neuer Hinweis: einmal je Kreis geht das Fenster auf. Nach dem Laden kommt es noch einmal, solange der Kreis gilt
let spurFertig=null;const spurGes=new Set(),spurMerk=o=>[bellGame(),o.id,o.n].join("|"),spurNeuDa=()=>(S.spur||[]).find(o=>spurKreis(o)&&!spurGes.has(spurMerk(o)));
// Bis zu vier bewaffnete Schiffe, die nächsten zuerst. Hell hervorgehoben, wer es schafft, solange der Kreis noch da ist
function spurListe(o,k){const L=spurHilfe(o).slice(0,4),rest=k.bis-S.t;if(!L.length)return`<p class="ph">Gerade ist kein bewaffnetes Schiff von dir frei. Schiffe auf Route oder in der Werft kannst du nicht losschicken.</p>`;
 return`<b class="flh">Wer soll suchen?</b><div class="flr sucht">${L.map(x=>{const s=byId(x.id),m=members(s).length;return`<div><span><b>${s.name}</b><small>${KINDS[s.k][0]}${m>1?` + ${m-1} im Konvoi`:""} · ${s.at>=0?`in ${T[s.at][0]}`:"auf See"}</small>${guns(kLv(x.st),"me")}</span>${x.da&&!x.hin?"<i>ist schon da</i>":x.hin?`<i>${x.n?`kommt in ${flotNoch(S.t+x.n).replace(/Tage$/,"Tagen")}`:"sucht schon"}</i>`:`<button${x.n<=rest?' class="go"':""} data-sp="hin:${s.id}">Hinschicken<small>${tage(x.n)}</small></button>`}</div>`}).join("")}</div>${L.some(x=>x.n<=rest)?"":`<p class="ph">So schnell schafft es keiner. Der Pirat ist aber langsam und oft noch eine Weile in der Gegend.</p>`}`}
function spurFenster(o){const k=spurKreis(o),g=$("ask"),p=spurPirat(o);if(!k||!p||g.open&&!spurFertig)return;if(!g.open){askSeen="s"+o.id+"-"+o.n;sfx("spur",.9);spurFertig=askHold(g)}
 const n=spurSchiffe(o).length;
 g.innerHTML=`<div class="flk" tabindex="-1" autofocus><div class="flz" aria-hidden="true">${spurSchiffe(o).slice(0,5).map(s=>`<span>${shipPic(s.k,grade(s))}</span>`).join("")}</div><h3>Eine Spur!</h3><small>${SPURWER[k.w]?.join(" ")||"Fischer haben"} ${spurTx(o)} bei ${T[k.t][0]} gesehen</small></div>
 <p>Irgendwo im Suchkreis segelt <b>${o.nm}</b> mit ${n>1?"deinen Schiffen":"deinem Schiff"}. Der Kreis bleibt ${flotNoch(k.bis)} auf der Karte, der nächste kommt erst in etwa ${flotTage(o.nx)}.</p>
 <ul class="dur fld"><li><b>Gegner</b><span>${o.nm}</span>${guns(kLv(pstr(p)),"foe")}</li><li><b>Lohn</b><span>${f(o.pay)} Taler und ${n>1?"deine Schiffe":"dein Schiff"}</span></li></ul>
 ${spurListe(o,k)}<div class="lpb zwei"><button class="go" data-sp="karte">Auf der Karte zeigen</button><button data-sp="zu">Weiter</button></div>`;
 const id=o.id,zu=()=>{const f=spurFertig;spurFertig=null;f?.();g.close()};askGilt(g,()=>!!S.spur?.some(x=>x.id===id&&spurKreis(x))||(spurFertig=null,false));
 g.querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>{const[w,v]=b.dataset.sp.split(":");
  if(w==="hin")return cmd("segeln",[+v,{p:[k.x,k.y]}],r=>{if(r==="ok"||r==="route"){sfx("sail",.6);save();draw(true);const x=S.spur?.find(x=>x.id===id);if(spurFertig&&x)spurFenster(x)}else toast(r)});
  // Erst nach dem Schließen: dann stellt askHold das Tempo zurück, und die Karte hält danach an
  if(w==="karte")g.addEventListener("close",()=>spurKarte(id),{once:true});zu();if(w!=="karte")draw(true)});
 if(!g.open)g.showModal()}
// Karte auf den Kreis: Das Spiel bleibt stehen, bis der Spieler etwas befiehlt (CMDWATCH in main.js) oder weiterdrückt
function spurKarte(id){const o=S.spur?.find(o=>o.id===id),k=spurKreis(o);if(!k)return toast("Gerade gibt es keinen Suchkreis.");if(sheet)shut();if(cityOn>=0)leaveTown();V.z=clamp(Math.min(V.w,V.h)/(2.3*k.r),.3,1.3);centre({x:k.x,y:k.y});
 if(!MP.on&&speed){speed=0;toast("Pause. Es geht weiter, sobald du ein Schiff losschickst.")}draw(true);dirty=true}
function spurPop(){const o=spurNeuDa();if(!o)return spurSicht();if(!MP.on&&speed>.1)speed=.1;if(!duFrei())return;spurGes.add(spurMerk(o));logGesehen();spurFenster(o)}
// Der Dieb kommt in Sicht: Zeitraffer aus, Ton, Karte hin und sein Kasten mit „Angreifen“. spurSah merkt je Auftrag [gerade zu sehen, zuletzt gesehen am]
const spurSah=new Map(),spurDa=o=>{const p=spurPirat(o),a=spurSah.get(spurMerk({...o,n:0}));return a&&!a[0]&&S.t-a[1]>1&&p&&sighted(p)?p:null};
function spurSicht(){for(const o of S.spur||[]){const p=spurPirat(o);if(!p)continue;const neu=spurDa(o),v=sighted(p),m=spurMerk({...o,n:0});spurSah.set(m,[v,v?S.t:spurSah.get(m)?.[1]??-9]);if(!neu)continue;
  if(!MP.on&&speed>.1)speed=.1;sfx("pirsicht",.9);toast(`${o.nm} ist in Sicht, mit ${spurTx(o,"deiner")}!`);
  // Am liebsten ein bewaffnetes Schiff, das ihn selbst sieht
  const s=S.ships.filter(s=>s.at<0&&!s.away&&!s.lead).map(s=>{const q=here(s),l=Math.hypot(q[0]-p.x,q[1]-p.y);return[s,l+(l<seeR(s)&&members(s).some(m=>m.guns)?0:1e4)]}).sort((a,b)=>a[1]-b[1])[0]?.[0];
  if(cityOn<0&&!sheet&&duFrei()){if(s&&S.ships.includes(s))cur=S.ships.indexOf(s);draw(true);near({x:p.x,y:p.y});if(cur>=0)foeBox((p.x-V.x)*V.z,(p.y-V.y)*V.z,p,true);seeShow={id:p.id,until:performance.now()+7000}}else draw(true);dirty=true}}
// Zeitsprung (jump in main.js) hält hier an
const spurHalt=()=>!!S.spur?.length&&(!!spurNeuDa()||S.spur.some(spurDa));
// Karte: goldener Kreis, der langsam läuft, dazu ein Ping aus der Mitte
function spurMal(cx,on,now,still){for(const o of S.spur||[]){const k=spurKreis(o);if(!k)continue;const e=1/V.z;cx.save();cx.beginPath();cx.arc(k.x,k.y,k.r,0,7);cx.fillStyle="#ffcf4c26";cx.fill();cx.strokeStyle="#3a1d0a99";cx.lineWidth=5*e;cx.stroke();
  cx.strokeStyle="#ffd45e";cx.lineWidth=2.8*e;cx.setLineDash([14*e,9*e]);cx.lineDashOffset=still?0:-now/45*e;cx.stroke();cx.setLineDash([]);
  if(!still){const q=now/2600%1;cx.globalAlpha=(1-q)*.75;cx.strokeStyle="#ffe79a";cx.lineWidth=2.2*e;cx.beginPath();cx.arc(k.x,k.y,k.r*q,0,7);cx.stroke();cx.globalAlpha=1}cx.restore()}}
/* Schild am Rand des Kreises, in fester Größe wie die Ortsschilder und dort, wo es keine Stadt verdeckt. Passt es nirgends hin (weit hineingezoomt), klebt es oben im Bild.
   Trägt sich in used ein, damit sich danach kein Ortsschild darüberlegt */
function spurSchild(cx,used){for(const o of S.spur||[]){const k=spurKreis(o);if(!k)continue;const L=spurSchiffe(o),tx="Suchkreis: "+(L.length>1?L.length+" Schiffe":L[0]?.name||o.nm),u=`noch ${flotNoch(k.bis)}`,X=(k.x-V.x)*V.z,Y=(k.y-V.y)*V.z,r=k.r*V.z;
  cx.font='700 14px "Alegreya Sans",system-ui,sans-serif';const w=Math.max(cx.measureText(tx).width,cx.measureText(u).width)+20,rand=([a,b])=>a-w/2>34&&a+w/2<V.w-58&&b>92&&b<V.h-120;
  const orte=T.map(([,x,y])=>[(x-V.x)*V.z,(y-V.y)*V.z]),P=[-90,90,-60,-120,60,120,-35,-145,35,145].map(g=>[X+Math.cos(g*Math.PI/180)*r,Y+Math.sin(g*Math.PI/180)*r]),frei=P.filter(rand),[a,b]=frei.find(([a,b])=>!orte.some(([x,y])=>Math.abs(x-a)<w/2+44&&y>b-52&&y<b+30))||frei[0]||(Math.hypot(X-V.w/2,Y-V.h/2)<r?[V.w/2,110]:P[0]);
  if(a+w/2<0||a-w/2>V.w||b<-20||b>V.h+20)continue;used.push([a-w/2,b-19,w],[a-w/2,b,w]);
  cx.fillStyle="#4a2a0eee";cx.strokeStyle="#ffd45e";cx.lineWidth=1.5;cx.beginPath();cx.roundRect(a-w/2,b-19,w,38,7);cx.fill();cx.stroke();cx.textAlign="center";cx.textBaseline="alphabetic";cx.fillStyle="#fff";cx.fillText(tx,a,b-3);cx.font='500 12px "Alegreya Sans",system-ui,sans-serif';cx.fillStyle="#ffe6b0";cx.fillText(u,a,b+12);cx.textBaseline="middle"}}
function spurMini(mcx,P,k,d){for(const o of S.spur||[]){const c=spurKreis(o);if(!c)continue;const[x,y]=P(c.x,c.y);mcx.beginPath();mcx.arc(x,y,c.r*k,0,7);mcx.fillStyle="#ffcf4c40";mcx.fill();mcx.strokeStyle="#ffd45e";mcx.lineWidth=2*d;mcx.stroke()}}
// Übersicht oben links und Karten unter „Lage“. Nach dem Ausblenden kommt die Zeile mit dem nächsten Suchkreis wieder
function spurRows(){return(S.spur||[]).filter(o=>!zielWeg.includes(zielKey(`spur:${o.id}:${o.n}`))).map(o=>`<div class="questRow"><button data-spur="${o.id}"><b>${spurTitel(o)}</b>${spurStand(o)}</button><button data-zielweg="spur:${o.id}:${o.n}" aria-label="Ausblenden">×</button></div>`).join("")}
function spurKarten(){return(S.spur||[]).map(o=>{const k=spurKreis(o);return`<div class="job"><div><b>☠ ${spurTitel(o)}</b><small>Geraubt von ${o.nm} am ${dstr(o.d)} · Lohn ${f(o.pay)} Taler · ohne Frist</small><small>${k||spurStand(o)[0]==="G"?spurStand(o):`Keine Spur. Sobald jemand ${spurTx(o)} sichtet, siehst du ${SPURTAGE} Tage lang einen Suchkreis. Nächster Hinweis in etwa ${flotTage(o.nx)}.${o.n?" Weit kommt der Pirat bis dahin nicht: Ein starkes Schiff in der Gegend ist dann schnell da.":""}`}</small></div>${k?`<button data-spur="${o.id}">Suchkreis</button>`:""}</div>`}).join("")}
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-spur]");if(!b||b.disabled||$("ask").open)return;$("foe").hidden=true;const o=S.spur?.find(o=>o.id===+b.dataset.spur);if(!o)return;if(spurKreis(o))return spurFenster(o);if(b.closest("#body"))return;if(cityOn>=0)leaveTown();book("lage")});
