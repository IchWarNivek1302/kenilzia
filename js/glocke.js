// Glocke ohne DOM: jede Meldung (say) bekommt ein Thema und kommt in den Eingang S.box, dazu die Monatsabrechnung und die Liste „Zu tun“.
// S.box = [[Nummer, Tag, Text, Thema, Zusatz]], neue hinten, höchstens NBOX. Was gelesen ist und was man sehen will, merkt sich nur das Gerät (glockui.js).
const NBOX=160;
// Reiter: Kennung, Name. „tun“ wird nicht gespeichert, sondern immer neu ausgerechnet (todo)
const NTAB=[["tun","Zu tun"],["auf","Aufgaben"],["geld","Geld"],["bau","Bauten"],["see","Flotte"],["welt","Welt"]];
// Themen: Kennung → [Reiter, Name im Filter, am Anfang aus]
const NTHEMA={tfrist:["tun","Fristen und Zahlungen"],tneu:["tun","Neue Aufgaben annehmen"],tnot:["tun","Schiffe mit Schaden oder Routenproblem"],tfrei:["tun","Schiffe ohne Befehl"],tkon:["tun","Volle Kontore, stehende Betriebe"],tkap:["tun","Kapitäne ohne Schiff"],
 aufg:["auf","Aufgaben, Aufträge und Briefe"],neu:["auf","Neue Angebote"],rang:["auf","Rang, Ämter und Ehren"],
 monat:["geld","Monatsabrechnung"],geld:["geld","Kredite, Strafen und Prämien"],
 bau:["bau","Gebäude und Betriebe"],werft:["bau","Werft und Schmiede"],stock:["bau","Lager voll, Betrieb steht"],
 exp:["see","Expeditionen"],kampf:["see","Gefechte und Piraten"],not:["see","Schiffe und Routen in Not"],kap:["see","Kapitäne und Mannschaft"],fund:["see","Treibgut und Entdeckungen"],
 preis:["welt","Preise und Knappheit"],stadt:["welt","Städte und Feste"],haus:["welt","Handelshäuser und Hanse"],wetter:["welt","Stürme und fremde Gefechte",1],klein:["welt","Ankünfte und eigene Befehle",1]};
// Die erste Regel, die passt, zählt
const NREGEL=[
 ["rang",/^Ehrentafel|ernennt dich/],
 ["klein",/ist in .+ angekommen\.|liegt auf See vor Anker|^Baubeginn|^(Auftrag|Meisterauftrag|Großvorhaben|Bitte) angenommen|^Liefervertrag mit|wird der Kiel|beginnt den Umbau|geht mit \d+ Schiffen in die Werft|^Die Waffenschmiede in .+ fertigt|beginnt der Bau:|wird auf Stufe \d+ ausgebaut|hat ihre Route beendet|fährt jetzt eine feste Route|^Du stundest|leiht sich .+ als Pfand|geht in .+ für \d+ Tage? in die Werft|wieder aufgenommen|^Befehl aus|^Du trittst|^Du bewirbst|Neue Zeiten|Dein Vater|heißt jetzt|Entschieden:|übernimmt die .+ und lernt|^Die Karriere ist zugeschaltet|^Du hast .+ geschenkt|am Sund .+ Zoll|dankt für [\d.]+ Taler|ist verkauft\.$|ist angeheuert\.$/],
 ["wetter",/^Ein (Sturm|Gewitter) zieht|hat ein Schiff von .+ (versenkt|gekapert|geplündert|beschädigt)|^Seeleute warnen/],
 ["neu",/^Großauftrag im|Großvorhaben wartet|Vorhaben steht jetzt|nach dir gefragt|^Neue Geschichte|^Man erzählt sich: |Informant in .+ meldet: |versiegelter Brief|hat eine Aufgabe für dich|bittet dich/],
 ["kampf",/^Eine Legende|überfällt|^Die Türme von|lässt dich jagen|setzt .*Kopfgeldjäger/],
 ["geld",/ist eingespielt/],["kap",/blinde Passagier/],["bau",/ist gegründet|ist jetzt (ein|die) .*(Dorf|Marktflecken|Stadt|Hansestadt|Perle)/],
 ["not",/^Rache für|^Fieber auf|^Sabotage|^Die Gegner des/],
 ["aufg",/^Kopfgeldauftrag|^(Der )?Suchkreis|^(Das )?Großvorhaben|^Meisterauftrag|^Auftrag|^Die Bitte|^Bitte |^Aufgabe|umsonst gewartet|schickt dir einen Meisterbrief/],
 ["exp",/Expedition|Niederlassung|Logbuch|Übersee|Landfall|Fernreise|Neuland/],
 ["not",/gesunken|sinkt(?! um)|^Achtung|hält ihre Route|^Route (der|angehalten)|fehlen Leute|streift einen Eisberg|über Bord\.$|wütet die Pest|Quarantäne|hat ihr Ziel verloren|gibt die Jagd|verraten\. /],
 ["rang",/Bürgermeister|Eldermann|Skandal|[Ww]ahl |abgewählt|Rangsold/],
 ["werft",/vom Stapel|repariert|umgebaut|Meisterwerk|gibt die .+ zurück|hat die Pläne|Waffenschmiede|auf Stufe \d+ ausgebaut|der Güte|Veredel/],
 ["stock",/stock(en|t):|Lager ist voll|^Kontor in .+ voll/],
 ["bau",/ist fertig|feiert deine Stiftung|ist eröffnet|Die ersten Mieter|^Sturmflut/],
 ["preis",/kaum noch|Höchstpreise|quellen die|großes Fest|^Feuer in|(beginnt|hat begonnen).*Händler/],
 ["aufg",/Auftrag|Vertiefung|Liefervertrag|verlässlich geliefert|Lohn|geschafft|gescheitert|Zu spät|Lehrbrief|Nächster Halt|^„/],
 ["geld",/Kredit|zahlt pünktlich|kann nicht zahlen|Pfand|Klage|Richter|Strafe|Kasse|leiht dir|Schuld|Prämie|Steuer|Abfindung|Tribut|Taler zurück/],
 ["haus",/^Familie|von Familie|Haus [A-Z]|^Die Hanse|Hansetag|Bündnis|Fehde|Frieden|Stammkund|Tamm|Linie gegen Linie|Kaperfahrer/],
 ["kap",/^Kapitän|Kapitän(in)? .+ (ist|wird|geht|wartet|rettet)|Matrosen|Mannschaft|Lehre/],
 ["fund",/Treibgut|Schatz|Schiffbrüchig|entdeckt|geborgen|Kiste|Flaschenpost/],
 ["kampf",/Sieg|Pirat|gekapert|Prise|[Ee]nter|entkommen|Flucht|Gefecht|Niederlage|geplündert|Breitseite|Versteck|Blockade|Legende|Überfall|Flagge|Händler|Lösegeld|geschlagen/],
 ["preis",/Preis|Ernte|Markt|gefragt|Speicher|Getreide|Korn/]];
const thema=x=>NREGEL.find(([,r])=>r.test(x))?.[0]||"stadt";
function note(x,k,extra){S.box??=[];S.boxN=(S.boxN||0)+1;const e=[S.boxN,Math.floor(S.t),x,k||thema(x)];if(extra)e.push(extra);S.box.push(e);if(S.box.length>NBOX+40)S.box=S.box.slice(-NBOX);return e}
// Alte Stände: die letzten Meldungen aus dem Logbuch übernehmen
function boxInit(){if(S.box)return;S.box=[];S.boxN=0;for(const[d,x]of(S.log||[]).slice().reverse())S.box.push([++S.boxN,d,x,thema(x)])}
// Abrechnung am Monatsende: Einnahmen, Ausgaben und die größten Posten, aus dem Kassenbuch S.cash
function monthNote(m){const r=(S.cash||[]).find(x=>x.month===m);if(!r||!(r.income||r.expense))return null;
 const p=Object.entries(r.parts||{}).map(([l,[a,b]])=>[l,Math.round(a-b)]).filter(x=>x[1]),up=p.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4),dn=p.filter(x=>x[1]<0).sort((a,b)=>a[1]-b[1]).slice(0,4),d=Math.round(r.income-r.expense);
 const w=Math.round(worth()),old=S.monW;S.monW=w;
 return note(`Abrechnung: ${d>=0?"Plus":"Minus"} ${f0(Math.abs(d))} Taler`,"monat",{m,in:Math.round(r.income),out:Math.round(r.expense),up,dn,w,dw:old==null?null:w-old})}
function boxDay(day){const m=Math.floor(day/30);if(S.monN==null){S.monN=m;S.monW=Math.round(worth());return}if(m>S.monN){S.monN=m;monthNote(m-1)}}
// Was gerade ansteht: [{k: Thema, u: dringend, x: Text, h: Hinweis, go}], go ist {s:Schiff} | {t:Stadt, tab} | {b:Reiter im Kontorbuch} | {car:1} | {sp:Suchkreis}
function todo(){const L=[],add=(k,u,x,h,go)=>L.push({k,u,x,h,go}),left=d=>{const n=Math.max(0,Math.ceil(d-S.t));return n===1?"noch 1 Tag":`noch ${n} Tage`};
 for(const j of S.jobs||[])if(j.due-S.t<=30)add("tfrist",j.due-S.t<=12,jobText(j),left(j.due),dest(j)>=0?{t:dest(j),tab:"rathaus"}:{b:"karriere"});
 for(const o of S.spur||[]){const k=spurKreis(o);if(k)add("tfrist",1,`Suchkreis: ${spurTx(o)}`,left(k.bis),{sp:o.id})}
 for(const c of S.suits||[])add("tfrist",1,`Klage in ${T[c.t][0]}: ${f0(c.amt)} Taler zahlen, sonst wird gepfändet`,left(c.due),{b:"lage"});
 for(const l of S.loans||[])if(l.late)add("tfrist",1,`${l.name} kann nicht zahlen`,l.st?`In ${T[l.t][0]} das Pfand holen`:`In ${T[l.t][0]} pfänden oder stunden`,{t:l.t,tab:"pfand"});
 if(S.unpaid){// Liegt irgendwo noch Ware, führt der Eintrag gleich dorthin
  const[w,k]=kontors().map(k=>[sum(k.hold.map((n,g)=>n*G[g][1])),k]).sort((a,b)=>b[0]-a[0])[0]||[0];
  if(w>=500)add("tfrist",1,"Die Kasse ist leer",`Löhne bleiben aus. Im Kontor in ${T[k.at][0]} liegt Ware für rund ${f0(Math.round(w/100)*100)} Taler.`,{t:k.at,tab:"markt"});else add("tfrist",1,"Die Kasse ist leer","Löhne bleiben aus. Leih dir Geld oder verkaufe etwas.",{t:HOME,tab:"pfand"})}
 {const d=S.duell?.o,n=S.dunkel?.o;if(d&&!d.ja)add("tneu",0,`${S.houses[d.h].n} ${hvz(d.h,"fordert","fordern")} dich zum Duell`,`Antwort: ${left(d.end)}`,{b:"lage"});if(d?.ja)add("tfrist",d.bis-S.t<=25,`Duell gegen ${S.houses[d.h].n} bei ${T[d.t][0]}`,left(d.bis),{b:"lage"});if(n&&!n.ja)add("tneu",0,`${n.wer} will dich sprechen`,left(n.end),{b:"lage"});if(n?.ja&&n.bis-S.t<=60)add("tfrist",0,`Dunkler Auftrag: ${n.z} von ${n.n} Schiffen`,left(n.bis),{b:"lage"})}
 {const D=S.truhe,o=D?.o,e=D?.e,k=S.koeder?.o;if(e)add("tfrist",1,"Jemand will Schweigegeld",`${f0(e.geld)} Taler, ${left(e.end)}`,{b:"lage"});if(o&&!o.ja)add("tneu",0,`${S.houses[o.h].n} ${hvz(o.h,"sucht","suchen")} Geleit`,left(o.end),{b:"lage"});if(o?.ja)add("tfrist",o.bis-S.t<=20,`Geleit für die ${o.nm}`,`${T[o.st?o.b:o.a][0]}, ${left(o.bis)}`,{b:"lage"});if(k&&!k.ja)add("tneu",0,"Der Rat sucht einen Köder",left(k.end),{b:"lage"});if(k?.ja)add("tfrist",k.bis-S.t<=20,`Der Köder: ${k.nm}`,left(k.bis),{b:"lage"})}
 {const o=S.regatta?.o,n=S.nacht?.o;if(o&&!o.ja)add("tneu",0,"Einladung zur Regatta um Bornholm",`Ab ${dstr(o.von)} in ${T[REGT][0]}`,{b:"lage"});if(o?.ja>0&&!o.st)add("tfrist",S.t>=o.von,"Regatta um Bornholm",S.t<o.von?`Start in ${T[REGT][0]} ab ${dstr(o.von)}`:left(o.bis),{b:"lage"});if(n&&!n.ja)add("tneu",0,`${T[n.t][0]} ist abgeriegelt`,left(n.end),{b:"lage"});if(n?.ja)add("tfrist",n.bis-S.t<=20,`Bei Nacht nach ${T[n.t][0]}`,`${f0(n.n)} Fass ${G[n.g][0]} über ${T[n.a][0]}, ${left(n.bis)}`,{b:"lage"})}
 {const o=S.zwei?.o;if(o)add("tfrist",o.end-S.t<=12,zwText(o),left(o.end),o.t!=null?{t:o.t,tab:"rathaus"}:{b:"lage"})}
 {const o=S.preis?.o;if(o&&!o.ja)add("tneu",0,`${S.houses[o.h].n} ${hvz(o.h,"wird","werden")} zu mächtig`,`In der Schenke von ${T[S.houses[o.h].t][0]} reden die Schreiber`,{b:"lage"});if(o?.ja&&o.end-S.t<=60)add("tfrist",o.end-S.t<=20,`Preiskampf: ${o.L.filter(preisFertig).length} von ${o.L.length} Märkten`,left(o.end),{b:"lage"})}
 const c=S.car;if(c?.offer.length)add("tneu",0,c.offer.length>1?`${c.offer.length} neue Aufgaben warten`:"Eine neue Aufgabe wartet",c.offer.map(id=>CARM[id].ti).join(" · "),{car:1});
 if(c)for(const id of carIds()){const m=CARM[id];if(m.frist){const e=c.act[id].t+frist(m.frist);if(e-S.t<=30)add("tfrist",e-S.t<=12,m.ti,left(e),{b:"karriere"})}}
 for(const v of S.vtr?.act||[]){const e=v.b+(v.m+1)*30;if(v.c<v.n&&e-S.t<=12)add("tfrist",e-S.t<=6,`Liefervertrag ${T[v.t][0]}: ${v.n-v.c} ${G[v.g][0]} fehlen`,left(e),{t:v.t,tab:"markt"})}
 for(const r of xruns())if(r.ask)add("tfrist",1,"Deine Expedition wartet auf eine Entscheidung",left(r.ask.d+frist(XASKWAIT)),{t:XPORT,tab:"rathaus"});
 const idle=[];for(const s of S.ships){if(s.lead||s.away||s.work)continue;
  if(s.hp<45)add("tnot",s.hp<25,`Die ${s.name} ist nur noch zu ${Math.max(1,Math.round(s.hp))} % heil`,"In eine Werft bringen",{s:s.id});
  if(s.at>=0&&short(s))add("tnot",0,`Der ${s.name} fehlen Leute`,`${s.crew} von mindestens ${minCrew(s)}`,{s:s.id});
  const r=routeState(s);if(r?.k==="warn"&&s.hp>=45)add("tnot",0,`Route der ${s.name}`,r.why[0],{s:s.id});
  if(!s.route&&!s.oldRoute&&!moving(s)&&!short(s)&&s.hp>=45)idle.push(s)}
 if(idle.length>3)add("tfrei",0,`${idle.length} Schiffe warten auf Befehle`,idle.slice(0,5).map(s=>s.name).join(", ")+(idle.length>5?" …":""),{b:"besitz"});
 else for(const s of idle)add("tfrei",0,`Die ${s.name} wartet auf Befehle`,s.at>=0?`im Hafen von ${T[s.at][0]}`:"vor Anker auf See",{s:s.id});
 for(const k of kontors()){if(load(k)>=k.cap*.97)add("tkon",0,`Kontor in ${T[k.at][0]} ist voll`,"Verkaufen, umladen oder Lager ausbauen",{t:k.at,tab:"kontor"});
  else if(k.idle>=0&&k.biz[k.idle]){const miss=(NEED[k.idle]||[]).find(([i,q])=>k.hold[i]<q);add("tkon",0,`${bizName(k.idle)} in ${T[k.at][0]} steht`,miss?`Es fehlt ${G[miss[0]][0]}`:"Zu wenig Zutaten",{t:k.at,tab:"kontor"})}}
 for(const x of S.caps||[])if(x.ship==null&&x.back==null&&!(x.train&&x.train.end>S.t))add("tkap",0,`Kapitän ${x.name} hat kein Schiff`,`wartet in ${T[x.t]?.[0]||T[HOME][0]}`,{t:x.t??HOME,tab:"schenke"});
 return L.sort((a,b)=>b.u-a.u)}
