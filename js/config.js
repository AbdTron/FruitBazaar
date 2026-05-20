// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Firebase Configuration
// ═══════════════════════════════════════════════════════
// ✅ Images are embedded SVGs — Firebase Storage NOT used
// ✅ Firestore free tier (Spark plan) — no credit card needed
// ✅ Google Auth — enabled in Firebase console
// ✅ Firestore real-time chat — uses onSnapshot (free)
//
// ⚠️  PASTE YOUR FIREBASE CONFIG BELOW:
//    Firebase Console → Project Settings → Your apps → SDK config
// ═══════════════════════════════════════════════════════

const firebaseConfig = {
  apiKey: "AIzaSyDwDBV3E6HN_fexJox7LHgRya8m-YsxFqU",
  authDomain: "fruitsellingwebsite.firebaseapp.com",
  projectId: "fruitsellingwebsite",
  storageBucket: "fruitsellingwebsite.firebasestorage.app",
  messagingSenderId: "411966668321",
  appId: "1:411966668321:web:9e6b553eb34b3582342d60",
  measurementId: "G-M1TP613RWK"
};

// Compatibility mapping for uppercase FIREBASE_CONFIG
const FIREBASE_CONFIG = firebaseConfig;

// ─── WhatsApp Business Number ─────────────────────────
// Update with your real number: country code + number, no spaces
// Pakistan example: 03001234567 → 923001234567
const WHATSAPP_NUMBER = "923322444493";

// ─── Business Info ────────────────────────────────────
const BUSINESS_INFO = {
  name:     "FruitBazaar",
  phone:    "+923322444493",
  email:    "info@fruitbazaar.pk",
  address:  "Lahore, Punjab, Pakistan",
  whatsapp: WHATSAPP_NUMBER,
};
