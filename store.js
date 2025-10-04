// BlueMart store.js — handles products, modal, add-to-cart, chat, theme, filters
(() => {
  const API = "https://dummyjson.com/products?limit=100";
  const ratePKR = 280; // price multiplier to convert to PKR
  const productGrid = document.getElementById("productGrid");
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const brandFilter = document.getElementById("brandFilter");
  const themeToggle = document.getElementById("themeToggle");
  const logoutBtn = document.getElementById("logoutBtn");
  const cartCountEl = document.getElementById("cartCount");

  // Modal elements
  const modal = document.getElementById("productModal");
  const modalClose = document.getElementById("modalClose");
  const modalImage = document.getElementById("modalImage");
  const modalTitle = document.getElementById("modalTitle");
  const modalBrand = document.getElementById("modalBrand");
  const modalCategory = document.getElementById("modalCategory");
  const modalDesc = document.getElementById("modalDesc");
  const modalPrice = document.getElementById("modalPrice");
  const modalStock = document.getElementById("modalStock");
  const qtyDec = document.getElementById("qtyDec");
  const qtyInc = document.getElementById("qtyInc");
  const qtyVal = document.getElementById("qtyVal");
  const addToCartBtn = document.getElementById("addToCartBtn");
  const chatOwnerBtn = document.getElementById("chatOwnerBtn");

  // chat
  const chatFab = document.getElementById("chatFab");
  const openChat = document.getElementById("openChat");
  const chatWidget = document.getElementById("chatWidget");
  const closeChat = document.getElementById("closeChat");
  const chatInput = document.getElementById("chatInput");
  const startChat = document.getElementById("startChat");
  const chatBody = document.getElementById("chatBody");

  // WhatsApp owner number (replace with actual number, no +). Example: '923001234567'
  const OWNER_WHATSAPP = window.OWNER_WHATSAPP || '92300XXXXXXX';

  let allProducts = [];
  let currentProduct = null;
  let currentQty = 1;

  // init
  init();

  function init(){
    // events
    themeToggle.addEventListener('click', toggleTheme);
    logoutBtn.addEventListener('click', logout);
    searchInput.addEventListener('input', debounce(onFilterChange, 220));
    categoryFilter.addEventListener('change', onFilterChange);
    brandFilter.addEventListener('change', onFilterChange);
    modalClose.addEventListener('click', closeModal);
    qtyDec.addEventListener('click', ()=> changeQty(-1));
    qtyInc.addEventListener('click', ()=> changeQty(1));
    addToCartBtn.addEventListener('click', onAddToCartFromModal);
    chatOwnerBtn.addEventListener('click', onChatOwnerFromModal);

    // chat events
    openChat.addEventListener('click', ()=> { chatWidget.style.display='flex'; chatFab.style.display='none'; });
    closeChat.addEventListener('click', ()=> { chatWidget.style.display='none'; chatFab.style.display='block'; });
    startChat.addEventListener('click', startWhatsAppChat);

    // update cart badge
    updateCartBadge();

    // fetch products
    fetchProducts();
  }

  async function fetchProducts(){
    try {
      const res = await fetch(API);
      if(!res.ok) throw new Error('network');
      const data = await res.json();
      allProducts = (data.products || []).map(p=>({
        id: p.id, title: p.title, description: p.description, price: Number(p.price), brand: p.brand || '—',
        category: p.category || '—', thumbnail: p.thumbnail || (p.images && p.images[0]) || '', stock: p.stock || 0
      }));
    } catch(err){
      console.warn('Fetch failed, using fallback', err);
      allProducts = fallbackProducts();
    }
    renderProducts(allProducts);
    populateFilters(allProducts);
  }

  function renderProducts(list){
    if(!productGrid) return;
    if(!list.length){ productGrid.innerHTML = '<div class="muted">No products found</div>'; return; }
    productGrid.innerHTML = list.map(p => productCardHTML(p)).join('');
    // attach events
    document.querySelectorAll('.card').forEach(el=>{
      el.addEventListener('click', (e)=>{
        // ignore if Quick Add clicked (button will have data-quick)
        if(e.target && e.target.dataset && e.target.dataset.quick) {
          const id = Number(e.target.dataset.id);
          quickAddToCart(id);
          return;
        }
        const id = Number(el.dataset.id);
        openModalById(id);
      });
    });
  }

  function productCardHTML(p){
    return `
      <article class="card" data-id="${p.id}" role="button" tabindex="0">
        <div class="media"><img src="${escapeHtml(p.thumbnail)}" alt="${escapeHtml(p.title)}"></div>
        <div class="title">${escapeHtml(p.title)}</div>
        <div class="meta"><div class="muted">${escapeHtml(p.brand)}</div><div class="price">₨ ${(p.price*ratePKR).toLocaleString()}</div></div>
        <div class="quick-row">
          <div class="tag">${escapeHtml(capitalize(p.category))}</div>
          <button class="btn" data-quick="1" data-id="${p.id}">+ Add</button>
        </div>
      </article>
    `;
  }

  function populateFilters(list){
    const cats = Array.from(new Set(list.map(p=>p.category))).sort();
    const brands = Array.from(new Set(list.map(p=>p.brand))).sort();
    categoryFilter.innerHTML = `<option value="all">All categories</option>` + cats.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(capitalize(c))}</option>`).join('');
    brandFilter.innerHTML = `<option value="all">All brands</option>` + brands.map(b=>`<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('');
  }

  function onFilterChange(){
    const q = (searchInput.value || '').trim().toLowerCase();
    const cat = categoryFilter.value;
    const brand = brandFilter.value;
    const filtered = allProducts.filter(p=>{
      if(cat !== 'all' && p.category !== cat) return false;
      if(brand !== 'all' && p.brand !== brand) return false;
      if(q){
        const hay = `${p.title} ${p.description} ${p.brand} ${p.category}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
    renderProducts(filtered);
  }

  function openModalById(id){
    currentProduct = allProducts.find(x=> x.id === Number(id));
    if(!currentProduct) return;
    openModal(currentProduct);
  }

  function openModal(p){
    modal.setAttribute('aria-hidden','false');
    modal.style.display = 'flex';
    modalImage.src = p.thumbnail;
    modalTitle.textContent = p.title;
    modalBrand.textContent = `Brand: ${p.brand}`;
    modalCategory.textContent = capitalize(p.category);
    modalDesc.textContent = p.description;
    modalPrice.textContent = `₨ ${(p.price*ratePKR).toLocaleString()}`;
    modalStock.textContent = p.stock ? `${p.stock} in stock` : '';
    currentQty = 1; qtyVal.textContent = currentQty;
    // focus for accessibility
    setTimeout(()=> modal.querySelector('.modal-panel')?.focus?.(), 80);
  }

  function closeModal(){
    modal.setAttribute('aria-hidden','true');
    modal.style.display = 'none';
    currentProduct = null;
  }
  function changeQty(delta){
    currentQty = Math.max(1, (currentQty || 1) + delta);
    qtyVal.textContent = currentQty;
  }

  function onAddToCartFromModal(){
    if(!currentProduct) return;
    addToCart(currentProduct, currentQty);
    closeModal();
    toast('Added to cart');
  }

  // Quick add (from card)
  function quickAddToCart(id){
    const p = allProducts.find(x=> x.id === Number(id));
    if(!p) return;
    addToCart(p, 1);
    animateQuickFeedback(id);
    toast('Added to cart');
  }

  function addToCart(product, qty){
    const key = 'blueMart_cart_v1';
    const cart = JSON.parse(localStorage.getItem(key) || '[]');
    const found = cart.find(i => i.id === product.id);
    if(found){ found.qty = Number(found.qty) + Number(qty); }
    else { cart.push({ id: product.id, title: product.title, price: product.price, qty: Number(qty), img: product.thumbnail, brand: product.brand, category: product.category }); }
    localStorage.setItem(key, JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge(){
    const key='blueMart_cart_v1';
    const cart = JSON.parse(localStorage.getItem(key) || '[]');
    const total = cart.reduce((s,i)=> s + Number(i.qty||0), 0);
    if(cartCountEl) cartCountEl.textContent = total || 0;
  }

  function animateQuickFeedback(id){
    const card = document.querySelector(`.card[data-id="${id}"]`);
    if(!card) return;
    card.animate([{transform:'scale(1)'},{transform:'scale(0.98)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});
  }

  function onChatOwnerFromModal(){
    const msg = currentProduct ? `Hi, I'm interested in ${currentProduct.title} (₨ ${(currentProduct.price*ratePKR).toLocaleString()}). Is it available?` : 'Hello, I have a question about your products.';
    openWhatsApp(msg);
  }

  function startWhatsAppChat(){
    const text = chatInput.value.trim() || 'Hello, I want to know about BlueMart products.';
    openWhatsApp(text);
  }

  function openWhatsApp(message){
    if(!OWNER_WHATSAPP || OWNER_WHATSAPP.includes('XXXX')) {
      alert('Please set owner WhatsApp number in store.html (window.OWNER_WHATSAPP).');
      return;
    }
    const url = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }

  function toggleTheme(){
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('blueMart_theme','' + (isDark ? 'dark' : 'light'));
    // ensure modal text is readable:
    setThemeColors();
  }

  function setThemeColors(){
    if(document.body.classList.contains('dark')){
      document.documentElement.style.setProperty('--card','#0f1724');
      document.documentElement.style.setProperty('--text','#e6eef9');
      document.documentElement.style.setProperty('--muted','#9aa4b2');
    } else {
      document.documentElement.style.setProperty('--card','#fff');
      document.documentElement.style.setProperty('--text','#0b243b');
      document.documentElement.style.setProperty('--muted','#6b7280');
    }
  }

  function logout(){
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('userEmail'); // keep data optional
    window.location.href = 'index.html';
  }

  // toast small helper
  function toast(msg, ms = 1600){
    const t = document.createElement('div');
    t.textContent = msg;
    t.style = 'position:fixed;right:20px;bottom:100px;background:linear-gradient(90deg,var(--primary),var(--accent));color:white;padding:10px 14px;border-radius:10px;box-shadow:0 10px 25px rgba(0,0,0,0.2);z-index:999';
    document.body.appendChild(t);
    setTimeout(()=> t.style.opacity='0', ms);
    setTimeout(()=> t.remove(), ms+350);
  }

  // small helpers
  function escapeHtml(s=''){ return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
  function capitalize(s=''){ return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function debounce(fn, wait=200){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), wait); }; }

  // on load apply persisted theme
  (function loadTheme(){
    const t = localStorage.getItem('blueMart_theme') || 'light';
    if(t === 'dark') document.body.classList.add('dark');
    setThemeColors();
    themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
  })();

  // fallback products (if fetch fails)
  function fallbackProducts(){
    return [
      { id: 101, title: 'Leather Bag', description:'Premium leather shoulder bag', price:2499, brand:'BagCo', category:'bags', thumbnail:'https://dummyimage.com/400x300/ddd/000&text=Bag', stock:10 },
      { id: 102, title: 'Classic Watch', description:'Minimal wrist watch', price:1999, brand:'TimeX', category:'watches', thumbnail:'https://dummyimage.com/400x300/ddd/000&text=Watch', stock:6 },
      { id: 103, title: 'Running Sneakers', description:'Comfort sneakers', price:3499, brand:'StepUp', category:'shoes', thumbnail:'https://dummyimage.com/400x300/ddd/000&text=Shoes', stock:4 }
    ];
  }

})();
