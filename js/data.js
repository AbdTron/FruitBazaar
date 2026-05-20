// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Product Catalog & City Data
// Fruit SVGs are embedded here — zero storage cost!
// ═══════════════════════════════════════════════════════

// ── SVG Illustrations ──────────────────────────────────
const FRUIT_SVGS = {

  mango: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="mango-g" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#ffe566"/>
        <stop offset="55%" stop-color="#ff9f00"/>
        <stop offset="100%" stop-color="#c96b00"/>
      </radialGradient>
    </defs>
    <path d="M58 104 Q26 98 20 66 Q16 32 48 17 Q64 10 76 24 Q92 40 90 70 Q88 92 58 104Z" fill="url(#mango-g)"/>
    <ellipse cx="43" cy="44" rx="13" ry="20" fill="rgba(255,255,200,0.28)" transform="rotate(-15 43 44)"/>
    <path d="M60 17 Q67 4 80 2" stroke="#5a3e1b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M75 8 Q88 1 97 6 Q91 14 79 11Z" fill="#2d8c4e"/>
    <line x1="79" y1="10" x2="93" y2="5" stroke="#1a5c35" stroke-width="1.2"/>
  </svg>`,

  grapes: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="grape-g" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#e0a0ff"/>
        <stop offset="100%" stop-color="#7b2fbe"/>
      </radialGradient>
    </defs>
    <path d="M60 12 Q60 24 56 30" stroke="#8B6914" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M60 12 Q70 5 82 10 Q77 17 65 14Z" fill="#2d8c4e"/>
    <circle cx="50" cy="42" r="14" fill="url(#grape-g)"/>
    <circle cx="70" cy="42" r="14" fill="url(#grape-g)"/>
    <circle cx="40" cy="64" r="14" fill="url(#grape-g)"/>
    <circle cx="60" cy="64" r="14" fill="url(#grape-g)"/>
    <circle cx="80" cy="64" r="14" fill="url(#grape-g)"/>
    <circle cx="50" cy="86" r="14" fill="url(#grape-g)"/>
    <circle cx="70" cy="86" r="14" fill="url(#grape-g)"/>
    <circle cx="60" cy="106" r="13" fill="url(#grape-g)"/>
    <circle cx="44" cy="36" r="5" fill="rgba(255,255,255,0.3)"/>
    <circle cx="64" cy="36" r="5" fill="rgba(255,255,255,0.3)"/>
    <circle cx="34" cy="58" r="5" fill="rgba(255,255,255,0.3)"/>
    <circle cx="54" cy="58" r="5" fill="rgba(255,255,255,0.3)"/>
    <circle cx="74" cy="58" r="5" fill="rgba(255,255,255,0.3)"/>
    <circle cx="44" cy="80" r="5" fill="rgba(255,255,255,0.3)"/>
    <circle cx="64" cy="80" r="5" fill="rgba(255,255,255,0.3)"/>
    <circle cx="54" cy="100" r="5" fill="rgba(255,255,255,0.3)"/>
  </svg>`,

  apple: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="apple-g" cx="38%" cy="35%" r="62%">
        <stop offset="0%" stop-color="#ff8080"/>
        <stop offset="55%" stop-color="#e03131"/>
        <stop offset="100%" stop-color="#8b0000"/>
      </radialGradient>
    </defs>
    <path d="M60 30 Q86 30 97 57 Q104 76 92 95 Q81 110 60 110 Q39 110 28 95 Q16 76 23 57 Q34 30 60 30Z" fill="url(#apple-g)"/>
    <ellipse cx="60" cy="31" rx="9" ry="5" fill="#8b0000"/>
    <path d="M60 24 Q63 13 70 9" stroke="#5a3e1b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M66 15 Q78 8 83 17 Q74 22 66 15Z" fill="#2d8c4e"/>
    <ellipse cx="42" cy="55" rx="10" ry="17" fill="rgba(255,255,255,0.18)" transform="rotate(-15 42 55)"/>
  </svg>`,

  banana: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="banana-g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffe566"/>
        <stop offset="50%" stop-color="#ffc200"/>
        <stop offset="100%" stop-color="#d99700"/>
      </linearGradient>
      <linearGradient id="banana-g2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e8b400"/>
        <stop offset="100%" stop-color="#b87800"/>
      </linearGradient>
    </defs>
    <path d="M30 92 Q18 58 28 30 Q40 23 48 35 Q37 58 46 92Z" fill="url(#banana-g2)" opacity="0.8"/>
    <path d="M48 96 Q36 60 46 28 Q60 18 68 32 Q56 60 62 96Z" fill="url(#banana-g)"/>
    <path d="M66 94 Q56 60 66 28 Q80 18 88 32 Q76 60 78 94Z" fill="url(#banana-g)"/>
    <path d="M47 28 Q56 14 66 28" stroke="#5a3e1b" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M43 93 Q44 100 48 102 Q42 99 40 93Z" fill="#5a3e1b"/>
    <path d="M60 97 Q61 104 65 106 Q59 103 57 97Z" fill="#5a3e1b"/>
    <path d="M76 95 Q77 102 81 104 Q75 101 73 95Z" fill="#5a3e1b"/>
  </svg>`,

  orange: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="orange-g" cx="40%" cy="35%" r="60%">
        <stop offset="0%" stop-color="#ffdd66"/>
        <stop offset="50%" stop-color="#ff8800"/>
        <stop offset="100%" stop-color="#c85000"/>
      </radialGradient>
    </defs>
    <circle cx="60" cy="67" r="44" fill="url(#orange-g)"/>
    <circle cx="44" cy="52" r="2" fill="rgba(0,0,0,0.1)"/>
    <circle cx="70" cy="46" r="2" fill="rgba(0,0,0,0.1)"/>
    <circle cx="86" cy="65" r="2" fill="rgba(0,0,0,0.1)"/>
    <circle cx="48" cy="84" r="2" fill="rgba(0,0,0,0.1)"/>
    <circle cx="75" cy="84" r="2" fill="rgba(0,0,0,0.1)"/>
    <circle cx="58" cy="65" r="2" fill="rgba(0,0,0,0.1)"/>
    <ellipse cx="43" cy="48" rx="12" ry="18" fill="rgba(255,255,255,0.22)" transform="rotate(-10 43 48)"/>
    <path d="M60 23 Q63 12 70 9" stroke="#5a3e1b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M66 15 Q78 8 83 17 Q74 22 66 15Z" fill="#2d8c4e"/>
  </svg>`,

  strawberry: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="straw-g" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#ff8080"/>
        <stop offset="55%" stop-color="#e03131"/>
        <stop offset="100%" stop-color="#8b0000"/>
      </radialGradient>
    </defs>
    <path d="M60 28 Q38 17 33 30 Q48 32 48 38Z" fill="#2d8c4e"/>
    <path d="M60 28 Q60 10 73 16 Q68 30 60 32Z" fill="#2d8c4e"/>
    <path d="M60 28 Q82 17 87 30 Q72 32 72 38Z" fill="#1a5c35"/>
    <path d="M37 44 Q26 68 38 88 Q49 106 60 108 Q71 106 82 88 Q94 68 83 44 Q73 33 60 33 Q47 33 37 44Z" fill="url(#straw-g)"/>
    <ellipse cx="47" cy="57" rx="3" ry="4" fill="#ffe566" transform="rotate(-10 47 57)"/>
    <ellipse cx="62" cy="51" rx="3" ry="4" fill="#ffe566" transform="rotate(5 62 51)"/>
    <ellipse cx="74" cy="59" rx="3" ry="4" fill="#ffe566" transform="rotate(15 74 59)"/>
    <ellipse cx="43" cy="74" rx="3" ry="4" fill="#ffe566" transform="rotate(-15 43 74)"/>
    <ellipse cx="60" cy="70" rx="3" ry="4" fill="#ffe566"/>
    <ellipse cx="76" cy="74" rx="3" ry="4" fill="#ffe566" transform="rotate(10 76 74)"/>
    <ellipse cx="51" cy="91" rx="3" ry="4" fill="#ffe566" transform="rotate(-5 51 91)"/>
    <ellipse cx="68" cy="91" rx="3" ry="4" fill="#ffe566" transform="rotate(8 68 91)"/>
    <ellipse cx="45" cy="57" rx="8" ry="13" fill="rgba(255,255,255,0.18)" transform="rotate(-15 45 57)"/>
  </svg>`,

  pomegranate: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="pom-g" cx="38%" cy="35%" r="62%">
        <stop offset="0%" stop-color="#ff8080"/>
        <stop offset="55%" stop-color="#c0392b"/>
        <stop offset="100%" stop-color="#7b0000"/>
      </radialGradient>
    </defs>
    <path d="M45 33 L42 19 L49 24 L52 14 L56 24 L60 17 L64 24 L68 14 L72 24 L79 19 L76 33Z" fill="#8b2500"/>
    <circle cx="60" cy="76" r="43" fill="url(#pom-g)"/>
    <ellipse cx="43" cy="58" rx="13" ry="20" fill="rgba(255,255,255,0.18)" transform="rotate(-10 43 58)"/>
    <rect x="57" y="29" width="6" height="8" rx="3" fill="#5a3e1b"/>
    <circle cx="48" cy="70" r="4" fill="rgba(255,100,100,0.3)"/>
    <circle cx="62" cy="64" r="4" fill="rgba(255,100,100,0.3)"/>
    <circle cx="74" cy="72" r="4" fill="rgba(255,100,100,0.3)"/>
    <circle cx="54" cy="84" r="4" fill="rgba(255,100,100,0.3)"/>
    <circle cx="70" cy="86" r="4" fill="rgba(255,100,100,0.3)"/>
  </svg>`,

  guava: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="guava-g" cx="40%" cy="35%" r="62%">
        <stop offset="0%" stop-color="#c8f5b0"/>
        <stop offset="55%" stop-color="#6abf4e"/>
        <stop offset="100%" stop-color="#2d7a1f"/>
      </radialGradient>
    </defs>
    <ellipse cx="60" cy="70" rx="42" ry="46" fill="url(#guava-g)"/>
    <path d="M57 112 Q54 118 60 120 Q66 118 63 112Z" fill="#2d7a1f"/>
    <path d="M38 56 Q52 50 60 53 Q68 50 82 56" stroke="rgba(255,255,255,0.3)" stroke-width="1.5" fill="none"/>
    <path d="M32 72 Q50 65 60 68 Q70 65 88 72" stroke="rgba(255,255,255,0.3)" stroke-width="1.5" fill="none"/>
    <ellipse cx="43" cy="52" rx="11" ry="17" fill="rgba(255,255,255,0.25)" transform="rotate(-10 43 52)"/>
    <path d="M60 24 Q63 13 70 10" stroke="#5a3e1b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M66 16 Q78 9 83 18 Q74 22 66 16Z" fill="#1a5c35"/>
  </svg>`,
};

// ── Fruit Product Catalog ──────────────────────────────
// Note: SVG images are embedded here (no Firebase Storage needed)
// Firestore stores: price, inStock, description (editable by admin)
// Everything else here is static / code-only

const FRUIT_CATALOG = [
  {
    id:          'mango',
    name:        'Mango',
    nameUrdu:    'آم',
    category:    'tropical',
    defaultPrice: 280,
    unit:        'kg',
    minQty:      0.5,
    maxQty:      20,
    stepQty:     0.5,
    weightPerUnit: 1, // kg per unit for delivery calculation
    defaultDesc: "Pakistan's pride! Sweet, juicy Chaunsa and Anwar Ratol mangoes freshly picked from Multan and Bahawalpur orchards. Rich in vitamins and bursting with flavour.",
    defaultInStock: true,
    defaultRating: 4.9,
    defaultReviewCount: 128,
    tags: ['sweet', 'juicy', 'summer', 'bestseller'],
  },
  {
    id:          'grapes',
    name:        'Grapes',
    nameUrdu:    'انگور',
    category:    'berries',
    defaultPrice: 350,
    unit:        'kg',
    minQty:      0.5,
    maxQty:      10,
    stepQty:     0.5,
    weightPerUnit: 1,
    defaultDesc: "Plump, seedless green and black grapes from Balochistan's fertile valleys. Perfectly sweet and crisp, ideal for snacking or making fresh juice.",
    defaultInStock: true,
    defaultRating: 4.7,
    defaultReviewCount: 89,
    tags: ['sweet', 'seedless', 'fresh'],
  },
  {
    id:          'apple',
    name:        'Apple',
    nameUrdu:    'سیب',
    category:    'temperate',
    defaultPrice: 320,
    unit:        'kg',
    minQty:      0.5,
    maxQty:      15,
    stepQty:     0.5,
    weightPerUnit: 1,
    defaultDesc: "Crisp, juicy Red Delicious and Golden apples from the mountains of Swat and Gilgit-Baltistan. Naturally grown at high altitude for superior taste.",
    defaultInStock: true,
    defaultRating: 4.8,
    defaultReviewCount: 203,
    tags: ['crisp', 'healthy', 'mountain-grown'],
  },
  {
    id:          'banana',
    name:        'Banana',
    nameUrdu:    'کیلا',
    category:    'tropical',
    defaultPrice: 120,
    unit:        'dozen',
    minQty:      1,
    maxQty:      20,
    stepQty:     1,
    weightPerUnit: 1.5,
    defaultDesc: "Sweet, ripe bananas from Sindh's lush banana plantations. Rich in potassium and natural energy — the perfect healthy snack for the whole family.",
    defaultInStock: true,
    defaultRating: 4.6,
    defaultReviewCount: 156,
    tags: ['sweet', 'energy', 'affordable'],
  },
  {
    id:          'orange',
    name:        'Orange',
    nameUrdu:    'مالٹا',
    category:    'citrus',
    defaultPrice: 200,
    unit:        'kg',
    minQty:      0.5,
    maxQty:      15,
    stepQty:     0.5,
    weightPerUnit: 1,
    defaultDesc: "Juicy, vitamin C-packed Kinnow and Malta oranges from Sargodha — the orange capital of the world! Sweet-tangy flavour perfect for fresh juice.",
    defaultInStock: true,
    defaultRating: 4.8,
    defaultReviewCount: 312,
    tags: ['vitamin C', 'juicy', 'winter', 'bestseller'],
  },
  {
    id:          'strawberry',
    name:        'Strawberry',
    nameUrdu:    'اسٹرابیری',
    category:    'berries',
    defaultPrice: 450,
    unit:        '500g box',
    minQty:      1,
    maxQty:      10,
    stepQty:     1,
    weightPerUnit: 0.5,
    defaultDesc: "Fresh, plump strawberries from Islamabad's Strawberry farms. Bright red, intensely flavoured, and perfect for desserts, smoothies, or eating straight from the box.",
    defaultInStock: true,
    defaultRating: 4.9,
    defaultReviewCount: 74,
    tags: ['fresh', 'premium', 'seasonal'],
  },
  {
    id:          'pomegranate',
    name:        'Pomegranate',
    nameUrdu:    'انار',
    category:    'tropical',
    defaultPrice: 400,
    unit:        'kg',
    minQty:      0.5,
    maxQty:      10,
    stepQty:     0.5,
    weightPerUnit: 1,
    defaultDesc: "Ruby-red pomegranates bursting with antioxidant-rich arils from Kandahari farms (Balochistan). Sweet, juicy seeds perfect for fresh juice or salads.",
    defaultInStock: true,
    defaultRating: 4.7,
    defaultReviewCount: 91,
    tags: ['antioxidant', 'healthy', 'premium'],
  },
  {
    id:          'guava',
    name:        'Guava',
    nameUrdu:    'امرود',
    category:    'tropical',
    defaultPrice: 150,
    unit:        'kg',
    minQty:      0.5,
    maxQty:      15,
    stepQty:     0.5,
    weightPerUnit: 1,
    defaultDesc: "Fragrant, vitamin-rich guavas from Hafizabad and Sheikhupura. The beloved desi fruit! Soft, sweet flesh with a distinct tropical aroma — best enjoyed fresh or with chaat masala.",
    defaultInStock: true,
    defaultRating: 4.6,
    defaultReviewCount: 118,
    tags: ['desi', 'fragrant', 'affordable', 'vitamin C'],
  },
];

// Helper to get SVG for a product id
function getFruitSvg(productId) {
  return FRUIT_SVGS[productId] || `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="50" fill="#2d9a58" opacity="0.3"/>
    <text x="60" y="68" text-anchor="middle" font-size="40">🍎</text>
  </svg>`;
}

// Merge local catalog with Firestore data
// Firestore overrides: price, inStock, description
function mergeProductData(catalogItem, firestoreData) {
  return {
    ...catalogItem,
    price:       firestoreData?.price        ?? catalogItem.defaultPrice,
    inStock:     firestoreData?.inStock      ?? catalogItem.defaultInStock,
    description: firestoreData?.description  ?? catalogItem.defaultDesc,
    rating:      firestoreData?.rating       ?? catalogItem.defaultRating,
    reviewCount: firestoreData?.reviewCount  ?? catalogItem.defaultReviewCount,
    svg:         getFruitSvg(catalogItem.id),
  };
}

// Expose
window.FRUIT_CATALOG = FRUIT_CATALOG;
window.FRUIT_SVGS    = FRUIT_SVGS;
window.getFruitSvg   = getFruitSvg;
window.mergeProductData = mergeProductData;
