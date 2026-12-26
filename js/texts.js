// Textbausteine, Meldungen, Infokarte
/* Texte */
const pr=(a,b)=>`aria-pressed="${a===b}"`,tage=n=>`${n} ${n===1?"Tag":"Tage"}`;
const blow=(w,s,d=0)=>{const k=(w.len-d)/(SPEED*s.spd)/(sailT(w,s.spd,d)||1);return k>1.1?"Rückenwind":k<.9?"Gegenwind":"Seitenwind"};
const trip=(w,s,d=0)=>`${tage(etaW(w,eff(s),d))}, ${blow(w,s,d)}`;
const flag=t=>{if(!knownOk(t))return'<span class="urg stable">Kein aktueller Bedarf bekannt</span>';const u=knownUrg(t);return u?`<span class="urg ${u.d>0?"want":""}">${ico(u.g)}${u.d>0?"Dringend gesucht: ":"Überschuss: "}${G[u.g][0]}</span>`:'<span class="urg stable">Kein dringender Bedarf oder Überschuss</span>'};
// Woher das Wissen über eine Stadt kommt, und deutlich, was ohne Informanten fehlt
function infoNote(t){if(infoLive(t))return`<small class="infn live">${S.inf.includes(t)?"Dein Informant meldet jeden Tag Preise, Lager und Bedarf.":S.kon[t]?"Dein Kontor meldet jeden Tag Preise, Lager und Bedarf.":t===HOME?"Deine Heimat: Hier erfährst du Preise, Lager und Bedarf jeden Tag.":"Dein Schiff liegt im Hafen: Preise und Bedarf sind aktuell."}</small>`;
 const k=S.known[t],left=k?KNOWDAYS-Math.floor(S.t-k.d):0,head=`<b>Kein Informant in ${T[t][0]} angeheuert</b>`;
 return knownOk(t)?`<small class="infn">${head}: Daher keine Live-Infos, was gerade knapp ist oder zu viel da ist. Du kennst nur den Stand vom ${date(k.d)}, in ${left} ${left===1?"Tag":"Tagen"} hast du ihn vergessen.</small>`
  :`<small class="infn none">${head}: Daher keine Infos über Preise, Lager und Bedarf. Dein letzter Stand ist über ${KNOWDAYS} Tage alt und vergessen. Fahr hin, dort kannst du auch einen Informanten anheuern.</small>`}
const rows=(a,p)=>a.map(g=>`<div class="pl"><span>${ico(g)}${G[g][0]}</span><b>${p[g]}</b></div>`).join("");
// Zustand eines Schiffs: [Wort, Farbklasse, Farbe]. hpTief: der schlechteste Rumpf im Konvoi
// Farben wie auf alten Handschriften: Grünspan, Ocker, Mennige, Krapprot
const hpSt=h=>h>=90?["Planken heil","gut","#6f9a55"]:h>=60?["leicht beschädigt","mit","#d6a033"]:h>=40?["leckgeschlagen","mit","#cf762b"]:h>=15?["schwer leckgeschlagen","bad","#b5372a"]:["kaum noch seetüchtig","bad","#b5372a"];
const hpTief=v=>Math.min(...members(v).map(x=>x.hp??100)),HPZEIG=90;
// Rauch in fünf Stufen: 0 heil, 1 ab 80 % ein Hauch, 2 ab 60 %, 3 ab 40 % viel, 4 ab 20 % kurz vorm Sinken (dazu Schlagseite und Glut)
const hpStufe=h=>h>80?0:h>60?1:h>40?2:h>20?3:4;
// Je Stufe: Wölkchen, Größe, Deckkraft, Farbe, Steighöhe
const RAUCHST=[null,[3,4.5,.26,"#8d8883",34],[5,6,.4,"#6d6863",44],[8,7.5,.55,"#46413d",56],[11,9.5,.72,"#221e1b",68]];
// Derselbe Balken als Bild für Seekarte und Hafen: Holz mit Maserung, fünf Planken, genietete Eisenbeschläge. Je volles Prozent einmal gemalt
const HPBILD={},HPBR=6.2;
function hpBild(h){h=Math.round(clamp(h,0,100));if(HPBILD[h])return HPBILD[h];const c=document.createElement("canvas"),W=c.width=310,H=c.height=50,x=c.getContext("2d"),lg=(a,b,...f)=>{const g=x.createLinearGradient(0,a,0,b);f.forEach((q,i)=>g.addColorStop(i/(f.length-1),q));return g};
 const e=26,y0=6,y1=H-8,i0=11,i1=H-13,L=W-2*e,w=L*h/100;
 x.shadowColor="#000a";x.shadowBlur=5;x.shadowOffsetY=3;x.fillStyle=lg(y0,y1,"#5a3a1e","#38210f","#1d1007");x.fillRect(8,y0,W-16,y1-y0);x.shadowColor="transparent";
 x.fillStyle=lg(i0,i1,"#120903","#2b190c","#1a0e06");x.fillRect(e,i0,L,i1-i0);
 x.save();x.beginPath();x.rect(e,i0,w,i1-i0);x.clip();x.fillStyle=hpSt(h)[2];x.fillRect(e,i0,w,i1-i0);x.lineWidth=1.3;
 for(let j=0;j<7;j++){const y=i0+2+j*3.7;x.strokeStyle=j%2?"#2a180c4d":"#ffe9b82e";x.beginPath();x.moveTo(e,y);for(let q=0;q<=L;q+=14)x.lineTo(e+q,y+Math.sin(q*.05+j*2.3)*1.5);x.stroke()}
 x.fillStyle=lg(i0,i1,"#ffffff5e","#ffffff14","#0000001a","#0000008c");x.fillRect(e,i0,w,i1-i0);x.restore();
 for(let j=1;j<5;j++){const q=e+L*j/5;x.fillStyle="#170c05";x.fillRect(q-2,i0,3.4,i1-i0);x.fillStyle="#f3d9a055";x.fillRect(q+1.4,i0,1.4,i1-i0)}
 for(const q of[3,W-e-1]){x.shadowColor="#000b";x.shadowBlur=4;x.shadowOffsetY=2;x.fillStyle=lg(2,H-4,"#8d857c","#5a544d","#38332e","#211d19");x.beginPath();x.roundRect(q,2,e-2,H-8,3);x.fill();x.shadowColor="transparent";x.strokeStyle="#120e0a";x.lineWidth=1.5;x.stroke();x.strokeStyle="#c9beaa66";x.beginPath();x.moveTo(q+3,4);x.lineTo(q+e-5,4);x.stroke();
  for(const y of[12,H-16]){const g=x.createRadialGradient(q+e/2-2.5,y-1.5,.5,q+e/2-1,y,5);g.addColorStop(0,"#fff3d2");g.addColorStop(.5,"#b9a67e");g.addColorStop(1,"#3b3226");x.fillStyle=g;x.beginPath();x.arc(q+e/2-1,y,4.4,0,7);x.fill()}}
 return HPBILD[h]=c}
// Gewählt: das Schiff (oder sein Konvoi) ist angeklickt oder in der Mehrfachauswahl
const istWahl=v=>cur>=0&&convLead(ship())===v||multi.has(v.id);
const hpUrl=h=>{const c=hpBild(h);return c.url??=c.toDataURL()};
const hpBar=(h,cls="")=>`<span class="hpb ${hpSt(h)[1]} ${cls}" role="img" aria-label="Zustand ${Math.round(h)} Prozent"><i style="width:${clamp(h,0,100)}%;--f:${hpSt(h)[2]}"></i></span>`;
const bar=(v,max=100,cls="")=>`<span class="bar ${cls}" role="img" aria-label="${Math.round(v/max*100)} Prozent"><i style="width:${clamp(v/max*100,0,100)}%"></i></span>`;
const repWord=r=>r<5?"unbekannt":r<15?"bekannt":r<30?"geachtet":r<50?"angesehen":r<70?"geschätzt":r<85?"verehrt":"gefeiert";
const kindOf=s=>KINDS[s.k][0];
// Kurze Meldung: klein und durchscheinend oben zwischen Geld und Tempo (Wunsch 12/2026), nie als großes Feld über der Karte. Ist dort zu wenig Platz (Blatt offen am Handy), über die ganze Breite darunter, damit sie nur zwei Zeilen braucht und den Titel frei lässt
let toastT;function toastPos(){const e=$("toast"),H=e.offsetParent?.getBoundingClientRect(),a=$("purse").getBoundingClientRect(),b=$("speed").getBoundingClientRect();if(!H)return;
 const u=["koebar","mpbar"].map($).filter(m=>m&&!m.hidden).map(m=>m.getBoundingClientRect())[0];const l=a.width&&a.top<90?a.right-H.left+6:8,r=b.width&&b.top<90?H.right-b.left+6:8,free=H.width-l-r>=200;
 e.style.left=(free?l:8)+"px";e.style.right=(free?r:8)+"px";e.style.top=(u?.width?u.bottom-H.top+4:free&&a.width?a.top-H.top:Math.max(a.bottom-H.top+4,8))+"px"}
const toast=x=>{const e=$("toast");e.innerHTML="";const i=document.createElement("span");i.textContent=x;e.append(i);toastPos();e.classList.remove("off");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.add("off"),Math.min(6000,2600+String(x).length*25))};

/* Ton: Klänge aus snd/ (mehrere Varianten je Ton), Umgebung und Musik je nach Ort */
const SNDN={"01":4,"02":2,"03":2,"04":4,"05":3,"06":3,"07":4,"08":4,"09":4,"10":4,"11":4,"12":2,"13":6,"14":3,"15":3,"16":5,"17":5,"18":2,"19":2,"20":6,"21":4,"22":5,"23":3,"24":1,"25":2,"26":3,"27":4,"28":3,"29":3,"30":3,"31":3,"32":3,"33":4,"34":3,"35":4,"36":2,"37":4,"38":2,"40":4,"46":4,"48":5,"49":4,"51":3,"57":2,"62":2,"63":3,"68":4,"70":3,"71":3,"77":2,"78":1,"79":3};
const SND={coin:"01",sell:"02",bell:"03",boom:"04",hit:"05",splash:"06",sail:"07",sink:"08",board:"09",horn:"10",up:"11",ach:"12",build:"13",click:"14",page:"15",gull:"16",storm:"17",ground:"18",mini:"23",rang:"24",xheim:"25",xweg:"26",xlos:"27",xland:"28",xschatz:"29",xfrage:"30",xmeut:"31",xeis:"32",xkors:"33",xhafen:"34",xpost:"35",gegruendet:"36",aufstieg:"37",neuhafen:"38",fest:"40",aufgabe:"46",liefer:"48",gross:"49",triumph:"51",hochzeit:"57",pirsicht:"62",seesieg:"63",stapel:"68",ladung:"70",geld:"71",spur:"79"};
const muted=()=>{try{return localStorage.getItem("bk-ton")==="0"}catch{return false}};
let VOL={fx:.5,amb:.4,mus:.01,sig:.2};try{Object.assign(VOL,JSON.parse(localStorage.getItem("kz-vol2")||"{}"))}catch{}
// Einmalig leiser starten, spätere Anpassungen und Stummschaltung behalten.
try{
 if(!localStorage.getItem("kz-mus-111")){
  VOL.mus=Math.min(VOL.mus,.01);
  localStorage.setItem("kz-vol2",JSON.stringify(VOL));
  localStorage.setItem("kz-mus-111","1")
 }
}catch{}
try{if(!localStorage.getItem("kz-mus-115")){
 VOL.mus=Math.min(1,VOL.mus+.01);
 localStorage.setItem("kz-vol2",JSON.stringify(VOL));localStorage.setItem("kz-mus-115","1")
}}catch{}
const volSave=()=>{try{localStorage.setItem("kz-vol2",JSON.stringify(VOL))}catch{}audioScene(true)};
const sndUrl=n=>`snd/t${n}_${1+Math.floor(Math.random()*(SNDN[n]||1))}.mp3`,sndLast={};
// Signale (Glocke bei Ankunft, Ablegen, Klicks) haben einen eigenen, leisen Regler
const SIGS=new Set(["bell","sail","click"]);
function sfx(k,v=1){const vv=SIGS.has(k)?VOL.sig:VOL.fx;if(muted()||!vv)return;const n=SND[k];if(!n)return;const now=performance.now();if(now-(sndLast[k]||0)<(k==="boom"?90:60))return;sndLast[k]=now;
 try{const a=new Audio(sndUrl(n));a.volume=Math.min(1,vv*v*.45);a.play().catch(()=>{})}catch{}}
// Zwei Spuren: Umgebung (wechselnde Varianten) und Musik (Schleife), sanft überblendet
const AMB={karte:"19",karteW:"78",stadt:"20",stadtW:"77",schenke:"21",fern:"20",fernW:"77",gefecht:"22"},MUS={karte:"karte",karteW:"karte",stadt:"stadt",stadtW:"stadt",schenke:"schenke",fern:"expedition",fernW:"expedition",gefecht:"gefecht"};
const track={amb:{el:null,key:""},mus:{el:null,key:""}};let audioOk=false;
function fadeTo(el,v,ms=1200,end){if(!el)return;const v0=el.volume,t0=performance.now();clearInterval(el._f);el._f=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);el.volume=Math.max(0,Math.min(1,v0+(v-v0)*k));if(k>=1){clearInterval(el._f);end?.()}},50)}
function play(ch,key,src,vol,loop){const t=track[ch];if(t.key===key&&t.el){fadeTo(t.el,vol,400);return}const old=t.el;if(old)fadeTo(old,0,1200,()=>{old.pause();old.src=""});t.key=key;t.el=null;if(!key||!vol)return;
 const el=new Audio(src());el.loop=loop;el.volume=0;if(!loop)el.onended=()=>{if(t.el===el){t.key="";play(ch,key,src,vol,loop)}};t.el=el;el.play().then(()=>fadeTo(el,vol)).catch(()=>{})}
function audioScene(force){if(!audioOk)return;const off=muted(),sc=war?"gefecht":cityOn>=0?(sheet&&mode==="town"&&tab==="schenke"?"schenke":(sheet&&mode==="town"&&tab==="rathaus"&&document.querySelector('#sheet [data-dt="seaDesk"][open]')?"fern":"stadt")+(snowy()?"W":"")):season()===3?"karteW":"karte";
 if(!force&&audioScene.sc===sc)return;audioScene.sc=sc;
 play("amb",off?"":AMB[sc],()=>sndUrl(AMB[sc]),VOL.amb*.3,false);play("mus",off?"":MUS[sc],()=>`snd/musik/${MUS[sc]}.mp3`,VOL.mus*.25,true)}
addEventListener("pointerdown",()=>{if(!audioOk){audioOk=true;audioScene(true)}},{capture:true});
document.addEventListener("visibilitychange",()=>{for(const t of Object.values(track))if(t.el){if(document.hidden)t.el.pause();else t.el.play().catch(()=>{})}});

/* Kapitäne sagen etwas: je Eigenart (CTR) und Lage. Piraten haben eigene Sätze. */
const CSAY={
 hire:[["Ich führe das Schiff, wie es sich gehört. Ohne Getöse.","Gut. Zeigt mir das Schiff, den Rest mach ich."],["Mit mir an Bord findet sich immer etwas im Wasser!","Heute ist mein Glückstag, das spür ich."],["Die Heuer stimmt? Dann stimme ich auch.","Für gutes Geld fahr ich auch durch den Sturm."],["Erst einen Schluck, dann legen wir ab.","Ein Fass Bier an Bord, und ich bin Euer Mann."],["Ich hab viel zu lernen. Und ich lerne schnell.","Zeigt mir die Karten, ich präg sie mir ein."],["Endlich wieder raus aufs Wasser! Wo sind die Piraten?","Ich hab vor nichts Angst. Fast nichts."]],
 arrive:[["Festgemacht. Alles ruhig.","Wir liegen sicher im Hafen."],["Glatte Fahrt, wie immer bei mir.","Und wieder heil angekommen. Glück muss man haben."],["Hoffentlich lohnt sich der Hafen.","Ich rieche Geld. Oder Fisch."],["Endlich! Wo ist die nächste Schenke?","Ich geh nur kurz was trinken. Ehrlich."],["Neuer Hafen, neue Preise. Ich schreib mit.","Interessant, wie die hier den Kai gebaut haben."],["Schon da? Das war zu ruhig.","Nächstes Mal nehmen wir die gefährliche Route."]],
 win:[["Erledigt. Weiter im Text.","Das war sauber."],["Ha! Die Kugeln sind alle an uns vorbei!","Glück gehabt. Und Können, natürlich."],["Und jetzt die Beute!","Was haben sie an Bord? Alles meins. Also Eures."],["Darauf trinken wir heute Abend!","Ein Fass für die Mannschaft!"],["Daraus hab ich viel gelernt.","Nächstes Mal geht es noch schneller."],["Mehr! Wer ist der Nächste?","So macht Seefahrt Spaß!"]],
 lose:[["Das war nicht gut. Wir flicken das.","Ruhig bleiben. Wir kommen wieder."],["Ausgerechnet heute verlässt mich das Glück.","Pech. Das passiert mir selten."],["Das kostet uns ein Vermögen.","Mein Anteil ist auch weg, oder?"],["Ich brauch jetzt dringend was zu trinken.","Ich war nüchtern! Fast."],["Ich hab gesehen, was ich falsch gemacht hab.","Das merk ich mir."],["Das nächste Mal gewinnen wir. Bestimmt.","Ein Kratzer. Weiter!"]],
 storm:[["Segel reffen. Ruhig bleiben.","Das stehen wir durch."],["Keine Sorge, Stürme mögen mich.","Ich hab noch jeden Sturm überlebt."],["Wenn die Ladung nass wird, zahlt wer?","Gefahrenzulage, bitte."],["Mir ist schlecht. Das liegt am Sturm. Nur am Sturm.","Festhalten! Und die Flasche auch."],["So sieht also ein richtiger Sturm aus.","Interessant. Und nass."],["Ha! Mehr Wind!","Jetzt wird es lustig!"]]};
const PSAY={hire:["Die schwarze Flagge liegt schon in meiner Kiste.","Ich kenne jedes Versteck an dieser Küste."],arrive:["Schnell rein, schnell raus. Die Wachen gucken schon.","Keiner hat uns gesehen. Glaub ich."],win:["Die Prise ist unser!","So holt man sich, was man braucht."],lose:["Das war eine Falle!","Beim nächsten Mal bin ich schlauer."],storm:["Bei dem Wetter jagt uns keiner.","Sturm ist gut. Sturm versteckt uns."]};
function capLine(s,sit){const c=s&&capOf(s);if(!c)return null;const L=c.pir?PSAY[sit]:CSAY[sit]?.[c.tr];if(!L)return null;return{c,t:L[Math.floor(Math.random()*L.length)]}}
const capHtml=(s,sit)=>{const l=capLine(s,sit);return l?`<p class="talk cap-say"><img src="${capFace(l.c)}" alt=""><span><b>${l.c.name}:</b> „${l.t}“</span></p>`:""};
function capToast(s,sit,p=1){if(Math.random()>p)return;const l=capLine(s,sit);if(l)setTimeout(()=>toast(`${l.c.name}: „${l.t}“`),900)}

/* Infokarte nur für die Maus, am Handy öffnet Antippen das Blatt */
let tipT=-1;
// Genauer Treffer zum Einlaufen: nur direkt auf die Stadt, nicht daneben
const townHit=(x,y)=>{let b=-1,d=1e9;T.forEach(([,tx,ty],i)=>{const a=(tx-V.x)*V.z-x,c=(ty-V.y)*V.z-y;if(Math.abs(a)<Math.max(15,20*V.z)&&c<Math.max(28,40*V.z)&&c>-6){const n=Math.hypot(a,c-18*V.z);if(n<d){d=n;b=i}}});return b};
function tip(t){tipT=t;const el=$("tip");if(t<0){el.hidden=true;return}const k=S.known[t];
 el.innerHTML=`<h2>${T[t][0]}</h2>${zielBox(t)}<small>${f(S.pop[t])} Einwohner, du bist hier ${repWord(S.rep[t])}${S.kon[t]?", eigenes Kontor":""}</small>${knownOk(t)?`${flag(t)}<p class="ph">Stellt her, Einkauf für</p>${rows(T[t][3],k.b)}<p class="ph">Braucht, zahlt</p>${rows(T[t][4],k.p)}`:""}${infoNote(t)}<small style="margin-top:6px">Rechtsklick: hinsegeln</small>`;el.hidden=false;
 const x=(T[t][1]-V.x)*V.z,y=(T[t][2]-V.y)*V.z,w=el.offsetWidth,h=el.offsetHeight,g=Math.max(46,50*V.z),R=V.w-pad()[0];el.style.left=Math.max(8,Math.min(R-w-8,x+g+w<R?x+g:x-g-w))+"px";el.style.top=Math.max(62,Math.min(V.h-h-8,y-h/2))+"px"}
