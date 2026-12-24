// Bedienelemente selbst anordnen: in den Einstellungen „Bedienelemente anpassen“, dann ziehen und speichern.
// Gespeichert wird nur eine Verschiebung je Element (CSS translate), getrennt für Handy und PC.
const LAYEL=[["purse","Taler"],["rcol","Tempo, Aufgaben und Glocke"],["quests","Aufgaben"],["minibox","Übersichtskarte"],["dock","Flotte und Handeln"],["wind","Wind"],["tleave","Seekarte-Knopf"],["karten","Fahrten und Belohnungen"]],LAYTAB={qtab:"quests",ftab:"karten"};
const layKey=()=>"bk-lay-"+(matchMedia("(pointer:coarse)").matches?"handy":"pc");
let layOn=false,layDrag=null,layTmp={};
const layGet=()=>{try{return JSON.parse(localStorage.getItem(layKey())||"{}")}catch{return{}}};
function layApply(o=layGet()){for(const[id]of LAYEL){const e=$(id);if(!e)continue;const v=o[id];e.style.translate=v?`${v[0]}px ${v[1]}px`:""}
 for(const id in LAYTAB){const v=o[LAYTAB[id]];$(id).style.translate=v?`0 ${v[1]}px`:""}}
// Mit CSS zoom wird translate mitskaliert: Faktor einmal messen, damit das Element dem Finger folgt
function layScale(e){const old=e.style.translate,a=e.getBoundingClientRect().x;e.style.translate="100px 0";const b=e.getBoundingClientRect().x;e.style.translate=old;return Math.abs(b-a)>1?(b-a)/100:1}
function layEdit(on){layOn=on;document.body.classList.toggle("layedit",on);let bar=$("laybar");
 if(on){layTmp=layGet();if(!bar){bar=document.createElement("div");bar.id="laybar";document.body.append(bar)}
  bar.hidden=false;bar.innerHTML=`<span>Ziehe die Bedienelemente an ihren Platz.</span><button data-lay="ok">Speichern</button><button data-lay="reset">Zurücksetzen</button><button data-lay="no">Abbrechen</button>`;
  bar.onclick=e=>{const k=e.target.closest("[data-lay]")?.dataset.lay;if(!k)return;
   if(k==="ok"){try{localStorage.setItem(layKey(),JSON.stringify(layTmp))}catch{}layEdit(false);toast("Anordnung gespeichert")}
   if(k==="reset"){layTmp={};layApply(layTmp);toast("Alles wieder an der Grundposition")}
   if(k==="no"){layEdit(false);layApply()}}}
 else if(bar)bar.hidden=true}
const layFind=t=>{const l=t.closest?.(".lasche");if(l)return l;for(const[id]of LAYEL){const e=$(id);if(e&&e.contains(t)&&!e.hidden&&e.offsetParent!==null)return e}return null};
document.addEventListener("pointerdown",e=>{if(!layOn||e.target.closest("#laybar"))return;const el=layFind(e.target);e.preventDefault();e.stopPropagation();if(!el)return;
 const key=LAYTAB[el.id]||el.id,v=layTmp[key]||[0,0];layDrag={el,key,id:e.pointerId,x:e.clientX,y:e.clientY,v,k:layScale(el)}},true);
document.addEventListener("pointermove",e=>{if(!layDrag||e.pointerId!==layDrag.id)return;e.preventDefault();e.stopPropagation();const d=layDrag;
 const tab=d.key!==d.el.id;let nx=tab?d.v[0]:d.v[0]+(e.clientX-d.x)/d.k,ny=d.v[1]+(e.clientY-d.y)/d.k;layTmp[d.key]=[nx,ny];layApply(layTmp);
 // nicht aus dem Bild schieben
 const r=d.el.getBoundingClientRect();if(r.left<0&&!tab)nx-=r.left/d.k;if(r.top<0)ny-=r.top/d.k;if(r.right>innerWidth)nx-=(r.right-innerWidth)/d.k;if(r.bottom>innerHeight)ny-=(r.bottom-innerHeight)/d.k;
 layTmp[d.key]=[Math.round(nx),Math.round(ny)];layApply(layTmp)},true);
document.addEventListener("pointerup",e=>{if(!layDrag||e.pointerId!==layDrag.id)return;e.stopPropagation();layDrag=null},true);
document.addEventListener("click",e=>{if(layOn&&!e.target.closest("#laybar")){e.preventDefault();e.stopPropagation()}},true);
layApply();
