# 🍏 FruitBazaar — Premium Online Fruit Store

FruitBazaar is a state-of-the-art, premium Single Page Application (SPA) designed for selling fresh fruits in Pakistan. Built with visually stunning glassmorphism aesthetics, rich micro-animations, and a highly responsive design, it runs completely on the **Firebase Free Tier (Spark Plan)** with zero hosting or database costs.

🔗 **Live Demo:** [fruitsellingwebsite.web.app](https://fruitsellingwebsite.web.app)

---

## ✨ Features

### 🛒 Customer Experience
* **Stunning Visuals:** High-performance, custom glassmorphism design with a dark emerald and gold theme.
* **Smart Shopping Cart:** Persists locally across browser sessions.
* **All-Pakistan Delivery Fee Calculator:** Dynamically computes delivery costs for 50+ cities across Pakistan based on weight and distance from Lahore.
* **Google Authentication:** Secure, one-click login powered by Firebase Auth.
* **Interactive Reviews:** Customers can leave ratings and detailed reviews on products.
* **WhatsApp Checkout:** Submitting an order automatically formats a professional receipt in Urdu/English and redirects the user to WhatsApp to complete the order with the vendor.

### 💬 Real-Time Chat System
* **Instant Support:** Customers can chat directly with the Admin in real time.
* **Zero Backend Costs:** Operates purely on Firestore `onSnapshot` listeners, bypassing the need for expensive third-party chat APIs.

### 🛡️ Comprehensive Admin Dashboard
* **Product Management:** Add, edit, or delete products directly from the interface.
* **Smart Image Compression:** Built-in Canvas API compressor that scales down admin-uploaded images to ~20KB Base64 strings, storing them directly in Firestore to remain 100% on the Firebase Free tier!
* **Order Tracking:** Real-time list of all incoming orders with customer details.
* **Admin Chat Portal:** Manage and reply to active customer chats instantly in real time.

---

## 🛠️ Tech Stack & Architecture

* **Frontend:** HTML5, Vanilla JavaScript (ES6+ Modules), Custom Modern CSS (CSS Grid, Flexbox, Variable system).
* **Database & Auth:** Firebase Firestore (Real-time DB), Firebase Authentication (Google Provider).
* **Hosting & CI/CD:** Firebase Hosting, GitHub Actions (automated pipelines).
* **Integration:** WhatsApp Business API redirect.

---

## 🚀 Setup & Installation

If you would like to run this project locally or deploy it to your own Firebase instance:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AbdTron/FruitBazaar.git
   cd FruitBazaar
   ```

2. **Configure Firebase:**
   Open `js/config.js` and paste your web app's Firebase configuration object:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     projectId: "YOUR_PROJECT",
     storageBucket: "YOUR_PROJECT.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

3. **Deploy:**
   Since GitHub Actions are pre-configured, simply add your repository secrets on GitHub:
   * `FIREBASE_PROJECT_ID`: Your Firebase Project ID.
   * `FIREBASE_SERVICE_ACCOUNT`: Your Firebase Service Account key (JSON format).
   
   Every push to the `main` branch will automatically deploy the site!

---

## 📄 License

This project is protected by a **Proprietary License** — all rights are reserved. No part of this repository, brand name, code, or design may be copied, modified, distributed, or used without the prior written permission of the copyright owner, **AbdTron (Abdullah)**. See the [LICENSE](LICENSE) file for full details.
