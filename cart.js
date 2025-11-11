// Generic cart that hooks to buttons with .add or [data-add-to-cart]
const CART_KEY = 'se_cart_v1';
const currency = n => Number(n).toLocaleString('en-IN');

const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
const saveCart = items => localStorage.setItem(CART_KEY, JSON.stringify(items));

let cart = loadCart();

const cartBtn = document.getElementById('cartButton');
const cartCount = document.getElementById('cartCount');
const drawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');
const closeCartBtn = document.getElementById('closeCart');
const cartItemsEl = document.getElementById('cartItems');
const cartSubtotalEl = document.getElementById('cartSubtotal');

function openCart(){ if(!drawer) return; drawer.style.pointerEvents='auto'; drawer.querySelector('.drawer').style.right='0'; overlay.style.opacity='1'; renderCart(); }
function closeCart(){ if(!drawer) return; drawer.querySelector('.drawer').style.right='-380px'; overlay.style.opacity='0'; setTimeout(()=>drawer.style.pointerEvents='none', 250); }

cartBtn?.addEventListener('click', openCart);
closeCartBtn?.addEventListener('click', closeCart);
overlay?.addEventListener('click', closeCart);
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeCart(); });

function addItem({id, name, price, img}){
  const idx = cart.findIndex(it => it.id === id);
  if(idx >= 0){ cart[idx].qty += 1; } else { cart.push({id, name, price: Number(String(price).replace(/[^\d.]/g,'')) || 0, qty:1, img}); }
  saveCart(cart);
  bumpBadge();
  renderCart();
}
function removeItem(id){ cart = cart.filter(i=>i.id!==id); saveCart(cart); renderCart(); }
function updateQty(id, d){ const it = cart.find(i=>i.id===id); if(!it) return; it.qty += d; if(it.qty<=0) return removeItem(id); saveCart(cart); renderCart(); }
function subtotal(){ return cart.reduce((s,i)=> s + i.price * i.qty, 0); }

function renderCart(){
  if(!cartCount) return;
  cartCount.textContent = cart.reduce((s,i)=> s+i.qty, 0);
  if(cartSubtotalEl) cartSubtotalEl.textContent = currency(subtotal());
  if(!cartItemsEl) return;
  if(cart.length===0){ cartItemsEl.innerHTML = '<div class="empty">Your cart is empty. Add something nice ✨</div>'; return; }
  cartItemsEl.innerHTML = cart.map(i => `
    <div class="cart-item">
      <img src="${i.img || ''}" alt="${i.name}">
      <div>
        <div class="item-title">${i.name}</div>
        <div class="item-meta">₹${currency(i.price)}</div>
        <div class="qty">
          <button aria-label="Decrease" data-dec="${i.id}">−</button>
          <span>${i.qty}</span>
          <button aria-label="Increase" data-inc="${i.id}">+</button>
        </div>
      </div>
      <button class="icon-btn" aria-label="Remove" data-remove="${i.id}">✕</button>
    </div>
  `).join('');
}

cartItemsEl?.addEventListener('click', e=>{
  const t = e.target;
  if(t.matches('[data-inc]')) updateQty(t.getAttribute('data-inc'), +1);
  if(t.matches('[data-dec]')) updateQty(t.getAttribute('data-dec'), -1);
  if(t.matches('[data-remove]')) removeItem(t.getAttribute('data-remove'));
});

document.getElementById('checkoutBtn')?.addEventListener('click', ()=>{
  alert('Demo checkout — connect this to your payment flow.');
});

function toast(msg){
  const t=document.createElement('div');
  t.textContent=msg;
  t.style.cssText='position:fixed;left:50%;top:20px;transform:translateX(-50%);background:#111827;color:#fff;padding:10px 14px;border-radius:12px;box-shadow:0 10px 30px rgba(31,41,55,.08);z-index:1000;opacity:0;';
  document.body.appendChild(t);
  t.animate([{opacity:0, transform:'translate(-50%,-6px)'},{opacity:1, transform:'translate(-50%,0)'}],{duration:220,fill:'forwards'});
  setTimeout(()=>t.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=()=>t.remove(), 1600);
}

// Hook to product buttons: .add or [data-add-to-cart]
function inferProductFrom(btn){
  const card = btn.closest('.product, .card, .item, .grid > *, .collection-item') || btn.parentElement;
  const nameEl = card?.querySelector('h1,h2,h3,h4,.title,[data-title]');
  const priceEl = card?.querySelector('[data-price], .price, [class*="price"], [class*="amount"]');
  const imgEl = card?.querySelector('img');
  const id = btn.dataset.id || (nameEl?.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-') || 'item-'+Math.random().toString(36).slice(2,8));
  const name = btn.dataset.name || nameEl?.textContent.trim() || 'Item';
  const price = btn.dataset.price || priceEl?.getAttribute('data-price') || (priceEl?.textContent || '0');
  const img = btn.dataset.img || imgEl?.src || '';
  return {id, name, price, img};
}

function bindAddButtons(){
  document.querySelectorAll('.add, [data-add-to-cart]').forEach(btn=>{
    if(btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', ()=>{
      const prod = inferProductFrom(btn);
      addItem(prod);
      toast(`${prod.name} added to cart ✨`);
    });
  });
}

function bumpBadge(){
  cartCount?.animate([{transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}], {duration:250});
}

bindAddButtons();
renderCart();

// In case content is injected later (SPAs), observe DOM
const obs = new MutationObserver(bindAddButtons);
obs.observe(document.documentElement, {childList:true, subtree:true});
