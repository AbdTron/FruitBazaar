# FruitBazaar — Setup Guide

A complete step-by-step guide to get FruitBazaar live.

---

## Step 1: Create a Firebase Project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **"Add project"**
3. Name it `fruitbazaar` (or whatever you like)
4. Disable Google Analytics (not needed)
5. Click **Create project**

---

## Step 2: Enable Google Sign-In

1. In Firebase Console → **Authentication** → **Sign-in method**
2. Click **Google** → Enable it
3. Set your project's support email
4. Click **Save**

---

## Step 3: Create Firestore Database

1. In Firebase Console → **Firestore Database** → **Create database**
2. Choose **Start in test mode** (for now — we'll apply real rules later)
3. Select a region (choose `asia-south1` for best performance in Pakistan)
4. Click **Done**

---

## Step 4: Get Your Firebase Config

1. In Firebase Console → ⚙️ **Project Settings** (gear icon top-left)
2. Scroll down to **"Your apps"**
3. Click **Add app** → choose **Web** (`</>`)
4. Register the app with a nickname (e.g. "FruitBazaar Web")
5. Copy the **firebaseConfig** object shown

---

## Step 5: Paste Config into the Website

Open `js/config.js` and replace the placeholder values:

```javascript
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSy...",        // ← your real key
  authDomain:        "fruitbazaar.firebaseapp.com",
  projectId:         "fruitbazaar",
  storageBucket:     "fruitbazaar.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abc123"
};
```

Also update the **WhatsApp number**:
```javascript
const WHATSAPP_NUMBER = "923001234567"; // Your real number
```

---

## Step 6: Set Up Your Admin Account

After signing in for the first time on the website:

1. Go to Firebase Console → **Firestore Database**
2. Browse to `users` collection → find your document (your UID)
3. Add a field: `role` = `"admin"` (string)
4. Click **Update**

That's it! Now when you sign in, you'll see the Admin dashboard.

> **Tip:** Your UID appears in the URL when you click your user document, or you can find it in **Authentication → Users**.

---

## Step 7: Apply Firestore Security Rules

1. In Firebase Console → **Firestore Database** → **Rules** tab
2. Copy the contents of `firestore.rules` from this project
3. Paste it into the editor
4. Click **Publish**

---

## Step 8: Deploy to Firebase Hosting (Manual)

First, install Firebase CLI:
```bash
npm install -g firebase-tools
```

Login:
```bash
firebase login
```

Update `.firebaserc` with your project ID:
```json
{
  "projects": {
    "default": "your-actual-project-id"
  }
}
```

Deploy:
```bash
firebase deploy --only hosting
```

Your site will be live at: `https://your-project-id.web.app`

---

## Step 9: Set Up GitHub Actions (Auto-Deploy)

Every time you push to `main`, GitHub will auto-deploy to Firebase Hosting.

1. In Firebase Console → **Hosting** → **GitHub** tab
2. Connect your GitHub repository
3. Firebase will automatically add the required secrets to your repo

**OR** manually add secrets in GitHub:
- Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions**
- Add secret: `FIREBASE_SERVICE_ACCOUNT` (download from Firebase Console → Project Settings → Service accounts → Generate new private key)
- Add secret: `FIREBASE_PROJECT_ID` = your project ID

Then push to `main` and the workflow in `.github/workflows/deploy.yml` will deploy automatically!

---

## Step 10: Add Authorized Domains (if deploying to custom domain)

1. Firebase Console → **Authentication** → **Settings** → **Authorized domains**
2. Add your custom domain (e.g. `fruitbazaar.pk`)

---

## 🎉 You're Live!

Your website features:
- ✅ **Guest browsing** — anyone can view products
- ✅ **Google Sign-In** — one-click login
- ✅ **Shopping cart** — persists in localStorage
- ✅ **All Pakistan delivery** — 50+ cities with fee calculation
- ✅ **WhatsApp orders** — pre-filled order message
- ✅ **Order tracking** — stored in Firestore
- ✅ **Admin dashboard** — manage products & orders
- ✅ **Product reviews** — customers can rate & review
- ✅ **Auto-deploy** — push to GitHub → live in seconds

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Firebase not configured" screen | Paste your config in `js/config.js` |
| Google Sign-In fails | Enable Google Auth in Firebase Console |
| No products showing | Check Firestore is created & in correct region |
| Admin link not visible | Add `role: "admin"` to your user doc in Firestore |
| Deployment fails | Check `.firebaserc` has correct project ID |

---

## Delivery Fee Zone Reference

| Zone | Region | Base Fee | Per Kg |
|------|--------|----------|--------|
| 1 | Central Punjab (Lahore, Gujranwala, Faisalabad…) | PKR 100 | PKR 20/kg |
| 2 | Extended Punjab + Islamabad (Multan, Rawalpindi…) | PKR 200 | PKR 30/kg |
| 3 | KPK + Northern Areas (Peshawar, Abbottabad…) | PKR 300 | PKR 35/kg |
| 4 | Sindh (Karachi, Hyderabad, Sukkur…) | PKR 400 | PKR 40/kg |
| 5 | Balochistan (Quetta, Gwadar…) | PKR 500 | PKR 45/kg |
