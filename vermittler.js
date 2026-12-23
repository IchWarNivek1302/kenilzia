// Vermittler für den Mehrspieler: reicht Nachrichten zwischen Spielern im selben Raum weiter, rechnet selbst nichts.
// WebSocket ohne Pakete. Adresse: ws://rechner:port/mp?raum=CODE&name=NAME
// Gleiche Nachrichten wie später der Cloudflare-Vermittler (werkzeug/cloudflare-worker.js):
//  Server → Spieler: {typ:"hallo", id, leute:[{id,name}]}, {typ:"da", id, name}, {typ:"weg", id}, sonst {von:id, ...}
//  Spieler → Server: {an:id oder "alle", ...} (ohne an geht es an alle anderen)
const crypto=require("crypto");
const rooms=new Map();let nextId=1;
const MAX=32*1024*1024;

function frame(text){const d=Buffer.from(text),n=d.length;let h;
 if(n<126)h=Buffer.from([0x81,n]);else if(n<65536){h=Buffer.alloc(4);h[0]=0x81;h[1]=126;h.writeUInt16BE(n,2)}else{h=Buffer.alloc(10);h[0]=0x81;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}
 return Buffer.concat([h,d])}

// Konten unter /konto wie bei Cloudflare (Regeln in werkzeug/konto.mjs), hier nur zum Testen: nach dem Beenden sind sie weg
const KONTEN=new Map(),KNEU=[];
async function kontoFrage(q,r){const M=await import("./werkzeug/konto.mjs"),aus=(...x)=>{r.writeHead(200,{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"});r.end(Buffer.from(M.packe(...x)))};
 if(q.method!=="POST"){r.writeHead(200,{"Content-Type":"text/plain; charset=utf-8"});return r.end("Konten bereit")}
 const T=[];let n=0;for await(const c of q){n+=c.length;if(n>M.MAXBYTES+5000)return aus({fehler:"gross"});T.push(c)}
 const a=M.lies(new Uint8Array(Buffer.concat(T)));if(!a)return aus({fehler:"was"});if(!M.nameOk(a.o.name))return aus({fehler:a.o.was==="neu"?"name":"falsch"});if(a.o.was==="neu"&&!M.neuErlaubt(KNEU))return aus({fehler:"vielneu"});
 const k=M.kontoName(a.o.name);if(!KONTEN.has(k))KONTEN.set(k,{m:new Map(),kette:Promise.resolve()});const K=KONTEN.get(k),m=K.m,st={get:async x=>structuredClone(m.get(x)),put:async(x,v)=>{m.set(x,structuredClone(v))},delete:async x=>m.delete(x),deleteAll:async()=>m.clear()};
 const lauf=K.kette.then(()=>M.konto(st,a.o,a.daten));K.kette=lauf.catch(()=>{});aus(...await lauf)}

function attach(server){
 server.on("upgrade",(q,sock)=>{
  const u=new URL(q.url,"http://x");if(u.pathname!=="/mp"||!q.headers["sec-websocket-key"]){sock.destroy();return}
  const room=(u.searchParams.get("raum")||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,12),name=(u.searchParams.get("name")||"Spieler").slice(0,24);
  if(!room){sock.destroy();return}
  const accept=crypto.createHash("sha1").update(q.headers["sec-websocket-key"]+"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
  sock.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "+accept+"\r\n\r\n");
  sock.setNoDelay(true);
  const me={id:nextId++,name,sock,buf:Buffer.alloc(0),parts:[]};
  if(!rooms.has(room))rooms.set(room,new Set());const R=rooms.get(room);
  const send=(p,o)=>{if(!p.sock.destroyed)p.sock.write(frame(JSON.stringify(o)))};
  send(me,{typ:"hallo",id:me.id,leute:[...R].map(p=>({id:p.id,name:p.name}))});
  for(const p of R)send(p,{typ:"da",id:me.id,name});
  R.add(me);
  const bye=()=>{if(!R.delete(me))return;for(const p of R)send(p,{typ:"weg",id:me.id});if(!R.size)rooms.delete(room)};
  const got=text=>{let o;try{o=JSON.parse(text)}catch{return}if(!o||typeof o!=="object")return;const to=o.an;delete o.an;o.von=me.id;const out=frame(JSON.stringify(o));
   for(const p of R)if(p!==me&&(to==null||to==="alle"||to===p.id)&&!p.sock.destroyed)p.sock.write(out)};
  sock.on("data",chunk=>{me.buf=Buffer.concat([me.buf,chunk]);
   while(me.buf.length>=2){const b=me.buf,op=b[0]&15,fin=b[0]&128,masked=b[1]&128;let n=b[1]&127,at=2;
    if(n===126){if(b.length<4)return;n=b.readUInt16BE(2);at=4}else if(n===127){if(b.length<10)return;n=Number(b.readBigUInt64BE(2));at=10}
    if(n>MAX){sock.destroy();return}
    const need=at+(masked?4:0)+n;if(b.length<need)return;
    let data=b.subarray(at+(masked?4:0),need);if(masked){const m=b.subarray(at,at+4);data=Buffer.from(data);for(let i=0;i<data.length;i++)data[i]^=m[i&3]}
    me.buf=b.subarray(need);
    if(op===8){sock.end(Buffer.from([0x88,0]));bye();return}
    if(op===9){sock.write(Buffer.concat([Buffer.from([0x8A,data.length]),data]));continue}
    if(op===1||op===0){me.parts.push(data);if(fin){const t=Buffer.concat(me.parts).toString();me.parts=[];got(t)}}
   }});
  sock.on("close",bye);sock.on("error",bye);
 })}
module.exports={attach,rooms,kontoFrage};
