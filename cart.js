// cart.js — manage cart UI
(() => {
  const KEY = 'blueMart_cart_v1';
  const cartList = document.getElementById('cartList');
  const subtotalEl = document.getElementById('subtotal');
  const shippingEl = document.getElementById('shipping');
  const totalEl = document.getElementById('total');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  logoutBtn && logoutBtn.addEventListener('click', ()=> { localStorage.removeItem('loggedIn'); window.location.href='index.html'; });

  let cart = JSON.parse(localStorage.getItem(KEY) || '[]');
  render();

  function render(){
    cart = JSON.parse(localStorage.getItem(KEY) || '[]');
    if(!cart.length){
      cartList.innerHTML = '<p class="muted">Your cart is empty. <a href="store.html">Shop now</a></p>';
      updateSummary();
      return;
    }
    cartList.innerHTML = cart.map((item, idx)=>`
      <div class="cart-item">
        <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.title)}">
        <div class="item-info">
          <strong>${escapeHtml(item.title)}</strong>
          <div class="muted">${escapeHtml(item.brand)} • ${escapeHtml(item.category)}</div>
          <div class="price">₨ ${(item.price*280).toLocaleString()}</div>
        </div>
        <div class="item-actions">
          <div class="qty-controls">
            <button onclick="window.updateQty(${idx}, -1)" class="qty-btn">−</button>
            <span>${item.qty}</span>
            <button onclick="window.updateQty(${idx}, 1)" class="qty-btn">+</button>
          </div>
          <button onclick="window.removeItem(${idx})" class="remove">Remove</button>
        </div>
      </div>
    `).join('');
    updateSummary();
  }

  window.updateQty = (index, delta) => {
    cart = JSON.parse(localStorage.getItem(KEY) || '[]');
    if(!cart[index]) return;
    cart[index].qty += delta;
    if(cart[index].qty <= 0) cart.splice(index,1);
    localStorage.setItem(KEY, JSON.stringify(cart));
    render();
    // sync cart badge
    try { window.parent?.updateCartBadge?.(); } catch(e){}
  };

  window.removeItem = (index) => {
    const c = JSON.parse(localStorage.getItem(KEY) || '[]');
    c.splice(index,1);
    localStorage.setItem(KEY, JSON.stringify(c));
    render();
    try { window.parent?.updateCartBadge?.(); } catch(e){}
  };

  clearCartBtn.addEventListener('click', ()=>{
    localStorage.removeItem(KEY);
    render();
  });

  checkoutBtn && checkoutBtn.addEventListener('click', ()=>{
    if(!cart.length) return alert('Cart empty');
    // demo checkout
    alert('Thank you! Order placed (demo).');
    localStorage.removeItem(KEY);
    render();
    window.location.href = 'store.html';
  });

  function updateSummary(){
    cart = JSON.parse(localStorage.getItem(KEY) || '[]');
    const subtotal = cart.reduce((s,i)=> s + (i.price * i.qty * 280), 0);
    const shipping = subtotal > 0 ? 150 : 0;
    const total = subtotal + shipping;
    subtotalEl.textContent = `₨ ${subtotal.toLocaleString()}`;
    shippingEl.textContent = `₨ ${shipping.toLocaleString()}`;
    totalEl.textContent = `₨ ${total.toLocaleString()}`;
    // update cart count on header (if store open in same tab)
    try {
      const el = window.opener ? window.opener.document.getElementById('cartCount') : document.getElementById('cartCount');
      if(el) el.textContent = cart.reduce((s,i)=> s + Number(i.qty), 0);
    } catch(e){}
  }

  function escapeHtml(s=''){ return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
})();
