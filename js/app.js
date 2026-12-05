/* HypeCartel storefront: intro, hero, wall builder, 3D room, shop, product pages, bag */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const root=document.documentElement;

/* grain */
try{const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');const d=x.createImageData(180,180);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);$('#grain').style.backgroundImage=`url(${c.toDataURL()})`}catch(e){}

/* intro */
document.body.classList.add('intro');
const pre=$('#pre'),stack=$('#stack'),mini=$('#mini');
const D=2000; // counter duration in ms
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


/* ===== build your wall ===== */
(()=>{
const wall=$('#wallCanvas'); if(!wall)return;
const tray=$('#trayList'), empty=$('#wallEmpty');
const INK='#0E0E0D',BONE='#E9E5DD',Y='#FFD100',MUT='#8A867E';
const D='font-family:Archivo,Arial Black,sans-serif;';
const M='font-family:JetBrains Mono,ui-monospace,monospace;';
const heroURL=(()=>{const m=(slides[0].style.backgroundImage||'').match(/url\("?(.*?)"?\)$/);return m?m[1]:''})();
const hoodieURL=($('.c1 .b')||{}).src||'';
const bars=(x,y,h)=>{let s='',xx=x;[2,1,3,1,1,2,1,3,2,1,1,2,3,1,2].forEach((w,i)=>{if(i%2===0)s+=`<rect x="${xx}" y="${y}" width="${w}" height="${h}" fill="currentColor"/>`;xx+=w+1});return s};
const star=(x,y,r,c)=>`<path d="M${x} ${y-r} C${x+r*.18} ${y-r*.18} ${x+r*.18} ${y-r*.18} ${x+r} ${y} C${x+r*.18} ${y+r*.18} ${x+r*.18} ${y+r*.18} ${x} ${y+r} C${x-r*.18} ${y+r*.18} ${x-r*.18} ${y+r*.18} ${x-r} ${y} C${x-r*.18} ${y-r*.18} ${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="${c}"/>`;
const T=(x,y,size,len,txt,fill,extra='')=>`<text x="${x}" y="${y}" textLength="${len}" lengthAdjust="spacingAndGlyphs" style="${D}font-size:${size}px;font-weight:900;font-style:italic;${extra}" fill="${fill}">${txt}</text>`;
const Tm=(x,y,size,txt,fill,anchor='start')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" style="${M}font-size:${size}px;letter-spacing:1px" fill="${fill}">${txt}</text>`;
const P=(inner)=>`<svg viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
const ART={
 p1:()=>P(`<rect width="300" height="420" fill="${INK}"/>${Tm(20,34,9,'TX-001 / POSTER 01',MUT)}${star(262,52,16,Y)}${T(18,170,96,190,'OWN',BONE)}${T(18,252,96,140,'THE',BONE)}${T(18,330,80,264,'CULTURE.',BONE)}<g color="${MUT}">${bars(206,374,22)}</g>${Tm(20,392,9,'HYPECARTEL.COM',MUT)}`),
 p2:()=>P(`<rect width="300" height="420" fill="${BONE}"/>${Tm(20,34,9,'34.0522° N · 118.2437° W',INK)}<g stroke="${INK}" fill="none"><circle cx="150" cy="182" r="88" stroke-width="7"/><circle cx="150" cy="182" r="46" stroke-width="2"/><path d="M150 76v52M150 236v52M44 182h52M204 182h52" stroke-width="7"/></g><circle cx="150" cy="182" r="7" fill="${Y}" stroke="${INK}" stroke-width="2"/>${T(20,340,52,262,'ALL EYES',INK)}${T(20,392,52,190,'ON US.',INK)}`),
 p3:()=>{let g='';for(let i=1;i<10;i++)g+=`<path d="M${i*30} 0v420" stroke="${INK}" stroke-opacity=".12"/>`;for(let i=1;i<14;i++)g+=`<path d="M0 ${i*30}h300" stroke="${INK}" stroke-opacity=".12"/>`;return P(`<rect width="300" height="420" fill="${Y}"/>${g}${Tm(20,34,9,'SIGNAL ORIGIN',INK)}${T(16,210,120,268,'34.05',INK)}${T(18,268,56,120,'°N',INK)}${T(18,372,56,262,'118.24°W',INK)}${Tm(20,400,9,'HC / LA / EST. 2024',INK)}`)},
 p4:()=>P(`<rect width="300" height="420" fill="${INK}"/><image href="${heroURL}" x="-150" y="0" width="600" height="420" preserveAspectRatio="xMidYMid slice"/><rect y="250" width="300" height="170" fill="${INK}" opacity=".55"/>${Tm(20,34,9,'TX-001 · LOOKBOOK',BONE)}${T(18,350,84,264,'SIGNAL',BONE)}${Tm(20,392,9,'ALL EYES ON US.',BONE)}`),
 p5:()=>P(`<rect width="300" height="420" fill="#2A2926"/>${Tm(20,34,9,'MONOGRAM / 05',MUT)}${T(26,270,230,248,'HC',BONE)}${star(250,300,12,Y)}${Tm(20,392,9,'HYPECARTEL',MUT)}`),
 f1:()=>`<svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="420" height="260" fill="${INK}"/><rect x="0" y="0" width="14" height="260" fill="#1d1c1a"/><circle cx="7" cy="18" r="4" fill="${MUT}"/><circle cx="7" cy="242" r="4" fill="${MUT}"/>${T(44,128,100,300,'HYPE',BONE)}${T(44,218,100,330,'CARTEL',BONE)}${star(372,58,18,Y)}${Tm(44,246,9,'FLAG 01 · 90 × 150 CM',MUT)}</svg>`,
 f2:()=>{let c='';for(let r=0;r<6;r++)for(let k=0;k<10;k++)if((r+k)%2===0)c+=`<rect x="${14+k*40.6}" y="${r*43.4}" width="40.6" height="43.4" fill="${INK}"/>`;return `<svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="420" height="260" fill="${BONE}"/>${c}<rect x="0" y="0" width="14" height="260" fill="#cfcac0"/><circle cx="7" cy="18" r="4" fill="${MUT}"/><circle cx="7" cy="242" r="4" fill="${MUT}"/><circle cx="217" cy="130" r="74" fill="${INK}" stroke="${BONE}" stroke-width="5"/>${T(160,162,88,118,'HC',BONE)}${star(262,92,10,Y)}</svg>`},
 v1:()=>vinyl(Y,INK,'HYPE CARTEL','TX-001 · SIDE A'),
 v2:()=>vinyl(BONE,INK,'ALL EYES','ON US · SIDE B'),
 s1:()=>`<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><polygon points="88,6 212,6 294,88 294,212 212,294 88,294 6,212 6,88" fill="${INK}"/><polygon points="94,20 206,20 280,94 280,206 206,280 94,280 20,206 20,94" fill="none" stroke="${BONE}" stroke-width="6"/>${T(50,140,74,200,'ON',BONE,'font-style:normal')}${T(50,218,74,200,'AIR',BONE,'font-style:normal')}<circle cx="236" cy="98" r="9" fill="${Y}"/>${Tm(150,256,10,'HC SIGN 01',MUT,'middle')}</svg>`
};
function vinyl(lab,ink,a,b){let g='';for(let r=62;r<=140;r+=6)g+=`<circle cx="150" cy="150" r="${r}" fill="none" stroke="#fff" stroke-opacity="${r%12?0.05:0.09}"/>`;
 return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="150" cy="150" r="148" fill="#090909"/>${g}<path d="M60 60 A128 128 0 0 1 150 22" stroke="#fff" stroke-opacity=".18" stroke-width="10" fill="none"/><circle cx="150" cy="150" r="54" fill="${lab}"/><text x="150" y="140" text-anchor="middle" style="${D}font-size:15px;font-weight:900;font-style:italic" fill="${ink}">${a}</text><text x="150" y="176" text-anchor="middle" style="${M}font-size:8px;letter-spacing:1px" fill="${ink}">${b}</text><circle cx="150" cy="150" r="5" fill="#1b1a18"/></svg>`}

const ITEMS=[
 {id:'p1',t:'poster',n:'Own The Culture',sub:'A2 poster',p:22,w:13},
 {id:'p2',t:'poster',n:'All Eyes',sub:'A2 poster',p:22,w:13},
 {id:'p3',t:'poster',n:'Signal Origin',sub:'A2 poster',p:24,w:13},
 {id:'p4',t:'poster',n:'Lookbook 01',sub:'A2 photo print',p:26,w:13},
 {id:'p5',t:'poster',n:'Monogram',sub:'A3 poster',p:18,w:10},
 {id:'f1',t:'flag',n:'Wordmark Flag',sub:'90 × 150 cm',p:34,w:24},
 {id:'f2',t:'flag',n:'Checker Flag',sub:'90 × 150 cm',p:38,w:24},
 {id:'v1',t:'vinyl',n:'TX-001 Side A',sub:'12" vinyl decor',p:28,w:13},
 {id:'v2',t:'vinyl',n:'All Eyes Side B',sub:'12" vinyl decor',p:28,w:13},
 {id:'s1',t:'sign',n:'On Air Sign',sub:'Metal sign, 30 cm',p:42,w:11}
];
const byId=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const SIZES=[.75,1,1.3];
let pieces=[],sel=null,uid=0,zTop=10;

/* tray */
tray.innerHTML=ITEMS.map(i=>`<button class="titem" data-id="${i.id}" data-t="${i.t}" aria-label="Add ${i.n} to the wall"><span class="art ${i.t}">${ART[i.id]()}</span><span class="nm">${i.n}</span><span class="meta mono"><span>${i.sub}</span><span>$${i.p}</span></span></button>`).join('');
function filter(f){$$('#trayTabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.f===f));$$('.titem').forEach(el=>el.hidden=!(f==='all'||el.dataset.t===f))}
$$('#trayTabs button').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.f)));
$$('[data-tab]').forEach(a=>a.addEventListener('click',()=>filter(a.dataset.tab)));

/* pieces */
function place(id,x,y,s=1,r=null,anim=true){
  const it=byId[id];const el=document.createElement('div');
  el.className='piece '+it.t+(anim?' drop-in':'');el.innerHTML=ART[id]();
  const p={uid:++uid,id,x,y,s,r:r??+(Math.random()*4-2).toFixed(1),el};
  el.dataset.uid=p.uid;el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',it.n+' on wall. Click to select.');
  el.style.zIndex=++zTop;pieces.push(p);wall.insertBefore(el,tl);draw(p);bindPiece(p);update();return p}
function draw(p){const it=byId[p.id];p.el.style.left=p.x+'%';p.el.style.top=p.y+'%';p.el.style.width=(it.w*p.s)+'%';p.el.style.setProperty('--r',p.r+'deg');if(sel===p)tools()}
function freeSpot(){const spots=[[34,40],[50,38],[66,40],[22,44],[78,44],[42,60],[58,60],[50,20],[28,62],[72,62]];
  const clash=(p,s)=>{const it=byId[p.id],hw=it.w*p.s/2+7,hh=hw*1.6*(it.t==='flag'?.62:it.t==='poster'?1.4:1)+4;return Math.abs(p.x-s[0])<hw&&Math.abs(p.y-s[1])<hh};
  for(const s of spots)if(!pieces.some(p=>clash(p,s)))return s;return [30+Math.random()*40,30+Math.random()*30]}
function remove(p){p.el.remove();pieces=pieces.filter(q=>q!==p);if(sel===p)select(null);update()}
function clearAll(){pieces.slice().forEach(remove)}

/* selection tools */
const tl=document.createElement('div');tl.className='ptools';tl.hidden=true;
tl.innerHTML='<button data-a="minus" aria-label="Smaller">−</button><button data-a="plus" aria-label="Bigger">+</button><button data-a="rot" aria-label="Tilt">↻</button><button data-a="del" aria-label="Remove from wall">×</button>';
wall.appendChild(tl);
function select(p){if(sel)sel.el.classList.remove('sel');sel=p;if(p){p.el.classList.add('sel');tools()}else tl.hidden=true}
function tools(){if(!sel){tl.hidden=true;return}const wr=wall.getBoundingClientRect(),r=sel.el.getBoundingClientRect();
  tl.hidden=false;let top=r.bottom-wr.top+12;if(top>wr.height-40)top=r.top-wr.top-42;tl.style.left=Math.min(Math.max(r.left-wr.left+r.width/2,80),wr.width-80)+'px';tl.style.top=top+'px'}
tl.addEventListener('pointerdown',e=>e.stopPropagation());
tl.addEventListener('click',e=>{const a=e.target.closest('button');if(!a||!sel)return;const i=SIZES.indexOf(sel.s);
  if(a.dataset.a==='minus')sel.s=SIZES[Math.max(0,i-1)];if(a.dataset.a==='plus')sel.s=SIZES[Math.min(SIZES.length-1,i+1)];
  if(a.dataset.a==='rot')sel.r=sel.r>3?-6:+(sel.r+3).toFixed(1);if(a.dataset.a==='del'){remove(sel);return}draw(sel);setTimeout(tools,320)});
wall.addEventListener('pointerdown',e=>{if(!e.target.closest('.piece'))select(null)});
document.addEventListener('keydown',e=>{if(sel&&(e.key==='Delete'||e.key==='Backspace')&&document.activeElement===sel.el){e.preventDefault();remove(sel)}});

function bindPiece(p){
  p.el.addEventListener('animationend',()=>p.el.classList.remove('drop-in'),{once:true});
  p.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(p)}});
  p.el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();select(p);
    const wr=wall.getBoundingClientRect();const ox=e.clientX-(wr.left+p.x/100*wr.width),oy=e.clientY-(wr.top+p.y/100*wr.height);
    p.el.style.zIndex=++zTop;p.el.setPointerCapture(e.pointerId);p.el.classList.add('dragging');
    const mv=ev=>{p.x=Math.min(95,Math.max(5,(ev.clientX-ox-wr.left)/wr.width*100));p.y=Math.min(74,Math.max(8,(ev.clientY-oy-wr.top)/wr.height*100));draw(p)};
    const up=()=>{p.el.classList.remove('dragging');p.el.removeEventListener('pointermove',mv);p.el.removeEventListener('pointerup',up);p.el.removeEventListener('pointercancel',up);tools()};
    p.el.addEventListener('pointermove',mv);p.el.addEventListener('pointerup',up);p.el.addEventListener('pointercancel',up)});
}

/* drag from tray, or tap to add */
$$('.titem').forEach(btn=>{
  btn.addEventListener('pointerdown',e=>{
    if(e.button>0)return;const id=btn.dataset.id,sx=e.clientX,sy=e.clientY;let ghost=null;
    const mv=ev=>{if(!ghost&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>6){ghost=document.createElement('div');ghost.className='ghost';ghost.innerHTML=ART[id]();
        ghost.style.width=(wall.getBoundingClientRect().width*byId[id].w/100)+'px';document.body.appendChild(ghost);try{btn.setPointerCapture(ev.pointerId)}catch(_){}}
      if(ghost){ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';const r=wall.getBoundingClientRect();wall.classList.toggle('over',ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom)}};
    const up=ev=>{btn.removeEventListener('pointermove',mv);btn.removeEventListener('pointerup',up);btn.removeEventListener('pointercancel',cancel);wall.classList.remove('over');
      if(ghost){ghost.remove();const r=wall.getBoundingClientRect();if(ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom){
          const p=place(id,Math.min(95,Math.max(5,(ev.clientX-r.left)/r.width*100)),Math.min(74,Math.max(8,(ev.clientY-r.top)/r.height*100)));select(p)}}
      else{const [x,y]=freeSpot();const p=place(id,x,y);select(p);if(innerWidth<900)wall.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}};
    const cancel=()=>{if(ghost)ghost.remove();wall.classList.remove('over');btn.removeEventListener('pointermove',mv);btn.removeEventListener('pointerup',up);btn.removeEventListener('pointercancel',cancel)};
    btn.addEventListener('pointermove',mv);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',cancel)});
  btn.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const [x,y]=freeSpot();select(place(btn.dataset.id,x,y))}});
});

/* presets */
const PRESETS=[
 [['f1',50,22,1,0],['p1',23,50,1,-2],['p2',38,52,1,1.5],['v1',62,49,1,0],['p3',77,50,1,2],['s1',89,24,.75,0]],
 [['p1',34,42,1.3,0],['p2',50,42,1.3,0],['p4',66,42,1.3,0]],
 [['f2',30,26,1,-3],['p3',58,30,1,3],['p4',74,44,1,-2],['v1',16,52,1,0],['v2',40,60,.75,0],['p1',57,60,.75,2],['p5',88,56,1,-4],['s1',86,20,.75,6]]
];
$$('.presets button').forEach(b=>b.addEventListener('click',()=>{select(null);clearAll();if(b.dataset.preset==='clear')return;
  PRESETS[+b.dataset.preset].forEach((q,i)=>setTimeout(()=>place(q[0],q[1],q[2],q[3],q[4]),reduce?0:i*90))}));

/* totals + bag */
function update(){const n=pieces.length,sum=pieces.reduce((a,p)=>a+byId[p.id].p,0);
  empty.style.opacity=n?0:1;$('#wallCount').textContent=n+(n===1?' piece':' pieces');
  $('#wallTotal').textContent='$'+sum;$('#wallSum').textContent=n?`${n} ${n===1?'piece':'pieces'} on the wall`:'Nothing on the wall yet';
  $('#wallAdd').disabled=!n;const used=new Set(pieces.map(p=>p.id));$$('.titem').forEach(t=>t.classList.toggle('used',used.has(t.dataset.id)))}
$('#wallAdd').addEventListener('click',e=>{const n=pieces.length;if(!n)return;bagN+=n;$('#bagN').textContent=bagN;
  const bag=$('#bag');bag.classList.remove('bump');void bag.offsetWidth;bag.classList.add('bump');
  $('#toastT').textContent=`Wall added · ${n} ${n===1?'piece':'pieces'}`;$('#toastB').textContent=`Bag (${bagN})`;
  toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),2400);spark(e.clientX,e.clientY,16,70)});
addEventListener('resize',()=>tools());

/* open with a starter wall so the section shows what it does */
PRESETS[0].forEach(q=>place(q[0],q[1],q[2],q[3],q[4],false));select(null);
})();

/* tune in */
(()=>{const f=$('#tuneForm');if(!f)return;const msg=$('#tuneMsg'),needle=$('#dialNeedle');
 f.addEventListener('submit',e=>{e.preventDefault();const v=$('#tuneEmail').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){msg.textContent='That email looks off. Check it and try again.';return}
  msg.textContent="You're tuned in. TX-002 hits your inbox first.";needle.style.setProperty('--x','38%');f.reset();spark(innerWidth/2,innerHeight/2,0,0)});
})();

/* footer easter egg */
let egg=0;$('#egg').addEventListener('click',e=>{egg++;spark(e.clientX,e.clientY,10+egg*3,40+egg*12);if(egg===5){$('#toastT').textContent='Code unlocked: CARTEL10';$('#toastB').textContent='10% off Drop 001';toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),3200);egg=0}});
})();
