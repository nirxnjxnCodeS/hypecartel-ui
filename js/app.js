/* HypeCartel storefront: intro, hero, wall builder, 3D room, shop, product pages, bag */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const root=document.documentElement;

/* grain */
try{const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');const d=x.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${c.toDataURL()})`}catch(e){}

/* accent swatches */
const accents={yellow:'var(--yellow)',cyan:'var(--cyan)',red:'var(--red)',purple:'var(--purple)'};
$$('.sw').forEach(b=>b.addEventListener('click',()=>{
  root.style.setProperty('--accent',accents[b.dataset.acc]);
  $$('.sw').forEach(s=>s.setAttribute('aria-pressed',s===b));
  try{localStorage.setItem('hc-acc',b.dataset.acc)}catch(e){}
}));
try{const a=localStorage.getItem('hc-acc');if(a&&accents[a])$(`.sw[data-acc="${a}"]`).click()}catch(e){}

/* intro */
document.body.classList.add('intro');
const pre=$('#pre'),stack=$('#stack'),mini=$('#mini');
const D=2000; // counter duration in ms
mini.innerHTML='<span class="mw">'+[...'HYPECARTEL'].map((c,i)=>`<span class="m"><span style="--i:${i}">${c}</span></span>`).join('')+'</span><i class="reg">✦</i><span class="pre-count" id="count">000</span>';
const count=$('#count');
const deck=[['p','assets/img/hoodie.jpg'],['c','assets/img/tee.jpg','var(--red)'],['p','assets/img/lookbook-hero.jpg'],['p','assets/img/cap.jpg'],['c','assets/img/cargo-pant.jpg','var(--ink)'],['p','assets/img/lookbook-interior.jpg'],['p','assets/img/packaging.jpg'],['c','assets/img/hoodie.jpg','var(--red)'],['p','assets/img/lookbook-store.jpg'],['p','assets/img/tee.jpg']];
const cards=deck.map((d,k)=>{const el=document.createElement('div');el.className='sc'+(d[0]==='c'?' c':'');
  const r=(k===deck.length-1?-1.5:(Math.random()*16-8)).toFixed(1),x=(Math.random()*16-8).toFixed(0),y=(Math.random()*12-6).toFixed(0);
  el.style.cssText=`--r:${r}deg;--x:${x}px;--y:${y}px;--k:${deck.length-k};z-index:${k}`;
  if(d[0]==='c'){el.style.background=d[2];el.innerHTML=`<i style="background-image:url(${d[1]})"></i>`}else el.style.backgroundImage=`url(${d[1]})`;
  stack.appendChild(el);return el});
let done=false;
function finish(){ if(done)return; done=true; count.textContent='100';
  pre.classList.add('leaving');
  setTimeout(()=>{document.body.classList.add('go');pre.setAttribute('aria-hidden','true')},380);
  setTimeout(()=>{pre.remove();document.body.classList.remove('intro')},1700); startCycle(); }
if(reduce){finish()}
else{
  requestAnimationFrame(()=>requestAnimationFrame(()=>pre.classList.add('ready')));
  const t0=performance.now();
  (function tick(t){
    if(done)return;
    const p=Math.min(1,Math.max(0,(t-t0)/D));
    count.textContent=String(Math.floor(p*100)).padStart(3,'0');
    const n=Math.min(cards.length,Math.floor(p*cards.length)+1);
    for(let i=0;i<n;i++)cards[i].classList.add('in');
    if(p<1)requestAnimationFrame(tick);else{count.textContent='100';setTimeout(finish,300)}
  })(t0);
  pre.addEventListener('click',finish);
  setTimeout(finish,D+1800); // safety net if rAF is throttled
}

/* hero slides */
const frame=$('#frame'),slides=$$('.slide'),tabs=$$('#idx button');
const meta=[['01','Drop 001 · SS27','3 targets · hover to lock'],['02','Lookbook · LA','Night shoot · 34.05° N'],['03','Flagship store','Opening worldwide']];
let cur=0,cycle;
function go(i){
  if(i===cur)return;
  slides[cur].classList.remove('on');slides[cur].classList.add('leaving');
  const prev=slides[cur];setTimeout(()=>prev.classList.remove('leaving'),950);
  slides[i].classList.add('on');cur=i;
  frame.className='frame s'+i;
  tabs.forEach((t,k)=>t.setAttribute('aria-current',k===i));
  $('#figN').textContent=meta[i][0];$('#figT').textContent=meta[i][1];$('#lockState').textContent=meta[i][2];
  startCycle();
}
function startCycle(){clearTimeout(cycle);if(!reduce)cycle=setTimeout(()=>go((cur+1)%3),7000)}
tabs.forEach(t=>t.addEventListener('click',()=>go(+t.dataset.i)));
// pause auto-advance while user is aiming at the photo
frame.addEventListener('pointerenter',()=>{clearTimeout(cycle);$('#idx').classList.add('paused')});
frame.addEventListener('pointerleave',()=>{$('#idx').classList.remove('paused');const bar=tabs[cur].querySelector('.bar');startCycle()});

/* hotspots: tap to open on touch */
$$('.hot').forEach(h=>h.addEventListener('click',e=>{if(!fine&&!e.target.closest('.add')){$$('.hot').forEach(o=>o!==h&&o.classList.remove('open'));h.classList.toggle('open')}}));

/* bag + toast + spark */
let bagN=0,toastT;
const toast=$('#toast');
function addToBag(name,x,y){
  bagN++;$('#bagN').textContent=bagN;
  const bag=$('#bag');bag.classList.remove('bump');void bag.offsetWidth;bag.classList.add('bump');
  $('#toastT').textContent=`${name} added`;$('#toastB').textContent=`Bag (${bagN})`;
  toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),2200);
  spark(x,y,14,64);
}
$$('[data-add]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();addToBag(b.dataset.add,e.clientX,e.clientY)}));
$$('.card').forEach(c=>c.addEventListener('click',e=>{e.preventDefault();addToBag(c.querySelector('.roll span').textContent,e.clientX,e.clientY)}));

const sc=$('#spark'),sx=sc.getContext('2d');let sparks=[],sRun=false;
function size(){const d=devicePixelRatio||1;sc.width=innerWidth*d;sc.height=innerHeight*d;sx.setTransform(d,0,0,d,0,0)}size();addEventListener('resize',size);
function spark(x,y,n=8,r=36){if(reduce)return;const col=getComputedStyle(root).getPropertyValue('--accent').trim();const c=getComputedStyle($('.band')).backgroundColor;const t=performance.now();for(let i=0;i<n;i++)sparks.push({x,y,a:i/n*Math.PI*2,t,r,c});if(!sRun){sRun=true;requestAnimationFrame(drawS)}}
function drawS(now){sx.clearRect(0,0,innerWidth,innerHeight);sparks=sparks.filter(s=>now-s.t<420);sparks.forEach(s=>{const p=(now-s.t)/420,e=1-Math.pow(1-p,3),d1=e*s.r,d2=Math.max(0,d1-14*(1-p));sx.strokeStyle=s.c;sx.lineWidth=2.5;sx.beginPath();sx.moveTo(s.x+Math.cos(s.a)*d2,s.y+Math.sin(s.a)*d2);sx.lineTo(s.x+Math.cos(s.a)*d1,s.y+Math.sin(s.a)*d1);sx.stroke()});if(sparks.length)requestAnimationFrame(drawS);else{sRun=false;sx.clearRect(0,0,innerWidth,innerHeight)}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-add],.card'))spark(e.clientX,e.clientY)});

/* target cursor */
if(fine){
  document.body.classList.add('has-cursor');
  const curEl=$('#cur'),rot=$('#rot'),read=$('#read');
  let mx=innerWidth/2,my=innerHeight/2,x=mx,y=my,ang=0,lockEl=null,w=26,h=26,tw=26,th=26;
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;
    const t=e.target.closest('[data-target]');const c=e.target.closest('[data-circle]');
    curEl.classList.toggle('circle',!!c&&!t);
    if(t!==lockEl){lockEl=t;curEl.classList.toggle('lock',!!t);
      if(t&&t.classList.contains('hot')){read.textContent='Locked · '+t.dataset.sku;$('#lockState').textContent='Target: '+t.dataset.name}
      else if(cur===0){$('#lockState').textContent=meta[0][2]}
      read.textContent=t?(t.dataset.sku?'Locked · '+t.dataset.sku:'Locked'):'';}
  });
  document.addEventListener('pointerleave',()=>curEl.style.opacity=0);
  document.addEventListener('pointerenter',()=>curEl.style.opacity=1);
  (function loop(){
    let cx=mx,cy=my;
    if(lockEl&&!(lockEl.classList.contains('hot')&&cur!==0)){const r=lockEl.getBoundingClientRect();
      const box=lockEl.classList.contains('hot')?lockEl:lockEl;
      cx=r.left+r.width/2;cy=r.top+r.height/2;tw=r.width+10;th=r.height+10;
      // let the pointer drag the lock slightly
      cx+=(mx-cx)*.08;cy+=(my-cy)*.08;
      ang+=((Math.round(ang/90)*90)-ang)*.2;
    }else{tw=th=26;if(!reduce)ang=(ang+1.6)%360}
    x+=(cx-x)*.22;y+=(cy-y)*.22;w+=(tw-w)*.2;h+=(th-h)*.2;
    curEl.style.transform=`translate(${x}px,${y}px)`;
    rot.style.transform=`rotate(${ang}deg)`;
    rot.style.setProperty('--cw',w+'px');rot.style.setProperty('--ch',h+'px');
    curEl.querySelector('.dot').style.transform=`translate(${mx-x}px,${my-y}px)`;
    curEl.querySelector('.blob').style.translate=`${mx-x}px ${my-y}px`;
    read.style.translate=`${w/2-14}px ${-h/2-30}px`;
    requestAnimationFrame(loop);
  })();
}

/* menu */
const menu=$('#menu'),mb=$('#menuBtn'),prev=$('#menuPrev');
function setMenu(o){menu.classList.toggle('open',o);menu.setAttribute('aria-hidden',!o);mb.setAttribute('aria-expanded',o);$('#menuLbl').textContent=o?'Close':'Menu';}
mb.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
$$('.menu nav a').forEach((a,i)=>{
  if(i===0)prev.style.backgroundImage=`url(${a.dataset.img})`;
  a.addEventListener('pointerenter',()=>prev.style.backgroundImage=`url(${a.dataset.img})`);
  a.addEventListener('click',()=>{setMenu(false);if(a.dataset.slide)go(+a.dataset.slide)});
});

/* scroll: progress, header, velocity marquees, manifesto */
const tracks=$$('.track').map(el=>({el,x:0,dir:+el.dataset.dir}));
let lastY=scrollY,vel=0;
const words=(()=>{const m=$('#mani');const acc=['bold.','louder','words.'];m.innerHTML=m.textContent.split(' ').map(w=>`<span class="w${acc.includes(w)?' acc':''}">${w}</span>`).join(' ');return $$('#mani .w')})();
(function frameLoop(){
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  $('#progress').style.transform=`scaleX(${max>0?y/max:0})`;
  $('#hdr').classList.toggle('solid',y>40);
  const dy=y-lastY;lastY=y;vel+=(dy-vel)*.1;
  if(!reduce)tracks.forEach(t=>{const w=t.el.firstElementChild.offsetWidth;const sp=(1.1+Math.min(Math.abs(vel)*.6,14))*(vel<0?-1:1)*t.dir;t.x=(t.x+sp)%w;if(t.x>0)t.x-=w;t.el.style.transform=`translateX(${t.x}px)`});
  const r=$('#mani').getBoundingClientRect();const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));
  const lit=Math.round(p*words.length);words.forEach((w,i)=>w.classList.toggle('lit',reduce||i<lit));
  requestAnimationFrame(frameLoop);
})();

/* drop-card veil reveal (only for cards still below the fold) */
if(!reduce&&'IntersectionObserver'in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){setTimeout(()=>e.target.classList.remove('veil'),120);io.unobserve(e.target)}}),{threshold:.2});
  $$('.card').forEach(c=>{if(c.getBoundingClientRect().top>innerHeight){c.classList.add('veil');io.observe(c)}});
}

/* footer easter egg */
let egg=0;$('#egg').addEventListener('click',e=>{egg++;spark(e.clientX,e.clientY,10+egg*3,40+egg*12);if(egg===5){$('#toastT').textContent='Code unlocked: CARTEL10';$('#toastB').textContent='10% off Drop 001';toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),3200);egg=0}});
})();
