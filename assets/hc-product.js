/* HypeCartel theme: product page. Gallery (thumbs, swipe, zoom lens), variant picker, add to bag,
   sticky buy bar on phones, pincode / COD check, size finder for apparel. */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=$('[data-product]');if(!root)return;
const data=JSON.parse($('#hc-product-json').textContent);
const money=c=>'₹'+Math.round(c/100).toLocaleString('en-IN');
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};

/* gallery */
const slides=$$('#galMain .gslide'),thumbs=$$('.gthumb');let gi=0;
const setImg=i=>{gi=(i+slides.length)%slides.length;slides.forEach((s,k)=>s.hidden=k!==gi);thumbs.forEach((t,k)=>t.setAttribute('aria-selected',k===gi))};
thumbs.forEach((t,k)=>t.onclick=()=>setImg(k));
const gm=$('#galMain');
if(gm){let sx=null;gm.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});gm.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)setImg(gi+(dx<0?1:-1));sx=null},{passive:true});
 gm.addEventListener('keydown',e=>{if(e.key==='ArrowRight')setImg(gi+1);if(e.key==='ArrowLeft')setImg(gi-1)});
 if(fine){const L=document.createElement('div');L.className='lens';L.innerHTML='<div class="li"></div><i></i>';gm.appendChild(L);const Z=2.4,R=95;
  gm.addEventListener('pointerenter',()=>{const sl=slides[gi];if(!sl)return;const li=L.querySelector('.li');li.innerHTML=sl.innerHTML;const r=gm.getBoundingClientRect();li.style.width=r.width*Z+'px';li.style.height=r.height*Z+'px';L.classList.add('on');gm.classList.add('lensing')});
  gm.addEventListener('pointermove',e=>{const r=gm.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;L.style.left=(x-R)+'px';L.style.top=(y-R)+'px';const li=L.querySelector('.li');li.style.left=(-x*Z+R)+'px';li.style.top=(-y*Z+R)+'px'});
  gm.addEventListener('pointerleave',()=>{L.classList.remove('on');gm.classList.remove('lensing')})}}

/* variants */
const sel=[];const groups=$$('[data-option-index]');
const single=data.variants.length===1;
let variant=single?data.variants[0]:null;
function match(){if(single)return data.variants[0];return data.variants.find(v=>v.options.every((o,i)=>sel[i]===o))||null}
function sync(){variant=match();const ok=variant&&variant.available;
 const price=variant?variant.price:data.price;$('#pdPrice').textContent=money(price);
 const cmp=$('#pdCompare');if(cmp){const c=variant&&variant.compare_at_price>price?variant.compare_at_price:0;cmp.textContent=c?money(c):'';cmp.hidden=!c}
 $('#pdVariant').value=variant?variant.id:'';
 const btn=$('#pdAdd');btn.disabled=!!variant&&!ok;btn.innerHTML=(variant&&!ok?'Sold out':'Add to bag')+' <span>+</span>';
 groups.forEach(g=>{const i=+g.dataset.optionIndex;g.querySelectorAll('.optb').forEach(b=>{b.setAttribute('aria-checked',sel[i]===b.dataset.value);
  // grey out values with no available variant given the other choices
  const test=sel.slice();test[i]=b.dataset.value;const any=data.variants.some(v=>v.available&&v.options.every((o,k)=>test[k]===undefined||test[k]===o||k===i&&o===b.dataset.value));b.classList.toggle('na',!any)})});
 if(variant&&variant.featured_media){const k=slides.findIndex(s=>+s.dataset.mediaId===variant.featured_media.id);if(k>=0)setImg(k)}
 const sb=$('#sbP');if(sb)sb.textContent=variant?`${money(variant.price)} · ${variant.title==='Default Title'?'':variant.title}`:`${money(data.price)} · pick a size`;
 if(variant&&!single){const u=new URL(location.href);u.searchParams.set('variant',variant.id);history.replaceState(null,'',u)}
 $('#optErr').textContent=''}
groups.forEach(g=>{const i=+g.dataset.optionIndex;g.querySelectorAll('.optb').forEach(b=>b.onclick=()=>{sel[i]=b.dataset.value;sync()})});
// preselect: ?variant= in URL, or options with a single value
const pre=new URL(location.href).searchParams.get('variant');const pv=pre&&data.variants.find(v=>String(v.id)===pre);
data.options.forEach((o,i)=>{if(pv)sel[i]=pv.options[i];else if(o.values&&o.values.length===1)sel[i]=o.values[0]});
sync();

/* quantity + add */
let qty=1;const qn=$('#qN');
$('#qMinus').onclick=()=>{qty=Math.max(1,qty-1);qn.textContent=qty};$('#qPlus').onclick=()=>{qty=Math.min(10,qty+1);qn.textContent=qty};
async function addNow(e){if(!variant){const miss=data.options.find((o,i)=>!sel[i]);$('#optErr').textContent=`Pick a ${(miss&&miss.name||'size').toLowerCase()} first.`;if(window.HC)HC.hcScrollTo($('.opt'));return}
 const b=$('#pdAdd');b.disabled=true;try{await HC_CART.add(variant.id,qty);if(window.HC&&e)HC.spark(e.clientX,e.clientY,14,64)}catch(err){$('#optErr').textContent=err.message}finally{b.disabled=variant&&!variant.available}}
$('#pdAdd').onclick=addNow;

/* sticky buy bar (phones) */
const bar=$('#sbuy');
if(bar&&'IntersectionObserver'in window){$('#sbN').textContent=data.title;$('#sbAdd').onclick=addNow;
 new IntersectionObserver(([en])=>bar.classList.toggle('on',!en.isIntersecting&&en.boundingClientRect.top<0)).observe($('#pdAdd'))}

/* pincode: delivery estimate + COD (estimate until a courier API is connected) */
const METRO=['11','12','20','30','38','40','41','50','56','60','68','70'];
function checkPin(v){if(!/^[1-9]\d{5}$/.test(v))return null;const z=v.slice(0,2);const days=METRO.includes(z)?2:(+z>=78?6:4);const d=new Date();let n=0;while(n<days+2){d.setDate(d.getDate()+1);if(d.getDay()!==0)n++}
 return {date:d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}),cod:!(+z>=78&&+z<=79)}}
const inp=$('#pinIn'),out=$('#pinOut');
if(inp){const run=()=>{const r=checkPin(inp.value.trim());if(!r){out.innerHTML='<span class="no">Enter a valid 6-digit pincode.</span>';return}store.set('hc-pin',inp.value);
  out.innerHTML=`<span class="ok">Estimated delivery by ${r.date}</span><span class="${r.cod?'ok':'no'}">${r.cod?'Cash on delivery available':'Prepaid only for this pincode'}</span>`};
 $('#pinGo').onclick=run;inp.addEventListener('input',()=>{inp.value=inp.value.replace(/\D/g,'').slice(0,6);if(inp.value.length===6)run()});inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});
 const s=store.get('hc-pin');if(s){inp.value=s;run()}}

/* size finder (apparel) */
const fg=$('#fGo');
if(fg)fg.onclick=()=>{const h=+$('#fH').value,w=+$('#fW').value;if(!(h>=140&&h<=210&&w>=35&&w<=150)){$('#fOut').textContent='Add your height (140–210 cm) and weight (35–150 kg).';return}
 const sc=w+(h-170)*.45;const sz=sc<58?'S':sc<68?'M':sc<80?'L':sc<92?'XL':'XXL';const b=$$('.optb').find(x=>x.dataset.value.toUpperCase()===sz);
 $('#fOut').textContent=b?`We'd go ${sz} for the intended oversized fit. Selected it for you.`:`We'd go ${sz}.`;if(b)b.click()};
})();
