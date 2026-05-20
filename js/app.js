// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Main App (Router + Navbar + Bootstrap)
// ═══════════════════════════════════════════════════════

const App = (() => {
  let _mobileNavOpen   = false;
  let _chatUnreadUnsub = null;   // Firestore listener for unread chat count

  // ── Bootstrap ──────────────────────────────────────
  async function init() {
    let app, db, auth;
    try {
      // Support both FIREBASE_CONFIG and firebaseConfig (which is copied directly from Firebase Console)
      const config = typeof FIREBASE_CONFIG !== 'undefined' ? FIREBASE_CONFIG : (typeof firebaseConfig !== 'undefined' ? firebaseConfig : null);
      if (!config || !config.apiKey || config.apiKey.startsWith('AIzaSyDwDBV3E6HN_fexJox7LHgRya8m-YsxFqU_placeholder')) {
        throw new Error("Firebase config not properly set.");
      }
      app  = firebase.initializeApp(config);
      db   = firebase.firestore();
      auth = firebase.auth();
    } catch (err) {
      console.error('[App] Firebase init failed:', err);
      _showConfigError();
      return;
    }

    DB.init(db);
    await DB.seedProductsIfNeeded();

    // Re-render navbar + protected pages on auth change
    Auth.init(auth, async (user, role) => {
      _renderNavbar(user, role);

      // Subscribe to user's unread message count for navbar badge
      if (_chatUnreadUnsub) _chatUnreadUnsub();
      if (user) {
        _chatUnreadUnsub = DB.subscribeToUnreadCount(user.uid, (count) => {
          const badge = document.getElementById('chat-nav-badge');
          if (badge) {
            badge.textContent = count > 99 ? '99+' : count;
            badge.style.display = count > 0 ? 'inline-flex' : 'none';
          }
        });
      }

      // Re-render if on a protected route
      const hash = _currentRoute();
      if (['orders', 'admin', 'chat', 'checkout'].includes(hash)) {
        await _renderPage(hash);
      }
    });

    // Initial render
    _renderNavbar(null, 'guest');
    await _renderPage(_currentRoute());

    // Hash-change routing — cleanup previous page listeners
    window.addEventListener('hashchange', async () => {
      closeMobileNav();
      closeDropdown();
      // Clean up page-level Firestore listeners before leaving
      if (typeof ChatPage !== 'undefined')  ChatPage.cleanup?.();
      if (typeof AdminPage !== 'undefined') AdminPage.cleanup?.();
      await _renderPage(_currentRoute());
      UI.scrollTop();
    });

    // WhatsApp FAB
    const fab = document.getElementById('whatsapp-fab');
    if (fab && typeof BUSINESS_INFO !== 'undefined') {
      const msg = encodeURIComponent('Assalam o Alaikum! I need help with FruitBazaar.');
      fab.href = `https://wa.me/${BUSINESS_INFO.whatsapp}?text=${msg}`;
    }

    // Show app
    setTimeout(() => {
      const loading = document.getElementById('loading-screen');
      const appEl   = document.getElementById('app');
      if (loading) loading.classList.add('fade-out');
      if (appEl)   appEl.classList.remove('app-hidden');
    }, 600);
  }

  // ── Router ─────────────────────────────────────────
  function _currentRoute() {
    const hash = window.location.hash.replace('#', '').split('?')[0];
    return hash || 'home';
  }

  async function _renderPage(route) {
    const container = document.getElementById('main-content');
    if (!container) return;
    container.classList.remove('page-enter');
    void container.offsetWidth;
    container.classList.add('page-enter');

    switch (route) {
      case 'home':
      case '':
        await HomePage.render(container);
        break;
      case 'cart':
        await CartPage.render(container);
        break;
      case 'checkout':
        await CheckoutPage.render(container);
        break;
      case 'orders':
        await OrdersPage.render(container);
        break;
      case 'chat':
        await ChatPage.render(container);
        break;
      case 'admin':
        await AdminPage.render(container);
        break;
      default:
        container.innerHTML = `
          <section class="section">
            <div class="container" style="text-align:center; padding:5rem 2rem;">
              <div style="font-size:4rem; margin-bottom:1rem;">🍃</div>
              <h2>Page not found</h2>
              <button class="btn btn-primary mt-6" onclick="App.navigate('home')">← Back to Home</button>
            </div>
          </section>`;
    }

    // Update active nav links
    document.querySelectorAll('.navbar-link[data-route]').forEach(link => {
      link.classList.toggle('active', link.dataset.route === route);
    });
  }

  // ── Navigate ───────────────────────────────────────
  function navigate(route) {
    window.location.hash = '#' + route;
  }

  // ── Navbar ─────────────────────────────────────────
  function _renderNavbar(user, role) {
    const navbar    = document.getElementById('navbar');
    if (!navbar) return;
    const cartCount = Cart.getCount();

    navbar.innerHTML = `
      <div class="navbar-inner">
        <a class="navbar-logo" href="#home" aria-label="FruitBazaar Home">🥭 FruitBazaar</a>

        <!-- Desktop Links -->
        <div class="navbar-links">
          <button class="navbar-link" data-route="home" onclick="App.navigate('home')">🏠 Home</button>
          ${user ? `<button class="navbar-link" data-route="orders" onclick="App.navigate('orders')">📦 My Orders</button>` : ''}
          <button class="navbar-link" data-route="chat" onclick="App.navigate('chat')" style="position:relative;">
            💬 Support
            <span id="chat-nav-badge" class="cart-badge" style="display:none;background:var(--clr-error);"></span>
          </button>
          ${role === 'admin' ? `<button class="navbar-link" data-route="admin" onclick="App.navigate('admin')" style="color:var(--clr-gold);">⚙️ Admin</button>` : ''}
        </div>

        <!-- Right side -->
        <div class="navbar-right">
          <!-- Cart -->
          <button class="cart-btn" onclick="App.navigate('cart')" aria-label="View cart" id="cart-nav-btn">
            🛒 Cart
            <span id="cart-count-badge" class="cart-badge" style="${cartCount > 0 ? '' : 'display:none;'}">
              ${cartCount > 99 ? '99+' : cartCount}
            </span>
          </button>

          <!-- Auth -->
          ${user ? _userMenuHtml(user, role) : `
            <button class="login-btn" onclick="Auth.signInWithGoogle()" id="login-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Sign In
            </button>`}

          <!-- Hamburger -->
          <button class="hamburger" onclick="App.toggleMobileNav()" aria-label="Menu" id="hamburger-btn">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>

      <!-- Mobile Nav -->
      <div class="mobile-nav" id="mobile-nav">
        <button class="mobile-nav-link" onclick="App.navigate('home')">🏠 Home</button>
        <button class="mobile-nav-link" onclick="App.navigate('cart')">🛒 Cart ${cartCount > 0 ? `(${cartCount})` : ''}</button>
        ${user ? `<button class="mobile-nav-link" onclick="App.navigate('orders')">📦 My Orders</button>` : ''}
        <button class="mobile-nav-link" onclick="App.navigate('chat')">💬 Support Chat</button>
        ${role === 'admin' ? `<button class="mobile-nav-link" onclick="App.navigate('admin')" style="color:var(--clr-gold);">⚙️ Admin</button>` : ''}
        <div style="height:1px; background:var(--clr-border); margin:0.5rem 0;"></div>
        ${user
          ? `<button class="mobile-nav-link text-error" onclick="Auth.signOut()">🚪 Sign Out</button>`
          : `<button class="mobile-nav-link" onclick="Auth.signInWithGoogle()">🔐 Sign In with Google</button>`}
      </div>`;

    const route = _currentRoute();
    document.querySelectorAll('.navbar-link[data-route]').forEach(link => {
      link.classList.toggle('active', link.dataset.route === route);
    });

    document.addEventListener('click', _handleOutsideClick);
  }

  function _userMenuHtml(user, role) {
    const photo   = user.photoURL;
    const initial = (user.displayName || user.email || 'U')[0].toUpperCase();
    const name    = user.displayName?.split(' ')[0] || 'User';

    return `
      <div class="user-menu">
        <button class="user-avatar-btn" id="user-avatar-btn" onclick="App.toggleDropdown()" aria-label="User menu">
          ${photo
            ? `<img src="${photo}" alt="${name}" class="user-avatar-img" referrerpolicy="no-referrer" />`
            : `<div class="user-avatar-initial">${initial}</div>`}
          <span class="user-name">${name}</span>
          <span style="color:var(--clr-text-muted); font-size:0.75rem;">▾</span>
        </button>
        <div class="dropdown-menu" id="user-dropdown">
          <div style="padding:0.75rem 1rem; border-bottom:1px solid var(--clr-border);">
            <div style="font-weight:600; font-size:0.9rem;">${user.displayName || 'User'}</div>
            <div style="font-size:0.75rem; color:var(--clr-text-muted);">${user.email}</div>
            ${role === 'admin' ? '<div style="font-size:0.7rem; color:var(--clr-gold); font-weight:700; margin-top:0.25rem;">⚙️ ADMIN</div>' : ''}
          </div>
          <button class="dropdown-item" onclick="App.navigate('orders'); App.closeDropdown();">📦 My Orders</button>
          <button class="dropdown-item" onclick="App.navigate('chat'); App.closeDropdown();">💬 Support Chat</button>
          ${role === 'admin' ? `<button class="dropdown-item" onclick="App.navigate('admin'); App.closeDropdown();" style="color:var(--clr-gold);">⚙️ Admin Dashboard</button>` : ''}
          <div class="dropdown-divider"></div>
          <button class="dropdown-item danger" onclick="Auth.signOut(); App.closeDropdown();">🚪 Sign Out</button>
        </div>
      </div>`;
  }

  // ── Dropdown ───────────────────────────────────────
  function toggleDropdown() {
    const dd = document.getElementById('user-dropdown');
    if (dd) dd.classList.toggle('open');
  }

  function closeDropdown() {
    const dd = document.getElementById('user-dropdown');
    if (dd) dd.classList.remove('open');
  }

  function _handleOutsideClick(e) {
    const menu = document.querySelector('.user-menu');
    if (menu && !menu.contains(e.target)) closeDropdown();
  }

  // ── Mobile nav ─────────────────────────────────────
  function toggleMobileNav() {
    _mobileNavOpen = !_mobileNavOpen;
    const nav = document.getElementById('mobile-nav');
    const btn = document.getElementById('hamburger-btn');
    if (nav) nav.classList.toggle('open', _mobileNavOpen);
    if (btn) btn.style.transform = _mobileNavOpen ? 'rotate(90deg)' : '';
  }

  function closeMobileNav() {
    _mobileNavOpen = false;
    const nav = document.getElementById('mobile-nav');
    const btn = document.getElementById('hamburger-btn');
    if (nav) nav.classList.remove('open');
    if (btn) btn.style.transform = '';
  }

  // ── Config error screen ────────────────────────────
  function _showConfigError() {
    const loading = document.getElementById('loading-screen');
    if (loading) loading.innerHTML = `
      <div class="loader-content">
        <div style="font-size:3rem; margin-bottom:1rem;">⚙️</div>
        <h2 style="margin-bottom:0.75rem; color:#fff;">Firebase Not Configured</h2>
        <p style="color:rgba(255,255,255,0.6); text-align:center; max-width:420px; line-height:1.7;">
          Open <code style="background:rgba(255,255,255,0.1); padding:0.2rem 0.5rem; border-radius:4px;">js/config.js</code>
          and paste your Firebase project credentials from the Firebase Console.
        </p>
        <p style="margin-top:0.75rem; color:rgba(255,255,255,0.4); font-size:0.85rem;">
          See <strong>SETUP.md</strong> for step-by-step instructions.
        </p>
      </div>`;
  }

  return {
    init, navigate,
    toggleDropdown, closeDropdown,
    toggleMobileNav, closeMobileNav,
  };
})();

window.App = App;

document.addEventListener('DOMContentLoaded', () => App.init());
