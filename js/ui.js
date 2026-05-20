// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — UI Utilities (Toast + Modal)
// ═══════════════════════════════════════════════════════

const UI = (() => {

  // ── Toast Notifications ────────────────────────────
  function toast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };

    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('hiding');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, duration);
  }

  // ── Modal ──────────────────────────────────────────
  function openModal(htmlContent, { wide = false } = {}) {
    const overlay = document.getElementById('modal-overlay');
    const box     = document.getElementById('modal-box');
    const content = document.getElementById('modal-content');

    content.innerHTML = htmlContent;
    box.style.maxWidth = wide ? '900px' : '700px';
    overlay.classList.remove('modal-hidden');

    // Close on backdrop click
    overlay.onclick = (e) => {
      if (e.target === overlay) closeModal();
    };

    // Trap focus / close on Escape
    document.addEventListener('keydown', _escHandler);
  }

  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    overlay.classList.add('modal-hidden');
    document.getElementById('modal-content').innerHTML = '';
    document.removeEventListener('keydown', _escHandler);
  }

  function _escHandler(e) {
    if (e.key === 'Escape') closeModal();
  }

  // ── Loading state for buttons ──────────────────────
  function setLoading(btn, loading, originalText = null) {
    if (!btn) return;
    if (loading) {
      btn.dataset.originalText = btn.innerHTML;
      btn.innerHTML = '<span class="spinner"></span> Loading…';
      btn.disabled = true;
    } else {
      btn.innerHTML = originalText ?? btn.dataset.originalText ?? 'Submit';
      btn.disabled = false;
    }
  }

  // ── Confirm Dialog ─────────────────────────────────
  function confirm(message, title = 'Confirm') {
    return new Promise((resolve) => {
      openModal(`
        <div style="text-align:center; padding: 1rem 0;">
          <div style="font-size:2.5rem; margin-bottom:1rem;">⚠️</div>
          <h3 style="margin-bottom:0.75rem;">${title}</h3>
          <p style="color:var(--clr-text-muted); margin-bottom:2rem;">${message}</p>
          <div style="display:flex; gap:1rem; justify-content:center;">
            <button class="btn btn-secondary" onclick="UI.closeModal(); window._confirmResolve(false);">
              Cancel
            </button>
            <button class="btn btn-danger" onclick="UI.closeModal(); window._confirmResolve(true);">
              Confirm
            </button>
          </div>
        </div>
      `);
      window._confirmResolve = resolve;
    });
  }

  // ── Star Rating HTML ───────────────────────────────
  function starsHtml(rating) {
    const full  = Math.floor(rating);
    const half  = rating % 1 >= 0.5;
    const empty = 5 - full - (half ? 1 : 0);
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
  }

  // ── Format PKR ────────────────────────────────────
  function formatPKR(amount) {
    return 'PKR ' + Math.round(amount).toLocaleString('en-PK');
  }

  // ── Format Date ───────────────────────────────────
  function formatDate(timestamp) {
    if (!timestamp) return '—';
    const d = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return d.toLocaleDateString('en-PK', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  // ── Scroll to top ─────────────────────────────────
  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return { toast, openModal, closeModal, setLoading, confirm, starsHtml, formatPKR, formatDate, scrollTop };
})();

window.UI = UI;
