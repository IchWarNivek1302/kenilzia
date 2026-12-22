// Vorlagen für neue Schiffsbilder: je Typ ein Bogen 3 × 3 mit neun Ansichten (0 bis 180 Grad in Schritten von 22,5 Grad), aus den gerechneten Modellen.
// Aufruf: python3 -m http.server 8765 im Repo, dann node werkzeug/vorlage_schiffe.js [Name …]
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto("http://localhost:8765/");await p.waitForTimeout(1200);
 const namen=process.argv.slice(2).length?process.argv.slice(2):await p.evaluate(()=>["schnigge","kogge","holk","kraweel","karacke","ewer","kaperjolle","hulk","orlog","windlaeufer","kriegsholk","pirat"]);
 for(const n of namen){const d=await p.evaluate(n=>{const c=Object.assign(document.createElement("canvas"),{width:1536,height:1536}),x=c.getContext("2d"),m=HULL_MODELS[n];HULL_MODELS[n]=[m[0],"linen",0,...m.slice(3)];
   x.fillStyle="#00ff00";x.fillRect(0,0,1536,1536);
   for(let i=0;i<9;i++){const g=i*Math.PI/8;x.save();x.translate(256+i%3*512,384+(i/3|0)*512);x.scale(3.3,3.3);projectHull(x,n,Math.atan2(Math.sin(g)*.54,Math.cos(g)),0,null);x.restore()}
   HULL_MODELS[n]=m;return c.toDataURL("image/png")},n);
  fs.writeFileSync(path.join(__dirname,"bildbogen",`vorlage-schiff-${n}.png`),Buffer.from(d.split(",")[1],"base64"));console.log(n)}
 await b.close()})();
