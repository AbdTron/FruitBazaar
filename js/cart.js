// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Shopping Cart (localStorage)
// ═══════════════════════════════════════════════════════

const Cart = (() => {
  const STORAGE_KEY = 'fruitbazaar_cart';

  // Internal state
  let _items = [];

  // ── Load from localStorage ─────────────────────────
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      _items = raw ? JSON.parse(raw) : [];
    } catch {
      _items = [];
    }
    return _items;
  }

  // ── Save to localStorage ───────────────────────────
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_items));
    } catch { /* storage full */ }
    _updateBadge();
  }

  // ── Get all items ──────────────────────────────────
  function getItems() {
    return [..._items];
  }

  // ── Get item count ─────────────────────────────────
  function getCount() {
    return _items.reduce((sum, i) => sum + i.quantity, 0);
  }

  // ── Get cart total in PKR ──────────────────────────
  function getSubtotal() {
    return _items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  // ── Add item ───────────────────────────────────────
  function addItem(product, quantity) {
    const qty   = parseFloat(quantity) || 1;
    const price = parseFloat(product.price);
    const existing = _items.find(i => i.productId === product.id);

    if (existing) {
      existing.quantity = parseFloat((existing.quantity + qty).toFixed(2));
    } else {
      _items.push({
        productId:   product.id,
        productName: product.name,
        productUnit: product.unit,
        price,
        quantity: parseFloat(qty.toFixed(2)),
      });
    }
    save();
  }

  // ── Update item quantity ───────────────────────────
  function updateQuantity(productId, newQty) {
    const qty = parseFloat(newQty);
    if (isNaN(qty) || qty <= 0) {
      removeItem(productId);
      return;
    }
    const item = _items.find(i => i.productId === productId);
    if (item) {
      item.quantity = parseFloat(qty.toFixed(2));
      save();
    }
  }

  // ── Remove item ────────────────────────────────────
  function removeItem(productId) {
    _items = _items.filter(i => i.productId !== productId);
    save();
  }

  // ── Clear cart ─────────────────────────────────────
  function clear() {
    _items = [];
    save();
  }

  // ── Update navbar badge ────────────────────────────
  function _updateBadge() {
    const badge = document.getElementById('cart-count-badge');
    const count = getCount();
    if (badge) {
      if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
      }
    }
  }

  // ── Check if product is in cart ────────────────────
  function hasItem(productId) {
    return _items.some(i => i.productId === productId);
  }

  // ── Get item quantity ──────────────────────────────
  function getItemQty(productId) {
    const item = _items.find(i => i.productId === productId);
    return item ? item.quantity : 0;
  }

  // Init
  load();

  return {
    load, getItems, getCount, getSubtotal,
    addItem, updateQuantity, removeItem, clear,
    hasItem, getItemQty,
  };
})();

window.Cart = Cart;
