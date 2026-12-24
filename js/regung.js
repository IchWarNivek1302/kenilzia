/* Kleine Bewegungen der Stadt: Bäume wiegen sich, Möwen ziehen, Schiffe dümpeln. Mit Absicht nicht als CSS-Animation: Dafür legt
   der Browser je Baum eine eigene Grafikebene an (rund 160 Stück), und jede neue Ebene ist kurz leer. Dann blitzen Häuser und Felder weg */
const REGUNG=(()=>{let L=null,uhr=0,acc=0,see=[-1,1];
 const wie=u=>(1-Math.cos(Math.PI*u))/2,hin=(t,d)=>{const u=t/d%2;return wie(u>1?2-u:u)};
 // Art: [Lage je Zeit, Stufen]. In Stufen, damit ein Baum nur neu gemalt wird, wenn man es sieht
 const ART={sway:t=>`rotate(${(-.8+Math.round(hin(t,5)*16)/10).toFixed(1)}deg)`,
  idle:t=>{const u=Math.round(hin(t,3.5)*12)/12;return`scaleY(${(1-.03*u).toFixed(4)}) rotate(${(.6*u).toFixed(2)}deg)`},
  // Fischerboot: liegt am Steg, rudert hinaus, holt das Netz ein, kommt zurück
  fang:t=>{const u=t%60,k=u<12?0:u<24?wie((u-12)/12):u<44?1:u<56?1-wie((u-44)/12):0,b=Math.round(hin(t,1.7)*4)/4;return`translate(${(170*see[0]*k).toFixed(1)}px,${(85*see[1]*k+1.2*b).toFixed(1)}px)`},
  work:t=>`translateY(${(-3*Math.round(hin(t,.7)*4)/4).toFixed(2)}px)`,
  swim:t=>{const u=Math.round(hin(t,6)*56)/56;return`translate(${(14*u).toFixed(2)}px,${(3*u).toFixed(2)}px)`},
  bob:t=>{const u=Math.round(hin(t,1.7)*10)/10;return`translateY(${(1.2*u).toFixed(2)}px) rotate(${(.8*u).toFixed(2)}deg)`}};
 // Nach jedem Umbau der Szene oder neuem Schiff frisch einsammeln
 const neu=()=>{L=null};
 function sammeln(){L=[];see=cityPlan(cityOn).see;const vb=tsv.viewBox.baseVal,b=tsv.getBoundingClientRect(),k=b.width/(vb.width||1);
  for(const e of tsv.querySelectorAll(".sway,.idle,.work,.swim,.bob,.fang,.gull")){const art=["sway","idle","work","swim","bob","fang","gull"].find(c=>e.classList.contains(c)),r=e.getBoundingClientRect(),o={e,art,t:-(parseFloat(e.style.animationDelay)||0),x:vb.x+(r.left+r.width/2-b.left)/k,y:vb.y+(r.bottom-b.top)/k,z:""};
   if(art==="gull"){o.d=parseFloat(e.style.getPropertyValue("--d"))||12;o.f=[e.querySelector(".f1"),e.querySelector(".f2")];o.s=-1}
   if(art==="bob")o.t=L.length*.9;L.push(o)}}
 const da=o=>o.art==="gull"||o.art==="bob"||o.art==="fang"||o.x>CV.x-90&&o.x<CV.x+vbW()+90&&o.y>CV.y-20&&o.y<CV.y+vbH()+190;
 function step(dt){if(cityOn<0||document.hidden||calm.matches||tsv.classList.contains("moving"))return;acc+=Math.min(.2,dt);if(acc<.032)return;uhr+=acc;acc=0;if(!L)sammeln();
  for(const o of L){if(!da(o))continue;const t=uhr+o.t;
   if(o.art==="gull"){const u=t/o.d%1,s=Math.floor(t*4)%2;o.e.style.transform=`translate(${(-200+700*u).toFixed(1)}px,${(20-80*u).toFixed(1)}px)`;const a=Math.min(1,u*10,(1-u)*10).toFixed(2);if(a!==o.z)o.e.style.opacity=o.z=a;if(s!==o.s){o.s=s;o.f[0].style.display=s?"none":"";o.f[1].style.display=s?"inline":"none"}continue}
   const z=ART[o.art](t);if(z!==o.z)o.e.style.transform=o.z=z}}
 return{step,neu}})();
