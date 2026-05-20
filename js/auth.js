// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Authentication (Google Sign-In)
// ═══════════════════════════════════════════════════════

const Auth = (() => {
  let _auth     = null;
  let _user     = null;
  let _role     = 'guest';
  let _onChange = null; // callback when auth state changes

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
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        throw err;
      }
    }
  }

  // ── Sign Out ───────────────────────────────────────
  async function signOut() {
    if (!_auth) return;
    await _auth.signOut();
    UI.toast('Signed out. Goodbye! 👋', 'info');
  }

  // ── Getters ────────────────────────────────────────
  function getUser()   { return _user; }
  function getRole()   { return _role; }
  function isAdmin()   { return _role === 'admin'; }
  function isLoggedIn() { return !!_user; }

  return { init, signInWithGoogle, signOut, getUser, getRole, isAdmin, isLoggedIn };
})();

window.Auth = Auth;
