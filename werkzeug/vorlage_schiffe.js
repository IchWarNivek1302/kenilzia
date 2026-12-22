// Winkelhilfen für neue Schiffsbilder: graue Umrisse aus den gerechneten Modellen, nur für Richtung, Größe und Lage, bewusst ohne Farbe und Stil.
// Je Schiff vier Bögen 3 × 3 in 5-Grad-Schritten: 1 und 2 = Bug zum Betrachter (0-40, 45-85), h1 und h2 = Bug vom Betrachter weg (-5 bis -45, -50 bis -90).
// Gespiegelt ergibt das die ganze Drehung.
// Aufruf: python3 -m http.server 8765 im Repo, dann node werkzeug/vorlage_schiffe.js [Name …], danach werden die Bilder nach bildbogen/winkel/ geschrieben
const {chromium}=require("playwright"),fs=require("fs"),path=require("path"),ziel=path.join(__dirname,"bildbogen","winkel");
const ALLE=["schnigge","kogge","holk","kraweel","karacke","ewer","kaperjolle","hulk","orlog","windlaeufer","kriegsholk","pirat"];
(async()=>{fs.mkdirSync(ziel,{recursive:true});const b=await chromium.launch(),p=await b.newPage();await p.goto("http://localhost:8765/");await p.waitForTimeout(1200);
 for(const n of process.argv.length>2?process.argv.slice(2):ALLE)for(const[bogen,b0,ri]of[["1",0,1],["2",9,1],["h1",1,-1],["h2",10,-1]]){const d=await p.evaluate(([n,b0,ri])=>{
   const neu=()=>Object.assign(document.createElement("canvas"),{width:1024,height:1024}),a=neu(),x=a.getContext("2d"),c=neu(),y=c.getContext("2d"),m=HULL_MODELS[n];if(m)HULL_MODELS[n]=[m[0],"linen",0,...m.slice(3)];
   for(let i=0;i<9;i++){const g=ri*(b0+i)*5*Math.PI/180;x.save();x.translate(170.7+i%3*341.3,256+(i/3|0)*341.3);x.scale(2.2,2.2);projectHull(x,n,Math.atan2(Math.sin(g)*.54,Math.cos(g)),0,null);x.restore()}
   if(m)HULL_MODELS[n]=m;y.fillStyle="#00ff00";y.fillRect(0,0,1024,1024);y.filter="grayscale(1) contrast(.55) blur(1.5px)";y.drawImage(a,0,0);return c.toDataURL("image/webp",.8)},[n,b0,ri]);
  fs.writeFileSync(path.join(ziel,`${n}-${bogen}.webp`),Buffer.from(d.split(",")[1],"base64"))}
 await b.close();console.log("fertig")})();
