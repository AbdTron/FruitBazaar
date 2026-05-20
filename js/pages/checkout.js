// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Checkout Page
// ═══════════════════════════════════════════════════════

const CheckoutPage = (() => {
  let _selectedCity = '';
  let _deliveryInfo = null;

  async function render(container) {
    if (!Auth.isLoggedIn()) {
      App.navigate('cart');
      return;
    }

    if (Cart.getItems().length === 0) {
      App.navigate('cart');
      return;
    }

    const user = Auth.getUser();

    container.innerHTML = `
      <section class="section">
        <div class="container">
          <h1 class="page-title">💳 Checkout</h1>
          <p class="page-subtitle">Almost there! Fill in your details and place your order.</p>

          <div class="checkout-layout">
            <!-- Checkout Form -->
            <form class="checkout-form" id="checkout-form" onsubmit="return false;">

              <!-- Customer Info -->
              <div class="form-section">
                <h3>👤 Personal Information</h3>
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label" for="co-name">Full Name *</label>
                    <input type="text" id="co-name" class="form-input"
                      value="${_escHtml(user.displayName || '')}"
                      placeholder="Muhammad Ahmed" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="co-phone">Phone Number *</label>
                    <input type="tel" id="co-phone" class="form-input"
                      placeholder="03XX-XXXXXXX" required />
                  </div>
                  <div class="form-group span-2">
                    <label class="form-label" for="co-email">Email Address</label>
                    <input type="email" id="co-email" class="form-input"
                      value="${_escHtml(user.email || '')}" readonly
                      style="opacity:0.7; cursor:default;" />
                  </div>
                </div>
              </div>

              <!-- Delivery Address -->
              <div class="form-section">
                <h3>📍 Delivery Address</h3>
                <div class="form-grid">
                  <div class="form-group span-2">
                    <label class="form-label" for="co-city">City *</label>
                    <select id="co-city" class="form-select" required
                      onchange="CheckoutPage.onCityChange(this.value)">
                      <option value="">— Select your city —</option>
                      ${_cityOptions()}
                    </select>
                  </div>
                  <div class="form-group span-2">
                    <label class="form-label" for="co-address">Street Address *</label>
                    <input type="text" id="co-address" class="form-input"
                      placeholder="House No., Street, Area" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="co-area">Area / Mohalla</label>
                    <input type="text" id="co-area" class="form-input"
                      placeholder="e.g. Gulshan-e-Ravi" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="co-postal">Postal Code</label>
                    <input type="text" id="co-postal" class="form-input"
                      placeholder="e.g. 54000" />
                  </div>
                </div>
                <div id="co-delivery-info" style="display:none; margin-top:1rem;" class="delivery-info"></div>
              </div>

              <!-- Notes -->
              <div class="form-section">
                <h3>📝 Order Notes <span style="font-size:0.85rem; font-weight:400; color:var(--clr-text-muted);">(Optional)</span></h3>
                <div class="form-group">
                  <textarea id="co-notes" class="form-textarea"
                    placeholder="Any special instructions? e.g. Ring the bell twice, deliver after 5 PM…"></textarea>
                </div>
              </div>

              <!-- Payment -->
              <div class="form-section">
                <h3>💵 Payment Method</h3>
                <div style="display:flex; flex-direction:column; gap:0.75rem;">
                  <label style="display:flex; align-items:center; gap:0.75rem; padding:1rem; background:var(--clr-surface-2); border:1px solid var(--clr-green); border-radius:var(--r-md); cursor:pointer;">
                    <input type="radio" name="payment" value="cod" checked style="accent-color:var(--clr-green); width:18px; height:18px;" />
                    <div>
                      <div style="font-weight:600;">💵 Cash on Delivery</div>
                      <div style="font-size:0.8rem; color:var(--clr-text-muted);">Pay when your order arrives. Safe and convenient.</div>
                    </div>
                  </label>
                  <label style="display:flex; align-items:center; gap:0.75rem; padding:1rem; background:var(--clr-surface); border:1px solid var(--clr-border); border-radius:var(--r-md); cursor:pointer; opacity:0.6;" title="Coming soon">
                    <input type="radio" name="payment" value="jazz" disabled style="width:18px; height:18px;" />
                    <div>
                      <div style="font-weight:600;">📱 JazzCash / Easypaisa</div>
                      <div style="font-size:0.8rem; color:var(--clr-text-muted);">Coming soon!</div>
                    </div>
                  </label>
                </div>
              </div>

            </form>

            <!-- Order Summary -->
            <div class="order-summary-card">
              <h3>🛒 Order Summary</h3>

              <div style="margin-bottom:1rem;">
                ${Cart.getItems().map(item => `
                  <div class="summary-row">
                    <span>${item.productName} × ${item.quantity} ${item.productUnit}</span>
                    <span class="amount">${UI.formatPKR(item.price * item.quantity)}</span>
                  </div>`).join('')}
              </div>

              <div id="co-summary-rows">
                <div class="summary-row">
                  <span>Subtotal</span>
                  <span class="amount">${UI.formatPKR(Cart.getSubtotal())}</span>
                </div>
                <div class="summary-row">
                  <span>Delivery Fee</span>
                  <span class="amount" id="co-delivery-fee">Select city</span>
                </div>
                <div class="summary-row total">
                  <span>Total</span>
                  <span class="amount text-gold" id="co-total">${UI.formatPKR(Cart.getSubtotal())}</span>
                </div>
              </div>

              <button class="btn btn-primary btn-full btn-lg" style="margin-top:1.5rem;"
                id="place-order-btn"
                onclick="CheckoutPage.placeOrder()">
                ✅ Place Order
              </button>

              <p style="font-size:0.75rem; color:var(--clr-text-dim); text-align:center; margin-top:1rem;">
                By placing your order you agree to our terms. Cash on Delivery available.
              </p>
            </div>
          </div>
        </div>
      </section>`;
  }

  // ── City options ───────────────────────────────────
  function _cityOptions() {
    const cities = getCitiesList();
    let currentProv = '';
    let html = '';
    for (const city of cities) {
      if (city.province !== currentProv) {
        if (currentProv) html += '</optgroup>';
        html += `<optgroup label="${city.province}">`;
        currentProv = city.province;
      }
      html += `<option value="${city.name}">${city.name}</option>`;
    }
    if (currentProv) html += '</optgroup>';
    return html;
  }

  // ── City change → update delivery fee ─────────────
  function onCityChange(city) {
    _selectedCity = city;
    const weight  = getCartWeightKg(Cart.getItems());
    _deliveryInfo = calculateDelivery(city, weight);

    const feeEl   = document.getElementById('co-delivery-fee');
    const totalEl = document.getElementById('co-total');
    const infoEl  = document.getElementById('co-delivery-info');

    if (_deliveryInfo && feeEl && totalEl) {
      const total = Cart.getSubtotal() + _deliveryInfo.fee;
      feeEl.textContent  = UI.formatPKR(_deliveryInfo.fee);
      totalEl.textContent = UI.formatPKR(total);
    }

    if (infoEl && _deliveryInfo) {
      infoEl.style.display = 'block';
      infoEl.innerHTML = `
        🚚 Delivery: <strong>${_deliveryInfo.days}</strong> · ~${_deliveryInfo.distance}km from Lahore`;
    }
  }

  // ── Place order ────────────────────────────────────
  async function placeOrder() {
    const user = Auth.getUser();
    if (!user) { App.navigate('cart'); return; }

    // Collect & validate form
    const name    = document.getElementById('co-name')?.value.trim();
    const phone   = document.getElementById('co-phone')?.value.trim();
    const city    = document.getElementById('co-city')?.value;
    const address = document.getElementById('co-address')?.value.trim();
    const area    = document.getElementById('co-area')?.value.trim();
    const postal  = document.getElementById('co-postal')?.value.trim();
    const notes   = document.getElementById('co-notes')?.value.trim();

    if (!name)    { UI.toast('Please enter your full name.', 'error');    return; }
    if (!phone)   { UI.toast('Please enter your phone number.', 'error'); return; }
    if (!city)    { UI.toast('Please select your city.', 'error');        return; }
    if (!address) { UI.toast('Please enter your address.', 'error');      return; }

    const phoneRegex = /^((\+92|0)3\d{9}|(\+92|0)\d{10})$/;
    if (!phoneRegex.test(phone.replace(/[-\s]/g, ''))) {
      UI.toast('Please enter a valid Pakistani phone number (03XX-XXXXXXX).', 'error');
      return;
    }

    const btn = document.getElementById('place-order-btn');
    UI.setLoading(btn, true);

    const delivFee   = _deliveryInfo ? _deliveryInfo.fee : 0;
    const subtotal   = Cart.getSubtotal();
    const cartItems  = Cart.getItems();

    try {
      const orderId = await DB.placeOrder({
        userId:        user.uid,
        userName:      name,
        userEmail:     user.email,
        userPhone:     phone,
        city,
        address:       `${address}${area ? ', ' + area : ''}${postal ? ' — ' + postal : ''}`,
        notes,
        items:         cartItems,
        subtotal,
        deliveryFee:   delivFee,
        total:         subtotal + delivFee,
        paymentMethod: 'cod',
      });

      // Build WhatsApp confirmation message
      const itemList = cartItems.map(i =>
        `• ${i.productName}: ${i.quantity} ${i.productUnit} = PKR ${(i.price * i.quantity).toFixed(0)}`
      ).join('\n');

      const waMsg = encodeURIComponent(
        `Assalam o Alaikum! 🥭\n\n` +
        `*New Order Placed on FruitBazaar*\n` +
        `Order ID: #${orderId.slice(-8).toUpperCase()}\n\n` +
        `👤 Customer: ${name}\n` +
        `📞 Phone: ${phone}\n` +
        `📍 City: ${city}\n` +
        `🏠 Address: ${address}\n\n` +
        `*Items:*\n${itemList}\n\n` +
        `Subtotal: PKR ${subtotal.toFixed(0)}\n` +
        `Delivery: PKR ${delivFee}\n` +
        `*Total: PKR ${(subtotal + delivFee).toFixed(0)}*\n\n` +
        `Payment: Cash on Delivery\n\n` +
        `Please confirm and process. Shukriya! 🙏`
      );

      const whatsapp = typeof BUSINESS_INFO !== 'undefined' ? BUSINESS_INFO.whatsapp : '923001234567';
      const waUrl    = `https://wa.me/${whatsapp}?text=${waMsg}`;

      Cart.clear();

      // Show success
      const container = document.getElementById('main-content');
      container.innerHTML = `
        <section class="section">
          <div class="container" style="max-width:640px; margin:0 auto;">
            <div class="order-success">
              <div class="success-icon">🎉</div>
              <h1 style="font-size:2rem; font-weight:800; margin-bottom:0.75rem;">Order Placed!</h1>
              <p style="color:var(--clr-text-muted); margin-bottom:0.5rem;">Your order <strong style="color:var(--clr-gold);">#${orderId.slice(-8).toUpperCase()}</strong> has been placed successfully.</p>
              <p style="color:var(--clr-text-muted); margin-bottom:2rem;">We'll deliver to <strong>${city}</strong> in <strong>${_deliveryInfo ? _deliveryInfo.days : '2–5 business days'}</strong>.</p>

              <div style="background:var(--clr-surface); border:1px solid var(--clr-border); border-radius:var(--r-lg); padding:1.5rem; margin-bottom:2rem; text-align:left;">
                <div class="summary-row"><span>Order Total</span><span class="amount text-gold">${UI.formatPKR(subtotal + delivFee)}</span></div>
                <div class="summary-row"><span>Payment</span><span>Cash on Delivery 💵</span></div>
                <div class="summary-row"><span>Delivery</span><span>${_deliveryInfo ? _deliveryInfo.days : '2–5 days'}</span></div>
              </div>

              <a href="${waUrl}" target="_blank" rel="noopener noreferrer"
                class="btn btn-whatsapp btn-lg btn-full" style="margin-bottom:1rem;">
                💬 Send Order to WhatsApp
              </a>
              <div style="display:flex; gap:1rem; justify-content:center; flex-wrap:wrap;">
                <button class="btn btn-secondary" onclick="App.navigate('orders')">📦 Track My Orders</button>
                <button class="btn btn-primary" onclick="App.navigate('home')">🛍️ Continue Shopping</button>
              </div>
            </div>
          </div>
        </section>`;

    } catch (err) {
      UI.setLoading(btn, false);
      UI.toast('Order failed: ' + err.message, 'error');
    }
  }

  function _escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { render, onCityChange, placeOrder };
})();

window.CheckoutPage = CheckoutPage;
