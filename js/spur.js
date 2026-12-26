/* Kopfgeldauftrag für geraubte Schiffe. Kapert ein Pirat ein Schiff von dir (S.kapt in logic.js), kommt der Auftrag jedes Mal von allein: einer je Pirat, ohne Frist und ohne Strafe.
   Wo der Dieb steckt, zeigen nur Hinweise: SPURTAGE lang liegt ein großer Suchkreis auf der Karte, der nächste kommt erst SPURPAUSE Tage nach dem letzten. In den Schenken weiß keiner etwas (askLookouts).
   S.spur=[{id, p Pirat, nm sein Name, t Stadt, die zahlt, pay, d Tag des Raubs, nx Tag des nächsten Hinweises, n wie viele es gab, z zurückgeholte Schiffe, k Suchkreis oder null}], k={x,y,r,t nächste Stadt,bis,w wer es gemeldet hat}.
   Gehört zur Familie. Ohne DOM, der Test lädt die Datei. Fenster, Karte und Listen: spurui.js */
const SPURERST=[3,5],SPURTAGE=2,SPURPAUSE=14,SPURKREIS=300;
const SPURWER=[["Fischer","haben"],["Ein Lotse","hat"],["Robbenjäger","haben"],["Die Leute einer Salzkogge","haben"],["Ein Strandvogt","hat"],["Heringsfänger","haben"],["Ein Fährmann","hat"]];
const spurOf=p=>(S.spur||[]).find(o=>o.p===p?.id),spurKreis=o=>o?.k&&o.k.bis>S.t?o.k:null;
// Hat er Schiffe von dir oder einer anderen Familie? Dann überfällt er keine Stadt mit Türmen, und eine Legende bleibt auf See
const hatRaub=p=>!!spurOf(p)||famOthers().some(f=>(f.spur||[]).some(o=>o.p===p.id));
// Die Schiffe, die noch beim Piraten sind. spurTx: „die Stella und die Morgenrot“
const spurSchiffe=o=>kaptOf({id:o.p}).map(e=>e.s),spurTx=(o,wie="die")=>undTx(spurSchiffe(o).map(s=>`${wie} ${s.name}`));
// So viel zahlt ein Rathaus für einen besiegten Piraten
const kopfLohn=p=>Math.round((500+p.guns*160+p.crew*20)/50)*50;
function spurNeu(p){S.spur??=[];const pay=orderReward({pay:kopfLohn(p)}),alt=spurOf(p);if(alt){alt.pay=Math.max(alt.pay,pay);return alt}
 const o={id:S.nid++,p:p.id,nm:p.name,t:HOME,pay,d:Math.floor(S.t),nx:Math.floor(S.t)+SPURERST[0]+Math.floor(R()*(SPURERST[1]-SPURERST[0]+1)),n:0,z:0,k:null};S.spur.push(o);
 say(`Kopfgeldauftrag: Hol ${spurTx(o)} von ${p.name} zurück. Lohn ${f0(pay)} Taler.`);return o}
// Satz für die Meldung nach dem Kampf
const spurSatz=n=>` Dafür hast du jetzt einen Kopfgeldauftrag: Sobald jemand ${n>1?"sie":"es"} sichtet, erscheint für ${SPURTAGE} Tage ein Suchkreis auf der Karte.`;
// Der Pirat steckt irgendwo im Kreis, die Mitte liegt auf dem Wasser und verrät ihn nicht
function spurHinweis(o,p){const r=SPURKREIS;let x=p.x,y=p.y;for(let i=0;i<80;i++){const a=R()*6.283,d=Math.sqrt(R())*r*.75,q=[p.x+Math.cos(a)*d,p.y+Math.sin(a)*d];if(q[0]<40||q[1]<40||q[0]>W-40||q[1]>H-40||!isFree(q)||engeZu(q))continue;[x,y]=q;break}
 o.n++;o.nx=Math.floor(S.t)+SPURPAUSE;const w=Math.floor(R()*SPURWER.length);o.k={x:Math.round(x),y:Math.round(y),r,t:nearest([x,y]),bis:S.t+SPURTAGE,w};
 say(`Suchkreis: ${SPURWER[w].join(" ")} ${spurTx(o)} gesehen, irgendwo bei ${T[o.k.t][0]}. Der Kreis bleibt ${SPURTAGE} Tage auf der Karte.`)}
// Jeden Tag, aus kaptTag. Wer den Dieb gerade selbst sieht, braucht keinen Hinweis, und hinter der noch gesperrten Meerenge käme keiner hin: beides verschiebt ihn. Alte Stände bekommen den Auftrag hier nachträglich
function spurTag(){for(const e of S.kapt||[]){const p=S.pir.find(p=>p.id===e.p);if(p)spurNeu(p)}
 for(const o of S.spur||[]){const p=S.pir.find(p=>p.id===o.p);if(!p)continue;
  if(o.k&&o.k.bis<=S.t){o.k=null;say(`Der Suchkreis ist weg. Den nächsten Hinweis auf ${spurTx(o)} gibt es etwa am ${dstr(o.nx)}.`)}
  if(S.t>=o.nx&&!sighted(p)&&!engeZu([p.x,p.y]))spurHinweis(o,p)}}
// Ist keins der Schiffe mehr beim Piraten, endet der Auftrag: bezahlt wird, wenn du mindestens eins selbst geholt hast. warum: Satz, falls nicht
function spurPruef(warum="Das Schiff ist gesunken."){for(const o of[...S.spur||[]]){if(spurSchiffe(o).length)continue;S.spur=S.spur.filter(x=>x!==o);
 if(o.z)done({id:o.id,type:"jagd",t:o.t,pid:o.p,name:o.nm,pay:o.pay,raub:o.z});else{const x=`Kopfgeld auf ${o.nm}. ${warum}`;say(`Auftrag beendet: ${x}`);karte(0,"Auftrag beendet",x)}}}
/* Wer kann hin? Bewaffnete Schiffe, die nicht gebunden sind, mit Tagen bis zum Rand des Kreises (da: schon drin). Wege rechnen kostet Zeit, darum nur für die acht, die am nächsten liegen */
function spurHilfe(o){const k=spurKreis(o);if(!k)return[];const weit=s=>{const q=here(s);return Math.hypot(q[0]-k.x,q[1]-k.y)};
 return S.ships.filter(flotRufbar).map(s=>[s,weit(s)]).sort((a,b)=>a[1]-b[1]).slice(0,8).map(([s,l])=>{const da=s.at<0&&l<k.r,hin=moving(s)&&s.to<0&&Math.hypot(wayOf(s).p.at(-1)[0]-k.x,wayOf(s).p.at(-1)[1]-k.y)<k.r,w=da?null:hin?wayOf(s):plan(s,{p:[k.x,k.y]}),d0=hin?s.dist:0,rest=w?w.len-d0:0;
  return{id:s.id,da,hin,n:da||!(rest>0)?0:Math.max(1,Math.ceil(sailT(w,eff(s),d0)*Math.max(0,rest-k.r*.9)/rest)),st:fleetStr(s)}}).sort((a,b)=>a.n-b.n||b.st-a.st)}
