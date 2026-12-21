// Befehle, Tastatur, Piratenbegegnungen, Spielschleife, Start
/* Befehle */
const setSpeed=v=>{speed=v;if(v)last=v;carUI(v===0?"tempo0":v>=.5?"tempo5":v===.1?"tempo1":"tempo");draw()};
const learned=()=>{try{localStorage.setItem("bk-tipp","1")}catch{}};
function jump(s){let week=Math.floor(S.t/7);for(let i=0;i<3000&&moving(s);i++){const e=advance(.1).filter(o=>o.p||o.n||o.r);if(Math.floor(S.t/7)>week){week++;weekBackup()}if(e.length){enc.push(...e);break}}speed=.1;day=Math.floor(S.t);mark=null;cur=Math.max(0,S.ships.indexOf(s));if(enc.length)return showEnc();arrived(s)}
const arrived=s=>{save();capToast(s,"arrive",.35);if(s.at>=0&&cityOn>=0&&cityOn!==s.at){draw(true);return}if(s.at>=0)open(s.at,"markt");else{shut();near(pos(s))}};
$("body").addEventListener("pointerdown",()=>{down=true;tip(-1)});$("dock").addEventListener("pointerdown",()=>down=true);for(const x of["pointerup","pointercancel"])addEventListener(x,()=>setTimeout(()=>down=false));
$("speed").onclick=e=>{const b=e.target.closest("[data-s]");if(b)setSpeed(+b.dataset.s)};
// Weltkarte: Stadt verlassen, Blatt schließen, ganze Karte zeigen
const worldMap=()=>{carUI("weltkarte");if(cityOn>=0)leaveTown();if(sheet)shut();V.z=0;limit();V.x=W/2-V.w/V.z/2;V.y=H/2-V.h/V.z/2;limit()};
$("zo").addEventListener("dblclick",worldMap);
$("purse").onclick=()=>sheet&&mode==="book"?shut():book();
const keys={Digit1:.1,Digit2:.5,Digit3:5};
addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||$("dlg").open||$("enc").open||$("fin").open||$("ask").open||war)return;if(/INPUT/.test(e.target.tagName))return;if(e.code==="KeyM")return worldMap();if(e.code==="Escape"){mark=null;if(!sheet&&cityOn>=0)leaveTown();else shut();return}if(e.code==="F12"){e.preventDefault();setSpeed(speed===5?.1:5);return}if(keys[e.code]&&e.target.tagName!=="SELECT"){setSpeed(keys[e.code]);return}if(e.code==="KeyB"){book();return}if(e.code==="Space"&&!/BUTTON|SELECT/.test(e.target.tagName)){e.preventDefault();setSpeed(speed?0:last)}});
$("tabs").onclick=e=>{const t=e.target.closest("[data-tab]")?.dataset.tab;if(t){tab=t;if(mode==="book")carUI("buch."+t);$("body").scrollTop=0;draw(true);limit()}};
$("close").onclick=shut;
{let y0=null;const g=$("grip");g.onpointerdown=e=>{if(e.target.id==="close"||wide())return;y0=e.clientY;g.setPointerCapture(e.pointerId);$("sheet").style.transition="none"};
 g.onpointermove=e=>{if(y0!==null)$("sheet").style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`};
 const end=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;$("sheet").style.transition=$("sheet").style.transform="";if(d>70)shut()};g.onpointerup=end;g.onpointercancel=end}
$("fleet").onclick=e=>{if(e.target.closest("[data-fl]"))return sheet&&mode==="book"&&tab==="besitz"?shut():book("besitz");const b=e.target.closest("[data-f]");if(!b)return;const i=+b.dataset.f,same=i===cur;cur=i;mark=null;part="";if(flock(ship()).length)open(-1);else if(same||sheet)open(S.ships[i].at);else draw(true);centre(pos(ship()))};
// Deck: Waffenplatz antippen wählt, zweiter Platz tauscht
$("body").addEventListener("click",e=>{const b=e.target.closest("[data-slot]");if(!b)return;const[id,k]=b.dataset.slot.split(":"),s=byId(id),q=+k;if(!s)return;
 if(deckSel&&deckSel.id===s.id){if(deckSel.k!==q&&deckSwap(s,deckSel.k,q)){sfx("page",.4);save()}deckSel=null}else if(s.deck?.[q]!=null)deckSel={id:s.id,k:q};draw(true)});
$("acts").onclick=e=>{const j=e.target.closest("[data-jn]");if(j){const s=ship(),L=byId(j.dataset.jn);if(L&&convWhy(L)){toast(convWhy(L));return}if(L&&joinConv(s,L)){toast(`Die ${s.name} gehört jetzt zum Konvoi der ${L.name}.`);sfx("bell",.4);cur=S.ships.indexOf(L);save()}draw(true);return}const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,s=ship();
 if(a==="mark"&&mark)return sailTo({p:mark});if(a==="clear")mark=null;if(a==="open"){part="";return open(s.at,"markt")}if(a==="jump"&&moving(s))return jump(s);
 if(a==="stop"&&moving(s)){halt(s);carUI("anhalten");save()}if(a==="back"&&moving(s))return sailTo({t:s.from});draw(true)};
$("body").addEventListener("change",e=>{const el=e.target,d=el.dataset,v=+el.value,D=draft[ship().id],k=S.kon[view];if(d.vol){VOL[d.vol]=v/100;volSave();carUI("einstellung");if(d.vol==="fx")sfx("coin");return}if(el.id==="loanamt"||el.id==="guideSearch")return;
 if(el.id==="tg")target=v;if(el.id==="sailsel")sailPick=v;if(el.id==="travelSpeed"){setTravelSpeed(v);carUI("einstellung");return}if(el.id==="deftempo"){last=v;carUI("einstellung");try{localStorage.setItem("bk-tempo",v)}catch{}}if(d.fi)fit.i=v;if(d.jk)fit.j=el.checked;
 if(d.rfixt){const x=byId(d.rfixt);if(x){x.fixT=v;save();draw(true)}return}
 if(d.rfix){const x=byId(d.rfix);if(x){x.fixAt=v;save();draw(true)}return}
 if(D&&d.limit){const [i,g]=d.limit.split(":"),limits=D[i].limits??={};if(el.value==="")delete limits[g];else limits[g]=Math.max(0,Math.floor(v||0))}
 if(D){if(d.rt)D[d.rt].t=v;if(d.rm)D[d.rm].mode=el.value;if(d.rl){const[i,j]=d.rl.split(":");D[i].load[j]=v}D.forEach(x=>{if(!S.kon[x.t])x.mode="sell"})}
 if(k&&d.mm!=null){const m=k.mgr[d.mm];m[0]=v;if(v&&!m[1]){m[1]=Math.round(G[d.mm][1]*(v===1?1.05:.8));m[2]=v===1?0:40}if(v===3){m[1]=Math.round(G[d.mm][1]*.85);m[2]=70;m[3]=Math.round(G[d.mm][1]*1.15);m[4]=50}}if(k&&d.mq!=null)k.mgr[d.mq][3]=Math.max(0,v||0);if(k&&d.mo!=null)k.mgr[d.mo][4]=Math.max(0,v||0);
 if(k&&d.mp!=null)k.mgr[d.mp][1]=Math.max(0,v||0);if(k&&d.mn!=null)k.mgr[d.mn][2]=Math.max(0,v||0);
 el.blur();save();draw(true)});
$("ttl").onclick=e=>{const b=e.target.closest(".goin");if(b){shut();enterTown(+b.dataset.to)}};
$("body").onclick=e=>{const b=e.target.closest("button");if(!b||b.disabled)return;const d=b.dataset,s=ship(),D=draft[s.id],t=view;
 if(d.member){cur=S.ships.indexOf(byId(d.member));part="";return open(-1)}
 if(d.harbor!=null){part="";return open(+d.harbor,"markt")}
 if(d.act==="sail")return sailTo({t:+d.to});
 if(d.act==="jumpto"&&s.lead)return sailTo({t:+d.to},true);if(d.act==="jumpto"&&!s.route){order(s,{t:+d.to});return jump(s)}
 if(d.act==="town"){shut();return enterTown(+d.to)}
 if(d.lookout){toast(askLookouts(t));(S.layers??={}).danger=true}
 if(d.layer){const a=S.layers??={};a[d.layer]=!a[d.layer];dirty=true}
 if(d.showmap||d.report){
  const report=S.pir.find(p=>p.id===+d.report);
  if(report)(S.layers??={}).danger=true;
  save();if(cityOn>=0)leaveTown();else shut();if(report&&recentReport(report))centre(report.report);dirty=true;return
 }
 if(d.sendfleet){fleetNote=fleetChosen.size?fleetOrder([...fleetChosen],fleetDest):["Wähle zuerst ein Schiff."];fleetChosen.clear()}
 if(d.filter)tradeFilter=d.filter;
 if(d.fav!=null){const g=+d.fav;S.favs??=[];S.favs=S.favs.includes(g)?S.favs.filter(i=>i!==g):[...S.favs,g]}
 if(d.gi){const[k,a]=[d.gi[0],d.gi.slice(1)];if(k==="s"){const v=byId(a);if(v)infoBox(gradeInfo(grade(v),v.q||0,v.tr,v.up))}else{const[tt,id]=a.split(":").map(Number),o=(S.yard[tt]||[]).find(x=>x.id===id);if(o)infoBox(gradeInfo(100+o.q,o.q,o.tr,{}))}return}
 if(d.mat){const e=maTake(d.mat);toast(e||"Meisterauftrag angenommen.");if(!e)sfx("page",.6);save();draw(true);return}
 if(d.mag){const e=maGive(d.mag);toast(e||"Das Schiff ist übergeben.");save();draw(true);return}
 if(d.gv){const e=gvTake(d.gv);if(e)toast(e);else{sfx("page",.6);toast(S.log[0][1])}save();draw(true);return}
 if(d.gvi){const e=gvTip(d.gvi);if(e)toast(e);else{sfx("coin",.6);toast(S.log[0][1])}save();draw(true);return}
 if(d.bit!=null){const e=bitTake(+d.bit);if(e)toast(e);else{sfx("page",.6);toast(S.log[0][1])}save();draw(true);return}
 if(d.office){const ds=docked(t),v=ds.includes(s)?s:ds[0];part=d.office==="x"&&v?"x"+v.id:"k";tradeFilter="all";return open(t,"markt")}
 if(d.pt!=null&&!d.rp){part=d.pt;const sh=byId(d.pt.slice(1));if(sh)cur=S.ships.indexOf(sh)}
 if(d.q){q=+d.q;carUI(q>=999?"mengemax":"menge"+q)}
 // Handel nur mit Partnern, die jetzt in dieser Stadt liegen
 if(d.run!=null){if(runFor(+d.run))sfx("coin")}if(d.buyv!=null){const r=buyVotes(+d.buyv);if(r==="caught")sfx("boom");else if(r)sfx("coin")}if(d.skim!=null){const r=skim(+d.skim);if(r==="caught")sfx("boom");else if(r)sfx("coin")}
 if(d.g!=null){if(mTrade(t,+d.g,q>=999?d.d*Math.max(1,maxN(t,+d.g,+d.d,deal(t)?.x||{})):d.d*q))sfx(d.d>0?"sell":"coin")}if(d.refund!=null){if(mUndo(t,+d.refund,q))sfx("coin")}
 if(d.sh!=null){const x=deal(t);if(x&&x.m==="x")shift(x.x,x.k,+d.sh,d.d*(q>=999?Infinity:q))}
 if(d.act==="kontor"&&buildKontor(t))sfx("ach");if(d.act==="store")storeUp(t);if(d.act==="mgr")mgrOpen=!mgrOpen;
 if(d.bz!=null){const up=+d.d>0;if((up?buildBiz:sellBiz)(t,+d.bz)){sfx(up?"build":"coin");if(up)toast(S.log[0][1])}else if(up)toast(whyNot(t,"b",+d.bz)||"Das geht gerade nicht.")}
 const own=byId(d.rp??d.cr??d.gn??d.sl);
 if(d.rp&&own&&!repair(own,+(d.pt||100)))toast(repWhy(own)||"Dafür fehlt das Geld.");if(d.bribe!=null){if(bribe(+d.bribe)){sfx("coin");toast(S.log[0][1])}else toast("Das reicht nicht für die Ratsherren.")}if(d.rumor!=null){const r0=S.rep[t];if(rumor(+d.rumor)){sfx("coin");toast(S.log[0][1])}else toast("Dafür fehlt das Geld.")}if(d.cr&&own)hire(own,+d.n);if(d.kn){const x=byId(d.kn);if(x&&!knives(x,+d.n))toast("Dafür fehlt Geld, Laderaum oder Mannschaft.")}if(d.gn&&own)arm(own,+d.n,+(d.w??1));if(d.sl&&own){sellShip(own);cur=0}
 if(d.of){const n=buyOffer(t,+d.of);if(n){sfx("build");toast(S.log[0][1])}else if(!yardFree(t))toast(`Alle Neubauplätze der Werft sind belegt. Der nächste wird am ${dstr(yardNext(t))} frei.`)}
 if(d.rc){const v=byId(d.rc);if(v&&repairConvoy(v)){sfx("build");toast(S.log[0][1])}else if(v)toast(convRepWhy(v)||"Das geht gerade nicht.")}
 if(d.xr!=null){xToggle(+d.xr)}if(d.xrm!=null)XP.stops.splice(+d.xrm,1);
 if(d.xb){const[i,j,n]=d.xb.split(":").map(Number),st=XP.stops[i];if(st?.p!=null){const X=XPL[st.p],k=[...X[3],...X[4].map(r=>r[0])][j],e=st.buy.find(x=>x[0]===k);if(e)e[1]=Math.max(0,e[1]+n);else if(n>0)st.buy.push([k,n]);st.buy=st.buy.filter(x=>x[1]>0)}}
 if(d.xz){const z=d.xz;if(z==="in")xzoom(1/1.6);else if(z==="out")xzoom(1.6);else if(z==="home")xlook(XSTART,900);else if(z==="fleet"&&xcur())xlook(xcur().pos)}if(d.xsel!=null){S.exp.sel=+d.xsel<0?null:+d.xsel;XP.ships=XP.ships.filter(id=>!S.ships.find(x=>x.id===id)?.away)}if(d.xm!=null)XP.mode=+d.xm;if(d.xp!=null)XP.purse=+d.xp;
 if(d.xs!=null){const id=+d.xs,i=XP.ships.indexOf(id);if(i>=0)XP.ships.splice(i,1);else XP.ships.push(id)}
 if(d.xgo!=null){const w=xStart(XP.ships,XP.stops,XP.mode,XPURSE[XP.purse]);if(w)toast(w);else{sfx("horn",.6);toast(S.log[0][1]);XP.ships=[];XP.stops=[]}}
 if(d.xback!=null&&xcur()){xBack(xcur());xlog(xcur(),"Befehl aus der Heimat: umkehren.");toast("Die Expedition kehrt um.")}
 if(d.xsell!=null){const g=xSellRare();if(g){sfx("coin");toast(`Raritäten verkauft für ${f(g)} Taler.`)}}
 if(d.xpost!=null){const w=xPost(+d.xpost);if(w)toast(w);else{sfx("build");toast(S.log[0][1])}}
 if(d.yu!=null){const w=yardUp(+d.yu);if(w)toast(w);else{sfx("build");toast(S.log[0][1])}}
 if(d.houseSale!=null)sellHouse(t,+d.houseSale);
 if(d.growbiz!=null){if(improveBiz(t,+d.growbiz)){sfx("build");toast(S.log[0][1])}else toast(bizUpgradeBlock(t,S.lots[t][+d.growbiz]))}
 if(d.improve!=null&&!improveHouse(t,+d.improve))toast("Baurecht, Rang oder Geld fehlt.");
 if(d.tear!=null){const lot=+d.tear,old=S.lots[t][lot];return askBox("Gebäude wirklich abreißen? Nur der Bauplatz wird frei, du bekommst kein Geld zurück.",()=>{if(S.lots[t][lot]===old)tearDown(t,lot);save();draw(true)},"Abbrechen","Abreißen")}
 if(d.fd!=null&&found(t,+d.fd))sfx("ach");
 if(d.tw&&buildTower(t))sfx("build");if(d.wd&&requestWall(t))sfx("ach");if(d.fs&&feast(t))sfx("ach");
 if(d.rk!=null)fit.r=+d.rk;
 if(d.ys){const ds=docked(t);if(ds.length){const i=ds.indexOf(ship()),n=ds[((i<0?0:i)+ +d.ys+ds.length)%ds.length];cur=S.ships.indexOf(n);part="s"+n.id}}
 if(d.fn)forgeN=+d.fn;if(d.fg!=null){if(forge(t,+d.fg,forgeN)){sfx("build");toast(S.log[0][1])}else toast(forgeWhy(t,+d.fg,forgeN)||"Das geht gerade nicht.")}
 if(d.sp){if(paySuit(+d.sp))sfx("coin");else toast("Dafür fehlt das Geld.")}if(d.sb){const r=bribeJudge(+d.sb);if(r==="ok"){sfx("coin");toast("Der Richter zwinkert. Die Klage ist vom Tisch.")}else if(r==="bad"){sfx("boom",.5);toast("Der Richter ist empört! Die Strafe steigt.")}}
 if(d.rent!=null&&S.homes[t]){S.rentLv[t]=+d.rent;toast(`Miete in ${T[t][0]}: ${RENT[+d.rent][0]}.`)}
 if(d.lend){if(lend(t,+d.lend))sfx("coin")}if(d.sz){const r=seize(+d.sz);if(r){toast(r);sfx("coin")}}if(d.dfr)defer(+d.dfr);
 if(d.ub){const[id,k]=d.ub.split(":"),x=byId(id);if(x&&umbau(x,+k)){sfx("build");toast(S.log[0][1])}}
 if(d.bl){const[w,i]=d.bl.split(":"),L=+d.lot>=0?+d.lot:undefined,ok=w==="h"?buildHouse(t,+i,L??freeLot(t)):w==="b"?buildBiz(t,+i,L??freeLot(t)):found(t,+i,L);
  if(ok){sfx("build");buildAt=-1;save();if(cityOn===t){shut();cityRefresh(true);return}}else toast(whyNot(t,w,+i,L)||"Das geht gerade nicht.")}
 if(d.ug){const x=byId(d.ug),r=x&&upgradeShip(x,fit.i,fit.r,fit.j);if(r?.text){fit.j=false;toast(r.text);sfx("build")}}
 if(d.jn){const L=byId(d.jn);if(L&&convWhy(L)){toast(convWhy(L));return}if(L&&joinConv(s,L))toast(`Die ${s.name} folgt jetzt der ${L.name}.`)}if(d.lv||d.dis){
  const x=byId(d.lv||d.dis);if(!x)return;
  return askBox(d.lv?`${x.name} wirklich aus dem Konvoi lösen?`:`Konvoi der ${x.name} wirklich auflösen?`,()=>{
   if(d.lv){x.lead=null;ev("trennen")}else dissolve(x);
   save();draw(true)
  },"Abbrechen",d.lv?"Ausgliedern":"Auflösen")
 }
 if(d.dr!=null){const why=drinkWhy(t,+d.dr);if(drink(t,+d.dr)){sfx("coin");toast(["Prost! Das Bier ist kühl.","Der Wein ist gut. Man grüßt dich freundlich.","Die ganze Schenke jubelt dir zu!"][+d.dr]);save();draw(true)}else toast(why||"Das geht gerade nicht.")}
 if(d.tip!=null){const r=buyTip(t,+d.tip);if(/^Ein /.test(r)){sfx("coin");say(r)}toast(r);save();dirty=true}
 if(d.el){if(runElder())sfx("coin");else toast("Das geht noch nicht.")}
 if(d.ch){const c=S.tav.find(x=>x.id===+d.ch),v=ship().at===t?ship():docked(t).find(x=>!x.lead);if(c&&hireCap(c,v)){sfx("coin");{const l=CSAY.hire[c.tr]&&(c.pir?PSAY.hire:CSAY.hire[c.tr]);if(l)setTimeout(()=>toast(`${c.name}: „${l[Math.floor(Math.random()*l.length)]}“`),2500)}toast(`${c.name} ist angeheuert${capOf(v||{})===c?` und führt jetzt die ${v.name}`:` und wartet in ${T[t][0]}`}.`)}}
 if(d.cs){const[a,b]=d.cs.split(":"),c=S.caps.find(x=>x.id===+a),v=byId(b);if(c&&v&&seatCap(c,v))toast(`${c.name} führt jetzt die ${v.name}.`)}
 if(d.cl){const c=S.caps.find(x=>x.id===+d.cl);if(c&&landCap(c))toast(`${c.name} wartet jetzt in ${T[c.t][0]}.`)}
 if(d.cf){const c=S.caps.find(x=>x.id===+d.cf);if(c){fireCap(c);toast(`${c.name} ist entlassen.`)}}
 if(d.tr){const[a,i]=d.tr.split(":"),c=S.caps.find(x=>x.id===+a);if(c&&train(c,+i,t)){sfx("coin");toast(`${c.name} geht 20 Tage in die Lehre.`)}}
 if(d.act==="sailsel")return sailTo({t:sailPick});
 if(d.act==="schenke"){open(+d.to,"schenke");return}
 if(d.act==="resume"&&s.oldRoute&&routeWhy(s)){toast(routeWhy(s));return}
 if(d.act==="resume"&&s.oldRoute){s.route=s.oldRoute;delete s.oldRoute;const nx=s.route.stops[s.route.i].t;if(s.at===nx)doStop(s);else order(s,{t:nx});if(s.route)toast(`Die ${s.name} fährt wieder ihre Route.`);save();shut();if(!speed)setSpeed(last);return}
 if(d.act==="forget")delete s.oldRoute;
 if(d.inf!=null){const r=hireInf(+d.inf);toast(r==="ok"?`Dein Informant in ${T[+d.inf][0]} meldet ab jetzt jeden Tag.`:r==="fire"?"Der Informant ist entlassen.":r);save();draw(true);return}
 if(d.smug){const x=byId(d.smug);if(x){x.smug=!x.smug;for(const m of flock(x))m.smug=x.smug;toast(x.smug?"Am Sund bleibt die Laterne aus.":"Am Sund wird wieder ehrlich gezahlt.");save();draw(true)}return}
 if(d.jl){const x=byId(d.jl);if(x){const why=hoistWhy(x);if(!hoist(x)){toast(why||"Das geht gerade nicht.")}else toast(x.jolly?"Die schwarze Flagge ist gehisst. Händler sind jetzt Beute.":"Die Flagge ist eingeholt.")}}
 if(d.rd){const x=ship().at===t&&ship().guns?ship():docked(t).find(v=>v.guns);if(x&&canRaid(x,t)){if(d.rd==="steer"){shut();return startBattle("stadt",x,t)}toast(assaultTown(x,t));sfx("boom")}}
 if(d.sv){const ok=saveSlot(+d.sv);if(ok)carUI("sichern");toast(ok?`Spielstand auf Platz ${d.sv} gesichert.`:"Sichern hat nicht geklappt.")}
 if(d.ld&&loadSlot(+d.ld)){if(cityOn>=0)leaveTown();toast(`Spielstand von Platz ${d.ld} geladen.`);cur=0;draft={};enc=[];shut();centre(pos(ship()));return}
 if(d.hunt){const j=S.jobs.find(x=>x.id===+d.hunt),p=j&&(j.type==="jagd"?S.pir.find(x=>x.id===j.pid):S.nests.find(x=>x.id===j.nid)),h=j?.type==="jagd"&&p?recentReport(p):p?.found?p:p?.hint;if(!h)toast("Frag in der Schenke nach Sichtungen.");if(h){shut();centre({x:h.x,y:h.y});return}}
 if(d.teach){const v=byId(d.teach);if(v&&foreign(v.k))return askBox(`„Lern das, hier hast du mein Schiff.“ Die ${v.name} bleibt ${KINDS[v.k][12]} Tage in der Werft von ${T[t][0]}. Lohn für den Werftmeister: ${f(KINDS[v.k][13])} Taler.`,()=>{toast(teachYard(v,t)?"Der Werftmeister macht sich an die Arbeit.":"Das geht gerade nicht.");save();draw(true)},"Abbrechen","Lern das")}
 if(d.k){const n=buyShip(t,+d.k);if(n){sfx("build");toast(S.log[0][1])}else if(!yardFree(t))toast(`Alle Neubauplätze der Werft sind belegt. Der nächste wird am ${dstr(yardNext(t))} frei.`)}
 if(d.ac){const o=S.offers.find(x=>x.id===+d.ac);if(o){const err=accept(o,s);if(err)toast(err)}}
 if(d.sponsor){const [port,stage]=d.sponsor.split(":").map(Number);if(port===t)toast(sponsorArc(t,stage))}
 if(d.arc!=null&&+d.arc===t)toast(arcAction(t));
 if(d.lettershow!=null&&S.letters?.[d.lettershow])delete S.letters[d.lettershow].hidden;
 if(d.letter){const [i,leg]=d.letter.split(":").map(Number);if(letterAction(i,leg,t)){sfx("ach");toast("Übergabe bestätigt.")}else toast("Prüfe Waren und Standort.")}
 if(d.trackjob){const j=S.jobs.find(o=>o.id===+d.trackjob);if(j)delete j.hiddenQuest}
 if(d.dl){const j=S.jobs.find(x=>x.id===+d.dl),x=d.src==="k"&&j?S.kon[dest(j)]:byId(d.src);if(j&&(d.src==="all"?deliverTogether(j,dest(j)):x&&deliver(j,x))){sfx("ach");toast("Abgeliefert · "+jobText(j))}else toast("Abgabe nicht möglich. Prüfe Auftrag, Hafen und Warenmenge.")}
 if(d.dn&&donate(t,+d.dn)){sfx("coin");toast(S.log[0][1])}if(d.lo){const v=d.lo==="x"?Math.round(+($("loanamt")?.value||0)/100)*100:+d.lo;if(v>0&&borrow(v))sfx("coin");else toast(`So viel leiht dir niemand. Höchstens ${f(loanMax())} Taler.`)}if(d.rpay){const v=d.rpay==="x"?+($("loanamt")?.value||0):S.gold;repay(v)}
 if(d.sel!=null){cur=+d.sel;mark=null;part="";centre(pos(ship()));return open(ship().at)}
 if(d.ko!=null&&+d.ko>=0){if(d.tab==="rathaus"&&cityOn!==+d.ko)enterTown(+d.ko);return open(+d.ko,d.tab||"kontor")}
 if(D){if(d.rx)D.splice(+d.rx,1);if(d.ra)D[+d.ra].load.push(-1);if(d.act==="add")D.push({t:T.findIndex((_,i)=>!D.some(x=>x.t===i)),load:[],mode:"sell"})}
 if(d.act==="end"){s.route=null;delete s.oldRoute;say(`Die ${s.name} hat ihre Route beendet.`)}
 if(d.act==="go"&&D&&routeWhy(s)){toast(routeWhy(s));return}
 if(d.act==="go"&&D){startRoute(s,D.map(x=>({...x,load:[...new Set(x.load.filter(g=>g>=0))]})));if(s.route)say(`Die ${s.name} fährt jetzt eine feste Route.`);save();shut();setSpeed(speed||last);return}
 if(d.df){const[k,v]=d.df.split(":");S.diff[k]=+v;carUI("einstellung");save();toast(`${DIFF.find(x=>x[0]===k)[1]}: ${DLV.find(x=>x[1]&&x[0]===+v)[1]}`)}
 if(d.act==="snd"){carUI("einstellung");try{localStorage.setItem("bk-ton",muted()?"1":"0")}catch{}audioScene(true);sfx("coin")}
 if(d.act==="new")return pickGame(false);
 if(d.act==="xout")return codeOut();if(d.act==="xin")return codeIn();if(d.act==="xsave")return saveFile().then(()=>draw(true));if(d.act==="xsnap")return snapBox();
 save();draw(true)};
// Überseekarte: bekannten Ort antippen nimmt ihn in die Route auf oder heraus, aufs Meer tippen setzt einen Wegpunkt, Ziehen verschiebt, Mausrad zoomt
function xToggle(p){if(xcur())return;const i=XP.stops.findIndex(s=>s.p===p);if(i>=0)XP.stops.splice(i,1);else if(XP.stops.length<XMAXSTOP)XP.stops.push({p,buy:[]});else toast(`Höchstens ${XMAXSTOP} Ziele.`)}
let XDR=null,XWT=0;
const xsvgPt=(svg,e)=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(svg.getScreenCTM().inverse());return[q.x,q.y]};
// Zwei Finger: zoomen um die Mitte zwischen den Fingern
const XPT=new Map();let XPIN=null;
const xpinch=svg=>{const[a,b]=[...XPT.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,m:{clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2},svg}};
$("body").addEventListener("pointerdown",e=>{const svg=e.target.closest?.("svg.xmap");if(!svg)return;XPT.set(e.pointerId,{x:e.clientX,y:e.clientY});if(XPT.size===2){XDR=null;XPIN=xpinch(svg)}},true);
$("body").addEventListener("pointermove",e=>{if(!XPT.has(e.pointerId))return;XPT.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!XPIN||XPT.size<2)return;XPIN.svg=document.querySelector("svg.xmap")||XPIN.svg;const n=xpinch(XPIN.svg);xzoom(XPIN.d/n.d,xsvgPt(XPIN.svg,n.m));XPIN.d=n.d;XPIN.svg.setAttribute("viewBox",xvb());clearTimeout(XWT);XWT=setTimeout(()=>draw(true),300)},true);
const xlift=e=>{XPT.delete(e.pointerId);if(XPT.size<2&&XPIN){XPIN=null;XDR=null}};
$("body").addEventListener("pointerup",xlift,true);$("body").addEventListener("pointercancel",xlift,true);
$("body").addEventListener("pointerdown",e=>{const svg=e.target.closest?.("svg.xmap");if(!svg||e.button>0||XPIN)return;XDR={id:e.pointerId,x:e.clientX,y:e.clientY,v:{...xview()},svg,moved:false,k:xview().w/svg.getBoundingClientRect().width}});
$("body").addEventListener("pointermove",e=>{if(!XDR||e.pointerId!==XDR.id)return;const dx=e.clientX-XDR.x,dy=e.clientY-XDR.y;if(!XDR.moved&&Math.hypot(dx,dy)<8)return;XDR.moved=true;XV.x=XDR.v.x-dx*XDR.k;XV.y=XDR.v.y-dy*XDR.k;xview();XDR.svg.setAttribute("viewBox",xvb())});
$("body").addEventListener("pointerup",e=>{if(!XDR||e.pointerId!==XDR.id)return;const d=XDR;XDR=null;if(d.moved)return;const g=e.target.closest?.("g[data-xr]");if(g){xToggle(+g.dataset.xr);draw(true);return}if(xcur())return;
 const ll=xunpj(xsvgPt(d.svg,e));if(ll[0]<XW0||ll[0]>XW1||ll[1]<XS0||ll[1]>XN0)return toast("Dort endet die Karte.");if(XP.stops.length>=XMAXSTOP)return toast(`Höchstens ${XMAXSTOP} Ziele.`);
 XP.stops.push({at:[Math.round(ll[0]*10)/10,Math.round(ll[1]*10)/10]});sfx("bell",.3);draw(true)});
$("body").addEventListener("pointercancel",()=>{XDR=null});
$("body").addEventListener("wheel",e=>{const svg=e.target.closest?.("svg.xmap");if(!svg)return;e.preventDefault();xzoom(e.deltaY>0?1.25:.8,xsvgPt(svg,e));svg.setAttribute("viewBox",xvb());clearTimeout(XWT);XWT=setTimeout(()=>draw(true),250)},{passive:false});
$("body").addEventListener("toggle",e=>{const d=e.target.dataset?.dt;if(d)e.target.open?openD.add(d):openD.delete(d);if(d==="preisbuch"&&e.target.open&&!e.target.querySelector("p,table,button"))draw(true)},true);
// Neues Spiel: frei oder als Karriere
// Spielstand auf ein anderes Gerät bringen: Code zeigen, kopieren, teilen, als Datei; Code oder Datei einfügen
const standOf=o=>`${date(o.t)} ${year(o.t)}, ${f(o.gold)} Taler`;
function codeOut(){packState().then(c=>{const g=$("ask");if(g.open)g.close();
 g.innerHTML=`<p><b>Dein Spielstand-Code</b><br><small>${standOf(S)}, ${f(c.length)} Zeichen. Schick ihn dir selbst als Nachricht oder Mail, oder sichere ihn als Datei. Auf dem anderen Gerät: Einstellungen, Code einfügen.</small></p><textarea id="xcode" class="code" readonly rows="5" spellcheck="false">${c}</textarea><div class="row"><button id="xcopy">Kopieren</button>${navigator.share?'<button id="xshare">Teilen</button>':""}<button id="xfile">Als Datei</button></div><div class="row"><button class="go" id="xok">Fertig</button></div>`;
 g.showModal();const ta=$("xcode"),done=()=>toast("Code kopiert. Jetzt auf dem anderen Gerät einfügen.");
 $("xcopy").onclick=()=>{const old=()=>{ta.focus();ta.select();try{document.execCommand("copy");done()}catch{toast("Bitte den Code markieren und kopieren.")}};navigator.clipboard?.writeText(c).then(done,old)??old()};
 if($("xshare"))$("xshare").onclick=()=>navigator.share({title:"Kenilzia Spielstand",text:c}).catch(()=>{});
 $("xfile").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c],{type:"text/plain"}));a.download=fileName();document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);localStorage.setItem("kz-datei",Date.now());toast("Die Datei wird gespeichert.")};
 $("xok").onclick=()=>g.close()})}
function codeIn(){const g=$("ask");g.innerHTML=`<p><b>Spielstand-Code einfügen</b><br><small>Füge den Code vom anderen Gerät ein oder wähle die Datei. Dein jetziger Stand wird ersetzt, sichere ihn vorher auf einem Platz, wenn du ihn behalten willst.</small></p><textarea id="xin" class="code" rows="5" spellcheck="false" placeholder="KZ1.…"></textarea><input type="file" id="xpick" accept=".txt,.json,text/plain,application/json" hidden><div class="row">${navigator.clipboard?.readText?'<button id="xpaste">Aus Zwischenablage</button>':""}<button id="xfilein">Datei wählen</button></div><p id="xerr" class="warn" hidden></p><div class="row"><button id="xno">Abbrechen</button><button class="go" id="xload">Laden</button></div>`;
 g.showModal();const ta=$("xin"),err=m=>{$("xerr").textContent=m;$("xerr").hidden=false};
 if($("xpaste"))$("xpaste").onclick=()=>navigator.clipboard.readText().then(t=>ta.value=t,()=>err("Kein Zugriff auf die Zwischenablage. Lange ins Feld tippen und Einfügen wählen."));
 $("xfilein").onclick=()=>$("xpick").click();$("xpick").onchange=e=>{const fl=e.target.files[0];if(fl)fl.text().then(t=>ta.value=t)};
 $("xno").onclick=()=>g.close();
 $("xload").onclick=()=>unpackState(ta.value).then(o=>{if(!o)return err("Dieser Code passt nicht. Bitte ganz kopieren, er beginnt mit KZ1.");g.close();askBox(`Stand vom <b>${standOf(o)}</b> laden?<br><small>Dein jetziger Stand (${standOf(S)}) wird ersetzt.</small>`,()=>useState(o),"Abbrechen","Laden")})}
function useState(o){resetDesk();upgrade(o);if(cityOn>=0)leaveTown();cur=0;part="";enc=[];draft={};save();shut();centre(pos(ship()));draw(true);toast("Spielstand geladen.")}
function firstTip(){let t;try{t=localStorage.getItem("bk-tipp")}catch{}if(!t)toast(dv("{{Stadt halten öffnet sie. Doppeltippen startet die Schnellreise. Einmal auf den roten Punkt tippen segelt mit 1×.|Stadtbild anklicken öffnet die Stadt. Linksklick auf den Punkt segelt mit 1×, Rechtsklick im Zeitraffer.}}"))}
function newGame(car,gold,home){const first=$("purse").style.visibility==="hidden";$("purse").style.visibility="";resetDesk();$("dlg").close();if(cityOn>=0)leaveTown();if(car)freshCareer();else{fresh(home);if(gold)S.gold=gold;S.cash=[]}sailPick=HOME;cur=0;tab="markt";speed=.1;draft={};part="";target=20;enc=[];lastRank=0;save();shut();centre(pos(ship()));if(first)setTimeout(firstTip,500)}
$("no").onclick=()=>$("dlg").close();$("yescar").onclick=()=>newGame(true);
$("dlg").addEventListener("click",e=>{const b=e.target.closest("[data-free]");if(b)newGame(false,+b.dataset.free,+$("homesel").value)});
// Beim ersten Start ohne Abbrechen (Esc schließt dann nicht)
$("dlg").addEventListener("cancel",e=>{if($("no").hidden)e.preventDefault()});
function pickGame(first){$("careerCity").textContent=CAREER_CITY;$("dlgh").textContent=first?"Willkommen in Kenilzia!":"Neu anfangen?";$("dlgw").textContent=first?"Wie willst du spielen? Beides lässt sich später neu beginnen.":"Dein Spielstand mit allen Schiffen wird gelöscht. Wie willst du spielen?";$("no").hidden=first;put($("homesel"),T.map(([n],i)=>[n,i]).sort((a,b)=>a[0].localeCompare(b[0],"de")).map(([n,i])=>`<option value="${i}" ${i===CAREER_HOME?"selected":""}>${n}${ICY.includes(i)?" (eisig)":""}</option>`).join(""));$("dlg").showModal()}

/* Begegnungen auf See: Piraten, Verstecke, Händler unter schwarzer Flagge */
let encNow=null;
const foeOf=e=>e.p||e.n||e.r;
function showEnc(){speed=.1;draw(true);const ok=e=>S.ships.includes(e.s)&&(e.p?S.pir.includes(e.p):e.n?S.nests.includes(e.n):S.riv.includes(e.r));while(enc.length&&!ok(enc[0]))enc.shift();if(!enc.length){encNow=null;$("enc").open&&$("enc").close();return}
 if(encNow!==enc[0]&&enc[0].p)sfx("horn");const e=encNow=enc[0],{s}=e,x=foeOf(e),a=fleetStr(s),b=e.r?rstr(e.r):pstr(x),fl=flock(s).length;cur=S.ships.indexOf(s);centre(pos(s));
 const shine=x.q>30?" Das Schiff glänzt verdächtig: eine seltene Prise!":"";
 const head=e.p?`<h2>${e.mine?"Eingeholt!":"Piraten!"}</h2><p style="margin-top:6px">${e.mine?`Die ${s.name} hat ${x.name}${x.n>1?` (${x.n} Schiffe)`:""} eingeholt.`:`${x.name}${x.n>1?` mit ${x.n} Schiffen`:""} hält mit gehisster Flagge auf die ${s.name} zu.`}${shine}</p>`
  :e.n?`<h2>${x.gv?"Die Festung":"Das Versteck"}</h2><p style="margin-top:6px">Vor der ${s.name} liegt ${x.name}: Schanzen, Geschütze und eine Menge Gesindel. Dort lagert Beute.</p>`
  :`<h2>Prise in Sicht</h2><p style="margin-top:6px">${s.jolly?"Unter schwarzer Flagge kommt":"Mit Kurs auf Angriff kommt"} die ${s.name} an ein Handelsschiff von ${S.houses[x.house||0].n} heran: ${label(x)}.${shine}</p>`;
 $("enc").innerHTML=head+`${dangerLine(a,b)}<div class="vs"><div>${shipPic(s.k,grade(s),s.jolly)}<small>${s.name}${fl?` + ${fl} im Geleit`:""}</small>${guns(kLv(a),"me")}<small>${armList(s)}, ${s.crew} Mann, Zustand ${Math.round(s.hp)} %</small></div><div>${e.n?"":shipPic(x.k??1,100+plus(x),!!e.p)}<small>${e.n?(x.gv?"Festung":"Versteck"):e.r?"Händler":x.name}</small>${guns(kLv(b),"foe")}<small>${e.n?"befestigt":label(x)}, ${x.crew||"viele"} Mann</small></div></div>
 <p>Selbst gesteuert entscheidet dein Geschick. Im schnellen Kampf liegt die Siegchance bei etwa ${Math.round(winChance(a,b)*100)} %.${e.p?` Fluchtchance etwa ${Math.round(fleeChance(s)*100)} %. ${load(s)?"Gibst du auf, nehmen sie die Hälfte der Ladung.":"Gibst du auf, verlangen sie Lösegeld."}`:""}</p>
 <div class="row"><button class="go" data-en="steer">${s.guns?"Selbst steuern":"Selbst steuern (ausweichen)"}</button><button data-en="auto">${e.r?"Entern (Schiff + Beute)":e.n?"Stürmen":"Kämpfen"}</button>${e.r?`<button data-en="sink">Versenken (nur Beute)</button>`:""}${e.p?`<button data-en="flee">Fliehen</button><button data-en="yield">Aufgeben</button>`:`<button data-en="leave">${e.n?"Abziehen":"Vorbeiziehen"}</button>`}</div>`;
 if(!$("enc").open)$("enc").showModal();$("enc").querySelector("button:not([disabled])").focus()}
$("enc").addEventListener("cancel",e=>e.preventDefault());
$("enc").onclick=e=>{const b=e.target.closest("[data-en]");if(!b||!encNow)return;const x=encNow,{s}=x,k=b.dataset.en;
 if(k==="ok"){enc.shift();encNow=null;$("enc").close();if(enc.length)return showEnc();save();draw(true);if(S.ships.includes(s)&&!moving(s)&&s.at<0)near(pos(s));return}
 if(k==="steer"){enc.shift();encNow=null;$("enc").close();return startBattle(x.p?"pirat":x.n?"nest":"handel",s,foeOf(x))}
 if(k==="leave"){foeOf(x).cool=S.t+3;enc.shift();encNow=null;$("enc").close();if(enc.length)showEnc();else draw(true);return}
 if(k!=="yield")sfx("boom");const rk=x.r?.k??1,r=x.p?(k==="auto"?fight(s,x.p):k==="flee"?flee(s,x.p):yieldTo(s,x.p)):x.n?raid(s,x.n):board(s,x.r,k==="auto");
 $("enc").innerHTML=`<h2>${/Sieg|entkommt|ausgehoben|entert|versenkt|erobert|erbeut/i.test(r)?"Glück gehabt":"Bitter"}</h2>${x.r&&/entert/.test(r)?kaperAnim(s,rk,/gehört jetzt dir/.test(r)):""}<p style="margin-top:8px">${r}</p>${capHtml(s,/Sieg|entkommt|ausgehoben|entert|versenkt|erobert|erbeut/i.test(r)?"win":"lose")}<div class="row"><button class="go" data-en="ok">Weiter</button></div>`;$("enc").querySelector("button").focus();save()};

// Fenster, wenn etwas fertig gebaut ist
function showDone(){const a=DONE.splice(0);sfx("build");$("fin").innerHTML=`<h2>Fertig!</h2>${a.map(x=>`<p style="margin-top:8px">${x}</p>`).join("")}<div class="row"><button class="go" id="finok">Schön</button></div>`;$("fin").showModal();$("finok").onclick=()=>$("fin").close();$("finok").focus()}
let t0=0,painted=0,lastRank=-1;
function frame(now){const dt=Math.min(.1,(now-t0)/1000);t0=now;audioScene();if(S.storms&&S.storms.length>(frame.st||0)){sfx("storm",.6);const st=S.storms[S.storms.length-1],v=S.ships.find(s=>s.at<0&&Math.hypot(here(s)[0]-st.x,here(s)[1]-st.y)<st.r+200);if(v)capToast(v,"storm")}frame.st=S.storms?.length||0;
 if(speed&&!enc.length&&!war&&!($("ask").open&&$("ask").querySelector(".hullAlert"))){const w=[];for(let n=Math.ceil(dt*speed/.15),i=0;i<n&&!w.length;i++)w.push(...advance(dt*speed/1.5/n));dirty=true;
  if(w.length){speed=.1;mark=null;const e=w.filter(o=>o.p||o.n||o.r);if(e.length){enc.push(...e);showEnc()}else{cur=Math.max(0,S.ships.indexOf(w[0].s));arrived(w[0].s)}}
  if(Math.floor(S.t)!==day){day=Math.floor(S.t);save();if(day>0&&day%7===0)weekBackup();draw()}}
 if(DONE.length&&!war&&!enc.length&&!$("fin").open&&!$("enc").open&&!$("dlg").open)showDone();
 carTick();yrPop();warnHull();
 if(S.rank!==lastRank){if(lastRank>=0&&S.rank>lastRank){sfx("up");toast(`Neuer Rang: ${RANKS[S.rank][0]}!`)}lastRank=S.rank}
 cityStep(dt);if(cityOn>=0&&innerWidth>=800&&now-CV.drag>220&&now-painted>600){painted=now;mini()}if(cityOn<0&&V.w>1&&(dirty||hold||!calm.matches&&now-painted>30)){dirty=false;painted=now;paint(now);carRing(now)}requestAnimationFrame(frame)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({s:saved}));
try{last=+localStorage.getItem("bk-tempo")||.1}catch{}if(last===2)last=5;if(![.1,.5,5].includes(last))last=.1;
const start=d=>{let x=d?.s,o;let alt=false;try{x??=localStorage.getItem("kenilzia");if(x==null){x=localStorage.getItem("bernsteinkurs");alt=x!=null}}catch{}try{o=JSON.parse(x)}catch{}
 let reset=false;try{if(o?.v===3&&o.world===2){S=o;upgrade(o)}else{reset=!!o;fresh()}}catch(err){console.error(err);fresh()}
 if(alt&&!reset)setTimeout(()=>toast("Dein Spielstand aus Bernsteinkurs wurde übernommen. Dort bleibt er unverändert."),400);
 if(reset)setTimeout(()=>toast("Neue Welt mit Flüssen und neuen Städten: Dein Spiel beginnt von vorn."),400);
 // Erster Start: Geld und Wochenbilanz erst nach der Wahl, der Hinweis erst nach dem Dialog
 if(!o){$("purse").style.visibility="hidden";setTimeout(()=>pickGame(true),600)}
 stir();target=S.ships[0].at===20?10:20;save();draw(true);size.observe(cv);document.fonts?.ready.then(()=>dirty=true);
 if(o)firstTip();requestAnimationFrame(frame)};
hot?.ready?hot.ready(start):start(hot?.data);

// Als App installierbar: Offline-Speicher anmelden
// Neue Version: sobald der neue Service Worker übernimmt, einmal neu laden (Spielstand ist gespeichert)
if("serviceWorker"in navigator&&location.protocol!=="file:"){const had=!!navigator.serviceWorker.controller;let re=false;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had||re)return;re=true;try{save()}catch{}location.reload()});
 addEventListener("load",()=>navigator.serviceWorker.register("sw.js").then(r=>setInterval(()=>r.update().catch(()=>{}),600000)).catch(()=>{}))}

window.addEventListener("load",()=>{if(window.requestIdleCallback)requestIdleCallback(warmHarbour,{timeout:2500});else setTimeout(warmHarbour,700)})

$("body").addEventListener("input",e=>{
 const el=e.target;
 if(el.dataset.vol==="mus")el.parentElement.querySelector("output").value=el.value;
 if(el.id==="guideSearch"){helpQuery=el.value;$("guideList").innerHTML=guideResults()}
 if(el.id==="layerGoods"){(S.layers??={}).goods=+el.value;save();dirty=true}
 if(el.id==="squadPort")fleetDest=+el.value;
 if(el.dataset.squad){const id=+el.dataset.squad;if(el.checked)fleetChosen.add(id);else fleetChosen.delete(id)}
});

// Spielstand vor dem automatischen Aufräumen des Browsers schützen (Chrome gibt das meist still frei, besonders als installierte App)
try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}

// ---------- Sicherung: einmal pro Woche als Datei (Erinnerung), dazu jeden Tag eine Kopie im Browser (die letzten 7) ----------
const fileName=()=>`kenilzia-${new Date().toISOString().slice(0,10)}-jahr${year(S.t)}.txt`,BKDAY=864e5,lastFile=()=>+localStorage.getItem("kz-datei")||0;
function saveFile(){return packState().then(c=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c],{type:"text/plain"}));a.download=fileName();document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);localStorage.setItem("kz-datei",Date.now());toast("Sicherung wird als Datei gespeichert (meist im Ordner Downloads).")})}
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open("kz-mehr",1);r.onupgradeneeded=()=>r.result.createObjectStore("sich",{keyPath:"k"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function snapshot(){try{const db=await idb(),c=await packState(),k=new Date().toISOString().slice(0,10),st=db.transaction("sich","readwrite").objectStore("sich");
 st.put({k,c,t:S.t,w:Math.round(worth())});const keys=await new Promise(r=>{const q=st.getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])});keys.sort();for(const x of keys.slice(0,Math.max(0,keys.length-7)))st.delete(x)}catch{}}
async function snapList(){try{const db=await idb();return await new Promise(r=>{const q=db.transaction("sich").objectStore("sich").getAll();q.onsuccess=()=>r(q.result.sort((a,b)=>a.k<b.k?1:-1));q.onerror=()=>r([])})}catch{return[]}}
function snapBox(){snapList().then(L=>{const g=$("ask");if(g.open)g.close();g.innerHTML=`<p><b>Kopien im Browser</b><br><small>Jeden Tag, an dem du spielst, legt das Spiel eine Kopie an und behält die letzten sieben. Sie helfen, wenn etwas schiefgeht, aber nicht, wenn die Browserdaten gelöscht werden. Dafür ist die Datei da.</small></p>${L.length?L.map((o,i)=>`<div class="row"><span>${o.k.split("-").reverse().join(".")} · ${date(o.t)} ${year(o.t)} · Vermögen ${f(o.w)}</span><button data-snap="${i}">Laden</button></div>`).join(""):"<p>Noch keine Kopie.</p>"}<div class="row"><button class="go" id="snapok">Schließen</button></div>`;g.showModal();
 $("snapok").onclick=()=>g.close();g.querySelectorAll("[data-snap]").forEach(b=>b.onclick=()=>unpackState(L[+b.dataset.snap].c).then(o=>{if(!o)return toast("Diese Kopie ist beschädigt.");g.close();askBox(`Stand vom <b>${standOf(o)}</b> laden?<br><small>Dein jetziger Stand (${standOf(S)}) wird ersetzt.</small>`,()=>useState(o),"Abbrechen","Laden")}))})}
function backupCheck(){const now=Date.now();if(now-(+localStorage.getItem("kz-snap")||0)>BKDAY/2){localStorage.setItem("kz-snap",now);snapshot()}
 const first=+localStorage.getItem("kz-erst")||(localStorage.setItem("kz-erst",now),now),lf=lastFile();
 if(now-Math.max(lf,first)>7*BKDAY&&!$("ask").open&&!$("fin")?.open&&now-(+localStorage.getItem("kz-frag")||0)>BKDAY){localStorage.setItem("kz-frag",now);
  askBox(`<b>Zeit für eine Sicherung</b><br><small>${lf?`Deine letzte Sicherungsdatei ist ${Math.floor((now-lf)/BKDAY)} Tage alt.`:"Du hast noch keine Sicherungsdatei."} Speichere den Spielstand einmal pro Woche als Datei, am besten zusätzlich in Google Drive oder per Mail an dich. Zurückholen: ⚙ → Sicherung laden → Datei wählen.</small>`,()=>saveFile(),"Später","Datei speichern")}}
setTimeout(backupCheck,8000);setInterval(backupCheck,10*60e3);
