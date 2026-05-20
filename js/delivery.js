// ═══════════════════════════════════════════════════════
// FRUITBAZAAR — Delivery Fee Calculator
// Distance-from-Lahore based pricing (all over Pakistan)
// ═══════════════════════════════════════════════════════

// City data: distance from Lahore (km) + delivery zone
const DELIVERY_CITIES = {
  // ── Zone 1: Central Punjab (≤ 200km) ── fee: 100 + 20/kg
  'Lahore':       { distance: 0,    province: 'Punjab',   zone: 1 },
  'Sheikhupura':  { distance: 38,   province: 'Punjab',   zone: 1 },
  'Gujranwala':   { distance: 68,   province: 'Punjab',   zone: 1 },
  'Hafizabad':    { distance: 80,   province: 'Punjab',   zone: 1 },
  'Narowal':      { distance: 110,  province: 'Punjab',   zone: 1 },
  'Sialkot':      { distance: 115,  province: 'Punjab',   zone: 1 },
  'Gujrat':       { distance: 130,  province: 'Punjab',   zone: 1 },
  'Faisalabad':   { distance: 130,  province: 'Punjab',   zone: 1 },
  'Sargodha':     { distance: 185,  province: 'Punjab',   zone: 1 },
  'Jhang':        { distance: 188,  province: 'Punjab',   zone: 1 },

  // ── Zone 2: Extended Punjab + Capital (200–500km) ── fee: 200 + 30/kg
  'Sahiwal':      { distance: 190,  province: 'Punjab',   zone: 2 },
  'Okara':        { distance: 200,  province: 'Punjab',   zone: 2 },
  'Jhelum':       { distance: 240,  province: 'Punjab',   zone: 2 },
  'Multan':       { distance: 345,  province: 'Punjab',   zone: 2 },
  'Khanewal':     { distance: 280,  province: 'Punjab',   zone: 2 },
  'Vehari':       { distance: 295,  province: 'Punjab',   zone: 2 },
  'Chakwal':      { distance: 310,  province: 'Punjab',   zone: 2 },
  'Rawalpindi':   { distance: 378,  province: 'Punjab',   zone: 2 },
  'Islamabad':    { distance: 384,  province: 'Capital',  zone: 2 },
  'Bahawalpur':   { distance: 450,  province: 'Punjab',   zone: 2 },
  'Rahim Yar Khan': { distance: 580, province: 'Punjab',  zone: 2 },

  // ── Zone 3: KPK + Northern Areas (400–700km) ── fee: 300 + 35/kg
  'Peshawar':     { distance: 492,  province: 'KPK',      zone: 3 },
  'Nowshera':     { distance: 465,  province: 'KPK',      zone: 3 },
  'Mardan':       { distance: 520,  province: 'KPK',      zone: 3 },
  'Abbottabad':   { distance: 540,  province: 'KPK',      zone: 3 },
  'Mansehra':     { distance: 570,  province: 'KPK',      zone: 3 },
  'Swat':         { distance: 595,  province: 'KPK',      zone: 3 },
  'D.I. Khan':    { distance: 540,  province: 'KPK',      zone: 3 },
  'Gilgit':       { distance: 720,  province: 'GB',       zone: 3 },

  // ── Zone 4: Sindh (800–1300km) ── fee: 400 + 40/kg
  'Sukkur':       { distance: 820,  province: 'Sindh',    zone: 4 },
  'Larkana':      { distance: 900,  province: 'Sindh',    zone: 4 },
  'Nawabshah':    { distance: 1000, province: 'Sindh',    zone: 4 },
  'Mirpurkhas':   { distance: 1080, province: 'Sindh',    zone: 4 },
  'Hyderabad':    { distance: 1100, province: 'Sindh',    zone: 4 },
  'Karachi':      { distance: 1235, province: 'Sindh',    zone: 4 },

  // ── Zone 5: Balochistan (700–1800km) ── fee: 500 + 45/kg
  'Quetta':       { distance: 1205, province: 'Balochistan', zone: 5 },
  'Khuzdar':      { distance: 1050, province: 'Balochistan', zone: 5 },
  'Hub':          { distance: 1170, province: 'Balochistan', zone: 5 },
  'Turbat':       { distance: 1730, province: 'Balochistan', zone: 5 },
  'Gwadar':       { distance: 1740, province: 'Balochistan', zone: 5 },
};

// Zone fee structure: base + per kg
const ZONE_FEES = {
  1: { base: 100, perKg: 20, label: 'Central Punjab' },
  2: { base: 200, perKg: 30, label: 'Punjab / Islamabad' },
  3: { base: 300, perKg: 35, label: 'KPK / Northern Areas' },
  4: { base: 400, perKg: 40, label: 'Sindh' },
  5: { base: 500, perKg: 45, label: 'Balochistan' },
};

// Estimated delivery days per zone
const ZONE_DELIVERY_DAYS = {
  1: '1–2 business days',
  2: '2–3 business days',
  3: '3–4 business days',
  4: '4–5 business days',
  5: '5–7 business days',
};

/**
 * Calculate delivery fee for a city and total weight.
 * @param {string} cityName - City name from DELIVERY_CITIES
 * @param {number} weightKg - Total weight in kilograms
 * @returns {{ fee: number, zone: number, days: string, province: string } | null}
 */
function calculateDelivery(cityName, weightKg) {
  const city = DELIVERY_CITIES[cityName];
  if (!city) return null;

  const zoneFees = ZONE_FEES[city.zone];
  const weight   = Math.max(0.5, weightKg); // minimum 0.5 kg
  const fee      = zoneFees.base + Math.ceil(weight) * zoneFees.perKg;

  return {
    fee,
    zone:       city.zone,
    zoneLabel:  zoneFees.label,
    days:       ZONE_DELIVERY_DAYS[city.zone],
    province:   city.province,
    distance:   city.distance,
  };
}

/**
 * Get sorted list of cities for the select dropdown.
 * Returns array of { name, zone, province }
 */
function getCitiesList() {
  return Object.entries(DELIVERY_CITIES)
    .map(([name, data]) => ({ name, zone: data.zone, province: data.province }))
    .sort((a, b) => a.zone - b.zone || a.name.localeCompare(b.name));
}

/**
 * Get total weight of a cart (for delivery fee estimation)
 * @param {Array} cartItems - Cart items array
 * @returns {number} Total weight in kg
 */
function getCartWeightKg(cartItems) {
  let total = 0;
  for (const item of cartItems) {
    const catalogItem = FRUIT_CATALOG.find(f => f.id === item.productId);
    if (catalogItem) {
      total += catalogItem.weightPerUnit * item.quantity;
    } else {
      total += item.quantity; // fallback: assume 1kg per unit
    }
  }
  return Math.max(total, 0.5);
}

// Expose
window.DELIVERY_CITIES   = DELIVERY_CITIES;
window.ZONE_FEES         = ZONE_FEES;
window.calculateDelivery = calculateDelivery;
window.getCitiesList     = getCitiesList;
window.getCartWeightKg   = getCartWeightKg;
