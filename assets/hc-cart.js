/* HypeCartel theme: Shopify cart drawer (AJAX Cart API), bag counts, card → product transitions.
   window.HC_CART.add(variantId, qty, properties) is used by the home page, product page and quick-add. */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const R=(window.Shopify&&Shopify.routes&&Shopify.routes.root)||'/';
const cfg=window.HC_SETTINGS||{};
const money=c=>'₹'+Math.round(c/100).toLocaleString('en-IN');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const drawer=$('#bagD'),scrim=$('#bagScrim');
let cart=null;

const toast=(t,b)=>{if(window.HC&&HC.showToast)return HC.showToast(t,b);const el=$('#toast');if(!el)return;$('#toastT').textContent=t;$('#toastB').textContent=b||'';el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)};
async function req(path,body){const r=await fetch(R+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Accept:'application/json'},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.description||j.message||'Something went wrong. Please try again.');return j}

function counts(n){$$('[data-cart-count]').forEach(el=>{el.textContent=n;el.dataset.n=n});const b=$('#bag');if(b){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}}
function render(){if(!cart||!drawer)return;const L=$('#bagList');
 L.innerHTML=cart.items.length?cart.items.map((it,i)=>`<li class="bitem"><a class="bth" href="${esc(it.url)}">${it.image?`<img src="${esc(it.image+(it.image.includes('?')?'&':'?')+'width=200')}" alt="">`:''}</a><div class="bin"><b>${esc(it.product_title)}</b><span class="mono">${it.variant_title&&it.variant_title!=='Default Title'?esc(it.variant_title):''}</span><div class="qty mono sm"><button data-line="${i+1}" data-q="${it.quantity-1}" aria-label="Fewer">−</button><span>${it.quantity}</span><button data-line="${i+1}" data-q="${it.quantity+1}" aria-label="More">+</button></div></div><div class="bpr"><span class="mono">${money(it.final_line_price)}</span><button class="link mono" data-line="${i+1}" data-q="0">Remove</button></div></li>`).join('')
  :`<li class="bempty"><span class="head">Your bag is empty</span><a href="${R}collections/all" class="mono link">Browse the shop →</a></li>`;
 $('#bagSub').textContent=money(cart.total_price);$('#bagCountD').textContent=cart.item_count;
 const over=(cfg.freeShippingOver||999)*100,left=over-cart.total_price;const sm=$('#shipMsg');if(sm)sm.innerHTML=!cart.item_count?`Free shipping on orders over ${money(over)}`:left>0?`Add <b>${money(left)}</b> more for free shipping`:'Free shipping unlocked';
 const sf=$('#shipFill');if(sf)sf.style.width=Math.min(100,cart.total_price/over*100)+'%';
 const co=$('#bagCheckout');if(co)co.disabled=!cart.item_count;
 $$('#bagList [data-line]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{cart=await req('cart/change.js',{line:+b.dataset.line,quantity:+b.dataset.q});render();counts(cart.item_count)}catch(e){toast(e.message)}})}
async function refresh(){try{cart=await req('cart.js');render();$$('[data-cart-count]').forEach(el=>{el.textContent=cart.item_count;el.dataset.n=cart.item_count})}catch(e){}}

function open(){if(!drawer)return;render();drawer.hidden=scrim.hidden=false;requestAnimationFrame(()=>{drawer.classList.add('in');scrim.classList.add('in')});if(window.HCL)HCL.stop();$('#bagClose').focus()}
function close(){if(!drawer||drawer.hidden)return;drawer.classList.remove('in');scrim.classList.remove('in');if(window.HCL)HCL.start();setTimeout(()=>{drawer.hidden=scrim.hidden=true},350)}
$$('[data-open-bag]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();open()}));
if(scrim)scrim.onclick=close;const bc=$('#bagClose');if(bc)bc.onclick=close;
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const co=$('#bagCheckout');if(co)co.onclick=()=>{location.href=R+'checkout'};

async function add(variantId,qty=1,properties){
 if(!variantId)throw new Error('Pick an option first.');
 const r=await req('cart/add.js',{items:[{id:+variantId,quantity:qty,...(properties?{properties}:{})}]});
 cart=await req('cart.js');render();counts(cart.item_count);
 const it=(r.items||[])[0];toast(`${it?it.product_title:'Added'} added`,`Bag (${cart.item_count})`);return cart}
window.HC_CART={add,open,close,refresh};

/* quick add on product cards (single-variant products) */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-quick-add]');if(!b)return;e.preventDefault();b.disabled=true;try{await add(b.dataset.quickAdd,1);if(window.HC&&HC.spark)HC.spark(e.clientX,e.clientY,14,64)}catch(err){toast(err.message)}finally{b.disabled=false}});

/* card → product: name the clicked image so the browser morphs it into the product page (Chrome cross-document view transitions) */
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="/products/"]');if(!a)return;const box=a.querySelector('.pimg,.img');if(box)box.style.viewTransitionName='hc-product-hero'},true);

refresh();
})();
