const KEYS=['A','B','C','D','E'];
const SHORT={A:'Peatonal Córdoba y Larpida',B:'Plaza Pringles',C:'Rioja, Corrientes y Entre Ríos',D:'San Luis',E:'Peatonal San Martín'};
const COL={A:'var(--s1)',B:'var(--s2)',C:'var(--s3)',D:'var(--s4)',E:'var(--s5)'};
const MET={ent:'Entradas',sal:'Salidas',net:'Neto (entradas − salidas)',tot:'Flujo total (entradas + salidas)'};
const st={m:'tot',s:'abs',on:{A:1,B:1,C:1,D:1,E:1}};
const fmt=n=>Math.round(n).toLocaleString('es-AR');
const hh=h=>String(h).padStart(2,'0');
const val=(k,h,m)=>{const d=DATA[k];return m==='ent'?d.ent[h]:m==='sal'?d.sal[h]:m==='net'?d.ent[h]-d.sal[h]:d.ent[h]+d.sal[h]};
const series=(k,m)=>Array.from({length:24},(_,h)=>val(k,h,m));
const sum=a=>a.reduce((x,y)=>x+y,0);
const argmax=a=>a.indexOf(Math.max(...a));
const NS='http://www.w3.org/2000/svg';
function el(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function nice(lo,hi,n){if(hi===lo)hi=lo+1;const r=(hi-lo)/n,p=Math.pow(10,Math.floor(Math.log10(r))),f=r/p,s=(f<=1?1:f<=2?2:f<=5?5:10)*p;
  const a=Math.floor(lo/s+1e-9)*s,b=Math.ceil(hi/s-1e-9)*s,t=[];for(let v=a;v<=b+s/2;v+=s)t.push(Math.round(v*1e6)/1e6);return t}
const $=id=>document.getElementById(id);

/* ---------- lectura rápida (calculada desde los datos) ---------- */
function facts(){
  const tot=Array.from({length:24},(_,h)=>sum(KEYS.map(k=>val(k,h,'tot'))));
  const T=sum(tot),pk=argmax(tot),core=sum(tot.slice(10,20)),totA=sum(series('A','tot'));
  const ul=$('facts');
  const li=t=>{const e=document.createElement('li');e.textContent=t;ul.appendChild(e)};
  li(`Entre los cinco sectores se contaron ${fmt(T)} cruces (entradas más salidas) en el día.`);
  li(`La hora más cargada, sumando los cinco sectores, fue de ${hh(pk)}:00 a ${hh(pk+1)}:00, con ${fmt(tot[pk])} cruces.`);
  li(`El ${Math.round(core/T*100)}% del flujo total ocurre entre las 10:00 y las 20:00.`);
  li(`El sector A (Peatonal Córdoba) concentra el ${Math.round(totA/T*100)}% del flujo total del conjunto.`);
}

/* ---------- tooltip genérico ---------- */
function attachHover(svg,box,m,iw,ih,rows){
  const g=el('g',{},svg),vl=el('line',{y1:m.t,y2:m.t+ih,stroke:'var(--ink2)','stroke-width':1,'stroke-dasharray':'3 3',visibility:'hidden'},g);
  const ov=el('rect',{x:m.l,y:m.t,width:iw,height:ih,fill:'transparent'},g);
  const t=box.querySelector('.tip');
  const move=e=>{
    const r=svg.getBoundingClientRect(),sx=svg.viewBox.baseVal.width/r.width;
    const h=Math.max(0,Math.min(23,Math.round(((e.clientX-r.left)*sx-m.l)/iw*23)));
    const x=m.l+h/23*iw;vl.setAttribute('x1',x);vl.setAttribute('x2',x);vl.setAttribute('visibility','visible');
    const rs=rows(h);
    t.replaceChildren();
    const b=document.createElement('b');b.textContent=`${hh(h)}:00 a ${hh(h+1)}:00`;t.appendChild(b);
    rs.forEach(([c,n,v])=>{const d=document.createElement('div'),a=document.createElement('span'),i=document.createElement('i');
      if(c)i.style.background=c;a.appendChild(i);a.appendChild(document.createTextNode(n));
      const s=document.createElement('span');s.textContent=v;d.appendChild(a);d.appendChild(s);t.appendChild(d)});
    t.style.display='block';
    const bw=box.clientWidth,tw=t.offsetWidth,px=x/svg.viewBox.baseVal.width*bw;
    t.style.left=Math.max(0,Math.min(bw-tw,px+12>bw-tw?px-tw-12:px+12))+'px';t.style.top='8px';
  };
  const out=()=>{t.style.display='none';vl.setAttribute('visibility','hidden')};
  ov.addEventListener('pointermove',move);ov.addEventListener('pointerdown',move);ov.addEventListener('pointerleave',out);
}

/* ---------- gráfico principal ---------- */
const main=$('main');
function axes(svg,m,iw,ih,ticks,X,Y,W,fmtY){
  ticks.forEach(t=>{
    el('line',{x1:m.l,x2:m.l+iw,y1:Y(t),y2:Y(t),stroke:t===0?'var(--ink2)':'var(--grid)','stroke-width':1},svg);
    const tx=el('text',{x:m.l-6,y:Y(t)+4,'text-anchor':'end'},svg);tx.textContent=fmtY(t);
  });
  const step=iw<420?4:2;
  for(let h=0;h<24;h+=step){const tx=el('text',{x:X(h),y:m.t+ih+16,'text-anchor':'middle'},svg);tx.textContent=hh(h)}
}
function drawMain(){
  [...main.querySelectorAll('svg')].forEach(s=>s.remove());
  const keys=KEYS.filter(k=>st.on[k]),idx=st.s==='idx';
  const W=Math.max(300,main.clientWidth),H=Math.round(Math.min(380,Math.max(240,W*.42)));
  const m={l:idx?44:52,r:12,t:14,b:26},iw=W-m.l-m.r,ih=H-m.t-m.b;
  const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`Evolución horaria de ${MET[st.m].toLowerCase()} por sector`});
  main.insertBefore(svg,$('tip'));
  const data={};
  keys.forEach(k=>{let s=series(k,st.m);if(idx){const mx=Math.max(...s.map(Math.abs))||1;s=s.map(v=>v/mx*100)}data[k]=s});
  let lo=0,hi=0;keys.forEach(k=>{lo=Math.min(lo,...data[k]);hi=Math.max(hi,...data[k])});
  if(!keys.length)hi=1;
  const ticks=nice(lo,hi,5),y0=ticks[0],y1=ticks[ticks.length-1];
  const X=h=>m.l+h/23*iw,Y=v=>m.t+(1-(v-y0)/(y1-y0))*ih;
  axes(svg,m,iw,ih,ticks,X,Y,W,v=>idx?String(v):fmt(v));
  keys.forEach(k=>{
    const d=data[k].map((v,h)=>`${h?'L':'M'}${X(h).toFixed(1)},${Y(v).toFixed(1)}`).join('');
    el('path',{d,fill:'none',stroke:COL[k],'stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'},svg);
  });
  keys.forEach(k=>{ // marca del pico (en el valor máximo de la serie)
    const h=argmax(data[k]);
    el('circle',{cx:X(h),cy:Y(data[k][h]),r:4.5,fill:COL[k],stroke:'var(--surface)','stroke-width':2},svg);
  });
  attachHover(svg,main,m,iw,ih,h=>keys.map(k=>[COL[k],`${k} · ${SHORT[k]}`,fmt(val(k,h,st.m))+(idx?` (${Math.round(data[k][h])})`:'')]).sort((a,b)=>parseInt(b[2].replace(/\./g,''))-parseInt(a[2].replace(/\./g,''))));
  $('mtitle').textContent=`${MET[st.m]} por hora`;
  $('msub').textContent=idx?'Cada sector en índice: su hora de mayor valor vale 100. Sirve para comparar la forma del día, no el volumen.':'Entradas más salidas contadas por el sensor en cada hora. Los puntos marcan la hora pico de cada sector.';
  $('mnote').textContent='';
  drawTable();
}

/* ---------- gráficos chicos ---------- */
function drawMinis(){
  const g=$('grid');g.replaceChildren();
  const pending=[];
  KEYS.forEach(k=>{
    const box=document.createElement('div');box.className='mini';
    const pk=argmax(series(k,'tot'));
    const h3=document.createElement('h3');const i=document.createElement('i');i.style.background=COL[k];h3.appendChild(i);
    h3.appendChild(document.createTextNode(`${k} · ${SHORT[k]}`));box.appendChild(h3);
    const p=document.createElement('p');p.textContent=`Pico: ${hh(pk)}:00 a ${hh(pk+1)}:00 (${fmt(val(k,pk,'tot'))})`;box.appendChild(p);
    const pl=document.createElement('div');pl.className='plot';box.appendChild(pl);
    const t=document.createElement('div');t.className='tip';pl.appendChild(t);
    g.appendChild(box);pending.push([k,pl,t,pk]);
  });
  pending.forEach(([k,pl,t,pk])=>{
    const W=Math.max(240,pl.clientWidth||280),H=130,m={l:40,r:6,t:8,b:22},iw=W-m.l-m.r,ih=H-m.t-m.b;
    const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`Flujo total por hora, sector ${k}`});pl.insertBefore(svg,t);
    const e=series(k,'tot'),hi=Math.max(...e),ticks=nice(0,hi,3),y1=ticks[ticks.length-1];
    const X=h=>m.l+h/23*iw,Y=v=>m.t+(1-v/y1)*ih;
    axes(svg,m,iw,ih,ticks,X,Y,W,fmt);
    const path=a=>a.map((v,h)=>`${h?'L':'M'}${X(h).toFixed(1)},${Y(v).toFixed(1)}`).join('');
    el('path',{d:path(e)+`L${X(23)},${Y(0)}L${X(0)},${Y(0)}Z`,fill:COL[k],opacity:.12},svg);
    el('path',{d:path(e),fill:'none',stroke:COL[k],'stroke-width':2,'stroke-linejoin':'round'},svg);
    el('circle',{cx:X(pk),cy:Y(e[pk]),r:4,fill:COL[k],stroke:'var(--surface)','stroke-width':2},svg);
    attachHover(svg,pl,m,iw,ih,h=>[[COL[k],'Flujo total',fmt(e[h])]]);
  });
}

/* ---------- tablas ---------- */
function th(tr,t,tag){const c=document.createElement(tag||'td');c.textContent=t;tr.appendChild(c);return c}
function drawSummary(){
  const t=$('sumtab');t.replaceChildren();
  const hr=document.createElement('tr');['Sector','Flujo total','Entradas','Salidas','Neto','Hora pico del flujo total','Flujo en la hora pico'].forEach(x=>th(hr,x,'th'));t.appendChild(hr);
  KEYS.forEach(k=>{
    const tr=document.createElement('tr'),e=sum(DATA[k].ent),s=sum(DATA[k].sal),pk=argmax(series(k,'tot'));
    const c=th(tr,'');const i=document.createElement('i');i.style.cssText=`display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;background:${COL[k]}`;c.appendChild(i);c.appendChild(document.createTextNode(`${k} · ${SHORT[k]}`));
    th(tr,fmt(e+s));th(tr,fmt(e));th(tr,fmt(s));th(tr,(e-s>0?'+':e-s<0?'−':'')+fmt(Math.abs(e-s)));th(tr,`${hh(pk)}:00 a ${hh(pk+1)}:00`);th(tr,fmt(val(k,pk,'tot')));
    t.appendChild(tr);
  });
}
function drawTable(){
  const t=$('datatab');t.replaceChildren();
  const hr=document.createElement('tr');th(hr,'Hora','th');KEYS.forEach(k=>th(hr,k,'th'));t.appendChild(hr);
  for(let h=0;h<24;h++){const tr=document.createElement('tr');th(tr,`${hh(h)}:00 a ${hh(h+1)}:00`);KEYS.forEach(k=>th(tr,fmt(val(k,h,st.m))));t.appendChild(tr)}
}

/* ---------- controles ---------- */
function setupControls(){
  const ch=$('chips');
  KEYS.forEach(k=>{
    const b=document.createElement('button');b.className='chip';b.style.setProperty('--c',COL[k]);b.setAttribute('aria-pressed','true');
    const i=document.createElement('i');i.style.background=COL[k];b.appendChild(i);b.appendChild(document.createTextNode(`${k} · ${SHORT[k]}`));
    b.onclick=()=>{st.on[k]=st.on[k]?0:1;b.setAttribute('aria-pressed',String(!!st.on[k]));drawMain()};
    ch.appendChild(b);
  });
  $('scale').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.s=b.dataset.s;[...$('scale').children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawMain()};
  $('togdata').onclick=()=>{const w=$('datawrap'),o=w.hidden;w.hidden=!o;$('togdata').setAttribute('aria-expanded',String(o))};
}
facts();setupControls();drawSummary();drawMain();drawMinis();
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{drawMain();drawMinis()},120)});
