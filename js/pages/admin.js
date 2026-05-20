// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Admin Dashboard
// Tabs: Products | Orders | Support Chat
// New products: image upload → base64 → Firestore (free!)
// ═══════════════════════════════════════════════════════

const AdminPage = (() => {
  let _products      = [];
  let _orders        = [];
  let _conversations = [];
  let _activeTab     = 'products';
  let _chatUnsub     = null;   // Firestore real-time listener for chat
  let _selectedConv  = null;   // Currently open conversation
  let _msgUnsub      = null;   // Message listener for selected conversation

  // ── Render ─────────────────────────────────────────
  async function render(container) {
    if (!Auth.isAdmin()) {
      container.innerHTML = `
        <section class="section">
          <div class="container" style="max-width:500px;margin:0 auto;">
            <div class="access-denied">
              <div class="access-denied-emoji">🔒</div>
              <h2 style="margin-bottom:0.75rem;">Admin Access Required</h2>
              <p style="color:var(--clr-text-muted);margin-bottom:0.5rem;">This page is restricted to administrators.</p>
              ${Auth.isLoggedIn()
                ? `<p style="color:var(--clr-text-dim);font-size:0.85rem;margin-bottom:1.5rem;">Your account does not have admin privileges. Add <code>role: "admin"</code> to your Firestore user document.</p>`
                : `<p style="color:var(--clr-text-dim);font-size:0.85rem;margin-bottom:1.5rem;">Please sign in with an admin account.</p>`}
              ${Auth.isLoggedIn()
                ? `<button class="btn btn-secondary" onclick="App.navigate('home')">← Back to Home</button>`
                : `<button class="btn btn-primary" onclick="Auth.signInWithGoogle()">Sign In with Google</button>`}
            </div>
          </div>
        </section>`;
      return;
    }

    container.innerHTML = `
      <section class="section">
        <div class="container">
          <div style="text-align:center;padding:3rem;">
            <div class="spinner" style="width:40px;height:40px;margin:0 auto;border-width:3px;"></div>
          </div>
        </div>
      </section>`;

    [_products, _orders] = await Promise.all([DB.getProducts(), DB.getAllOrders()]);
    _renderDashboard(container);
  }

  // ── Main dashboard shell ───────────────────────────
  function _renderDashboard(container) {
    const pending  = _orders.filter(o => o.status === 'pending').length;
    const revenue  = _orders.filter(o => o.status !== 'cancelled')
                             .reduce((s, o) => s + (o.total || 0), 0);

    container.innerHTML = `
      <section class="section">
        <div class="container">

          <!-- Header -->
          <div class="admin-header">
            <div>
              <h1 class="page-title">⚙️ Admin Dashboard</h1>
              <p class="page-subtitle">Manage products, orders and customer support</p>
            </div>
            <button class="btn btn-primary" onclick="AdminPage.openAddProduct()">+ Add Product</button>
          </div>

          <!-- Stats -->
          <div class="admin-stats-grid">
            <div class="admin-stat-card">
              <div class="stat-icon green">🥭</div>
              <div class="stat-info"><div class="num">${_products.length}</div><div class="lbl">Products</div></div>
            </div>
            <div class="admin-stat-card">
              <div class="stat-icon gold">📦</div>
              <div class="stat-info"><div class="num">${_orders.length}</div><div class="lbl">Total Orders</div></div>
            </div>
            <div class="admin-stat-card">
              <div class="stat-icon blue">⏳</div>
              <div class="stat-info"><div class="num">${pending}</div><div class="lbl">Pending Orders</div></div>
            </div>
            <div class="admin-stat-card">
              <div class="stat-icon red">💰</div>
              <div class="stat-info"><div class="num">${UI.formatPKR(revenue)}</div><div class="lbl">Revenue</div></div>
            </div>
          </div>

          <!-- Tabs -->
          <div class="admin-tabs">
            <button class="admin-tab active" id="tab-products" onclick="AdminPage.switchTab('products')">🥭 Products (${_products.length})</button>
            <button class="admin-tab" id="tab-orders" onclick="AdminPage.switchTab('orders')">📦 Orders (${_orders.length})</button>
            <button class="admin-tab" id="tab-chat" onclick="AdminPage.switchTab('chat')">
              💬 Support Chat
              <span id="admin-chat-badge" class="chat-unread-badge" style="display:none;"></span>
            </button>
          </div>

          <!-- Tab Content -->
          <div id="admin-tab-content">${_productsTabHtml()}</div>
        </div>
      </section>`;

    // Start real-time conversations listener to show unread badge
    _subscribeConversations();
  }

  // ═══════════════════════════════════════════════════
  // TAB: PRODUCTS
  // ═══════════════════════════════════════════════════
  function _productsTabHtml() {
    return `
      <div class="data-table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Unit</th>
              <th>In Stock</th>
              <th>Rating</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${_products.map(p => `
              <tr>
                <td>${_productThumbHtml(p)}</td>
                <td>
                  <div style="font-weight:700;">${p.name}</div>
                  ${p.nameUrdu ? `<div style="font-family:'Segoe UI',sans-serif;direction:rtl;font-size:0.95rem;color:var(--clr-text-muted);">${p.nameUrdu}</div>` : ''}
                  ${p.isCustom ? '<span style="font-size:0.7rem;background:rgba(244,162,97,0.15);color:var(--clr-warning);padding:0.1rem 0.4rem;border-radius:4px;font-weight:600;">CUSTOM</span>' : ''}
                </td>
                <td style="text-transform:capitalize;">${p.category}</td>
                <td class="text-gold" style="font-weight:700;">${UI.formatPKR(p.price)}</td>
                <td>per ${p.unit}</td>
                <td>
                  <span class="in-stock-badge ${p.inStock ? 'yes' : 'no'}">
                    ${p.inStock ? '✓ Yes' : '✗ No'}
                  </span>
                </td>
                <td>⭐ ${(p.rating || 0).toFixed(1)} (${p.reviewCount || 0})</td>
                <td>
                  <div class="table-actions">
                    <button class="btn btn-secondary btn-sm" onclick="AdminPage.openEditProduct('${p.id}')">✏️ Edit</button>
                    <button class="btn btn-sm" style="background:rgba(244,162,97,0.15);color:var(--clr-warning);border:1px solid rgba(244,162,97,0.3);"
                      onclick="AdminPage.toggleStock('${p.id}', ${!p.inStock})">
                      ${p.inStock ? '🚫 Off' : '✅ On'}
                    </button>
                    ${p.isCustom ? `<button class="btn btn-sm btn-danger-soft" onclick="AdminPage.deleteProduct('${p.id}')">🗑️</button>` : ''}
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function _productThumbHtml(p) {
    if (p.svg) {
      return `<div style="width:44px;height:44px;">${p.svg}</div>`;
    }
    if (p.imageBase64) {
      return `<img src="${p.imageBase64}" alt="${p.name}" style="width:44px;height:44px;object-fit:cover;border-radius:8px;" />`;
    }
    return `<div style="width:44px;height:44px;background:var(--clr-surface-2);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.6rem;">🍎</div>`;
  }

  // ── Open Add New Product Modal ─────────────────────
  function openAddProduct() {
    window._pendingImageBase64 = null;
    UI.openModal(`
      <h2 style="margin-bottom:1.5rem;">➕ Add New Product</h2>
      <form id="add-product-form" class="product-form" onsubmit="return false;">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Product Name (English) *</label>
            <input type="text" id="ap-name" class="form-input" placeholder="e.g. Watermelon" required />
          </div>
          <div class="form-group">
            <label class="form-label">اردو نام</label>
            <input type="text" id="ap-urdu" class="form-input" placeholder="e.g. تربوز" style="direction:rtl;font-family:'Segoe UI',sans-serif;" />
          </div>
          <div class="form-group">
            <label class="form-label">Category *</label>
            <select id="ap-category" class="form-select" required>
              <option value="tropical">🥭 Tropical</option>
              <option value="citrus">🍊 Citrus</option>
              <option value="berries">🍓 Berries</option>
              <option value="temperate">🍎 Temperate</option>
              <option value="other">🌿 Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Unit *</label>
            <select id="ap-unit" class="form-select" required>
              <option value="kg">kg</option>
              <option value="dozen">dozen</option>
              <option value="piece">piece</option>
              <option value="pack">pack</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Price (PKR) *</label>
            <input type="number" id="ap-price" class="form-input" placeholder="e.g. 250" min="1" max="99999" step="1" required />
          </div>
          <div class="form-group">
            <label class="form-label">Weight per unit (kg)</label>
            <input type="number" id="ap-weight" class="form-input" placeholder="e.g. 1" min="0.1" step="0.1" value="1" />
          </div>
          <div class="form-group span-2">
            <label class="form-label">Description</label>
            <textarea id="ap-desc" class="form-textarea" rows="2" placeholder="Short description of the product quality, origin, etc."></textarea>
          </div>
          <div class="form-group span-2">
            ${ImageUtils.imagePickerHtml('ap-image-input', 'ap-preview')}
            <p style="font-size:0.8rem;color:var(--clr-text-muted);margin-top:0.5rem;">
              💡 Image is auto-compressed to ~300×300px and stored directly in Firestore. No Firebase Storage needed.
            </p>
          </div>
        </div>
        <div style="display:flex;gap:1rem;justify-content:flex-end;margin-top:1rem;">
          <button class="btn btn-secondary" type="button" onclick="UI.closeModal()">Cancel</button>
          <button class="btn btn-primary" type="button" id="save-new-product-btn" onclick="AdminPage.saveNewProduct()">
            💾 Add Product
          </button>
        </div>
      </form>
    `, { wide: true });
  }

  // ── Save New Product ───────────────────────────────
  async function saveNewProduct() {
    const name     = document.getElementById('ap-name')?.value.trim();
    const nameUrdu = document.getElementById('ap-urdu')?.value.trim();
    const category = document.getElementById('ap-category')?.value;
    const unit     = document.getElementById('ap-unit')?.value;
    const price    = parseFloat(document.getElementById('ap-price')?.value);
    const weight   = parseFloat(document.getElementById('ap-weight')?.value) || 1;
    const desc     = document.getElementById('ap-desc')?.value.trim();
    const imageB64 = window._pendingImageBase64 || null;

    if (!name)         { UI.toast('Product name is required.', 'error'); return; }
    if (!price || price < 1) { UI.toast('Please enter a valid price.', 'error'); return; }

    const btn = document.getElementById('save-new-product-btn');
    UI.setLoading(btn, true);

    try {
      await DB.addProduct({
        name, nameUrdu, category, unit, price,
        description:   desc || '',
        weightPerUnit: weight,
        inStock:       true,
        minQty:        0.5,
        maxQty:        20,
        stepQty:       0.5,
        imageBase64:   imageB64,
        tags:          [category, name.toLowerCase()],
      });

      UI.toast(`✅ ${name} added successfully!`, 'success');
      UI.closeModal();
      window._pendingImageBase64 = null;

      // Refresh product list
      _products = await DB.getProducts();
      if (_activeTab === 'products') {
        document.getElementById('admin-tab-content').innerHTML = _productsTabHtml();
      }
    } catch (err) {
      UI.setLoading(btn, false);
      UI.toast('Error: ' + err.message, 'error');
    }
  }

  // ── Edit existing product modal ────────────────────
  function openEditProduct(productId) {
    const p = _products.find(x => x.id === productId);
    if (!p) return;
    window._pendingImageBase64 = null;

    UI.openModal(`
      <h2 style="margin-bottom:1.5rem;">✏️ Edit: ${p.name}</h2>
      <form class="product-form" onsubmit="return false;">

        ${p.isCustom ? `
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Product Name (English)</label>
              <input type="text" id="ep-name" class="form-input" value="${_escHtml(p.name)}" />
            </div>
            <div class="form-group">
              <label class="form-label">اردو نام</label>
              <input type="text" id="ep-urdu" class="form-input" value="${_escHtml(p.nameUrdu || '')}" style="direction:rtl;font-family:'Segoe UI',sans-serif;" />
            </div>
          </div>
        ` : ''}

        <div class="form-group">
          <label class="form-label">Price (PKR per ${p.unit})</label>
          <input type="number" id="ep-price" class="form-input" value="${p.price}" min="1" max="99999" step="1" required />
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea id="ep-desc" class="form-textarea" rows="3">${_escHtml(p.description)}</textarea>
        </div>
        <div class="form-group">
          <label style="display:flex;align-items:center;gap:0.75rem;cursor:pointer;">
            <input type="checkbox" id="ep-instock" ${p.inStock ? 'checked' : ''}
              style="width:18px;height:18px;accent-color:var(--clr-green);" />
            <span class="form-label" style="margin:0;">In Stock</span>
          </label>
        </div>

        ${p.isCustom ? `
          <!-- Image Update for custom products -->
          <div class="form-group">
            <label class="form-label">Update Image</label>
            ${p.imageBase64 ? `<img src="${p.imageBase64}" alt="Current" style="width:80px;height:80px;object-fit:cover;border-radius:8px;display:block;margin-bottom:0.75rem;" />` : ''}
            ${ImageUtils.imagePickerHtml('ep-image-input', 'ep-preview')}
          </div>
        ` : `
          <div style="padding:0.75rem 1rem;background:rgba(45,154,88,0.07);border-radius:var(--r-md);font-size:0.82rem;color:var(--clr-text-muted);">
            💡 This is a built-in product with an embedded SVG illustration. Image cannot be changed.
          </div>
        `}

        <div style="display:flex;gap:1rem;justify-content:flex-end;margin-top:1rem;">
          <button class="btn btn-secondary" onclick="UI.closeModal()">Cancel</button>
          <button class="btn btn-primary" id="save-product-btn" onclick="AdminPage.saveProduct('${p.id}', ${p.isCustom})">
            💾 Save Changes
          </button>
        </div>
      </form>
    `, { wide: false });
  }

  // ── Save product edits ─────────────────────────────
  async function saveProduct(productId, isCustom) {
    const price   = parseFloat(document.getElementById('ep-price')?.value);
    const desc    = document.getElementById('ep-desc')?.value.trim();
    const inStock = document.getElementById('ep-instock')?.checked;

    if (!price || price < 1) { UI.toast('Invalid price.', 'error'); return; }

    const updates = { price, description: desc, inStock };

    if (isCustom) {
      const name     = document.getElementById('ep-name')?.value.trim();
      const nameUrdu = document.getElementById('ep-urdu')?.value.trim();
      if (name) updates.name = name;
      if (nameUrdu !== undefined) updates.nameUrdu = nameUrdu;
      // Only update image if a new one was uploaded
      if (window._pendingImageBase64) {
        updates.imageBase64 = window._pendingImageBase64;
        window._pendingImageBase64 = null;
      }
    }

    const btn = document.getElementById('save-product-btn');
    UI.setLoading(btn, true);

    try {
      await DB.updateProduct(productId, updates);
      UI.toast('✅ Product updated!', 'success');
      UI.closeModal();
      _products = await DB.getProducts();
      if (_activeTab === 'products') {
        document.getElementById('admin-tab-content').innerHTML = _productsTabHtml();
      }
    } catch (err) {
      UI.setLoading(btn, false);
      UI.toast('Error: ' + err.message, 'error');
    }
  }

  // ── Delete custom product ──────────────────────────
  async function deleteProduct(productId) {
    const confirmed = await UI.confirm('Permanently delete this product?', 'Delete Product');
    if (!confirmed) return;
    try {
      await DB.deleteProduct(productId);
      UI.toast('Product deleted.', 'info');
      _products = await DB.getProducts();
      if (_activeTab === 'products') {
        document.getElementById('admin-tab-content').innerHTML = _productsTabHtml();
      }
    } catch (err) {
      UI.toast('Error: ' + err.message, 'error');
    }
  }

  // ── Toggle stock ───────────────────────────────────
  async function toggleStock(productId, newValue) {
    try {
      await DB.updateProduct(productId, { inStock: newValue });
      UI.toast(`${newValue ? '✅ In stock' : '🚫 Out of stock'}`, 'success');
      _products = await DB.getProducts();
      if (_activeTab === 'products') {
        document.getElementById('admin-tab-content').innerHTML = _productsTabHtml();
      }
    } catch (err) {
      UI.toast('Error: ' + err.message, 'error');
    }
  }

  // ═══════════════════════════════════════════════════
  // TAB: ORDERS
  // ═══════════════════════════════════════════════════
  function _ordersTabHtml() {
    if (_orders.length === 0) {
      return `<p style="text-align:center;padding:3rem;color:var(--clr-text-muted);">No orders yet.</p>`;
    }
    return `
      <div class="data-table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Order ID</th><th>Customer</th><th>Phone</th>
              <th>City</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${_orders.map(order => `
              <tr>
                <td><code style="font-size:0.8rem;color:var(--clr-gold);">#${order.id.slice(-8).toUpperCase()}</code></td>
                <td>
                  <div style="font-weight:600;">${_escHtml(order.userName || '—')}</div>
                  <div style="font-size:0.75rem;color:var(--clr-text-muted);">${_escHtml(order.userEmail || '')}</div>
                </td>
                <td style="font-size:0.85rem;">${_escHtml(order.userPhone || '—')}</td>
                <td>📍 ${_escHtml(order.city || '—')}</td>
                <td>
                  ${(order.items || []).map(i =>
                    `<div style="font-size:0.8rem;">${_escHtml(i.productName)} × ${i.quantity}</div>`
                  ).join('')}
                </td>
                <td class="text-gold" style="font-weight:700;">${UI.formatPKR(order.total || 0)}</td>
                <td style="font-size:0.8rem;color:var(--clr-text-muted);">${UI.formatDate(order.createdAt)}</td>
                <td>
                  <select class="status-select" onchange="AdminPage.updateStatus('${order.id}', this.value)">
                    ${['pending','processing','shipped','delivered','cancelled'].map(s =>
                      `<option value="${s}" ${order.status === s ? 'selected' : ''}>${_statusLabel(s)}</option>`
                    ).join('')}
                  </select>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  async function updateStatus(orderId, status) {
    try {
      await DB.updateOrderStatus(orderId, status);
      UI.toast(`Order → ${_statusLabel(status)}`, 'success');
      const order = _orders.find(o => o.id === orderId);
      if (order) order.status = status;
    } catch (err) {
      UI.toast('Error: ' + err.message, 'error');
    }
  }

  // ═══════════════════════════════════════════════════
  // TAB: SUPPORT CHAT
  // ═══════════════════════════════════════════════════
  function _chatTabHtml() {
    return `
      <div class="admin-chat-layout" id="admin-chat-layout">
        <!-- Conversation List (left) -->
        <div class="admin-conv-list" id="admin-conv-list">
          <div style="padding:1rem;border-bottom:1px solid var(--clr-border);font-weight:700;font-size:0.9rem;">
            💬 Conversations
          </div>
          <div id="conv-list-items" style="overflow-y:auto;flex:1;">
            <div style="text-align:center;padding:2rem;color:var(--clr-text-muted);font-size:0.85rem;">
              <div class="spinner" style="width:24px;height:24px;margin:0 auto 0.5rem;border-width:2px;"></div>
              Loading…
            </div>
          </div>
        </div>

        <!-- Message Pane (right) -->
        <div class="admin-msg-pane" id="admin-msg-pane">
          <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--clr-text-muted);flex-direction:column;gap:1rem;">
            <div style="font-size:3rem;">💬</div>
            <p>Select a conversation to start chatting</p>
          </div>
        </div>
      </div>`;
  }

  // ── Subscribe to all conversations ─────────────────
  function _subscribeConversations() {
    if (_chatUnsub) _chatUnsub();
    _chatUnsub = DB.subscribeToConversations((convs) => {
      _conversations = convs;
      _updateConvBadge(convs);
      if (_activeTab === 'chat') {
        _renderConvList(convs);
      }
    });
  }

  function _updateConvBadge(convs) {
    const totalUnread = convs.reduce((s, c) => s + (c.unreadForAdmin || 0), 0);
    const badge = document.getElementById('admin-chat-badge');
    if (badge) {
      if (totalUnread > 0) {
        badge.textContent = totalUnread > 99 ? '99+' : totalUnread;
        badge.style.display = 'inline-flex';
      } else {
        badge.style.display = 'none';
      }
    }
  }

  function _renderConvList(convs) {
    const container = document.getElementById('conv-list-items');
    if (!container) return;

    if (convs.length === 0) {
      container.innerHTML = `
        <div style="text-align:center;padding:2rem;color:var(--clr-text-muted);font-size:0.85rem;">
          No conversations yet
        </div>`;
      return;
    }

    container.innerHTML = convs.map(conv => {
      const unread   = conv.unreadForAdmin || 0;
      const lastMsg  = conv.lastMessage ? conv.lastMessage.slice(0, 40) + (conv.lastMessage.length > 40 ? '…' : '') : '';
      const lastTime = conv.lastMessageAt?.toDate ? conv.lastMessageAt.toDate().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }) : '';
      const initial  = (conv.userName || 'U')[0].toUpperCase();
      const isActive = _selectedConv === conv.id;

      return `
        <div class="conv-item ${isActive ? 'active' : ''} ${unread > 0 ? 'has-unread' : ''}"
          onclick="AdminPage.openConversation('${conv.id}', '${_escHtml(conv.userName || 'User')}')">
          <div class="conv-avatar">${initial}</div>
          <div class="conv-info">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="conv-name">${_escHtml(conv.userName || 'Unknown User')}</span>
              <span class="conv-time">${lastTime}</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="conv-last-msg">${_escHtml(lastMsg)}</span>
              ${unread > 0 ? `<span class="conv-unread-dot">${unread}</span>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');
  }

  // ── Open a specific conversation ───────────────────
  async function openConversation(userId, userName) {
    _selectedConv = userId;

    // Update active state in list
    document.querySelectorAll('.conv-item').forEach(el =>
      el.classList.toggle('active', el.onclick?.toString().includes(`'${userId}'`))
    );

    // Render message pane
    const pane = document.getElementById('admin-msg-pane');
    if (!pane) return;

    pane.innerHTML = `
      <div style="
        display:flex;flex-direction:column;height:100%;
        background:var(--clr-surface);border-radius:0 var(--r-lg) var(--r-lg) 0;
      ">
        <!-- Pane header -->
        <div style="
          padding:1rem 1.25rem;
          border-bottom:1px solid var(--clr-border);
          display:flex;align-items:center;gap:0.75rem;
          background:var(--clr-surface-2);
          border-radius:0 var(--r-lg) 0 0;
        ">
          <div class="conv-avatar" style="width:36px;height:36px;font-size:0.9rem;">${userName[0].toUpperCase()}</div>
          <div>
            <div style="font-weight:700;font-size:0.95rem;">${_escHtml(userName)}</div>
            <div style="font-size:0.75rem;color:var(--clr-green-light);">● Online</div>
          </div>
        </div>

        <!-- Messages -->
        <div id="admin-messages" style="flex:1;overflow-y:auto;padding:1.25rem;display:flex;flex-direction:column;gap:0.75rem;scroll-behavior:smooth;"></div>

        <!-- Input -->
        <div style="
          padding:1rem;
          border-top:1px solid var(--clr-border);
          display:flex;gap:0.75rem;align-items:flex-end;
          background:var(--clr-surface-2);
          border-radius:0 0 var(--r-lg) 0;
        ">
          <textarea
            id="admin-chat-input"
            placeholder="Type your reply…"
            rows="1"
            style="
              flex:1;background:var(--clr-bg-2);border:1px solid var(--clr-border);
              border-radius:var(--r-md);color:var(--clr-text);font-size:0.9rem;
              padding:0.6rem 1rem;resize:none;max-height:100px;font-family:var(--font);
            "
            oninput="this.style.height='auto';this.style.height=Math.min(this.scrollHeight,100)+'px'"
            onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();AdminPage.sendAdminMessage('${userId}');}"
          ></textarea>
          <button class="btn btn-primary" style="padding:0.6rem 1rem;flex-shrink:0;"
            onclick="AdminPage.sendAdminMessage('${userId}')">
            Send ➤
          </button>
        </div>
      </div>`;

    // Inject chat styles if not already there
    if (!document.getElementById('chat-styles')) {
      const style = document.createElement('style');
      style.id = 'chat-styles';
      style.textContent = `
        .chat-bubble-me{background:linear-gradient(135deg,var(--clr-green),var(--clr-green-dark));color:#fff;padding:0.6rem 1rem;border-radius:18px 18px 4px 18px;font-size:0.9rem;line-height:1.5;word-break:break-word;white-space:pre-wrap;}
        .chat-bubble-them{background:var(--clr-surface-2);border:1px solid var(--clr-border);color:var(--clr-text);padding:0.6rem 1rem;border-radius:18px 18px 18px 4px;font-size:0.9rem;line-height:1.5;word-break:break-word;white-space:pre-wrap;}
        .chat-time{font-size:0.68rem;color:var(--clr-text-dim);}
        .chat-date-divider{text-align:center;position:relative;margin:0.5rem 0;}
        .chat-date-divider span{background:var(--clr-surface);padding:0.2rem 0.75rem;border-radius:var(--r-full);font-size:0.72rem;color:var(--clr-text-dim);border:1px solid var(--clr-border);}
      `;
      document.head.appendChild(style);
    }

    // Subscribe to messages
    if (_msgUnsub) _msgUnsub();
    _msgUnsub = DB.subscribeToMessages(userId, (messages) => {
      _renderAdminMessages(messages);
    });

    // Mark as read
    await DB.markMessagesRead(userId, 'admin');
  }

  function _renderAdminMessages(messages) {
    const container = document.getElementById('admin-messages');
    if (!container) return;

    const adminUser = Auth.getUser();

    if (messages.length === 0) {
      container.innerHTML = `<div style="text-align:center;color:var(--clr-text-dim);font-size:0.85rem;padding:1rem;">No messages yet</div>`;
      return;
    }

    let lastDate = '';
    let html = '';

    for (const msg of messages) {
      const isAdmin = msg.senderRole === 'admin';
      const ts      = msg.createdAt?.toDate ? msg.createdAt.toDate() : new Date();
      const time    = ts.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
      const date    = ts.toLocaleDateString('en-PK', { weekday: 'long', month: 'short', day: 'numeric' });

      if (date !== lastDate) {
        html += `<div class="chat-date-divider"><span>${date}</span></div>`;
        lastDate = date;
      }

      html += `
        <div style="display:flex;justify-content:${isAdmin ? 'flex-end' : 'flex-start'};">
          <div style="display:flex;flex-direction:column;gap:0.2rem;max-width:72%;">
            ${!isAdmin ? `<div style="font-size:0.72rem;color:var(--clr-text-muted);font-weight:600;">${_escHtml(msg.senderName)}</div>` : ''}
            <div class="${isAdmin ? 'chat-bubble-me' : 'chat-bubble-them'}">${_escHtml(msg.content)}</div>
            <div class="chat-time" style="${isAdmin ? 'text-align:right' : ''}">${time}</div>
          </div>
        </div>`;
    }

    container.innerHTML = html;
    container.scrollTop = container.scrollHeight;
  }

  async function sendAdminMessage(conversationId) {
    const input   = document.getElementById('admin-chat-input');
    const content = input?.value.trim();
    const user    = Auth.getUser();
    if (!content || !user) return;

    input.value = '';
    input.style.height = '';

    try {
      await DB.sendMessage(
        conversationId,
        user.uid,
        user.displayName || 'Admin',
        'admin',
        content
      );
      // Re-mark as read (admin just read everything)
      await DB.markMessagesRead(conversationId, 'admin');
    } catch (err) {
      UI.toast('Failed to send: ' + err.message, 'error');
    }
  }

  // ── Tab switch ─────────────────────────────────────
  function switchTab(tab) {
    _activeTab = tab;
    document.querySelectorAll('.admin-tab').forEach(t =>
      t.classList.toggle('active', t.id === `tab-${tab}`)
    );

    switch (tab) {
      case 'products':
        document.getElementById('admin-tab-content').innerHTML = _productsTabHtml();
        break;
      case 'orders':
        document.getElementById('admin-tab-content').innerHTML = _ordersTabHtml();
        break;
      case 'chat':
        document.getElementById('admin-tab-content').innerHTML = _chatTabHtml();
        _renderConvList(_conversations);
        break;
    }
  }

  // ── Cleanup ────────────────────────────────────────
  function cleanup() {
    if (_chatUnsub) { _chatUnsub(); _chatUnsub = null; }
    if (_msgUnsub)  { _msgUnsub();  _msgUnsub  = null; }
  }

  function _statusLabel(status) {
    const map = {
      pending: '⏳ Pending', processing: '🔄 Processing',
      shipped: '🚚 Shipped', delivered: '✅ Delivered', cancelled: '❌ Cancelled',
    };
    return map[status] || status;
  }

  function _escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  return {
    render, cleanup,
    switchTab,
    openAddProduct, saveNewProduct,
    openEditProduct, saveProduct,
    deleteProduct, toggleStock,
    updateStatus,
    openConversation, sendAdminMessage,
  };
})();

window.AdminPage = AdminPage;
