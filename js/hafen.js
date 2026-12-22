/* Schiffe im Hafen der Stadtansicht: eigene Ebene (#cwasser) über dem Kai. Sie fahren ein und aus, wenden in 5°-Schritten und
   behalten ihren Liegeplatz. Die Stadt selbst wird dafür nie neu gezeichnet. Nur fürs Auge, der Spielstand weiß davon nichts */
const KAIKURS=Math.atan(.5),HDREH=1.15;
const wDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Am Kai liegt das Schiff längsseits, in die Richtung, die näher liegt
const kaiKurs=a=>Math.abs(wDiff(KAIKURS,a))<=Math.PI/2?KAIKURS:KAIKURS+Math.PI;
// Gezeichneter Rumpf wie auf der Seekarte, aber mit Wasserlinie: Was unter Wasser liegt, ist weg, dazu Schatten und Schaum
const HBILD=new Map;let hLein=null;
function hafenRumpf(name,k5,tier,sail){const sc=innerWidth<800?2:3,key=[name,k5,tier,sail||"",sc].join();let u=HBILD.get(key);if(u)return u;
 const cv=hLein||=document.createElement("canvas");cv.width=160*sc;cv.height=176*sc;const c=cv.getContext("2d"),id=KZ147.models.indexOf(name),w=k5*Math.PI/36;
 c.scale(sc,sc);c.translate(78,128);KZ147.select(id<0?11+rareNames.indexOf(name):id);projectHull(c,name,w,tier,sail);
 const a=Math.atan2(Math.sin(w)/.54,Math.cos(w)),co=Math.cos(a),si=Math.sin(a),R=RARE_MODELS[name],bm=(R?.beam||HULL_MODELS[name]?.[5]||15)*.9,l=(R?.length||1)*.9;
 const ring=(f,z)=>[[-46,-.57],[-30,-.91],[-5,-1],[19,-.9],[38,-.55],[52,0],[38,.55],[19,.9],[-5,1],[-30,.91],[-46,.57]].map(([x,y])=>[x*l*f,y*bm*f]).map(([x,y])=>[x*co-y*si,(x*si+y*co)*.54-z*.88]);
 // Wasserlinie: untere Kante des Rings vom linken zum rechten Ende
 const P=ring(1,4.5),n=P.length;let i=0,j=0;P.forEach((p,q)=>{if(p[0]<P[i][0])i=q;if(p[0]>P[j][0])j=q});
 const zug=d=>{const o=[P[i]];for(let q=i;q!==j;)o.push(P[q=(q+d+n)%n]);return o},A=zug(1),B=zug(-1),my=o=>sum(o.map(p=>p[1]))/o.length,U=my(A)>my(B)?A:B;
 const linie=(dy=0)=>{c.beginPath();c.moveTo(U[0][0],U[0][1]+dy);for(let q=1;q<U.length-1;q++)c.quadraticCurveTo(U[q][0],U[q][1]+dy,(U[q][0]+U[q+1][0])/2,(U[q][1]+U[q+1][1])/2+dy);c.lineTo(U.at(-1)[0],U.at(-1)[1]+dy)};
 c.save();c.globalCompositeOperation="destination-out";linie();c.lineTo(U.at(-1)[0]+3,60);c.lineTo(U[0][0]-3,60);c.closePath();c.fill();c.restore();
 // Etwas gedämpfte Farben passend zur gemalten Stadt
 c.save();c.globalCompositeOperation="source-atop";c.fillStyle="#3a2a1c2e";c.fillRect(-78,-128,160,176);c.restore();
 c.lineCap=c.lineJoin="round";linie(.6);c.strokeStyle="#e8f6f499";c.lineWidth=1.7;c.stroke();linie(2.6);c.strokeStyle="#d8f0ee3d";c.lineWidth=1.3;c.stroke();
 c.save();c.globalCompositeOperation="destination-over";for(const[f,dy,al]of[[1.04,3,"55"],[1.12,5,"30"],[1.2,7,"1c"]]){c.beginPath();ring(f,4.5).forEach(([x,y],q)=>q?c.lineTo(x,y+dy):c.moveTo(x,y+dy));c.closePath();c.fillStyle="#08262f"+al;c.fill()}c.restore();
 u=cv.toDataURL();if(HBILD.size>=400)HBILD.delete(HBILD.keys().next().value);HBILD.set(key,u);return u}
// Bild eines Schiffs um den Punkt 0/0. „Drehbar“ in 5°-Schritten wie auf der Seekarte, „Klassisch“ gemalt in 8 Richtungen
const hModell=v=>v.jolly&&!foreign(v.k)?"pirat":MAPSHIP[v.k??1];
function shipSvg(v,own,w,a){const sail=own&&!v.jolly?shipCol(v):null,g=grade(v);
 if(!S.layers?.classicShips||foreign(v.k)){const k=w/108;return`<image href="${hafenRumpf(hModell(v),(Math.round(a*36/Math.PI)%72+72)%72,own||g>=PRACHT?shipTier(g):0,sail)}" x="${-78*k}" y="${-w*.09-128*k}" width="${160*k}" height="${176*k}"/>`}
 const m=hModell(v),[n,f]=shipView(a),dreh=v.k!==7||v.jolly,p="karte/schiffe/"+(dreh?"r/"+m+"_"+n:m);if(!picOk(p))return"";
 return`<ellipse cy="${-w*.05}" rx="${w*(.24+.2*Math.abs(Math.cos(a)))}" ry="${w*.11}" fill="#08262f" opacity=".3"/><image href="${sailHref(p,sail)}" x="${-w/2}" y="${-w*1.1}" width="${w}" height="${w*1.1}" preserveAspectRatio="xMidYMax meet"${(dreh?f:Math.cos(a)<0)?' transform="scale(-1 1)"':""}/>`}
// Kleines Namensschild am Rumpf eigener Schiffe
const shipTag=n=>{const k=n.length>16?n.slice(0,15)+"…":n,w=k.length*6.4+12;return`<g class="stag" pointer-events="none"><rect x="${-w/2}" y="-3" width="${w}" height="16" rx="3"/><text y="9" text-anchor="middle">${k}</text></g>`};

const HAFEN=(()=>{const NS="http://www.w3.org/2000/svg",L=new Map;let ort=-1,lauf=0;
 // L: Kürzel → {v Schiff, own, k Liegeplatz, x, y, a Kurs, s Tempo, tx, ty Ziel, fa Kurs am Ziel, weg fährt fort, o Deckkraft, el, sig, bild}
 const platz=(P,k)=>[isoX(P,P.mi-P.h+k*2,P.WT),isoY(P,P.mi-P.h+k*2,P.WT)+TH*.7];
 // Punkt draußen auf dem Wasser, möglichst außerhalb des Bildes
 const draussen=(x,y)=>{let m=6;while(m<18&&x-m*TW/2>CV.x-120&&y+m*TH/2<CV.y+vbH()+170)m++;return[x-m*TW/2,y+m*TH/2]};
 const ziel=(c,x,y,nah)=>{c.tx=x;c.ty=y;c.nah=nah;c.fa=null;c.z=0;const d=wDiff(Math.atan2(y-c.y,x-c.x),c.a);
  // Kehrtwende am Kai immer über die Wasserseite
  c.um=Math.abs(d)>2.2?Math.sign(wDiff(Math.PI-KAIKURS,c.a))||1:0;
  if(calm.matches){c.x=x;c.y=y;c.a=nah?kaiKurs(c.a+d):c.a+d;c.tx=null;c.o=1;mal(c)}else los()};
 const los=()=>{if(!lauf){let vor=performance.now();const f=t=>{lauf=0;if(schritt(Math.min(.05,Math.max(0,t-vor)/1000)))lauf=requestAnimationFrame(f);vor=t};lauf=requestAnimationFrame(f)}};
 function schritt(dt){if(cityOn<0)return false;let an=false;
  for(const[key,c]of L){if(c.tx==null&&c.fa==null&&c.bild===c.soll&&c.o>=1)continue;an=true;
   if(c.tx!=null){const dx=c.tx-c.x,dy=c.ty-c.y,r=Math.hypot(dx,dy),d=wDiff(Math.atan2(dy,dx),c.a);c.z+=dt;
    if(r<3||c.z>45){if(c.weg){c.el.remove();L.delete(key);REGUNG.neu();continue}c.x=c.tx;c.y=c.ty;c.tx=null;c.s=0;if(c.nah)c.fa=kaiKurs(c.a)}
    else if(r<14&&!c.weg){c.s=Math.max(14,c.s*.95);const k=Math.min(1,c.s*dt/r);c.x+=dx*k;c.y+=dy*k}
    else{if(c.um&&Math.abs(d)<2.2)c.um=0;c.a+=c.um?c.um*HDREH*dt:clamp(d,-HDREH*dt,HDREH*dt);
     const soll=Math.min(c.eil?170:125,18+(c.weg?200:r))*Math.max(r>110?.12:0,Math.cos(d));c.s+=(soll-c.s)*Math.min(1,dt*2);c.x+=Math.cos(c.a)*c.s*dt;c.y+=Math.sin(c.a)*c.s*dt}
    c.o=c.weg?Math.min(c.o,Math.max(.02,r/140)):Math.min(1,c.o+dt*1.4)}
   else{c.o=1;if(c.fa!=null){const d=wDiff(c.fa,c.a);if(Math.abs(d)<.03){c.a=c.fa;c.fa=null}else c.a+=clamp(d,-HDREH*dt,HDREH*dt)}}
   mal(c)}
  return an}
 function mal(c){const o=c.el;o.style.transform=`translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`;o.style.opacity=c.o<1?c.o.toFixed(2):"";o.dataset.y=c.y;
  for(let n;(n=o.nextElementSibling)&&+n.dataset.y<c.y;)n.after(o);for(let n;(n=o.previousElementSibling)&&+n.dataset.y>c.y;)n.before(o);
  c.soll=Math.round(c.a*36/Math.PI);if(c.soll===c.bild)return;const svg=shipSvg(c.v,c.own,c.w,c.a);if(!svg)return los();c.bild=c.soll;
  // Das alte Bild bleibt stehen, bis das neue geladen ist, sonst blinkt es
  const b=o.querySelector(".srumpf"),alt=[...b.children];b.insertAdjacentHTML("beforeend",svg);const neu=b.lastElementChild;if(alt.length)neu.onload=neu.onerror=()=>requestAnimationFrame(()=>alt.forEach(e=>e.remove()))}
 // Inhalt nur neu schreiben, wenn sich am Schiff etwas geändert hat
 function inhalt(c){const v=c.v,own=c.own,g=grade(v),w=TW*(.95+KINDS[v.k??1][1]/700),cap=own&&capOf(v),sig=[v.name,v.k,g,v.jolly,own&&shipCol(v),cap?.name,S.layers?.classicShips].join("|");if(sig===c.sig)return;c.sig=sig;c.w=w;c.bild=null;
  const art=`<g class="${g>100?"glow":g<100?"shabby":""}" style="--g:${Math.abs(g-100)/100}"><g class="bob"><g class="srumpf"></g>${own?shipBanner(g,w*.24,-w*.9,w*.22):""}</g></g>${own?shipTag(v.name):""}`;
  c.el.innerHTML=own?hitBox("ship",v.name,-w/2,-w,w,w,art,`data-id="${v.id}"`)+pin(0,-w*1.15,(cap?"🎖 ":"")+v.name+" "+g+(cap?" · Kapitän "+cap.name:""),"own"):art;REGUNG.neu()}
 // Abgleich mit dem Spielstand: Wer neu im Hafen ist, fährt ein, wer abgelegt hat, fährt hinaus
 function sync(){const t=cityOn;if(t<0)return;const kiste=tsv.querySelector("#cwasser");if(!kiste)return;const P=cityPlan(t),neu=ort!==t;if(neu){leer();ort=t}
  const da=new Map([...docked(t).map(v=>["s"+v.id,v,1]),...S.riv.filter(v=>v.at===t).map(v=>["r"+(v.id??S.riv.indexOf(v)),v,0])].slice(0,P.h+1).map(x=>[x[0],x]));
  for(const[k,c]of L)if(!da.has(k)&&!c.weg){c.weg=1;c.k=-1;c.eil=1;c.el.style.pointerEvents="none";if(calm.matches||document.hidden){c.el.remove();L.delete(k)}else ziel(c,...draussen(c.x,c.y),0)}
  for(const[k,[,v,own]]of da){let c=L.get(k);const frei=()=>{const b=new Set([...L.values()].map(q=>q.k));let n=0;while(b.has(n))n++;return n};
   if(!c){const n=frei(),[x,y]=platz(P,n);c={v,own,k:n,x,y,a:KAIKURS,s:0,o:1,tx:null,fa:null,bild:null,el:document.createElementNS(NS,"g")};c.el.setAttribute("class","cship");c.el.dataset.cs=k;L.set(k,c);
    if(!neu&&!calm.matches&&!document.hidden){[c.x,c.y]=draussen(x,y);c.a=Math.atan2(y-c.y,x-c.x);c.o=0;c.s=120;c.eil=1;c.neu=1}}
   else if(c.weg){c.weg=0;c.k=frei();c.el.style.pointerEvents="";ziel(c,...platz(P,c.k),1)}
   c.v=v;if(c.el.parentNode!==kiste)kiste.append(c.el);inhalt(c);mal(c);if(c.neu){c.neu=0;ziel(c,...platz(P,c.k),1)}}}
 // Eigenes Schiff im Hafenbecken verholen
 function hin(id,x,y,nah){const c=L.get("s"+id);if(!c||c.weg)return false;c.eil=0;ziel(c,x,y,nah);return true}
 const leer=()=>{for(const c of L.values())c.el.remove();L.clear();ort=-1};
 return{sync,hin,leer,schiffe:L}})();
