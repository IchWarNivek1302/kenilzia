// Konten mit Spielständen: gleiche Regeln für Cloudflare (cloudflare-worker.js, Objekt `Konto`) und den Testserver (vermittler.js).
// Anfrage: POST /konto, Körper = eine Zeile JSON {was,name,…}, danach „\n“ und bei „hoch“ der gepackte Spielstand als Bytes.
// Antwort genauso: eine Zeile JSON {ok:1,…} oder {fehler:"…"}, bei „hol“ danach der Spielstand.
// Das Passwort kommt nie hier an: Der Browser rechnet daraus einen Schlüssel (PBKDF2), hier liegt nur dessen Prüfsumme mit eigenem Salz.
export const MAXSPIEL=12,MAXALT=5,MAXBYTES=1500000,HALBTAG=432e5;
const FEHL=8,SPERRE=15*60e3,NEUPROSTD=10;
const enc=new TextEncoder(),hex=u=>[...new Uint8Array(u)].map(b=>b.toString(16).padStart(2,"0")).join("");
const sha=async t=>hex(await crypto.subtle.digest("SHA-256",enc.encode(t))),zufall=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const gleich=(a,b)=>{if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
export const kontoName=n=>String(n||"").normalize("NFC").trim().replace(/\s+/g," ").toLowerCase();
export const nameOk=n=>/^[a-z0-9äöüß][a-z0-9äöüß _-]{1,18}[a-z0-9äöüß]$/.test(kontoName(n));
// Notfall-Code: 16 Zeichen ohne leicht verwechselbare (0/O, 1/I/L)
const ZEI="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const notCode=()=>{let s="";while(s.length<16){const b=crypto.getRandomValues(new Uint8Array(1))[0];if(b<248)s+=ZEI[b%31]}return s};
const notRein=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
export function lies(u8){const i=u8.indexOf(10),kopf=i<0?u8:u8.subarray(0,i);let o;try{o=JSON.parse(new TextDecoder().decode(kopf))}catch{return null}
 return o&&typeof o==="object"&&!Array.isArray(o)?{o,daten:i<0?new Uint8Array(0):u8.slice(i+1)}:null}
export function packe(o,daten){const k=enc.encode(JSON.stringify(o)+"\n");if(!daten)return k;const r=new Uint8Array(k.length+daten.length);r.set(k);r.set(daten,k.length);return r}
const text=(x,n)=>String(x??"").slice(0,n),zahl=x=>Number.isFinite(+x)?+x:0;
const info=m=>({t:zahl(m?.t),w:Math.round(zahl(m?.w)),tx:text(m?.tx,120),name:text(m?.name,30),ger:text(m?.ger,20),gid:text(m?.gid,24),h:text(m?.h,24),z:m?.z?1:0});

// Wie viele neue Konten von einer Adresse je Stunde (nur im Arbeitsspeicher, wird nicht gespeichert)
export function neuErlaubt(L,jetzt=Date.now()){while(L.length&&jetzt-L[0]>36e5)L.shift();if(L.length>=NEUPROSTD)return false;L.push(jetzt);return true}

// st: Ablage eines Kontos mit get(k), put(k,v), delete(k), deleteAll(). Schlüssel: "k" Konto, "l" Liste der Spiele, "s:<id>" Stand, "s:<id>:<nr>" ältere Stände
export async function konto(st,o,daten,jetzt=Date.now()){
 const K=await st.get("k"),nein=(fehler,x)=>[{fehler,...x}];
 const neuZeichen=async k=>{const z=zufall(32);k.zei=[{h:await sha(z),at:jetzt},...(k.zei||[])].slice(0,10);return z};
 const setzPw=async(k,pw)=>{k.salz=zufall(16);k.pw=await sha(k.salz+pw)},setzNot=async k=>{const c=notCode();k.not=await sha(k.salzn+c);return c.match(/.{4}/g).join("-")};
 const pwOk=pw=>/^[0-9a-f]{64}$/.test(pw||"");
 if(o.was==="neu"){
  if(!nameOk(o.name))return nein("name");if(!pwOk(o.pw))return nein("pw");if(K)return nein("vergeben");
  const k={name:text(String(o.name).trim().replace(/\s+/g," "),20),at:jetzt,salzn:zufall(16),fehl:0,bis:0};await setzPw(k,o.pw);const code=await setzNot(k),zeichen=await neuZeichen(k);
  await st.put("k",k);await st.put("l",[]);return[{ok:1,name:k.name,zeichen,code}]}
 // Anmelden, Notfall-Code: nach acht Fehlern eine Viertelstunde Pause. Angemeldete Geräte merken davon nichts
 if(o.was==="an"||o.was==="not"){
  if(!K)return nein("falsch");if(K.bis>jetzt)return nein("warten",{min:Math.ceil((K.bis-jetzt)/6e4)});
  const recht=o.was==="an"?gleich(K.pw,await sha(K.salz+text(o.pw,64))):gleich(K.not,await sha(K.salzn+notRein(o.code)));
  if(!recht){if(++K.fehl>=FEHL){K.fehl=0;K.bis=jetzt+SPERRE}await st.put("k",K);return nein("falsch")}
  let code;if(o.was==="not"){if(!pwOk(o.pw))return nein("pw");K.zei=[];await setzPw(K,o.pw);code=await setzNot(K)}
  K.fehl=0;K.bis=0;const zeichen=await neuZeichen(K);await st.put("k",K);return[{ok:1,name:K.name,zeichen,code,spiele:await st.get("l")||[]}]}
 // Alles Weitere nur mit gültigem Anmeldezeichen
 const h=await sha(text(o.zeichen,64)),z=K?.zei?.find(x=>gleich(x.h,h));if(!z)return nein("abgemeldet");
 if(jetzt-z.at>864e5){z.at=jetzt;await st.put("k",K)}
 const L=await st.get("l")||[],g=L.find(x=>x.id===o.id);
 if(o.was==="liste")return[{ok:1,name:K.name,spiele:L}];
 if(o.was==="ab"){K.zei=K.zei.filter(x=>x!==z);await st.put("k",K);return[{ok:1}]}
 if(o.was==="loeschen"){if(K.bis>jetzt)return nein("warten",{min:Math.ceil((K.bis-jetzt)/6e4)});if(!gleich(K.pw,await sha(K.salz+text(o.pw,64)))){if(++K.fehl>=FEHL){K.fehl=0;K.bis=jetzt+SPERRE}await st.put("k",K);return nein("falsch")}await st.deleteAll();return[{ok:1}]}
 if(o.was==="hoch"){
  if(!daten.length||daten.length>MAXBYTES)return nein("gross");const m=info(o.meta);
  // Neues Spiel: Kennung vom Gerät, nr 0. Ging nur die Antwort verloren, gibt es das Spiel schon und es entsteht kein zweites
  if(!g&&o.nr===0){if(!/^[0-9a-f]{12}$/.test(o.id||""))return nein("was");if(L.length>=MAXSPIEL)return nein("voll");const n={id:o.id,nr:1,at:jetzt,...m,von:{[m.gid]:m.h},alt:[]};await st.put("s:"+n.id,daten);L.push(n);await st.put("l",L);return[{ok:1,spiel:n}]}
  if(!g)return nein("weg");
  // alt: nur als älteren Stand ablegen (der Spieler hat sich für den anderen entschieden), eigene Nummern unter null
  if(o.alt){g.az=(g.az||0)+1;await st.put(`s:${g.id}:${-g.az}`,daten);g.alt.unshift({nr:-g.az,at:jetzt,t:m.t,w:m.w,tx:m.tx,ger:m.ger,z:m.z});for(const a of g.alt.splice(MAXALT))await st.delete(`s:${g.id}:${a.nr}`);await st.put("l",L);return[{ok:1,spiel:g}]}
  // nr = Stand, auf dem dieses Gerät aufbaut. Passt sie nicht, hat ein anderes Gerät inzwischen gespeichert: Der Spieler entscheidet
  // (es sei denn, der letzte Stand kam von diesem Gerät selbst und nur die Antwort ging verloren)
  if(o.nr!==g.nr&&g.gid!==m.gid)return nein("neuer",{spiel:g});
  // Ältere Stände: beim Wechsel des Geräts, bei einem Sprung zurück und sonst alle zwölf Stunden
  if(g.gid!==m.gid||m.t<g.t||jetzt-(g.sich||0)>HALBTAG){const v=await st.get("s:"+g.id);if(v){await st.put(`s:${g.id}:${g.nr}`,v);g.alt.unshift({nr:g.nr,at:g.at,t:g.t,w:g.w,tx:g.tx,ger:g.ger,z:g.z});g.sich=jetzt;for(const a of g.alt.splice(MAXALT))await st.delete(`s:${g.id}:${a.nr}`)}}
  await st.put("s:"+g.id,daten);Object.assign(g,m,{nr:g.nr+1,at:jetzt});const von=Object.entries({...g.von,[m.gid]:m.h});g.von=Object.fromEntries(von.slice(-10));await st.put("l",L);return[{ok:1,spiel:g}]}
 if(!g)return nein("weg");
 if(o.was==="hol"){const a=o.alt==null?g:g.alt.find(x=>x.nr===o.alt),v=a&&await st.get(o.alt==null?"s:"+g.id:`s:${g.id}:${a.nr}`);return v?[{ok:1,spiel:g,z:a.z},v]:nein("weg")}
 if(o.was==="weg"){await st.delete("s:"+g.id);for(const a of g.alt)await st.delete(`s:${g.id}:${a.nr}`);const R=L.filter(x=>x!==g);await st.put("l",R);return[{ok:1,spiele:R}]}
 return nein("was")
}
