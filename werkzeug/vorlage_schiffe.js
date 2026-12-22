// Vorlagen für neue Schiffsbilder: je Typ ein Bogen 3 × 3 mit neun Ansichten (0 bis 180 Grad in Schritten von 22,5 Grad), aus den gerechneten Modellen.
// Mit --fein vier Bögen in 5-Grad-Schritten (0-40, 45-85, 90-130, 135-175 Grad), gespiegelt sind das 72 Richtungen.
// Aufruf: python3 -m http.server 8765 im Repo, dann node werkzeug/vorlage_schiffe.js [Name …]
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto("http://localhost:8765/");await p.waitForTimeout(1200);
 const fein=process.argv.includes("--fein"),namenA=process.argv.slice(2).filter(x=>x!=="--fein");
 const namen=namenA.length?namenA:await p.evaluate(()=>["schnigge","kogge","holk","kraweel","karacke","ewer","kaperjolle","hulk","orlog","windlaeufer","kriegsholk","pirat"]);
 for(const n of namen)for(let bogen=0;bogen<(fein?4:1);bogen++){const d=await p.evaluate(([n,b0,schritt])=>{const c=Object.assign(document.createElement("canvas"),{width:1536,height:1536}),x=c.getContext("2d"),m=HULL_MODELS[n];HULL_MODELS[n]=[m[0],"linen",0,...m.slice(3)];
   x.fillStyle="#00ff00";x.fillRect(0,0,1536,1536);
   for(let i=0;i<9;i++){const g=(b0+i)*schritt*Math.PI/180;x.save();x.translate(256+i%3*512,384+(i/3|0)*512);x.scale(3.3,3.3);projectHull(x,n,Math.atan2(Math.sin(g)*.54,Math.cos(g)),0,null);x.restore()}
   HULL_MODELS[n]=m;return c.toDataURL("image/png")},[n,bogen*9,fein?5:22.5]);
  fs.writeFileSync(path.join(__dirname,"bildbogen",`vorlage-schiff-${n}${fein?"-"+(bogen+1):""}.png`),Buffer.from(d.split(",")[1],"base64"));console.log(n)}
 await b.close()})();
