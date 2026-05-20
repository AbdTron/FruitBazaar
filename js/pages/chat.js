// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Chat Page (User ↔ Admin Real-time Messaging)
// Uses Firestore onSnapshot for instant live updates
// No FCM backend needed — works entirely on Spark free plan
// ═══════════════════════════════════════════════════════

const ChatPage = (() => {
  let _unsubscribe = null;   // Firestore listener cleanup
  let _convId      = null;   // Current conversation ID (= user uid)

  // ── Render ─────────────────────────────────────────
  async function render(container) {
    const user = Auth.getUser();

    // Guest: show sign-in prompt
    if (!user) {
      container.innerHTML = `
        <section class="section">
          <div class="container" style="max-width:520px;margin:0 auto;">
            <div class="login-prompt">
              <div class="login-prompt-emoji">💬</div>
              <h2 style="margin-bottom:0.75rem;">Sign In to Chat with Us</h2>
              <p style="color:var(--clr-text-muted);margin-bottom:0.5rem;">
                Have a question? Chat directly with our support team.
              </p>
              <p style="color:var(--clr-text-muted);margin-bottom:1.5rem;font-size:0.9rem;">
                You need an account to access support chat. It's free and takes 5 seconds with Google.
              </p>
              <button class="btn btn-primary btn-lg" onclick="Auth.signInWithGoogle()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Sign In with Google
              </button>
              <div style="margin-top:1.5rem;padding-top:1.5rem;border-top:1px solid var(--clr-border);">
                <p style="color:var(--clr-text-muted);font-size:0.85rem;margin-bottom:0.75rem;">Or reach us directly on WhatsApp:</p>
                <a href="https://wa.me/${typeof BUSINESS_INFO !== 'undefined' ? BUSINESS_INFO.whatsapp : '923001234567'}?text=Hello%20FruitBazaar%21%20I%20need%20help."
                   target="_blank" rel="noopener noreferrer"
                   class="btn btn-whatsapp">
                  💬 Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>`;
      return;
    }

    _convId = user.uid;

    container.innerHTML = `
      <section class="section">
        <div class="container" style="max-width:760px;margin:0 auto;">
          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem;">
            <div style="width:48px;height:48px;background:var(--clr-green);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.4rem;">🛒</div>
            <div>
              <h1 style="font-size:1.5rem;font-weight:800;margin:0;">FruitBazaar Support</h1>
              <div style="display:flex;align-items:center;gap:0.5rem;margin-top:0.25rem;">
                <div style="width:8px;height:8px;background:#25D366;border-radius:50%;animation:fab-pulse 2s infinite;"></div>
                <span style="font-size:0.8rem;color:var(--clr-text-muted);">Online · Usually replies in minutes</span>
              </div>
            </div>
          </div>

          <!-- Chat Window -->
          <div id="chat-window" style="
            background: var(--clr-surface);
            border: 1px solid var(--clr-border);
            border-radius: var(--r-xl);
            overflow: hidden;
            display: flex;
            flex-direction: column;
            height: 70vh;
            min-height: 400px;
          ">
            <!-- Messages Area -->
            <div id="chat-messages" style="
              flex:1;
              overflow-y:auto;
              padding:1.5rem;
              display:flex;
              flex-direction:column;
              gap:0.75rem;
              scroll-behavior:smooth;
            ">
              <!-- Welcome message -->
              <div class="chat-msg-system">
                <span>👋 Welcome! Send us a message and our team will reply shortly.</span>
              </div>
              <div style="text-align:center;color:var(--clr-text-dim);font-size:0.75rem;padding:0.5rem 0;">
                Loading messages…
              </div>
            </div>

            <!-- Input Area -->
            <div style="
              border-top:1px solid var(--clr-border);
              padding:1rem 1.25rem;
              display:flex;
              gap:0.75rem;
              align-items:flex-end;
              background:var(--clr-surface-2);
            ">
              <textarea
                id="chat-input"
                placeholder="Type a message…"
                rows="1"
                style="
                  flex:1;
                  background:var(--clr-bg-2);
                  border:1px solid var(--clr-border);
                  border-radius:var(--r-md);
                  color:var(--clr-text);
                  font-size:0.9rem;
                  padding:0.6rem 1rem;
                  resize:none;
                  max-height:120px;
                  overflow-y:auto;
                  font-family:var(--font);
                  transition:border-color 0.2s;
                "
                oninput="ChatPage.autoResize(this)"
                onkeydown="ChatPage.onKeyDown(event)"
              ></textarea>
              <button
                id="chat-send-btn"
                class="btn btn-primary"
                style="padding:0.6rem 1.25rem;border-radius:var(--r-md);flex-shrink:0;"
                onclick="ChatPage.sendMessage()"
              >
                Send ➤
              </button>
            </div>
          </div>

          <!-- Info bar -->
          <div style="
            margin-top:1rem;
            padding:0.75rem 1.25rem;
            background:rgba(37,211,102,0.07);
            border:1px solid rgba(37,211,102,0.2);
            border-radius:var(--r-md);
            font-size:0.82rem;
            color:var(--clr-text-muted);
            display:flex;
            align-items:center;
            gap:0.5rem;
          ">
            💡 Tip: You can also reach us instantly on
            <a href="https://wa.me/${typeof BUSINESS_INFO !== 'undefined' ? BUSINESS_INFO.whatsapp : '923001234567'}"
               target="_blank" rel="noopener noreferrer"
               style="color:#25D366;font-weight:600;">WhatsApp</a>
          </div>
        </div>
      </section>`;

    // Attach CSS for chat bubbles (injected once)
    _injectChatStyles();

    // Subscribe to real-time messages
    _subscribe();

    // Mark admin messages as read when user opens chat
    await DB.markMessagesRead(_convId, 'user');
  }

  // ── Real-time subscription ─────────────────────────
  function _subscribe() {
    if (_unsubscribe) _unsubscribe(); // Clean up previous listener

    _unsubscribe = DB.subscribeToMessages(_convId, (messages) => {
      _renderMessages(messages);
    });
  }

  // ── Render messages list ───────────────────────────
  function _renderMessages(messages) {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    const user = Auth.getUser();

    if (messages.length === 0) {
      container.innerHTML = `
        <div class="chat-msg-system">
          <span>👋 Welcome! Send us a message and our team will reply shortly.</span>
        </div>
        <div style="text-align:center;color:var(--clr-text-dim);font-size:0.8rem;padding:2rem 0;">
          No messages yet. Say hello! 👋
        </div>`;
      return;
    }

    let lastDate = '';
    let html = `
      <div class="chat-msg-system">
        <span>👋 Welcome! Send us a message and our team will reply shortly.</span>
      </div>`;

    for (const msg of messages) {
      const isMe  = msg.senderId === user?.uid;
      const ts    = msg.createdAt?.toDate ? msg.createdAt.toDate() : new Date();
      const time  = ts.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
      const date  = ts.toLocaleDateString('en-PK', { weekday: 'long', month: 'short', day: 'numeric' });

      // Date divider
      if (date !== lastDate) {
        html += `<div class="chat-date-divider"><span>${date}</span></div>`;
        lastDate = date;
      }

      const bubbleClass = isMe ? 'chat-bubble-me' : 'chat-bubble-them';
      const label       = isMe ? '' : `<div class="chat-sender-label">🛒 FruitBazaar Support</div>`;

      html += `
        <div class="chat-msg-row ${isMe ? 'chat-row-me' : 'chat-row-them'}">
          ${!isMe ? `<div class="chat-avatar">FB</div>` : ''}
          <div style="display:flex;flex-direction:column;gap:0.2rem;max-width:72%;">
            ${label}
            <div class="${bubbleClass}">
              ${_escHtml(msg.content)}
            </div>
            <div class="chat-time ${isMe ? 'text-right' : ''}">${time}</div>
          </div>
        </div>`;
    }

    container.innerHTML = html;
    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
  }

  // ── Send message ───────────────────────────────────
  async function sendMessage() {
    const input   = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    const user    = Auth.getUser();
    const content = input?.value.trim();

    if (!content || !user || !_convId) return;

    input.value = '';
    input.style.height = '';
    sendBtn.disabled = true;

    try {
      await DB.sendMessage(
        _convId,
        user.uid,
        user.displayName || 'User',
        'user',
        content
      );
    } catch (err) {
      UI.toast('Failed to send message: ' + err.message, 'error');
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  }

  // ── Auto-resize textarea ───────────────────────────
  function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }

  // ── Send on Enter (Shift+Enter = new line) ─────────
  function onKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  // ── Cleanup on route change ────────────────────────
  function cleanup() {
    if (_unsubscribe) {
      _unsubscribe();
      _unsubscribe = null;
    }
  }

  // ── Inject chat-specific CSS ───────────────────────
  function _injectChatStyles() {
    if (document.getElementById('chat-styles')) return;
    const style = document.createElement('style');
    style.id = 'chat-styles';
    style.textContent = `
      .chat-msg-system {
        text-align:center;
        padding:0.5rem 1rem;
        background:rgba(45,154,88,0.08);
        border:1px solid rgba(45,154,88,0.15);
        border-radius:var(--r-full);
        font-size:0.8rem;
        color:var(--clr-green-light);
        margin:0 auto;
        max-width:80%;
      }
      .chat-date-divider {
        text-align:center;
        position:relative;
        margin:0.5rem 0;
      }
      .chat-date-divider span {
        background:var(--clr-surface);
        padding:0.2rem 0.75rem;
        border-radius:var(--r-full);
        font-size:0.72rem;
        color:var(--clr-text-dim);
        border:1px solid var(--clr-border);
      }
      .chat-msg-row {
        display:flex;
        align-items:flex-end;
        gap:0.6rem;
      }
      .chat-row-me    { justify-content:flex-end; }
      .chat-row-them  { justify-content:flex-start; }
      .chat-avatar {
        width:32px;height:32px;
        background:linear-gradient(135deg,var(--clr-green),var(--clr-green-dark));
        border-radius:50%;
        display:flex;align-items:center;justify-content:center;
        font-size:0.65rem;font-weight:800;
        flex-shrink:0;
        color:#fff;
      }
      .chat-sender-label {
        font-size:0.72rem;
        color:var(--clr-text-muted);
        font-weight:600;
        margin-bottom:0.1rem;
      }
      .chat-bubble-me {
        background:linear-gradient(135deg,var(--clr-green),var(--clr-green-dark));
        color:#fff;
        padding:0.6rem 1rem;
        border-radius:18px 18px 4px 18px;
        font-size:0.9rem;
        line-height:1.5;
        word-break:break-word;
        white-space:pre-wrap;
      }
      .chat-bubble-them {
        background:var(--clr-surface-2);
        border:1px solid var(--clr-border);
        color:var(--clr-text);
        padding:0.6rem 1rem;
        border-radius:18px 18px 18px 4px;
        font-size:0.9rem;
        line-height:1.5;
        word-break:break-word;
        white-space:pre-wrap;
      }
      .chat-time {
        font-size:0.68rem;
        color:var(--clr-text-dim);
      }
      .text-right { text-align:right; }
      #chat-input:focus {
        outline:none;
        border-color:var(--clr-green);
        box-shadow:0 0 0 3px var(--clr-green-glow);
      }
    `;
    document.head.appendChild(style);
  }

  function _escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { render, sendMessage, autoResize, onKeyDown, cleanup };
})();

window.ChatPage = ChatPage;
