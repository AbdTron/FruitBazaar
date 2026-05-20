# 🥭 FruitBazaar — Project Architecture & Overview

Welcome to the comprehensive guide for **FruitBazaar**, a state-of-the-art Single Page Application (SPA) designed to revolutionize fresh fruit retail across Pakistan. This document explains the project's core mission, standard features, high-fidelity technology stack, and architectural decisions.

---

## 🎯 1. What is FruitBazaar?

**FruitBazaar** is a premium, high-performance web platform tailored for the Pakistani fresh produce market. The system allows users to browse an exquisite catalog of organic fruits, dynamically calculate shipping fees to over 50+ Pakistani cities, review products, chat in real-time with customer support, and place orders directly.

A key architectural triumph of FruitBazaar is its operational efficiency: **it runs 100% on the Firebase Free Tier (Spark Plan)** with zero hosting, storage, or database fees, while retaining a premium, luxury enterprise appearance.

---

## 💎 2. Features & Capabilities

### 🛒 A. Premium Customer Experience
* **Rich Glassmorphism Aesthetics:** The interface features a dark emerald-green and warm gold visual theme (`#09180f` and `#f5a623`) loaded with elegant gradients, floating cards, tactile button micro-animations, and a mango-themed SVG favicon.
* **Intelligent Client-Side Cart:** Persists items, quantity tallies, and categories in the browser's `localStorage` across page updates.
* **All-Pakistan Delivery Engine:** Features a built-in delivery cost calculator. It maps 50+ key cities in Pakistan, computing delivery fees based on order weight and geographic distance from the primary farm hub in Lahore.
* **Flexible Dual-Auth Gateway:** Support secure, single-click login via **Google Authentication** or secure custom **Email/Password credentials** (handling sign-ups and sign-ins under a beautifully unified modal).
* **Double-Channel Checkout System:**
  1. **Firestore Archiving:** Securely stores order history for customer tracking.
  2. **WhatsApp Checkout Redirect:** Formats a highly professional invoice receipt, written bilingual in Urdu and English, launching a direct chat window with the vendor.

### 💬 B. Real-Time Support Chat
* **Direct Customer-to-Vendor Chat:** Instantly connects active shoppers to the store owner.
* **Serverless Cost Reduction:** Bypasses expensive third-party chat APIs by utilizing Firestore's real-time `onSnapshot` listeners to manage message flows and nav-bar unread badges natively.

### ⚙️ C. Complete Admin Command Center
* **Live Analytics Dashboard:** Reports sales performance, total orders, product availability, and pending shipments.
* **Product Catalog Controls:** Allows the admin to add, edit, or delete catalog items in real time.
* **Canvas Client-Side Image Compressor:** To eliminate Firebase Storage billing, an HTML5 Canvas scaling engine is built into the product creation flow. When the admin uploads a product photo, it is dynamically compressed to ~20KB and converted to a compact Base64 string, storing it directly inside the Firestore document.
* **Support Inbox Workspace:** An interactive admin messaging hub where the store manager can see all customer threads, read unread indicators, and reply in real-time.

---

## 🛠️ 3. Technology Stack & Languages

FruitBazaar relies on modern, fast-loading languages and services rather than heavy framework runtimes to guarantee instant loading times even on weak 3G/4G connections in rural areas:

| Technology Layer | Technologies & Libraries Used | Purpose |
| :--- | :--- | :--- |
| **Markup & Structure** | **HTML5 (Semantic)** | Provides page structures, SEO schemas, and SPA shells. |
| **Logic & Controller** | **Vanilla JavaScript (ES6+ Modules)** | Manages routing, cart state, custom modal systems, and event handlers. |
| **Styling & Theme** | **Vanilla CSS (Grid, Flexbox, Variable tokens)** | Drives the visual language, animations, responsiveness, and glassmorphic designs. |
| **Backend & Database** | **Firebase Firestore (Compat SDK)** | Real-time database for products, users, chat channels, and order details. |
| **Security Gate** | **Firebase Auth SDK** | Handles Google Sign-In and Email/Password credentials securely. |
| **Hosting & Servers** | **Firebase Hosting CDN** | Worldwide caching and secure, free HTTPS deployments. |
| **Image Engine** | **HTML5 Canvas API** | Compresses high-res admin uploads to micro-Base64 strings in real time. |
| **Deployment Pipelines** | **GitHub Actions CI/CD** | Automated pipeline testing security rules and pushing builds to Porkbun. |

---

## 🔒 4. Security & Licensing

* **Firestore Security Rules:** Strict read/write validation rules are in place ensuring:
  * Users can only read or write their own orders and support chat logs.
  * Only accounts explicitly tagged with `{ role: "admin" }` in Firestore can write new products, read all orders, or access the admin dashboard.
* **Authorized Domain Protection:** Configured domain-level restrictions in Firebase Console ensuring login requests only originate from authorized development servers (`localhost`) and your secure custom Porkbun subdomain (`fruitbazaar.atrons.net`).
* **Strict Proprietary License:** Under the newly established project terms, all rights are strictly reserved to **AbdTron (Abdullah Irshad)**. Code reproduction, visual cloning, or unauthorized deployment of the FruitBazaar system is strictly prohibited.
