/* HypeCartel theme: shared behaviour for every page except home (home runs hc-home.js).
   Smooth scroll, grain, target cursor, magnetic buttons, menu, progress bar, marquees, toast + spark. */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

/* smooth scroll (desktop) */
window.HCL=null;
if(fine&&!reduce){const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js';sc.onload=()=>{try{window.HCL=new Lenis({lerp:.11,smoothWheel:true});const raf=t=>{HCL.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}catch(e){window.HCL=null}};document.head.appendChild(sc)}

/* grain */
try{const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');const d=x.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${c.toDataURL()})`}catch(e){}

/* toast + spark (shared with hc-cart.js and page scripts through window.HC) */
const toast=$('#toast');let toastT;
function showToast(t,b){if(!toast)return;$('#toastT').textContent=t;$('#toastB').textContent=b||'';toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),2600)}
const sc=$('#spark'),sx=sc&&sc.getContext('2d');let sparks=[],sRun=false;
function size(){if(!sc)return;const d=devicePixelRatio||1;sc.width=innerWidth*d;sc.height=innerHeight*d;sx.setTransform(d,0,0,d,0,0)}size();addEventListener('resize',size);
function spark(x,y,n=8,r=36){if(reduce||!sx)return;const c=getComputedStyle(document.documentElement).getPropertyValue('--fg').trim()||'#E9E5DD';const t=performance.now();for(let i=0;i<n;i++)sparks.push({x,y,a:i/n*Math.PI*2,t,r,c});if(!sRun){sRun=true;requestAnimationFrame(drawS)}}
function drawS(now){sx.clearRect(0,0,innerWidth,innerHeight);sparks=sparks.filter(s=>now-s.t<420);sparks.forEach(s=>{const p=(now-s.t)/420,e=1-Math.pow(1-p,3),d1=e*s.r,d2=Math.max(0,d1-14*(1-p));sx.strokeStyle=s.c;sx.lineWidth=2.5;sx.beginPath();sx.moveTo(s.x+Math.cos(s.a)*d2,s.y+Math.sin(s.a)*d2);sx.lineTo(s.x+Math.cos(s.a)*d1,s.y+Math.sin(s.a)*d1);sx.stroke()});if(sparks.length)requestAnimationFrame(drawS);else{sRun=false;sx.clearRect(0,0,innerWidth,innerHeight)}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input,select,label'))spark(e.clientX,e.clientY)});
function hcScrollTo(el,instant,off=-70){if(!el)return;if(window.HCL)HCL.scrollTo(el,{offset:off,immediate:!!instant,duration:1.2});else{const y=el.getBoundingClientRect().top+scrollY+off;scrollTo({top:y,behavior:instant||reduce?'auto':'smooth'})}}
window.HC=Object.assign(window.HC||{},{showToast,spark,hcScrollTo,reduce,fine});

/* magnetic buttons */
if(fine&&!reduce){const MAG='.cta,.add,#menuBtn,.qadd,.try';let cur=null;
 const reset=el=>{el.classList.remove('magon');el.style.transform='';const sp=el.querySelector(':scope>span');if(sp)sp.style.transform=''};
 document.addEventListener('pointermove',e=>{const m=e.target.closest(MAG);if(cur&&cur!==m){reset(cur);cur=null}if(!m||m.disabled)return;cur=m;m.classList.add('mag','magon');
  const r=m.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/r.width,dy=(e.clientY-(r.top+r.height/2))/r.height;
  m.style.transform=`translate(${dx*Math.min(14,r.width*.12)}px,${dy*10}px)`;const sp=m.querySelector(':scope>span');if(sp){sp.classList.add('mag');sp.style.transform=`translate(${dx*8}px,${dy*5}px)`}},{passive:true});}

/* target cursor */
/* custom cursor: off inside the Shopify theme editor; the native cursor is hidden only once ours is drawing */
if(fine&&$('#cur')&&!(window.Shopify&&Shopify.designMode)){
 let curOn=false;const curShow=()=>{if(!curOn){curOn=true;document.body.classList.add('has-cursor')}};const curFail=()=>{curOn=true;document.body.classList.remove('has-cursor')};
 const curEl=$('#cur'),rot=$('#rot'),read=$('#read');
 let mx=innerWidth/2,my=innerHeight/2,x=mx,y=my,ang=0,lockEl=null,w=26,h=26,tw=26,th=26;
 addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;curShow();const t=e.target.closest('[data-target]');const c=e.target.closest('[data-circle]');curEl.classList.toggle('circle',!!c&&!t);if(t!==lockEl){lockEl=t;curEl.classList.toggle('lock',!!t);read.textContent=t?'Locked':''}});
 document.addEventListener('pointerleave',()=>curEl.style.opacity=0);document.addEventListener('pointerenter',()=>curEl.style.opacity=1);
 (function loop(){try{let cx=mx,cy=my;
  if(lockEl){const r=lockEl.getBoundingClientRect();cx=r.left+r.width/2+(mx-r.left-r.width/2)*.08;cy=r.top+r.height/2+(my-r.top-r.height/2)*.08;tw=r.width+10;th=r.height+10;ang+=((Math.round(ang/90)*90)-ang)*.2}
  else{tw=th=26;if(!reduce)ang=(ang+1.6)%360}
  x+=(cx-x)*.22;y+=(cy-y)*.22;w+=(tw-w)*.2;h+=(th-h)*.2;
  curEl.style.transform=`translate(${x}px,${y}px)`;rot.style.transform=`rotate(${ang}deg)`;rot.style.setProperty('--cw',w+'px');rot.style.setProperty('--ch',h+'px');
  curEl.querySelector('.dot').style.transform=`translate(${mx-x}px,${my-y}px)`;curEl.querySelector('.blob').style.translate=`${mx-x}px ${my-y}px`;read.style.translate=`${w/2-14}px ${-h/2-30}px`;
  requestAnimationFrame(loop)}catch(err){curFail();console.warn('HC cursor off:',err)}})()}

/* menu */
const menu=$('#menu'),mb=$('#menuBtn'),prev=$('#menuPrev');
if(menu&&mb){
 const setMenu=o=>{menu.classList.toggle('open',o);if(window.HCL){o?HCL.stop():HCL.start()}menu.setAttribute('aria-hidden',!o);mb.setAttribute('aria-expanded',o);$('#menuLbl').textContent=o?'Close':'Menu'};
 mb.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
 $$('.menu nav a').forEach((a,i)=>{if(i===0&&prev)prev.style.backgroundImage=`url(${a.dataset.img})`;a.addEventListener('pointerenter',()=>{if(prev)prev.style.backgroundImage=`url(${a.dataset.img})`})});
}

/* progress bar, solid header, marquees */
const tracks=$$('.track').map(el=>({el,x:0,dir:+el.dataset.dir}));let lastY=scrollY,vel=0;
(function frameLoop(){const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;const pr=$('#progress');if(pr)pr.style.transform=`scaleX(${max>0?y/max:0})`;const hd=$('#hdr');if(hd)hd.classList.toggle('solid',y>40);
 const dy=y-lastY;lastY=y;vel+=(dy-vel)*.1;if(!reduce)tracks.forEach(t=>{const w=t.el.firstElementChild.offsetWidth;const sp=(1.1+Math.min(Math.abs(vel)*.6,14))*(vel<0?-1:1)*t.dir;t.x=(t.x+sp)%w;if(t.x>0)t.x-=w;t.el.style.transform=`translateX(${t.x}px)`});
 requestAnimationFrame(frameLoop)})();
})();
