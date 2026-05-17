/* ─── BuBu Closet — site-wide functional layer ─── */
(function () {
  const LS_CART = 'bubu.cart';
  const LS_WISH = 'bubu.wish';

  // ── Storage helpers ───────────────────────────────────
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const cart = () => load(LS_CART, []);
  const wish = () => load(LS_WISH, []);

  // ── Toast ─────────────────────────────────────────────
  function toast(msg, kind) {
    let host = document.getElementById('bubu-toasts');
    if (!host) {
      host = document.createElement('div');
      host.id = 'bubu-toasts';
      host.style.cssText = 'position:fixed;top:80px;right:24px;display:flex;flex-direction:column;gap:8px;z-index:9999;pointer-events:none;';
      document.body.appendChild(host);
    }
    const t = document.createElement('div');
    const bg = kind === 'wish' ? '#e8a8b8' : '#c4694f';
    t.style.cssText = `background:${bg};color:#fff;padding:12px 18px;border-radius:50px;font:700 13px Nunito,sans-serif;letter-spacing:.03em;box-shadow:0 8px 24px rgba(0,0,0,.18);transform:translateX(40px);opacity:0;transition:.25s;pointer-events:auto;`;
    t.textContent = msg;
    host.appendChild(t);
    requestAnimationFrame(() => { t.style.transform = 'translateX(0)'; t.style.opacity = '1'; });
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(40px)'; setTimeout(() => t.remove(), 300); }, 2200);
  }

  // ── Counters ──────────────────────────────────────────
  function refreshCounts() {
    const c = cart().reduce((s, i) => s + i.qty, 0);
    const w = wish().length;
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = c; el.style.display = c ? '' : ''; });
    document.querySelectorAll('[data-wish-count]').forEach(el => el.textContent = w);
  }

  // ── Cart actions ──────────────────────────────────────
  function addToCart(p) {
    const c = cart();
    const ex = c.find(x => x.id === p.id && x.color === p.color && x.size === p.size);
    if (ex) ex.qty += p.qty || 1;
    else c.push({ id: p.id, name: p.name, price: p.price, color: p.color || '', size: p.size || '', qty: p.qty || 1, img: p.img || '' });
    save(LS_CART, c);
    refreshCounts();
    toast(`Added to cart: ${p.name}`);
    openCart();
  }
  function updateQty(idx, delta) {
    const c = cart();
    if (!c[idx]) return;
    c[idx].qty += delta;
    if (c[idx].qty < 1) c.splice(idx, 1);
    save(LS_CART, c);
    refreshCounts(); renderCart();
  }
  function removeFromCart(idx) {
    const c = cart(); c.splice(idx, 1); save(LS_CART, c);
    refreshCounts(); renderCart();
  }

  // ── Wishlist ──────────────────────────────────────────
  function toggleWish(p) {
    const w = wish();
    const i = w.findIndex(x => x.id === p.id);
    if (i > -1) { w.splice(i, 1); save(LS_WISH, w); refreshCounts(); toast(`Removed from wishlist`, 'wish'); }
    else { w.push(p); save(LS_WISH, w); refreshCounts(); toast(`♡ Added to wishlist: ${p.name}`, 'wish'); }
    document.querySelectorAll(`[data-wish-toggle="${p.id}"]`).forEach(el => el.classList.toggle('wished', wish().some(x => x.id === p.id)));
  }
  function isWished(id) { return wish().some(x => x.id === id); }

  // ── Cart drawer ───────────────────────────────────────
  function buildCartDrawer() {
    if (document.getElementById('bubu-drawer')) return;
    const html = `
      <div id="bubu-overlay" style="display:none;position:fixed;inset:0;background:rgba(44,26,14,.5);z-index:9990;opacity:0;transition:opacity .3s;"></div>
      <aside id="bubu-drawer" style="position:fixed;top:0;right:0;width:420px;max-width:100vw;height:100vh;background:#fff;z-index:9991;transform:translateX(100%);transition:transform .35s cubic-bezier(.4,0,.2,1);display:flex;flex-direction:column;box-shadow:-8px 0 32px rgba(44,26,14,.15);">
        <header style="display:flex;justify-content:space-between;align-items:center;padding:22px 24px;border-bottom:1px solid #e0cfbf;">
          <h3 style="font:900 17px Nunito;letter-spacing:.06em;text-transform:uppercase;color:#2c1a0e;">Your Cart</h3>
          <button id="bubu-drawer-close" aria-label="Close" style="background:none;border:none;cursor:pointer;width:32px;height:32px;display:flex;align-items:center;justify-content:center;color:#2c1a0e;font-size:22px;line-height:1;">×</button>
        </header>
        <div id="bubu-cart-body" style="flex:1;overflow-y:auto;padding:8px 24px;"></div>
        <footer id="bubu-cart-foot" style="border-top:1px solid #e0cfbf;padding:20px 24px;background:#faf5f0;"></footer>
      </aside>`;
    document.body.insertAdjacentHTML('beforeend', html);
    document.getElementById('bubu-drawer-close').onclick = closeCart;
    document.getElementById('bubu-overlay').onclick = closeCart;
  }
  function renderCart() {
    const body = document.getElementById('bubu-cart-body');
    const foot = document.getElementById('bubu-cart-foot');
    if (!body) return;
    const c = cart();
    if (!c.length) {
      body.innerHTML = `<div style="text-align:center;padding:60px 20px;color:#9a7060;">
        <div style="font-size:50px;margin-bottom:14px;">🧺</div>
        <p style="font:700 14px Nunito;color:#2c1a0e;margin-bottom:6px;">Your cart is empty</p>
        <p style="font:400 13px Nunito;">Add some cute outfits for Labubu!</p>
      </div>`;
      foot.innerHTML = `<button onclick="bubu.closeCart()" style="width:100%;padding:14px;background:#c4694f;color:#fff;border:none;border-radius:50px;font:700 14px Nunito;letter-spacing:.04em;cursor:pointer;">CONTINUE SHOPPING</button>`;
      return;
    }
    body.innerHTML = c.map((it, i) => `
      <div style="display:flex;gap:14px;padding:16px 0;border-bottom:1px solid #e0cfbf;align-items:center;">
        <div style="width:72px;height:72px;background:#f3e8dc;border-radius:10px;overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;">
          ${it.img ? `<img src="${it.img}" alt="" style="width:100%;height:100%;object-fit:cover;">` : '🧸'}
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font:700 13.5px Nunito;color:#2c1a0e;margin-bottom:2px;">${it.name}</div>
          <div style="font:500 11.5px Nunito;color:#9a7060;margin-bottom:8px;">${it.color}${it.size ? ' · ' + it.size : ''}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="display:flex;align-items:center;gap:6px;border:1px solid #e0cfbf;border-radius:50px;padding:2px;">
              <button onclick="bubu.updateQty(${i},-1)" style="width:22px;height:22px;border:none;background:none;cursor:pointer;font-size:14px;">−</button>
              <span style="font:700 12px Nunito;min-width:18px;text-align:center;">${it.qty}</span>
              <button onclick="bubu.updateQty(${i},1)" style="width:22px;height:22px;border:none;background:none;cursor:pointer;font-size:14px;">+</button>
            </div>
            <strong style="font:800 14px Nunito;color:#2c1a0e;">$${(it.price * it.qty).toFixed(2)}</strong>
          </div>
        </div>
        <button onclick="bubu.removeFromCart(${i})" title="Remove" style="background:none;border:none;cursor:pointer;color:#9a7060;width:24px;height:24px;font-size:18px;line-height:1;align-self:flex-start;">×</button>
      </div>`).join('');
    const sub = c.reduce((s, x) => s + x.price * x.qty, 0);
    const ship = sub >= 49 ? 0 : 4.99;
    foot.innerHTML = `
      <div style="display:flex;justify-content:space-between;font:600 13px Nunito;color:#6b4535;margin-bottom:5px;"><span>Subtotal</span><span>$${sub.toFixed(2)}</span></div>
      <div style="display:flex;justify-content:space-between;font:600 13px Nunito;color:#6b4535;margin-bottom:10px;"><span>Shipping</span><span>${ship ? '$' + ship.toFixed(2) : 'FREE'}</span></div>
      <div style="display:flex;justify-content:space-between;font:900 16px Nunito;color:#2c1a0e;margin-bottom:14px;"><span>Total</span><span>$${(sub + ship).toFixed(2)}</span></div>
      <button onclick="bubu.checkout()" style="width:100%;padding:14px;background:#c4694f;color:#fff;border:none;border-radius:50px;font:800 14px Nunito;letter-spacing:.04em;cursor:pointer;">CHECKOUT →</button>`;
  }
  function openCart() {
    buildCartDrawer();
    renderCart();
    const o = document.getElementById('bubu-overlay'), d = document.getElementById('bubu-drawer');
    o.style.display = 'block';
    requestAnimationFrame(() => { o.style.opacity = '1'; d.style.transform = 'translateX(0)'; });
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    const o = document.getElementById('bubu-overlay'), d = document.getElementById('bubu-drawer');
    if (!o) return;
    o.style.opacity = '0'; d.style.transform = 'translateX(100%)';
    setTimeout(() => { o.style.display = 'none'; }, 350);
    document.body.style.overflow = '';
  }
  function checkout() {
    if (!cart().length) return;
    toast('🎉 Order placed! (demo)');
    save(LS_CART, []); refreshCounts(); renderCart();
    setTimeout(closeCart, 1200);
  }

  // ── Search overlay ────────────────────────────────────
  const ALL_PRODUCTS = [
    { id: 'denim',    name: 'Denim Overall Set',    price: 24.99, img: 'img/card-denim.png',   cat: 'sets',     tags: 'denim overalls bucket hat top bottom', colors: ['#2a4a80','#6a6a72','#f0e8d8'],          rating: 4.9, reviews: 312, sold: 1840, dateAdded: '2026-03-12', isNew: false, isBest: true },
    { id: 'hoodie',   name: 'Fluffy Bunny Hoodie',  price: 22.99, img: 'img/card-hoodie.png',  cat: 'tops',     tags: 'hoodie fluffy bunny cream top',          colors: ['#f4c5b5','#f0e8d8','#5a3820'],           rating: 4.9, reviews: 128, sold: 1620, dateAdded: '2026-05-10', isNew: true,  isBest: true, link: 'product.html' },
    { id: 'sweater',  name: 'Cozy Sweater Set',     price: 23.99, img: 'img/card-sweater.png', cat: 'sets',     tags: 'sweater cozy beret glasses top',         colors: ['#5a3820','#dfc298','#f8f0e4'],           rating: 4.8, reviews: 187, sold: 1340, dateAdded: '2026-02-20', isNew: false, isBest: true },
    { id: 'casual',   name: 'Casual Day Outfit',    price: 21.99, img: 'img/card-casual.png',  cat: 'sets',     tags: 'casual striped bag day',                 colors: ['#2a4a80','#4a8878','#e8d8c8','#6a6a72'], rating: 4.7, reviews: 96,  sold: 980,  dateAdded: '2026-04-28', isNew: true,  isBest: false },
    { id: 'pink',     name: 'Pink Overalls',        price: 18.99, img: 'img/card-hoodie.png',  cat: 'bottoms',  tags: 'pink overalls bottom',                   colors: ['#f4c5b5','#cc8098'],                     rating: 4.8, reviews: 64,  sold: 720,  dateAdded: '2026-03-30', isNew: false, isBest: false },
    { id: 'hat',      name: 'Labubu Bucket Hat',    price: 12.99, img: 'img/cat-hats.png',     cat: 'hats',     tags: 'bucket hat headwear accessory',          colors: ['#b89850','#c8b8a8','#5a3820'],           rating: 4.9, reviews: 234, sold: 2110, dateAdded: '2026-01-15', isNew: false, isBest: true },
    { id: 'shoes',    name: 'Classic Sneakers',     price:  9.99, img: 'img/cat-shoes.png',    cat: 'shoes',    tags: 'shoes sneakers footwear accessory',      colors: ['#e8e4e0','#2c1a0e','#f4c5b5'],           rating: 4.6, reviews: 78,  sold: 540,  dateAdded: '2026-05-02', isNew: true,  isBest: false },
    { id: 'glasses',  name: 'Round Glasses',        price:  6.99, img: 'img/cat-glasses.png',  cat: 'glasses',  tags: 'glasses accessory new',                  colors: ['#2c1a0e','#c4694f','#e8a820'],           rating: 4.7, reviews: 42,  sold: 380,  dateAdded: '2026-05-14', isNew: true,  isBest: false },
    { id: 'bag',      name: 'Mini Crossbody Bag',   price: 11.99, img: 'img/cat-bags.png',     cat: 'bags',     tags: 'bag accessory crossbody',                colors: ['#dfc298','#5a3820','#f4c5b5'],           rating: 4.8, reviews: 156, sold: 1280, dateAdded: '2026-02-08', isNew: false, isBest: true },
    { id: 'beret',    name: 'Mini Beret',           price:  8.99, img: 'img/cat-hats.png',     cat: 'hats',     tags: 'beret hat french accessory',             colors: ['#2c1a0e','#c4694f','#4a8878'],           rating: 4.5, reviews: 51,  sold: 410,  dateAdded: '2026-04-18', isNew: true,  isBest: false },
    { id: 'tote',     name: 'Canvas Tote',          price: 10.99, img: 'img/cat-bags.png',     cat: 'bags',     tags: 'tote bag canvas accessory',              colors: ['#f0e8d8','#dfc298'],                     rating: 4.6, reviews: 38,  sold: 290,  dateAdded: '2026-03-22', isNew: false, isBest: false },
    { id: 'boots',    name: 'Cozy Boots',           price: 13.99, img: 'img/cat-shoes.png',    cat: 'shoes',    tags: 'boots shoes footwear winter',            colors: ['#5a3820','#2c1a0e'],                     rating: 4.7, reviews: 89,  sold: 670,  dateAdded: '2026-02-14', isNew: false, isBest: false },
  ];
  function buildSearch() {
    if (document.getElementById('bubu-search')) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div id="bubu-search" style="display:none;position:fixed;inset:0;background:rgba(44,26,14,.45);z-index:9992;opacity:0;transition:opacity .2s;">
        <div style="background:#fff;max-width:680px;margin:80px auto 0;border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(44,26,14,.25);">
          <div style="display:flex;align-items:center;gap:12px;padding:18px 24px;border-bottom:1px solid #e0cfbf;">
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="#9a7060" fill="none" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input id="bubu-search-input" placeholder="Search for outfits, accessories..." style="flex:1;border:none;outline:none;font:500 16px Nunito;color:#2c1a0e;background:transparent;">
            <button id="bubu-search-close" style="background:none;border:none;cursor:pointer;font-size:22px;color:#9a7060;line-height:1;">×</button>
          </div>
          <div id="bubu-search-results" style="max-height:60vh;overflow-y:auto;padding:8px 0;"></div>
        </div>
      </div>`);
    const input = document.getElementById('bubu-search-input');
    const results = document.getElementById('bubu-search-results');
    function render(q) {
      q = (q || '').trim().toLowerCase();
      const list = q ? ALL_PRODUCTS.filter(p => (p.name + ' ' + p.tags).toLowerCase().includes(q)) : ALL_PRODUCTS.slice(0, 5);
      results.innerHTML = list.length ? list.map(p => `
        <a href="${p.link || 'product.html'}" style="display:flex;align-items:center;gap:14px;padding:12px 24px;text-decoration:none;color:inherit;transition:background .15s;" onmouseover="this.style.background='#faf5f0'" onmouseout="this.style.background=''">
          <div style="width:50px;height:50px;border-radius:10px;background:#f3e8dc;overflow:hidden;flex-shrink:0;"><img src="${p.img}" style="width:100%;height:100%;object-fit:cover;"></div>
          <div style="flex:1;"><div style="font:700 13.5px Nunito;color:#2c1a0e;">${p.name}</div><div style="font:600 13px Nunito;color:#c4694f;">$${p.price.toFixed(2)}</div></div>
        </a>`).join('') : `<div style="padding:40px;text-align:center;color:#9a7060;font:500 13px Nunito;">No results for "${q}" — try "hoodie" or "hat"</div>`;
    }
    input.oninput = e => render(e.target.value);
    document.getElementById('bubu-search-close').onclick = closeSearch;
    document.getElementById('bubu-search').addEventListener('click', e => { if (e.target.id === 'bubu-search') closeSearch(); });
    render('');
  }
  function openSearch() {
    buildSearch();
    const s = document.getElementById('bubu-search');
    s.style.display = 'block';
    requestAnimationFrame(() => s.style.opacity = '1');
    setTimeout(() => document.getElementById('bubu-search-input').focus(), 100);
  }
  function closeSearch() {
    const s = document.getElementById('bubu-search');
    s.style.opacity = '0';
    setTimeout(() => s.style.display = 'none', 200);
  }

  // ── Account modal ─────────────────────────────────────
  function openAccount() {
    if (document.getElementById('bubu-acct')) { document.getElementById('bubu-acct').style.display = 'flex'; return; }
    document.body.insertAdjacentHTML('beforeend', `
      <div id="bubu-acct" style="position:fixed;inset:0;background:rgba(44,26,14,.5);z-index:9993;display:flex;align-items:center;justify-content:center;padding:20px;" onclick="if(event.target===this)this.style.display='none'">
        <div style="background:#fff;border-radius:18px;padding:36px;max-width:380px;width:100%;text-align:center;">
          <div style="font-size:48px;margin-bottom:8px;">👋</div>
          <h3 style="font:900 22px Nunito;color:#2c1a0e;margin-bottom:6px;">Welcome back!</h3>
          <p style="font:500 13px Nunito;color:#9a7060;margin-bottom:24px;">Sign in to track orders &amp; save favorites</p>
          <input placeholder="Email" style="width:100%;padding:14px 18px;border:1.5px solid #e0cfbf;border-radius:50px;font:500 13px Nunito;margin-bottom:10px;outline:none;">
          <input placeholder="Password" type="password" style="width:100%;padding:14px 18px;border:1.5px solid #e0cfbf;border-radius:50px;font:500 13px Nunito;margin-bottom:14px;outline:none;">
          <button onclick="bubu.toast('Signed in! (demo)');document.getElementById('bubu-acct').style.display='none'" style="width:100%;padding:14px;background:#c4694f;color:#fff;border:none;border-radius:50px;font:800 13.5px Nunito;letter-spacing:.04em;cursor:pointer;margin-bottom:10px;">SIGN IN</button>
          <button onclick="document.getElementById('bubu-acct').style.display='none'" style="background:none;border:none;color:#9a7060;font:600 12px Nunito;cursor:pointer;">Continue as guest</button>
        </div>
      </div>`);
  }

  // ── Render product card (for dynamic grids) ───────────
  function renderCard(p, opts) {
    opts = opts || {};
    const badge = opts.badge ? `<span class="pc-badge${opts.badgeClass ? ' ' + opts.badgeClass : ''}">${opts.badge}</span>` : '';
    const wished = wish().some(w => w.id === p.id);
    const swatches = (p.colors || ['#dfc298', '#c4694f', '#f4c5b5']).map(c => `<div class="sw" style="background:${c};"></div>`).join('');
    return `
      <a href="${p.link || 'product.html'}" class="pc" data-product-id="${p.id}">
        <div class="pc-img">
          ${badge}
          <button class="pc-wish ${wished ? 'wished' : ''}" data-wish-toggle="${p.id}" title="Add to wishlist" onclick="event.preventDefault();event.stopPropagation();">
            <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
          <img src="${p.img}" alt="${p.name}">
        </div>
        <div class="pc-body">
          <div class="pc-name">${p.name}</div>
          <div class="pc-price">$${p.price.toFixed(2)}</div>
          <div class="pc-ft">
            <div class="swatches">${swatches}</div>
            <button class="btn-cart" data-add="${p.id}" title="Add to cart" onclick="event.preventDefault();event.stopPropagation();">
              <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            </button>
          </div>
        </div>
      </a>`;
  }

  // ── Footer injection (shared across pages) ────────────
  function injectFooter() {
    if (document.querySelector('.footer')) return;
    const f = document.createElement('footer');
    f.className = 'footer';
    f.innerHTML = `
      <div class="foot-grid">
        <div class="foot-brand">
          <img src="img/logo-full.png" alt="BuBu Closet">
          <p>Adorable, high-quality outfits for your favorite little troublemaker. Made with love for Labubu lovers worldwide. 🧡</p>
          <div class="foot-socials">
            <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>
            <a href="#" aria-label="TikTok"><svg viewBox="0 0 24 24"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg></a>
            <a href="#" aria-label="Pinterest"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="8" y1="22" x2="14" y2="9"/></svg></a>
            <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg></a>
          </div>
        </div>
        <div class="foot-col">
          <h4>Shop</h4>
          <ul>
            <li><a href="shop.html">All Products</a></li>
            <li><a href="new-in.html">New Arrivals</a></li>
            <li><a href="best-sellers.html">Best Sellers</a></li>
            <li><a href="accessories.html">Accessories</a></li>
            <li><a href="shop.html?cat=tops">Tops</a></li>
            <li><a href="shop.html?cat=bottoms">Bottoms</a></li>
          </ul>
        </div>
        <div class="foot-col">
          <h4>Help</h4>
          <ul>
            <li><a href="#" onclick="bubu.toast('FAQ page coming soon')">FAQ</a></li>
            <li><a href="#" onclick="bubu.toast('Shipping info')">Shipping</a></li>
            <li><a href="#" onclick="bubu.toast('Returns policy')">Returns</a></li>
            <li><a href="#" onclick="bubu.toast('Size guide')">Size Guide</a></li>
            <li><a href="#" onclick="bubu.toast('Track your order')">Track Order</a></li>
          </ul>
        </div>
        <div class="foot-col">
          <h4>Company</h4>
          <ul>
            <li><a href="about.html">About Us</a></li>
            <li><a href="#" onclick="bubu.toast('Hello! Email us at hi@bubucloset.com')">Contact</a></li>
            <li><a href="#" onclick="bubu.toast('Press kit')">Press</a></li>
            <li><a href="#" onclick="bubu.toast('Wholesale inquiries')">Wholesale</a></li>
            <li><a href="#" onclick="bubu.toast('Gift cards')">Gift Cards</a></li>
          </ul>
        </div>
        <div class="foot-col foot-news">
          <h4>Stay Cute</h4>
          <p>Get 10% off your first order &amp; first-look at new drops.</p>
          <input id="bubu-news" placeholder="your@email.com" type="email">
          <button onclick="(function(){var v=document.getElementById('bubu-news').value;if(v&&v.includes('@')){bubu.toast('🧡 Welcome to the family!');document.getElementById('bubu-news').value=''}else bubu.toast('Enter a valid email')})()">SUBSCRIBE</button>
        </div>
      </div>
      <div class="foot-bottom">
        <span>© 2026 BuBu Closet — Made with 🧡 for Labubu lovers</span>
        <div class="foot-bottom-r">
          <a href="#" onclick="bubu.toast('Privacy policy')">Privacy</a>
          <a href="#" onclick="bubu.toast('Terms of service')">Terms</a>
          <a href="#" onclick="bubu.toast('Cookie settings')">Cookies</a>
        </div>
      </div>`;
    document.body.appendChild(f);
  }

  // ── Wire DOM ──────────────────────────────────────────
  function wire() {
    injectFooter();
    // Cart icons
    document.querySelectorAll('[data-action="cart"]').forEach(el => el.onclick = e => { e.preventDefault(); openCart(); });
    // Search
    document.querySelectorAll('[data-action="search"]').forEach(el => el.onclick = e => { e.preventDefault(); openSearch(); });
    // Account
    document.querySelectorAll('[data-action="account"]').forEach(el => el.onclick = e => { e.preventDefault(); openAccount(); });

    // Quick Add buttons on product cards
    document.querySelectorAll('[data-add]').forEach(btn => {
      btn.onclick = e => {
        e.preventDefault(); e.stopPropagation();
        const id = btn.dataset.add;
        const p = ALL_PRODUCTS.find(x => x.id === id);
        if (p) addToCart({ id: p.id, name: p.name, price: p.price, img: p.img, color: 'Default', size: 'One Size', qty: 1 });
      };
    });

    // Mark wished hearts
    document.querySelectorAll('[data-wish-toggle]').forEach(el => {
      el.classList.toggle('wished', isWished(el.dataset.wishToggle));
      el.onclick = e => {
        e.preventDefault(); e.stopPropagation();
        const id = el.dataset.wishToggle;
        const p = ALL_PRODUCTS.find(x => x.id === id) || { id, name: id };
        toggleWish({ id: p.id, name: p.name, price: p.price, img: p.img });
      };
    });

    // ESC closes drawers
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeCart(); closeSearch(); }
    });

    refreshCounts();
  }

  // ── Expose ────────────────────────────────────────────
  window.bubu = {
    addToCart, openCart, closeCart, updateQty, removeFromCart, checkout,
    openSearch, closeSearch, openAccount, toggleWish, isWished, toast,
    renderCard, refreshCounts, rewire: wire,
    products: ALL_PRODUCTS,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
