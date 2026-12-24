// Gemeinsamer Zustand der Oberfläche und Speichern
const $=i=>document.getElementById(i),f=n=>Math.round(n).toLocaleString("de-DE"),calm=matchMedia("(prefers-reduced-motion:reduce)");
const MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"],date=t=>{t=Math.floor(t)+60;return`${t%30+1}. ${MON[(t/30|0)%12]}`};
// mode: Blatt zeigt Stadt (view), Schiff oder Kontorbuch; part: Handelspartner im Markt ("s<id>", "k" oder "x<id>" zum Umladen)
let cur=0,target=1,mode="town",tab="markt",q=5,speed=.1,last=.1,dirty=true,saved=null,down=false,draft={},day=-1,sheet=false,view=-1,mark=null,pv=null,part="",enc=[];
// Gerät: Finger (Handy, Tablet) oder Maus. Texte mit {{Handy|PC}} wählen den passenden Teil
const TOUCH=matchMedia("(pointer:coarse)").matches,dv=s=>String(s).replace(/\{\{([^|}]*)\|([^}]*)\}\}/g,(_,a,b)=>TOUCH?a:b).replace(/\[taste:(\w+)\]/g,(_,k)=>tasteN(k));
/* Tasten der Karte, umstellbar in den Einstellungen. Geändertes merkt sich der Browser in kz-tasten: {Aktion: [Code, Name]}. In Texten steht [taste:Aktion] */
const TASTEN=[["tempo","Pause und zurück zum Tempo, im Mehrspieler auch Mitgehen","KeyB"],["pause","Pause und weiter","Space"],["t1","Tempo 1×","Digit1"],["t2","Tempo 5×","Digit2"],["t3","Tempo 50×","Digit3"],["raffer","Zeitraffer an und aus","F12"],["karte","Ganze See zeigen","KeyM"],["buch","Kontorbuch","KeyK"]];
let TASTE={};try{TASTE=JSON.parse(localStorage.getItem("kz-tasten"))||{}}catch{}
const tasteC=k=>TASTE[k]?.[0]||TASTEN.find(x=>x[0]===k)[2],tasteN=k=>TASTE[k]?.[1]||({Space:"Leertaste"})[tasteC(k)]||tasteC(k).replace(/^(Key|Digit)/,"");
// Liegt die neue Taste schon auf einer anderen Aktion, tauschen die beiden
function tasteSetz(k,c,n){const alt=[tasteC(k),tasteN(k)],b=TASTEN.find(x=>x[0]!==k&&tasteC(x[0])===c)?.[0];TASTE[k]=[c,n];if(b)TASTE[b]=alt;try{localStorage.setItem("kz-tasten",JSON.stringify(TASTE))}catch{}return b}
// Handy: Aufgaben und Fahrten stecken in Laden am linken Rand. Zu bleibt nur eine schmale Lasche. Gemerkt je Gerät in kz-lade: {q: Aufgaben auf, f: Fahrten auf, t: gezeigter Teil der Aufgaben}
const HANDYQ=matchMedia("(max-width:799px),(pointer:coarse)");
let LADE={};try{LADE=JSON.parse(localStorage.getItem("kz-lade"))||{}}catch{}
const ladeAuf=k=>!HANDYQ.matches||!!LADE[k];
function ladeSetz(k,v){LADE[k]=v;try{localStorage.setItem("kz-lade",JSON.stringify(LADE))}catch{}}
// cur = -1: kein Schiff gewählt (Esc). ship() liefert dann das zuletzt gewählte, damit Blätter und Märkte weiter etwas zum Zeigen haben
let vorher=0;
const ship=()=>S.ships[cur]||(cur<0?S.ships[vorher]||S.ships[0]:S.ships[cur=0]);
// Schiff wählen, das man angetippt hat: Fährt es im Konvoi, ist immer das Führungsschiff gemeint
const waehle=i=>{cur=S.ships.indexOf(convLead(S.ships[i]))};
const abwahl=()=>{mehrAus();if(cur>=0){vorher=cur;cur=-1}};
const ohneWahl=()=>{if(cur>=0)return false;toast("Kein Schiff gewählt. Wähle erst eins, auf der Karte oder unten in der Leiste.");return true};
// Mehrere Spiele: Liste in localStorage kz-spiele [{id,key,art,name,mit,info}], art "allein", "koop" oder "zwei".
// Das erste Einzelspiel liegt wie früher unter "kenilzia", das erste Mehrspieler-Spiel unter "kenilzia-mp", neue unter "kenilzia-g<id>".
// Welches Einzelspiel läuft: kz-aktiv. Im Mehrspieler speichert der Gastgeber unter MP.key, der Gast speichert nichts.
let GL=null;
function games(){if(GL)return GL;let a;try{a=JSON.parse(localStorage.getItem("kz-spiele"))}catch{}
 if(!Array.isArray(a)){a=[{id:1,key:"kenilzia",art:"allein",name:"Mein Spiel"}];try{const m=localStorage.getItem("kenilzia-mp");if(m)a.push({id:2,key:"kenilzia-mp",art:JSON.parse(m).fams?"zwei":"koop",name:"Mehrspieler"})}catch{}}
 GL=a;gamesSet();return a}
const gamesSet=()=>{try{localStorage.setItem("kz-spiele",JSON.stringify(GL))}catch{}};
const gameAct=()=>{let id=0;try{id=+(localStorage.getItem("kz-aktiv")||0)}catch{}const a=games();return a.find(g=>g.id===id&&g.art==="allein")||a.find(g=>g.art==="allein")||{key:"kenilzia"}};
function gameNew(art,name){const a=games(),id=Math.max(0,...a.map(g=>g.id))+1,g={id,key:"kenilzia-g"+id,art,name:String(name||"Spiel "+id).slice(0,30)};a.push(g);gamesSet();return g}
function gameDel(id){const a=games(),g=a.find(x=>x.id===id);if(!g)return;try{localStorage.removeItem(g.key)}catch{}GL=a.filter(x=>x!==g);if(!GL.some(x=>x.art==="allein"))GL.push({id:Math.max(0,...a.map(x=>x.id))+1,key:"kenilzia-g"+(Math.max(0,...a.map(x=>x.id))+1),art:"allein",name:"Mein Spiel"});gamesSet()}
// Kurzbeschreibung eines Spielstands. Das Vermögen steht als letzter Tageswert in hist, so geht es auch bei alten und fremden Ständen
const gameInfo=o=>{if(!o)return"";const w=o.hist?.at?.(-1)?.[1];return`${date(o.t)} ${year(o.t)}, ${f(o.gold)} Taler${w!=null?` · Vermögen ${f(w)}`:""}`};
let saveWarn=0,saveVon=null;
const save=()=>{const mp=typeof MP!=="undefined"&&MP.on;if(mp&&!MP.host)return;saved=JSON.stringify(S);const key=mp?MP.key||"kenilzia-mp":gameAct().key;
 try{localStorage.setItem(key,saved)}catch{if(Date.now()-saveWarn>6e4){saveWarn=Date.now();toast("Der Speicher ist voll: Lösch ein altes Spiel (Einstellungen → Deine Spiele).")}return}
 saveVon=mp?null:[S,key];const g=games().find(x=>x.key===key),i=gameInfo(S);if(g&&g.info!==i){g.info=i;gamesSet()}};
// Beim Schließen und Wegwischen noch einmal speichern. Nur wenn hier wirklich noch dasselbe Spiel läuft und kein anderer Tab, Spielwechsel oder Mehrspieler dazwischenkam
const saveWeg=()=>{try{if(saveVon&&saveVon[0]===S&&!MP.on&&gameAct().key===saveVon[1]&&localStorage.getItem(saveVon[1])===saved)save()}catch{}};
// Drei Sicherungsplätze für den Spielstand
const slotInfo=i=>{try{const x=localStorage.getItem("kenilzia-"+i);if(!x)return"";return gameInfo(JSON.parse(x))}catch{return""}};
const saveSlot=i=>{try{localStorage.setItem("kenilzia-"+i,JSON.stringify(S));return true}catch{return false}};
const loadSlot=i=>{try{const o=JSON.parse(localStorage.getItem("kenilzia-"+i));if(!o)return false;resetDesk();upgrade(o);cur=0;part="";enc=[];draft={};save();return true}catch{return false}};
// Spielstand-Code: der Stand gepackt als Text, um auf einem anderen Gerät weiterzuspielen (KZ1 = deflate, KZ0 = ungepackt)
const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const unb64=t=>Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const squeeze=async(d,z)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(z)).arrayBuffer());
async function packState(){const j=JSON.stringify(S,(k,v)=>typeof v==="number"&&!Number.isInteger(v)?Math.round(v*1e3)/1e3:v);
 if(window.CompressionStream)try{return"KZ1."+b64(await squeeze(j,new CompressionStream("deflate-raw")))}catch{}
 return"KZ0."+b64(new TextEncoder().encode(j))}
// Beginnt wie ein Code, lässt sich aber nicht ganz auspacken: unterwegs abgeschnitten (Notiz-Apps kürzen lange Texte)
const codeCut=x=>/KZ[01]\.[A-Za-z0-9_-]{200}/.test(String(x||"").replace(/\s+/g,""));
async function unpackState(x){x=String(x||"").trim();let j=x;
 if(x[0]!=="{"){const m=x.replace(/\s+/g,"").match(/KZ([01])\.([A-Za-z0-9_-]+)/);if(!m)return null;
  try{const u=unb64(m[2]);j=new TextDecoder().decode(m[1]==="1"?await squeeze(u,new DecompressionStream("deflate-raw")):u)}catch{return null}}
 try{const o=JSON.parse(j);return o?.v===3&&o.world===2&&Array.isArray(o.ships)&&o.ships.length?o:null}catch{return null}}

// Größe der Schiffe auf der Seekarte (1 = früher)
const SHIPK=.56,SHIPM=SHIPK/.7;

function weekBackup(){
 try{
  const prev=localStorage.getItem("kenilzia-4");
  if(prev&&JSON.parse(prev).t===S.t)return;
  if(prev)localStorage.setItem("kenilzia-5",prev);
  if(!saveSlot(4))throw Error()
 }catch{toast("Kein Platz für die Wochensicherung. Spielstand als Code sichern.")}
}
