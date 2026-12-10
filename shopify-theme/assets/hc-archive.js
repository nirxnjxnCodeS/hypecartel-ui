/* HypeCartel theme: archive page. Infinite draggable canvas of every product and lookbook image. */
(()=>{
const $=s=>document.querySelector(s);
const st=$('#arcStage');if(!st)return;
const items=JSON.parse($('#hc-archive-json').textContent||'[]');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.body.style.overflow='hidden';
const mob=innerWidth<900,CELL=mob?170:290,COLS=8,ROWS=mob?7:6,BW=COLS*CELL,BH=ROWS*CELL;
const prods=items.filter(i=>!i.lookbook),lbs=items.filter(i=>i.lookbook);let pi=0,li=0;const tiles=[];
if(!prods.length&&!lbs.length){st.innerHTML='<p class="mono" style="position:absolute;inset:0;display:grid;place-items:center;color:var(--muted)">Add products to see the archive.</p>';return}
for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const isLb=((r*3+c*5)%7===0&&lbs.length)||!prods.length;const w=CELL*(isLb?.82:.5+((r*7+c*3)%5)*.07),h=w*1.25;
 const x=c*CELL+(CELL-w)/2+((r%2)?CELL*.25:0)+(((c*13+r*7)%9)-4)*4,y=r*CELL+(CELL-h)/2+(((c*5+r*11)%9)-4)*5;
 const it=isLb?lbs[li++%lbs.length]:prods[pi++%prods.length];const el=document.createElement(isLb?'div':'a');el.className='atile'+(isLb?' lb':'');el.style.width=w+'px';el.style.height=h+'px';el.style.setProperty('--d',(Math.random()*.5).toFixed(2)+'s');
 if(!isLb)el.href=it.url;el.innerHTML=`<div class="pimg photo"><div class="pa"><img src="${esc(it.img)}" alt="${esc(it.title||'')}" draggable="false" loading="lazy"></div></div><span class="cap mono">${esc(isLb?'Lookbook':it.title+' · '+it.price)}</span>`;
 st.appendChild(el);tiles.push({el,x,y})}
let ox=-(BW-innerWidth)/2,oy=-(BH-innerHeight)/2,vx=reduce?0:-1.2,vy=reduce?0:-.6,drag=null,moved=0;const mod=(a,b)=>((a%b)+b)%b;
st.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox,oy};moved=0;vx=vy=0;st.setPointerCapture(e.pointerId);st.classList.add('drag');$('#arcHint').classList.add('off')};
st.onpointermove=e=>{if(!drag)return;const nx=drag.ox+(e.clientX-drag.x),ny=drag.oy+(e.clientY-drag.y);vx=nx-ox;vy=ny-oy;ox=nx;oy=ny;moved=Math.max(moved,Math.hypot(e.clientX-drag.x,e.clientY-drag.y))};
st.onpointerup=st.onpointercancel=()=>{drag=null;st.classList.remove('drag')};
st.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation()}},true);
st.addEventListener('wheel',e=>{e.preventDefault();vx-=e.deltaX*.08;vy-=e.deltaY*.08;$('#arcHint').classList.add('off')},{passive:false});
(function loop(){if(!drag){ox+=vx;oy+=vy;vx*=.95;vy*=.95;if(!reduce&&Math.abs(vx)<.15&&Math.abs(vy)<.15){vx+=(-.25-vx)*.02;vy+=(-.12-vy)*.02}}
 const tilt=Math.max(-8,Math.min(8,vx*.35)),sk=Math.max(-6,Math.min(6,vy*.25));
 for(const t of tiles){const X=mod(t.x+ox,BW)-CELL,Y=mod(t.y+oy,BH)-CELL;t.el.style.transform=`translate3d(${X}px,${Y}px,0) rotate(${tilt}deg) skewY(${sk*.3}deg)`}
 requestAnimationFrame(loop)})();
addEventListener('keydown',e=>{if(e.key==='Escape')$('#arcClose').click()});
requestAnimationFrame(()=>$('.arc').classList.add('in'));
})();
