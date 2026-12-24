/* Schiffe im Hafen der Stadtansicht: eigene Ebene (#cwasser) über dem Kai. Sie fahren ein und aus, wenden in 5°-Schritten (Bauarten in DREH) oder 8 Richtungen und
   behalten ihren Liegeplatz. Die Stadt selbst wird dafür nie neu gezeichnet. Nur fürs Auge, der Spielstand weiß davon nichts */
// kaiRicht: Kurs längs am Kai. liegFuss: so weit unter der Feldmitte liegt der Fußpunkt des Schiffs, damit der Rumpf nicht auf den Kai ragt
const HDREH=.95,kaiRicht=P=>(P.sp?-1:1)*Math.atan(.5),liegFuss=P=>TH*(P.um?.42:.7);
const wDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Am Kai liegt das Schiff längsseits, in die Richtung, die näher liegt
const kaiKurs=(a,v)=>{const k=kaiRicht(cityPlan(cityOn));return hEins(v)||Math.abs(wDiff(k,a))<=Math.PI/2?k:k+Math.PI};
// Gemalte Schiffe wie in Werft und Flotte. 8 Richtungen (img/karte/schiffe/r), fremde Bauarten haben nur eine Ansicht, die wird gespiegelt
// Größe im Hafen je Bauart (Reihenfolge wie KINDS), fremde Bauarten nach Laderaum
const HGROSS=[.82,1,1.25,1.4,1.55,.88,.78,1.55,1,1.15,1.38,1.05,1.6,1.4,1.65,.74,1.2];
// Der wievielte Platz am Kai: erst jeder zweite, damit große Schiffe Luft haben, dann die Lücken. Zuerst die Plätze, die beim Betreten im Bild sind.
// Liegt das Wasser oben, kommen die hinter Werft und Kran zuletzt
const liegeplatz=(P,n)=>{if(n>P.h)return(n-Math.ceil((P.h+1)/2))*2+1;
 const zu=k=>{const o=P.um&&P.g[P.mi-P.h+k*2+1]?.[P.Q]?.o;return!!o&&!o.deco&&(o.found==null||has(P.t,o.found))},m=P.um?2.1:5.2,r=[],L=Array.from({length:P.h+1},(_,k)=>k).sort((a,b)=>zu(a)-zu(b)||Math.abs(a-m)-Math.abs(b-m));
 while(r.length<=n)r.push(...L.splice(Math.max(0,L.findIndex(k=>!zu(k)&&r.every(q=>Math.abs(q-k)>1))),1));return r[n]};
const hModell=v=>v.jolly&&!foreign(v.k)?"pirat":MAPSHIP[v.k??1],hEins=v=>foreign(v.k);
// Echte Schiffe: ein Sammelbild, beim Drehen wandert nur der Ausschnitt. So lädt nichts nach und nichts blinkt
const hDreh=v=>!foreign(v.k)&&DREH[hModell(v)]?hModell(v):null;
function drehSvg(m,w,hex,fertig){const[px,py,l]=DREH[m],q=w*1.04/l;return`<g transform="translate(0 ${-w*.17})"><ellipse fill="#08262f" opacity=".3"/><g class="dreh"><svg x="${-px*q}" y="${-py*q}" width="${q}" height="${q}" viewBox="0 0 1 1"><image href="${drehUrl(m,hex,fertig)}" width="6" height="6"/></svg></g></g>`}
// 3D-Schiff als kleine Leinwand in der Stadt. Safari setzt so etwas an die falsche Stelle, dort bleiben die 5°-Bilder
const HDREI=/^((?!chrome|chromium|android|crios|fxios).)*safari/i.test(navigator.userAgent)?0:1,hDrei=v=>HDREI&&!ohneKarte()&&dreiAn(hModell(v))?hModell(v):null;
function dreiSvg(w){const q=w*1.04*SCHIFF3D.BILD;return`<foreignObject class="hdrei" x="${-q/2}" y="${-w*.17-q*(.5+SCHIFF3D.MITTE/SCHIFF3D.BILD)}" width="${q}" height="${q}"><canvas></canvas></foreignObject>`}
function drehStell(b,n,w){const[sp,ze,f]=drehBild(n),d=b.querySelector(".dreh"),e=b.querySelector("ellipse"),a=n*Math.PI/36,x=Math.cos(a),y=Math.sin(a)/2;d.firstElementChild.setAttribute("viewBox",`${sp} ${ze} 1 1`);d.setAttribute("transform",f?"scale(-1 1)":"scale(1 1)");e.setAttribute("rx",w*.5*Math.hypot(x,y));e.setAttribute("ry",w*(.1+.05*Math.abs(y)));e.setAttribute("transform",`translate(${-w*.03} ${w*.03}) rotate(${Math.atan2(y,x)*180/Math.PI})`)}
function shipSvg(v,own,w,ri){const m=hModell(v),a=ri*Math.PI/4,[n,f]=shipView(a),eins=hEins(v),co=Math.cos(a),p=foreign(v.k)?"schiffe/fremd/"+m:eins?"schiffe/seite/"+m:"karte/schiffe/r/"+m+"_"+n,sail=own&&!v.jolly&&!foreign(v.k)?shipCol(v):null;if(!picOk(p))return"";
 const box=`x="${-w/2}" y="${-w*1.1}" width="${w}" height="${w*1.1}" preserveAspectRatio="xMidYMax meet"`;
 return`<g><ellipse cy="${-w*.05}" rx="${w*(eins?.4:.2+.2*Math.abs(co))}" ry="${w*.09}" fill="#08262f" opacity=".26"/><g${(eins?co<-.1:f)?' transform="scale(-1 1)"':""}><image href="${sailHref(p,sail)}" ${box}/></g></g>`}
// Kleines Namensschild am Rumpf eigener Schiffe
// Konvoi: kleine Zahl der Schiffe über dem Mast
const kvZahl=(n,y)=>`<g class="kvz2" pointer-events="none"><text y="${y+3.4}" text-anchor="middle">${n}</text></g>`;
// Zustand im Hafen: Balken unter dem Namen (nur am gewählten Schiff) und Rauch, wenn der Rumpf schwer beschädigt ist
const hpHafen=v=>{const h=hpTief(v);return!istWahl(v)||h>=HPZEIG?"":`<g class="hph" pointer-events="none"><image href="${hpUrl(h)}" x="-31" y="14" width="62" height="10"/></g>`};
const hpQualm=(v,w)=>{const st=v.work?0:hpStufe(hpTief(v));if(!st)return"";const[n0,r]=RAUCHST[st],n=n0+st,o=[0,.5,.68,.82,.92][st],farbe=["","#5a5550","#45403c","#2c2825","#171412"][st],id="qm"+v.id,k=w/110,auf=[0,.5,.68,.88,1.08][st]*w;
 return`<g class="qualm" pointer-events="none"><radialGradient id="${id}"><stop offset="0" stop-color="${farbe}"/><stop offset=".5" stop-color="${farbe}" stop-opacity=".7"/><stop offset="1" stop-color="${farbe}" stop-opacity="0"/></radialGradient>${st===4?`<radialGradient id="${id}g"><stop offset="0" stop-color="#ffd27a"/><stop offset=".4" stop-color="#ff7a1e" stop-opacity=".8"/><stop offset="1" stop-color="#c22d08" stop-opacity="0"/></radialGradient>${[-.13,.1].map((x,j)=>`<ellipse class="glut" style="animation-delay:${-j*.4}s" cx="${w*x}" cy="${-w*.2}" rx="${w*.07}" ry="${w*.085}" fill="url(#${id}g)"/>`).join("")}`:""}${Array.from({length:n},(_,j)=>`<circle style="--o:${o};--h:${-auf.toFixed(0)}px;--x:${(10+j%3*7)*k}px;animation-delay:${(-j*5/n).toFixed(2)}s" cx="${((j*2%5-2)*w*.055).toFixed(1)}" cy="${(-w*.38).toFixed(1)}" r="${(r*k*1.45).toFixed(1)}" fill="url(#${id})"/>`).join("")}</g>`};
// Schiff in der Werft: Schild mit gekreuztem Hammer und Schraubenzieher, darunter die Tage bis es fertig ist
const inWerft=v=>members(v).find(x=>x.work&&x.work.w!=="x");
const werftSchild=(v,w)=>{const x=inWerft(v);if(!x)return"";const n=Math.max(1,Math.ceil(x.work.end-S.t));
 return`<g class="wsym" pointer-events="none" transform="translate(0 ${(-w*.98).toFixed(1)})"><circle r="21" fill="#3b2414" stroke="#e0b04c" stroke-width="2.5"/><g class="wham"><g transform="rotate(42)"><rect x="-2.2" y="-6" width="4.4" height="21" rx="2" fill="#b9814a"/><path d="M-9-14h14l4 4v4H-9z" fill="#c9d1d6" stroke="#5a646b" stroke-width=".8"/></g><g transform="rotate(-42)"><path d="M-1.300-15h2.600V2h-2.600z" fill="#dfe5e8" stroke="#5a646b" stroke-width=".6"/><path d="M-2.200-16.500h4.400l-.8 3.500h-2.800z" fill="#dfe5e8"/><rect x="-3.600" y="1.500" width="7.200" height="13.500" rx="2.800" fill="#b3331f"/><path d="M-1.200 3.500v9M1.200 3.500v9" stroke="#7a1d10" stroke-width=".9"/></g></g><g transform="translate(0 31)"><rect x="-24" y="-9" width="48" height="16" rx="8" fill="#3b2414" stroke="#c39a5a" stroke-width=".8"/><text y="3.5" text-anchor="middle">${n===1?"1 Tag":n+" Tage"}</text></g></g>`};
const shipTag=n=>{const k=n.length>16?n.slice(0,15)+"…":n,w=k.length*6.4+12;return`<g class="stag" pointer-events="none"><rect x="${-w/2}" y="-3" width="${w}" height="16" rx="3"/><text y="9" text-anchor="middle">${k}</text></g>`};

// Fährt im Konvoi und liegt mit seinem Führungsschiff im selben Hafen
const mitImHafen=v=>{const A=convLead(v);return A!==v&&!A.away&&A.at===v.at};

const HAFEN=(()=>{const NS="http://www.w3.org/2000/svg",L=new Map,kv=new Map;let ort=-1,lauf=0;
 // Liegt das Wasser oben, stünden Leute und Kran vor den Namen am Rumpf. Dann hängen sie als c.tag in einer eigenen Ebene (#cnamen) über der Stadt
 const fort=(k,c)=>{c.el.remove();c.tag?.remove();L.delete(k)};
 // L: Kürzel → {v Schiff, own, k Liegeplatz, x, y, a Kurs, s Tempo, tx, ty Ziel, fa Kurs am Ziel, weg fährt fort, o Deckkraft, el, sig, bild}
 // In Arbeit: längsseits an der Werft, ein zweites daneben weiter draußen. k ist dann −2, −3 …
 const platz=(P,n,v)=>{if(n<-1){const j=P.WT+(P.um?1.6:0)+(-2-n)*2.6;return[isoX(P,P.yard,j),isoY(P,P.yard,j)+liegFuss(P)]}
  const k=liegeplatz(P,n),i=P.mi-P.h+k*2,j=P.WT+(k%2&&HGROSS[v.k??1]>=1.3?1.5:0);return[isoX(P,i,j),isoY(P,i,j)+liegFuss(P)]};
 // Punkt draußen auf dem Wasser, möglichst außerhalb des Bildes
 const draussen=(x,y)=>{const[sx,sy]=cityPlan(cityOn).see;let m=6,a,b;while(a=x+sx*m*TW/2,b=y+sy*m*TH/2,m<32&&a>CV.x-120&&a<CV.x+vbW()+120&&b>CV.y-40&&b<CV.y+vbH()+170)m++;return[a,b]};
 const ziel=(c,x,y,nah)=>{c.tx=x;c.ty=y;c.nah=nah;c.fa=null;c.z=0;const d=wDiff(Math.atan2(y-c.y,x-c.x),c.a);
  // Kehrtwende am Kai immer über die Wasserseite
  c.um=Math.abs(d)>2.2?Math.sign(wDiff(Math.atan2(cityPlan(cityOn).see[1]/2,cityPlan(cityOn).see[0]),c.a))||1:0;
  if(calm.matches){c.x=x;c.y=y;c.a=nah?kaiKurs(c.a+d,c.v):c.a+d;c.tx=null;c.o=1;mal(c)}else los()};
 const los=()=>{if(!lauf){let vor=performance.now();const f=t=>{lauf=0;if(schritt(Math.min(.05,Math.max(0,t-vor)/1000)))lauf=requestAnimationFrame(f);vor=t};lauf=requestAnimationFrame(f)}};
 function schritt(dt){if(cityOn<0)return false;let an=false;
  for(const[key,c]of L){if(c.tx==null&&c.fa==null&&c.bild===c.soll&&c.o>=1)continue;an=true;
   if(c.tx!=null){const dx=c.tx-c.x,dy=c.ty-c.y,r=Math.hypot(dx,dy),d=wDiff(Math.atan2(dy,dx),c.a);c.z+=dt;
    if(r<3||c.z>45){if(c.weg){fort(key,c);REGUNG.neu();continue}c.x=c.tx;c.y=c.ty;c.tx=null;c.s=0;if(c.nah)c.fa=kaiKurs(c.a,c.v)}
    else if(r<14&&!c.weg){c.s=Math.max(14,c.s*.95);const k=Math.min(1,c.s*dt/r);c.x+=dx*k;c.y+=dy*k}
    else{if(c.um&&Math.abs(d)<2.2)c.um=0;c.a+=c.um?c.um*HDREH*dt:clamp(d,-HDREH*dt,HDREH*dt);
     const soll=Math.min(c.eil?170:125,18+(c.weg?200:r))*Math.max(r>110?.12:0,Math.cos(d));c.s+=(soll-c.s)*Math.min(1,dt*2);c.x+=Math.cos(c.a)*c.s*dt;c.y+=Math.sin(c.a)*c.s*dt}
    c.o=c.weg?Math.min(c.o,Math.max(.02,r/140)):Math.min(1,c.o+dt*1.4)}
   else{c.o=1;if(c.fa!=null){const d=wDiff(c.fa,c.a);if(Math.abs(d)<.03){c.a=c.fa;c.fa=null}else c.a+=clamp(d,-HDREH*dt,HDREH*dt)}}
   mal(c)}
  return an}
 // 3D-Schiffe laufend neu zeichnen, höchstens 25-mal je Sekunde und nur, was im Bild ist. Dauert eine Runde länger als 12 ms, geht es im nächsten Bild beim
 // nächsten Schiff weiter, so stockt auch ein langsames Handy nicht. Braucht das Gerät auf Dauer zu lange, nur noch, wenn sich das Schiff oder der Zoom ändert
 let dLauf=0,dVor=0,dMs=0,dNr=0;
 const imBild=c=>c.x+c.w>CV.x&&c.x-c.w<CV.x+vbW()&&c.y+c.w*.6>CV.y&&c.y-c.w*1.4<CV.y+vbH();
 const dreiLos=()=>{if(!dLauf)dLauf=requestAnimationFrame(dreiBild)};
 function dreiBild(t){dLauf=0;if(cityOn<0)return;const A=[...L.values()].filter(c=>c.drei);if(!A.length)return;if(!document.hidden&&t-dVor>=38){dVor=t;const spar=calm.matches||dMs>14,a=performance.now(),mass=(tsv.getScreenCTM()?.a||1)*Math.min(2,devicePixelRatio||1);let n=0,ms=0;
   for(let i=0;i<A.length&&ms<12;i++){const c=A[(dNr+i)%A.length],fein=clamp(Math.ceil(c.w*1.04*SCHIFF3D.BILD*mass/64)*64,64,768);if(!imBild(c)||spar&&c.tx==null&&c.fa==null&&c.d3n===fein)continue;dreiMal(c,t/1000,fein);n++;ms=performance.now()-a;if(ms>=12)dNr=(dNr+i+1)%A.length}
   if(n)dMs+=(ms-dMs)*.08}dreiLos()}
 function dreiMal(c,t,n){const cv=c.el.querySelector(".hdrei canvas");if(!cv)return;const q=c.w*1.04*SCHIFF3D.BILD;if(cv.width!==n)cv.width=cv.height=n;const x=cv.getContext("2d");x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,n,n);x.setTransform(n/q,0,0,n/q,0,0);
  const faehrt=c.tx!=null,ok=SCHIFF3D.zeichne(x,c.drei,c.m3??={},{a:c.a,wind:c.a+(faehrt?.3:.5),t,fahrt:faehrt?c.s/150:0,segel:faehrt?1:c.own&&inWerft(c.v)?.25:.8,hp:c.own&&!c.v.work&&hpStufe(hpTief(c.v))>2?Math.min(hpStufe(hpTief(c.v))>3?6:26,hpTief(c.v)):100,phase:c.k*2.3+(c.v.id||0)%7,ruhig:calm.matches,farbe:c.own&&!foreign(c.v.k)?shipCol(c.v):null},q/2,q*(.5+SCHIFF3D.MITTE/SCHIFF3D.BILD),c.w*1.04);c.d3n=n;
  if(!ok){c.sig=null;inhalt(c);mal(c)}}
 // Textur noch nicht da: erst das 5°-Bild, dann umschalten
 const dreiDa=v=>{const p=hDrei(v);if(!p)return null;if(SCHIFF3D.bereit(p))return p;const i=pic("schiffe/drei/"+p);if(!i.complete&&!i.wartet){i.wartet=1;i.addEventListener("load",()=>sync(),{once:true})}return null};
 function mal(c){const o=c.el;o.style.transform=`translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`;o.style.opacity=c.o<1?c.o.toFixed(2):"";o.dataset.y=c.y;if(c.tag){c.tag.style.transform=o.style.transform;c.tag.style.opacity=o.style.opacity}
  for(let n;(n=o.nextElementSibling)&&+n.dataset.y<c.y;)n.after(o);for(let n;(n=o.previousElementSibling)&&+n.dataset.y>c.y;)n.before(o);
  // Richtung erst wechseln, wenn der Kurs klar weiter ist, sonst zappelt das Bild an der Grenze
  const g=hBoden(c.a),eins=hEins(c.v);
  if(c.drei){c.soll=c.bild=0;return dreiLos()}
  if(c.dreh){if(c.soll==null||Math.abs(wDiff(g,c.soll*Math.PI/36))>.056)c.soll=((Math.round(g*36/Math.PI)%72)+72)%72;if(c.soll!==c.bild){c.bild=c.soll;drehStell(o.querySelector(".srumpf"),c.soll,c.w)}return}
  if(eins)c.soll=Math.cos(g)>.12?1:Math.cos(g)<-.12?3:c.soll??1;else if(c.soll==null||Math.abs(wDiff(g,c.soll*Math.PI/4))>.44)c.soll=(Math.round(g*4/Math.PI)%8+8)%8;
  if(c.soll===c.bild)return;const svg=shipSvg(c.v,c.own,c.w,c.soll);if(!svg)return los();c.bild=c.soll;
  // Das alte Bild bleibt stehen, bis das neue geladen ist, sonst blinkt es
  const b=o.querySelector(".srumpf"),alt=[...b.children];b.insertAdjacentHTML("beforeend",svg);const g2=b.lastElementChild,neu=g2.querySelector("image");if(!alt.length)return;const weg=()=>alt.forEach(e=>e.remove());g2.style.opacity=0;neu.onerror=()=>{g2.style.opacity="";weg()};neu.onload=()=>{g2.style.opacity="";weg()}}
 // Alle Ansichten vorladen und die Segel nacheinander färben, damit beim Wenden nichts gerechnet werden muss
 const warte=[];let vor=0;
 function vorab(p,hex){pic(p);if(!hex||warte.some(x=>x[0]===p&&x[1]===hex))return;warte.push([p,hex,0]);if(!vor)vor=setInterval(()=>{const x=warte.shift();if(!x){clearInterval(vor);vor=0;return}if(picOk(x[0]))sailHref(x[0],x[1]);else if(++x[2]<40)warte.push(x)},120)}
 // Inhalt nur neu schreiben, wenn sich am Schiff etwas geändert hat
 function inhalt(c){const v=c.v,own=c.own,g=grade(v),drei=dreiDa(v),w=TW*(HGROSS[v.k??1]||.95+KINDS[v.k][1]/700),cap=own&&capOf(v),sig=[v.name,v.k,g,v.jolly,drei,own&&shipCol(v),cap?.name,own&&hpTief(v)<HPZEIG&&Math.round(hpTief(v))+(istWahl(v)?"w":""),own&&(w=>w&&Math.ceil(w.work.end-S.t))(inWerft(v)),own&&!!convLead(v).route,own&&flock(v).map(x=>x.name)].join("|");if(sig===c.sig)return;c.sig=sig;c.w=w;c.bild=null;c.soll=null;c.drei=drei;c.d3n=0;c.dreh=drei?null:hDreh(v);const hex=own&&!v.jolly?shipCol(v):null;if(!foreign(v.k)&&!hEins(v)&&!c.dreh&&!drei)for(let n=0;n<5;n++)vorab("karte/schiffe/r/"+hModell(v)+"_"+n,hex);
  const ro=own&&!!convLead(v).route,art=`<g class="${g>100?"glow":g<100?"shabby":""}" style="--g:${Math.min(1,Math.abs(g-100)/100)}"><g${drei?"":` class="bob"`}><g class="srumpf">${drei?dreiSvg(w):c.dreh?drehSvg(c.dreh,w,hex,u=>{if(c.sig===sig)c.el.querySelector(".dreh image")?.setAttribute("href",u)}):""}</g>${own?shipBanner(g,w*.24,-w*.86,w*.045):""}${ro?routeMark(w*.2,-w*.83,w*.028):""}</g></g>${own?hpQualm(v,w)+werftSchild(v,w)+(c.tag?"":shipTag(v.name)+hpHafen(v))+(flock(v).length?kvZahl(1+flock(v).length,-w*1.02):""):""}`;
  if(c.tag)c.tag.innerHTML=shipTag(v.name)+hpHafen(v);
  c.el.innerHTML=own?hitBox("ship",v.name,-w/2,-w,w,w,art,`data-id="${v.id}"`)+pin(0,-w*1.15,(cap?"🎖 ":"")+(flock(v).length?"Konvoi "+[v,...flock(v)].map(x=>x.name).join(", "):v.name+" · Güte "+g)+(hpTief(v)<HPZEIG?" · Zustand "+Math.round(hpTief(v))+" %":"")+(cap?" · Kapitän "+cap.name:"")+(ro?" · fährt eine Route":""),"own"):art;REGUNG.neu()}
 // Abgleich mit dem Spielstand: Wer neu im Hafen ist, fährt ein, wer abgelegt hat, fährt hinaus
 function sync(){const t=cityOn;if(t<0)return;const kiste=tsv.querySelector("#cwasser"),namen=tsv.querySelector("#cnamen");if(!kiste)return;const P=cityPlan(t),neu=ort!==t;if(neu){leer();ort=t}
  // Ein Konvoi liegt als ein Schiff im Hafen: nur das Führungsschiff ist zu sehen
  const da=new Map([...docked(t).filter(v=>!mitImHafen(v)).map(v=>["s"+v.id,v,1]),...S.riv.filter(v=>v.at===t).map(v=>["r"+(v.id??S.riv.indexOf(v)),v,0])].slice(0,P.h+1).map(x=>[x[0],x]));
  for(const[k,c]of L)if(!da.has(k)&&!c.weg){c.weg=1;c.k=-1;c.eil=1;c.el.style.pointerEvents="none";if(calm.matches||document.hidden)fort(k,c);else{const F=c.own&&c.v.lead&&docked(t).includes(c.v)&&L.get("s"+c.v.lead);ziel(c,...F?[F.x,F.y]:draussen(c.x,c.y),0)}}
  const wf=P.yard!=null&&[...da.values()].some(([,v,own])=>own&&inWerft(v));
  for(const[k,[,v,own]]of da){let c=L.get(k);const arbeit=own&&P.yard!=null&&!!inWerft(v),frei=()=>{const b=new Set([...L.values()].filter(q=>!q.weg&&q!==c).map(q=>q.k));if(arbeit){let n=-2;while(b.has(n))n--;return n}
    // Der Platz vor der Werft bleibt frei, solange dort gearbeitet wird
    const eng=n=>wf&&Math.abs(P.mi-P.h+liegeplatz(P,n)*2-P.yard)<1.6;let n=0;while(b.has(n)||eng(n)&&n<P.h+3)n++;return n};
   if(c&&!c.weg&&(arbeit!==c.k<-1||!arbeit&&wf&&P.yard!=null&&Math.abs(P.mi-P.h+liegeplatz(P,c.k)*2-P.yard)<1.6)){c.k=frei();ziel(c,...platz(P,c.k,v),1)}
   if(!c){const n=frei(),[x,y]=platz(P,n,v);c={v,own,k:n,x,y,a:kaiRicht(P),s:0,o:1,tx:null,fa:null,bild:null,el:document.createElementNS(NS,"g")};c.el.setAttribute("class","cship");c.el.dataset.cs=k;L.set(k,c);
    if(!neu&&!calm.matches&&!document.hidden){const F=own&&L.get("s"+kv.get(v.id));[c.x,c.y]=F&&F!==c?[F.x,F.y]:draussen(x,y);c.a=Math.atan2(y-c.y,x-c.x);c.o=0;c.s=120;c.eil=1;c.neu=1}}
   else if(c.weg){c.weg=0;c.k=frei();c.el.style.pointerEvents="";ziel(c,...platz(P,c.k,v),1)}
   c.v=v;if(c.el.parentNode!==kiste)kiste.append(c.el);if(own&&namen){if(!c.tag){c.tag=document.createElementNS(NS,"g");c.sig=null}if(c.tag.parentNode!==namen)namen.append(c.tag)}inhalt(c);mal(c);if(c.neu){c.neu=0;ziel(c,...platz(P,c.k,v),1)}}
  kv.clear();for(const v of docked(t))if(v.lead)kv.set(v.id,v.lead)}
 // Eigenes Schiff im Hafenbecken verholen
 function hin(id,x,y,nah){const c=L.get("s"+id);if(!c||c.weg)return false;c.eil=0;ziel(c,x,y,nah);return true}
 const leer=()=>{for(const[k,c]of L)fort(k,c);ort=-1};
 return{sync,hin,leer,schiffe:L}})();
