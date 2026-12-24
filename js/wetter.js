// Wetter auf der Seekarte: Gewitter (S.storms) und Nebel (S.fog). Nur Zeichnen, die Regeln stehen in logic.js.
const KZWETTER=(()=>{
 // Wolkenbilder einmal aus Rauschen rechnen: weicher, ausgefranster Rand, Licht von oben links
 const G2=256,bilder={};
 function rauschen(seed){const h=(x,y)=>{let n=Math.imul(x*374761393+y*668265263+seed*1442695040|0,1274126177);n^=n>>>13;n=Math.imul(n,1103515245);return((n^n>>>16)>>>0)/4294967296},g=t=>t*t*(3-2*t);
  const v=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=g(x-a),w=g(y-b);return(h(a,b)*(1-u)+h(a+1,b)*u)*(1-w)+(h(a,b+1)*(1-u)+h(a+1,b+1)*u)*w};
  return(x,y)=>{let s=0,k=.5,f=1;for(let i=0;i<5;i++){s+=v(x*f+i*17,y*f+i*31)*k;k*=.5;f*=2.05}return s}}
 // art: "w" Gewitterwolke, "n" Nebelbank
 function bild(art,i){const key=art+i;if(bilder[key])return bilder[key];const c=document.createElement("canvas");c.width=c.height=G2;const x=c.getContext("2d"),d=x.createImageData(G2,G2),r=rauschen(i*7+(art==="w"?1:50)),D=new Float32Array(G2*G2),sm=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
  for(let q=0;q<G2;q++)for(let p=0;p<G2;p++){const u=p/G2*2-1,w=q/G2*2-1,ro=Math.hypot(u,w),n=art==="w"?r(p/46,q/46):r(p/90,q/38);D[q*G2+p]=art==="w"?sm(.33,.62,n+.36*(1-ro*1.25))*sm(1,.72,ro):sm(.2,.75,n*.75+.32*(1-ro*1.1))*sm(1,.45,ro)}
  for(let q=0;q<G2;q++)for(let p=0;p<G2;p++){const k=q*G2+p,a=D[k],o=k*4;if(art==="n"){d.data[o]=226;d.data[o+1]=232;d.data[o+2]=233;d.data[o+3]=a*205;continue}
   const li=a-(D[Math.max(0,q-7)*G2+Math.max(0,p-6)]||0),t=r(p/20+9,q/20+4),b=Math.max(0,Math.min(1,.26+t*.38+li*1.5-a*.1));d.data[o]=38+b*120;d.data[o+1]=46+b*122;d.data[o+2]=60+b*120;d.data[o+3]=a*250}
  x.putImageData(d,0,0);return bilder[key]=c}
 // Ein- und Ausblenden am Anfang und Ende
 const blende=o=>Math.max(0,Math.min(1,(o.end-S.t)/.7,o.t!=null?(S.t-o.t)/.7+.02:1));
 const zahl=o=>Math.floor((o.r*977+o.end*131)%1000);
 // Blitz: alle paar Sekunden ein kurzes Aufleuchten, nie schnell hintereinander
 const blitz=(o,now)=>{const T1=4200+zahl(o)*3,n=Math.floor((now+zahl(o)*9)/T1),t=(now+zahl(o)*9)%T1;return t<320?{a:t<70?1:t<130?.35:Math.max(0,1-(t-130)/190)*.8,n}:null};
 function unten(cx,on,now,still){for(const o of S.storms){if(!on(o.x,o.y)&&!on(o.x-o.r,o.y-o.r)&&!on(o.x+o.r,o.y+o.r)&&!on(o.x-o.r,o.y+o.r)&&!on(o.x+o.r,o.y-o.r))continue;
   // Dunkle, aufgewühlte See unter der Wolke
   const f=blende(o),g=cx.createRadialGradient(o.x+14,o.y+22,o.r*.2,o.x+14,o.y+22,o.r*1.08);g.addColorStop(0,"#0b1a26b0");g.addColorStop(.7,"#0b1a2680");g.addColorStop(1,"#0b1a2600");cx.globalAlpha=f;cx.fillStyle=g;cx.beginPath();cx.arc(o.x+14,o.y+22,o.r*1.1,0,7);cx.fill();
   cx.strokeStyle="#dfeaf066";cx.lineWidth=2;cx.beginPath();const z=zahl(o);for(let i=0;i<26;i++){const a=i*2.4+z,ra=o.r*Math.sqrt((i+.5)/26)*.92,u=still?.5:(now/1500+i*.37)%1,x=o.x+Math.cos(a)*ra+(u-.5)*22,y=o.y+Math.sin(a)*ra,l=7*Math.sin(u*Math.PI);cx.moveTo(x-l,y+l*.3);cx.quadraticCurveTo(x,y-l*.6,x+l,y+l*.3)}cx.stroke();cx.globalAlpha=1}}
 function oben(cx,on,now,still){
  for(const o of S.fog){if(!on(o.x,o.y)&&!on(o.x-o.r,o.y)&&!on(o.x+o.r,o.y))continue;const f=blende(o),z=zahl(o),u=still?0:now/9000+z;
   for(let i=0;i<3;i++){const b=bild("n",i),w=o.r*2.5*(1-.12*i),h=o.r*1.6*(1-.1*i),dx=Math.sin(u+i*2.1)*o.r*.12+(i-1)*o.r*.22,dy=Math.cos(u*.8+i*1.7)*o.r*.05+(i-1)*o.r*.1;cx.globalAlpha=f*(i?.5:.62);cx.drawImage(b,o.x-w/2+dx,o.y-h/2+dy,w,h)}cx.globalAlpha=1}
  for(const o of S.storms){if(!on(o.x,o.y)&&!on(o.x-o.r,o.y-o.r)&&!on(o.x+o.r,o.y+o.r)&&!on(o.x-o.r,o.y+o.r)&&!on(o.x+o.r,o.y-o.r))continue;const f=blende(o),z=zahl(o),u=still?0:now/7000+z,bl=still?null:blitz(o,now);
   // Regen schräg vor dem Wind
   const wx=Math.cos(S.wind)*7+3,t=still?0:now/1000;cx.globalAlpha=f*.5;cx.strokeStyle="#cfe0ea";cx.lineWidth=1.1;cx.beginPath();for(let i=0;i<90;i++){const a=i*2.39996+z,ra=o.r*Math.sqrt((i+.5)/90)*.9,p=(t*1.7+i*.618)%1,x=o.x+Math.cos(a)*ra+wx*(p-.5)*3,y=o.y+Math.sin(a)*ra+(p-.5)*46;cx.moveTo(x,y);cx.lineTo(x+wx*.8,y+13)}cx.stroke();
   // Wolkenberge in drei Lagen, die leicht gegeneinander treiben
   for(let i=0;i<4;i++){const b=bild("w",i%3),k=[2.35,1.55,1.4,1.2][i],w=o.r*k,h=w*.8,px=[0,-.42,.42,.02][i],py=[-.06,-.16,-.02,-.3][i];cx.globalAlpha=f*[.68,.6,.6,.55][i];cx.drawImage(b,o.x+px*o.r-w/2+Math.sin(u+i*1.9)*o.r*.06,o.y+py*o.r-h/2+Math.cos(u*.7+i)*o.r*.035,w,h)}
   if(bl){const q=(k=>{const v=Math.sin(k*127.1+z)*43758.5453;return v-Math.floor(v)}),bx=o.x+(q(bl.n)-.5)*o.r*.9,by=o.y-o.r*.18+(q(bl.n+7)-.5)*o.r*.3,g=cx.createRadialGradient(bx,by,0,bx,by,o.r*.75);g.addColorStop(0,"#f4f6ff");g.addColorStop(.35,"#c9d6ff70");g.addColorStop(1,"#c9d6ff00");cx.globalAlpha=f*bl.a*.6;cx.fillStyle=g;cx.beginPath();cx.arc(bx,by,o.r*.75,0,7);cx.fill();
    // Zackige Spur bis aufs Wasser, jede zweite Entladung bleibt in der Wolke
    if(bl.n%2===0){cx.globalAlpha=f*bl.a;cx.lineJoin="miter";for(const[c,w]of[["#aebfff80",7],["#fdfcff",2.2]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();let x=bx,y=by;cx.moveTo(x,y);for(let i=1;i<8;i++){x+=(q(bl.n*3+i)-.5)*o.r*.2;y+=o.r*.085;cx.lineTo(x,y);if(i===4){cx.lineTo(x+(q(bl.n+31)-.3)*o.r*.22,y+o.r*.16);cx.moveTo(x,y)}}cx.stroke()}cx.lineJoin="round"}}
   cx.globalAlpha=1}}
 return{unten,oben,bild}})();
