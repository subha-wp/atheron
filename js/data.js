// Atheron product data — from the AT L2 brochure, battery stickers and the Atheron EV OS listing.

export const CONTACT = {
  phone: "+91 11 6931 3594",
  phoneHref: "tel:+911169313594",
  whatsapp: "911169313594",
  email: "contact@atheron.co.in",
  playStore: "https://play.google.com/store/apps/details?id=com.devcodersubha.atheron",
};

// Legal entity details — as on the MCA Certificate of Incorporation and GST certificate.
export const LEGAL = {
  name: "Atheron Energy Private Limited",
  brand: "Atheron Lithium",
  address: "Jadabnagar, Rajarampur, Jamtala, Kulpi, South 24 Parganas – 743348, West Bengal, India",
  plant: "31-B 19, Thuklabad, Badar Pur, New Delhi, Delhi – 110044, India",
  cin: "U27201WR2026PTC294911",
  gstin: "19ABGCA0296G1ZL",
};

// AT L2 Series — electric scooters. dims drive the 3D model [width, height, depth]; dimText is what the site shows.
// 60V 45Ah: the 3D follows the product photo (tall box), while the brochure size is 483 × 229 × 152 mm.
export const SCOOTER = [
  { id: "l2-60-30", name: "AT L2 60V 30Ah", v: 60, ah: 30, kwh: 1.8, range: [60, 70], dims: [203, 305, 152], dimText: "203 × 152 × 305", shape: "tall", warranty: 36 },
  { id: "l2-60-45", name: "AT L2 60V 45Ah", v: 60, ah: 45, kwh: 2.7, range: [90, 105], dims: [203, 305, 152], dimText: "483 × 229 × 152 (19\" × 9\" × 6\")", shape: "tall", warranty: 36 },
  { id: "l2-60-52", name: "AT L2 60V 52Ah", v: 60, ah: 52, kwh: 3.12, range: [105, 120], dims: [483, 229, 152], dimText: "483 × 229 × 152 (19\" × 9\" × 6\")", shape: "flat", warranty: 36 },
  { id: "l2-60-60", name: "AT L2 60V 60Ah", v: 60, ah: 60, kwh: 3.6, range: [120, 140], dims: [483, 229, 152], dimText: "483 × 229 × 152 (19\" × 9\" × 6\")", shape: "flat", warranty: 36 },
  // 72V 30Ah: range worked out from the brochure benchmark (25.7–30 Wh per km); 3D size is illustrative.
  { id: "l2-72-30", name: "AT L2 72V 30Ah", v: 72, ah: 30, kwh: 2.16, range: [72, 84], dims: [203, 305, 152], dimText: "Ask us", shape: "tall", warranty: 36 },
  { id: "l2-72-45", name: "AT L2 72V 45Ah", v: 72, ah: 45, kwh: 3.24, range: [105, 125], dims: [483, 229, 152], dimText: "483 × 229 × 152 (19\" × 9\" × 6\")", shape: "flat", warranty: 36 },
];

// E-rickshaw power packs. Exact enclosure dimensions are not published, so the 3D proportions are measured from the product photos.
export const RICKSHAW = [
  {
    id: "r-60-105", name: "60V 105Ah", tag: "Standard", v: 60, ah: 105, kwh: 6.3, warranty: 36, pro: false,
    dims: [520, 195, 369], shape: "rickshaw",
    features: ["Built for performance", "Engineered for reliability", "Safe. Stable. Long lasting."],
  },
  {
    id: "r-51-105-pro", name: "51.2V 105Ah PRO", tag: "PRO", v: 51.2, ah: 105, kwh: 5.376, warranty: 60, pro: true, ip: "IP66",
    dims: [520, 195, 369], shape: "rickshaw",
    features: ["Built for performance", "High cycle life", "Engineered for reliability", "IP66 protection"],
  },
  {
    id: "r-64-105", name: "64V 105Ah", tag: "Standard", v: 64, ah: 105, kwh: 6.72, warranty: 36, pro: false,
    dims: [520, 195, 369], shape: "rickshaw",
    features: ["Built for performance", "Engineered for reliability", "Safe. Stable. Long lasting."],
  },
  {
    id: "r-60-100", name: "60V 100Ah", tag: "New", v: 60, ah: 100, kwh: 6.0, warranty: null, pro: false,
    dims: [520, 195, 369], shape: "rickshaw",
    features: ["LiFePO₄ chemistry", "Smart BMS", "Bluetooth-ready for Atheron EV OS"],
  },
];

export const L2_COMMON = {
  chemistry: "LiFePO₄ (Lithium Iron Phosphate)",
  cellType: "LiFePO₄ prismatic / cylindrical (as per production)",
  bms: "Smart BMS with multi-level protection",
  protections: "OVP · UVP · OCP · SCP · OTP",
  balancing: "Yes",
  interface: "As per vehicle configuration",
  tempCharge: [0, 45],
  tempDischarge: [-10, 55],
  tempStorage: [-20, 45],
  application: "Electric scooters (L2)",
  madeIn: "India",
};

export const PROTECTIONS = [
  { k: "OVP", t: "Over-voltage protection", d: "Stops charging the moment any cell goes above its safe voltage, so a wrong or faulty charger can't overcharge the pack." },
  { k: "UVP", t: "Under-voltage protection", d: "Cuts the output before cells are drained too deep, protecting battery life on long rides." },
  { k: "OCP", t: "Over-current protection", d: "Limits current during hard acceleration or heavy loads so wiring and cells stay within limits." },
  { k: "SCP", t: "Short-circuit protection", d: "Disconnects the pack within microseconds if a short circuit is detected." },
  { k: "OTP", t: "Over-temperature protection", d: "Watches pack temperature and pauses charging or discharging if it gets too hot." },
  { k: "BAL", t: "Cell balancing", d: "Keeps every cell at the same level of charge, so the whole pack ages evenly and delivers its full capacity." },
];

export function waLink(text) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
}
