/* Nimmt die kleinen Bilder der Anleitung (img/anleitung/*.webp) neu auf, immer aus einem frischen Spiel am Handy (390 × 844).
   Goldene Ringe mit Nummern zeigen, wo man tippt. Die Nummern gehören zu den Schritten in js/lern.js.
   Braucht Playwright mit Chromium und einen laufenden Server: python3 -m http.server 8765
   Aufruf: node werkzeug/anleitung.js            alle Bilder
           node werkzeug/anleitung.js markt bad  nur diese
           GANZ=/tmp/roh node werkzeug/anleitung.js markt  ganze Handyseite in einen anderen Ordner, um einen Ausschnitt zu suchen
   Eine Szene: [Name, Code im Spiel, Ausschnitt {oben, höhe, links, breite}, Ringe]. Ringe und „oben“ dürfen Code sein (Element, Liste von Elementen oder Rechteck) */
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");
const GANZ=process.env.GANZ,ZIEL=GANZ||path.join(__dirname,"../img/anleitung"),W=390,H=844,BREIT=640,ORT=process.env.ORT||"http://localhost:8765/";
// Helfer im Spiel: sichtbares Element nach Text, Stadt und Schiff auf der Karte, Stadtansicht sauber öffnen
const HELFER=`window.ANL={
 tx:(sel,t)=>[...document.querySelectorAll(sel)].filter(e=>e.offsetWidth&&e.textContent.includes(t)).sort((a,b)=>a.textContent.length-b.textContent.length)[0],
 punkt:(x,y,r=18)=>({x:(x-V.x)*V.z-r,y:(y-V.y)*V.z-r,w:2*r,h:2*r}),
 ort:(t,r)=>ANL.punkt(T[t][1],T[t][2],r),
 dlgZu(){for(const d of document.querySelectorAll("dialog"))if(d.open)d.close();$("toast").className="off"},
 frei(){ANL.dlgZu();shut();if(cityOn>=0)leaveTown();questOpen=null;ladeSetz("q",0)},
 blick(x,y,z){V.z=z;centre({x,y});dirty=true},
 meldung(t){const e=document.createElement("style");e.textContent="#toast{display:block!important}";document.head.append(e);toast(t)},
 see1(s,t,n){depart(s,t);for(let i=0;i<n;i++)advance(.1);S.storms=[];S.fog=[];S.pir=[];cur=S.ships.indexOf(s);return pos(s)},
 bildAuf(x,y){return{x:(x-V.x)*V.z,y:(y-V.y)*V.z}},
 haus(t,wo){if(cityOn!==t)enterTown(t);open(t,wo)},
 hin(sel,t,b="start"){const e=typeof sel==="string"?t?ANL.tx(sel,t):document.querySelector(sel):sel;e?.scrollIntoView({block:b});return e}}`;
// Code einer Szene läuft im Spiel, die Helfer sind dort ohne ANL. erreichbar
const lauf=c=>"with(ANL){"+c+"}";
const SZENEN=require(process.env.SZENEN||"./anleitung_szenen.js");
(async()=>{
 const nur=process.argv.slice(2),L=SZENEN.filter(s=>!nur.length||nur.includes(s[0])),b=await chromium.launch();
 fs.mkdirSync(ZIEL,{recursive:true});
 const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:"de-DE",serviceWorkers:"block"}),m=await b.newPage();
 await c.route("**/*",r=>r.request().url().startsWith(ORT)||/^(data|blob):/.test(r.request().url())?r.continue():r.abort());
 for(const[n,code,cut,ringe=[]]of L){
  const p=await c.newPage(),fehler=[];p.on("pageerror",e=>fehler.push(e.message));
  try{
   // Fester Zufall, damit die Bilder bei jedem Lauf gleich aussehen
   await p.addInitScript(()=>{let z=20261226;Math.random=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}});
   await p.goto(ORT,{waitUntil:"load"});await p.waitForTimeout(500);
   // Meldungen, Lohnkarten und die Aufgabenlasche stören nur im Bild
   await p.addStyleTag({content:"#toast,#karten,#qtab,#quests{display:none!important}"});
   await p.evaluate(h=>{(0,eval)(h);newGame(true);delete S.car.intro;S.storms=[];S.pir=[];S.offers=S.offers.filter(o=>o.type!=="lief");speed=0;ANL.dlgZu();carTick=()=>{};try{localStorage.setItem("kz-tipp-menge","1")}catch{}draw(true)},HELFER);await p.waitForTimeout(250);
   for(const t of[].concat(code)){await p.evaluate(x=>(0,eval)(x),lauf(t));await p.waitForTimeout(450)}
   // Erst fotografieren, wenn alle Bilder da sind
   await p.waitForLoadState("networkidle",{timeout:6000}).catch(()=>{});await p.waitForFunction(()=>[...document.images].every(i=>i.complete),null,{timeout:4000}).catch(()=>{});await p.waitForTimeout(200);
   if(GANZ){cut.oben=cut.links=0;cut.hoch=H;cut.breit=W}
   const mess=()=>p.evaluate(([cut,ringe])=>{const wert=v=>typeof v==="string"?(0,eval)("with(ANL){"+v+"}"):v,box=e=>{if(!e)return null;if(Array.isArray(e)){const a=e.map(box).filter(Boolean),x=Math.min(...a.map(o=>o.x)),y=Math.min(...a.map(o=>o.y));return{x,y,w:Math.max(...a.map(o=>o.x+o.w))-x,h:Math.max(...a.map(o=>o.y+o.h))-y}}if(e.getBoundingClientRect){const q=e.getBoundingClientRect();return{x:q.x-4,y:q.y-4,w:q.width+8,h:q.height+8}}return e};
     const o=wert(cut.oben??0),oy=typeof o==="number"?o:Math.max(0,box(o).y-6);
     return{y:Math.min(oy,innerHeight-cut.hoch),h:cut.hoch,x:cut.links??0,w:cut.breit??innerWidth,ringe:ringe.map(x=>box(wert(x)))}},[cut,ringe]);
   // Rutscht das Blatt noch (Bilder laden nach), wird neu gemessen
   let r=await mess(),png;for(let k=0;k<5;k++){png=(await p.screenshot({clip:{x:r.x,y:r.y,width:r.w,height:r.h}})).toString("base64");const q=await mess(),gleich=JSON.stringify(q)===JSON.stringify(r);r=q;if(gleich)break;await p.waitForTimeout(250)}
   const[webp,weg]=await m.evaluate(async([png,r,B])=>{const i=new Image;i.src="data:image/png;base64,"+png;await i.decode();const k=Math.min(2,B/r.w),c=document.createElement("canvas");c.width=Math.round(r.w*k);c.height=Math.round(r.h*k);const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(i,0,0,c.width,c.height);x.scale(k,k);
     r.ringe.forEach((o,n)=>{if(!o)return;if(o.kreis){const[a,b,c]=o.kreis;x.setLineDash([9,7]);x.lineWidth=4;x.strokeStyle=o.farbe;x.beginPath();x.arc(a-r.x,b-r.y,c,0,7);x.stroke();x.setLineDash([]);o={x:a-c*.72-10,y:b-c*.72-10,w:1,h:1}}const nur=o.w===1;const X=Math.max(4,o.x-r.x),Y=Math.max(4,o.y-r.y),R=Math.min(r.w-4,o.x-r.x+o.w),U=Math.min(r.h-4,o.y-r.y+o.h),rr=Math.min(12,(R-X)/2,(U-Y)/2);if(!nur&&(R-X<8||U-Y<8)){r.weg=(r.weg||[]).concat(n+1);return}
      if(!nur)for(const[w,f]of[[6,"#1b1208cc"],[3,"#ffcf3f"]]){x.lineWidth=w;x.strokeStyle=f;x.beginPath();x.roundRect(X,Y,R-X,U-Y,rr);x.stroke()}
      const cx=Math.min(r.w-14,Math.max(14,X)),cy=Math.min(r.h-14,Math.max(14,Y));x.beginPath();x.arc(cx,cy,12,0,7);x.fillStyle="#b3261e";x.fill();x.lineWidth=2.5;x.strokeStyle="#fff";x.stroke();x.fillStyle="#fff";x.font="bold 15px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(n+1,cx,cy+1)});
     return[c.toDataURL("image/webp",.74),r.weg]},[png,r,BREIT]);
   const f=path.join(ZIEL,n+".webp");fs.writeFileSync(f,Buffer.from(webp.split(",")[1],"base64"));
   console.log(n.padEnd(12),Math.round(fs.statSync(f).size/1024)+" KB",r.ringe.map((x,i)=>x?"":"Ring "+(i+1)+" fehlt").concat(weg?"Ring außerhalb: "+weg:"").filter(Boolean).join(", "),fehler.slice(0,2).join(" | "));
  }catch(e){console.log(n,"FEHLER",e.message.split("\n")[0].slice(0,220),fehler.slice(0,2).join(" | "))}
  await p.close()}
 await b.close()})();
