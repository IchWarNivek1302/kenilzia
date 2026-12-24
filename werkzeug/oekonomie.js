// Rechenblatt für Betriebe: node werkzeug/oekonomie.js
// Zeigt je Betrieb grob: Woche Menge, Kosten, Gewinn bei Verkauf vor Ort und im Fernhandel, reiner Handel, Amortisation.
// Rechnet mit dem frischen Spielstart und den echten Preisfunktionen; Preise sinken beim Verkauf mit.
const fs=require("fs"),path=require("path");
let seed=7;Math.random=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Dieselbe Dateiliste wie im Test, damit hier keine neue Regeldatei fehlt
const DATEIEN=JSON.parse(/\["wasser\.js"[^\]]*\]/.exec(fs.readFileSync(path.join(__dirname,"../test/logic.test.js"),"utf8"))[0]);
const src=DATEIEN.map(f=>fs.readFileSync(path.join(__dirname,"../js",f),"utf8")).join("\n");
new Function(src+`
fresh();
const sell=(t,g,n)=>{const s0=S.stock[t][g];let m=0;for(let i=0;i<n;i++){m+=sellP(t,g);S.stock[t][g]++}S.stock[t][g]=s0;return m/Math.max(1,n)};
const buy=(t,g,n)=>{const s0=S.stock[t][g];let m=0;for(let i=0;i<n;i++){m+=buyP(t,g);S.stock[t][g]=Math.max(0,S.stock[t][g]-1)}S.stock[t][g]=s0;return m/Math.max(1,n)};
const pad=(x,n)=>String(x).padStart(n),r0=Math.round;
console.log("Ware            Ort         Stk/W  Kost/Stk  vorOrt  Marge   Fern  Marge  Handel  Woche€  Bau   Amort(Mo)");
const rows=[];
for(let g=0;g<G.length;g++){
 const ts=T.map((_,t)=>t).filter(t=>canBiz(t,g));if(!ts.length)continue;
 const b=bizInfo(g),w=Math.round(b.w*b.sAvg);
 let best=null;
 for(const t of ts){
  const inC=(NEED[g]||[]).reduce((a,[i,q])=>a+q*buy(t,i,Math.ceil(q*w)),0);
  const unit=inC+(b.lohn+b.u)/w,loc=sell(t,g,w);
  const far=T.map((_,u)=>u).filter(u=>u!==t).map(u=>[u,sell(u,g,w)]).sort((a,c)=>c[1]-a[1])[0];
  const bp=buy(t,g,w),o={t,unit,loc,far,bp,prof:w*(loc-unit)};
  if(!best||o.prof>best.prof)best=o}
 const {t,unit,loc,far,bp,prof}=best,mo=prof>0?b.c/prof*7/30:Infinity;
 rows.push([g,mo]);
 console.log((G[g][0]).padEnd(16)+T[t][0].slice(0,10).padEnd(11)+pad(w,6)+pad(unit.toFixed(1),9)+pad(loc.toFixed(1),8)+pad(r0((loc-unit)/loc*100)+"%",7)+pad(far[1].toFixed(1),7)+pad(r0((far[1]-unit)/far[1]*100)+"%",7)+pad(r0((far[1]-bp)/far[1]*100)+"%",8)+pad(r0(prof),8)+pad(b.c,6)+pad(mo===Infinity?"nie":mo.toFixed(1),9));
}
`)();
