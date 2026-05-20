// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Orders Page (User Order History)
// ═══════════════════════════════════════════════════════

const OrdersPage = (() => {

  async function render(container) {
    if (!Auth.isLoggedIn()) {
      container.innerHTML = `
        <section class="section">
          <div class="container" style="max-width:560px; margin:0 auto;">
            <div class="login-prompt">
              <div class="login-prompt-emoji">📦</div>
              <h2 style="margin-bottom:0.75rem;">Sign In to View Orders</h2>
              <p style="color:var(--clr-text-muted); margin-bottom:1.5rem;">Track your order history and delivery status.</p>
              <button class="btn btn-primary btn-lg" onclick="Auth.signInWithGoogle()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Sign in with Google
              </button>
            </div>
          </div>
        </section>`;
      return;
    }

    // Show loading
    container.innerHTML = `
      <section class="section">
        <div class="container">
          <h1 class="page-title">📦 My Orders</h1>
          <p class="page-subtitle">Your order history and delivery status</p>
          <div style="text-align:center; padding:4rem; color:var(--clr-text-muted);">
            <div class="spinner" style="width:40px;height:40px;margin:0 auto 1rem;border-width:3px;"></div>
            Loading orders…
          </div>
        </div>
      </section>`;

    const user   = Auth.getUser();
    const orders = await DB.getUserOrders(user.uid);

    container.innerHTML = `
      <section class="section">
        <div class="container">
          <h1 class="page-title">📦 My Orders</h1>
          <p class="page-subtitle">${orders.length === 0 ? 'No orders yet.' : `${orders.length} order(s) found`}</p>
          ${orders.length === 0 ? _emptyOrders() : _ordersList(orders)}
        </div>
      </section>`;
  }

  function _emptyOrders() {
    return `
      <div class="empty-cart" style="padding:5rem 2rem;">
        <div class="empty-cart-emoji">📭</div>
        <h2>No orders yet</h2>
        <p style="margin-bottom:2rem; color:var(--clr-text-muted);">Start shopping and your order history will appear here.</p>
        <button class="btn btn-primary btn-lg" onclick="App.navigate('home')">🛍️ Shop Now</button>
      </div>`;
  }

  function _ordersList(orders) {
    return `
      <div class="orders-list">
        ${orders.map(order => _orderCard(order)).join('')}
      </div>`;
  }

  function _orderCard(order) {
    const statusClass = `status-${order.status || 'pending'}`;
    const statusLabel = _statusLabel(order.status);

    return `
      <div class="order-card">
        <div class="order-card-header">
          <div>
            <div class="order-id">Order #${order.id.slice(-8).toUpperCase()}</div>
            <div class="order-date">${UI.formatDate(order.createdAt)}</div>
          </div>
          <div class="order-status ${statusClass}">${statusLabel}</div>
        </div>
        <div class="order-card-body">
          <div class="order-items">
            ${(order.items || []).map(item => `
              <div class="order-item-chip">
                <span>${getFruitSvg(item.productId) ? '' : '🍎'}</span>
                <span>${item.productName}</span>
                <span style="color:var(--clr-text-muted);">× ${item.quantity} ${item.productUnit}</span>
              </div>`).join('')}
          </div>
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap:0.75rem; font-size:0.85rem;">
            <div>
              <div style="color:var(--clr-text-muted); font-size:0.75rem; font-weight:600; text-transform:uppercase; margin-bottom:0.25rem;">Delivery City</div>
              <div>📍 ${order.city || '—'}</div>
            </div>
            <div>
              <div style="color:var(--clr-text-muted); font-size:0.75rem; font-weight:600; text-transform:uppercase; margin-bottom:0.25rem;">Payment</div>
              <div>💵 ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}</div>
            </div>
            ${order.notes ? `
            <div>
              <div style="color:var(--clr-text-muted); font-size:0.75rem; font-weight:600; text-transform:uppercase; margin-bottom:0.25rem;">Notes</div>
              <div>${order.notes}</div>
            </div>` : ''}
          </div>
        </div>
        <div class="order-card-footer">
          <div>
            <span style="color:var(--clr-text-muted); font-size:0.8rem;">Subtotal: ${UI.formatPKR(order.subtotal)} + Delivery: ${UI.formatPKR(order.deliveryFee || 0)}</span>
          </div>
          <div class="order-total">${UI.formatPKR(order.total || 0)}</div>
        </div>
      </div>`;
  }

  function _statusLabel(status) {
    const labels = {
      pending:    '⏳ Pending',
      processing: '🔄 Processing',
      shipped:    '🚚 Shipped',
      delivered:  '✅ Delivered',
      cancelled:  '❌ Cancelled',
    };
    return labels[status] || '⏳ Pending';
  }

  return { render };
})();

window.OrdersPage = OrdersPage;
