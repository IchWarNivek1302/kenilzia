/* Schiffe im Hafen der Stadtansicht: eigene Ebene (#cwasser) über dem Kai. Sie fahren ein und aus, wenden stufenlos und
   behalten ihren Liegeplatz. Die Stadt selbst wird dafür nie neu gezeichnet. Nur fürs Auge, der Spielstand weiß davon nichts */
const KAIKURS=Math.atan(.5),HDREH=.95;
const wDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Am Kai liegt das Schiff längsseits, in die Richtung, die näher liegt
const kaiKurs=(a,v)=>hEins(v)||Math.abs(wDiff(KAIKURS,a))<=Math.PI/2?KAIKURS:KAIKURS+Math.PI;
// Gemalte Schiffe wie in Werft und Flotte. 8 Richtungen (img/karte/schiffe/r), fremde Bauarten und der Hulk haben nur eine Ansicht, die wird gespiegelt
const hModell=v=>v.jolly&&!foreign(v.k)?"pirat":MAPSHIP[v.k??1],hEins=v=>foreign(v.k)||v.k===7&&!v.jolly;
/* Stufenlos wenden mit 8 gemalten Ansichten: Zwischen zwei Ansichten wird das Bild in der Breite gestaucht und geschert, so wie sich
   die Längsachse auf dem Wasser dreht (Boden 2:1). An der Grenze wechselt weich die Ansicht. g = Kurs auf dem Boden, a = Kurs am Bildschirm */
const hBoden=a=>Math.atan2(Math.sin(a)*2,Math.cos(a));
function hLage(g,ri,eins){const g0=ri*Math.PI/4,d=clamp(wDiff(g,g0),-.5,.5),x=g0+d,W=q=>Math.abs(Math.cos(q))+.42*Math.abs(Math.sin(q)),c0=Math.cos(g0),quer=Math.abs(c0)<.3;
 let m=W(x)/W(g0),k=quer?-.5*Math.cos(x)/Math.sin(g0)*.6:.5*(Math.sin(x)-Math.sin(g0))/c0*.85;if(quer)m=1+(m-1)*.4;if(eins)k*=.5;return[m,k]}
function shipSvg(v,own,w,ri){const m=hModell(v),a=ri*Math.PI/4,[n,f]=shipView(a),eins=hEins(v),co=Math.cos(a),p=foreign(v.k)?"schiffe/fremd/"+m:eins?"schiffe/seite/"+m:"karte/schiffe/r/"+m+"_"+n,sail=own&&!v.jolly&&!foreign(v.k)?shipCol(v):null;if(!picOk(p))return"";
 const box=`x="${-w/2}" y="${-w*1.1}" width="${w}" height="${w*1.1}" preserveAspectRatio="xMidYMax meet"`;
 return`<g data-p="${p}" data-h="${sail||""}" data-t="${foreign(v.k)?"fremd":eins?"linen":HULL_MODELS[m]?.[1]||"linen"}"><ellipse cy="${-w*.05}" rx="${w*(eins?.4:.2+.2*Math.abs(co))}" ry="${w*.09}" fill="#08262f" opacity=".26"/><g class="sdreh"><g class="sbild"${(eins?co<-.1:f)?' transform="scale(-1 1)"':""} data-b="${box.replace(/"/g,"'")}"><image href="${sailHref(p,sail)}" ${box}/></g></g></g>`}
/* Wehende Segel: Aus jedem Bild wird einmal ein Streifen mit WEHN Bildern gerechnet, in dem Wellen durch das Tuch laufen (nur das Tuch, Rumpf
   und Masten stehen still). Gerechnet wird stückweise nebenbei, bis dahin steht das normale Bild da */
const WEHN=12,WEH=new Map();
function wehen(p,art,hex){const key=p+"|"+hex,o=WEH.get(key);if(o)return o.url?o:null;const i=pic(p);if(!picOk(p))return null;const z={};WEH.set(key,z);
 const w=i.naturalWidth,h=i.naturalHeight,cv=(b,c)=>Object.assign(document.createElement("canvas"),{width:b,height:c}),l=cv(w,h).getContext("2d",{willReadFrequently:true});let roh,q;
 try{l.drawImage(i,0,0);roh=l.getImageData(0,0,w,h).data;const t=hex&&sailPic(p,hex);if(t){l.clearRect(0,0,w,h);l.drawImage(t,0,0);q=l.getImageData(0,0,w,h).data}else q=roh}catch{return null}
 const M=tuchMaske(roh,w,h,art),u=w/230;
 const st=cv(w*WEHN,h),sx=st.getContext("2d"),out=l.createImageData(w,h),d=out.data;let fr=0;
 const teil=()=>{const ph=fr/WEHN*2*Math.PI;for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n++){const m=M[n],k=n*4;if(m<.01){d[k]=q[k];d[k+1]=q[k+1];d[k+2]=q[k+2];d[k+3]=q[k+3];continue}
   const X=x/u,Y=y/u,wl=ph-X*.075-Y*.05,fx=clamp(x-u*m*3.1*Math.sin(wl),0,w-1.01),fy=clamp(y-u*m*1.3*Math.sin(wl+1.1),0,h-1.01),x0=fx|0,y0=fy|0,ax=fx-x0,ay=fy-y0,a=(y0*w+x0)*4,b=a+4,c=a+w*4,e=c+4,
    wa=(1-ax)*(1-ay)*q[a+3],wb=ax*(1-ay)*q[b+3],wc=(1-ax)*ay*q[c+3],we=ax*ay*q[e+3],su=wa+wb+wc+we,li=1+.16*m*Math.sin(wl+.6);
   for(let j=0;j<3;j++)d[k+j]=su?(q[a+j]*wa+q[b+j]*wb+q[c+j]*wc+q[e+j]*we)/su*li:0;d[k+3]=su}
  sx.putImageData(out,fr*w,0);if(++fr<WEHN)return setTimeout(teil,8);st.toBlob(b=>{if(b){z.url=URL.createObjectURL(b);z.w=w;z.h=h}},"image/webp",.9)};
 setTimeout(teil,30);return null}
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
  if(calm.matches){c.x=x;c.y=y;c.a=nah?kaiKurs(c.a+d,c.v):c.a+d;c.tx=null;c.o=1;mal(c)}else los()};
 const los=()=>{if(!lauf){let vor=performance.now();const f=t=>{lauf=0;if(schritt(Math.min(.05,Math.max(0,t-vor)/1000)))lauf=requestAnimationFrame(f);vor=t};lauf=requestAnimationFrame(f)}};
 function schritt(dt){if(cityOn<0)return false;let an=false;
  for(const[key,c]of L){if(c.tx==null&&c.fa==null&&c.bild===c.soll&&c.o>=1)continue;an=true;
   if(c.tx!=null){const dx=c.tx-c.x,dy=c.ty-c.y,r=Math.hypot(dx,dy),d=wDiff(Math.atan2(dy,dx),c.a);c.z+=dt;
    if(r<3||c.z>45){if(c.weg){c.el.remove();L.delete(key);REGUNG.neu();continue}c.x=c.tx;c.y=c.ty;c.tx=null;c.s=0;if(c.nah)c.fa=kaiKurs(c.a,c.v)}
    else if(r<14&&!c.weg){c.s=Math.max(14,c.s*.95);const k=Math.min(1,c.s*dt/r);c.x+=dx*k;c.y+=dy*k}
    else{if(c.um&&Math.abs(d)<2.2)c.um=0;c.a+=c.um?c.um*HDREH*dt:clamp(d,-HDREH*dt,HDREH*dt);
     const soll=Math.min(c.eil?170:125,18+(c.weg?200:r))*Math.max(r>110?.12:0,Math.cos(d));c.s+=(soll-c.s)*Math.min(1,dt*2);c.x+=Math.cos(c.a)*c.s*dt;c.y+=Math.sin(c.a)*c.s*dt}
    c.o=c.weg?Math.min(c.o,Math.max(.02,r/140)):Math.min(1,c.o+dt*1.4)}
   else{c.o=1;if(c.fa!=null){const d=wDiff(c.fa,c.a);if(Math.abs(d)<.03){c.a=c.fa;c.fa=null}else c.a+=clamp(d,-HDREH*dt,HDREH*dt)}}
   mal(c)}
  return an}
 function mal(c){const o=c.el;o.style.transform=`translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`;o.style.opacity=c.o<1?c.o.toFixed(2):"";o.dataset.y=c.y;
  for(let n;(n=o.nextElementSibling)&&+n.dataset.y<c.y;)n.after(o);for(let n;(n=o.previousElementSibling)&&+n.dataset.y>c.y;)n.before(o);
  // Richtung erst wechseln, wenn der Kurs klar weiter ist, sonst zappelt das Bild an der Grenze
  const g=hBoden(c.a),eins=hEins(c.v);if(eins)c.soll=Math.cos(g)>.12?1:Math.cos(g)<-.12?3:c.soll??1;else if(c.soll==null||Math.abs(wDiff(g,c.soll*Math.PI/4))>.44)c.soll=(Math.round(g*4/Math.PI)%8+8)%8;
  const lage=()=>{const e=o.querySelector(".srumpf")?.lastElementChild?.querySelector(".sdreh"),z=hLage(g,c.soll,eins).map(x=>x.toFixed(3)).join(" ");if(e&&e.dataset.z!==z){e.dataset.z=z;e.setAttribute("transform",`matrix(${z} 0 1 0 0)`)}};
  if(c.soll===c.bild)return lage();const svg=shipSvg(c.v,c.own,c.w,c.soll);if(!svg)return los();c.bild=c.soll;
  // Das alte Bild bleibt stehen, bis das neue geladen ist, sonst blinkt es
  const b=o.querySelector(".srumpf"),alt=[...b.children];b.insertAdjacentHTML("beforeend",svg);lage();const g2=b.lastElementChild,neu=g2.querySelector("image");if(!alt.length)return;const weg=()=>alt.forEach(e=>e.remove());g2.style.opacity=0;neu.onerror=()=>{g2.style.opacity="";weg()};neu.onload=()=>{g2.style.transition="opacity .16s";requestAnimationFrame(()=>{g2.style.opacity="";setTimeout(weg,170)})}}
 // Segel wehen lassen: Streifen einhängen, sobald er fertig ist, dann Bild für Bild weiterschieben
 function segel(t){let n=0;for(const c of L.values()){n++;const ruht=c.tx==null&&c.fa==null;const r=c.el.querySelector(".srumpf")?.lastElementChild;if(!r)continue;const f=(Math.floor(t*8)+n*5)%WEHN;let e=r._weh;
   if(!e){if(!ruht)continue;const z=wehen(r.dataset.p,r.dataset.t,r.dataset.h);if(!z)continue;const b=r.querySelector(".sbild"),alt=b.firstElementChild;b.insertAdjacentHTML("beforeend",`<svg ${b.dataset.b.replace(/'/g,'"')} viewBox="0 0 ${z.w} ${z.h}"><image href="${z.url}" width="${z.w*WEHN}" height="${z.h}"/></svg>`);
    e=r._weh={i:b.lastElementChild.firstElementChild,w:z.w,f:-1};e.i.addEventListener("load",()=>alt.remove(),{once:true})}
   if(e.f!==f){e.f=f;e.i.setAttribute("x",-f*e.w)}}}
 // Inhalt nur neu schreiben, wenn sich am Schiff etwas geändert hat
 function inhalt(c){const v=c.v,own=c.own,g=grade(v),w=TW*(.95+KINDS[v.k??1][1]/700),cap=own&&capOf(v),sig=[v.name,v.k,g,v.jolly,own&&shipCol(v),cap?.name].join("|");if(sig===c.sig)return;c.sig=sig;c.w=w;c.bild=null;if(!foreign(v.k)&&!hEins(v))for(let n=0;n<5;n++)pic("karte/schiffe/r/"+hModell(v)+"_"+n);// alle Ansichten vorladen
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
 return{sync,hin,leer,segel,schiffe:L}})();
