// Gemeinsamer Zustand der Oberfläche und Speichern
const $=i=>document.getElementById(i),f=n=>Math.round(n).toLocaleString("de-DE"),calm=matchMedia("(prefers-reduced-motion:reduce)");
const MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"],date=t=>{t=Math.floor(t)+60;return`${t%30+1}. ${MON[(t/30|0)%12]}`};
// mode: Blatt zeigt Stadt (view), Schiff oder Kontorbuch; part: Handelspartner im Markt ("s<id>", "k" oder "x<id>" zum Umladen)
let cur=0,target=1,mode="town",tab="markt",q=5,speed=.1,last=.1,dirty=true,saved=null,down=false,draft={},day=-1,sheet=false,view=-1,mark=null,pv=null,part="",enc=[];
// Gerät: Finger (Handy, Tablet) oder Maus. Texte mit {{Handy|PC}} wählen den passenden Teil
const TOUCH=matchMedia("(pointer:coarse)").matches,dv=s=>String(s).replace(/\{\{([^|}]*)\|([^}]*)\}\}/g,(_,a,b)=>TOUCH?a:b);
const ship=()=>S.ships[cur]||S.ships[cur=0];
// Mehrspieler: der Gastgeber speichert getrennt (kenilzia-mp), der Gast speichert nichts
const save=()=>{if(typeof MP!=="undefined"&&MP.on&&!MP.host)return;saved=JSON.stringify(S);try{localStorage.setItem(typeof MP!=="undefined"&&MP.on?"kenilzia-mp":"kenilzia",saved)}catch{}};
// Drei Sicherungsplätze für den Spielstand
const slotInfo=i=>{try{const x=localStorage.getItem("kenilzia-"+i);if(!x)return"";const o=JSON.parse(x);return`${date(o.t)} ${year(o.t)}, ${Math.round(o.gold).toLocaleString("de-DE")} Taler`}catch{return""}};
const saveSlot=i=>{try{localStorage.setItem("kenilzia-"+i,JSON.stringify(S));return true}catch{return false}};
const loadSlot=i=>{try{const o=JSON.parse(localStorage.getItem("kenilzia-"+i));if(!o)return false;resetDesk();upgrade(o);cur=0;part="";enc=[];draft={};save();return true}catch{return false}};
// Spielstand-Code: der Stand gepackt als Text, um auf einem anderen Gerät weiterzuspielen (KZ1 = deflate, KZ0 = ungepackt)
const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const unb64=t=>Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const squeeze=async(d,z)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(z)).arrayBuffer());
async function packState(){const j=JSON.stringify(S,(k,v)=>typeof v==="number"&&!Number.isInteger(v)?Math.round(v*1e3)/1e3:v);
 if(window.CompressionStream)try{return"KZ1."+b64(await squeeze(j,new CompressionStream("deflate-raw")))}catch{}
 return"KZ0."+b64(new TextEncoder().encode(j))}
async function unpackState(x){x=String(x||"").trim();let j=x;
 if(x[0]!=="{"){const m=x.replace(/\s+/g,"").match(/KZ([01])\.([A-Za-z0-9_-]+)/);if(!m)return null;
  try{const u=unb64(m[2]);j=new TextDecoder().decode(m[1]==="1"?await squeeze(u,new DecompressionStream("deflate-raw")):u)}catch{return null}}
 try{const o=JSON.parse(j);return o?.v===3&&o.world===2&&Array.isArray(o.ships)&&o.ships.length?o:null}catch{return null}}

// Größe der Schiffe auf der Seekarte (1 = früher)
const SHIPK=.7;

function weekBackup(){
 try{
  const prev=localStorage.getItem("kenilzia-4");
  if(prev&&JSON.parse(prev).t===S.t)return;
  if(prev)localStorage.setItem("kenilzia-5",prev);
  if(!saveSlot(4))throw Error()
 }catch{toast("Kein Platz für die Wochensicherung. Spielstand als Code sichern.")}
}
