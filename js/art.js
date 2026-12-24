// Zeichnungen: Küsten, Bäume, Städte, Schiffe
/* Karte */
const cv=$("cv"),cx=cv.getContext("2d"),V={x:0,y:0,z:1,w:1,h:1};
const L=new Path2D();LAND.forEach(p=>{p.forEach(([x,y],i)=>i?L.lineTo(x,y):L.moveTo(x,y));L.closePath()});
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const spot=(m,far)=>{for(let k=0;k<400;k++){const x=rnd()*(W+900)-450,y=rnd()*(H+1100)-550;if([[0,0],[m,0],[-m,0],[0,m],[0,-m]].every(([a,b])=>isLand(x+a,y+b))&&T.every(t=>Math.hypot((x-t[1])*.8,y-t[2]+20)>far))return[x,y]}};
const waves=[];
for(let i=0;i<1500&&waves.length<170;i++){const x=rnd()*W,y=rnd()*H;if(openSea[(y/C|0)*NX+(x/C|0)]&&waves.every(w=>Math.hypot(w[0]-x,w[1]-y)>62))waves.push([x,y])}
const sprite=(svg,x,y,w,h)=>{const o={x,y,w,h,c:null},im=new Image;im.onload=()=>{const c=document.createElement("canvas");c.width=w*3;c.height=h*3;c.getContext("2d").drawImage(im,0,0,w*3,h*3);o.c=c;dirty=true};im.src="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*3}" height="${h*3}" viewBox="${x} ${y} ${w} ${h}">${svg}</svg>`);return o};
const stamp=(s,x,y,k=1)=>{if(s.c)cx.drawImage(s.c,x+s.x*k,y+s.y*k,s.w*k,s.h*k)};
const tree=sprite(`<ellipse cx="7" cy="2" rx="17" ry="5" fill="#0003"/><path d="M-2 0h4v-9h-4z" fill="#5c3b22"/><path d="M0-48C5-32 13-18 15-7Q0-1-15-7C-13-18-5-32 0-48Z" fill="#3f6b36"/><path d="M0-48C5-32 13-18 15-7Q8-4 3-4Q6-24 0-48Z" fill="#28502c"/>`,-18,-50,44,60);
const rock=sprite(`<ellipse cx="10" cy="0" rx="62" ry="9" fill="#0002"/><path d="M-54 0Q-34-30-22-58L-10-50 4-84 20-60 30-66Q44-30 60 0Q0 10-54 0Z" fill="#8f9a94"/><path d="M4-84 20-60 30-66Q44-30 60 0Q40 6 14 6Q22-30 4-84Z" fill="#66746f"/><path d="M4-84-10-50 0-54 8-46 14-56 20-60Z" fill="#fff"/>`,-58,-88,134,102);
const house=(x,y,w,h,c)=>`<path d="M${x} ${y}v${-h}l${w/2} ${-w*.7}l${w/2} ${w*.7}v${h}z" fill="${c}"/><path d="M${x+w/2} ${y}v${-h-w*.7}l${w/2} ${w*.7}v${h}z" fill="#0002"/><path d="M${x-3} ${y-h+2}l${w/2+3} ${-w*.7-4}l${w/2+3} ${w*.7+4}" stroke="#8e2415" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M${x+w/2-3} ${y}v-10h6v10z" fill="#3b2418"/><path d="M${x+w/2-3} ${y-h+1}h6v7h-6z" fill="#ffe08a"/>`;
const towns=[0,1,2,3,4,5].map(i=>sprite(`<ellipse cx="6" cy="1" rx="52" ry="8" fill="#0003"/>${i%2?`<path d="M-10-28V-70H14V-28Z" fill="#b5654a"/><path d="M2-28V-70H14V-28Z" fill="#0002"/><path d="M-13-70V-82H-6V-76H-1V-82H5V-76H10V-82H17V-70Z" fill="#8e4630"/>`:`<path d="M-7-58L2-${88+i*4}L11-58Z" fill="#54717a"/><path d="M-7-28V-60H11V-28Z" fill="#e9e3d3"/><path d="M2-28V-60H11V-28Z" fill="#0002"/>`}${house(-44,0,26,22+i%2*8,["#e0894f","#f4ead2","#d8694a"][i%3])}${house(20,0,25,24+i%3*4,["#f4ead2","#e0894f","#b9c9c4"][i%3])}${house(-16,0,30,18+i%3*5,["#d8694a","#f1cf7a","#b9c9c4"][i%3])}`,-50,-112,112,124));
const hull=(a,b,fl="#f0b429")=>`<path d="M-40 12Q0 24 40 12" stroke="#bfe6e2" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-34-10Q-30 14-14 15H16Q31 12 36-14L24-8H-22Z" fill="#7a4526"/><path d="M-32-1Q0 7 33-3" stroke="#4d2915" stroke-width="3" fill="none"/><path d="M-37-20h16v12h-13z" fill="#93572f"/><path d="M0-8V-66" stroke="#3b2418" stroke-width="4"/><path d="M-22-58H22Q30-38 23-18Q0-10-21-18Q-14-38-22-58Z" fill="${a}"/><path d="M-8-58H8Q15-36 8-14Q0-13-8-14Q-1-36-8-58Z" fill="${b}"/><path d="M0-66l17 5-17 5z" fill="${fl}"/>`;
const boats=KINDS.map(k=>sprite(hull("#fff",k[4]),-44,-70,88,92)),foe=sprite(hull("#3a4f55","#5d767d"),-44,-70,88,92),BS=KINDS.map((k,i)=>i===10?1.02:Math.min(1.2,.45+Math.sqrt(k[1])/30));
const rogue=sprite(hull("#2b2b2e","#111114","#d8382a")+`<circle cx="0" cy="-38" r="7" fill="#e9e3d3"/><path d="M-3-37h2v2h-2zM1-37h2v2h-2z" fill="#111"/><path d="M-6-28L6-24M6-28L-6-24" stroke="#e9e3d3" stroke-width="2"/>`,-44,-70,88,92);
const crate=sprite(`<path d="M-20 8Q0 15 20 8" stroke="#bfe6e2" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="rotate(-9)"><path d="M-13-13H13V9H-13Z" fill="#a8703d"/><path d="M0-13H13V9H0Z" fill="#8a5a33"/><path d="M-13-13H13V9H-13ZM-13-6H13M-13 2H13" fill="none" stroke="#5f3a1d" stroke-width="2"/></g><path d="M4-13V-28" stroke="#5f3a1d" stroke-width="2"/><path d="M4-28L17-24L4-19Z" fill="#f0b429"/>`,-24,-32,48,48);
const gIcon=ICON.map(x=>sprite(x,0,0,24,24));
// Bilder aus img/ (freigestellte Sprites). pic lädt einmal, picDraw zeichnet mit Anker (Standard: unten Mitte).
const PICS={};
const pic=p=>PICS[p]||(PICS[p]=Object.assign(new Image(),{onload:()=>dirty=true,src:`img/${p}.webp`}));
const picOk=p=>{const i=pic(p);return i.complete&&i.naturalWidth>0};
// Schiffe in 5 Ansichten (img/karte/schiffe/r/<name>_<v>): 0 rechts, 1 rechts unten, 2 zum Betrachter, 3 rechts oben weg, 4 Heck.
// Aus dem Kurswinkel (Bildschirm, y nach unten) wird Ansicht, Spiegeln und der Rest-Winkel für sanftes Drehen.
const SVIEW=[[0,0],[1,0],[2,0],[1,1],[0,1],[3,1],[4,0],[3,0]];
const shipView=a=>{const t=((a%6.2832)+6.2832)%6.2832/(Math.PI/4),s=Math.round(t)%8;return[...SVIEW[s],(t-Math.round(t))*Math.PI/4]};
// Schiffsbild mit gefärbtem Segel: helles, wenig sattes Tuch wird in der Spielerfarbe eingefärbt (Kreuz, Holz und die Gischt unten bleiben)
// Gehört der Bildpunkt zum Segeltuch (0 bis 1)? art: linen, red, tan, black (HULL_MODELS) oder fremd (nur nach Höhe)
function tuch(art,x,y,w,h,a,k){if(a[k+3]<40)return 0;const r=a[k],g=a[k+1],b=a[k+2],mx=Math.max(r,g,b),s=mx?(mx-Math.min(r,g,b))/mx:0,hoch=clamp((.72-y/h)/.12,0,1);
 if(art==="fremd")return clamp((.6-y/h)/.25,0,1);
 if(art==="red")return hoch*clamp(((r-g)/(r||1)-.42)/.12,0,1)*(r>70?1:0);
 if(art==="tan")return hoch*clamp(((r-g)/(r||1)-(y<h*.5?.1:.24))/.06,0,1)*(r>(y<h*.5?70:95)?1:0);
 if(art==="black")return hoch*clamp((105-mx)/25,0,1)*(mx<55&&y<h*.5?1:clamp((.5-s)/.1,0,1));
 return y>h*.86?0:clamp((mx-125)/40,0,1)*clamp((.42-s)/.08,0,1)}
// Maske des ganzen Tuchs: Kreuz, Nähte und Taue im Segel werden mitgenommen (weich ausbreiten, dann glätten)
function tuchMaske(roh,w,h,art){let M=new Float32Array(w*h);for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n++)M[n]=tuch(art,x,y,w,h,roh,n*4);
 const rad=Math.max(2,Math.round(4*w/230)),glatt=(A,ver)=>{const B=new Float32Array(w*h),N=ver?h:w,Q=ver?w:h,st=ver?w:1,zl=ver?1:w;for(let a=0;a<Q;a++){let sum=0;const at=k=>A[a*zl+clamp(k,0,N-1)*st];for(let k=-rad;k<=rad;k++)sum+=at(k);for(let k=0;k<N;k++){B[a*zl+k*st]=sum/(2*rad+1);sum+=at(k+rad+1)-at(k-rad)}}return B};
 M=glatt(glatt(M),1);for(let n=0;n<M.length;n++)M[n]=clamp((M[n]-.22)/.45,0,1);return glatt(glatt(M),1)}
const tuchArt=p=>HULL_MODELS[/r\/([a-z]+)_\d$/.exec(p)?.[1]]?.[1]||"linen";
const tintCache=new Map();
function sailPic(p,hex){const i=pic(p);if(!i.complete||!i.naturalWidth)return null;const key=p+hex;let c=tintCache.get(key);if(c)return c;
 c=document.createElement("canvas");c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(i,0,0);
 try{const d=x.getImageData(0,0,c.width,c.height),a=d.data,[R,G,B]=[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16));
  const art=tuchArt(p),W=c.width,ref={linen:225,red:92,tan:128,black:62}[art],M=art==="linen"?null:tuchMaske(a,W,c.height,art);
  for(let k=0;k<a.length;k+=4){if(a[k+3]<20)continue;const r=a[k],g=a[k+1],b=a[k+2],t=M?clamp(M[k/4]*1.6-.3,0,1):tuch(art,k/4%W,k/4/W|0,W,c.height,a,k),l=Math.min(1.25,(r+g+b)/3/ref);if(!t)continue;a[k]=r*(1-t)+Math.min(255,R*l)*t;a[k+1]=g*(1-t)+Math.min(255,G*l)*t;a[k+2]=b*(1-t)+Math.min(255,B*l)*t}
  x.putImageData(d,0,0)}catch{}
 if(tintCache.size>200)tintCache.delete(tintCache.keys().next().value);tintCache.set(key,c);return c}
function picDraw(c,p,x,y,w,ax=.5,ay=1,sail=null){const t=sail&&sailPic(p,sail);if(t){const h=w*t.height/t.width;c.drawImage(t,x-w*ax,y-h*ay,w,h);return true}const i=pic(p);if(!i.complete||!i.naturalWidth)return false;const h=w*i.naturalHeight/i.naturalWidth;c.drawImage(i,x-w*ax,y-h*ay,w,h);return true}
// Echte Schiffe zum Drehen: je Bauart ein Sammelbild mit 36 Ansichten in 5°-Schritten (img/schiffe/dreh, erzeugt mit werkzeug/schiffe_drehen.py),
// die andere Hälfte wird gespiegelt. Werte: Drehpunkt x, y und Schiffslänge als Anteil einer Ansicht. Bauarten ohne Eintrag werden wie bisher gezeichnet
const DREH={kogge:[.495,.773,.911],schnigge:[.513,.761,.891],holk:[.511,.78,.887],kraweel:[.494,.781,.899],karacke:[.49,.797,.884],ewer:[.513,.766,.874],hulk:[.453,.769,.923],kaperjolle:[.489,.744,.922],windlaeufer:[.453,.761,.952],orlog:[.466,.785,.89],kriegsholk:[.455,.798,.846],pirat:[.459,.79,.951]};
// Kurs am Bildschirm in Kurs auf dem Boden umrechnen (Boden 2:1)
const hBoden=a=>Math.atan2(Math.sin(a)*2,Math.cos(a));
// Schritt 0 bis 71 (je 5°, 0 = Bug rechts, 18 = Bug zum Betrachter) → Spalte, Zeile, gespiegelt
function drehBild(n){let k=((n%72)+72)%72;if(k>36)k-=72;const f=Math.abs(k)>18;if(f)k=(k>0?36:-36)-k;k=Math.min(k,17)+18;return[k%6,k/6|0,f]}
// Sammelbild mit gefärbten Segeln, klein (Karte) oder groß (Hafen). null, solange es noch lädt
const drehCache=new Map();
function drehTuch(m,hex,gross){const key=m+(hex||"")+(gross?"+":""),da=drehCache.get(key);if(da){drehCache.delete(key);drehCache.set(key,da);return da}
 const p="schiffe/dreh/"+m;if(!picOk(p)|(hex?!picOk(p+"_s"):0))return null;
 const w=gross?1536:768,neu=()=>{const c=document.createElement("canvas");c.width=c.height=w;const x=c.getContext("2d");x.imageSmoothingQuality="high";return[c,x]},[c,x]=neu();x.drawImage(pic(p),0,0,w,w);
 if(hex){const[t,y]=neu(),s=()=>y.drawImage(pic(p+"_s"),0,0,w,w);s();y.globalCompositeOperation="multiply";y.fillStyle=hex;y.fillRect(0,0,w,w);y.globalCompositeOperation="destination-in";s();x.drawImage(t,0,0)}
 if(drehCache.size>=24)drehCache.delete(drehCache.keys().next().value);drehCache.set(key,c);return c}
// Schiff auf eine Zeichenfläche: Drehpunkt bei x, y, lang = Länge von der Seite gesehen. false, solange das Bild fehlt
function drehDraw(c,m,a,x,y,lang,hex=null){const D=DREH[m];if(!D)return false;const q=lang/D[2],M=c.getTransform(),i=drehTuch(m,hex,q*Math.hypot(M.a,M.b)>190);if(!i)return false;
 const[sp,ze,f]=drehBild(Math.round(hBoden(a)*36/Math.PI)),w=i.width/6;c.save();c.translate(x,y);if(f)c.scale(-1,1);c.drawImage(i,sp*w,ze*w,w,w,-D[0]*q,-D[1]*q,q,q);c.restore();return true}
// Bildadresse für den Hafen. Gefärbte Segel kommen nach, sobald sie gerechnet sind
const drehUrls=new Map();
function drehUrl(m,hex,fertig){const roh=`img/schiffe/dreh/${m}.webp`,key=m+hex;if(!hex)return roh;const u=drehUrls.get(key);if(u)return u;
 let n=0;const los=()=>{if(drehUrls.has(key))return fertig(drehUrls.get(key));const c=drehTuch(m,hex,true);if(!c)return++n<80?setTimeout(los,150):0;try{c.toBlob(b=>{drehCache.delete(key+"+");if(!b)return;if(!drehUrls.has(key))drehUrls.set(key,URL.createObjectURL(b));fertig(drehUrls.get(key))},"image/webp",.85)}catch{}};los();return roh}
// Schiffsbilder je Typ (Reihenfolge wie KINDS)
const SHIPIMG=["schnigge","kogge","holk","kraweel","karacke","ewer","kaperjolle","hulk","orlog","windlaeufer","kriegsholk","sturmschwalbe","eisenkrone","sonnenfalke","walruecken","seegurke","nachtrochen"];
const MAPSHIP=["schnigge","kogge","holk","kraweel","karacke","ewer","kaperjolle","hulk","orlog","windlaeufer","kriegsholk","sturmschwalbe","eisenkrone","sonnenfalke","walruecken","seegurke","nachtrochen"];
// Ort auf der Karte nach Größe und Lage
const townImg=i=>i===HOME?"heimat":isOwn(i)&&!ICY.includes(i)?["dorf","dorf","hafen","mauerstadt","grossstadt","grossstadt"][own(i)?.st||0]:ICY.includes(i)?"schneestadt":[19,20,21].includes(i)?"flussstadt":T[i][5]>=6000?"grossstadt":T[i][5]>=4400?"mauerstadt":T[i][5]>=3000?"hafen":"dorf";
// Treibgut: Bernstein, Pelz und Kostbares bekommen eigene Bilder
const lootImg=l=>l.rich?"truhe":/Bernstein/.test(G[l.g][0])?"bernstein":/Pelz/.test(G[l.g][0])?"pelz":l.g%2?"kiste":"fass";

// Drehbare Schiffe: orthografische Projektion, Bug auf +X, Höhe auf +Z.
// Anzahl Masten, Farbe, Rahsegel mit Kreuz, Lateiner, Heckaufbau, Breite, Stückpforten.
const HULL_MODELS={
 schnigge:[1,"linen",1,0,4,12,0],kogge:[1,"linen",1,0,12,16,0],holk:[2,"linen",1,0,15,17,3],
 kraweel:[3,"linen",0,1,7,13,2],karacke:[3,"linen",0,0,15,18,6],ewer:[1,"tan",0,0,3,14,0],
 kaperjolle:[1,"black",0,0,9,13,2],orlog:[3,"linen",1,0,12,17,7],windlaeufer:[3,"linen",0,0,9,13,3],
 kriegsholk:[3,"red",0,0,14,18,8],pirat:[3,"black",0,0,14,17,6]
};

// Segelfarben der Spieler: Pastell und gräulich, damit sie zum Kartenbild passen
const SEGEL=[["Taubenblau","#8fa9c4"],["Salbei","#a3bd97"],["Altrosa","#cf9f9f"],["Lavendel","#ab9fcb"],["Sand","#d6c393"],["Schiefer","#97a1a9"],["Petrol","#86b2b0"],["Ocker","#cba873"],["Weinrot","#b0525a"],["Tannengrün","#5f9169"],["Königsblau","#5479b8"],["Gold","#dfb545"]];
// Bildadresse mit gefärbtem Segel für <image>. Ist das Bild noch nicht geladen, erst einmal das normale
function sailHref(p,hex){const c=hex&&sailPic(p,hex);if(!c)return`img/${p}.webp`;if(!c.url)try{c.url=c.toDataURL("image/webp")}catch{return`img/${p}.webp`}return c.url}
const sailPal=h=>[blend(h,"#2a2018",.4),h,blend(h,"#ffffff",.5)];
function projectHull(c,name,angle,tier=0,sail=null){
 if(RARE_MODELS[name])return projectRareHull(c,name,angle,tier);
 const [masts,cloth,cross,lateen,castle,beam,guns]=HULL_MODELS[name]||HULL_MODELS.kogge;
 const tilt=.54,a=Math.atan2(Math.sin(angle)/tilt,Math.cos(angle)),co=Math.cos(a),si=Math.sin(a);
 const project=([x,y,z])=>[x*co-y*si,(x*si+y*co)*tilt-z*.88];
 const outline="#402918",rope="#483221",gold=tier>=3?"#ffdb65":"#dbad60",black=cloth==="black",red=cloth==="red";
 let palette={linen:["#c4ac87","#ebddbc","#fff3d4"],red:["#712720","#a43c30","#cc6040"],black:["#1b2024","#373938","#50514c"],tan:["#865032","#ad7446","#ca9260"]}[cloth];
 if(tier>=2||vessel>=17)palette=rich(palette);
 if(sail)palette=sailPal(sail);
 c.lineJoin="round";c.lineCap="round";
 function path(points,fill=null,ink=outline,w=.85){
  c.beginPath();points.forEach((v,i)=>{const [x,y]=project(v);if(i)c.lineTo(x,y);else c.moveTo(x,y)});
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(ink){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}
 }
 const line=(u,v,color=rope,w=.72)=>path([u,v],null,color,w);
 const ring=(scale,h)=>[[-46,-.57],[-30,-.91],[-5,-1],[19,-.9],[38,-.55],[52,0],[38,.55],[19,.9],[-5,1],[-30,.91],[-46,.57]].map(([x,y])=>[x*scale,y*beam*scale,h+Math.pow(Math.abs(x)/52,3)*7]);
 
 for(let j=0;j<4;j++){
  const lo=ring(.82+j*.045,j*3),hi=ring(.865+j*.045,j*3+3);
  for(let i=0;i<lo.length;i++){
   const k=(i+1)%lo.length;
   if((lo[k][0]-lo[i][0])*co-(lo[k][1]-lo[i][1])*si>0)continue;
   path([lo[i],lo[k],hi[k],hi[i]],["#56331f","#88532a","#996437","#b78649"][j],outline,.65)
  }
 }
 path(ring(1,12),"#cf9957",outline,1.4);
 for(let i=-8;i<=8;i+=4)line([-41,i,16],[36,i,15],"#986034",.6);
 path(ring(1,13),null,tier?"#ffdb68":gold,tier?2.8:1);
 if(tier>=2)path(ring(.96,6),null,bright,3);
 if(tier>=3)path(ring(.935,3),null,"#ffca60",1.55);
 if(name==='hulk'||name==='ewer'||name==='schnigge')for(let x of [-27,-15,14,24])tower(x,9,5,14,5);
 if(name==='kaperjolle')for(let x=-25;x<30;x+=11)for(let d of [-1,1])line([x,d*7,16],[x-12,d*28,0],'#b97f39',2);
 
 const side=co>0?1:-1;
 for(let j=0;j<guns;j++){
  const x=-29+57*(j+.5)/guns,y=side*beam*(.95-.00014*x*x);
  path([[x-2,y,7],[x+2,y,7],[x+2,y,11],[x-2,y,11]],"#231c15","#dda657",.55)
 }
 function tower(x,l,b,z,h){
  const top=[[x,-b,z+h],[x+l,-b,z+h],[x+l,b,z+h],[x,b,z+h]];
  for(let j=0;j<4;j++){
   const u=top[j],v=top[(j+1)%4];
   if((v[0]-u[0])*co-(v[1]-u[1])*si>0)continue;
   path([u,v,[v[0],v[1],z],[u[0],u[1],z]],j%2?"#794022":"#92572b");
   const n=Math.max(2,Math.round(Math.hypot(u[0]-v[0],u[1]-v[1])/4));
   for(let i=0;i<n;i++){
    const p=[u[0]+(v[0]-u[0])*i/n,u[1]+(v[1]-u[1])*i/n];
    line([...p,z],[...p,z+h+2],i%2?outline:gold,1.1)
   }
  }
  
 path(top,tier>=3?deep:"#b68142",gold,1);
 if(tier>=2&&x<-30){
  for(let d of [-1,1]){
    line([x,d*b,z+1],[x+l,d*b,z+1],gold,1.9);line([x,d*b,z+h],[x+l,d*b,z+h],gold,1.9)
    for(let i=1;i<5;i++){let u=x+i*l/5;line([u,d*b,z+3],[u,d*b,z+h-2],tier===4?"#fff0a5":bright,1.6)}
  }
  for(let i=-2;i<=2;i++){let y=i*b*.4;line([x,y,z+1],[x,y,z+h],i%2===0?gold:bright,1.9)}
  line([x,-b,z+1],[x,b,z+1],gold,1.6);line([x,-b,z+h],[x,b,z+h],gold,2)
  if(tier>=3){
    for(let d of [-1,1])path([top[d===1?3:0],top[d===1?2:1],[x+l-2,0,z+h+7],[x+2,0,z+h+7]],deep,gold,1.4);
    if(tier===4)for(let y of [b,-b]){line([x,y,z+h],[x,y,z+h+11],gold,1.6);path([[x-2,y,z+h+7],[x+2,y,z+h+7],[x+2,y,z+h+11],[x-2,y,z+h+11]],"#fff2a1",gold,.9)}
  }
 }

 }
 line([31,0,13],[63,0,29],outline,2.4);
 line([31,0,14],[63,0,30],gold,.7);
 if(tier>=2){
  if(tier>=2)for(let j=0;j<6;j++){let x=j*11-29,y=side*beam*(.95-.00014*x*x);path([[x-3,y,13],[x+3,y,13],[x+2.5,y,9],[x,y,6],[x-2.5,y,9]],j%2?deep:bright,"#ffdd77",1.3)}
  line([56,0,26],[56,0,43],outline,1.8);
  path([[56,0,43],[39,1,39],[56,0,35]],tier===4?"#ffcf35":"#147984",outline,1)
 }
 
 if(tier>=3){
  for(let d of [-1,1]){
   for(let j=0;j<4;j++)path([[49-j*3,0,21-j],[64-j*3,d*(3+j),31+j*.6],[55-j*3,d*(5+j),19-j*.4]],j%2?"#ffc741":"#ffdf79","#78391d",.75);
  }
  path([[52,0,23],[59,0,34],[66,0,35],[71,0,31],[64,0,31],[62,0,26],[63,0,20]],"#ffe37f","#8d491c",1)
 }
 const spars=masts===1?[[0,84,48]]:masts===2?[[-11,89,43],[24,63,31]]:[[-30,61,24],[-3,91,40],[26,68,31]];
 const pieces=[[-38,()=>tower(-46,17,beam*.65,16,castle+(tier>=3?7:0))],[38,()=>tower(31,11,beam*.42,16,castle*.42)]];
 for(const [x,h,b] of spars){
  const main=h>=84;
  pieces.push([x,()=>{
   const base=[x,0,13],peak=[x,0,h]; if(tier>=2){line(peak,[x,0,h+8],gold,1.4);path([[x,0,h+8],[x-11,1,h+10],[x-28,1,h+3],[x-16,3,h+3],[x-24,2,h],[x-10,1,h+1],[x,0,h-1]],bright,"#ffdc82",1)}
   line(base,peak,outline,3);line([x-1,0,13],[x-1,0,h],gold,.8);
   line(peak,[x<0?-45:51,0,19]);line([x,0,h-10],[x>0?62:-38,0,25]);
   for(const dir of [-1,1])for(const offset of [-8,-3,2])line([x,0,h-12],[x+offset,dir*beam*.8,14],"#443120cc",.65);
   if(main&&castle>8)tower(x-3,6,3,h-10,4);
   const flag=tier>=2?bright:black?"#252423":red?"#efb03e":"#ae3426";
   path([peak,[x-7,1,h+1],[x-16,0,h-2],[x-7,1,h-4],[x,0,h-5]],flag,outline,.55);
   line([x,0,h-2],[x-9,1,h-1],black?"#eee3c5":"#ffe6a1",1);
   if(lateen||masts===3&&x===-30&&!red&&!black){
    line([x-15,0,h],[x+12,0,23],outline,2);
    path([[x-14,0,h-2],[x+9,0,25],[x-4,5,26],[x-15,1,30]],palette[1],outline,.9);
    if(main&&tier>=2)line([x-13,1,h-8],[x-13,1,31],tier===4?"#ffe68a":"#ffbe40",3);
    line([x-12,0,h-6],[x-5,4,28],palette[0],1);return
   }
   function sail(top,depth,width,emblem){
    const sheet=(u,v)=>[x+width*(.32*u+.23*Math.sin(v*Math.PI)+.035*Math.cos(u*3)),width*u*(1-.12*v),top-depth*v-3*u*u*v];
    line(sheet(-.56,0),sheet(.56,0),outline,2.6);
    for(let i=0;i<8;i++){
     const u=-.5+i/8,v=u+.125,poly=[];
     for(let k=0;k<=6;k++)poly.push(sheet(u,k/6));
     for(let k=6;k>=0;k--)poly.push(sheet(v,k/6));
     path(poly,palette[i===0||i===7?0:i<4?2:1],"#51351e60",.45)
    }
    for(const u of [-.5,.5])path(Array.from({length:7},(_,i)=>sheet(u,i/6)),null,outline,.85);
    
 if(tier>=2){for(const v of [.04,.96])path(Array.from({length:11},(_,i)=>sheet(-.5+i*.1,v)),null,"#ffcf60",tier>=3?1.7:1.0)}
 if(tier===4){for(const u of [-.32,.32])path(Array.from({length:8},(_,i)=>sheet(u,i/7)),null,"#ffe987",.8);
 for(const u of [-.4,.4])for(let j of [.2,.5,.8])path([[u-.04,j],[u,j-.09],[u+.04,j],[u,j+.09]].map(([u,v])=>sheet(u,v)),"#fff4c0",null)}
 if(main&&vessel>=17){
 let styl=emblems[(vessel-17)%emblems.length];
 path(styl.map(([u,v])=>sheet(u*.36,.51+v*.39)),"#fff8df",gold,.65);
 }if(main&&tier>=3){
     for(const u of [-.42,.42])path(Array.from({length:7},(_,i)=>sheet(u,i/6)),null,tier===4?"#fff38b":"#ffcb50",2.5);
    }
    if(main&&tier>=2&&!emblem&&vessel<17)path([[0,.18],[.24,.5],[0,.82],[-.24,.5]].map(([u,v])=>sheet(u,v)),"#fff2ce","#ffce55",1.6);
    if(emblem){
     const paint=tier>=2?(vessel===10?"#221420":"#ae1a24"):"#a53626";
     path([[-.07,.08],[.07,.08],[.05,.4],[.31,.35],[.31,.56],[.05,.52],[.08,.88],[-.08,.88],[-.05,.52],[-.31,.56],[-.31,.35],[-.05,.4]].map(([u,v])=>sheet(u,v)),paint,null)
    }
   }
   if(masts===3&&main){sail(h-10,18,b*.72,false);sail(h-31,34,b,!!cross)}
   else sail(h-11,h-33,b,!!cross)
  }])
 }
 pieces.sort((u,v)=>(u[0]-v[0])*si).forEach(([,draw])=>draw())
}

// Sechs eigenständige Risse nach den Entwürfen; die Geometrie wird in 5°-Schritten projiziert.
const RARE_MODELS={
 sturmschwalbe:{beam:9,depth:8,colors:["#391d17","#694124","#926138"],trim:"#e6bf64",sail:["#124f56","#2d9d9a","#65c8bc"],rig:"lateen",masts:[[-18,77],[19,61]]},
 eisenkrone:{beam:20,depth:20,colors:["#18191d","#323036","#44434b"],trim:"#e9b64d",sail:["#581c23","#a32c31","#ce5042"],rig:"square",masts:[[-29,79],[0,102],[29,76]],guns:10,castle:24},
 sonnenfalke:{beam:16,depth:14,colors:["#162443","#214a87","#416395"],trim:"#f8cc62",sail:["#bfa67d","#e9d8b1","#fff3d3"],rig:"square",masts:[[-25,78],[7,96],[32,61]],guns:4,castle:16},
 walruecken:{beam:24,depth:18,colors:["#382a24","#654934","#8e623a"],trim:"#cf8640",sail:["#8f351c","#d66b28","#f3a24b"],rig:"junk",masts:[[-25,72],[5,91],[32,66]],castle:18},
 seegurke:{beam:10,depth:7,length:.69,colors:["#384034","#69593a","#887446"],trim:"#967a47",sail:["#807352","#b6a17b","#d8caab"],rig:"rag",masts:[[0,62]]},
 nachtrochen:{beam:6,depth:9,colors:["#382f31","#5e4d44","#8b7555"],trim:"#e2c888",sail:["#10182e","#243356","#3e4d79"],rig:"crab",masts:[[-21,79],[18,72]],double:true}
};
const rareNames=Object.keys(RARE_MODELS);

function projectRareHull(c,name,angle,tier=0){
 const m={...RARE_MODELS[name]},tilt=.54,a=Math.atan2(Math.sin(angle)/tilt,Math.cos(angle)),co=Math.cos(a),si=Math.sin(a),len=m.length||1;
 const P=([x,y,z])=>[x*co-y*si,(x*si+y*co)*tilt-z*.88],D=([x,y,z])=>(x*si+y*co)*.88+z*tilt;
 if(tier>=1)m.trim=tier>=3?'#ffe075':'#edb554';
 if(tier>=2){m.colors=[deep,blend(deep,'#231006',.3),blend(m.colors[2],bright,.22)];m.sail=rich(m.sail,true)}
 const ink="#30251c",rope="#60432e",trim=m.trim,cloth=m.sail,faces=[];
 function poly(p,fill,stroke=ink,w=.65,bias=0){
  p=p.map(([x,y,z])=>[x*len,y,z]);faces.push({p,fill,stroke,w,d:p.reduce((s,v)=>s+D(v),0)/p.length+bias})
 }
 const line=(u,v,color=rope,w=.65,bias=0)=>poly([u,v],null,color,w,bias);
 const ring=(y,b,z,scale=1)=>[[-47,-.5],[-36,-.87],[-14,-1],[12,-.98],[34,-.67],[51,0],[34,.67],[12,.98],[-14,1],[-36,.87],[-47,.5]].map(([x,t])=>[x*scale,y+b*t*scale,z+Math.pow(Math.abs(x)/51,4)*(name==="seegurke"?3:6)]);
 function hull(y,b){
  const n=6,h=m.depth;
  for(let j=0;j<n;j++){
   const lo=ring(y,b,h*j/n,.72+.28*j/n),hi=ring(y,b,h*(j+1)/n,.72+.28*(j+1)/n);
   for(let i=0;i<lo.length;i++){
    const k=(i+1)%lo.length;
    poly([lo[i],lo[k],hi[k],hi[i]],m.colors[Math.min(2,Math.floor(j/2))],j%2?ink:"#ac835a",.55);
    if(j===1||j===4){line(hi[i],hi[k],trim,j===4?1.1:.7,.2)}
   }
  }
  const deck=ring(y,b,h);poly(deck,"#c09358",trim,1.3);
  for(let v=-b*.65;v<=b*.65;v+=3)line([-36,y+v,h+1],[34,y+v,h+1],"#7e512f",.52,.4);
  for(let i=0;i<deck.length;i++){const u=deck[i],v=deck[(i+1)%deck.length];const q=u.map((x,j)=>j===2?x+2:x),r=v.map((x,j)=>j===2?x+2:x);poly([u,v,r,q],m.colors[1],trim,.75,.3)}
 }
 function box(x,y,z,l,b,h,color="#925d35",roof="#b17f4b"){
  const p=[[x,y-b/2,z],[x+l,y-b/2,z],[x+l,y+b/2,z],[x,y+b/2,z]],q=p.map(([x,y,z])=>[x,y,z+h]);
  for(let i=0;i<4;i++){const j=(i+1)%4;poly([p[i],p[j],q[j],q[i]],color,trim,.65)}
  poly(q,roof,trim,.9);return q
 }
 if(m.double){hull(-17,m.beam);hull(17,m.beam);for(const x of [-32,-5,25])box(x,-0,10,5,39,2,"#8d643b");box(-19,0,12,36,19,2,"#c09258")}
 else hull(0,m.beam);
 const deck=m.depth;if(tier>=2){for(let y of m.double?[-17,17]:[0]){poly(ring(y,m.beam,deck*.65,.94),null,bright,2.4,1);poly(ring(y,m.beam,deck*.69,.94),null,"#ffea99",1,1.5)}}
 // Pforten und Ornamente verfolgen die Rumpfkontur; Eisenkrone mit zwei Reihen.
 if(m.guns)for(const d of [-1,1])for(let row=0;row<(name==="eisenkrone"?2:1);row++)for(let i=0;i<m.guns;i++){
  const x=-35+(i+.5)*68/m.guns,z=(name==="eisenkrone"?4+row*7:5),y=d*m.beam*(.72+.28*z/m.depth)*(.98-.00015*x*x);
  poly([[x-2,y,z],[x+2,y,z],[x+2,y*1.04,z+3.4],[x-2,y*1.04,z+3.4]],"#121318",trim,.75,1);
 }
 if(name==="eisenkrone"||name==="sonnenfalke"){
  box(-44,0,deck,19,m.beam*1.2,m.castle*.55,m.colors[1],trim);box(-43,0,deck+m.castle*.55,13,m.beam*.95,m.castle*.45,m.colors[0],trim);
  for(const d of [-1,1])for(let i=0;i<4;i++){const x=-41+i*3;poly([[x,d*m.beam*.61,deck+3],[x+1.6,d*m.beam*.61,deck+3],[x+1.6,d*m.beam*.61,deck+9],[x,d*m.beam*.61,deck+9]],"#d29a39",trim,.4,1)}
  // Figurkopf aus vergoldeten geometrischen Federn oder Löwenmähne.
  for(const d of [-1,1])for(let i=0;i<5;i++)poly([[45-i*2,d*(1+i),deck+3],[53-i*2,d*(2+i),deck+9],[51-i*2,d*(4+i),deck+4]],trim,ink,.5,1);
 }
 if(name==="walruecken"){
  // Pagodenheck, geschwungene Dächer und Fracht.
  for(let j=0;j<3;j++){const z=deck+j*8,w=21-j*5,x=-46+j*3;box(x,0,z,17-j*4,w,6,"#9d3621","#e7ae4b");
   const q=[[x-3,-w*.64,z+6],[x+21-j*4,-w*.64,z+6],[x+21-j*4,w*.64,z+6],[x-3,w*.64,z+6]],r=[[x+2,-w*.28,z+10],[x+15-j*4,-w*.28,z+10],[x+15-j*4,w*.28,z+10],[x+2,w*.28,z+10]];
   for(let i=0;i<4;i++)poly([q[i],q[(i+1)%4],r[(i+1)%4],r[i]],"#275b54","#cc9c42",.8);
  }
  for(const x of [-18,-6,9,24])for(const y of [-12,11])box(x,y,deck+1,8,7,5,"#86613c","#d2b185");
 }
 if(name==="nachtrochen"){
  box(-18,0,15,28,14,9,"#7e5634","#b69c67");
  for(const d of [-1,1])poly([[-22,0,32],[12,0,32],[16,d*10,24],[-26,d*10,24]],"#a78b59",trim,1);
  for(const d of [-1,1]){line([34,d*17,13],[53,d*17,25],trim,2);line([-45,d*17,12],[-48,d*17,34],trim,2)}
 }
 if(name==="seegurke"){
  box(-29,0,deck,18,14,12,"#756244","#94483a");poly([[-33,-9,deck+12],[-8,-9,deck+12],[-6,0,deck+16],[-34,0,deck+16]],"#8b4937",ink);
  for(const i of [-1,1]){line([32,i*8,deck+5],[34,i*13,1],rope,1);box(32,i*13,1,5,5,5,"#766448","#30251c")}
  // Das Huhn: auch auf dem Drehmodell steht es am Bug.
  const x=28,y=-3,z=deck+3;for(const dx of [-1,1])line([x+dx,y,z],[x+dx,y,z+3],"#c5802e",.9);
  poly([[x-5,y,z+4],[x-2,y-2,z+2],[x+3,y,z+3],[x+2,y+2,z+6],[x-2,y,z+9]],"#e6c068","#764524",.6,2);
  poly([[x+2,y,z+5],[x+4,y,z+10],[x+8,y,z+9],[x+5,y,z+6]],"#f2db9e","#a75c24",.6,2);poly([[x+3,y,z+10],[x+4,y,z+12],[x+6,y,z+10]],"#c12d21",null,0,3);
  line([32,1,deck],[54,15,-9],"#99703e",2.5);
 }
 line([35,0,deck+3],[60,0,deck+16],ink,2.1);line([35,0,deck+4],[60,0,deck+17],trim,.7,.5);
 for(const [mi,[x,h]] of m.masts.entries()){
  const b=m.rig==="junk"?m.beam*.78:m.rig==="square"?m.beam*.98:m.beam+7;
  const mastY=m.double?(mi?3:-3):0;
  line([x,mastY,deck],[x,mastY,h],ink,2.6,.5);line([x-.7,mastY,deck],[x-.7,mastY,h],trim,.7,1);
  for(const d of [-1,1])line([x,mastY,h-7],[x-8,d*(m.double?22:m.beam*.8),deck+3],rope,.7);
  const flag=tier>=2?bright:name==="sonnenfalke"?"#254c8e":name==="sturmschwalbe"?"#208f88":name==="seegurke"?"#738344":name==="nachtrochen"?"#273661":"#b63c22";
  poly([[x,mastY,h],[x-8,mastY+2,h+1],[x-16,mastY,h-3],[x-8,mastY+1,h-5],[x,mastY,h-3]],flag,trim,.65,2);
  function sail(top,depth,width,emblem){
   const special=m.rig==="lateen"||m.rig==="crab"||m.rig==="rag",junk=m.rig==="junk";
   const S=(u,v)=>special?[x+(u-.5)*width*(m.rig==="rag"?.9:1.55)*(m.rig==="lateen"?1:.92)+(1-v)*(-12),mastY+width*.28*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),top-depth*v-(m.rig==="lateen"?u*depth*.67:m.rig==="crab"?Math.pow(u,1.4)*depth*.44:u*5)]:[x+width*.25*Math.sin(v*Math.PI)+(u-.5)*width*.9,mastY+width*(u-.5)*2*(1-(junk?.24:.12)*v),top-depth*v-(junk?u*8:u*u*3)];
   for(let i=0;i<10;i++){let p=[];const u=i/10,v=(i+1)/10;for(let j=0;j<=7;j++)p.push(S(u,j/7));for(let j=7;j>=0;j--)p.push(S(v,j/7));
    poly(p,cloth[i===0||i===9?0:i<4?2:1],"#59432d88",.32,.2);
   }
   for(const u of [0,1])poly(Array.from({length:8},(_,j)=>S(u,j/7)),null,trim,.8,.9);
   for(let j=0;j<=(junk?6:1);j++)line(S(0,j/(junk?6:1)),S(1,j/(junk?6:1)),rope,junk?1.2:1.7,1);
   
 if(tier>=2)for(let u of [.05,.95])poly(Array.from({length:8},(_,j)=>S(u,j/7)),null,trim,tier>=3?2.3:1.3,1.8);
 if(tier>=3)for(let v of [.07,.94])poly(Array.from({length:9},(_,j)=>S(j/8,v)),null,"#ffda67",1.6,2.1);
 if(tier===4)for(let v of [.22,.5,.78])for(let u of [.12,.88])poly([S(u-.052,v),S(u,v-.07),S(u+.052,v),S(u,v+.07)],"#ffffc8",trim,.5,2.7);
 const motif=(pts,color,edge=null)=>poly(pts.map(([u,v])=>S(u,v)),color,edge,.6,3);
   if(emblem&&name==="sturmschwalbe"){motif([[.05,.34],[.95,.34],[.95,.68],[.05,.68]],"#e7e2ca");motif([[.18,.44],[.44,.50],[.29,.34],[.55,.47],[.70,.41],[.86,.51],[.64,.55],[.43,.68],[.46,.56]],"#143e4a")}
   if(emblem&&name==="eisenkrone"){motif([[.24,.42],[.31,.64],[.69,.64],[.76,.42],[.61,.53],[.5,.32],[.39,.53]],"#e8bd54","#f6d677");motif([[.31,.67],[.69,.67],[.66,.72],[.34,.72]],"#f9d775")}
   if(emblem&&name==="sonnenfalke"){motif(Array.from({length:24},(_,i)=>[.5+Math.cos(i*Math.PI/12)*(i%2?.13:.24),.48+Math.sin(i*Math.PI/12)*(i%2?.16:.26)]),"#d79b26","#f6dd8c");motif([[.16,.37],[.37,.52],[.5,.44],[.63,.52],[.84,.37],[.72,.60],[.5,.73],[.28,.6]],"#ae6e1d")}
   if(name==="nachtrochen"){for(const [u,v] of [[.2,.3],[.65,.25],[.38,.68],[.78,.65],[.54,.48],[.16,.78]])motif([[u-.045,v],[u,v-.07],[u+.045,v],[u,v+.07]],"#f8d782");if(emblem)motif([[.42,.25],[.35,.35],[.36,.51],[.47,.60],[.62,.56],[.53,.67],[.39,.64],[.28,.53],[.28,.38]],"#eadcb9")}
   if(name==="seegurke"){motif([[.24,.35],[.44,.3],[.48,.57],[.28,.62]],"#907351",rope);motif([[.68,.64],[.85,.61],[.83,.81],[.64,.85]],"#6c593e",rope)}
  }
  if(m.rig==="square"){sail(h-8,20,b*.68,false);sail(h-30,Math.max(14,h-deck-34),b,true)}
  else sail(h-8,Math.max(22,h-deck-(m.rig==="lateen"?31:m.rig==="crab"?26:16)),m.rig==="lateen"?36:m.rig==="crab"?35:m.rig==="rag"?31:b,mi===0||mi===1);
 }
 if(tier>=2){for(const [x,h] of m.masts){line([x,0,h],[x,0,h+6],trim,1.3,1);poly([[x,0,h+6],[x-21,0,h+5],[x-17,1,h+1],[x-24,0,h-2],[x,0,h]],bright,trim,.6,1)}
  if(tier>=3)for(let y of m.double?[-17,17]:[0]){for(let dir of [-1,1]) for(let j=0;j<5;j++){let x=-30+14*j,w=dir*m.beam*.91+y;poly([[x-4,w,deck],[x,w,deck+4],[x+4,w,deck],[x,w,deck-6]],deep,trim,1.6,3)}}
 }
 if(tier)line([-36,0,deck+4],[-36,0,deck+18],trim,2,1);
 faces.sort((u,v)=>u.d-v.d);
 c.lineJoin="round";c.lineCap="round";
 for(const o of faces){c.beginPath();o.p.forEach((v,i)=>{const [x,y]=P(v);i?c.lineTo(x,y):c.moveTo(x,y)});if(o.fill){c.closePath();c.fillStyle=o.fill;c.fill()}if(o.stroke){c.strokeStyle=o.stroke;c.lineWidth=o.w;c.stroke()}}
}
function rarePortrait(k){return "img/schiffe/fremd/"+rareNames[k-nativeCount]+".webp"}

const models=['schnigge','kogge','holk','kraweel','karacke','ewer','kaperjolle','hulk','orlog','windlaeufer','kriegsholk','u1','u2','u3','u4','u5','u6','silberflotte','rabenkrone','eiserner-hai','schwarzes-segel','witwenmacherin','pirat1','pirat2','pirat3','pirat4','pirat5','pirat6','pirat7','pirat8'];
// Kein Grün und kein reines Gelb: Beides wirkt auf dem blauen Wasser wie ein grünlicher Schatten
const colors=['23baff','ff9a3c','ff3233','ffa24a','c836ff','ffc27a','b755fc','ff9c12','ff2859','45d9ff','ff4a14','23fcff','ff234f','ffa53c','ff9a3c','ff8521','9e4aff','78dbff','ba1025','259db3','814ed2','da143c','e1704e','ba713c','4aa3cd','a0a9b3','e73823','e25896','e1a44e','7b42bb'].map(x=>'#'+x);
const dark=['084784','ad3511','99232a','6b3a12','452273','6b4a16','462270','7d351b','b81c30','2476a2','861412','006665','921027','584519','6b3a12','b74612','261252','267394','181a28','16243a','100f25','400e1e','4e2015','843d1a','25475e','3a3b46','580f0c','4e1232','5e3b15','24153a'].map(x=>'#'+x)
const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join(''); 
const emblems=[[[0,-1],[.28,-.38],[.94,0],[.28,.38],[0,1],[-.28,.38],[-.94,0],[-.28,-.38]], [[-1,-.8],[-.28,-.45],[0,-.8],[.28,-.45],[1,-.8],[.49,.22],[.17,.23],[.35,.95],[0,.66],[-.35,.95],[-.17,.23],[-.49,.22]], [[-.97,0],[-.26,-.32],[.36,-.9],[.16,-.28],[.98,0],[.06,.4],[-.3,.16],[-1,.64]], [[0,-1],[.23,-.27],[1,0],[.23,.26],[0,1],[-.23,.27],[-1,0],[-.23,-.27]], [[-.9,-.9],[-.32,-.4],[.88,-1],[.18,0],[.85,.99],[0,.42],[-.9,.98],[-.16,0]]];
let vessel=0,bright=colors[0],deep=dark[0];
function rich(p,rare=false){
 if(vessel===17)return ['#6190b7','#c7e4f1','#f6ffff']
 if(vessel>=18)return ['#080e16',deep,blend(deep,bright,.24)];
 if(rare)return [blend(p[0],deep,.28),blend(p[1],bright,.19),blend(p[2],'#ffecaf',.19)];
 if([1,2,7,8,9].includes(vessel))return [deep,'#ffe9b9','#fff8de'];
 return [blend(deep,'#100d17',.47),blend(deep,bright,.28),blend(deep,bright,.62)]
}

HULL_MODELS.hulk=[1,'tan',0,0,9,23,1];HULL_MODELS.windlaeufer[3]=1;
[[3,0,18,18,3],[3,0,20,20,7],[2,0,12,16,10],[3,0,10,16,4],[3,0,24,21,9],[1,0,7,12,1],[2,1,6,14,4],[3,1,8,15,4],[1,0,15,16,6],[3,0,15,18,7],[2,0,11,15,3],[1,1,9,15,1],[3,0,21,21,10]].forEach(([n,l,h,b,g],i)=>HULL_MODELS[models[17+i]]=[n,i?'black':'linen',0,l,h,b,g])
HULL_MODELS.kriegsholk[2]=1;
const KZ147=(()=>{
const D=192,pi=Math.PI,TAU=2*pi;
function halo(c,tier,id,phase=0){
 c.save();let t=phase*TAU;
 let pow=tier===4?1:.64,x=0,y=-30;
 c.scale(pow*.32+.68,pow*.25+.75)
 const grad=c.createRadialGradient(0,-29,5,0,-29,78);grad.addColorStop(0,'#fffdec88');grad.addColorStop(.58,bright+(tier===4?'c0':'44'));grad.addColorStop(1,bright+'00');c.fillStyle=grad;c.fillRect(-90,-110,180,158);
 if(tier===4){
  for(let i=0;i<42;i++){
   let ang=i*2.3999+t*.027,r=54+9*Math.sin(i+id+t),xx=r*Math.cos(ang),yy=r*Math.sin(ang)-30;
   c.beginPath();c.arc(xx,yy,(i%7===0?2:1)*(.72+.28*Math.sin(i*4+t)),0,TAU);c.fillStyle="#fff9cd";c.fill()
  }
  for(let d of [-1,1])for(let i=0;i<8;i++){
   let x=d*(21+4*i),u=Math.sin(t+id+3*i+d*2),v=Math.cos(t+id+3*i),z=15+u*6-3*i,b=39+v*17+5*i;
   c.beginPath();c.moveTo(x*.7,z);c.quadraticCurveTo(x*1.29,z-b*.36,x*1.05+u*10,z-b);c.quadraticCurveTo(x*.96+v*10,z-b*.48,x*.6,z-2);c.fillStyle=bright+'a5';c.fill();
   c.strokeStyle=blend(bright,'#ffffff',.4)+'bb';c.lineWidth=.85;c.stroke()
  }
 }
 c.shadowBlur=tier===4?8:4;c.shadowColor=bright;
 for(let dir of [-1,1]){
  c.beginPath();for(let j=0;j<=61;j++){
   let v=j/61,a=v*3.12-.12,fl=Math.sin(j*23+id+t+dir*6)*2.1+Math.cos(j*j*0.71+t+dir*id)*2.3,r=pow*(v>.35?1.8:1.6)*fl
   let x=dir*((61+4*Math.sin(t))*Math.sin(a)+r*.53),y=-33+(58+4*Math.cos(t))*Math.cos(a)+r
   if(!j)c.moveTo(x,y);else if(tier===4||j<34)c.lineTo(x,y)
  }
  for(const [w,col] of [[6,bright+'61'],[3,bright],[1.1,'#ffffee']]){c.lineWidth=w*pow;c.strokeStyle=col;c.stroke()}
 }
 c.restore()
}
function surf(c,tier,id,phase=0){
 c.save();let t=phase*TAU;
 for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,2,58+3*i+Math.sin(t*2+i)*2,25+i*2,0,0.04,Math.PI-.04);c.shadowColor=bright;c.shadowBlur=6;c.lineWidth=i===0?2:1.5;c.strokeStyle=i===0?'#ffffdd':bright;c.stroke()}
 c.shadowBlur=0;for(let i=0;i<(tier===4?64:19);i++){
  let h=(i*.618+phase)%1,a=TAU*(i*.382+.019*Math.cos(t+id+i)),r=51+12*Math.sin(i+id+t),x=r*Math.cos(a),y=-h*90+18+Math.sin(a)*8,w=(i%7===0?3.7:1.5)*Math.sin(h*pi);
  c.fillStyle=i%3?'#fffbd9':bright;c.beginPath();c.moveTo(x-w,y);c.lineTo(x-.23*w,y-.18*w);c.lineTo(x,y-1.6*w);c.lineTo(x+.23*w,y-.18*w);c.lineTo(x+w,y);c.lineTo(x+.2*w,y+.2*w);c.lineTo(x,y+1.6*w);c.lineTo(x-.2*w,y+.2*w);c.fill()
 }c.restore()
}

function light(c,id,t){
 c.save();let glow=c.createRadialGradient(0,-29,18,0,-29,60);glow.addColorStop(0,bright+'b9');glow.addColorStop(.64,bright+Math.round(87+Math.sin(t*TAU)*37).toString(16));glow.addColorStop(1,bright+'00');c.fillStyle=glow;c.fillRect(-63,-94,126,126);
 c.shadowBlur=6;c.shadowColor=bright;c.beginPath();c.ellipse(0,0,57+1.8*Math.sin(t*TAU),23+1.5*Math.sin(t*TAU),0,0,TAU);c.strokeStyle=bright;c.lineWidth=2;c.stroke();c.restore()
}

 const select=id=>{vessel=id;bright=colors[id];deep=dark[id]};
 const layers=new Map();
 function power(c,id,tier,k,front){
  const step=typeof calm!=="undefined"&&calm.matches?0:Math.floor(performance.now()/90)%12;
  const key=[id,tier,step,front].join("/");
  let tile=layers.get(key);
  if(!tile){
   tile=document.createElement("canvas");tile.width=tile.height=192;
   const t=tile.getContext("2d");t.translate(96,135);t.scale(1.105,1.105);
   if(tier===2)light(t,id,step/12);else if(front)surf(t,tier,id,step/12);else halo(t,tier,id,step/12);
   if(layers.size>=168)layers.delete(layers.keys().next().value);
   layers.set(key,tile)
  }
  k/=1.105;c.drawImage(tile,-96*k,-135*k,192*k,192*k)
 }
 return {models,select,power}
})();
const hullImages=new Map(),hullTurns=new WeakMap();
function easedCourse(owner,angle,now,still){
 const prev=hullTurns.get(owner);
 if(!still&&prev&&now>=prev.time&&now-prev.time<400){
  const delta=Math.atan2(Math.sin(angle-prev.a),Math.cos(angle-prev.a)),step=(now-prev.time)*.0038;
  angle=prev.a+Math.max(-step,Math.min(step,delta))
 }
 hullTurns.set(owner,{a:angle,time:now});return angle
}
// Zeichen „fährt gerade eine Route“, gleiche Linie wie auf dem Lesezeichen. (x, y) Mitte, r Radius. Für SVG und Karte (Canvas)
const ROUTEP="M7.500 19H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7.500";let routeP2=null;
const routeMark=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/16}) translate(-12 -12)"><circle cx="12" cy="12" r="15" fill="#1f5a35" stroke="#ffce65" stroke-width="2"/><path d="${ROUTEP}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="5" cy="19" r="2.600" fill="#ffce65"/><circle cx="19" cy="5" r="2.600" fill="#ffce65"/></g>`;
function routeMarkC(c,x,y,r){routeP2??=new Path2D(ROUTEP);const p=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()};c.save();c.translate(x,y);c.scale(r/16,r/16);c.translate(-12,-12);c.setLineDash([]);c.fillStyle="#1f5a35";p(12,12,15);c.strokeStyle="#ffce65";c.lineWidth=2;c.stroke();c.strokeStyle="#fff";c.lineWidth=2.6;c.lineCap="round";c.stroke(routeP2);c.fillStyle="#ffce65";p(5,19,2.6);p(19,5,2.6);c.restore()}
function shipBanner(g,x,y,w){
 const lv=shipTier(g);if(!lv)return "";
 return `<g transform="translate(${x} ${y}) scale(${w/20})"><path d="M0 0H20V25L10 19 0 25Z" fill="${lv===4?"#842923":"#154457"}" stroke="#ffce65" stroke-width="1.5"/>${Array.from({length:lv},(_,i)=>`<path d="M4 ${6+i*4}l6 -3 6 3" fill="none" stroke="#ffdf82" stroke-width="2"/>`).join("")}</g>`
}
function drawHullView(ctx,name,angle,width,tier=0,sail=null){
 const id=KZ147.models.indexOf(name),v=id<0?11+rareNames.indexOf(name):id;
 KZ147.select(v);
 const index=(Math.round(angle*36/Math.PI)%72+72)%72,scale=width>85?2:1,key=name+"/"+tier+"/"+index+"/"+scale+"/"+(sail||"");
 let img=hullImages.get(key);
 if(!img){
  img=document.createElement("canvas");img.width=160*scale;img.height=176*scale;
  const c=img.getContext("2d");c.scale(scale,scale);c.translate(78,128);
  projectHull(c,name,index*Math.PI/36,tier,sail);
  if(hullImages.size>=160)hullImages.delete(hullImages.keys().next().value);
 }else hullImages.delete(key);
 hullImages.set(key,img);
 const k=width/110;if(tier>=2)KZ147.power(ctx,v,tier,k,false);
 ctx.drawImage(img,-78*k,-128*k,160*k,176*k);
 if(tier>=3)KZ147.power(ctx,v,tier,k,true)
}
function rareDeck(k){
 const m=RARE_MODELS[MAPSHIP[k]],col=m.colors[1],t=m.trim,deck=m.double?
 '<path d="M12 17Q120 0 285 17L305 25Q145 43 12 33Z M12 67Q145 52 305 75L285 86Q130 100 12 83Z" fill="#b68e59"/><rect x="45" y="27" width="211" height="46" rx="8" fill="#ad8150"/>':
 '<path d="M11 13Q75 4 200 9Q267 14 310 50Q267 86 200 91Q75 96 11 87Z" fill="#b68e59"/>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 100"><g stroke="'+t+'" stroke-width="5">'+deck+'</g><g stroke="#6b482a" stroke-width="1" opacity=".7">'+Array.from({length:8},(_,i)=>'<path d="M25 '+(15+i*10)+'H274"/>').join('')+'</g><rect x="18" y="30" width="45" height="40" rx="4" fill="'+col+'" stroke="'+t+'" stroke-width="2"/>'+m.masts.map(([x])=>'<circle cx="'+(155+x*1.7)+'" cy="50" r="6" fill="#67462a" stroke="'+t+'"/>').join('')+'</svg>';
 return "data:image/svg+xml,"+encodeURIComponent(svg).replace(/'/g,"%27")
}

// Schwarze Flagge mit Totenkopf, weht über jedem Piraten auf der Karte und im Gefecht. x, y: Fuß der Stange, h: Höhe, t: Sekunden
// Wappen eines Handelshauses: als SVG für Listen, als Bild für die Karte
const hausSvg=(i,w=20)=>{const X=HWAPPEN[i];return X?`<svg class="hwap" viewBox="0 0 40 46" width="${w}" height="${Math.round(w*1.15)}" aria-hidden="true"><path d="${HSCHILD}" fill="${X[0]}"/><path d="${X[2]}" fill="${X[1]}" fill-rule="evenodd"/><path d="${HSCHILD}" fill="none" stroke="#241509" stroke-width="3"/></svg>`:""};
const HWBILD=[];function hausBild(i){if(HWBILD[i])return HWBILD[i];const X=HWAPPEN[i];if(!X)return null;const c=document.createElement("canvas"),g=c.getContext("2d"),s=new Path2D(HSCHILD);c.width=80;c.height=92;g.scale(2,2);g.fillStyle=blend(X[0],"#e9dcc0",.25);g.fill(s);g.fillStyle=blend(X[1],"#e9dcc0",.25);g.fill(new Path2D(X[2]),"evenodd");g.lineJoin="round";g.strokeStyle="#241509";g.lineWidth=3;g.stroke(s);return HWBILD[i]=c}
function pirFlagge(c,x,y,h,t=0){const b=h*.95,q=h*.62,w=u=>Math.sin(t*4-u*4.2)*h*.06*u;c.save();c.translate(x,y);c.lineCap="round";c.lineJoin="round";
 c.strokeStyle="#2b1a0e";c.lineWidth=h*.09;c.beginPath();c.moveTo(0,0);c.lineTo(0,-h*1.06);c.stroke();
 c.beginPath();c.moveTo(0,-h);for(let i=1;i<=6;i++)c.lineTo(b*i/6,-h+w(i/6));for(let i=6;i>=0;i--)c.lineTo(b*i/6,-h+q+w(i/6));c.closePath();c.fillStyle="#141417";c.fill();c.strokeStyle="#e9e2d0";c.lineWidth=h*.035;c.stroke();
 const X=b*.5,Y=-h+q*.42+w(.5),r=q*.24;c.strokeStyle="#f4efe2";c.lineWidth=q*.09;c.beginPath();c.moveTo(X-r*1.5,Y+r*.5);c.lineTo(X+r*1.5,Y+r*1.75);c.moveTo(X+r*1.5,Y+r*.5);c.lineTo(X-r*1.5,Y+r*1.75);c.stroke();
 c.fillStyle="#f4efe2";c.beginPath();c.arc(X,Y,r,0,7);c.fill();c.fillRect(X-r*.55,Y+r*.6,r*1.1,r*.65);c.fillStyle="#141417";c.beginPath();c.arc(X-r*.4,Y+r*.05,r*.26,0,7);c.arc(X+r*.4,Y+r*.05,r*.26,0,7);c.fill();c.restore()}
