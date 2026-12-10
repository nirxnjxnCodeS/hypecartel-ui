/* HypeCartel storefront: intro, hero, wall builder, 3D room, shop, product pages, bag */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const INR=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const root=document.documentElement;


/* scroll helpers + smooth scroll (desktop, motion allowed) */
window.HCL=null;
function hcTop(){if(window.HCL)HCL.scrollTo(0,{immediate:true});else scrollTo(0,0)}
function hcScrollTo(el,instant,off=-70){if(!el)return;if(window.HCL)HCL.scrollTo(el,{offset:off,immediate:!!instant,duration:1.2});else{const y=el.getBoundingClientRect().top+scrollY+off;scrollTo({top:y,behavior:instant||reduce?'auto':'smooth'})}}
if(fine&&!reduce){const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js';sc.onload=()=>{try{window.HCL=new Lenis({lerp:.11,smoothWheel:true,wheelMultiplier:1});if(document.body.classList.contains('intro'))HCL.stop();const raf=t=>{HCL.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}catch(e){window.HCL=null}};document.head.appendChild(sc)}

/* grain */
try{const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');const d=x.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${c.toDataURL()})`}catch(e){}

/* intro */
document.body.classList.add('intro');
const pre=$('#pre'),stack=$('#stack'),mini=$('#mini');
const D=store.get('hc-seen')?900:2000; // shorter intro for returning visitors
mini.innerHTML='<span class="mw">'+[...'HYPECARTEL'].map((c,i)=>`<span class="m"><span style="--i:${i}">${c}</span></span>`).join('')+'</span><i class="reg">✦</i><span class="pre-count" id="count">000</span>';
const count=$('#count');
const deck=[['p','assets/img/hoodie.jpg'],['c','assets/img/tee.jpg','var(--ash)'],['p','assets/img/lookbook-hero.jpg'],['p','assets/img/cap.jpg'],['c','assets/img/cargo-pant.jpg','var(--ink)'],['p','assets/img/lookbook-interior.jpg'],['p','assets/img/packaging.jpg'],['c','assets/img/hoodie.jpg','var(--ink)'],['p','assets/img/lookbook-store.jpg'],['p','assets/img/tee.jpg']];
const cards=deck.map((d,k)=>{const el=document.createElement('div');el.className='sc'+(d[0]==='c'?' c':'');
  const r=(k===deck.length-1?-1.5:(Math.random()*16-8)).toFixed(1),x=(Math.random()*16-8).toFixed(0),y=(Math.random()*12-6).toFixed(0);
  el.style.cssText=`--r:${r}deg;--x:${x}px;--y:${y}px;--k:${deck.length-k};z-index:${k}`;
  if(d[0]==='c'){el.style.background=d[2];el.innerHTML=`<i style="background-image:url(${d[1]})"></i>`}else el.style.backgroundImage=`url(${d[1]})`;
  stack.appendChild(el);return el});
let done=false;
function finish(){ if(done)return; done=true; count.textContent='100';
  pre.classList.add('leaving');
  setTimeout(()=>{document.body.classList.add('go');pre.setAttribute('aria-hidden','true')},380);
  setTimeout(()=>{pre.remove();document.body.classList.remove('intro');if(window.HCL)HCL.start()},1700); startCycle(); store.set('hc-seen','1'); }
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
const BAG=[];
function bagPush(it){const k=it.name+'|'+(it.variant||'')+(it.pieces?'|'+it.pieces.map(p=>p.d+p.f).join(','):'');const ex=BAG.find(b=>b.k===k);if(ex)ex.qty+=it.qty||1;else BAG.push(Object.assign({},it,{k,qty:it.qty||1}));bagN=BAG.reduce((a,b)=>a+b.qty,0);$('#bagN').textContent=bagN;if(window.renderBag)window.renderBag()}

/* magnetic buttons */
if(fine&&!reduce){const MAG='.cta,.add,#menuBtn,.btn-3d,.qadd,.try,#shareBtn';let cur=null;
 const reset=el=>{el.classList.remove('magon');el.style.transform='';const sp=el.querySelector(':scope>span');if(sp)sp.style.transform=''};
 document.addEventListener('pointermove',e=>{const m=e.target.closest(MAG);if(cur&&cur!==m){reset(cur);cur=null}if(!m||m.disabled)return;cur=m;m.classList.add('mag','magon');
  const r=m.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/r.width,dy=(e.clientY-(r.top+r.height/2))/r.height;
  m.style.transform=`translate(${dx*Math.min(14,r.width*.12)}px,${dy*10}px)`;const sp=m.querySelector(':scope>span');if(sp){sp.classList.add('mag');sp.style.transform=`translate(${dx*8}px,${dy*5}px)`}},{passive:true});
 document.addEventListener('pointerleave',()=>{if(cur){reset(cur);cur=null}})}

function addToBag(name,x,y,item){
  bagPush(item||{name,price:0});
  const bag=$('#bag');bag.classList.remove('bump');void bag.offsetWidth;bag.classList.add('bump');
  $('#toastT').textContent=`${name} added`;$('#toastB').textContent=`Bag (${bagN})`;
  toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),2200);
  spark(x,y,14,64);
}
$$('[data-add]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const pr=+(((b.closest('.tag')||b).querySelector('.p')||{}).textContent||'0').replace(/[^0-9.]/g,'');addToBag(b.dataset.add,e.clientX,e.clientY,{name:b.dataset.add,variant:'M',price:pr,id:{'Cartel Core Hoodie':'hoodie','Shadow Hoodie':'hoodie','Static Graphic Tee':'tee'}[b.dataset.add]})}));
{const DM={c1:'hoodie',c2:'tee',c3:'pants',c4:'cap'};$$('.card').forEach(c=>{const k=[...c.classList].find(x=>DM[x]);if(k)c.setAttribute('href','#p-'+DM[k])})}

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
function setMenu(o){menu.classList.toggle('open',o);if(window.HCL){o?HCL.stop():HCL.start()}menu.setAttribute('aria-hidden',!o);mb.setAttribute('aria-expanded',o);$('#menuLbl').textContent=o?'Close':'Menu';}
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


/* ===== build your wall ===== */
(()=>{
const wall=$('#wallCanvas'); if(!wall)return;
const WW=400, FLOOR=244, CEIL_GAP=8, GAP=6;            // wall is 4.0 × 2.5 m, units are cm
const INK='#0E0E0D',BONE='#E9E5DD',Y='#FFD100',MUT='#8A867E',ASH='#2A2926';
const D='font-family:Archivo,Arial Black,sans-serif;', M='font-family:JetBrains Mono,ui-monospace,monospace;';

/* photo sources -> blob URLs so repeated pieces stay light */
const RAW={};
function blobURL(u){try{if(!u||!u.startsWith('data:'))return u;const [h,b]=u.split(',');const bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);const url=URL.createObjectURL(new Blob([a],{type:(h.match(/data:(.*?);/)||[])[1]||'image/jpeg'}));RAW[url]=u;return url}catch(e){return u}}
const bg=el=>{const m=((el&&el.style.backgroundImage)||'').match(/url\("?(.*?)"?\)$/);return m?m[1]:''};
const IMG={hero:blobURL(bg(slides[0])),interior:blobURL(bg(slides[1])),store:blobURL(bg(slides[2])),hoodie:blobURL(($('.c1 .b')||{}).src),tee:blobURL(($('.c2 .b')||{}).src),cap:blobURL(($('.c4 .b')||{}).src)};

/* svg helpers */
const bars=(x,y,h,c,k=1)=>{let s='',xx=x;[2,1,3,1,1,2,1,3,2,1,1,2,3,1,2,1,2].forEach((w,i)=>{if(i%2===0)s+=`<rect x="${xx}" y="${y}" width="${w*k}" height="${h}" fill="${c}"/>`;xx+=(w+1)*k});return s};
const star=(x,y,r,c)=>{const q=r*.18;return `<path d="M${x} ${y-r}C${x+q} ${y-q} ${x+q} ${y-q} ${x+r} ${y}C${x+q} ${y+q} ${x+q} ${y+q} ${x} ${y+r}C${x-q} ${y+q} ${x-q} ${y+q} ${x-r} ${y}C${x-q} ${y-q} ${x-q} ${y-q} ${x} ${y-r}Z" fill="${c}"/>`};
const T=(x,y,s,len,t,f,x2='')=>`<text x="${x}" y="${y}" textLength="${len}" lengthAdjust="spacingAndGlyphs" style="${D}font-size:${s}px;font-weight:900;font-style:italic;${x2}" fill="${f}">${t}</text>`;
const Tm=(x,y,s,t,f,a='start')=>`<text x="${x}" y="${y}" text-anchor="${a}" style="${M}font-size:${s}px;letter-spacing:1px" fill="${f}">${t}</text>`;
const svg=(w,h,inner)=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
const P=i=>svg(300,420,i), Q=i=>svg(300,300,i), FL=i=>svg(420,252,i);
const photo=(u,w,h)=>u?`<image href="${u}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`:'';
const grid=(w,h,c,o)=>{let g='';for(let i=30;i<w;i+=30)g+=`<path d="M${i} 0v${h}" stroke="${c}" stroke-opacity="${o}"/>`;for(let i=30;i<h;i+=30)g+=`<path d="M0 ${i}h${w}" stroke="${c}" stroke-opacity="${o}"/>`;return g};
function vinyl(lab,ink,a,b){let g='';for(let r=62;r<=140;r+=6)g+=`<circle cx="150" cy="150" r="${r}" fill="none" stroke="#fff" stroke-opacity="${r%12?0.05:0.1}"/>`;
 return Q(`<circle cx="150" cy="150" r="148" fill="#090909"/>${g}<path d="M60 60A128 128 0 0 1 150 22" stroke="#fff" stroke-opacity=".18" stroke-width="10" fill="none"/><circle cx="150" cy="150" r="54" fill="${lab}"/><text x="150" y="142" text-anchor="middle" style="${D}font-size:15px;font-weight:900;font-style:italic" fill="${ink}">${a}</text><text x="150" y="174" text-anchor="middle" style="${M}font-size:8px;letter-spacing:1px" fill="${ink}">${b}</text><circle cx="150" cy="150" r="5" fill="#1b1a18"/>`)}
function checker(w,h,n,m,x0=0){let c='';const cw=(w-x0)/n,ch=h/m;for(let r=0;r<m;r++)for(let k=0;k<n;k++)if((r+k)%2===0)c+=`<rect x="${x0+k*cw}" y="${r*ch}" width="${cw}" height="${ch}" fill="${INK}"/>`;return c}

/* designs (placeholders in the house style) */
const DES=[
 {id:'p1',cat:'poster',n:'Own The Culture',a:()=>P(`<rect width="300" height="420" fill="${INK}"/>${Tm(20,34,9,'TX-001 / POSTER 01',MUT)}${star(262,52,16,Y)}${T(18,170,96,190,'OWN',BONE)}${T(18,252,96,140,'THE',BONE)}${T(18,330,80,264,'CULTURE.',BONE)}${bars(206,374,22,MUT)}${Tm(20,392,9,'HYPECARTEL.COM',MUT)}`)},
 {id:'p2',cat:'poster',n:'All Eyes',a:()=>P(`<rect width="300" height="420" fill="${BONE}"/>${Tm(20,34,9,'34.0522° N · 118.2437° W',INK)}<g stroke="${INK}" fill="none"><circle cx="150" cy="182" r="88" stroke-width="7"/><circle cx="150" cy="182" r="46" stroke-width="2"/><path d="M150 76v52M150 236v52M44 182h52M204 182h52" stroke-width="7"/></g><circle cx="150" cy="182" r="7" fill="${Y}" stroke="${INK}" stroke-width="2"/>${T(20,340,52,262,'ALL EYES',INK)}${T(20,392,52,190,'ON US.',INK)}`)},
 {id:'p3',cat:'poster',n:'Signal Origin',a:()=>P(`<rect width="300" height="420" fill="${Y}"/>${grid(300,420,INK,.12)}${Tm(20,34,9,'SIGNAL ORIGIN',INK)}${T(16,210,120,268,'34.05',INK)}${T(18,268,56,120,'°N',INK)}${T(18,372,56,262,'118.24°W',INK)}${Tm(20,400,9,'HC / LA / EST. 2024',INK)}`)},
 {id:'p4',cat:'poster',n:'Lookbook 01',a:()=>P(`<rect width="300" height="420" fill="${INK}"/>${photo(IMG.hero,300,420)}<rect y="262" width="300" height="158" fill="${INK}" opacity=".6"/>${Tm(20,34,9,'TX-001 · LOOKBOOK',BONE)}${T(18,350,84,264,'SIGNAL',BONE)}${Tm(20,392,9,'ALL EYES ON US.',BONE)}`)},
 {id:'p5',cat:'poster',n:'Monogram',a:()=>P(`<rect width="300" height="420" fill="${ASH}"/>${Tm(20,34,9,'MONOGRAM / 05',MUT)}${T(26,270,230,248,'HC',BONE)}${star(250,300,12,Y)}${Tm(20,392,9,'HYPECARTEL',MUT)}`)},
 {id:'p6',cat:'poster',n:'Flagship',a:()=>P(`<rect width="300" height="420" fill="${INK}"/>${photo(IMG.interior,300,420)}<rect y="300" width="300" height="120" fill="${INK}"/>${T(18,366,68,264,'FLAGSHIP',BONE)}${Tm(20,396,9,'HC STORE · OPEN LATE',MUT)}`)},
 {id:'p7',cat:'poster',n:'Back Print',a:()=>P(`<rect width="300" height="420" fill="${INK}"/>${photo(IMG.hoodie,300,420)}<rect x="16" y="16" width="112" height="22" fill="${INK}"/>${Tm(24,31,9,'TX-001 / BACK',BONE)}${star(272,392,12,Y)}`)},
 {id:'p8',cat:'poster',n:'Scan The Culture',a:()=>P(`<rect width="300" height="420" fill="${BONE}"/>${Tm(20,34,9,'HC-001 / BARCODE',INK)}${bars(26,90,190,INK,4.6)}${T(20,348,70,260,'HC-001',INK)}${Tm(20,392,9,'SCAN THE CULTURE',INK)}`)},
 {id:'p9',cat:'poster',n:'Worldwide',a:()=>P(`<rect width="300" height="420" fill="${INK}"/>${Tm(20,34,9,'GLOBAL SIGNAL',MUT)}<g fill="none" stroke="${Y}" stroke-width="2.5"><circle cx="150" cy="180" r="102"/><ellipse cx="150" cy="180" rx="52" ry="102"/><ellipse cx="150" cy="180" rx="86" ry="102"/><path d="M48 180h204M62 128h176M62 232h176"/></g>${T(20,350,58,262,'WORLDWIDE',BONE)}${Tm(20,392,9,'EST. 2024 · ALL TIME ZONES',MUT)}`)},
 {id:'p10',cat:'poster',n:'Static',a:()=>P(`<rect width="300" height="420" fill="${INK}"/>${photo(IMG.cap,300,420)}${T(18,396,92,264,'STATIC',BONE)}${Tm(20,34,9,'TX-001 · FIELD NOTES',BONE)}`)},
 {id:'p11',cat:'poster',n:'Est. 24',a:()=>P(`<rect width="300" height="420" fill="${Y}"/>${T(22,90,44,100,'EST.',INK)}${T(14,330,280,272,'24',INK)}${Tm(20,392,9,'HYPECARTEL · SINCE 2024',INK)}`)},
 {id:'p12',cat:'poster',n:'Open Late',a:()=>P(`<rect width="300" height="420" fill="${INK}"/>${photo(IMG.store,300,420)}<rect y="0" width="300" height="96" fill="${INK}" opacity=".7"/>${T(18,72,62,264,'OPEN LATE',BONE)}${Tm(20,404,9,'HC FLAGSHIP · 34.05° N',BONE)}`)},
 {id:'l1',cat:'sleeve',n:'TX-001 Sleeve',a:()=>Q(`<rect width="300" height="300" fill="${Y}"/>${T(16,170,170,180,'TX',INK)}${T(18,268,96,264,'001',INK)}${Tm(20,30,9,'SIDE A · 33 RPM',INK)}`)},
 {id:'l2',cat:'sleeve',n:'Crosshair Sleeve',a:()=>Q(`<rect width="300" height="300" fill="${BONE}"/><g stroke="${INK}" fill="none" stroke-width="6"><circle cx="150" cy="150" r="86"/><path d="M150 40v60M150 200v60M40 150h60M200 150h60"/></g><circle cx="150" cy="150" r="8" fill="${Y}" stroke="${INK}" stroke-width="2"/>${Tm(20,284,9,'ALL EYES ON US',INK)}`)},
 {id:'l3',cat:'sleeve',n:'Star Sleeve',a:()=>Q(`<rect width="300" height="300" fill="${INK}"/>${star(150,140,92,Y)}${T(20,282,40,70,'HC',BONE)}${Tm(280,30,9,'003',MUT,'end')}`)},
 {id:'l4',cat:'sleeve',n:'Side B Sleeve',a:()=>Q(`<rect width="300" height="300" fill="${INK}"/>${photo(IMG.tee,300,300)}<rect y="262" width="300" height="38" fill="${INK}"/>${Tm(16,286,10,'SIDE B · STATIC TEE',BONE)}`)},
 {id:'l5',cat:'sleeve',n:'Monogram Sleeve',a:()=>Q(`<rect width="300" height="300" fill="${ASH}"/>${T(30,210,170,240,'HC',BONE)}${star(256,60,12,Y)}`)},
 {id:'l6',cat:'sleeve',n:'Checker Sleeve',a:()=>Q(`<rect width="300" height="300" fill="${BONE}"/>${checker(300,300,6,6)}<rect x="90" y="110" width="120" height="80" fill="${INK}" stroke="${BONE}" stroke-width="4"/>${T(108,172,58,84,'HC',BONE)}`)},
 {id:'l7',cat:'sleeve',n:'Lookbook Sleeve',a:()=>Q(`<rect width="300" height="300" fill="${INK}"/>${photo(IMG.hero,300,300)}${T(16,280,44,268,'ALL EYES',BONE)}`)},
 {id:'l8',cat:'sleeve',n:'Culture Sleeve',a:()=>Q(`<rect width="300" height="300" fill="${INK}"/>${T(16,100,84,140,'OWN',BONE)}${T(16,186,84,120,'THE',BONE)}${T(16,272,84,268,'CULTURE',Y)}`)},
 {id:'v1',cat:'record',n:'TX-001 Side A',a:()=>vinyl(Y,INK,'HYPE CARTEL','TX-001 · SIDE A')},
 {id:'v2',cat:'record',n:'All Eyes Side B',a:()=>vinyl(BONE,INK,'ALL EYES','ON US · SIDE B')},
 {id:'v3',cat:'record',n:'Night Signal',a:()=>vinyl(ASH,Y,'NIGHT SIGNAL','FM 103.4 · HC')},
 {id:'f1',cat:'flag',n:'Wordmark Flag',a:()=>FL(`<rect width="420" height="252" fill="${INK}"/><rect width="14" height="252" fill="#1d1c1a"/><circle cx="7" cy="18" r="4" fill="${MUT}"/><circle cx="7" cy="234" r="4" fill="${MUT}"/>${T(44,124,98,300,'HYPE',BONE)}${T(44,212,98,330,'CARTEL',BONE)}${star(372,56,18,Y)}${Tm(44,238,9,'FLAG 01 · 90 × 150 CM',MUT)}`)},
 {id:'f2',cat:'flag',n:'Checker Flag',a:()=>FL(`<rect width="420" height="252" fill="${BONE}"/>${checker(420,252,10,6,14)}<rect width="14" height="252" fill="#cfcac0"/><circle cx="7" cy="18" r="4" fill="${MUT}"/><circle cx="7" cy="234" r="4" fill="${MUT}"/><circle cx="217" cy="126" r="72" fill="${INK}" stroke="${BONE}" stroke-width="5"/>${T(162,158,86,114,'HC',BONE)}${star(262,88,10,Y)}`)},
 {id:'f3',cat:'flag',n:'All Eyes Flag',a:()=>FL(`<rect width="420" height="252" fill="${BONE}"/><rect width="14" height="252" fill="#cfcac0"/><circle cx="7" cy="18" r="4" fill="${MUT}"/><circle cx="7" cy="234" r="4" fill="${MUT}"/><g stroke="${INK}" fill="none" stroke-width="7"><circle cx="110" cy="126" r="70"/><path d="M110 40v44M110 168v44M24 126h44M152 126h44"/></g><circle cx="110" cy="126" r="7" fill="${Y}"/>${T(216,118,64,180,'ALL EYES',INK)}${T(216,190,64,130,'ON US.',INK)}`)},
 {id:'s1',cat:'sign',n:'On Air Sign',a:()=>Q(`<polygon points="88,6 212,6 294,88 294,212 212,294 88,294 6,212 6,88" fill="${INK}"/><polygon points="94,20 206,20 280,94 280,206 206,280 94,280 20,206 20,94" fill="none" stroke="${BONE}" stroke-width="6"/>${T(50,140,74,200,'ON',BONE,'font-style:normal')}${T(50,218,74,200,'AIR',BONE,'font-style:normal')}<circle cx="236" cy="98" r="9" fill="${Y}"/>${Tm(150,256,10,'HC SIGN 01',MUT,'middle')}`)},
 {id:'s2',cat:'sign',n:'Eyes Up Sign',a:()=>Q(`<circle cx="150" cy="150" r="146" fill="${Y}"/><circle cx="150" cy="150" r="128" fill="none" stroke="${INK}" stroke-width="6"/>${T(58,140,62,184,'EYES',INK,'font-style:normal')}${T(70,212,62,160,'UP',INK,'font-style:normal')}${Tm(150,250,10,'HC SIGN 02',INK,'middle')}`)}
];
const DI=Object.fromEntries(DES.map(d=>[d.id,d]));
const F={A4:{w:21,h:29.7,p:299,l:'A4',cat:'poster'},A3:{w:29.7,h:42,p:449,l:'A3',cat:'poster'},A2:{w:42,h:59.4,p:649,l:'A2',cat:'poster'},A1:{w:59.4,h:84.1,p:899,l:'A1',cat:'poster'},
 LP:{w:31.4,h:31.4,p:349,l:'12" sleeve',cat:'sleeve'},REC:{w:30,h:30,p:699,l:'12" record',cat:'record'},FLAG:{w:150,h:90,p:999,l:'Flag',cat:'flag'},SIGN:{w:30,h:30,p:1199,l:'Sign',cat:'sign'}};
const DEF={poster:'A3',sleeve:'LP',record:'REC',flag:'FLAG',sign:'SIGN'};
const PSIZES=['A4','A3','A2','A1'];

/* layouts: slots in cm around the group centre */
const s=(f,x,y,r=0,tape=false)=>({f,x,y,r,tape});
const row=(f,n,g=GAP,y=0)=>{const w=F[f].w,t=n*w+(n-1)*g;return Array.from({length:n},(_,i)=>s(f,-t/2+w/2+i*(w+g),y))};
const gridL=(f,c,r,g=GAP,jit=0,tape=false)=>{const {w,h}=F[f],tw=c*w+(c-1)*g,th=r*h+(r-1)*g,o=[];for(let j=0;j<r;j++)for(let i=0;i<c;i++)o.push(s(f,-tw/2+w/2+i*(w+g)+(jit?(Math.random()-.5)*jit:0),-th/2+h/2+j*(h+g)+(jit?(Math.random()-.5)*jit:0),jit?+((Math.random()-.5)*7).toFixed(1):0,tape));return o};
function ledge(list,g=5){const t=list.reduce((a,f)=>a+F[f].w,0)+(list.length-1)*g;let x=-t/2;return list.map(f=>{const o=s(f,x+F[f].w/2,-F[f].h/2);x+=F[f].w+g;return o})}
const LAYOUTS=[
 {id:'duo',n:'Duo',st:'sym',sl:()=>row('A2',2)},
 {id:'tri',n:'Triptych',st:'sym',sl:()=>row('A2',3)},
 {id:'g4',n:'Grid 2×2',st:'sym',sl:()=>gridL('A3',2,2)},
 {id:'g6',n:'Grid 3×2',st:'sym',sl:()=>gridL('A3',3,2)},
 {id:'flank',n:'Flag flanked',st:'sym',sl:()=>[s('FLAG',0,0),s('A3',-95.85,-24),s('A3',-95.85,24),s('A3',95.85,-24),s('A3',95.85,24)]},
 {id:'stack7',n:'Centre stage',st:'sym',sl:()=>[s('A1',0,0),...[-35.7,0,35.7].flatMap(y=>[s('A4',-46.2,y),s('A4',46.2,y)])]},
 {id:'lprow',n:'Sleeve row',st:'sym',sl:()=>row('LP',5,5)},
 {id:'lp9',n:'Sleeves 3×3',st:'sym',sl:()=>gridL('LP',3,3,4)},
 {id:'lp16',n:'Sleeves 4×4',st:'sym',sl:()=>gridL('LP',4,4,3)},
 {id:'spin',n:'Spin row',st:'sym',sl:()=>row('REC',5,8)},
 {id:'anchor',n:'Anchor',st:'asym',sl:()=>[s('A1',-25,0),s('A3',10.55,-21.05),s('LP',11.4,21.7),s('A4',41.9,-27.2)]},
 {id:'stairs',n:'Staircase',st:'asym',sl:()=>[0,1,2,3].map(i=>s('A3',i*35.7,-i*16))},
 {id:'ledge',n:'Ledge line',st:'asym',ledge:true,sl:()=>ledge(['A2','A3','LP','A4','A3','REC'])},
 {id:'salon7',n:'Salon 7',st:'asym',sl:()=>[s('A1',0,0),s('A3',-56,-22),s('A4',-52,26),s('A3',56,-24),s('LP',52,22),s('A4',-95,0),s('LP',95,-5)]},
 {id:'salon11',n:'Salon 11',st:'asym',sl:()=>[s('A1',0,0),s('A2',-62,-10),s('A4',-62,42),s('A3',58,-24),s('LP',54,22),s('REC',100,-30),s('A4',98,18),s('A4',0,-64),s('A4',-108,-30),s('LP',-108,22),s('A4',28,62)]},
 {id:'offspin',n:'Offset spin',st:'asym',sl:()=>[s('REC',-36,-18),s('REC',0,-18),s('REC',36,-18),s('REC',-18,18),s('REC',18,18),s('REC',54,18)]},
 {id:'tape12',n:'Tape wall',st:'col',sl:()=>gridL('A3',4,3,-3,5,true)},
 {id:'col20',n:'Full collage',st:'col',sl:()=>gridL('A4',5,4,0,1.5,true)},
 {id:'chaos',n:'Flag + chaos',st:'col',sl:()=>[s('FLAG',0,0,-2),s('A4',-95,-30,-6,true),s('LP',-100,28,4),s('A4',95,-35,5,true),s('SIGN',100,20,8),s('A4',62,40,6,true),s('LP',-60,-48,-5),s('A4',-30,55,3,true)]}
];
LAYOUTS.forEach(L=>{L.count=L.sl().length});
function normalize(slots){const xs=slots.flatMap(q=>[q.x-F[q.f].w/2,q.x+F[q.f].w/2]),ys=slots.flatMap(q=>[q.y-F[q.f].h/2,q.y+F[q.f].h/2]);
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;slots.forEach(q=>{q.x-=cx;q.y-=cy});return {w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}}

/* furniture */
const FURN={
 none:{top:0,svg:''},
 bed:{top:100,svg:`<rect x="110" y="144" width="180" height="100" rx="3" fill="var(--furn2)"/><rect x="104" y="189" width="192" height="55" rx="4" fill="var(--furn)"/><rect x="124" y="176" width="66" height="18" rx="7" fill="var(--furn2)" opacity=".9"/><rect x="210" y="176" width="66" height="18" rx="7" fill="var(--furn2)" opacity=".9"/><rect x="306" y="196" width="40" height="48" fill="var(--furn)"/><path d="M326 196v-26" stroke="var(--furn2)" stroke-width="2"/><path d="M314 170h24l-5-14h-14z" fill="var(--furn2)"/>`},
 desk:{top:115,svg:`<rect x="128" y="167" width="144" height="5" fill="var(--furn2)"/><rect x="134" y="172" width="4" height="72" fill="var(--furn)"/><rect x="262" y="172" width="4" height="72" fill="var(--furn)"/><rect x="168" y="129" width="64" height="36" rx="2" fill="var(--furn)"/><rect x="196" y="161" width="8" height="6" fill="var(--furn)"/><path d="M252 167v-30l10-10" stroke="var(--furn)" stroke-width="2.5" fill="none"/><path d="M256 122l14 6-6 6z" fill="var(--furn)"/><rect x="178" y="178" width="44" height="40" rx="6" fill="var(--furn2)"/><rect x="196" y="218" width="8" height="20" fill="var(--furn2)"/><rect x="182" y="238" width="36" height="5" rx="2" fill="var(--furn2)"/>`},
 couch:{top:85,svg:`<rect x="96" y="159" width="208" height="50" rx="10" fill="var(--furn2)"/><rect x="92" y="196" width="216" height="40" rx="8" fill="var(--furn)"/><rect x="86" y="182" width="22" height="54" rx="8" fill="var(--furn2)"/><rect x="292" y="182" width="22" height="54" rx="8" fill="var(--furn2)"/><rect x="104" y="236" width="6" height="8" fill="var(--furn)"/><rect x="290" y="236" width="6" height="8" fill="var(--furn)"/>`},
 console:{top:68,svg:`<rect x="136" y="184" width="128" height="56" fill="var(--furn)"/><rect x="140" y="240" width="5" height="4" fill="var(--furn)"/><rect x="255" y="240" width="5" height="4" fill="var(--furn)"/><rect x="150" y="176" width="58" height="8" rx="1" fill="var(--furn2)"/><ellipse cx="172" cy="176" rx="18" ry="2.5" fill="#000" opacity=".6"/><path d="M200 177l-10-4" stroke="var(--furn)" stroke-width="1.5"/><rect x="104" y="168" width="26" height="76" fill="var(--furn2)"/><circle cx="117" cy="190" r="7" fill="var(--furn)"/><circle cx="117" cy="220" r="10" fill="var(--furn)"/><rect x="270" y="168" width="26" height="76" fill="var(--furn2)"/><circle cx="283" cy="190" r="7" fill="var(--furn)"/><circle cx="283" cy="220" r="10" fill="var(--furn)"/><g fill="var(--furn2)"><rect x="222" y="160" width="4" height="24"/><rect x="228" y="158" width="4" height="26"/><rect x="234" y="161" width="4" height="23"/></g>`}
};
let furn='bed';
function drawFurn(){$('#furn').innerHTML=FURN[furn].svg}
function centerY(h){const top=FURN[furn].top;let c=Math.max(145,top?top+18+h/2:145);if(c+h/2>FLOOR-CEIL_GAP)c=FLOOR-CEIL_GAP-h/2;return FLOOR-c}

/* state */
let pieces=[],sel=null,uid=0,zTop=10,cur=null,shelfEl=null;
const pools={};
function pick(cat){if(!pools[cat]||!pools[cat].length){pools[cat]=DES.filter(d=>d.cat===cat).map(d=>d.id).sort(()=>Math.random()-.5)}return pools[cat].shift()}
const pct=(v,of)=>(v/of*100)+'%';
function drawPiece(p){const f=F[p.f];p.el.style.left=pct(p.X,WW);p.el.style.top=pct(p.Y,250);p.el.style.width=pct(f.w,WW);p.el.style.setProperty('--r',p.r+'deg');
 p.el.dataset.size=`${f.cat==='poster'?f.l+' · ':''}${Math.round(f.w)}×${Math.round(f.h)} cm`;p.el.className='piece '+p.f+(p.tape?' tape':'')+(sel===p?' sel':'')}
function make(d,f,X,Y,r=0,tape=false,delay=0){const el=document.createElement('div');el.innerHTML=DI[d].a();
 const p={uid:++uid,d,f,X,Y,r,tape,el};el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',DI[d].n+', '+F[f].l+'. Select to swap or move.');
 el.style.zIndex=++zTop;drawPiece(p);el.classList.add('drop-in');el.style.setProperty('--d',delay+'s');el.addEventListener('animationend',()=>el.classList.remove('drop-in'),{once:true});
 wall.insertBefore(el,tl);bind(p);pieces.push(p);return p}
function clearAll(){select(null);pieces.forEach(p=>p.el.remove());pieces=[];if(shelfEl){shelfEl.remove();shelfEl=null}}
function applyLayout(L,keep=false){
 const prev=keep?pieces.map(p=>p.d):null;clearAll();cur=L;const slots=L.sl();const box=normalize(slots);const cy=centerY(box.h);
 Object.keys(pools).forEach(k=>delete pools[k]);
 slots.forEach((q,i)=>make(prev&&prev[i]&&DI[prev[i]].cat===F[q.f].cat?prev[i]:pick(F[q.f].cat),q.f,WW/2+q.x,cy+q.y,q.r,q.tape,reduce?0:Math.min(i*.05,.8)));
 if(L.ledge){shelfEl=document.createElement('div');shelfEl.className='shelf';const w=box.w+20;shelfEl.style.cssText=`left:${pct(WW/2-w/2,WW)};width:${pct(w,WW)};top:${pct(cy+box.h/2,250)}`;wall.insertBefore(shelfEl,tl)}
 $$('.lay').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===L.id));update()}

/* selection toolbar */
const tl=document.createElement('div');tl.className='ptools';tl.hidden=true;wall.appendChild(tl);
function select(p){if(sel)sel.el.classList.remove('sel');sel=p;
 const tray=$('#tray');tray.classList.toggle('picking',!!p);
 if(p){p.el.classList.add('sel');const cat=F[p.f].cat;$$('.titem').forEach(t=>t.classList.toggle('no',DI[t.dataset.id].cat!==cat));
  $('#trayHint').innerHTML=`Swapping <b>${DI[p.d].n}</b>. Tap any ${cat} to replace it.`;
  tl.innerHTML=`<button data-a="prev" aria-label="Previous design">‹</button><button data-a="next" aria-label="Next design">›</button>${cat==='poster'?'<button data-a="minus" aria-label="Smaller size">−</button><button data-a="plus" aria-label="Bigger size">+</button>':''}<button data-a="rot" aria-label="Tilt">↻</button><button data-a="del" aria-label="Remove">×</button>`;tools()}
 else{tl.hidden=true;$$('.titem').forEach(t=>t.classList.remove('no'));$('#trayHint').textContent='Tap a design to add it. Select a piece on the wall to swap it.'}}
function tools(){if(!sel){tl.hidden=true;return}const wr=wall.getBoundingClientRect(),r=sel.el.getBoundingClientRect();tl.hidden=false;
 let top=r.bottom-wr.top+10;if(top>wr.height-40)top=Math.max(4,r.top-wr.top-40);tl.style.left=Math.min(Math.max(r.left-wr.left+r.width/2,110),wr.width-110)+'px';tl.style.top=top+'px'}
function swapTo(p,d){p.d=d;p.el.innerHTML=DI[d].a();p.el.classList.remove('swap');void p.el.offsetWidth;p.el.classList.add('swap');p.el.setAttribute('aria-label',DI[d].n+', '+F[p.f].l+'. Select to swap or move.');select(p);update()}
tl.addEventListener('pointerdown',e=>e.stopPropagation());
tl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!sel)return;const a=b.dataset.a,p=sel;
 if(a==='prev'||a==='next'){const list=DES.filter(d=>d.cat===F[p.f].cat);const i=list.findIndex(d=>d.id===p.d);swapTo(p,list[(i+(a==='next'?1:-1)+list.length)%list.length].id);return}
 if(a==='minus'||a==='plus'){const i=PSIZES.indexOf(p.f);p.f=PSIZES[Math.max(0,Math.min(3,i+(a==='plus'?1:-1)))];drawPiece(p);update();setTimeout(tools,420);return}
 if(a==='rot'){p.r=p.r>4?-6:+(p.r+3).toFixed(1);drawPiece(p);setTimeout(tools,300);return}
 if(a==='del'){p.el.remove();pieces=pieces.filter(q=>q!==p);select(null);update()}});
wall.addEventListener('pointerdown',e=>{if(!e.target.closest('.piece'))select(null)});
document.addEventListener('keydown',e=>{if(sel&&document.activeElement===sel.el){
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();sel.el.remove();pieces=pieces.filter(q=>q!==sel);select(null);update()}
 const st=e.shiftKey?10:2,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];if(mv){e.preventDefault();sel.X+=mv[0];sel.Y+=mv[1];drawPiece(sel);tools()}}});
function bind(p){
 p.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(p)}});
 p.el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();select(p);
  const wr=wall.getBoundingClientRect(),k=WW/wr.width,ox=e.clientX-wr.left-p.X/k,oy=e.clientY-wr.top-p.Y/k;let moved=false;
  p.el.style.zIndex=++zTop;p.el.setPointerCapture(e.pointerId);
  const mv=ev=>{moved=true;p.el.classList.add('dragging');p.X=Math.min(WW,Math.max(0,(ev.clientX-wr.left-ox)*k));p.Y=Math.min(FLOOR,Math.max(0,(ev.clientY-wr.top-oy)*k));if(snapOn&&!ev.altKey)snap(p);else guides();drawPiece(p);p.el.classList.add('dragging')};
  const up=()=>{guides();p.el.classList.remove('dragging');p.el.removeEventListener('pointermove',mv);p.el.removeEventListener('pointerup',up);p.el.removeEventListener('pointercancel',up);tools();if(moved)update()};
  p.el.addEventListener('pointermove',mv);p.el.addEventListener('pointerup',up);p.el.addEventListener('pointercancel',up)})}


/* snap guides: align edges/centres to other pieces, the wall centre, or a 6 cm gap */
let snapOn=true;const SNAP=3.2;
const gv=document.createElement('div'),gh=document.createElement('div');gv.className='guide v';gh.className='guide h';wall.append(gv,gh);
function guides(x=null,y=null,gx=false,gy=false){[[gv,x,gx,'left',WW],[gh,y,gy,'top',250]].forEach(([g,v,gap,prop,of])=>{if(v===null){g.classList.remove('on');return}g.style[prop]=pct(v,of);g.classList.add('on');g.classList.toggle('gap',gap);g.innerHTML=gap?'<b>6 cm</b>':''})}
function snap(p){const f=F[p.f],hw=f.w/2,hh=f.h/2;let bx=null,by=null;
 const others=pieces.filter(q=>q!==p);
 const cx=[{c:WW/2,o:[0]}],cy=[];
 others.forEach(q=>{const qf=F[q.f],qw=qf.w/2,qh=qf.h/2;
  cx.push({c:q.X-qw,o:[-hw,hw]},{c:q.X,o:[0]},{c:q.X+qw,o:[-hw,hw]},{c:q.X+qw+GAP,o:[-hw],gap:1},{c:q.X-qw-GAP,o:[hw],gap:1});
  cy.push({c:q.Y-qh,o:[-hh,hh]},{c:q.Y,o:[0]},{c:q.Y+qh,o:[-hh,hh]},{c:q.Y+qh+GAP,o:[-hh],gap:1},{c:q.Y-qh-GAP,o:[hh],gap:1})});
 const best=(list,v)=>{let b=null;list.forEach(L=>L.o.forEach(o=>{const d=Math.abs(v+o-L.c);if(d<SNAP&&(!b||d<b.d))b={d,v:L.c-o,line:L.c,gap:!!L.gap}}));return b};
 const sx=best(cx,p.X),sy=best(cy,p.Y);if(sx)p.X=sx.v;if(sy)p.Y=sy.v;
 guides(sx?sx.line:null,sy?sy.line:null,sx&&sx.gap,sy&&sy.gap)}
$('#snapBtn').addEventListener('click',e=>{snapOn=!snapOn;e.currentTarget.setAttribute('aria-pressed',snapOn)});

/* free spot for tap-to-add */
function freeSpot(f){const {w,h}=F[f],top=FLOOR-(FURN[furn].top?FURN[furn].top+18:40);const cands=[];
 for(let y=CEIL_GAP+h/2;y<=top-h/2;y+=8)for(let x=w/2+10;x<=WW-w/2-10;x+=10)cands.push([x,y]);
 const gc=pieces.length?[pieces.reduce((a,p)=>a+p.X,0)/pieces.length,pieces.reduce((a,p)=>a+p.Y,0)/pieces.length]:[WW/2,centerY(h)];
 cands.sort((a,b)=>Math.hypot(a[0]-gc[0],a[1]-gc[1])-Math.hypot(b[0]-gc[0],b[1]-gc[1]));
 const hit=(x,y)=>pieces.some(p=>{const q=F[p.f];return Math.abs(p.X-x)<(q.w+w)/2+4&&Math.abs(p.Y-y)<(q.h+h)/2+4});
 return cands.find(c=>!hit(c[0],c[1]))||[WW/2,centerY(h)]}

/* tray */
const tray=$('#trayList');
tray.innerHTML=DES.map(d=>{const f=F[DEF[d.cat]];const from=d.cat==='poster'?'A4–A1':f.l;const price=d.cat==='poster'?'from '+INR(F.A4.p):INR(f.p);
 return `<button class="titem" data-id="${d.id}" data-cat="${d.cat}" aria-label="${d.n}"><span class="art ${d.cat}">${d.a()}</span><span class="nm">${d.n}</span><span class="meta mono"><span>${from}</span><span>${price}</span></span></button>`}).join('');
function filterTray(f){$$('#trayTabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.f===f));$$('.titem').forEach(el=>el.hidden=!(f==='all'||el.dataset.cat===f))}
$$('#trayTabs button').forEach(b=>b.addEventListener('click',()=>filterTray(b.dataset.f)));
$$('[data-tab]').forEach(a=>a.addEventListener('click',()=>filterTray(a.dataset.tab==='vinyl'?'record':a.dataset.tab)));
function addOrSwap(id,at){const d=DI[id];if(sel&&F[sel.f].cat===d.cat&&!at){swapTo(sel,id);return}
 const f=DEF[d.cat];const [x,y]=at||freeSpot(f);const p=make(id,f,x,y,+(Math.random()*3-1.5).toFixed(1));select(p);update();
 if(!at&&innerWidth<900)wall.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}
$$('.titem').forEach(btn=>{
 btn.addEventListener('pointerdown',e=>{if(e.button>0)return;const id=btn.dataset.id,sx=e.clientX,sy=e.clientY;let ghost=null;
  const inWall=ev=>{const r=wall.getBoundingClientRect();return ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom};
  const mv=ev=>{if(!ghost&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>6){ghost=document.createElement('div');ghost.className='ghost';ghost.innerHTML=DI[id].a();ghost.style.width=(wall.getBoundingClientRect().width*F[DEF[DI[id].cat]].w/WW)+'px';document.body.appendChild(ghost);try{btn.setPointerCapture(ev.pointerId)}catch(_){}}
   if(ghost){ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';wall.classList.toggle('over',inWall(ev))}};
  const done=()=>{btn.removeEventListener('pointermove',mv);btn.removeEventListener('pointerup',up);btn.removeEventListener('pointercancel',cancel);wall.classList.remove('over')};
  const up=ev=>{done();if(ghost){ghost.remove();if(inWall(ev)){const r=wall.getBoundingClientRect(),k=WW/r.width;addOrSwap(id,[(ev.clientX-r.left)*k,Math.min(FLOOR,(ev.clientY-r.top)*k)])}}else addOrSwap(id)};
  const cancel=()=>{if(ghost)ghost.remove();done()};
  btn.addEventListener('pointermove',mv);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',cancel)});
 btn.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();addOrSwap(btn.dataset.id)}})});

/* layout picker */
function thumb(L){const sl=L.sl();const b=normalize(sl);const k=Math.min(130/b.w,86/b.h);
 const r=sl.map(q=>{const f=F[q.f],w=f.w*k,h=f.h*k,x=75+q.x*k,y=50+q.y*k;const fill=f.cat==='flag'?'#8A867E':f.cat==='record'?'#E9E5DD':'#E9E5DD';
  return f.cat==='record'||f.cat==='sign'&&false?`<circle cx="${x}" cy="${y}" r="${w/2}" fill="${fill}" opacity=".9"/>`:`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" fill="${fill}" opacity="${f.cat==='poster'?.85:.65}" transform="rotate(${q.r||0} ${x} ${y})"/>`}).join('');
 return `<svg viewBox="0 0 150 100" aria-hidden="true">${r}${L.ledge?`<rect x="${75-b.w*k/2-4}" y="${50+b.h*k/2}" width="${b.w*k+8}" height="2" fill="#8A867E"/>`:''}</svg>`}
const layList=$('#layList');
layList.innerHTML=LAYOUTS.map(L=>`<button class="lay" data-id="${L.id}" data-st="${L.st}" data-n="${L.count}" aria-pressed="false" aria-label="${L.n}, ${L.count} pieces">${thumb(L)}<span class="nm">${L.n}</span><span class="meta mono"><span>${{sym:'Symmetric',asym:'Asymmetric',col:'Collage'}[L.st]}</span><span>${L.count} pcs</span></span>${(()=>{const t=L.sl().reduce((a,q)=>a+F[q.f].p,0);return L.count>=3?`<span class="kit mono">Kit ${INR(t*.85)} <s>${INR(t)}</s></span>`:`<span class="kit mono">${INR(t)}</span>`})()}</button>`).join('')+'<p class="lay-empty mono" id="layEmpty" hidden>No layouts match. Try another filter.</p>';
$$('.lay').forEach(b=>b.addEventListener('click',()=>applyLayout(LAYOUTS.find(L=>L.id===b.dataset.id))));
let fs='all',fc='any';
function filterLay(){let n=0;$$('.lay').forEach(b=>{const c=+b.dataset.n;const [lo,hi]=fc==='any'?[0,99]:fc.split('-').map(Number);const ok=(fs==='all'||b.dataset.st===fs)&&c>=lo&&c<=hi;b.hidden=!ok;if(ok)n++});$('#layEmpty').hidden=n>0}
$$('#styleChips button').forEach(b=>b.addEventListener('click',()=>{fs=b.dataset.s;$$('#styleChips button').forEach(x=>x.setAttribute('aria-pressed',x===b));filterLay()}));
$$('#countChips button').forEach(b=>b.addEventListener('click',()=>{fc=b.dataset.c;$$('#countChips button').forEach(x=>x.setAttribute('aria-pressed',x===b));filterLay()}));
$('#layPrev').addEventListener('click',()=>layList.scrollBy({left:-layList.clientWidth*.8,behavior:reduce?'auto':'smooth'}));
$('#layNext').addEventListener('click',()=>layList.scrollBy({left:layList.clientWidth*.8,behavior:reduce?'auto':'smooth'}));
layList.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();layList.scrollBy({left:(e.key==='ArrowRight'?1:-1)*180,behavior:'smooth'})}});

/* wall settings */
$$('.wsw').forEach(b=>b.addEventListener('click',()=>{wall.dataset.wall=b.dataset.w;$$('.wsw').forEach(x=>x.setAttribute('aria-pressed',x===b))}));
$$('#furnChips button').forEach(b=>b.addEventListener('click',()=>{
 const xs=pieces.map(p=>[p.Y-F[p.f].h/2,p.Y+F[p.f].h/2]);const before=xs.length?(Math.min(...xs.map(a=>a[0]))+Math.max(...xs.map(a=>a[1])))/2:0;const h=xs.length?Math.max(...xs.map(a=>a[1]))-Math.min(...xs.map(a=>a[0])):0;
 furn=b.dataset.fu;$$('#furnChips button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawFurn();
 if(pieces.length){const dy=centerY(h)-before;pieces.forEach(p=>{p.Y+=dy;drawPiece(p)});if(shelfEl)shelfEl.style.top=`calc(${shelfEl.style.top} + ${dy/250*100}%)`;setTimeout(tools,560)}}));
$('#sizesBtn').addEventListener('click',e=>{const on=wall.classList.toggle('sizes');e.currentTarget.setAttribute('aria-pressed',on)});
$('#shuffleBtn').addEventListener('click',()=>{Object.keys(pools).forEach(k=>delete pools[k]);pieces.forEach((p,i)=>setTimeout(()=>swapTo(p,pick(F[p.f].cat)),reduce?0:i*40));setTimeout(()=>select(null),pieces.length*40+60)});
$('#clearBtn').addEventListener('click',()=>{clearAll();cur=null;$$('.lay').forEach(b=>b.setAttribute('aria-pressed',false));update()});

/* totals + bag */
function update(){const n=pieces.length,sum=pieces.reduce((a,p)=>a+F[p.f].p,0);$('#wallEmpty').style.opacity=n?0:1;
 let dims='';if(n){const L=Math.min(...pieces.map(p=>p.X-F[p.f].w/2)),R=Math.max(...pieces.map(p=>p.X+F[p.f].w/2)),Tp=Math.min(...pieces.map(p=>p.Y-F[p.f].h/2)),B=Math.max(...pieces.map(p=>p.Y+F[p.f].h/2));dims=` · ${Math.round(R-L)} × ${Math.round(B-Tp)} cm`}
 $('#wallCount').textContent=`${n} ${n===1?'piece':'pieces'}${dims}`;$('#wallName').textContent=cur?`${cur.n} · wall 4.0 × 2.5 m`:'Wall · 4.0 × 2.5 m';
 const kit=n>=3,tot=kit?Math.round(sum*.85):sum;$('#wallTotal').textContent=INR(tot);$('#wallWas').textContent=kit?INR(sum):'';$('#kitTag').textContent=kit?`${cur?cur.n+' kit':'Wall kit'} · save ${INR(sum-tot)}`:'';$('#wallSum').textContent=n?`${n} ${n===1?'piece':'pieces'}${cur?' · '+cur.n:''}`:'Nothing on the wall yet';$('#wallAdd').disabled=!n;
 const used=new Set(pieces.map(p=>p.d));$$('.titem').forEach(t=>t.classList.toggle('used',used.has(t.dataset.id)))}
$('#wallAdd').addEventListener('click',e=>{const n=pieces.length;if(!n)return;{const sum=pieces.reduce((a,p)=>a+F[p.f].p,0),tot=n>=3?Math.round(sum*.85):sum;bagPush({name:(cur?cur.n:'Custom')+(n>=3?' wall kit':' wall'),variant:n+' pieces',price:tot,layout:cur?cur.n:'Custom wall',pieces:pieces.map(p=>({d:p.d,f:p.f}))})}const bag=$('#bag');bag.classList.remove('bump');void bag.offsetWidth;bag.classList.add('bump');
 $('#toastT').textContent=n>=3?`${cur?cur.n:'Wall'} kit added · ${n} pieces · 15% off`:`${cur?cur.n:'Your wall'} added · ${n} ${n===1?'piece':'pieces'}`;$('#toastB').textContent=`Bag (${bagN})`;toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),2400);spark(e.clientX,e.clientY,16,70)});
addEventListener('resize',()=>tools());


/* ===== 3D room view ===== */
const R3={open:false};
const ov=document.createElement('div');ov.className='r3d';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','3D room view');
ov.innerHTML=`<div class="r3d-bar mono"><span><i class="onair"></i><b id="r3Title">Your wall</b> · 3D room</span><div class="r3d-act"><button class="chip-btn" id="r3Day" aria-pressed="false">Day</button><button class="chip-btn" id="r3Night" aria-pressed="true">Night</button><button class="chip-btn" id="r3Reset">Reset view</button><button class="chip-btn" id="r3Close" aria-label="Close 3D view">Close ×</button></div></div>
<div class="r3d-stage" id="r3Stage" data-lenis-prevent></div>
<div class="r3d-msg mono" id="r3Msg">Building your room…</div>
<div class="r3d-foot mono"><span id="r3Hint">Drag to look around · scroll or pinch to zoom</span><button class="add" id="r3Add" style="width:auto;padding:12px 18px;gap:24px">Add wall to bag <span>+</span></button></div>`;
document.body.appendChild(ov);
function loadThree(){return new Promise((res,rej)=>{if(window.THREE)return res(window.THREE);const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';sc.onload=()=>res(window.THREE);sc.onerror=rej;document.head.appendChild(sc)})}
function imgFrom(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
async function drawSVG(ctx,str,w,h){const u=URL.createObjectURL(new Blob([str],{type:'image/svg+xml'}));const i=await imgFrom(u);if(i)ctx.drawImage(i,0,0,w,h);URL.revokeObjectURL(u)}
async function svgTexture(THREE,svgStr,px){
  const vb=(svgStr.match(/viewBox="0 0 (\d+) (\d+)"/)||[0,300,300]).slice(1).map(Number);const k=px/Math.max(vb[0],vb[1]);
  const c=document.createElement('canvas');c.width=Math.round(vb[0]*k);c.height=Math.round(vb[1]*k);const ctx=c.getContext('2d');
  const m=svgStr.match(/<image href="([^"]+)"[^>]*\/>/);
  if(m){const open=svgStr.slice(0,svgStr.indexOf('>')+1),inner=svgStr.slice(open.length,svgStr.lastIndexOf('</svg>')),cut=inner.indexOf(m[0]);
    await drawSVG(ctx,open+inner.slice(0,cut)+'</svg>',c.width,c.height);
    const ph=await imgFrom(RAW[m[1]]||m[1]);if(ph){const s=Math.max(c.width/ph.width,c.height/ph.height),w=ph.width*s,h=ph.height*s;ctx.drawImage(ph,(c.width-w)/2,(c.height-h)/2,w,h)}
    await drawSVG(ctx,open+inner.slice(cut+m[0].length)+'</svg>',c.width,c.height)}
  else await drawSVG(ctx,svgStr,c.width,c.height);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
let three=null; // {renderer,scene,camera,...}
const WALLC={black:'#26241f',bone:'#cfc9bd',concrete:'#75716a',signal:'#E8BE00'};
async function open3D(){
  if(!pieces.length){$('#toastT').textContent='Add a layout first';$('#toastB').textContent='Then open the 3D room';toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),2000);return}
  ov.hidden=false;document.body.style.overflow='hidden';R3.open=true;if(window.HCL)HCL.stop();$('#r3Title').textContent=cur?cur.n:'Your wall';$('#r3Msg').hidden=false;$('#r3Msg').textContent='Building your room…';
  requestAnimationFrame(()=>ov.classList.add('in'));
  let THREE;try{THREE=await loadThree()}catch(e){$('#r3Msg').textContent='The 3D view could not load. Check your connection and try again.';return}
  const test=document.createElement('canvas');if(!(test.getContext('webgl')||test.getContext('experimental-webgl'))){$('#r3Msg').textContent='Your browser does not support 3D. The 2D wall above shows the same layout.';return}
  build(THREE);
}
function close3D(){R3.open=false;if(window.HCL)HCL.start();ov.classList.remove('in');document.body.style.overflow='';setTimeout(()=>{ov.hidden=true;if(three){cancelAnimationFrame(three.raf);three.renderer.dispose();three.renderer.domElement.remove();three.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});three=null}},400)}
async function build(THREE){
  const stage=$('#r3Stage');const W=stage.clientWidth,H=stage.clientHeight;
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(W,H);
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#070707');scene.fog=new THREE.Fog('#070707',6,12);
  const camera=new THREE.PerspectiveCamera(46,W/H,.05,40);
  const std=(c,r=.85,m=0,e)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e||'#000'});
  const box=(w,h,d,mat,x,y,z,parent=scene)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m};
  // room: back wall z=0, floor y=0, 4m wide, 2.5m high
  const wc=WALLC[wall.dataset.wall]||WALLC.black;
  const wallMat=std(wc,.95);const back=new THREE.Mesh(new THREE.PlaneGeometry(8,2.5),wallMat);back.position.set(0,1.25,0);back.receiveShadow=true;scene.add(back);
  const side=new THREE.Mesh(new THREE.PlaneGeometry(5,2.5),std(new THREE.Color(wc).multiplyScalar(.8),.95));side.position.set(-2,1.25,2.5);side.rotation.y=Math.PI/2;side.receiveShadow=true;scene.add(side);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(8,6),std('#171512',.55,.05));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,3);floor.receiveShadow=true;scene.add(floor);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(8,6),std(new THREE.Color(wc).multiplyScalar(.55),1));ceil.rotation.x=Math.PI/2;ceil.position.set(0,2.5,3);scene.add(ceil);
  box(8,.08,.015,std('#111'),0,.04,.008); // skirting
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.7),std('#24221f',1));rug.rotation.x=-Math.PI/2;rug.position.set(0,.003,1.6);rug.receiveShadow=true;scene.add(rug);
  // furniture
  const dark=std('#1b1a18',.9),fab=std('#2c2a27',1),bone=std('#d9d3c7',1),wood=std('#2a2118',.7);
  let lampPos=null,spin=null,screen=null;
  if(furn==='bed'){box(1.8,1.0,.08,fab,0,.5,.04);box(1.92,.42,2.0,dark,0,.21,1.05);box(1.9,.14,1.98,bone,0,.49,1.06);box(1.94,.05,1.4,std('#3a3833',1),0,.57,1.35);box(.6,.13,.34,bone,-.42,.62,.28);box(.6,.13,.34,bone,.42,.62,.28);
    box(.42,.52,.4,wood,1.27,.26,.24);const lb=new THREE.Mesh(new THREE.CylinderGeometry(.03,.05,.28,16),dark);lb.position.set(1.27,.66,.24);scene.add(lb);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,.16,24,1,true),std('#d9d3c7',1,0,'#000'));sh.position.set(1.27,.86,.24);scene.add(sh);lampPos={x:1.27,y:.84,z:.24,mesh:sh}}
  if(furn==='desk'){box(1.44,.04,.7,wood,0,.75,.38);[[-.68,.05],[.68,.05],[-.68,.7],[.68,.7]].forEach(([x,z])=>box(.04,.73,.04,dark,x,.365,z));box(.66,.38,.03,dark,0,1.12,.18);screen=new THREE.Mesh(new THREE.PlaneGeometry(.62,.34),std('#000',.4,0,'#1d2a3a'));screen.position.set(0,1.12,.197);scene.add(screen);box(.06,.18,.06,dark,0,.86,.16);
    box(.46,.06,.46,fab,0,.48,.95);box(.46,.55,.05,fab,0,.8,1.16);box(.05,.45,.05,dark,0,.23,.95);const lb=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.4,8),dark);lb.position.set(.55,.97,.2);scene.add(lb);const sh=new THREE.Mesh(new THREE.ConeGeometry(.08,.12,20,1,true),std('#d9d3c7',1));sh.position.set(.55,1.2,.22);scene.add(sh);lampPos={x:.55,y:1.16,z:.25,mesh:sh}}
  if(furn==='couch'){box(2.16,.42,.9,fab,0,.21,.5);box(2.08,.5,.24,fab,0,.62,.14);box(.22,.62,.9,fab,-1.07,.31,.5);box(.22,.62,.9,fab,1.07,.31,.5);box(.94,.12,.7,std('#34322d',1),-.5,.48,.55);box(.94,.12,.7,std('#34322d',1),.5,.48,.55);box(.4,.4,.12,bone,-.7,.62,.3).rotation.z=.15;
    box(.9,.38,.5,wood,0,.19,1.65)}
  if(furn==='console'){box(1.28,.56,.45,wood,0,.32,.25);[[-.6],[.6]].forEach(([x])=>box(.04,.06,.04,dark,x,.03,.25));box(.46,.08,.36,dark,-.22,.64,.25);spin=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.012,48),std('#0a0a0a',.3,.2));spin.position.set(-.26,.69,.25);scene.add(spin);
    const lab=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.013,32),std('#FFD100',.6));lab.position.set(-.26,.692,.25);scene.add(lab);spin.add(lab);lab.position.set(0,.002,0);
    box(.26,.76,.3,dark,-.85,.38,.2);box(.26,.76,.3,dark,.85,.38,.2);[-.85,.85].forEach(x=>{const w=new THREE.Mesh(new THREE.CircleGeometry(.08,24),std('#050505',.5));w.position.set(x,.3,.351);scene.add(w)});
    [.18,.23,.28].forEach((x,i)=>box(.02,.3+i*.02,.31,std(['#d9d3c7','#FFD100','#2c2a27'][i],.8),x,.75+i*.01,.25))}
  // neon strip on the side wall
  const neon=box(.03,1.3,.03,new THREE.MeshBasicMaterial({color:'#FFD100'}),-1.985,1.35,1.1);neon.castShadow=false;
  // pieces
  const msg=$('#r3Msg');let done=0;
  const group=new THREE.Group();scene.add(group);
  await Promise.all(pieces.map(async(p,i)=>{const f=F[p.f],cat=f.cat;const tex=await svgTexture(THREE,DI[p.d].a(),cat==='flag'?1024:768);done++;msg.textContent=`Hanging pieces ${done}/${pieces.length}…`;
    const w=f.w/100,h=f.h/100;let geo;if(cat==='record')geo=new THREE.CircleGeometry(w/2,64);else if(cat==='flag'){geo=new THREE.PlaneGeometry(w,h,30,12);const pa=geo.attributes.position;for(let k=0;k<pa.count;k++){const x=pa.getX(k);pa.setZ(k,Math.sin((x+w/2)*7)*.018*((x+w/2)/w))}geo.computeVertexNormals()}else geo=new THREE.PlaneGeometry(w,h);
    const mat=new THREE.MeshStandardMaterial({map:tex,roughness:cat==='record'?.35:.75,metalness:cat==='record'?.15:0,transparent:cat==='sign',alphaTest:cat==='sign'?.5:0,side:THREE.DoubleSide});
    const m=new THREE.Mesh(geo,mat);m.position.set((p.X-WW/2)/100,(FLOOR-p.Y)/100,.012+i*.0025);m.rotation.z=-p.r*Math.PI/180;m.castShadow=true;group.add(m);
    if(cat==='poster'||cat==='sleeve'){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.008),std(cat==='sleeve'?'#111':'#e9e5dd',.9));b.position.set(m.position.x,m.position.y,m.position.z-.005);b.rotation.z=m.rotation.z;b.castShadow=true;group.add(b)}}));
  msg.hidden=true;
  // lights
  const hemi=new THREE.HemisphereLight('#f4efe6','#1a1816',.6);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#fff4e2',1.2);sun.position.set(2.2,3,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-1,near:.5,far:12});sun.shadow.bias=-.0005;scene.add(sun);
  const gc=pieces.reduce((a,p)=>[a[0]+(p.X-WW/2)/100,a[1]+(FLOOR-p.Y)/100],[0,0]).map(v=>v/pieces.length);
  const spots=[-.9,.9].map(dx=>{const s=new THREE.SpotLight('#ffd9a0',0,6,Math.PI/5.2,.55,1.4);s.position.set(gc[0]+dx,2.45,.9);s.target.position.set(gc[0]+dx*.4,gc[1],0);s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.bias=-.0006;scene.add(s,s.target);return s});
  const neonL=new THREE.PointLight('#FFD100',0,3.2,2);neonL.position.set(-1.85,1.35,1.1);scene.add(neonL);
  const lampL=lampPos?new THREE.PointLight('#ffc78a',0,2.6,2):null;if(lampL){lampL.position.set(lampPos.x,lampPos.y,lampPos.z+.05);lampL.castShadow=true;lampL.shadow.mapSize.set(512,512);scene.add(lampL)}
  function mode(night){$('#r3Night').setAttribute('aria-pressed',night);$('#r3Day').setAttribute('aria-pressed',!night);
    hemi.intensity=night?.08:.45;sun.intensity=night?0:1.1;spots.forEach(s=>s.intensity=night?2.2:0);neonL.intensity=night?.8:0;neon.material.color.set(night?'#FFD100':'#6b5a10');
    if(lampL){lampL.intensity=night?1.4:0;lampPos.mesh.material.emissive.set(night?'#7a5a2a':'#000')}if(screen)screen.material.emissive.set(night?'#2a4466':'#0b1118');scene.background.set(night?'#050505':'#0d0d0c');renderer.toneMappingExposure=night?1.25:1.05}
  $('#r3Day').onclick=()=>mode(false);$('#r3Night').onclick=()=>mode(true);mode(true);
  // camera control: gentle drift + drag to look, wheel/pinch to zoom
  const target=new THREE.Vector3(gc[0]*.6,Math.max(1.15,gc[1]-.05),0);
  let yaw=0,pitch=.05,dist=3.1,tYaw=0,tPitch=.05,tDist=3.1,idle=0,drag=null,pinch=null;
  const reset=()=>{tYaw=-.18;tPitch=.05;tDist=3.1;idle=0};reset();yaw=-.5;dist=4.2;
  const el=renderer.domElement;el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:tYaw,pitch:tPitch};el.setPointerCapture(e.pointerId);idle=0});
  el.addEventListener('pointermove',e=>{if(!drag)return;tYaw=Math.max(-.75,Math.min(.75,drag.yaw-(e.clientX-drag.x)*.004));tPitch=Math.max(-.12,Math.min(.35,drag.pitch+(e.clientY-drag.y)*.003));idle=0});
  const endDrag=()=>{drag=null};el.addEventListener('pointerup',endDrag);el.addEventListener('pointercancel',endDrag);
  el.addEventListener('wheel',e=>{e.preventDefault();tDist=Math.max(1.6,Math.min(4.2,tDist+e.deltaY*.0025));idle=0},{passive:false});
  el.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch={d:Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY),dist:tDist}},{passive:true});
  el.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);tDist=Math.max(1.6,Math.min(4.2,pinch.dist*pinch.d/d));drag=null}},{passive:true});
  el.addEventListener('touchend',()=>{pinch=null},{passive:true});
  $('#r3Reset').onclick=reset;
  const onResize=()=>{if(!three)return;const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()};addEventListener('resize',onResize);
  let last=performance.now();
  three={renderer,scene,raf:0};
  (function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;idle+=dt;
    const drift=(!reduce&&idle>2.5)?Math.sin(now/1000*.22)*.22:0;
    yaw+=((tYaw+drift)-yaw)*Math.min(1,dt*3);pitch+=(tPitch-pitch)*Math.min(1,dt*3);dist+=(tDist-dist)*Math.min(1,dt*2.5);
    camera.position.set(target.x+Math.sin(yaw)*dist,target.y+.12+Math.sin(pitch)*dist,Math.cos(yaw)*dist);camera.lookAt(target);
    if(spin&&!reduce)spin.rotation.y+=dt*3.5;
    renderer.render(scene,camera);if(three)three.raf=requestAnimationFrame(loop)})(last);
}
$('#r3Close').addEventListener('click',close3D);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&R3.open)close3D()});
$('#r3Add').addEventListener('click',e=>$('#wallAdd').click());
$('#view3dBtn').addEventListener('click',open3D);


/* shareable wall card (story size) */
async function svgCanvas(svgStr,px){const vb=(svgStr.match(/viewBox="0 0 (\d+) (\d+)"/)||[0,300,300]).slice(1).map(Number);const k=px/Math.max(vb[0],vb[1]);
 const c=document.createElement('canvas');c.width=Math.round(vb[0]*k);c.height=Math.round(vb[1]*k);const ctx=c.getContext('2d');const m=svgStr.match(/<image href="([^"]+)"[^>]*\/>/);
 if(m){const open=svgStr.slice(0,svgStr.indexOf('>')+1),inner=svgStr.slice(open.length,svgStr.lastIndexOf('</svg>')),cut=inner.indexOf(m[0]);await drawSVG(ctx,open+inner.slice(0,cut)+'</svg>',c.width,c.height);
  const ph=await imgFrom(RAW[m[1]]||m[1]);if(ph){const s=Math.max(c.width/ph.width,c.height/ph.height),w=ph.width*s,h=ph.height*s;ctx.drawImage(ph,(c.width-w)/2,(c.height-h)/2,w,h)}await drawSVG(ctx,open+inner.slice(cut+m[0].length)+'</svg>',c.width,c.height)}
 else await drawSVG(ctx,svgStr,c.width,c.height);return c}
async function buildShare(){const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 try{await document.fonts.ready}catch(e){}
 x.fillStyle='#0E0E0D';x.fillRect(0,0,W,H);
 // grain
 const g=x.createImageData(W,H);for(let i=0;i<g.data.length;i+=4){const v=Math.random()*255;g.data[i]=g.data[i+1]=g.data[i+2]=v;g.data[i+3]=10}x.putImageData(g,0,0);
 x.fillStyle='#0E0E0D';x.globalAlpha=.6;x.fillRect(0,0,W,H);x.globalAlpha=1;
 const font=(st,w,sz,fam)=>{x.font=`${st} ${w} ${sz}px ${fam}`;try{x.fontStretch=st==='italic'?'expanded':'normal'}catch(e){}};
 x.fillStyle='#8A867E';font('normal',500,22,'"JetBrains Mono",monospace');x.fillText('TX-001  ·  34.0522° N, 118.2437° W',72,110);
 x.fillStyle='#E9E5DD';font('italic',900,150,'Archivo,"Arial Black",sans-serif');x.fillText('HYPE',66,280);x.fillText('CARTEL',66,420);
 x.fillStyle='#FFD100';x.save();x.translate(700,190);x.beginPath();const R=34,q=R*.18;x.moveTo(0,-R);x.bezierCurveTo(q,-q,q,-q,R,0);x.bezierCurveTo(q,q,q,q,0,R);x.bezierCurveTo(-q,q,-q,q,-R,0);x.bezierCurveTo(-q,-q,-q,-q,0,-R);x.fill();x.restore();
 x.fillStyle='#8A867E';font('normal',500,24,'"JetBrains Mono",monospace');x.fillText(`MY WALL  ·  ${(cur?cur.n:'CUSTOM').toUpperCase()}  ·  ${pieces.length} PIECES`,72,510);
 // wall
 const WX=60,WY=560,WWpx=960,WHpx=600;const cs=getComputedStyle(wall);
 const gl=Math.min(...pieces.map(p=>p.X-F[p.f].w/2)),gr=Math.max(...pieces.map(p=>p.X+F[p.f].w/2)),gt=Math.min(...pieces.map(p=>p.Y-F[p.f].h/2)),gb=Math.max(...pieces.map(p=>p.Y+F[p.f].h/2));
 const vw=Math.max(180,Math.min(WW,Math.max(gr-gl+90,(gb-gt+70)/0.625))),vh=vw*.625;const vx=Math.max(0,Math.min(WW-vw,(gl+gr)/2-vw/2)),vy=Math.max(0,Math.min(250-vh,(gt+gb)/2-vh*.42));const k=WWpx/vw;
 x.fillStyle=WALLC[wall.dataset.wall]||'#26241f';x.fillRect(WX,WY,WWpx,WHpx);
 const lg=x.createRadialGradient(WX+WWpx/2,WY,10,WX+WWpx/2,WY,WWpx*.6);lg.addColorStop(0,'rgba(255,255,255,.16)');lg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=lg;x.fillRect(WX,WY,WWpx,WHpx);
 const fsvg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" preserveAspectRatio="none">${FURN[furn].svg.replace(/var\(--furn2\)/g,cs.getPropertyValue('--furn2').trim()||'#363430').replace(/var\(--furn\)/g,cs.getPropertyValue('--furn').trim()||'#0b0b0a')}</svg>`;
 const fu=URL.createObjectURL(new Blob([fsvg],{type:'image/svg+xml'}));const fi=await imgFrom(fu);if(fi){const fk=fi.width/400,fk2=fi.height/250;x.drawImage(fi,vx*fk,vy*fk2,vw*fk,vh*fk2,WX,WY,WWpx,WHpx)}URL.revokeObjectURL(fu);
 if(vy+vh>244){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(WX,WY+(244-vy)*k,WWpx,(vy+vh-244)*k)}
 x.save();x.beginPath();x.rect(WX,WY,WWpx,WHpx);x.clip();
 for(const p of [...pieces].sort((a,b)=>(+a.el.style.zIndex)-(+b.el.style.zIndex))){const pc=await svgCanvas(DI[p.d].a(),700);const w=F[p.f].w*k,h=w*pc.height/pc.width;
  x.save();x.translate(WX+(p.X-vx)*k,WY+(p.Y-vy)*k);x.rotate(p.r*Math.PI/180);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=18;x.shadowOffsetY=10;x.drawImage(pc,-w/2,-h/2,w,h);x.restore()}
 x.restore();x.strokeStyle='rgba(233,229,221,.12)';x.lineWidth=2;x.strokeRect(WX,WY,WWpx,WHpx);
 // footer
 const sum=pieces.reduce((a,p)=>a+F[p.f].p,0),tot=pieces.length>=3?Math.round(sum*.85):sum;
 x.fillStyle='#E9E5DD';font('normal',700,96,'Archivo,"Arial Black",sans-serif');x.fillText('BUILD YOURS',66,1330);
 x.fillStyle='#8A867E';font('normal',500,26,'"JetBrains Mono",monospace');x.fillText('HYPECARTEL.COM/WALL',72,1390);
 x.fillStyle='#FFD100';x.fillRect(72,1450,560,74);x.fillStyle='#0E0E0D';font('normal',700,30,'"JetBrains Mono",monospace');
 x.fillText(pieces.length>=3?`KIT ${INR(tot)}  ·  SAVE ${INR(sum-tot)}`:`${INR(tot)}`,96,1499);
 x.fillStyle='#E9E5DD';let bx=72;[3,1,4,1,2,3,1,1,4,2,1,3,1,2,4,1,3,2,1,1,3,4,1,2].forEach((w,i)=>{if(i%2===0)x.fillRect(bx,1640,w*4,110);bx+=w*4+4});
 x.fillStyle='#8A867E';font('normal',500,22,'"JetBrains Mono",monospace');x.fillText('ALL EYES ON US.',72,1800);x.textAlign='right';x.fillText('OWN THE CULTURE.',W-72,1800);x.textAlign='left';
 return c}
const shareOv=document.createElement('div');shareOv.className='share-ov';shareOv.hidden=true;shareOv.setAttribute('role','dialog');shareOv.setAttribute('aria-modal','true');shareOv.setAttribute('aria-label','Share your wall');document.body.appendChild(shareOv);
let shareURL=null;
function closeShare(){shareOv.classList.remove('in');setTimeout(()=>{shareOv.hidden=true;if(shareURL){URL.revokeObjectURL(shareURL);shareURL=null}},300);if(window.HCL)HCL.start()}
async function openShare(){if(!pieces.length)return;shareOv.hidden=false;if(window.HCL)HCL.stop();shareOv.innerHTML='<p class="share-load mono">Printing your wall…</p>';requestAnimationFrame(()=>shareOv.classList.add('in'));
 const c=await buildShare();const blob=await new Promise(r=>c.toBlob(r,'image/png'));shareURL=URL.createObjectURL(blob);
 shareOv.innerHTML=`<div class="share-box"><img src="${shareURL}" alt="Your HypeCartel wall, story-sized image"><div class="sx"><p class="kicker mono">Story-ready · 1080 × 1920</p><h3 class="head">Share your wall</h3><p>Long-press the image on your phone, or right-click on desktop, to save it. Then post it to your story and tag @hypecartel.</p><div class="row"><button class="add" id="shCopy">Copy image <span>⧉</span></button><button class="chip-btn" id="shClose">Close</button></div><p class="mono" id="shMsg" role="status" style="color:var(--fg)"></p></div></div>`;
 $('#shClose').onclick=closeShare;
 $('#shCopy').onclick=()=>{try{navigator.clipboard.write([new ClipboardItem({'image/png':blob})]).then(()=>$('#shMsg').textContent='Copied. Paste it into your story or a chat.',()=>$('#shMsg').textContent='Copy is blocked here. Long-press or right-click the image to save it.')}catch(e){$('#shMsg').textContent='Copy is blocked here. Long-press or right-click the image to save it.'}};
 $('#shClose').focus()}
shareOv.addEventListener('click',e=>{if(e.target===shareOv)closeShare()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!shareOv.hidden)closeShare()});
$('#shareBtn').addEventListener('click',openShare);

window.HCART={DES,DI,F,addToWall:id=>{select(null);addOrSwap(id)}};
drawFurn();applyLayout(LAYOUTS.find(L=>L.id==='flank'));
})();

/* tune in */
(()=>{const f=$('#tuneForm');if(!f)return;const msg=$('#tuneMsg'),needle=$('#dialNeedle');
 f.addEventListener('submit',e=>{e.preventDefault();const v=$('#tuneEmail').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){msg.textContent='That email looks off. Check it and try again.';return}
  msg.textContent="You're tuned in. TX-002 hits your inbox first.";needle.style.setProperty('--x','38%');f.reset();spark(innerWidth/2,innerHeight/2,0,0)});
})();


/* ===== shop, product pages, bag drawer ===== */
(()=>{
const H=window.HCART;if(!H)return;const {DES,F}=H;
const CH={wear:{n:'Wear',k:'CH.01',d:'Hoodies, tees, cargos and caps.'},wall:{n:'Wall',k:'CH.02',d:'Posters and flags for your room.'},wax:{n:'Wax',k:'CH.03',d:'Album-sleeve prints and vinyl decor.'},objects:{n:'Objects',k:'CH.04',d:'Signs, mirrors and odd things.'}};
const src=sel=>($(sel)||{}).src||'';
const SIZES=['S','M','L','XL','XXL'];
/* catalog */
const P=[
 {id:'hoodie',ch:'wear',type:'Hoodies',n:'Cartel Core Hoodie',price:2999,img:src('.c1 .a'),alt:src('.c1 .b'),sku:'HC-H01',tx:'TX-001',
  lore:'Our heaviest piece. 480gsm brushed fleece, boxy fit, and the full HYPE CARTEL back print with coordinates and barcode.',det:['480gsm cotton fleece','Boxy, dropped shoulder','Puff print front, screen print back','Model is 183 cm, wears L']},
 {id:'tee',ch:'wear',type:'Tees',n:'Static Graphic Tee',price:1299,img:src('.c2 .a'),alt:src('.c2 .b'),sku:'HC-T01',tx:'TX-001',
  lore:'A heavyweight tee covered in the static: panels, signal noise and the cyan wordmark.',det:['260gsm cotton jersey','Oversized fit','Front and back print','Pre-shrunk']},
 {id:'pants',ch:'wear',type:'Bottoms',n:'Ops Cargo Pant',price:2799,img:src('.c3 .a'),alt:src('.c3 .b'),sku:'HC-P01',tx:'TX-001',
  lore:'Six pockets, adjustable straps and a tapered leg. Built to move through the city all night.',det:['Cotton ripstop','6 pockets, strap details','Tapered leg, elastic cuff','Woven HC tab']},
 {id:'cap',ch:'wear',type:'Headwear',n:'Signal Cap',price:999,img:src('.c4 .a'),alt:src('.c4 .b'),sku:'HC-C01',tx:'TX-001',
  lore:'Six-panel cap with the stacked wordmark up front and a side badge.',det:['Cotton twill','Curved brim','3D embroidery','Adjustable strap'],sizes:['One size']}
];
const typeOf={poster:['wall','Posters'],flag:['wall','Flags'],sleeve:['wax','Sleeves'],record:['wax','Records'],sign:['objects','Signs']};
const loreOf={poster:n=>`${n} is printed on 250gsm matte stock with deep blacks. Choose a size, or build a whole wall around it.`,
 flag:n=>`${n} is a 90 × 150 cm polyester flag with brass grommets. Hang it above the bed and build around it.`,
 sleeve:n=>`${n} is a 12" album-sleeve print, sized to sit in vinyl frames or tile into a grid.`,
 record:n=>`${n} is a 12" vinyl disc made for the wall, with a custom HC centre label. It does not play.`,
 sign:n=>`${n} is a 30 cm powder-coated metal sign. Screws included.`};
const detOf={poster:['250gsm matte paper','Sizes A4 to A1','Ships rolled in a tube','Frame not included'],flag:['Polyester, 90 × 150 cm','2 brass grommets','Fade-resistant print','Hooks included'],
 sleeve:['12.375" square print','Fits standard LP frames','350gsm card'],record:['12" vinyl decor disc','Custom centre label','Adhesive wall mount included'],sign:['Powder-coated aluminium','30 cm','Pre-drilled, screws included']};
let n=0;
DES.forEach(d=>{const [ch,type]=typeOf[d.cat];const f=F[{poster:'A4',sleeve:'LP',record:'REC',flag:'FLAG',sign:'SIGN'}[d.cat]];
 P.push({id:d.id,ch,type,n:d.n,price:f.p,from:d.cat==='poster',art:d.a,cat:d.cat,sku:'HC-'+d.id.toUpperCase(),tx:'TX-001',lore:loreOf[d.cat](d.n),det:detOf[d.cat]})});
const mirror=(lbl,t)=>()=>`<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="20" y="20" width="260" height="260" rx="6" fill="#E9E5DD"/><rect x="38" y="38" width="224" height="224" fill="#9aa0a3"/><path d="M38 38h224L120 262H38z" fill="#c4c9cb" opacity=".7"/><path d="M190 38h40L100 262H60z" fill="#fff" opacity=".35"/><text x="52" y="78" style="font-family:Archivo,Arial Black,sans-serif;font-size:30px;font-weight:900;font-style:italic" fill="#0E0E0D">${t}</text><text x="52" y="248" style="font-family:JetBrains Mono,monospace;font-size:10px;letter-spacing:1px" fill="#0E0E0D">${lbl}</text></svg>`;
P.push({id:'m1',ch:'objects',type:'Mirrors',n:'Own It Mirror',price:1499,art:mirror('HC MIRROR 01','OWN IT.'),cat:'mirror',sku:'HC-M1',soon:true,lore:'A 40 cm square mirror with the slogan printed on the glass. Coming in TX-002.',det:['40 × 40 cm','Printed acrylic mirror','Coming in TX-002']},
 {id:'m2',ch:'objects',type:'Mirrors',n:'All Eyes Mirror',price:1499,art:mirror('HC MIRROR 02','ALL EYES.'),cat:'mirror',sku:'HC-M2',soon:true,lore:'Check yourself before you leave. Coming in TX-002.',det:['40 × 40 cm','Printed acrylic mirror','Coming in TX-002']});
P.forEach((p,i)=>p.no=String(i+1).padStart(3,'0'));
const PI=Object.fromEntries(P.map(p=>[p.id,p]));

/* visuals */
const couch='<svg class="mfurn" viewBox="0 0 400 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect x="96" y="30" width="208" height="50" rx="10" fill="#363430"/><rect x="92" y="66" width="216" height="40" rx="8" fill="#0b0b0a"/><rect x="86" y="52" width="22" height="54" rx="8" fill="#363430"/><rect x="292" y="52" width="22" height="54" rx="8" fill="#363430"/></svg>';
const artW={poster:'34%',sleeve:'30%',record:'30%',flag:'64%',sign:'26%',mirror:'34%'};
function mock(p){return `<div class="mock"><div class="mart" style="width:${artW[p.cat]}">${p.art()}</div>${couch}</div>`}
function face(p){return p.img?`<img src="${p.img}" alt="${p.n}" loading="lazy">`:`<div class="flat ${p.cat}">${p.art()}</div>`}
function back(p){return p.alt?`<img src="${p.alt}" alt="${p.n}, styled" loading="lazy">`:mock(p)}
const priceLabel=p=>(p.from?'from ':'')+INR(p.price);
const fmtLine=p=>p.ch==='wear'?(p.sizes||SIZES).join(' · '):p.cat==='poster'?'A4–A1':p.cat==='flag'?'90 × 150 cm':p.cat==='sign'?'30 cm':p.cat==='mirror'?'40 × 40 cm':'12"';

/* views */
const home=$('#homeView'),shopV=$('#shopView'),prodV=$('#productView'),fitV=$('#fitView');
function show(v){[home,shopV,prodV,fitV,$('#checkoutView'),$('#orderView')].forEach(x=>x.hidden=x!==v)}
let vmode=store.get('hc-mode')==='index'?'index':'grid';
let shopCh='all',shopType='all',sort='featured';
function renderShop(){
 const list=P.filter(p=>shopCh==='all'||p.ch===shopCh);const types=[...new Set(list.map(p=>p.type))];if(!types.includes(shopType))shopType='all';
 let items=list.filter(p=>shopType==='all'||p.type===shopType);
 if(sort==='low')items=[...items].sort((a,b)=>a.price-b.price);if(sort==='high')items=[...items].sort((a,b)=>b.price-a.price);
 const c=CH[shopCh];
 $('#shopKick').textContent=c?`${c.k} · ${c.n}`:'All channels · TX-001';$('#shopTitle').textContent=c?c.n:'Shop';$('#shopDesc').textContent=c?c.d:'Everything on the signal right now: apparel, wall pieces, wax and objects.';
 $('#shopTabs').innerHTML=['all','wear','wall','wax','objects'].map(k=>`<a href="#shop${k==='all'?'':'-'+k}" class="stab head" aria-current="${k===shopCh}">${k==='all'?'All':CH[k].n}<sup class="mono">${P.filter(p=>k==='all'||p.ch===k).length}</sup></a>`).join('');
 $('#shopTypes').innerHTML=['all',...types].map(t=>`<button class="chip-btn" aria-pressed="${t===shopType}" data-t="${t}">${t==='all'?'All types':t}</button>`).join('');
 $('#shopCount').textContent=`${items.length} ${items.length===1?'piece':'pieces'}`;
 $$('.vmode [data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===vmode));
 if(vmode==='index'){const g=$('#shopGrid');g.className='';g.innerHTML=`<ol class="tindex">${items.map(p=>`<li><a class="trow" href="#p-${p.id}" data-id="${p.id}"><span class="tn mono">${p.no}</span><span class="tt head">${p.n}</span><span class="tm2 mono">${p.type}${p.soon?' · Incoming':''}</span><span class="tp mono">${priceLabel(p)}</span><span class="tthumb">${face(p)}</span></a></li>`).join('')}</ol>`;bindPeek();$$('#shopTypes button').forEach(b=>b.onclick=()=>{shopType=b.dataset.t;renderShop()});return}
 $('#shopGrid').className='sgrid';
 $('#shopGrid').innerHTML=items.map(p=>`<div class="pwrap"><a class="pcard" href="#p-${p.id}" data-circle><div class="pimg${p.img?' photo':''}"><div class="pa">${face(p)}</div><i class="lead" aria-hidden="true"></i><div class="pb">${back(p)}</div><span class="pnum mono">${p.no}</span>${p.soon?'<span class="soon mono">Incoming</span>':''}</div>
  <div class="pmeta"><span class="roll"><span>${p.n}</span><span>${p.n}</span></span><span class="price mono">${priceLabel(p)}</span></div><span class="chip mono"><i style="--c:var(--muted)"></i>${p.type} · ${fmtLine(p)}</span></a>
  ${p.soon?'':`<button class="qadd" data-q="${p.id}" aria-label="Quick add ${p.n}">+</button>`}</div>`).join('');
 $$('#shopTypes button').forEach(b=>b.onclick=()=>{shopType=b.dataset.t;renderShop()});
 $$('.qadd').forEach(b=>b.onclick=e=>{e.preventDefault();const p=PI[b.dataset.q];if(p.ch==='wear'&&!p.sizes){location.hash='#p-'+p.id;return}const v=p.ch==='wear'?p.sizes[0]:defVariant(p);add(p,v,1,e)});
}
$('#shopSort').addEventListener('change',e=>{sort=e.target.value;renderShop()});
function defVariant(p){return p.cat==='poster'?'A3':p.cat==='flag'?'90 × 150 cm':p.cat==='sign'?'30 cm':p.cat==='mirror'?'40 × 40 cm':'12"'}
function variants(p){if(p.ch==='wear')return (p.sizes||SIZES).map(s=>({v:s,l:s,price:p.price}));
 if(p.cat==='poster')return ['A4','A3','A2','A1'].map(k=>({v:k,l:`${k} · ${Math.round(F[k].w)}×${Math.round(F[k].h)} cm`,price:F[k].p}));
 if(p.cat==='flag')return [{v:'90 × 150 cm',l:'90 × 150 cm',price:p.price},{v:'60 × 90 cm',l:'Mini · 60 × 90 cm',price:p.price-300}];
 return [{v:defVariant(p),l:defVariant(p),price:p.price}]}
let pv=null,pq=1,pimgI=0;
function renderProduct(id){const p=PI[id];if(!p){location.hash='#shop';return}
 const vs=variants(p);pv=p.ch==='wear'&&!p.sizes?null:vs.find(x=>x.v===(p.cat==='poster'?'A3':vs[0].v));pq=1;pimgI=0;
 const gal=p.img?[face(p),back(p),`<img src="${$('.slide').style.backgroundImage.slice(5,-2)}" alt="Lookbook">`]:[`<div class="flat big ${p.cat}">${p.art()}</div>`,mock(p),`<div class="detail ${p.cat}">${p.art()}</div>`];
 const glabels=p.img?['Product','On body','Lookbook']:['Design','On the wall','Detail'];
 const rec=P.filter(q=>q.ch===p.ch&&q.id!==p.id&&!q.soon).slice(0,4);
 const c=CH[p.ch];
 prodV.innerHTML=`<div class="sec pd">
  <nav class="crumb mono" aria-label="Breadcrumb"><a href="#shop">Shop</a><span>/</span><a href="#shop-${p.ch}">${c.n}</a><span>/</span><span>${p.type}</span></nav>
  <div class="pd-grid">
   <div class="gal"><div class="gal-main" id="galMain">${gal.map((g,i)=>`<div class="gslide${p.img?' photo':''}" data-i="${i}" ${i?'hidden':''}>${g}</div>`).join('')}<span class="pnum mono">${p.no} / ${String(P.length).padStart(3,'0')}</span></div>
    <div class="gal-thumbs" role="tablist">${gal.map((g,i)=>`<button class="gthumb${p.img?' photo':''}" role="tab" aria-selected="${i===0}" data-i="${i}"><span class="gt">${g}</span><span class="mono">${glabels[i]}</span></button>`).join('')}</div></div>
   <div class="info">
    <p class="kicker mono">${c.k} ${c.n} · ${p.tx||'TX-001'} · ${p.sku}</p>
    <h1 class="head pd-title">${p.n}</h1>
    <p class="pd-price"><b id="pdPrice">${INR(pv?pv.price:p.price)}</b>${p.soon?'<span class="soon mono">Incoming · TX-002</span>':''}</p>
    <p class="tax mono">Incl. of all taxes${p.soon?'':' · <b>₹50 off with UPI</b>'}</p>
    <p class="pd-lore">${p.lore}</p>
    ${p.soon?'':`<div class="opt"><div class="opt-h mono"><span>${p.ch==='wear'?'Size':p.cat==='poster'?'Size':'Format'}</span>${p.ch==='wear'&&!p.sizes?'<button class="link mono" id="sgBtn" aria-expanded="false">Size guide</button>':''}</div>
     <div class="opts" role="radiogroup" aria-label="Options">${vs.map(x=>`<button class="optb" role="radio" aria-checked="${pv&&pv.v===x.v}" data-v="${x.v}">${x.l}${p.ch!=='wear'&&vs.length>1?`<span class="mono">${INR(x.price)}</span>`:''}</button>`).join('')}</div>
     ${p.ch==='wear'&&!p.sizes?`<div class="sg" id="sg" hidden><table><thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead><tbody>${SIZES.map((s,i)=>`<tr><td>${s}</td><td>${56+i*3} cm</td><td>${70+i*2} cm</td></tr>`).join('')}</tbody></table></div>`:''}
     <p class="opt-err mono" id="optErr" role="alert"></p></div>
    <div class="buy"><div class="qty mono" aria-label="Quantity"><button id="qMinus" aria-label="Fewer">−</button><span id="qN">1</span><button id="qPlus" aria-label="More">+</button></div><button class="add" id="pdAdd">Add to bag <span>+</span></button></div>
    ${extras(p)}${p.art?`<button class="try mono" id="pdTry">Try it on your wall ↗</button>`:''}`}
    ${p.soon?`<form class="notify" id="notifyF" novalidate><label for="nEmail" class="mono">Get a heads-up when it lands</label><div><input id="nEmail" type="email" placeholder="Your email" autocomplete="email"><button type="submit">Notify me</button></div><p class="mono" id="nMsg" role="status"></p></form>`:''}
    <div class="acc">${[['Details',`<ul>${p.det.map(d=>`<li>${d}</li>`).join('')}</ul>`],['Shipping & returns','<p>Ships in 2–5 working days across India, tracked. Free shipping over ₹999. Cash on delivery available on most pincodes. Free 7-day size exchange on unworn apparel; posters ship rolled in a tube.</p>'],['The signal','<p>Every HypeCartel drop is a numbered transmission. This piece belongs to '+(p.tx||'TX-001')+', broadcast from 34.0522° N, 118.2437° W.</p>']].map(([h,b],i)=>`<details ${i===0?'open':''}><summary class="mono">${h}</summary>${b}</details>`).join('')}</div>
   </div>
  </div>
  ${rec.length?`<div class="rec"><div class="sec-h"><div><p class="kicker mono">${c.k} ${c.n}</p><h2 class="head">${p.ch==='wear'?'Complete the fit':'Complete the wall'}</h2></div><a class="mono link" href="#shop-${p.ch}">View all ${c.n} →</a></div><div class="sgrid">${rec.map(q=>`<div class="pwrap"><a class="pcard" href="#p-${q.id}" data-circle><div class="pimg${q.img?' photo':''}"><div class="pa">${face(q)}</div><i class="lead"></i><div class="pb">${back(q)}</div><span class="pnum mono">${q.no}</span></div><div class="pmeta"><span class="roll"><span>${q.n}</span><span>${q.n}</span></span><span class="price mono">${priceLabel(q)}</span></div></a></div>`).join('')}</div></div>`:''}
 </div>`;
 bindExtras(p);
 const setImg=i=>{pimgI=i;$$('#galMain .gslide').forEach(s=>s.hidden=+s.dataset.i!==i);$$('.gthumb').forEach(t=>t.setAttribute('aria-selected',+t.dataset.i===i))};
 $$('.gthumb').forEach(t=>t.onclick=()=>setImg(+t.dataset.i));
 {let sx=null;const gm=$('#galMain');gm.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});gm.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)setImg((pimgI+(dx<0?1:-1)+gal.length)%gal.length);sx=null},{passive:true})}
 [...prodV.querySelectorAll('.info>*')].forEach((el,i)=>el.style.setProperty('--i',i));
 sbuy(p);
 if(fine){const gm=$('#galMain');const L=document.createElement('div');L.className='lens';L.innerHTML='<div class="li"></div><i></i>';gm.appendChild(L);const Z=2.4,R=95;
  gm.addEventListener('pointerenter',()=>{const sl=gm.querySelector('.gslide:not([hidden])');if(!sl)return;const li=L.querySelector('.li');li.innerHTML=sl.innerHTML;const r=gm.getBoundingClientRect();li.style.width=r.width*Z+'px';li.style.height=r.height*Z+'px';L.classList.add('on');gm.classList.add('lensing')});
  gm.addEventListener('pointermove',e=>{const r=gm.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;L.style.left=(x-R)+'px';L.style.top=(y-R)+'px';const li=L.querySelector('.li');li.style.left=(-x*Z+R)+'px';li.style.top=(-y*Z+R)+'px'});
  gm.addEventListener('pointerleave',()=>{L.classList.remove('on');gm.classList.remove('lensing')});
  $$('.gthumb').forEach(t=>t.addEventListener('click',()=>{L.classList.remove('on')}))}
 $('#galMain').addEventListener('keydown',e=>{});
 prodV.querySelector('.gal').addEventListener('keydown',e=>{if(e.key==='ArrowRight')setImg((pimgI+1)%gal.length);if(e.key==='ArrowLeft')setImg((pimgI-1+gal.length)%gal.length)});
 $$('.optb').forEach(b=>b.onclick=()=>{pv=vs.find(x=>x.v===b.dataset.v);$$('.optb').forEach(x=>x.setAttribute('aria-checked',x===b));$('#pdPrice').textContent=INR(pv.price);if($('#sbP'))$('#sbP').textContent=INR(pv.price)+' · '+pv.v;$('#optErr').textContent=''});
 const sg=$('#sgBtn');if(sg)sg.onclick=()=>{const o=$('#sg').hidden;$('#sg').hidden=!o;sg.setAttribute('aria-expanded',o)};
 if($('#qMinus')){$('#qMinus').onclick=()=>{pq=Math.max(1,pq-1);$('#qN').textContent=pq};$('#qPlus').onclick=()=>{pq=Math.min(9,pq+1);$('#qN').textContent=pq};
  $('#pdAdd').onclick=e=>{if(!pv){$('#optErr').textContent='Pick a size first.';return}add(p,pv.v,pq,e,pv.price)}}
 const tr=$('#pdTry');if(tr)tr.onclick=()=>{location.hash='#wall';setTimeout(()=>{H.addToWall(p.id);hcScrollTo($('#wallCanvas'),false,-120)},450)};
 const nf=$('#notifyF');if(nf)nf.onsubmit=e=>{e.preventDefault();const v=$('#nEmail').value.trim();$('#nMsg').textContent=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?"You're on the list. We'll ping you when it lands.":'That email looks off. Check it and try again.'};
}

function extras(p){const fit=p.ch==='wear'&&!p.sizes?`<div class="fit"><p class="mono fit-h">Fit · Oversized</p><p>Cut big on purpose. If you're an M at H&amp;M or Zara, take S for a regular fit or M for the full boxy look.</p><div class="fsz"><label class="mono" for="fH">Height cm</label><input id="fH" type="number" inputmode="numeric" min="140" max="210" placeholder="175"><label class="mono" for="fW">Weight kg</label><input id="fW" type="number" inputmode="numeric" min="35" max="150" placeholder="70"><button class="chip-btn" id="fGo" type="button">Find my size</button></div><p class="mono fit-out" id="fOut" role="status"></p><a class="try mono" href="#fit-${p.id}">See it on a body in the Fit room ↗</a></div>`:'';
 return `${fit}<div class="pin"><label class="mono" for="pinIn">Check delivery &amp; COD</label><div class="pin-row"><input id="pinIn" inputmode="numeric" maxlength="6" placeholder="Enter pincode" autocomplete="postal-code"><button id="pinGo" type="button">Check</button></div><div class="pin-out mono" id="pinOut" role="status"></div></div>
 <ul class="trust mono"><li>Free shipping over ₹999</li><li>7-day size exchange</li><li>Cash on delivery</li><li>UPI · Cards · Netbanking</li></ul>
 <a class="wa mono" href="https://wa.me/" target="_blank" rel="noopener">Questions? Chat with us on WhatsApp ↗</a>`}
const METRO=['11','12','20','30','38','40','41','50','56','60','68','70'];
function checkPin(v){if(!/^[1-9]\d{5}$/.test(v))return null;const z=v.slice(0,2);const days=METRO.includes(z)?2:(+z>=78?6:4);const d=new Date();let n=0;while(n<days){d.setDate(d.getDate()+1);if(d.getDay()!==0)n++}
 return {date:d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}),cod:!(+z>=78&&+z<=79),fast:days===2}}
function bindExtras(p){const out=$('#pinOut'),inp=$('#pinIn');if(!inp)return;
 const run=()=>{const v=inp.value.trim();const r=checkPin(v);if(!r){out.innerHTML='<span class="no">Enter a valid 6-digit pincode.</span>';return}store.set('hc-pin',v);
  out.innerHTML=`<span class="ok">Delivers by ${r.date} to ${v}${r.fast?' · Express':''}</span><span class="${r.cod?'ok':'no'}">${r.cod?'Cash on delivery available':'Prepaid only for this pincode'}</span>`};
 $('#pinGo').onclick=run;inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});inp.addEventListener('input',()=>{inp.value=inp.value.replace(/\D/g,'').slice(0,6);if(inp.value.length===6)run()});
 const saved=store.get('hc-pin');if(saved){inp.value=saved;run()}
 const fg=$('#fGo');if(fg)fg.onclick=()=>{const h=+$('#fH').value,w=+$('#fW').value;if(!(h>=140&&h<=210&&w>=35&&w<=150)){$('#fOut').textContent='Add your height (140–210 cm) and weight (35–150 kg).';return}
  const sc=w+(h-170)*.45;const sz=sc<58?'S':sc<68?'M':sc<80?'L':sc<92?'XL':'XXL';$('#fOut').textContent=`We'd go ${sz} for the intended oversized fit. Selected it for you.`;const b=$(`.optb[data-v="${sz}"]`);if(b)b.click()}}


let sbIO=null;
function sbuy(p){const bar=$('#sbuy');if(sbIO){sbIO.disconnect();sbIO=null}bar.classList.remove('on');if(!p||p.soon||!$('#pdAdd'))return;
 $('#sbN').textContent=p.n;$('#sbP').textContent=pv?INR(pv.price)+' · '+pv.v:INR(p.price)+' · pick a size';
 sbIO=new IntersectionObserver(([en])=>bar.classList.toggle('on',!en.isIntersecting&&en.boundingClientRect.top<0&&!prodV.hidden));sbIO.observe($('#pdAdd'))}
$('#sbAdd').addEventListener('click',e=>{const b=$('#pdAdd');if(!b)return;if(!pv){hcScrollTo($('.opt'));$('#optErr').textContent='Pick a size first.';return}b.click()});

function add(p,v,q,e,price){const pr=price??(variants(p).find(x=>x.v===v)||{price:p.price}).price;
  addToBag(p.n,e.clientX,e.clientY,{name:p.n,variant:v,price:pr,qty:q,id:p.id,flown:true})}


$$('.vmode [data-m]').forEach(b=>b.addEventListener('click',()=>{vmode=b.dataset.m;store.set('hc-mode',vmode);renderShop();[...shopV.querySelectorAll('.pwrap,.tindex li')].forEach((el,i)=>el.style.setProperty('--i',Math.min(i,12)));enter(shopV)}));
/* typographic index: image peek follows cursor */
const peek=document.createElement('div');peek.className='tpeek';peek.setAttribute('aria-hidden','true');document.body.appendChild(peek);
let pk={x:0,y:0,tx:0,ty:0,on:false,raf:0};
function peekLoop(){pk.x+=(pk.tx-pk.x)*.18;pk.y+=(pk.ty-pk.y)*.18;const r=Math.max(-12,Math.min(12,(pk.tx-pk.x)*.12));peek.style.transform=`translate(${pk.x}px,${pk.y}px) translate(-50%,-50%) rotate(${r}deg)`;if(pk.on||Math.abs(pk.tx-pk.x)>.5)pk.raf=requestAnimationFrame(peekLoop);else pk.raf=0}
function bindPeek(){if(!fine)return;$$('.trow').forEach(r=>{r.addEventListener('pointerenter',e=>{const p=PI[r.dataset.id];peek.innerHTML=face(p);pk.on=true;if(!peek.classList.contains('on')){pk.x=pk.tx=e.clientX+150;pk.y=pk.ty=e.clientY}peek.classList.add('on');if(!pk.raf)pk.raf=requestAnimationFrame(peekLoop)});
 r.addEventListener('pointermove',e=>{pk.tx=e.clientX+150;pk.ty=e.clientY});r.addEventListener('pointerleave',()=>{pk.on=false;peek.classList.remove('on')})})}
addEventListener('hashchange',()=>{pk.on=false;peek.classList.remove('on')});

/* archive: infinite draggable canvas */
const arc=document.createElement('div');arc.className='arc';arc.hidden=true;arc.setAttribute('role','dialog');arc.setAttribute('aria-label','Archive');
arc.innerHTML=`<div class="arc-bar mono"><span><i class="onair"></i><b>Archive</b> · every piece and frame from TX-001</span><button class="chip-btn" id="arcClose">Close ×</button></div><div class="arc-stage" id="arcStage" data-lenis-prevent></div><p class="arc-hint mono" id="arcHint">Drag, scroll or swipe · tap a piece to open it</p>`;
document.body.appendChild(arc);
let arcOn=false,arcRaf=0,lastHash='';
const lbImgs=()=>[...$$('.slide')].map(s=>(s.style.backgroundImage.match(/url\("?(.*?)"?\)$/)||[])[1]).concat(P.filter(p=>p.alt).map(p=>p.alt)).filter(Boolean);
function openArc(){if(arcOn)return;arcOn=true;arc.hidden=false;if(window.HCL)HCL.stop();document.body.style.overflow='hidden';requestAnimationFrame(()=>arc.classList.add('in'));
 const st=$('#arcStage');const mob=innerWidth<900,CELL=mob?170:290,COLS=8,ROWS=mob?7:6,BW=COLS*CELL,BH=ROWS*CELL;
 const prods=P.filter(p=>!p.soon),lbs=lbImgs();let pi=0,li=0;const tiles=[];
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const isLb=(r*3+c*5)%7===0&&lbs.length;const w=CELL*(isLb?.82:.5+((r*7+c*3)%5)*.07),h=w*1.25;
  const x=c*CELL+(CELL-w)/2+((r%2)?CELL*.25:0)+(((c*13+r*7)%9)-4)*4,y=r*CELL+(CELL-h)/2+(((c*5+r*11)%9)-4)*5;
  const el=document.createElement(isLb?'div':'a');el.className='atile'+(isLb?' lb':'');el.style.width=w+'px';el.style.height=h+'px';el.style.setProperty('--d',(Math.random()*.5).toFixed(2)+'s');
  if(isLb){el.innerHTML=`<div class="pimg photo"><div class="pa"><img src="${lbs[li++%lbs.length]}" alt="" draggable="false"></div></div><span class="cap mono">Lookbook · TX-001</span>`}
  else{const p=prods[pi++%prods.length];el.href='#p-'+p.id;el.innerHTML=`<div class="pimg${p.img?' photo':''}"><div class="pa">${p.img?`<img src="${p.img}" alt="${p.n}" draggable="false">`:face(p)}</div></div><span class="cap mono">${p.no} · ${p.n} · ${priceLabel(p)}</span>`}
  st.appendChild(el);tiles.push({el,x,y})}
 let ox=-(BW-innerWidth)/2,oy=-(BH-innerHeight)/2,vx=reduce?0:-1.2,vy=reduce?0:-.6,drag=null,moved=0;
 const mod=(a,b)=>((a%b)+b)%b;
 st.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,ox,oy,t:performance.now()};moved=0;vx=vy=0;st.setPointerCapture(e.pointerId);st.classList.add('drag');$('#arcHint').classList.add('off')};
 st.onpointermove=e=>{if(!drag)return;const nx=drag.ox+(e.clientX-drag.x),ny=drag.oy+(e.clientY-drag.y);vx=nx-ox;vy=ny-oy;ox=nx;oy=ny;moved=Math.max(moved,Math.hypot(e.clientX-drag.x,e.clientY-drag.y))};
 st.onpointerup=st.onpointercancel=()=>{drag=null;st.classList.remove('drag');window.__arcDrag=moved>6;setTimeout(()=>window.__arcDrag=false,60)};
 st.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation()}},true);
 st.onwheel=e=>{e.preventDefault();vx-=e.deltaX*.08;vy-=e.deltaY*.08;$('#arcHint').classList.add('off')};
 (function loop(){if(!arcOn)return;if(!drag){ox+=vx;oy+=vy;vx*=.95;vy*=.95;if(!reduce&&Math.abs(vx)<.15&&Math.abs(vy)<.15){vx+=(-.25-vx)*.02;vy+=(-.12-vy)*.02}}
  const tilt=Math.max(-8,Math.min(8,vx*.35)),sk=Math.max(-6,Math.min(6,vy*.25));
  for(const t of tiles){const X=mod(t.x+ox,BW)-CELL,Y=mod(t.y+oy,BH)-CELL;t.el.style.transform=`translate3d(${X}px,${Y}px,0) rotate(${tilt}deg) skewY(${sk*.3}deg)`}
  arcRaf=requestAnimationFrame(loop)})()}
function closeArc(){if(!arcOn)return;arcOn=false;cancelAnimationFrame(arcRaf);arc.classList.remove('in');document.body.style.overflow='';if(window.HCL)HCL.start();setTimeout(()=>{if(!arcOn){arc.hidden=true;$('#arcStage').innerHTML='';$('#arcHint').classList.remove('off')}},350)}
$('#arcClose').onclick=()=>{location.hash=lastHash&&lastHash!=='archive'?'#'+lastHash:'#shop'};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&arcOn)$('#arcClose').click()});

/* fit room */
const BUILD={slim:{sh:.92,ch:.9,wa:.88,hi:.92,n:'Slim'},regular:{sh:1,ch:1,wa:1,hi:1,n:'Regular'},athletic:{sh:1.12,ch:1.08,wa:.98,hi:1,n:'Athletic'},broad:{sh:1.12,ch:1.18,wa:1.2,hi:1.12,n:'Broad'}};
const FS=['S','M','L','XL','XXL'];
const fit={h:+(store.get('hc-h')||175),b:store.get('hc-b')||'regular',top:'hoodie',i:1,pants:true,cap:true};
function fitCalc(){const s=fit.h/175,bf=BUILD[fit.b],body=48*bf.ch*Math.sqrt(s),p2p=(fit.top==='tee'?53:56)+3*fit.i,ease=p2p-body,L=(fit.top==='tee'?72:70)+2*fit.i;
 const lab=ease<3?'Tight':ease<8?'Regular':ease<15?'Oversized (as designed)':'Too big';const hem=146*s-L-80*s;
 const len=hem>8?'ends at the hip':hem>0?'ends at the low hip':hem>-8?'covers the seat':'runs long, to the upper thigh';
 let rec=FS.findIndex((_,i)=>((fit.top==='tee'?53:56)+3*i)-body>=9);if(rec<0)rec=4;return {s,bf,body,p2p,ease,lab,len,rec,L}}
function fitSVG(){const c=fitCalc(),s=c.s,bf=c.bf,H=fit.h,Y=y=>205-y,i=fit.i;
 const SW=23*bf.sh,CW=18*bf.ch,WW=15*bf.wa,HW=18*bf.hi,shY=146*s,chY=132*s,waY=104*s,hiY=90*s,crY=80*s,knY=48*s,anY=6*s;
 let g='';for(let cm=0;cm<=200;cm+=10)g+=`<path d="M-75 ${Y(cm)}h${cm%50?3:6}" stroke="#9b968c" stroke-width=".4"/>${cm%50===0&&cm?`<text x="-67.5" y="${Y(cm)+1.2}" style="font:3px JetBrains Mono,monospace" fill="#8a857b">${cm}</text>`:''}`;
 g+=`<path d="M-75 ${Y(H)}h150" stroke="#b5b0a6" stroke-width=".3" stroke-dasharray="1.5 1.5"/><text x="73" y="${Y(H)-1.2}" text-anchor="end" style="font:3.2px JetBrains Mono,monospace" fill="#3a3834">${H} CM</text><path d="M-75 ${Y(0)}h150" stroke="#8a857b" stroke-width=".5"/>`;
 const sk='#cbc4b6',sk2='#bdb6a8';
 g+=`<g fill="${sk2}"><path d="M${-HW} ${Y(hiY)}L${-HW*.72} ${Y(knY)}L${-HW*.46} ${Y(anY)}L-2.5 ${Y(anY)}L-3 ${Y(knY)}L-1 ${Y(crY)}Z"/><path d="M${HW} ${Y(hiY)}L${HW*.72} ${Y(knY)}L${HW*.46} ${Y(anY)}L2.5 ${Y(anY)}L3 ${Y(knY)}L1 ${Y(crY)}Z"/><ellipse cx="${-HW*.36}" cy="${Y(anY*.4)}" rx="6" ry="2.6"/><ellipse cx="${HW*.36}" cy="${Y(anY*.4)}" rx="6" ry="2.6"/></g>`;
 g+=`<g stroke="${sk2}" stroke-width="${8*bf.ch}" stroke-linecap="round" fill="none"><path d="M${-SW+2} ${Y(shY-3)}L${-SW-5} ${Y(waY)}L${-SW-3} ${Y(crY+6)}"/><path d="M${SW-2} ${Y(shY-3)}L${SW+5} ${Y(waY)}L${SW+3} ${Y(crY+6)}"/></g>`;
 g+=`<path fill="${sk}" d="M${-SW} ${Y(shY)}Q0 ${Y(shY+5)} ${SW} ${Y(shY)}L${CW} ${Y(chY)}L${WW} ${Y(waY)}L${HW} ${Y(hiY)}L${HW*.95} ${Y(crY)}L${-HW*.95} ${Y(crY)}L${-HW} ${Y(hiY)}L${-WW} ${Y(waY)}L${-CW} ${Y(chY)}Z" stroke="${sk}" stroke-width="3" stroke-linejoin="round"/>`;
 const img=(id,w,h,x,top)=>{const p=PI[id];return p&&p.img?`<image class="g" href="${p.img}" x="${x-w/2}" y="${Y(top)}" width="${w}" height="${h}" preserveAspectRatio="none"/>`:''};
 if(fit.pants){const G=waY+2-anY,ih=G/.9,iw=ih*.771*bf.hi*(1+.035*(i-1));g+=img('pants',iw,ih,0,waY+2+ih*.05)}
 if(fit.top!=='none'){const tee=fit.top==='tee',G=c.L+(tee?4:24),ih=G/.86,iw=ih*.8*(c.p2p/(tee?56:59))*(.94+.06*bf.sh);g+=img(tee?'tee':'hoodie',iw,ih,0,shY+(tee?4:24)+ih*.07)}
 g+=`<rect x="-4.6" y="${Y(H-19*s)}" width="9.2" height="${(H-19*s-shY+2)}" fill="${sk}"/><ellipse cx="0" cy="${Y(H-11.5*s)}" rx="9.4" ry="11.4" fill="${sk}"/>`;
 if(fit.cap){const w=27,h=w/.814;g+=img('cap',w,h,0,H+7)}
 return {g,c}}
function drawFit(){const {g,c}=fitSVG();$('#frSvg').innerHTML=g;$('#frHv').textContent=fit.h+' cm';
 $('#frRead').innerHTML=`<span>${BUILD[fit.b].n} · ${fit.h} cm</span><span>${fit.top==='none'?'':(fit.top==='tee'?'Tee':'Hoodie')+' · '+FS[fit.i]}</span>`;
 const m=Math.max(2,Math.min(98,(c.ease+2)/22*100));$('#frMeter').style.setProperty('--m',m+'%');
 $('#frNote').innerHTML=fit.top==='none'?'Pick a top to see the fit.':`${FS[fit.i]} sits <b>${c.lab.toLowerCase()}</b> on you and ${c.len}. ${fit.i===c.rec?'That\'s our pick for you.':`For the intended boxy look we'd go <b>${FS[c.rec]}</b>.`}`;
 $$('#frSize .optb').forEach(b=>b.setAttribute('aria-checked',+b.dataset.i===fit.i));$$('#frBuild .optb').forEach(b=>b.setAttribute('aria-checked',b.dataset.b===fit.b));$$('#frTop .optb').forEach(b=>b.setAttribute('aria-checked',b.dataset.t===fit.top));
 $$('#frAlso .optb').forEach(b=>b.setAttribute('aria-checked',!!fit[b.dataset.k]));
 const items=fitItems();$('#frTot').textContent=INR(items.reduce((a,x)=>a+x.price,0));$('#frItems').textContent=items.map(x=>x.name.split(' ').slice(-1)[0]+(x.variant&&x.variant!=='One size'?' '+x.variant:'')).join(' · ')||'Nothing selected';$('#frAdd').disabled=!items.length}
function fitItems(){const o=[];if(fit.top!=='none'){const p=PI[fit.top];o.push({name:p.n,variant:FS[fit.i],price:p.price,id:p.id})}if(fit.pants)o.push({name:PI.pants.n,variant:FS[fit.i],price:PI.pants.price,id:'pants'});if(fit.cap)o.push({name:PI.cap.n,variant:'One size',price:PI.cap.price,id:'cap'});return o}
function renderFit(id){if(id==='tee'||id==='hoodie')fit.top=id;if(id==='pants')fit.pants=true;if(id==='cap')fit.cap=true;fit.i=fitCalc().rec;
 fitV.innerHTML=`<div class="sec"><div class="sec-h"><div><p class="kicker mono">CH.01 Wear · Fit room</p><h1 class="head" style="margin:0;font-size:clamp(48px,8vw,120px)">Fit room</h1></div><p>Set your height and build, pick a size, and see how the TX-001 pieces sit before you buy. A guide, not a tailor: real fit varies a little.</p></div>
 <div class="fr-grid"><div class="fr-stage"><svg id="frSvg" viewBox="-75 -4 150 212" role="img" aria-label="Mannequin wearing your selected pieces"></svg><div class="fr-read mono" id="frRead"></div></div>
 <div class="fr-ctl">
  <div><div class="opt-h mono"><span>Height</span><b id="frHv"></b></div><input type="range" id="frH" min="150" max="200" step="1" value="${fit.h}" aria-label="Height in centimetres"></div>
  <div><div class="opt-h mono"><span>Build</span></div><div class="opts" id="frBuild" role="radiogroup" aria-label="Build">${Object.entries(BUILD).map(([k,v])=>`<button class="optb" role="radio" data-b="${k}">${v.n}</button>`).join('')}</div></div>
  <div><div class="opt-h mono"><span>Top</span></div><div class="opts" id="frTop" role="radiogroup" aria-label="Top"><button class="optb" role="radio" data-t="hoodie">Core Hoodie</button><button class="optb" role="radio" data-t="tee">Static Tee</button><button class="optb" role="radio" data-t="none">None</button></div></div>
  <div><div class="opt-h mono"><span>Size</span><button class="link mono" id="frRec">Use our pick</button></div><div class="opts" id="frSize" role="radiogroup" aria-label="Size">${FS.map((x,i)=>`<button class="optb" role="radio" data-i="${i}">${x}</button>`).join('')}</div></div>
  <div class="meter"><div class="opt-h mono" style="margin:0"><span>Fit</span></div><div class="bar" id="frMeter"><i></i></div><div class="lbl mono"><span>Tight</span><span>Regular</span><span>Oversized</span><span>Too big</span></div></div>
  <p class="frnote" id="frNote"></p>
  <div><div class="opt-h mono"><span>Complete the fit</span></div><div class="opts" id="frAlso"><button class="optb" data-k="pants">Ops Cargo Pant</button><button class="optb" data-k="cap">Signal Cap</button></div></div>
  <div class="fr-buy"><div class="row"><span class="mono" id="frItems" style="color:var(--muted)"></span><b id="frTot"></b></div><button class="add" id="frAdd">Add the fit to bag <span>+</span></button></div>
 </div></div></div>`;
 $('#frH').oninput=e=>{fit.h=+e.target.value;store.set('hc-h',fit.h);drawFit()};
 $$('#frBuild .optb').forEach(b=>b.onclick=()=>{fit.b=b.dataset.b;store.set('hc-b',fit.b);drawFit()});
 $$('#frTop .optb').forEach(b=>b.onclick=()=>{fit.top=b.dataset.t;drawFit()});
 $$('#frSize .optb').forEach(b=>b.onclick=()=>{fit.i=+b.dataset.i;drawFit()});
 $$('#frAlso .optb').forEach(b=>b.onclick=()=>{fit[b.dataset.k]=!fit[b.dataset.k];drawFit()});
 $('#frRec').onclick=()=>{fit.i=fitCalc().rec;drawFit()};
 $('#frAdd').onclick=e=>{const it=fitItems();if(!it.length)return;it.slice(0,-1).forEach(x=>bagPush(x));const l=it[it.length-1];addToBag(it.length>1?'The fit':l.name,e.clientX,e.clientY,l)};
 [...fitV.querySelectorAll('.fr-ctl>*')].forEach((el,i)=>el.style.setProperty('--i',i));
 drawFit()}


/* ===== checkout (Razorpay + Qikink via /api) ===== */
const coV=$('#checkoutView'),ordV=$('#orderView');
let coMethod='prepaid',coStatus=null,coBusy=false;
async function api(path,body){let r;try{r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}catch(e){throw Object.assign(new Error('Could not reach the checkout server.'),{offline:true})}
 const j=await r.json().catch(()=>null);if(!j)throw Object.assign(new Error('Checkout server is not running.'),{offline:true});if(!r.ok)throw Object.assign(new Error(j.error||'Request failed'),{data:j,status:r.status});return j}
const cartPayload=()=>BAG.map(b=>b.pieces?{kit:true,layout:b.layout,qty:b.qty,pieces:b.pieces}:{id:b.id,variant:b.variant,qty:b.qty,name:b.name});
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function lineThumb(b){const p=PI[b.id];if(p)return p.img?`<img src="${p.img}" alt="">`:`<div class="flat ${p.cat}">${p.art()}</div>`;return '<div class="flat wallk mono">WALL<br>KIT</div>'}
function localQuote(){const sub=BAG.reduce((a,b)=>a+b.price*b.qty,0),ship=sub>=999||!sub?0:79,pre=coMethod==='prepaid'?Math.min(50,sub):0;return {subtotal:sub,kitSavings:0,shipping:ship,prepaidDiscount:pre,total:Math.max(0,sub+ship-pre),estimate:true}}
function sumRows(q){return `<div><span>Subtotal</span><span>${INR(q.subtotal+(q.kitSavings||0)*0)}</span></div>${q.kitSavings?`<div class="save"><span>Wall kit savings</span><span>−${INR(q.kitSavings)}</span></div>`:''}<div><span>Shipping</span><span>${q.shipping?INR(q.shipping):'Free'}</span></div>${q.prepaidDiscount?`<div class="save"><span>Pay online</span><span>−${INR(q.prepaidDiscount)}</span></div>`:''}<div class="tot"><span>Total${q.estimate?' (estimate)':''}</span><b>${INR(q.total)}</b></div>`}
async function refreshQuote(){if(!$('#coRows'))return;let q;try{q=await api('quote',{cart:cartPayload(),method:coMethod})}catch(e){q=localQuote();if(!e.offline){$('#coErr').textContent=e.message}}
 $('#coRows').innerHTML=sumRows(q);$('#coPay').innerHTML=(coMethod==='cod'?`Place order · ${INR(q.total)}`:`Pay ${INR(q.total)}`)+' <span>→</span>'}
function addrSaved(){try{return JSON.parse(store.get('hc-addr')||'{}')}catch(e){return {}}}
async function renderCheckout(){
 if(!BAG.length){coV.innerHTML=`<div class="sec"><div class="co-empty"><p class="kicker mono">Checkout</p><h1 class="head" style="margin:0;font-size:clamp(40px,7vw,90px)">Your bag is empty</h1><a class="add" style="width:auto;padding:14px 18px;gap:20px" href="#shop">Browse the shop <span>→</span></a></div></div>`;return}
 const a=addrSaved();a.zip=a.zip||store.get('hc-pin')||'';
 coV.innerHTML=`<div class="sec"><nav class="crumb mono" aria-label="Breadcrumb"><a href="#shop">Shop</a><span>/</span><span>Checkout</span></nav>
 <div class="co-grid"><form class="co-form" id="coForm" novalidate>
  <h1 class="head">Checkout</h1><p class="co-mode mono" id="coMode" hidden></p>
  <fieldset><legend class="mono"><b>01</b> · Contact</legend>
   <div class="fld"><label for="coPhone">Mobile</label><input id="coPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" placeholder="10-digit number" value="${esc(a.phone)}" required><span class="hint">For delivery updates and the courier</span></div>
   <div class="fld"><label for="coEmail">Email</label><input id="coEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" value="${esc(a.email)}" required><span class="hint">Order confirmation goes here</span></div>
  </fieldset>
  <fieldset><legend class="mono"><b>02</b> · Ship to</legend>
   <div class="fld"><label for="coFirst">First name</label><input id="coFirst" name="first_name" autocomplete="given-name" value="${esc(a.first_name)}" required></div>
   <div class="fld"><label for="coLast">Last name</label><input id="coLast" name="last_name" autocomplete="family-name" value="${esc(a.last_name)}"></div>
   <div class="fld full"><label for="coA1">Address</label><input id="coA1" name="address1" autocomplete="address-line1" placeholder="House no., building, street" value="${esc(a.address1)}" required></div>
   <div class="fld full"><label for="coA2">Area, landmark (optional)</label><input id="coA2" name="address2" autocomplete="address-line2" value="${esc(a.address2)}"></div>
   <div class="fld"><label for="coZip">Pincode</label><input id="coZip" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="6" value="${esc(a.zip)}" required><span class="hint" id="coZipHint"></span></div>
   <div class="fld"><label for="coCity">City</label><input id="coCity" name="city" autocomplete="address-level2" value="${esc(a.city)}" required></div>
   <div class="fld full"><label for="coState">State</label><select id="coState" name="province" autocomplete="address-level1" required><option value="">Select state</option></select></div>
  </fieldset>
  <fieldset><legend class="mono"><b>03</b> · Payment</legend><div class="pay-opts" role="radiogroup">
   <label class="pay-opt" id="poPre"><input type="radio" name="pm" value="prepaid" ${coMethod==='prepaid'?'checked':''}><div><b>Pay online</b><span>UPI, GPay, PhonePe, cards, netbanking · via Razorpay</span></div><em>Save ₹50</em></label>
   <label class="pay-opt" id="poCod"><input type="radio" name="pm" value="cod" ${coMethod==='cod'?'checked':''}><div><b>Cash on delivery</b><span>Pay the courier in cash or UPI at your door</span></div></label>
  </div></fieldset>
  <p class="co-err mono" id="coErr" role="alert"></p>
  <button class="add co-btn" id="coPay" type="submit">Pay <span>→</span></button>
  <p class="co-fine">Every piece is printed to order by our partner and ships in 3–7 working days, tracked. Prices include GST.</p>
 </form>
 <aside class="co-sum" aria-label="Order summary"><h2 class="head">Your bag · ${bagN}</h2><ul class="co-lines">${BAG.map(b=>`<li><div class="th">${lineThumb(b)}</div><div><b>${esc(b.name)}</b><span>${esc(b.variant||'')} · Qty ${b.qty}</span></div><span class="mono">${INR(b.price*b.qty)}</span></li>`).join('')}</ul><div class="co-rows" id="coRows">${sumRows(localQuote())}</div></aside></div></div>`;
 const f=$('#coForm');
 $$('input[name=pm]').forEach(r=>r.onchange=()=>{coMethod=r.value;refreshQuote()});
 $('#coPhone').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,10)};
 const zip=$('#coZip');zip.oninput=()=>{zip.value=zip.value.replace(/\D/g,'').slice(0,6);if(zip.value.length===6)pinLookup(zip.value)};
 f.onsubmit=e=>{e.preventDefault();placeOrder()};
 // server status + states
 let st=null;try{st=await api('status')}catch(e){}
 coStatus=st;const sel=$('#coState');const states=(st&&st.states)||['Andhra Pradesh','Assam','Bihar','Delhi','Goa','Gujarat','Haryana','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal'];
 sel.insertAdjacentHTML('beforeend',states.map(s=>`<option${s===a.province?' selected':''}>${esc(s)}</option>`).join(''));
 const m=$('#coMode');m.hidden=false;
 if(!st){m.classList.add('off');m.textContent='Checkout server is not running. Start it with npm run dev';$('#coPay').disabled=true}
 else{const test=st.qikink.mode!=='live'||st.razorpay.mode!=='live';const qk=!st.qikink.configured?'Qikink keys missing':st.qikink.connected?`Qikink ${st.qikink.mode} connected`:`Qikink ${st.qikink.mode}: keys rejected`;if(st.qikink.configured&&!st.qikink.connected){m.classList.add('off')}m.textContent=test?`Test mode · ${qk} · Razorpay ${st.razorpay.configured?st.razorpay.mode:'not set up'}`:'';m.hidden=!test&&st.qikink.connected;
  if(!st.razorpay.configured){$('#poPre').classList.add('disabled');if(coMethod==='prepaid'){coMethod='cod';$('#poCod input').checked=true}}
  if(!st.cod){$('#poCod').classList.add('disabled');if(coMethod==='cod'){coMethod='prepaid';$('#poPre input').checked=true}}}
 if(zip.value.length===6&&!$('#coCity').value)pinLookup(zip.value);
 refreshQuote()}
// India Post lookup fills city and state. Optional: ignored if it fails.
async function pinLookup(pin){const h=$('#coZipHint');h.textContent='Looking up…';try{const r=await fetch('https://api.postalpincode.in/pincode/'+pin);const j=await r.json();const po=j&&j[0]&&j[0].PostOffice&&j[0].PostOffice[0];
 if(!po){h.textContent='Pincode not found. Check it.';return}const city=$('#coCity');if(!city.value)city.value=po.District;const sel=$('#coState');const opt=[...sel.options].find(o=>o.value.toLowerCase()===String(po.State).toLowerCase());if(opt)sel.value=opt.value;h.textContent=`${po.District}, ${po.State}`}catch(e){h.textContent=''}}
function formAddress(){const g=id=>($('#'+id)||{}).value||'';return {phone:g('coPhone'),email:g('coEmail'),first_name:g('coFirst'),last_name:g('coLast'),address1:g('coA1'),address2:g('coA2'),zip:g('coZip'),city:g('coCity'),province:g('coState')}}
function markBad(){const a=formAddress();const rules={coPhone:/^[6-9]\d{9}$/.test(a.phone),coEmail:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email),coFirst:!!a.first_name.trim(),coA1:a.address1.trim().length>=5,coZip:/^[1-9]\d{5}$/.test(a.zip),coCity:!!a.city.trim(),coState:!!a.province};
 let first=null;for(const[id,ok]of Object.entries(rules)){$('#'+id).closest('.fld').classList.toggle('bad',!ok);if(!ok&&!first)first=id}return first}
function loadRazorpay(){return new Promise((res,rej)=>{if(window.Razorpay)return res();const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=res;s.onerror=()=>rej(new Error('Could not load Razorpay. Check your connection.'));document.head.appendChild(s)})}
function busy(on,label){coBusy=on;const b=$('#coPay');if(!b)return;b.disabled=on;if(label)b.innerHTML=label}
async function placeOrder(){if(coBusy)return;const err=$('#coErr');err.textContent='';const bad=markBad();if(bad){err.textContent='Please fill the highlighted fields.';$('#'+bad).focus();return}
 const address=formAddress();store.set('hc-addr',JSON.stringify(address));busy(true,'Placing order…');
 try{const r=await api('checkout',{cart:cartPayload(),address,method:coMethod});
  if(r.status==='placed')return done(r);
  await loadRazorpay();busy(true,'Waiting for payment…');
  const rz=new Razorpay({key:r.razorpay.key,amount:r.razorpay.amount,currency:r.razorpay.currency,order_id:r.razorpay.order_id,name:'HypeCartel',description:`Order ${r.order_number}`,prefill:r.prefill,notes:{order_number:r.order_number},theme:{color:'#FFD100'},
   handler:async resp=>{busy(true,'Confirming payment…');try{const c=await api('confirm',{token:r.token,...resp});done(c)}catch(e){err.textContent=e.message;busy(false);refreshQuote()}},
   modal:{ondismiss:()=>{if(coBusy){err.textContent='Payment cancelled. Your bag is still here.';busy(false);refreshQuote()}}}});
  rz.on('payment.failed',resp=>{err.textContent=(resp.error&&resp.error.description)||'Payment failed. Try another method.'});
  rz.open()}
 catch(e){err.textContent=e.message;if(e.data&&e.data.fields)markBad();busy(false);refreshQuote()}}
function done(r){const lines=BAG.map(b=>({name:b.name,variant:b.variant,qty:b.qty,price:b.price,id:b.id}));let list=[];try{list=JSON.parse(store.get('hc-orders')||'[]')}catch(e){}
 list.unshift({ref:r.order_number,total:r.total,method:r.method,date:new Date().toISOString(),lines});store.set('hc-orders',JSON.stringify(list.slice(0,20)));
 BAG.length=0;syncBag();busy(false);location.hash='#order-'+r.order_number}
async function renderOrder(ref){let saved=null;try{saved=(JSON.parse(store.get('hc-orders')||'[]')).find(o=>o.ref===ref)}catch(e){}
 const STEPS=[['placed','Order placed'],['printing','Printing'],['shipped','Shipped'],['delivered','Delivered']];
 ordV.innerHTML=`<div class="sec"><div class="ord"><p class="kicker mono"><i class="onair"></i>Transmission received</p><h1 class="head">Order placed</h1>
  <p class="ref mono">Order <b>${esc(ref)}</b>${saved?` · ${INR(saved.total)} · ${saved.method==='cod'?'Cash on delivery':'Paid online'}`:''}</p>
  <ol class="steps" id="ordSteps">${STEPS.map(([k,l],i)=>`<li class="${i===0?'now':''}" data-k="${k}"><i></i><span class="mono">${l}</span></li>`).join('')}</ol>
  <div class="ord-box" id="ordTrack"><div class="row"><span class="mono">Status</span><b id="ordStatus">Checking…</b></div></div>
  ${saved?`<div class="ord-box">${saved.lines.map(l=>`<div class="row"><span>${esc(l.name)} · ${esc(l.variant||'')} × ${l.qty}</span><b>${INR(l.price*l.qty)}</b></div>`).join('')}</div>`:''}
  <p style="color:var(--muted);margin:0">Your pieces are printed to order and usually ship in 3–7 working days. Keep this page: it updates as your order moves.</p>
  <div class="ord-acts"><button class="chip-btn" id="ordRefresh">Refresh status</button><a class="add" style="width:auto;padding:13px 18px;gap:20px" href="#shop">Keep shopping <span>→</span></a></div></div></div>`;
 const load=async()=>{const box=$('#ordStatus');box.textContent='Checking…';try{const t=await api('track?ref='+encodeURIComponent(ref));
  if(!t.found){box.textContent=t.message;return}
  box.textContent=t.status;const idx=STEPS.findIndex(s=>s[0]===t.stage);$$('#ordSteps li').forEach((li,i)=>{li.className=idx<0?'':i<idx?'done':i===idx?'now':''});
  const tb=$('#ordTrack');tb.querySelectorAll('.extra').forEach(n=>n.remove());
  if(t.courier||t.awb)tb.insertAdjacentHTML('beforeend',`<div class="row extra"><span class="mono">Courier</span><b>${esc(t.courier||'')} ${t.awb?'· AWB '+esc(t.awb):''}</b></div>`);
  if(t.tracking_link)tb.insertAdjacentHTML('beforeend',`<div class="row extra"><span class="mono">Live tracking</span><a class="link" href="${esc(t.tracking_link)}" target="_blank" rel="noopener">Track with courier ↗</a></div>`)}
  catch(e){box.textContent=e.offline?'Tracking needs the checkout server (npm run dev).':e.message}};
 $('#ordRefresh').onclick=load;load()}

/* router */
function enter(v){v.classList.remove('enter');void v.offsetWidth;if(!reduce)v.classList.add('enter')}
function navState(h){const k=h.startsWith('shop')||h.startsWith('p-')||h.startsWith('fit')||h==='archive'?'shop':h==='wall'?'wall':'home';$$('.bnav [data-nav]').forEach(a=>a.toggleAttribute('aria-current',false));const a=$(`.bnav [data-nav="${k}"]`);if(a)a.setAttribute('aria-current','page')}
function route(){const h=decodeURIComponent(location.hash.slice(1));navState(h);if(!h.startsWith('p-'))sbuy(null);
 if(h==='archive'){openArc();return}if(arcOn)closeArc();lastHash=h;
 if(h==='fit'||h.startsWith('fit-')){renderFit(h.split('-')[1]);show(fitV);hcTop();enter(fitV);closeBag();return}
 if(h==='checkout'){renderCheckout();show(coV);hcTop();enter(coV);closeBag();return}
 if(h.startsWith('order-')){renderOrder(h.slice(6));show(ordV);hcTop();enter(ordV);closeBag();return}
 if(h==='shop'||h.startsWith('shop-')){const c=h.split('-')[1];shopCh=CH[c]?c:'all';shopType='all';renderShop();show(shopV);hcTop();[...shopV.querySelectorAll('.shop-h,.stabs,.shop-tools')].forEach((el,i)=>el.style.setProperty('--i',i));[...shopV.querySelectorAll('.pwrap')].forEach((el,i)=>el.style.setProperty('--i',Math.min(i,12)));enter(shopV)}
 else if(h.startsWith('p-')){renderProduct(h.slice(2));if(window.__hcMorph){const g=$('#galMain');if(g)g.style.opacity='0'}show(prodV);hcTop();enter(prodV)}
 else{const was=home.hidden;show(home);const t=h&&document.getElementById(h);if(t&&home.contains(t))setTimeout(()=>hcScrollTo(t,was),was?30:0);else if(was)hcTop()}
 closeBag()}

addEventListener('hashchange',route);
/* card -> product morph */
document.addEventListener('click',e=>{if(window.__arcDrag)return;const a=e.target.closest('a[href^="#p-"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||reduce)return;const box=a.querySelector('.pimg,.img');if(!box)return;
 e.preventDefault();window.__hcMorph=true;const r=box.getBoundingClientRect();const face=box.querySelector('.pa,.a');const m=document.createElement('div');m.className='morph';
 m.innerHTML=face?(face.tagName==='IMG'?`<img src="${face.src}" alt="">`:face.innerHTML):'';Object.assign(m.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.appendChild(m);
 location.hash=a.getAttribute('href');
 setTimeout(()=>{const g=$('#galMain');if(!g){m.remove();window.__hcMorph=false;return}g.style.opacity='0';const t=g.getBoundingClientRect();requestAnimationFrame(()=>Object.assign(m.style,{left:t.left+'px',top:t.top+'px',width:t.width+'px',height:t.height+'px'}));
  setTimeout(()=>{g.style.transition='opacity .25s';g.style.opacity='1';m.style.opacity='0';setTimeout(()=>{m.remove();window.__hcMorph=false},320)},780)},40)},true);


/* bag drawer */
const drawer=$('#bagD'),scrim=$('#bagScrim');
function thumb(it){const p=PI[it.id];if(p)return p.img?`<img src="${p.img}" alt="">`:`<div class="flat ${p.cat}">${p.art()}</div>`;return '<div class="flat wallk mono">WALL<br>KIT</div>'}
window.renderBag=()=>{const L=$('#bagList');const sub=BAG.reduce((a,b)=>a+b.price*b.qty,0);
 L.innerHTML=BAG.length?BAG.map((it,i)=>`<li class="bitem"><div class="bth">${thumb(it)}</div><div class="bin"><b>${it.name}</b><span class="mono">${it.variant||''}</span><div class="qty mono sm"><button data-i="${i}" data-d="-1" aria-label="Fewer">−</button><span>${it.qty}</span><button data-i="${i}" data-d="1" aria-label="More">+</button></div></div><div class="bpr"><span class="mono">${INR(it.price*it.qty)}</span><button class="link mono" data-rm="${i}">Remove</button></div></li>`).join(''):'<li class="bempty"><span class="head">Your bag is empty</span><a href="#shop" class="mono link">Browse the shop →</a></li>';
 store.set('hc-bag',JSON.stringify(BAG));$('#bagSub').textContent=INR(sub);{const left=999-sub;$('#shipMsg').innerHTML=!BAG.length?'Free shipping on orders over ₹999':left>0?`Add <b>${INR(left)}</b> more for free shipping`:'Free shipping unlocked';$('#shipFill').style.width=Math.min(100,sub/999*100)+'%'}$$('.bnav .bc b').forEach(x=>{x.textContent=bagN;x.dataset.n=bagN});$('#bagCountD').textContent=bagN;$('#bagCheckout').disabled=!BAG.length;
 $$('#bagList [data-d]').forEach(b=>b.onclick=()=>{const it=BAG[+b.dataset.i];it.qty+=+b.dataset.d;if(it.qty<1)BAG.splice(+b.dataset.i,1);syncBag()});
 $$('#bagList [data-rm]').forEach(b=>b.onclick=()=>{BAG.splice(+b.dataset.rm,1);syncBag()})};
function syncBag(){bagN=BAG.reduce((a,b)=>a+b.qty,0);$('#bagN').textContent=bagN;renderBag()}
function openBag(){renderBag();if(window.HCL)HCL.stop();drawer.hidden=scrim.hidden=false;requestAnimationFrame(()=>{drawer.classList.add('in');scrim.classList.add('in')});$('#bagClose').focus()}
function closeBag(){if(drawer.hidden)return;if(window.HCL)HCL.start();drawer.classList.remove('in');scrim.classList.remove('in');setTimeout(()=>{drawer.hidden=scrim.hidden=true},350)}
$('#bag').addEventListener('click',e=>{e.preventDefault();openBag()});$('#bnBag').addEventListener('click',openBag);
$('#bagClose').onclick=closeBag;scrim.onclick=closeBag;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeBag()});
$('#bagCheckout').onclick=()=>{closeBag();location.hash='#checkout'};
try{JSON.parse(store.get('hc-bag')||'[]').forEach(b=>{if(b&&b.name&&b.qty>0)BAG.push(b)});bagN=BAG.reduce((a,b)=>a+b.qty,0);$('#bagN').textContent=bagN}catch(e){}
renderBag();
/* first load */
route();
})();

/* footer easter egg */
let egg=0;$('#egg').addEventListener('click',e=>{egg++;spark(e.clientX,e.clientY,10+egg*3,40+egg*12);if(egg===5){$('#toastT').textContent='Code unlocked: CARTEL10';$('#toastB').textContent='10% off Drop 001';toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),3200);egg=0}});
})();
