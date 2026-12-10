/* HypeCartel theme: collection page. Grid / Index view, type filter, sort, image peek on the index. */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const wrap=$('[data-collection]');if(!wrap)return;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};

let mode=store.get('hc-mode')==='index'?'index':'grid';
function setMode(m){mode=m;store.set('hc-mode',m);$$('.vmode [data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('#shopGrid').hidden=m!=='grid';$('#shopIndex').hidden=m!=='index'}
$$('.vmode [data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));setMode(mode);

/* type chips filter cards client-side */
let type='all';
$$('#shopTypes [data-t]').forEach(b=>b.onclick=()=>{type=b.dataset.t;$$('#shopTypes [data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 let n=0;$$('[data-type]').forEach(el=>{const ok=type==='all'||el.dataset.type===type;el.hidden=!ok;if(ok&&el.closest('#shopGrid'))n++});$('#shopCount').textContent=`${n} ${n===1?'piece':'pieces'}`});

/* sort uses Shopify's sort_by */
const ss=$('#shopSort');if(ss)ss.onchange=()=>{const u=new URL(location.href);u.searchParams.set('sort_by',ss.value);location.href=u};

/* index: image follows the cursor */
if(fine){const peek=document.createElement('div');peek.className='tpeek';peek.setAttribute('aria-hidden','true');document.body.appendChild(peek);
 let pk={x:0,y:0,tx:0,ty:0,on:false,raf:0};
 const loop=()=>{pk.x+=(pk.tx-pk.x)*.18;pk.y+=(pk.ty-pk.y)*.18;const r=Math.max(-12,Math.min(12,(pk.tx-pk.x)*.12));peek.style.transform=`translate(${pk.x}px,${pk.y}px) translate(-50%,-50%) rotate(${r}deg)`;pk.raf=pk.on||Math.abs(pk.tx-pk.x)>.5?requestAnimationFrame(loop):0};
 $$('.trow').forEach(r=>{r.addEventListener('pointerenter',e=>{const t=r.querySelector('.tthumb');peek.innerHTML=t?t.innerHTML:'';pk.on=true;if(!peek.classList.contains('on')){pk.x=pk.tx=e.clientX+150;pk.y=pk.ty=e.clientY}peek.classList.add('on');if(!pk.raf)pk.raf=requestAnimationFrame(loop)});
  r.addEventListener('pointermove',e=>{pk.tx=e.clientX+150;pk.ty=e.clientY});r.addEventListener('pointerleave',()=>{pk.on=false;peek.classList.remove('on')})})}
})();
