// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Home Page (Product Listing)
// ═══════════════════════════════════════════════════════

const HomePage = (() => {
  let _products  = [];
  let _filtered  = [];
  let _activeCategory = 'all';
  let _searchQuery    = '';

  // ── Render ─────────────────────────────────────────
  async function render(container) {
    container.innerHTML = `
      <!-- HERO -->
      <section class="hero">
        <div class="hero-floating-fruits" id="hero-fruits"></div>
        <div class="container">
          <div class="hero-content">
            <div class="hero-text">
              <div class="hero-badge">🇵🇰 &nbsp;Delivering Across Pakistan</div>
              <h1 class="hero-title">
                Farm-Fresh <span class="highlight">Fruits</span><br/>
                At Your Door
              </h1>
              <p class="hero-sub">
                Premium quality mangoes, grapes, apples and more — sourced from Pakistan's finest orchards and delivered straight to your doorstep.
              </p>
              <div class="hero-actions">
                <button class="btn btn-primary btn-lg" onclick="document.getElementById('products-section').scrollIntoView({behavior:'smooth'})">
                  🛒 Shop Now
                </button>
                <a class="btn btn-secondary btn-lg"
                   href="https://wa.me/${typeof BUSINESS_INFO !== 'undefined' ? BUSINESS_INFO.whatsapp : '923001234567'}?text=Hello%21%20I%27d%20like%20to%20place%20a%20bulk%20order."
                   target="_blank" rel="noopener noreferrer">
                  💬 Bulk Order via WhatsApp
                </a>
              </div>
              <div class="hero-stats">
                <div class="stat-item">
                  <div class="stat-num">50+</div>
                  <div class="stat-label">Cities Delivered</div>
                </div>
                <div class="stat-item">
                  <div class="stat-num">1,000+</div>
                  <div class="stat-label">Happy Customers</div>
                </div>
                <div class="stat-item">
                  <div class="stat-num">8</div>
                  <div class="stat-label">Premium Fruits</div>
                </div>
              </div>
            </div>
            <div class="hero-visual">
              <div class="hero-fruit-showcase">
                <div class="glow-ring"></div>
                <div class="hero-main-fruit" id="hero-main-fruit"></div>
                <div class="hero-orbit-fruit"><span style="font-size:2rem;">🍇</span></div>
                <div class="hero-orbit-fruit"><span style="font-size:2rem;">🍎</span></div>
                <div class="hero-orbit-fruit"><span style="font-size:2rem;">🍊</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- PRODUCTS -->
      <section id="products-section" class="section">
        <div class="container">
          <div class="section-header">
            <div class="section-label">🌿 Our Catalog</div>
            <h2 class="section-title">Fresh Fruits, Premium Quality</h2>
            <p class="section-sub">Handpicked from the best orchards across Pakistan. Delivered fresh to your home.</p>
          </div>

          <!-- Search + Filter -->
          <div class="search-filter-bar">
            <div class="search-wrapper">
              <span class="search-icon">🔍</span>
              <input
                type="search"
                id="fruit-search"
                class="search-input"
                placeholder="Search fruits… e.g. mango, آم"
                autocomplete="off"
                oninput="HomePage.onSearch(this.value)"
              />
            </div>
            <div class="filter-chips" id="filter-chips">
              <button class="filter-chip active" data-cat="all" onclick="HomePage.onFilter('all')">All Fruits</button>
              <button class="filter-chip" data-cat="tropical" onclick="HomePage.onFilter('tropical')">🥭 Tropical</button>
              <button class="filter-chip" data-cat="citrus" onclick="HomePage.onFilter('citrus')">🍊 Citrus</button>
              <button class="filter-chip" data-cat="berries" onclick="HomePage.onFilter('berries')">🍓 Berries</button>
              <button class="filter-chip" data-cat="temperate" onclick="HomePage.onFilter('temperate')">🍎 Temperate</button>
            </div>
          </div>

          <!-- Product Grid -->
          <div class="products-grid" id="products-grid">
            ${_skeletonGrid()}
          </div>
        </div>
      </section>

      <!-- WHY US SECTION -->
      <section class="section-sm" style="background: var(--clr-bg-2); border-top:1px solid var(--clr-border); border-bottom:1px solid var(--clr-border);">
        <div class="container">
          <div class="section-header text-center">
            <div class="section-label">✨ Why FruitBazaar</div>
            <h2 class="section-title">Fresh. Fast. Trusted.</h2>
          </div>
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:2rem; margin-top:1rem;">
            ${[
              ['🌿', 'Farm to Doorstep', 'Direct from orchards, no middlemen. Maximum freshness guaranteed.'],
              ['🚚', 'All Pakistan Delivery', 'We deliver to 50+ cities across all 4 provinces.'],
              ['⚖️', 'Accurate Weight', 'Digital weighing at dispatch. You pay for exactly what you get.'],
              ['💬', 'WhatsApp Support', 'Real human support via WhatsApp. No bots, just helpful staff.'],
            ].map(([icon, title, desc]) => `
              <div style="text-align:center; padding:1.5rem; background:var(--clr-surface); border:1px solid var(--clr-border); border-radius:var(--r-lg);">
                <div style="font-size:2.5rem; margin-bottom:1rem;">${icon}</div>
                <h4 style="margin-bottom:0.5rem; font-size:1rem;">${title}</h4>
                <p style="font-size:0.85rem; color:var(--clr-text-muted);">${desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    // Start loading products
    _loadProducts();

    // Animate hero fruit
    _animateHero();

    // Floating fruits background
    _spawnFloatingFruits();
  }

  // ── Load & display products ────────────────────────
  async function _loadProducts() {
    _products = await DB.getProducts();
    _filtered  = [..._products];
    _renderGrid();
  }

  function _renderGrid() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    const results = _applyFilters(_products);

    if (results.length === 0) {
      grid.innerHTML = `
        <div class="no-results">
          <div class="no-results-emoji">🔍</div>
          <h3>No fruits found</h3>
          <p style="margin-top:0.5rem;">Try a different search or filter.</p>
        </div>`;
      return;
    }

    grid.innerHTML = results.map(p => _productCardHtml(p)).join('');
    grid.classList.add('page-enter');
  }

  function _applyFilters(products) {
    return products.filter(p => {
      const matchCat    = _activeCategory === 'all' || p.category === _activeCategory;
      const query       = _searchQuery.toLowerCase();
      const matchSearch = !query ||
        p.name.toLowerCase().includes(query) ||
        (p.nameUrdu && p.nameUrdu.includes(query)) ||
        (p.tags && p.tags.some(t => t.includes(query)));
      return matchCat && matchSearch;
    });
  }

  function _productCardHtml(p) {
    const outOfStock = !p.inStock;
    return `
      <div class="product-card" onclick="HomePage.openProductDetail('${p.id}')" role="button" tabindex="0">
        <div class="product-card-img">
          ${p.svg}
          ${outOfStock ? '<div class="product-out-of-stock-badge">Out of Stock</div>' : ''}
        </div>
        <div class="product-card-body">
          <div class="product-names">
            <div class="product-name">${p.name}</div>
            <div class="product-name-urdu">${p.nameUrdu}</div>
          </div>
          <div class="product-category">${p.category}</div>
          <div class="product-rating">
            <span class="stars">${UI.starsHtml(p.rating || 4.5)}</span>
            <span class="rating-num">${(p.rating || 4.5).toFixed(1)}</span>
            <span class="rating-count">(${p.reviewCount || 0})</span>
          </div>
          <p class="product-desc">${p.description}</p>
          <div class="product-footer">
            <div class="product-price">
              <span class="price-pkr">${UI.formatPKR(p.price)}</span>
              <span class="price-unit">per ${p.unit}</span>
            </div>
            <button
              class="add-to-cart-btn"
              onclick="event.stopPropagation(); HomePage.quickAddToCart('${p.id}')"
              ${outOfStock ? 'disabled' : ''}
              id="add-btn-${p.id}"
              aria-label="Add ${p.name} to cart"
            >
              🛒 Add
            </button>
          </div>
        </div>
      </div>`;
  }

  // ── Skeleton loading grid ──────────────────────────
  function _skeletonGrid() {
    return Array(8).fill(0).map(() => `
      <div class="product-card" style="pointer-events:none;">
        <div class="product-card-img" style="animation: loader-slide 1.5s ease infinite; background: var(--clr-surface-2);"></div>
        <div class="product-card-body" style="gap:0.75rem;">
          <div style="height:1.2rem; background:var(--clr-surface-2); border-radius:4px; width:60%;"></div>
          <div style="height:0.8rem; background:var(--clr-surface-2); border-radius:4px; width:40%;"></div>
          <div style="height:0.8rem; background:var(--clr-surface-2); border-radius:4px; width:80%;"></div>
          <div style="height:0.8rem; background:var(--clr-surface-2); border-radius:4px; width:70%;"></div>
        </div>
      </div>`).join('');
  }

  // ── Quick add to cart ──────────────────────────────
  function quickAddToCart(productId) {
    const product = _products.find(p => p.id === productId);
    if (!product || !product.inStock) return;

    Cart.addItem(product, product.minQty || 1);
    UI.toast(`🛒 ${product.name} added to cart!`, 'success');

    // Animate button
    const btn = document.getElementById(`add-btn-${productId}`);
    if (btn) {
      btn.innerHTML = '✓ Added!';
      btn.style.background = 'var(--clr-success)';
      setTimeout(() => {
        btn.innerHTML = '🛒 Add';
        btn.style.background = '';
      }, 1200);
    }
  }

  // ── Open product detail modal ──────────────────────
  async function openProductDetail(productId) {
    const product = _products.find(p => p.id === productId);
    if (!product) return;

    const reviews = await DB.getProductReviews(productId);
    const user    = Auth.getUser();

    UI.openModal(`
      <div class="product-detail">
        <div class="product-detail-img">
          ${product.svg}
        </div>
        <div class="product-detail-info">
          <div>
            <h2 style="font-size:1.75rem; font-weight:800; margin-bottom:0.25rem;">${product.name}</h2>
            <div style="font-size:1.5rem; color:var(--clr-text-muted); direction:rtl; font-family:'Segoe UI',sans-serif; margin-bottom:0.75rem;">${product.nameUrdu}</div>
          </div>
          <div class="product-rating">
            <span class="stars">${UI.starsHtml(product.rating || 4.5)}</span>
            <span class="rating-num">${(product.rating || 4.5).toFixed(1)}</span>
            <span class="rating-count">(${product.reviewCount || 0} reviews)</span>
          </div>
          <div class="price-pkr" style="font-size:2rem;">${UI.formatPKR(product.price)} <span style="font-size:1rem; color:var(--clr-text-muted);">/ ${product.unit}</span></div>
          <p style="color:var(--clr-text-muted); font-size:0.95rem; line-height:1.7;">${product.description}</p>

          ${product.inStock ? `
            <div>
              <label style="font-size:0.85rem; color:var(--clr-text-muted); font-weight:600; display:block; margin-bottom:0.5rem;">
                Quantity (${product.unit}):
              </label>
              <div class="quantity-control">
                <button class="qty-btn" onclick="HomePage._changeQty(-${product.stepQty || 0.5})">−</button>
                <input type="number" id="detail-qty" class="qty-input"
                  value="${product.minQty || 1}"
                  min="${product.minQty || 0.5}"
                  max="${product.maxQty || 20}"
                  step="${product.stepQty || 0.5}" />
                <button class="qty-btn" onclick="HomePage._changeQty(${product.stepQty || 0.5})">+</button>
              </div>
            </div>
            <button class="btn btn-primary btn-full btn-lg"
              onclick="HomePage._addDetailToCart('${product.id}')">
              🛒 Add to Cart
            </button>
          ` : `
            <div style="padding:1rem; background:rgba(230,57,70,0.1); border:1px solid rgba(230,57,70,0.3); border-radius:var(--r-md); color:var(--clr-error); font-weight:600;">
              ❌ Currently Out of Stock
            </div>
          `}

          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            ${(product.tags || []).map(tag =>
              `<span style="padding:0.25rem 0.75rem; background:rgba(45,154,88,0.1); border:1px solid rgba(45,154,88,0.25); border-radius:var(--r-full); font-size:0.75rem; color:var(--clr-green-light);">${tag}</span>`
            ).join('')}
          </div>
        </div>
      </div>

      <!-- Reviews -->
      <div class="reviews-section" style="border-top:1px solid var(--clr-border); margin-top:1.5rem; padding-top:1.5rem;">
        <h3 style="margin-bottom:1rem;">Customer Reviews</h3>
        ${reviews.length === 0 ? '<p style="color:var(--clr-text-muted);">No reviews yet. Be the first to review!</p>' :
          reviews.map(r => `
            <div class="review-card">
              <div class="review-header">
                <span class="reviewer-name">${_escHtml(r.userName)}</span>
                <div>
                  <span style="color:var(--clr-gold);">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</span>
                  <span class="review-date">${UI.formatDate(r.createdAt)}</span>
                </div>
              </div>
              <p class="review-text">${_escHtml(r.comment)}</p>
            </div>
          `).join('')
        }

        ${user ? `
          <div style="margin-top:1.5rem; padding:1.5rem; background:var(--clr-surface-2); border-radius:var(--r-md);">
            <h4 style="margin-bottom:1rem;">Leave a Review</h4>
            <div style="margin-bottom:0.75rem;">
              <label style="font-size:0.85rem; color:var(--clr-text-muted); margin-bottom:0.4rem; display:block;">Rating:</label>
              <div style="display:flex; gap:0.5rem;">
                ${[1,2,3,4,5].map(n =>
                  `<button onclick="HomePage._setRating(${n})" id="star-${n}" class="qty-btn" style="font-size:1.3rem; color:var(--clr-gold);">☆</button>`
                ).join('')}
              </div>
            </div>
            <input type="hidden" id="review-rating" value="0" />
            <textarea id="review-comment" class="form-textarea" placeholder="Share your experience…" rows="3"></textarea>
            <button class="btn btn-primary mt-4" onclick="HomePage._submitReview('${product.id}')">Submit Review</button>
          </div>
        ` : `
          <p style="margin-top:1rem; color:var(--clr-text-muted); font-size:0.9rem;">
            <button class="btn btn-secondary btn-sm" onclick="Auth.signInWithGoogle()">Sign in</button>
            &nbsp;to leave a review.
          </p>
        `}
      </div>
    `, { wide: true });

    // Store current product ref for qty control
    window._detailProduct = product;
  }

  // ── Detail modal helpers ───────────────────────────
  function _changeQty(delta) {
    const input = document.getElementById('detail-qty');
    if (!input || !window._detailProduct) return;
    const p   = window._detailProduct;
    const val = parseFloat(input.value) + delta;
    input.value = Math.min(p.maxQty || 20, Math.max(p.minQty || 0.5, val)).toFixed(
      (p.stepQty || 0.5) % 1 === 0 ? 0 : 1
    );
  }

  function _addDetailToCart(productId) {
    const input   = document.getElementById('detail-qty');
    const product = _products.find(p => p.id === productId);
    if (!product || !input) return;
    const qty = parseFloat(input.value) || (product.minQty || 1);
    Cart.addItem(product, qty);
    UI.toast(`✅ ${qty} ${product.unit} of ${product.name} added!`, 'success');
    UI.closeModal();
  }

  function _setRating(n) {
    document.getElementById('review-rating').value = n;
    for (let i = 1; i <= 5; i++) {
      const btn = document.getElementById(`star-${i}`);
      if (btn) btn.textContent = i <= n ? '★' : '☆';
    }
  }

  async function _submitReview(productId) {
    const rating  = parseInt(document.getElementById('review-rating').value);
    const comment = document.getElementById('review-comment').value.trim();
    const user    = Auth.getUser();

    if (!user) { UI.toast('Please sign in first.', 'error'); return; }
    if (rating === 0) { UI.toast('Please select a star rating.', 'warning'); return; }
    if (!comment) { UI.toast('Please write a comment.', 'warning'); return; }

    try {
      await DB.addReview(productId, user.uid, user.displayName || 'User', rating, comment);
      UI.toast('⭐ Review submitted! Thank you.', 'success');
      // Reload the modal
      openProductDetail(productId);
    } catch (err) {
      UI.toast(err.message, 'error');
    }
  }

  // ── Filter & search handlers ───────────────────────
  function onFilter(category) {
    _activeCategory = category;
    // Update chip styles
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.cat === category);
    });
    _renderGrid();
  }

  function onSearch(query) {
    _searchQuery = query;
    _renderGrid();
  }

  // ── Hero animations ────────────────────────────────
  function _animateHero() {
    const el = document.getElementById('hero-main-fruit');
    if (el) el.innerHTML = FRUIT_SVGS.mango || '🥭';
  }

  function _spawnFloatingFruits() {
    const container = document.getElementById('hero-fruits');
    if (!container) return;
    const emojis = ['🥭','🍇','🍎','🍊','🍓','🍌','🍈'];
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'floating-fruit';
      el.textContent = emojis[i % emojis.length];
      el.style.cssText = `
        left: ${Math.random() * 100}%;
        font-size: ${1.5 + Math.random() * 2.5}rem;
        animation-duration: ${12 + Math.random() * 10}s;
        animation-delay: -${Math.random() * 12}s;
        --drift-x: ${(Math.random() - 0.5) * 200}px;
      `;
      container.appendChild(el);
    }
  }

  // ── Escape HTML ────────────────────────────────────
  function _escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return {
    render,
    onFilter,
    onSearch,
    quickAddToCart,
    openProductDetail,
    _changeQty,
    _addDetailToCart,
    _setRating,
    _submitReview,
  };
})();

window.HomePage = HomePage;
