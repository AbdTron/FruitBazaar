// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Authentication (Google + Email/Password)
// ═══════════════════════════════════════════════════════

const Auth = (() => {
  let _auth        = null;
  let _user        = null;
  let _role        = 'guest';
  let _onChange    = null; // callback when auth state changes
  let _currentMode = 'login'; // 'login' | 'signup'

  // ── Init ───────────────────────────────────────────
  function init(authInstance, onChangeCallback) {
    _auth     = authInstance;
    _onChange = onChangeCallback;

    _auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        _user = firebaseUser;
        // Upsert user document
        await DB.upsertUser(firebaseUser.uid, {
          name:      firebaseUser.displayName || 'User',
          email:     firebaseUser.email,
          photoURL:  firebaseUser.photoURL || null,
          lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
        });
        // Get role
        _role = await DB.getUserRole(firebaseUser.uid);
      } else {
        _user = null;
        _role = 'guest';
      }

      if (_onChange) _onChange(_user, _role);
    });
  }

  // ── Sign In with Google ────────────────────────────
  async function signInWithGoogle() {
    if (!_auth) throw new Error('Auth not initialized');
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await _auth.signInWithPopup(provider);
      UI.closeModal();
      UI.toast('Signed in successfully! 👋', 'success');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        console.error('[Auth] Google sign in failed:', err);
        UI.toast(err.message || 'Google Sign-In failed.', 'error');
      }
    }
  }

  // ── Sign Up with Email & Password ──────────────────
  async function signUpWithEmail(email, password, name) {
    if (!_auth) throw new Error('Auth not initialized');
    try {
      const userCredential = await _auth.createUserWithEmailAndPassword(email, password);
      
      // Update display name on auth profile
      await userCredential.user.updateProfile({
        displayName: name
      });

      // Upsert Firestore user record
      await DB.upsertUser(userCredential.user.uid, {
        name:      name,
        email:     email,
        photoURL:  null,
        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
      });

      UI.closeModal();
      UI.toast('Account created successfully! Welcome to FruitBazaar. 🎉', 'success');
    } catch (err) {
      console.error('[Auth] Sign up failed:', err);
      UI.toast(err.message || 'Account creation failed.', 'error');
    }
  }

  // ── Sign In with Email & Password ──────────────────
  async function signInWithEmail(email, password) {
    if (!_auth) throw new Error('Auth not initialized');
    try {
      await _auth.signInWithEmailAndPassword(email, password);
      UI.closeModal();
      UI.toast('Signed in successfully! Welcome back. 👋', 'success');
    } catch (err) {
      console.error('[Auth] Sign in failed:', err);
      UI.toast(err.message || 'Invalid email or password.', 'error');
    }
  }

  // ── Sign Out ───────────────────────────────────────
  async function signOut() {
    if (!_auth) return;
    await _auth.signOut();
    UI.toast('Signed out. Goodbye! 👋', 'info');
  }

  // ── Render Auth Modal ──────────────────────────────
  function showAuthModal(mode = 'login') {
    _currentMode = mode;
    
    const html = `
      <div class="auth-modal-container">
        <style>
          .auth-form {
            display: flex;
            flex-direction: column;
            gap: 1.25rem;
            padding: 0.5rem 0;
            text-align: left;
          }
          .auth-header {
            text-align: center;
            margin-bottom: 1.25rem;
          }
          .auth-header h3 {
            font-size: var(--fs-2xl);
            color: var(--clr-text);
            font-weight: 700;
            margin-bottom: 0.25rem;
          }
          .auth-header p {
            color: var(--clr-text-muted);
            font-size: var(--fs-sm);
          }
          .form-group {
            display: flex;
            flex-direction: column;
            gap: 0.4rem;
          }
          .form-group label {
            font-size: var(--fs-sm);
            font-weight: 500;
            color: var(--clr-text);
          }
          .form-input {
            background: var(--clr-surface-2);
            border: 1px solid var(--clr-border);
            border-radius: var(--r-md);
            color: var(--clr-text);
            padding: 0.75rem 1rem;
            font-family: var(--font);
            font-size: var(--fs-base);
            transition: var(--tr-fast);
          }
          .form-input:focus {
            outline: none;
            border-color: var(--clr-green);
            box-shadow: 0 0 10px var(--clr-green-glow);
          }
          .auth-submit-btn {
            margin-top: 0.5rem;
            width: 100%;
            padding: 0.85rem;
            font-size: var(--fs-base);
            font-weight: 600;
            border-radius: var(--r-md);
          }
          .auth-toggle {
            text-align: center;
            margin-top: 1.25rem;
            font-size: var(--fs-sm);
            color: var(--clr-text-muted);
          }
          .auth-toggle a {
            color: var(--clr-green-light);
            text-decoration: none;
            font-weight: 600;
            cursor: pointer;
            transition: var(--tr-fast);
          }
          .auth-toggle a:hover {
            color: var(--clr-gold);
            text-decoration: underline;
          }
          .auth-divider {
            display: flex;
            align-items: center;
            text-align: center;
            margin: 1.25rem 0;
            color: var(--clr-text-dim);
            font-size: var(--fs-xs);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .auth-divider::before, .auth-divider::after {
            content: '';
            flex: 1;
            border-bottom: 1px solid var(--clr-border);
          }
          .auth-divider:not(:empty)::before { margin-right: 1rem; }
          .auth-divider:not(:empty)::after { margin-left: 1rem; }
          .google-btn {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.75rem;
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid var(--clr-border);
            color: var(--clr-text);
            padding: 0.85rem;
            border-radius: var(--r-md);
            font-family: var(--font);
            font-size: var(--fs-base);
            font-weight: 600;
            cursor: pointer;
            transition: var(--tr-fast);
          }
          .google-btn:hover {
            background: rgba(255, 255, 255, 0.15);
            border-color: var(--clr-border-hover);
            transform: translateY(-2px);
          }
        </style>

        <div class="auth-header">
          <h3 id="auth-title">${mode === 'login' ? 'Sign In' : 'Create Account'}</h3>
          <p id="auth-subtitle">${mode === 'login' ? 'Welcome back! Sign in to place orders and chat.' : 'Join FruitBazaar to buy farm-fresh premium fruits!'}</p>
        </div>

        <form id="auth-form-el" class="auth-form" onsubmit="Auth.handleAuthSubmit(event)">
          <div class="form-group" id="name-group" style="${mode === 'signup' ? '' : 'display: none;'}">
            <label for="auth-name">Your Full Name</label>
            <input type="text" id="auth-name" class="form-input" placeholder="e.g. Ali Khan" ${mode === 'signup' ? 'required' : ''} />
          </div>

          <div class="form-group">
            <label for="auth-email">Email Address</label>
            <input type="email" id="auth-email" class="form-input" placeholder="e.g. ali@example.com" required />
          </div>

          <div class="form-group">
            <label for="auth-password">Password</label>
            <input type="password" id="auth-password" class="form-input" placeholder="Min. 6 characters" required minlength="6" />
          </div>

          <button type="submit" class="btn btn-primary auth-submit-btn" id="auth-submit-btn">
            ${mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div class="auth-divider">Or continue with</div>

        <button class="google-btn" onclick="Auth.handleGoogleClick()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Sign In with Google
        </button>

        <div class="auth-toggle" id="auth-toggle-container">
          ${mode === 'login' 
            ? `Don't have an account? <a onclick="Auth.toggleAuthMode('signup')">Sign Up</a>` 
            : `Already have an account? <a onclick="Auth.toggleAuthMode('login')">Sign In</a>`}
        </div>
      </div>
    `;
    
    UI.openModal(html);
  }

  // ── Switch between Login & Signup in Modal ─────────
  function toggleAuthMode(newMode) {
    _currentMode = newMode;
    
    const title     = document.getElementById('auth-title');
    const subtitle  = document.getElementById('auth-subtitle');
    const nameGroup = document.getElementById('name-group');
    const nameInput = document.getElementById('auth-name');
    const submitBtn = document.getElementById('auth-submit-btn');
    const toggleCtx = document.getElementById('auth-toggle-container');

    if (newMode === 'signup') {
      title.textContent = 'Create Account';
      subtitle.textContent = 'Join FruitBazaar to buy farm-fresh premium fruits!';
      nameGroup.style.display = 'flex';
      nameInput.required = true;
      submitBtn.textContent = 'Create Account';
      toggleCtx.innerHTML = `Already have an account? <a onclick="Auth.toggleAuthMode('login')">Sign In</a>`;
    } else {
      title.textContent = 'Sign In';
      subtitle.textContent = 'Welcome back! Sign in to place orders and chat.';
      nameGroup.style.display = 'none';
      nameInput.required = false;
      submitBtn.textContent = 'Sign In';
      toggleCtx.innerHTML = `Don't have an account? <a onclick="Auth.toggleAuthMode('signup')">Sign Up</a>`;
    }
  }

  // ── Submit Form Handler ────────────────────────────
  async function handleAuthSubmit(e) {
    e.preventDefault();
    const btn      = document.getElementById('auth-submit-btn');
    const email    = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    const name     = document.getElementById('auth-name').value.trim();

    UI.setLoading(btn, true);

    if (_currentMode === 'signup') {
      await signUpWithEmail(email, password, name);
    } else {
      await signInWithEmail(email, password);
    }

    UI.setLoading(btn, false);
  }

  // ── Google Button Handler ──────────────────────────
  async function handleGoogleClick() {
    await signInWithGoogle();
  }

  // ── Getters ────────────────────────────────────────
  function getUser()    { return _user; }
  function getRole()    { return _role; }
  function isAdmin()    { return _role === 'admin'; }
  function isLoggedIn() { return !!_user; }

  return { 
    init, 
    signInWithGoogle, 
    signUpWithEmail,
    signInWithEmail,
    signOut, 
    showAuthModal,
    toggleAuthMode,
    handleAuthSubmit,
    handleGoogleClick,
    getUser, 
    getRole, 
    isAdmin, 
    isLoggedIn 
  };
})();

window.Auth = Auth;
