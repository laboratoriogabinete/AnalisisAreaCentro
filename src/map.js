/* ---------- mapa de calor sobre la trama del centro ---------- */
(function(){
const M=MAPDATA,cv=$('mapc'),wrap=$('mapwrap'),tipM=$('maptip'),hs=$('hs');
const ctx=cv.getContext('2d'),bc=document.createElement('canvas'),hc=document.createElement('canvas'),mk=document.createElement('canvas');
const NAMES={A:'Peatonal Córdoba (Paraguay a Laprida)',B:'Plaza Pringles',C:'Rioja, Corrientes y Entre Ríos',D:'San Luis (Dorrego a San Martín)',E:'Peatonal San Martín (Santa Fe a San Juan)'};
const OFF={A:[0,-24],B:[-6,-26],C:[0,28],D:[0,30],E:[46,0]};
const ms={hour:11,scale:'com',play:null,s:1,w:0,h:0,dpr:1};
const RAMP=[[0,[120,182,245]],[.3,[56,138,228]],[.62,[0,102,204]],[1,[3,36,84]]];
const lerp=(a,b,t)=>a+(b-a)*t;
function ramp(t){t=Math.max(0,Math.min(1,t));for(let i=1;i<RAMP.length;i++){if(t<=RAMP[i][0]){const[a,ca]=RAMP[i-1],[b,cb]=RAMP[i],u=(t-a)/(b-a);return[lerp(ca[0],cb[0],u),lerp(ca[1],cb[1],u),lerp(ca[2],cb[2],u)]}}return RAMP[RAMP.length-1][1]}
const cs=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const GMAX=Math.max(...KEYS.flatMap(k=>series(k,'tot')));
const PMAX={};KEYS.forEach(k=>PMAX[k]=Math.max(...series(k,'tot')));
const flow=(k,h)=>val(k,h,'tot');
const norm=(k,h)=>flow(k,h)/(ms.scale==='com'?GMAX:PMAX[k]);

/* fuentes de calor: puntos sobre cada tramo y dentro de la plaza */
function pathPts(p,step){const o=[];for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/step));for(let j=0;j<=n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return o}
function inPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c}
const SRC={};
['A','C','D','E'].forEach(k=>SRC[k]={pts:M.sectors[k].paths.flatMap(o=>pathPts(o.path,14)),R:55});
(function(){const P=M.sectors.B.poly,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),o=[];
  for(let x=Math.min(...xs);x<=Math.max(...xs);x+=12)for(let y=Math.min(...ys);y<=Math.max(...ys);y+=12)if(inPoly(x,y,P))o.push([x,y]);
  if(!o.length)o.push([sum(xs)/xs.length,sum(ys)/ys.length]);SRC.B={pts:o,R:42}})();
function mid(k){if(k==='B'){const P=M.sectors.B.poly;return[sum(P.map(p=>p[0]))/P.length,sum(P.map(p=>p[1]))/P.length]}
  const p=M.sectors[k].paths[0].path,Ls=[0];for(let i=1;i<p.length;i++)Ls.push(Ls[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const T=Ls[Ls.length-1]/2;for(let i=1;i<p.length;i++)if(Ls[i]>=T){const u=(T-Ls[i-1])/(Ls[i]-Ls[i-1]);return[lerp(p[i-1][0],p[i][0],u),lerp(p[i-1][1],p[i][1],u)]}return p[0]}
const MID={};KEYS.forEach(k=>MID[k]=mid(k));

function layout(){
  const w=Math.max(640,wrap.clientWidth),s=w/M.w,h=Math.round(M.h*s),dpr=Math.min(2,window.devicePixelRatio||1);
  Object.assign(ms,{w,h,s,dpr});cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  bc.width=cv.width;bc.height=cv.height;hc.width=Math.ceil(w/2);hc.height=Math.ceil(h/2);mk.width=hc.width;mk.height=hc.height;
  const b=bc.getContext('2d');b.setTransform(dpr*s,0,0,dpr*s,0,0);
  b.fillStyle=cs('--mapbg');b.fillRect(0,0,M.w,M.h);
  const poly=(P)=>{b.beginPath();P.forEach((p,i)=>i?b.lineTo(p[0],p[1]):b.moveTo(p[0],p[1]));b.closePath()};
  b.fillStyle=cs('--block');M.blocks.forEach(P=>{poly(P);b.fill()});
  b.fillStyle=cs('--park');M.parks.forEach(o=>{poly(o.p);b.fill()});
  b.fillStyle=cs('--park');poly(M.sectors.B.poly);b.fill();
  render();
}
function heat(){
  const m=mk.getContext('2d'),W=mk.width,H=mk.height,k2=ms.s/2;
  m.globalCompositeOperation='source-over';m.fillStyle='#000';m.fillRect(0,0,W,H);m.globalCompositeOperation='lighten';
  KEYS.forEach(k=>{
    const v=Math.round(255*Math.min(1,norm(k,ms.hour))),R=SRC[k].R*k2;if(v<2)return;
    SRC[k].pts.forEach(([x,y])=>{const cx=x*k2,cy=y*k2,g=m.createRadialGradient(cx,cy,0,cx,cy,R);
      g.addColorStop(0,`rgb(${v},${v},${v})`);g.addColorStop(.35,`rgb(${v*.8|0},${v*.8|0},${v*.8|0})`);g.addColorStop(.7,`rgb(${v*.32|0},${v*.32|0},${v*.32|0})`);g.addColorStop(1,'rgb(0,0,0)');
      m.fillStyle=g;m.beginPath();m.arc(cx,cy,R,0,6.2832);m.fill()});
  });
  const img=m.getImageData(0,0,W,H),d=img.data;
  for(let i=0;i<d.length;i+=4){const t=d[i]/255,a=Math.min(1,t*5)*.88;if(a<.02){d[i+3]=0;continue}const c=ramp(t);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a*255}
  hc.getContext('2d').putImageData(img,0,0);
}
function render(){
  const dpr=ms.dpr,s=ms.s;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(bc,0,0);
  heat();ctx.imageSmoothingEnabled=true;ctx.drawImage(hc,0,0,cv.width,cv.height);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const ink=cs('--ink'),sf=cs('--surface'),X=p=>p[0]*s,Y=p=>p[1]*s;
  const stroke=(P,close)=>{ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(X(p),Y(p)):ctx.moveTo(X(p),Y(p)));if(close)ctx.closePath()};
  ctx.lineJoin='round';ctx.lineCap='round';
  ['A','C','D','E'].forEach(k=>M.sectors[k].paths.forEach(o=>{const P=o.path;stroke(P);ctx.strokeStyle=sf;ctx.globalAlpha=.9;ctx.lineWidth=5;ctx.stroke();stroke(P);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1}));
  stroke(M.sectors.B.poly,true);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();
  /* nombres de las esquinas que delimitan cada tramo */
  ctx.font='10px system-ui,sans-serif';ctx.textBaseline='middle';
  ['A','C','D','E'].forEach(k=>M.sectors[k].paths.forEach(S=>{S.ends.forEach((p,i)=>{const q=S.path[i?S.path.length-2:1],dx=p[0]-q[0],dy=p[1]-q[1],L=Math.hypot(dx,dy)||1,tx=X(p)+dx/L*8,ty=Y(p)+dy/L*8;
    ctx.fillStyle=ink;ctx.beginPath();ctx.arc(X(p),Y(p),3,0,6.2832);ctx.fill();
    const t=S.endnames[i];if(!t)return;ctx.textAlign=dx>=0?'left':'right';if(Math.abs(dx)<Math.abs(dy)*.5)ctx.textAlign='center';
    const yy=ty+(Math.abs(dy)>Math.abs(dx)?dy/L*4:0);ctx.strokeStyle=sf;ctx.lineWidth=3;ctx.strokeText(t,tx,yy);ctx.fillStyle=ink;ctx.fillText(t,tx,yy)})}));
  /* chapas con letra y valor */
  ctx.font='600 12px system-ui,sans-serif';ctx.textAlign='center';
  KEYS.forEach(k=>{const[mx,my]=MID[k],t=`${k} · ${fmt(flow(k,ms.hour))}`,w=ctx.measureText(t).width+14,x=Math.max(w/2+2,Math.min(ms.w-w/2-2,mx*s+OFF[k][0])),y=my*s+OFF[k][1];
    ctx.fillStyle=sf;ctx.globalAlpha=.94;ctx.strokeStyle=cs('--line');ctx.lineWidth=1;ctx.beginPath();ctx.roundRect?ctx.roundRect(x-w/2,y-11,w,22,6):ctx.rect(x-w/2,y-11,w,22);ctx.fill();ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle=ink;ctx.fillText(t,x,y)});
  const h=ms.hour;$('hlabel').textContent=`${hh(h)}:00 a ${hh(h+1)}:00`;$('htotal').textContent=`${fmt(sum(KEYS.map(k=>flow(k,h))))} cruces entre los cinco sectores`;hs.value=h;
  hs.setAttribute('aria-valuetext',`${hh(h)}:00 a ${hh(h+1)}:00`);
}
function legend(){const c=$('lgbar'),g=c.getContext('2d'),W=c.width;for(let x=0;x<W;x++){const t=x/(W-1),col=ramp(t),a=Math.min(1,t*5)*.88;g.fillStyle=cs('--mapbg');g.fillRect(x,0,1,c.height);g.fillStyle=`rgba(${col[0]|0},${col[1]|0},${col[2]|0},${a})`;g.fillRect(x,0,1,c.height)}
  $('lgmax').textContent=ms.scale==='com'?fmt(GMAX):'pico propio';}
/* hover */
function dseg(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function near(p){let best=null,bd=75;KEYS.forEach(k=>{let d;if(k==='B'){d=inPoly(p[0],p[1],M.sectors.B.poly)?0:Math.min(...M.sectors.B.poly.map((q,i,P)=>dseg(p,q,P[(i+1)%P.length])))}else{d=Math.min(...M.sectors[k].paths.flatMap(o=>o.path.slice(1).map((q,i)=>dseg(p,o.path[i],q))))}if(d<bd){bd=d;best=k}});return best}
function onMove(e){const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,k=near([px/ms.s,py/ms.s]);
  if(!k){tipM.style.display='none';return}
  const h=ms.hour;tipM.replaceChildren();const b=document.createElement('b');b.textContent=`${k} · ${NAMES[k]}`;tipM.appendChild(b);
  [['Flujo total',flow(k,h)],['Entradas',DATA[k].ent[h]],['Salidas',DATA[k].sal[h]]].forEach(([n,v])=>{const d=document.createElement('div'),a=document.createElement('span'),c=document.createElement('span');a.textContent=n;c.textContent=fmt(v);d.appendChild(a);d.appendChild(c);tipM.appendChild(d)});
  const s=document.createElement('div');s.style.color='var(--ink2)';s.textContent=`${hh(h)}:00 a ${hh(h+1)}:00`;tipM.appendChild(s);
  tipM.style.display='block';const tw=tipM.offsetWidth,th=tipM.offsetHeight;tipM.style.left=Math.max(0,Math.min(ms.w-tw,px+14))+'px';tipM.style.top=Math.max(0,Math.min(ms.h-th,py+14))+'px'}
cv.addEventListener('pointermove',onMove);cv.addEventListener('pointerdown',onMove);cv.addEventListener('pointerleave',()=>tipM.style.display='none');
/* controles */
hs.addEventListener('input',()=>{ms.hour=+hs.value;render()});
function stop(){if(ms.play){clearInterval(ms.play);ms.play=null}$('hplay').textContent='Reproducir'}
$('hplay').onclick=()=>{if(ms.play){stop();return}$('hplay').textContent='Pausar';ms.play=setInterval(()=>{ms.hour=(ms.hour+1)%24;render()},650)};
$('mscale').onclick=e=>{const b=e.target.closest('button');if(!b)return;ms.scale=b.dataset.s;[...$('mscale').children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));legend();render()};
let rt2;addEventListener('resize',()=>{clearTimeout(rt2);rt2=setTimeout(()=>{layout();legend()},120)});
layout();legend();
})();
