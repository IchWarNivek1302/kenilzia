// Aufgabenbuch aus dem Spielcode: alle Aufgaben mit Lohn nach der Lohnregel bei drei Vermögen.
// Aufruf: node werkzeug/aufgaben.js [ausgabe.md]   (ohne Ausgabe: auf die Konsole)
// Liest world.js, welt.js, logic.js und career.js wie der Test, ohne Browser.
const fs=require("fs"),path=require("path");
const J=path.join(__dirname,"../js");
// Dieselbe Dateiliste wie im Test, damit hier keine neue Regeldatei fehlt
const DATEIEN=JSON.parse(/\["wasser\.js"[^\]]*\]/.exec(fs.readFileSync(path.join(__dirname,"../test/logic.test.js"),"utf8"))[0]);
const src=DATEIEN.map(f=>fs.readFileSync(path.join(J,f),"utf8")).join("\n");
const W=[100000,1000000,5000000];
const X=new Function("VW",src+`
 fresh();S.car=carNew();
 // Vermögen setzen: nur Bargeld, Schiffe zählen mit
 const at=(v,fn)=>{S.gold=v-(worth()-S.gold);return fn()};
 const lohnBei=(g,a)=>VW.map(v=>at(v,()=>lohn(g,a)));
 return {
  car:CAR.filter(m=>m.pay?.g>0).map(m=>({id:m.id,kap:m.kap,art:m.dark?"dunkel":m.branch?"zweig":m.opt?"neben":"haupt",ti:m.ti,g:m.pay.g,a:carTier(m),j:(m.pay.j||0)+lohnBriefe(carTier(m),m.pay.g),l:lohnBei(m.pay.g,carTier(m))})),
  tales:Object.entries(TALES).filter(([,m])=>m.reward||m.j).map(([id,m])=>({id,ti:TALE_TEXT[id][0],g:m.reward||0,j:m.j||0,l:m.reward?lohnBei(m.reward):[0,0,0]})),
  ma:MA.map(m=>({id:m.id,ti:m.ti,x:!!m.x,days:m.days,j:m.j,l:VW.map(v=>at(v,()=>lohn(MAG,4)))})),
  hona:HONA.map(([id,ti,tx,,pay])=>({id,ti,tx,l:lohnBei(pay)})),
  gv:GV.map(g=>({id:g.id,grp:g.grp,ti:typeof g.ti==="function"?"(wechselnd)":g.ti,need:g.need,g:g.pay.g,j:g.pay.j||0})),
  ranks:RANKS.map(r=>({n:r[0],w:r[1],rep:r[2],j:r[3]||0}))
 }`)(W);
const de=n=>Math.round(n).toLocaleString("de-DE"),A=a=>"A"+(a+1),L=l=>l.map(de).join(" | ");
const head=`| Lohn bei ${W.map(de).join(" | ")} |`.replace("| Lohn bei ","");
const out=[`# Kenilzia · Aufgabenbuch`,`Aus dem Spielcode erzeugt. Lohn nach der Lohnregel: max(Grundlohn × F, Anteil × Rechenwert), A1–A5 = 0,2 / 0,5 / 1,5 / 3 / 6 %, über 2 Mio zählt das Vermögen nur zu einem Viertel.`,
 `\n## Ränge`,`| Rang | Vermögen | Ansehen | Meisterbriefe |`,`|---|---|---|---|`,...X.ranks.map(r=>`| ${r.n} | ${de(r.w)} | ${r.rep} | ${r.j||""} |`),
 `\n## Karriere (${X.car.length} mit Lohn)`,`| Id | Kap. | Art | Aufgabe | Grundlohn | Stufe | Briefe | ${head}`,`|---|---|---|---|---|---|---|---|---|---|`,
 ...X.car.map(m=>`| ${m.id} | ${m.kap} | ${m.art} | ${m.ti} | ${de(m.g)} | ${A(m.a)} | ${m.j||""} | ${L(m.l)} |`),
 `\n## Geschichten`,`| Id | Geschichte | Grundlohn | Briefe | ${head}`,`|---|---|---|---|---|---|---|`,...X.tales.map(t=>`| ${t.id} | ${t.ti} | ${de(t.g)} | ${t.j||""} | ${L(t.l)} |`),
 `\n## Meisteraufträge (ab 1 Mio, Rathaus der Hansehauptstadt, A5)`,`| Id | Auftrag | Übersee | Tage | Briefe | ${head}`,`|---|---|---|---|---|---|---|---|`,...X.ma.map(m=>`| ${m.id} | ${m.ti} | ${m.x?"ja":""} | ${m.days} | ${m.j} | ${L(m.l)} |`),
 `\n## Ehrenaufgaben (je 1 Meisterbrief)`,`| Id | Ehre | Bedingung | ${head}`,`|---|---|---|---|---|---|`,...X.hona.map(h=>`| ${h.id} | ${h.ti} | ${h.tx} | ${L(h.l)} |`),
 `\n## Großvorhaben (fester Lohn)`,`| Id | Art | Vorhaben | ab Vermögen | Lohn | Briefe |`,`|---|---|---|---|---|---|`,...X.gv.map(g=>`| ${g.id} | ${g.grp} | ${g.ti} | ${de(g.need)} | ${de(g.g)} | ${g.j} |`)].join("\n")+"\n";
const file=process.argv[2];if(file){fs.writeFileSync(file,out);console.log("geschrieben:",file,out.length,"Zeichen")}else process.stdout.write(out);
