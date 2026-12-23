// Kleiner Testserver ohne Pakete: node serve.js [Port]. Dazu der Mehrspieler-Vermittler unter /mp (vermittler.js)
const http=require("http"),fs=require("fs"),path=require("path"),os=require("os");
const port=+process.argv[2]||8080,types={".html":"text/html",".css":"text/css",".js":"text/javascript",".webp":"image/webp",".png":"image/png",".mp3":"audio/mpeg",".json":"application/json",".webmanifest":"application/manifest+json"};
const server=http.createServer((q,r)=>{
  let name;try{name=decodeURIComponent(q.url.split("?")[0])}catch{r.writeHead(400);return r.end()}
  if(name==="/konto")return require("./vermittler").kontoFrage(q,r).catch(()=>{r.writeHead(500);r.end()});
  if(name==="/")name="/index.html";
  const file=path.join(__dirname,path.normalize(name)),type=types[path.extname(file)];
  if(!file.startsWith(__dirname+path.sep)||!type){r.writeHead(404);return r.end("Nicht gefunden")}
  fs.readFile(file,(e,d)=>{if(e){r.writeHead(404);return r.end("Nicht gefunden")}r.writeHead(200,{"Content-Type":type+(/^(text|application)/.test(type)?"; charset=utf-8":""),"Cache-Control":"no-store"});r.end(d)});
});
require("./vermittler").attach(server);
server.listen(port,()=>{console.log("Mehrspieler: Vermittler läuft mit, im Spiel einfach diese Adresse öffnen.");console.log("PC:    http://localhost:"+port);
  for(const a of Object.values(os.networkInterfaces()).flat())if(a.family==="IPv4"&&!a.internal)console.log("Handy: http://"+a.address+":"+port)});
