// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Cart Page
// ═══════════════════════════════════════════════════════

const CartPage = (() => {
  let _selectedCity = '';
  let _deliveryInfo = null;
  let _products     = [];

  async function render(container) {
    // Load products for SVG lookup
    _products = await DB.getProducts();

    const items = Cart.getItems();
    const isEmpty = items.length === 0;

    container.innerHTML = `
      <section class="section">
        <div class="container">
          <h1 class="page-title">🛒 My Cart</h1>
          <p class="page-subtitle">${isEmpty ? 'Your cart is empty.' : `${items.length} item(s) in your cart`}</p>

          ${isEmpty ? _emptyCartHtml() : _fullCartHtml(items)}
        </div>
      </section>`;

    if (!isEmpty) {
      _updateSummary();
    }
  }

  function _emptyCartHtml() {
    return `
      <div class="empty-cart">
        <div class="empty-cart-emoji">🧺</div>
        <h2>Your cart is empty</h2>
        <p style="margin-bottom:2rem; color:var(--clr-text-muted);">Add some fresh fruits to get started!</p>
        <button class="btn btn-primary btn-lg" onclick="App.navigate('home')">
          🛍️ Browse Fruits
        </button>
      </div>`;
  }

  function _fullCartHtml(items) {
    return `
      <div class="cart-layout">
        <!-- Cart Items -->
        <div>
          <div class="cart-items-list" id="cart-items-list">
            ${items.map(item => _cartItemHtml(item)).join('')}
          </div>

          <div style="margin-top:1.5rem; display:flex; gap:1rem; flex-wrap:wrap;">
            <button class="btn btn-secondary" onclick="App.navigate('home')">← Continue Shopping</button>
            <button class="btn btn-danger btn-sm" onclick="CartPage.clearCart()">🗑️ Clear Cart</button>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="order-summary-card">
          <h3>Order Summary</h3>

          <!-- Delivery City Selector -->
          <div class="delivery-selector">
            <label>📍 Delivery City</label>
            <select class="city-select" id="city-select" onchange="CartPage.onCityChange(this.value)">
              <option value="">— Select your city —</option>
              ${_cityOptions()}
            </select>
            <div id="delivery-info-box" class="delivery-info" style="display:none;"></div>
          </div>

          <!-- Summary Rows -->
          <div id="summary-rows">
            <div class="summary-row">
              <span>Subtotal</span>
              <span class="amount" id="summary-subtotal">${UI.formatPKR(Cart.getSubtotal())}</span>
            </div>
            <div class="summary-row">
              <span>Delivery Fee</span>
              <span class="amount" id="summary-delivery">Select city</span>
            </div>
            <div class="summary-row total">
              <span>Total</span>
              <span class="amount text-gold" id="summary-total">${UI.formatPKR(Cart.getSubtotal())}</span>
            </div>
          </div>

          <button class="btn btn-primary btn-full btn-lg mt-6" id="checkout-btn"
            onclick="CartPage.proceedToCheckout()" style="margin-top:1.5rem;">
            💳 Proceed to Checkout
          </button>

          <a id="whatsapp-order-btn"
             href="#"
             target="_blank" rel="noopener noreferrer"
             class="btn btn-whatsapp btn-full mt-4"
             style="margin-top:0.75rem; display:flex;">
            💬 Order via WhatsApp
          </a>

          <p style="font-size:0.75rem; color:var(--clr-text-dim); text-align:center; margin-top:1rem;">
            🔒 Cash on Delivery available. Secure checkout.
          </p>
        </div>
      </div>`;
  }

  function _cartItemHtml(item) {
    const product = _products.find(p => p.id === item.productId);
    const svg     = product ? product.svg : getFruitSvg(item.productId);
    const total   = item.price * item.quantity;
    const catalog = FRUIT_CATALOG.find(f => f.id === item.productId) || {};
    const step    = catalog.stepQty || 0.5;
    const min     = catalog.minQty  || 0.5;
    const max     = catalog.maxQty  || 20;

    return `
      <div class="cart-item" id="cart-item-${item.productId}">
        <div class="cart-item-img">${svg}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.productName}</div>
          <div class="cart-item-price-per">${UI.formatPKR(item.price)} / ${item.productUnit}</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="CartPage.changeQty('${item.productId}', ${-step}, ${min}, ${max})">−</button>
          <input
            type="number"
            class="qty-input"
            value="${item.quantity}"
            min="${min}" max="${max}" step="${step}"
            style="width:70px;"
            onchange="CartPage.setQty('${item.productId}', this.value, ${min}, ${max})"
          />
          <button class="qty-btn" onclick="CartPage.changeQty('${item.productId}', ${step}, ${min}, ${max})">+</button>
        </div>
        <div class="cart-item-total">${UI.formatPKR(total)}</div>
        <button class="remove-item-btn" onclick="CartPage.removeItem('${item.productId}')" title="Remove">✕</button>
      </div>`;
  }

  function _cityOptions() {
    const cities = getCitiesList();
    let currentProvince = '';
    let html = '';
    for (const city of cities) {
      const zone = ZONE_FEES[city.zone];
      if (city.province !== currentProvince) {
        if (currentProvince) html += '</optgroup>';
        html += `<optgroup label="${city.province}">`;
        currentProvince = city.province;
      }
      html += `<option value="${city.name}">${city.name} — ${zone.label}</option>`;
    }
    if (currentProvince) html += '</optgroup>';
    return html;
  }

  // ── Quantity controls ──────────────────────────────
  function changeQty(productId, delta, min, max) {
    const current = Cart.getItemQty(productId);
    const newQty  = parseFloat(Math.min(max, Math.max(min, current + delta)).toFixed(2));
    Cart.updateQuantity(productId, newQty);
    _refreshItem(productId);
  }

  function setQty(productId, value, min, max) {
    const qty = parseFloat(value);
    if (isNaN(qty) || qty < min) {
      removeItem(productId);
      return;
    }
    Cart.updateQuantity(productId, Math.min(max, qty));
    _refreshItem(productId);
  }

  function removeItem(productId) {
    Cart.removeItem(productId);
    const el = document.getElementById(`cart-item-${productId}`);
    if (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateX(30px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => {
        if (Cart.getItems().length === 0) {
          App.navigate('cart');
        } else {
          el.remove();
          _updateSummary();
        }
      }, 250);
    }
  }

  function clearCart() {
    UI.confirm('Remove all items from your cart?', 'Clear Cart').then(yes => {
      if (yes) {
        Cart.clear();
        App.navigate('cart');
        UI.toast('Cart cleared', 'info');
      }
    });
  }

  // ── Refresh single item row ────────────────────────
  function _refreshItem(productId) {
    const item    = Cart.getItems().find(i => i.productId === productId);
    const el      = document.getElementById(`cart-item-${productId}`);
    if (!item || !el) return;

    const input = el.querySelector('input[type=number]');
    const total = el.querySelector('.cart-item-total');
    if (input) input.value = item.quantity;
    if (total) total.textContent = UI.formatPKR(item.price * item.quantity);
    _updateSummary();
  }

  // ── City change ────────────────────────────────────
  function onCityChange(city) {
    _selectedCity = city;
    const weight  = getCartWeightKg(Cart.getItems());
    _deliveryInfo = calculateDelivery(city, weight);
    _updateSummary();
    _updateWhatsAppLink();

    const infoBox = document.getElementById('delivery-info-box');
    if (!infoBox) return;
    if (_deliveryInfo) {
      infoBox.style.display = 'block';
      infoBox.innerHTML = `
        🚚 Estimated delivery: <strong>${_deliveryInfo.days}</strong><br/>
        📦 ~${_deliveryInfo.distance} km from Lahore (Zone ${_deliveryInfo.zone})`;
    } else {
      infoBox.style.display = 'none';
    }
  }

  // ── Update summary numbers ─────────────────────────
  function _updateSummary() {
    const subtotal  = Cart.getSubtotal();
    const delivFee  = _deliveryInfo ? _deliveryInfo.fee : 0;
    const total     = subtotal + delivFee;

    const elSub   = document.getElementById('summary-subtotal');
    const elDeliv = document.getElementById('summary-delivery');
    const elTotal = document.getElementById('summary-total');

    if (elSub)   elSub.textContent   = UI.formatPKR(subtotal);
    if (elDeliv) elDeliv.textContent = _deliveryInfo ? UI.formatPKR(delivFee) : 'Select city';
    if (elTotal) elTotal.textContent = UI.formatPKR(total);
  }

  // ── Build WhatsApp order link ──────────────────────
  function _updateWhatsAppLink() {
    const btn  = document.getElementById('whatsapp-order-btn');
    if (!btn)  return;

    const items    = Cart.getItems();
    const subtotal = Cart.getSubtotal();
    const delivFee = _deliveryInfo ? _deliveryInfo.fee : 0;
    const total    = subtotal + delivFee;

    const itemList = items.map(i =>
      `• ${i.productName}: ${i.quantity} ${i.productUnit} × PKR ${i.price} = PKR ${(i.price * i.quantity).toFixed(0)}`
    ).join('\n');

    const msg = encodeURIComponent(
      `Assalam o Alaikum! 🥭\n\n` +
      `*FruitBazaar Order Request*\n\n` +
      `${itemList}\n\n` +
      `Subtotal: PKR ${subtotal.toFixed(0)}\n` +
      `Delivery to ${_selectedCity || '?'}: PKR ${delivFee}\n` +
      `*Total: PKR ${total.toFixed(0)}*\n\n` +
      `Please confirm my order. Thank you!`
    );

    const whatsapp = typeof BUSINESS_INFO !== 'undefined' ? BUSINESS_INFO.whatsapp : '923001234567';
    btn.href = `https://wa.me/${whatsapp}?text=${msg}`;
  }

  // ── Proceed to checkout ────────────────────────────
  function proceedToCheckout() {
    if (!Auth.isLoggedIn()) {
      UI.openModal(`
        <div class="login-prompt">
          <div class="login-prompt-emoji">🔐</div>
          <h2 style="margin-bottom:0.75rem;">Sign In to Continue</h2>
          <p style="color:var(--clr-text-muted); margin-bottom:1.5rem;">Please sign in to place your order. We need your details to deliver to you.</p>
          <button class="btn btn-primary btn-lg" onclick="Auth.signInWithGoogle(); UI.closeModal();">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
        </div>
      `);
      return;
    }
    App.navigate('checkout');
  }

  return {
    render,
    changeQty,
    setQty,
    removeItem,
    clearCart,
    onCityChange,
    proceedToCheckout,
  };
})();

window.CartPage = CartPage;
