// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Firestore Database Operations
// ═══════════════════════════════════════════════════════

const DB = (() => {
  let db = null;

  // ── Init ───────────────────────────────────────────
  function init(firestoreInstance) {
    db = firestoreInstance;
  }

  // ── Seed products if first run ─────────────────────
  async function seedProductsIfNeeded() {
    if (!db) return;
    try {
      const snapshot = await db.collection('products').limit(1).get();
      if (!snapshot.empty) return;

      console.log('[DB] Seeding initial products...');
      const batch = db.batch();
      for (const item of FRUIT_CATALOG) {
        const ref = db.collection('products').doc(item.id);
        batch.set(ref, {
          id:          item.id,
          name:        item.name,
          nameUrdu:    item.nameUrdu,
          category:    item.category,
          unit:        item.unit,
          price:       item.defaultPrice,
          inStock:     item.defaultInStock,
          description: item.defaultDesc,
          rating:      item.defaultRating,
          reviewCount: item.defaultReviewCount,
          isCustom:    false,   // built-in catalog product
          imageBase64: null,    // no custom image (uses embedded SVG)
          createdAt:   firebase.firestore.FieldValue.serverTimestamp(),
        });
      }
      await batch.commit();
      console.log('[DB] Products seeded!');
    } catch (err) {
      console.warn('[DB] Could not seed products:', err.message);
    }
  }

  // ── Fetch all products ─────────────────────────────
  // Returns catalog products merged with Firestore + any admin-added custom products
  async function getProducts() {
    if (!db) return FRUIT_CATALOG.map(c => mergeProductData(c, null));
    try {
      const snap = await db.collection('products').get();
      const firestoreMap = {};
      const customProducts = [];

      snap.forEach(doc => {
        const data = doc.data();
        firestoreMap[doc.id] = data;
        if (data.isCustom) customProducts.push(data);
      });

      // Built-in fruits merged with Firestore overrides
      const builtIn = FRUIT_CATALOG.map(item =>
        mergeProductData(item, firestoreMap[item.id] || null)
      );

      // Custom products added by admin (with their own images)
      const custom = customProducts.map(p => ({
        id:          p.id,
        name:        p.name,
        nameUrdu:    p.nameUrdu || '',
        category:    p.category || 'other',
        unit:        p.unit || 'kg',
        price:       p.price,
        inStock:     p.inStock ?? true,
        description: p.description || '',
        rating:      p.rating || 5.0,
        reviewCount: p.reviewCount || 0,
        minQty:      p.minQty || 0.5,
        maxQty:      p.maxQty || 20,
        stepQty:     p.stepQty || 0.5,
        weightPerUnit: p.weightPerUnit || 1,
        tags:        p.tags || [],
        imageBase64: p.imageBase64 || null,
        isCustom:    true,
        // SVG = null for custom (we'll render <img> from base64)
        svg:         null,
      }));

      return [...builtIn, ...custom];
    } catch (err) {
      console.warn('[DB] getProducts fallback:', err.message);
      return FRUIT_CATALOG.map(c => mergeProductData(c, null));
    }
  }

  // ── Add new custom product (admin) ─────────────────
  async function addProduct(productData) {
    if (!db) throw new Error('Database not connected');
    const id  = 'custom_' + Date.now();
    await db.collection('products').doc(id).set({
      ...productData,
      id,
      isCustom:  true,
      rating:    5.0,
      reviewCount: 0,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    return id;
  }

  // ── Update product (admin) ─────────────────────────
  async function updateProduct(productId, data) {
    if (!db) throw new Error('Database not connected');
    const ref = db.collection('products').doc(productId);
    await ref.set({
      ...data,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  }

  // ── Delete custom product (admin) ──────────────────
  async function deleteProduct(productId) {
    if (!db) throw new Error('Database not connected');
    await db.collection('products').doc(productId).delete();
  }

  // ── Place order ────────────────────────────────────
  async function placeOrder(orderData) {
    if (!db) throw new Error('Database not connected');
    const ref = await db.collection('orders').add({
      ...orderData,
      status:    'pending',
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    return ref.id;
  }

  // ── Get user's orders ──────────────────────────────
  async function getUserOrders(userId) {
    if (!db) return [];
    try {
      const snap = await db.collection('orders')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get();
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.warn('[DB] getUserOrders:', err.message);
      return [];
    }
  }

  // ── Get all orders (admin) ─────────────────────────
  async function getAllOrders() {
    if (!db) return [];
    try {
      const snap = await db.collection('orders')
        .orderBy('createdAt', 'desc')
        .limit(200)
        .get();
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.warn('[DB] getAllOrders:', err.message);
      return [];
    }
  }

  // ── Update order status (admin) ────────────────────
  async function updateOrderStatus(orderId, status) {
    if (!db) throw new Error('Database not connected');
    await db.collection('orders').doc(orderId).update({
      status,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
  }

  // ── Create / update user doc ───────────────────────
  async function upsertUser(uid, data) {
    if (!db) return;
    try {
      await db.collection('users').doc(uid).set(data, { merge: true });
    } catch (err) {
      console.warn('[DB] upsertUser:', err.message);
    }
  }

  // ── Get user role ──────────────────────────────────
  async function getUserRole(uid) {
    if (!db) return 'user';
    try {
      const doc = await db.collection('users').doc(uid).get();
      return doc.exists ? (doc.data().role || 'user') : 'user';
    } catch {
      return 'user';
    }
  }

  // ── Add review ─────────────────────────────────────
  async function addReview(productId, userId, userName, rating, comment) {
    if (!db) throw new Error('Database not connected');

    const existing = await db.collection('reviews')
      .where('productId', '==', productId)
      .where('userId', '==', userId)
      .limit(1).get();

    if (!existing.empty) {
      throw new Error('You have already reviewed this product.');
    }

    await db.collection('reviews').add({
      productId, userId, userName, rating, comment,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });

    const reviews = await db.collection('reviews')
      .where('productId', '==', productId).get();
    const ratings = reviews.docs.map(d => d.data().rating);
    const avg     = ratings.reduce((s, r) => s + r, 0) / ratings.length;

    await db.collection('products').doc(productId).set({
      rating:      Math.round(avg * 10) / 10,
      reviewCount: ratings.length,
    }, { merge: true });
  }

  // ── Get reviews for a product ──────────────────────
  async function getProductReviews(productId) {
    if (!db) return [];
    try {
      const snap = await db.collection('reviews')
        .where('productId', '==', productId)
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get();
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch {
      return [];
    }
  }

  // ═══════════════════════════════════════════════════
  // MESSAGING / CHAT
  // Structure:
  //   conversations/{userId}           → conversation metadata
  //   conversations/{userId}/messages/{msgId} → individual messages
  // ═══════════════════════════════════════════════════

  // ── Send a message ─────────────────────────────────
  async function sendMessage(conversationId, senderId, senderName, senderRole, content) {
    if (!db) throw new Error('Database not connected');

    const ts = firebase.firestore.FieldValue.serverTimestamp();

    // Add message to sub-collection
    await db.collection('conversations').doc(conversationId)
      .collection('messages').add({
        senderId,
        senderName,
        senderRole,   // 'user' | 'admin'
        content,
        isRead:    false,
        createdAt: ts,
      });

    // Update conversation metadata (last message + unread count)
    const convRef = db.collection('conversations').doc(conversationId);
    const convDoc = await convRef.get();

    if (!convDoc.exists) {
      // Create conversation doc for first message
      const user = Auth.getUser();
      await convRef.set({
        userId:          conversationId,
        userName:        senderRole === 'user' ? senderName : (convDoc.data()?.userName || ''),
        userEmail:       user?.email || '',
        lastMessage:     content,
        lastMessageAt:   ts,
        unreadForAdmin:  senderRole === 'user' ? 1 : 0,
        unreadForUser:   senderRole === 'admin' ? 1 : 0,
      });
    } else {
      await convRef.update({
        lastMessage:   content,
        lastMessageAt: ts,
        unreadForAdmin: senderRole === 'user'
          ? firebase.firestore.FieldValue.increment(1)
          : 0,
        unreadForUser:  senderRole === 'admin'
          ? firebase.firestore.FieldValue.increment(1)
          : 0,
      });
    }
  }

  // ── Subscribe to messages in real-time ─────────────
  // Returns unsubscribe function
  function subscribeToMessages(conversationId, callback) {
    if (!db) return () => {};
    return db.collection('conversations').doc(conversationId)
      .collection('messages')
      .orderBy('createdAt', 'asc')
      .onSnapshot(snap => {
        const messages = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(messages);
      });
  }

  // ── Mark messages as read ──────────────────────────
  async function markMessagesRead(conversationId, readerRole) {
    if (!db) return;
    try {
      // Update unread count on conversation doc
      const field = readerRole === 'admin' ? 'unreadForAdmin' : 'unreadForUser';
      await db.collection('conversations').doc(conversationId)
        .update({ [field]: 0 });
    } catch { /* conversation might not exist yet */ }
  }

  // ── Get all conversations (admin) ──────────────────
  async function getAllConversations() {
    if (!db) return [];
    try {
      const snap = await db.collection('conversations')
        .orderBy('lastMessageAt', 'desc')
        .limit(100)
        .get();
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.warn('[DB] getAllConversations:', err.message);
      return [];
    }
  }

  // ── Subscribe to conversations list (admin real-time) ─
  function subscribeToConversations(callback) {
    if (!db) return () => {};
    return db.collection('conversations')
      .orderBy('lastMessageAt', 'desc')
      .limit(100)
      .onSnapshot(snap => {
        const convs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(convs);
      });
  }

  // ── Get unread count for current user ──────────────
  function subscribeToUnreadCount(userId, callback) {
    if (!db) return () => {};
    return db.collection('conversations').doc(userId)
      .onSnapshot(doc => {
        if (doc.exists) {
          callback(doc.data().unreadForUser || 0);
        } else {
          callback(0);
        }
      });
  }

  return {
    init,
    seedProductsIfNeeded,
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    placeOrder,
    getUserOrders,
    getAllOrders,
    updateOrderStatus,
    upsertUser,
    getUserRole,
    addReview,
    getProductReviews,
    // Chat
    sendMessage,
    subscribeToMessages,
    markMessagesRead,
    getAllConversations,
    subscribeToConversations,
    subscribeToUnreadCount,
  };
})();

window.DB = DB;
