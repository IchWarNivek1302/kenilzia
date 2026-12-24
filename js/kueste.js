/* Küste im Seegefecht. Stadt: genau die Stadt aus der Stadtansicht (stadtKueste), das Ufer läuft schräg wie dort und schwingt neben dem Kai in Buchten und Landzungen aus.
   Versteck: Piratenbucht (kueste) mit zwei felsigen Landzungen und dem Lager am Strand dazwischen, bei Festungen dahinter eine Mauer.
   Die Uferlinie (bucht, ufer in battle.js) gilt auch für die Schiffe, der Rest ist nur zum Ansehen. Türme und Schanzen sind Einheiten mit u.still, u.bau ist ihr Bild */
// KOBEN: so viele Punkte darf die Karte unter die Tafeln oben rutschen, damit sie die Stadt nicht verdecken. KUESTE: Höhe des Ufers bei Verstecken, NESTM: Mitte der Bucht, NESTB: so weit links und rechts liegen die Landzungen
const KOBEN=112,KUESTE=560,NESTM=AW/2,NESTB=620;
const kZufall=n=>{let s=(Math.abs(Math.round(n))*7919+17)%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647},kBerg=u=>Math.exp(-u*u),kWeich=t=>(t=clamp(t,0,1),t*t*(3-2*t));
/* Bauwerke, die schießen: Höhe der Spitze und der Rohre über dem Fuß in Bildpunkten (Bilder 320 × 540 aus werkzeug/mauer.py), Ruine */
const KBAU={t0:[248,205,"r0"],t1:[385,225,"r0"],t2:[343,243,"r0"],t3:[410,250,"r0"],p_t0:[248,205,"p_r0"],p_t2:[343,243,"p_r0"],p_h0:[295,183,"p_b0"],p_s0:[250,40,"p_b0"]};
// Plätze der Bauten im Versteck: seitlich der Mitte, Abstand zum Ufer, Bild, Name. Zweite Liste: Festungen, dritte: kleine Räuberlager
const NESTPL=[[[-NESTB,52,"p_t0","Klippenturm"],[-245,84,"p_s0","Strandschanze"],[262,78,"p_h0","Ausguck"],[NESTB,54,"p_s0","Klippenschanze"]],
 [[-NESTB,52,"p_t2","Klippenturm"],[-281,80,"p_t2","Westturm"],[281,80,"p_t2","Ostturm"],[NESTB,52,"p_t2","Klippenturm"]],
 [[-150,82,"p_s0","Schanze"]]];
const nestBurg=foe=>!!foe.gv||!!foe.ma,nestBreit=foe=>foe.lager?430:NESTB;
// Uferlinie vor dem Versteck: in der Mitte tritt der Strand zurück, an beiden Seiten schiebt sich eine Landzunge vor
function nestBucht(foe){const q=kZufall(foe.x*7+foe.y*3+1),h=foe.lager?95:185,l=h+q()*50,r=h+q()*50,p1=q()*6,p2=q()*6,B=nestBreit(foe);
 return x=>{const u=x-NESTM;return l*kBerg((u+B)/190)+r*kBerg((u-B)/190)-(foe.lager?45:80)*kBerg(u/(foe.lager?270:380))+(12*Math.sin(x*.0107+p1)+7*Math.sin(x*.029+p2))*(1-.6*kBerg(u/500))}}
// Im Gefecht liegt das Wasser immer unten, aber auf derselben Seite wie in der Stadtansicht: links (kSeite 0, das Ufer fällt nach rechts) oder rechts (1)
const kSeite=t=>{const v=blickVon(t);return(v^v>>1)&1},kPlan=t=>cityPlan(t,kSeite(t)),kSchr=t=>kSeite(t)?-.5:.5;
// Küste neben der Stadt: am Kai gerade, links und rechts davon Buchten und je eine Landzunge
const kaiVon=P=>{const L=[];for(let i=P.i0;i<P.i1;i++)if(P.g[i]?.[P.Q]?.k==="kai")L.push(i);return[sWelt(P,L[0]-.5,P.WT-.5)[0],sWelt(P,L.at(-1)+.5,P.WT-.5)[0]].sort((a,b)=>a-b)};
function stadtBucht(t){const q=kZufall(t*37+11),[a,b]=kaiVon(kPlan(t)),S2=[0,1].map(()=>[q()*6,q()*6,430+q()*420,80+q()*110,170+q()*90]);
 return x=>{if(x>=a&&x<=b)return 0;const s=x>b?1:0,d=s?x-b:a-x,[p1,p2,zu,zh,zb]=S2[s];return kWeich(d/240)*(20*Math.sin(d*.0098+p1)+9*Math.sin(d*.026+p2)+18)+zh*kBerg((d-zu)/zb)*kWeich(d/200)}}
/* Die angegriffene Stadt: dieselbe Zeichnung wie in der Stadtansicht (cityScene, aber immer mit dem Wasser unten) mit allen Bauten, Türmen und der Mauer, nur auf die Leinwand gemalt.
   SMASS: Größe, SY: Höhe des Ufers in der Mitte, Steigung ½ wie die Straßen. sWelt rechnet Felder der Stadt in Punkte des Gefechts um */
const SMASS=1.1,SY=1300;
const sWelt=(P,i,j)=>[AW/2+(isoX(P,i,j)-isoX(P,P.mi,P.WT-.5))*SMASS,SY+(isoY(P,i,j)-isoY(P,P.mi,P.WT-.5))*SMASS];
// Türme der Stadt mit Platz k, Stufe st, Ort und Abstand zum Ufer (tief)
const stadtTuerme=t=>{const P=kPlan(t);return P.tow.flatMap(([i,j],k)=>{const st=S.tow[t].at[k];if(!st)return[];const[x,y]=sWelt(P,i,j);return[{k,st,x,y,tief:(P.WT-.5-j)*TW/Math.sqrt(5)*SMASS}]})};
// Dinge am Ufer neben Kai und Lager: Felsen, Büsche, Bäume, angelandete Boote. frei(x) sagt, wo nichts stehen darf
function kStrand(q,x0,x1,frei,cold,sn,baum){const L=[],b=n=>baumBild(n,sn),H=baum||(cold?["fichte","kiefer","tanne_k","birke"]:["eiche","buche","linde","fichte","birke"]),fels="stadt/land/fels"+(sn?"_w":"");
 for(let x=x0;x<x1;x+=26+q()*34){if(frei(x))continue;const y=ufer(x),r=q(),k=q();
  if(r<.10)L.push({p:fels,x,y:y+6+k*16,w:34+k*34,nass:1,flip:k<.5});else if(r<.19)L.push({p:fels,x,y:y-16-k*20,w:44+k*46,flip:k<.5});
  else if(r<.23)L.push({p:"stadt/gasse/ruderboot",x,y:y-8-k*8,w:44,flip:k<.5});else if(r<.25)L.push({p:"stadt/gasse/netze",x,y:y-20,w:44});
  if(q()<.62)L.push({p:sn||q()<.6?b(H[Math.floor(q()*H.length)]):b("busch"),x:x+q()*30,y:y-52-q()*70,w:48+q()*26});
  if(q()<.35)L.push({p:b("busch"),x:x+q()*24,y:y-38-q()*16,w:26+q()*16})}
 return L}
function stadtKueste(t){const P=kPlan(t),alt=[hideLots,cityEdit,cityMv,bauWahl],o=[AW/2-isoX(P,P.mi,P.WT-.5)*SMASS,SY-isoY(P,P.mi,P.WT-.5)*SMASS];let z;
 [hideLots,cityEdit,cityMv,bauWahl]=[false,false,null,null];try{z=cityScene(t,kSeite(t))}finally{[hideLots,cityEdit,cityMv,bauWahl]=alt}citySig="";
 const sn=snowy(),L=[],NS="http://www.w3.org/2000/svg",lies=html=>{const g=document.createElementNS(NS,"svg");g.innerHTML=html;return g};
 const weg=".kzz,.gull,.swim,.lotfree,.geist,.pin,.idle,.person,defs,text",mat=e=>e.transform?.baseVal?.consolidate?.()?.matrix;
 // Zeichnung in eine Liste übersetzen: Bilder, Flächen und die Plätze der kämpfenden Türme
 const geh=(e,m)=>{if(e.matches?.(weg))return;const tk=+(e.dataset?.tk??-1);if(tk>=0&&S.tow[t].at[tk]){L.push({k:tk});return}
  const q=mat(e);if(q){const d=new DOMMatrix([q.a,q.b,q.c,q.d,q.e,q.f]);m=m?m.multiply(d):d}const a=n=>e.getAttribute(n),z=n=>+a(n)||0;
  if(e.tagName==="image"){const w=z("width"),h=z("height"),x=z("x"),y=z("y");L.push({p:a("href").slice(4,-5),x,y,w,h,m,l:(m?m.e+x*m.a+y*m.c:x)-w,o:(m?m.f+x*m.b+y*m.d:y),})}
  else if(e.tagName==="path"){const f=a("fill"),st=a("stroke");if(f==="transparent"||a("opacity")===".0")return;L.push({d:new Path2D(a("d")),f:f==="none"?null:f||"#000",s:st&&st!=="none"?st:null,b:z("stroke-width")||1,a:a("opacity")==null?1:z("opacity"),g:(a("stroke-dasharray")||"").split(" ").filter(Boolean).map(Number),c:a("stroke-linecap"),m})}
  for(const k of e.children)geh(k,m)};
 geh(lies(z.base.replace(/<defs>[^]*?<\/defs>/,"")),null);const boden=L.splice(0).filter(q=>!/#p[gw]\)/.test(q.f||""));geh(lies(z.L.join("")),null);
 // Wald über das gezeichnete Umland hinaus, damit auch weit herausgezoomt nichts leer bleibt
 const r=kZufall(t+3),fern=[],cold=T[t][2]<950,H=cold?["fichte","kiefer","tanne_k","birke"]:["eiche","buche","linde","fichte"],i0=-34,i1=P.n+34;for(let i=i0;i<i1;i++)for(let j=-60;j<P.Q-1;j++){const x=isoX(P,i,j),y=isoY(P,i,j),q=r(),q2=r();if(x>P.bx[0]-90&&x<P.bx[1]+90&&y>P.by[0]-60&&y<P.by[1]+200||q>.42||i===P.mi||j===P.mj)continue;const X=o[0]+x*SMASS,Y=o[1]+y*SMASS;if(X<-300||X>AW+300||Y<-300||Y>AH)continue;fern.push({p:baumBild(H[Math.floor(q2*4)],sn),x:x-TW*.5,y:y+TH/2-TW*1.7,w:TW,h:TW*1.7,l:x-TW*1.5,o:y+TH/2-TW*1.7})}
 fern.sort((a,b)=>a.y-b.y);const weg0=new Image();weg0.src="data:image/svg+xml,"+encodeURIComponent(schotter(sn).replace(/<pattern[^>]*>/,`<svg xmlns="${NS}" width="96" height="96">`).replace("</pattern>","</svg>"));
 const kai=kaiVon(P),strand=kStrand(kZufall(t*91+5),-280,AW+280,x=>x>kai[0]-50&&x<kai[1]+50,cold,sn).sort((a,b)=>a.y-b.y);
 return{stadt:true,t,sn,o,boden,L:[...fern,...L],strand,kai,sand:x=>x>kai[0]&&x<kai[1]?0:(26+9*Math.sin(x*.0091)+6*Math.sin(x*.031))*kWeich((x<kai[0]?kai[0]-x:x-kai[1])/90),weg:weg0,
  muster:{pg:[GROUND.gras[sn?1:season()===2?2:0],1],pp:[GROUND.pflaster[sn?1:0],.5],pk:[GROUND.kai[0],.5]}}}
function sMuster(c,K,f){const id=f&&/^url\(#(\w+)\)/.exec(f)?.[1];if(!id)return f;const key="s_"+id+K.sn+K.t;if(wpat[key])return wpat[key];const[p,k]=K.muster[id]||[],i=id==="ps"?K.weg:p&&pic(p);if(!i?.complete||!i.naturalWidth)return id==="ps"?"#b29a70":id==="pg"?K.sn?"#e8edf0":"#7c9a45":id==="pp"?"#8d8574":"#8a6238";
 const q=c.createPattern(i,"repeat"),e=id==="ps"?.75:k*256/i.naturalWidth;const r=id==="pk"&&kSeite(K.t)?-1:1;q.setTransform(new DOMMatrix([r*e,e/2,-r*e,e/2,0,0]));return wpat[key]=q}

/* Ufer malen, für Stadt und Versteck gleich: Flachwasser, Brandung, nasser und trockener Sand mit unruhigem Rand */
// Sand als kleines gekörntes Muster
function kSand(c,sn){const key="sand"+sn;if(wpat[key])return wpat[key];const k=document.createElement("canvas");k.width=k.height=160;const x=k.getContext("2d"),r=kZufall(5);x.fillStyle=sn?"#e4eaee":"#dcc48b";x.fillRect(0,0,160,160);
 for(let i=0;i<1500;i++){const q=r();x.fillStyle=sn?q<.5?"#ffffff55":"#c4d0d844":q<.45?"#f0dca833":q<.9?"#b99a5c33":"#8a6c3c55";x.fillRect(r()*160,r()*160,1+r()*2.4,1+r()*1.6)}return wpat[key]=c.createPattern(k,"repeat")}
// Landfläche bis zur Uferlinie, um d(x) Punkte versetzt. Stützpunkte liegen fest auf der Karte, damit beim Schieben nichts flimmert
const kStufe=box=>Math.max(8,Math.round((box[2]-box[0])/1600)*8);
function kLand(c,box,d){const st=kStufe(box),a=Math.floor((box[0]-60)/st)*st,b=box[2]+60,oben=Math.min(box[1]-80,ufer(a)-500,ufer(b)-500),D=typeof d==="number"?()=>d:d;c.beginPath();c.moveTo(a,oben);let x=a;for(;x<b+st;x+=st)c.lineTo(x,ufer(x)+D(x));c.lineTo(x-st,oben);c.closePath()}
function kLinie(c,box,d){const st=kStufe(box),a=Math.floor((box[0]-60)/st)*st,b=box[2]+60;c.beginPath();for(let x=a;x<b+st;x+=st)c[x===a?"moveTo":"lineTo"](x,ufer(x)+d(x))}
// Flachwasser: einmal klein vorgemalt, dann nur noch vergrößert aufgelegt. Hell am Ufer, nach draußen auslaufend
function kFlach(K){if(K.flach)return K.flach;const k=8,pad=420,L=[];let y0=1e9,y1=-1e9;for(let x=-pad;x<=AW+pad;x+=16){const y=ufer(x);L.push([x,y]);y0=Math.min(y0,y);y1=Math.max(y1,y)}y0-=40;y1+=380;
 const cv=document.createElement("canvas");cv.width=Math.ceil((AW+2*pad)/k);cv.height=Math.ceil((y1-y0)/k);const x=cv.getContext("2d"),r=kZufall(K.t??77),hell=warSea().mood[2];x.scale(1/k,1/k);x.translate(pad,-y0);x.lineJoin="round";
 const zug=dy=>{x.beginPath();L.forEach(([X,Y],i)=>x[i?"lineTo":"moveTo"](X,Y+dy))};
 for(let i=0;i<16;i++){zug(0);x.lineWidth=2*(300-i*17.5);x.strokeStyle=hell+(i<8?"12":"1c");x.stroke()}
 for(let i=0;i<6;i++){zug(0);x.lineWidth=2*(64-i*10);x.strokeStyle="#cfe9c824";x.stroke()}
 // Sandbänke schimmern durch
 for(let i=0;i<80;i++){const[X,Y]=L[Math.floor(r()*L.length)],d=16+r()*70,q=24+r()*50,g=x.createRadialGradient(0,0,0,0,0,q);g.addColorStop(0,"#e4e2b426");g.addColorStop(1,"#e4e2b400");x.save();x.translate(X,Y+d);x.rotate(Math.atan(war.schr||0)+(r()-.5)*.3);x.scale(1.9,.5);x.fillStyle=g;x.beginPath();x.arc(0,0,q,0,7);x.fill();x.restore()}
 return K.flach={cv,x:-pad,y:y0,w:cv.width*k,h:cv.height*k}}
function kUferMalen(c,box,K){const F=kFlach(K),t=calm.matches?0:war.t;c.drawImage(F.cv,F.x,F.y,F.w,F.h);
 // Brandung: drei Wellen laufen auf, werden heller und zerfallen am Strand
 c.lineCap="round";c.lineJoin="round";for(let i=0;i<4;i++){const q=(t*.085+i*.25)%1,d=74*(1-q)*(1-q)+3;kLinie(c,box,x=>d+(5+9*(1-q))*Math.sin(x*.0163+i*2.1+t*.11)*Math.sin(x*.0047+i)+2.5*Math.sin(x*.061+i*1.7));c.globalAlpha=Math.sin(Math.PI*Math.min(1,q*1.04))*.62;c.setLineDash([120+i*17,34,58,22+i*5,170,46]);c.lineDashOffset=i*77;c.lineWidth=1.6+3.4*q;c.strokeStyle="#eefaf6";c.stroke();c.globalAlpha*=.32;c.lineWidth*=3.6;c.stroke()}
 c.setLineDash([]);c.globalAlpha=1;const w=Math.sin(t*.55)*3;kLand(c,box,x=>9+w+3*Math.sin(x*.05+t*.4));c.fillStyle="#f3fbf8a8";c.fill();
 const rand=x=>2.5*Math.sin(x*.071)+1.5*Math.sin(x*.19);kLand(c,box,x=>5+rand(x));c.fillStyle=K.sn?"#b9c3c6":"#a98c58";c.fill();kLand(c,box,x=>-5+rand(x+40));c.fillStyle=kSand(c,K.sn);c.fill()}
// Ab hier wächst Gras: Rand des Sandes, leicht ausgefranst
const kGras=K=>x=>{const s=K.sand(x);return-s-(s?4*Math.sin(x*.043)+3*Math.sin(x*.117+1)+2*Math.sin(x*.31):0)};
// Ein Ding am Ufer, mit Spiegelung und weichem Schatten. nass: steht im Wasser, mit Schaumkranz
function kDing(c,o,sn){if(o.nass){c.fillStyle="#eefaf688";c.beginPath();c.ellipse(o.x,o.y-o.w*.10,o.w*.56,o.w*.17,0,0,7);c.fill()}else if(o.schatten!==0){const s=warTupf("schatten",[[0,"rgba(16,14,8,.46)"],[.55,"rgba(16,14,8,.26)"],[1,"rgba(16,14,8,0)"]]);c.drawImage(s,o.x-o.w*.42,o.y-o.w*.26,o.w*1.05,o.w*.36)}
 if(o.flip){c.save();c.translate(o.x,o.y);c.scale(-1,1);picDraw(c,o.p,0,0,o.w);c.restore()}else picDraw(c,o.p,o.x,o.y,o.w)}
const kDa=(o,box)=>o.x+o.w>box[0]&&o.x-o.w<box[2]&&o.y>box[1]-20&&o.y-o.w*2.1<box[3];
function paintStadt(c,box,now){const K=war.kueste,[ox,oy]=K.o;let da=false;for(let x=box[0]-60;x<=box[2]+60;x+=60)if(ufer(x)>box[1]-90){da=true;break}if(!da)return;
 kUferMalen(c,box,K);kLand(c,box,kGras(K));c.save();c.clip();c.translate(ox,oy);c.scale(SMASS,SMASS);c.fillStyle=sMuster(c,K,"url(#pg)");c.fillRect((box[0]-60-ox)/SMASS,(box[1]-60-oy)/SMASS,(box[2]-box[0]+120)/SMASS,(box[3]-box[1]+240)/SMASS);c.restore();
 if(!K.sn){kLand(c,box,x=>kGras(K)(x)+1);c.save();c.clip();kLinie(c,box,kGras(K));c.strokeStyle="#4f6a2566";c.lineWidth=9;c.stroke();c.restore()}
 // Kaimauer: Pfähle und Bohlen bis ins Wasser
 {const[a,b]=K.kai,A=Math.max(a,box[0]-40),B=Math.min(b,box[2]+40);if(B>A){const y=x=>ufer(x)-1,h=17;c.fillStyle="#04182266";c.beginPath();c.moveTo(A,y(A));c.lineTo(B,y(B));c.lineTo(B,y(B)+h+13);c.lineTo(A,y(A)+h+13);c.fill();c.fillStyle="#5b4329";c.beginPath();c.moveTo(A,y(A));c.lineTo(B,y(B));c.lineTo(B,y(B)+h);c.lineTo(A,y(A)+h);c.fill();
   c.strokeStyle="#3b2a18";c.lineWidth=1.5;for(const d of[6,12]){c.beginPath();c.moveTo(A,y(A)+d);c.lineTo(B,y(B)+d);c.stroke()}for(let x=Math.ceil(A/31)*31;x<B;x+=31){c.fillStyle="#38281a";c.fillRect(x-3.5,y(x)-3,7,h+7);c.fillStyle="#8a6a45";c.fillRect(x-3.5,y(x)-3,2.4,h+4)}}}
 c.save();c.translate(ox,oy);c.scale(SMASS,SMASS);const bx0=(box[0]-ox)/SMASS,bx1=(box[2]-ox)/SMASS,by0=(box[1]-oy)/SMASS,by1=(box[3]-oy)/SMASS;
 const mal=o=>{if(o.k!=null){const u=war.units.find(u=>u.turm===o.k);if(u){c.save();c.scale(1/SMASS,1/SMASS);c.translate(-ox,-oy);kTurm(c,u,K,now);c.restore()}return}
  if(o.p){if(o.l>bx1||o.l+o.w*3<bx0||o.o>by1||o.o+o.h*1.3<by0)return;const i=pic(o.p);if(!i.complete||!i.naturalWidth)return;const s=Math.min(o.w/i.naturalWidth,o.h/i.naturalHeight),w=i.naturalWidth*s,h=i.naturalHeight*s;if(o.m){c.save();c.transform(o.m.a,o.m.b,o.m.c,o.m.d,o.m.e,o.m.f)}c.drawImage(i,o.x+(o.w-w)/2,o.y+o.h-h,w,h);if(o.m)c.restore();return}
  c.save();if(o.m)c.transform(o.m.a,o.m.b,o.m.c,o.m.d,o.m.e,o.m.f);c.globalAlpha=o.a;if(o.f){c.fillStyle=sMuster(c,K,o.f);c.fill(o.d)}if(o.s){c.lineWidth=o.b;if(o.c)c.lineCap=o.c;c.setLineDash(o.g);c.strokeStyle=sMuster(c,K,o.s);c.stroke(o.d)}c.restore()};
 for(const o of K.boden)mal(o);for(const o of K.L)mal(o);c.restore();
 for(const o of K.strand)if(kDa(o,box))kDing(c,o,K.sn)}

/* Das Piratenversteck: Felswände hinten, Höhle, Hütten, Feuer und Beute am Strand, Stege, ein Wrack im seichten Wasser */
function kueste(foe){const r=kZufall(foe.x*3+foe.y),cold=foe.exp?!!foe.kalt:foe.y<950,sn=foe.exp?!!foe.sn:cold?[10,11,0,1,2,3].includes(month()):season()===3,burg=nestBurg(foe),klein=!!foe.lager,B=nestBreit(foe),L=[],wahl=a=>a[Math.floor(r()*a.length)],M=NESTM,y0=ufer(M);
 // Bild mit Winterfassung wie in der Stadt; y ist die Standlinie, w die Breite
 const bild=p=>{if(p.startsWith("baum/"))return baumBild(p.slice(5),sn);if(!sn)return"stadt/"+p;if(p.startsWith("stein/"))return"stadt/"+p.replace("/","/w_");if(p==="land/fels")return"stadt/land/fels_w";return"stadt/"+(W3.has(p)?"w/"+p:WINTER[p]||p)};
 const add=(p,x,y,w,o)=>L.push({p:bild(p),x,y,w,...o}),fels=(x,y,w,o)=>add("land/fels",x,y,w,{flip:r()<.5,schatten:0,...o}),holz=foe.baum||(cold?["fichte","kiefer","tanne_k"]:["kiefer","fichte","eiche","buche"]);
 const K={sn,L,burg,stege:[],boot:[],feuer:[],sand:x=>(26+7*Math.sin(x*.0091)+5*Math.sin(x*.031))+(burg?120:klein?105:150)*kBerg((x-M)/(burg?330:klein?270:390))};
 // Landzungen: Felsen am Rücken und an der Spitze, ein paar davor im Wasser
 for(const s of[-1,1]){const X=M+s*B;for(let i=0;i<(klein?15:26);i++){const u=(r()+r()-1)*200,x=X+u,h=ufer(x)-22-r()*150;if(Math.abs(u)<62&&h>ufer(X)-125&&h<ufer(X)-10)continue;fels(x,h,62+r()*82)}
  for(let i=0;i<9;i++){const x=X+(r()-.5)*380;add("land/fels",x,ufer(x)+4+r()*34,30+r()*44,{nass:1,flip:r()<.5})}
  for(let i=0;i<16;i++){const x=X+(r()-.5)*330;add("baum/"+wahl(holz),x,ufer(x)-95-r()*120,48+r()*22)}}
 // Felswand hinter dem Strand, beim kleinen Lager nur eine Reihe Brocken im Wald
 for(let z=0;z<(klein?1:4);z++)for(let x=M-(klein?300:520)+z*34;x<M+(klein?300:520);x+=74+r()*30){const h=y0-(burg?330:262)-z*34+90*(1-kBerg((x-M)/360))+r()*18;fels(x+r()*30,h,120+r()*95);if(r()<.4)add("baum/"+wahl(holz),x+r()*70,h-14-r()*14,50+r()*20)}
 if(burg){// Mauer als Winkel vom West- zum Ostturm, Tor in der Mitte, dahinter der Bergfried
  const ty=ufer(M-281)-80+8;for(let i=0;i<4;i++)for(const s of[-1,1])L.push({p:bild("stein/p_o0"),x:M+s*(281-34-i*62.5),y:ty-17-i*31.2,w:80,mauer:1,flip:s>0});
  L.push({p:bild("stein/p_torn"),x:M,y:ty-132,w:0,k:.56,turm:[149,430]});for(const[d,h]of[[-132,262],[132,262]])L.push({p:bild("stein/p_t2"),x:M+d,y:ty-h+60,w:0,k:.5,turm:[99,488]})}
 else if(!klein)add("werk/mine",M+8,y0-196,158,{schatten:0});
 // Hütten im Halbkreis, Lagerfeuer, Beute
 const H=["haus/kate","haus/fischer","werk/boettcher","werk/hering","haus/kate","werk/kuerschner","werk/pech"];
 for(const[i,[d,h]]of(burg?[[-205,236],[-70,292],[78,290],[212,238]]:klein?[[-30,176],[104,150],[222,118]]:[[-398,150],[-268,196],[-142,226],[158,228],[292,190],[408,146]]).entries())add(H[(i+Math.floor(r()*2))%H.length],M+d+r()*16,y0-h+r()*8,98+r()*14);
 for(const[p,d,h,w]of klein?[["bau/faesser",30,96,38],["gasse/netze",150,64,46],["gasse/saecke",-46,70,30],["land/holz",-262,84,52]]:[["bau/faesser",-62,118,40],["bau/karren",70,150,40],["gasse/netze",-372,92,46],["gasse/saecke",148,104,30],["land/holz",338,112,56],["bau/faesser",206,62,34],["gasse/anker",-120,44,32],["bau/faesser",410,58,36]])add(p,M+d,ufer(M+d)-(burg?h*.62:h),w);
 for(const[d,h]of burg?[[-20,62],[196,40]]:klein?[[84,78]]:[[-14,92],[-326,60],[356,66]])K.feuer.push([M+d,ufer(M+d)-h]);
 for(const d of burg?[-118,132]:klein?[34]:[-128,118])K.stege.push(M+d);
 for(const[d,h]of klein?[[-84,-10],[78,28],[196,-6]]:[[-186,-10],[-86,30],[182,26],[330,-8]])K.boot.push([M+d,ufer(M+d)+h,h<0]);
 K.wrack=[M+(r()<.5?-1:1)*(klein?330:420),0];K.wrack[1]=ufer(K.wrack[0])+58;
 // Ufer links und rechts und Wald dahinter
 L.push(...kStrand(r,-280,AW+280,x=>Math.abs(x-M)<B+(klein?110:170),cold,sn,foe.baum));
 for(let i=0;i<330;i++){const x=-260+r()*(AW+520),d=Math.abs(x-M),y=d<(klein?330:560)?-420+r()*(y0-40-(klein?165:260)+90*(1-kBerg((x-M)/360))+420):-420+r()*(ufer(x)-90+420);if(y<ufer(x)-80)add("baum/"+wahl(d<(klein?330:560)?holz:[...holz,foe.baum?"busch":cold?"birke":"linde","busch"]),x,y,48+r()*26)}
 L.sort((p,q)=>p.y-q.y);return K}
function kMuster(c,p,farbe,k,s=1){if(!picOk(p))return farbe;if(!wpat[k]){wpat[k]=c.createPattern(pic(p),"repeat");wpat[k].setTransform(new DOMMatrix([s,0,0,s,0,0]))}return wpat[k]}
function paintKueste(c,box,now){const K=war.kueste;if(K?.stadt)return paintStadt(c,box,now);if(!K)return;let tief=-1e9;for(let x=box[0]-60;x<=box[2]+60;x+=60)tief=Math.max(tief,ufer(x));if(box[1]>tief+90)return;
 kUferMalen(c,box,K);kLand(c,box,kGras(K));c.fillStyle=K.sn?kMuster(c,"stadt/boden/schnee","#e8edf0","kschnee",.42):kMuster(c,"stadt/boden/gras","#7c9a45","kgras",.5);c.fill();if(!K.sn){c.save();c.clip();kLinie(c,box,kGras(K));c.strokeStyle="#4f6a2566";c.lineWidth=11;c.stroke();c.restore()}
 const x0=box[0]-60,x1=box[2]+60,t=calm.matches?0:war.t;
 // Stege auf Pfählen
 for(const x of K.stege)if(x>x0&&x<x1){const y=ufer(x)-16,l=78;c.fillStyle="#04182255";c.fillRect(x-10,y+14,32,l+2);c.fillStyle="#3a2817";for(const b of[24,48,72])for(const a of[-15,11])c.fillRect(x+a,y+b,4.5,17);c.save();c.beginPath();c.rect(x-14,y,28,l);c.clip();c.translate(x-14,y);c.scale(.22,.22);c.fillStyle=kMuster(c,"stadt/boden/planken","#8a6238","kplank");c.fillRect(0,0,140,400);c.restore();c.strokeStyle="#4a3420";c.lineWidth=1.5;c.strokeRect(x-14,y,28,l);c.fillStyle="#4a3420";c.fillRect(x-14,y+l,28,5)}
 {const[x,y]=K.wrack;if(x>x0-80&&x<x1+80){c.save();c.globalAlpha=.95;picDraw(c,"schiffe/kampf/sinkt",x,y+Math.sin(t*.7)*1.2,150);c.restore()}}
 // Bilder und Bauwerke nach Tiefe gemischt
 const T0=war.units.filter(u=>u.still).sort((a,b)=>a.y-b.y),F=K.feuer.map(q=>q).sort((a,b)=>a[1]-b[1]);let i=0,j=0;const bis=y=>{while(i<T0.length&&T0[i].y<=y)kTurm(c,T0[i++],K,now);while(j<F.length&&F[j][1]<=y)kFeuer(c,F[j][0],F[j++][1])};
 for(const o of K.L){bis(o.y);if(o.turm){if(o.x+200<x0||o.x-200>x1)continue;const i=pic(o.p);if(i.complete&&i.naturalWidth)c.drawImage(i,o.x-o.turm[0]*o.k,o.y-o.turm[1]*o.k,i.naturalWidth*o.k,i.naturalHeight*o.k);continue}if(!kDa(o,box))continue;if(o.mauer)kMauer(c,o);else kDing(c,o,K.sn)}
 bis(1e9);for(const[x,y,land]of K.boot)if(x>x0&&x<x1){if(!land){c.fillStyle="#04182244";c.beginPath();c.ellipse(x,y+4,22,7,0,0,7);c.fill()}picDraw(c,"stadt/gasse/ruderboot",x,y+(land?0:Math.sin(t*1.6+x)*1.5)+12,42)}}
// Mauerstück (Bild 250 × 280, Feldmitte 125, 195, ein Feld ist darin 160 breit): schließt lückenlos an
function kMauer(c,o){const i=pic(o.p);if(!i.complete||!i.naturalWidth)return;const k=62.5/160;c.save();c.translate(o.x,o.y);if(o.flip)c.scale(-1,1);c.drawImage(i,-125*k,-195*k,250*k,280*k);c.restore()}
// Lagerfeuer: Schein auf dem Sand, Flamme, dünner Rauch
function kFeuer(c,x,y){const t=calm.matches?0:war.t,f=1+.08*Math.sin(t*9+x)+.05*Math.sin(t*23),g=warTupf("glut",[[0,"rgba(255,178,80,.55)"],[.4,"rgba(255,140,50,.25)"],[1,"rgba(255,120,40,0)"]]);c.drawImage(g,x-62*f,y-34*f,124*f,68*f);picDraw(c,"schiffe/kampf/feuer",x,y+8,34*f);kRauch(c,x,y-22,.15,1)}
/* Turm oder Schanze. Beim Fallen sackt er in Staub zusammen, übrig bleibt die Ruine. Je Schaden Rauch und Feuer, darüber Name und Balken */
const kMass=K=>K.stadt?.4*SMASS:.5;
function kTurm(c,u,K,now){const[spitze,,ru]=KBAU[u.bau],k=kMass(K),w=K.sn?"w_":"",x=u.x,y=u.y+(K.stadt?17:10),tot=u.dead||u.gone,hoch=spitze*k,
  mal=(p,q=0,dx=0)=>{const i=pic("stadt/stein/"+w+p);if(!i.complete||!i.naturalWidth)return;const h=488*(1-q);c.drawImage(i,0,0,320,q?h:540,x-99*k+dx,y-6-h*k,320*k,(q?h:540)*k)};
 if(tot){mal(ru);const q=(u.dead||9)/1.15;if(q<1)mal(u.bau,q*q,Math.sin(u.dead*70)*2.5*(1-q));if(u.dead<40)kRauch(c,x,y-20,1,1-u.dead/40);return}
 mal(u.bau);if(!K.stadt)pirFlagge(c,x,y-hoch+(u.bau==="p_s0"?14:4),28,calm.matches?0:war.t+x);
 if(u.hp<70)kRauch(c,x+6,y-hoch*.62,1-u.hp/100,1);if(u.burn>0||u.hp<35)picDraw(c,"schiffe/kampf/feuer",x+6,y-hoch*.45,34);
 // Name und Balken bleiben gleich groß, egal wie nah man dran ist
 const e=1/(war.cam?.[2]||1),h=clamp(u.hp,0,100)/100,by=y-hoch-(K.stadt?10*e:30+8*e),gew=sel()?.tgt===u,B=48*e;c.fillStyle="#0009";c.fillRect(x-B/2-e,by-e,B+2*e,6*e);c.fillStyle=u.side?h>.6?"#e8794a":h>.3?"#e0582f":"#d8382a":h>.6?"#4cc26a":h>.3?"#f0b429":"#e0442f";c.fillRect(x-B/2,by,B*h,4*e);
 c.font=`${gew?"bold ":""}${12*e}px Alegreya Sans,sans-serif`;c.textAlign="center";c.lineJoin="round";c.lineWidth=3*e;c.strokeStyle="#1b0f08d0";c.fillStyle=gew?"#ffd98a":"#fff3d6";c.strokeText(u.name,x,by-4*e);c.fillText(u.name,x,by-4*e)}
// Rauchsäule aus weichen Tupfen, zieht mit dem Wind. n: wie dicht, a: Deckkraft
function kRauch(c,x,y,n,a=1){const t=calm.matches?1:war.t,g=warTupf("rauch",RAUCH),wx=Math.cos(S.wind);for(let i=0;i<7;i++){const q=(t*.21+i/7)%1,r=(9+q*26)*(.7+n*.5);c.globalAlpha=a*(1-q)*Math.min(1,q*6)*(.35+.5*n);c.drawImage(g,x+Math.sin(i*2.4+t*.5)*5+q*34*wx-r,y-q*78-r,r*2,r*2)}c.globalAlpha=1}
