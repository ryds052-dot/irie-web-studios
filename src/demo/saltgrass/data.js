// Saltgrass House is a fictional hotel: a concept build by Irie Web Studios.
// Every name, price, booking and review below is sample content for the demo.

// Photo slots. Each one renders a designed colour plate until a real photo
// is added: drop the file in public/demo/saltgrass/ and set src, e.g.
// hero: { src: "/demo/saltgrass/hero.jpg", ... }
export const PHOTOS = {
  hero: { src: null, scene: "dusk", alt: "The sea wall and pool at dusk" },
  intro: { src: null, scene: "noon", alt: "The house from the water" },
  dining: { src: null, scene: "night", alt: "Lantern-lit tables on the sea wall" },
};

export const NAV = [
  { id: "rooms", label: "Rooms" },
  { id: "plan", label: "Property plan" },
  { id: "ochi", label: "Around Ochi" },
  { id: "dining", label: "Dining" },
  { id: "stay", label: "How to book" },
];

export const GROUPS = [
  { key: "sea", label: "Sea wall" },
  { key: "garden", label: "Garden" },
  { key: "suites", label: "Suites" },
];

// Floor plan layouts, drawn in a 300 x 200 box: [x, y, w, h, label]
const PLAN_KING = [[0, 0, 190, 140, "Bedroom"], [190, 0, 110, 80, "Bath"], [190, 80, 110, 60, "Closet"], [0, 140, 300, 60, "Balcony"]];
const PLAN_TWIN = [[0, 0, 200, 140, "Bedroom"], [200, 0, 100, 70, "Bath"], [200, 70, 100, 70, "Daybed"], [0, 140, 300, 60, "Balcony"]];
const PLAN_GARDEN = [[0, 0, 200, 150, "Bedroom"], [200, 0, 100, 90, "Bath"], [200, 90, 100, 60, "Desk"], [0, 150, 300, 50, "Patio"]];
const PLAN_SUITE = [[0, 0, 150, 120, "Bedroom"], [150, 0, 150, 120, "Lounge"], [0, 120, 90, 80, "Bath"], [90, 120, 210, 80, "Wraparound veranda"]];
const PLAN_COTTAGE = [[0, 0, 120, 110, "Bedroom 1"], [120, 0, 100, 110, "Bedroom 2"], [220, 0, 80, 110, "Bath"], [0, 110, 180, 90, "Living + kitchen"], [180, 110, 120, 90, "Porch"]];

export const ROOM_TYPES = [
  {
    key: "sea-king", group: "sea", name: "Sea Wall King", sleeps: 2, size: "34 m²", from: 245, bed: "King", view: "Open sea",
    note: "Shutters open straight onto the water. You hear the reef before you see it.",
    amenities: ["Sea-facing balcony", "Rain shower", "Ceiling fan + A/C", "Mini fridge", "Snorkel set", "Blackout shutters"],
    plan: PLAN_KING,
    gallery: [
      { scene: "noon", alt: "Sea Wall King with shutters open to the water" },
      { scene: "morning", alt: "Balcony at first light" },
      { scene: "dusk", alt: "The view at sunset" },
    ],
  },
  {
    key: "sea-twin", group: "sea", name: "Sea Wall Twin", sleeps: 3, size: "38 m²", from: 265, bed: "Two doubles + daybed", view: "Open sea",
    note: "Two beds, a daybed and a balcony wide enough for breakfast.",
    amenities: ["Breakfast balcony", "Daybed for a third guest", "Walk-in shower", "Ceiling fan + A/C", "Beach bag + towels", "Mini fridge"],
    plan: PLAN_TWIN,
    gallery: [
      { scene: "morning", alt: "Sea Wall Twin balcony set for breakfast" },
      { scene: "noon", alt: "Two beds facing the water" },
      { scene: "night", alt: "Balcony lanterns at night" },
    ],
  },
  {
    key: "breadfruit", group: "garden", name: "Breadfruit Room", sleeps: 2, size: "28 m²", from: 175, bed: "Queen", view: "Garden + pool",
    note: "Ground floor, under the breadfruit tree, twelve steps from the pool.",
    amenities: ["Private patio", "Steps from the pool", "Outdoor shower", "Ceiling fan + A/C", "Hammock", "Coffee kit"],
    plan: PLAN_GARDEN,
    gallery: [
      { scene: "garden", alt: "Breadfruit Room under the tree" },
      { scene: "noon", alt: "The pool from the patio" },
      { scene: "morning", alt: "Morning light through the shutters" },
    ],
  },
  {
    key: "hibiscus", group: "garden", name: "Hibiscus Room", sleeps: 2, size: "30 m²", from: 189, bed: "Four-poster king", view: "Walled garden",
    note: "A four-poster in mahogany and a rain shower open to the garden wall.",
    amenities: ["Mahogany four-poster", "Open-air rain shower", "Ceiling fan + A/C", "Reading chair", "Garden patio", "Coffee kit"],
    plan: PLAN_GARDEN,
    gallery: [
      { scene: "hibiscus", alt: "Hibiscus Room four-poster" },
      { scene: "garden", alt: "The walled garden" },
      { scene: "dusk", alt: "Garden at dusk" },
    ],
  },
  {
    key: "lookout", group: "suites", name: "The Lookout Suite", sleeps: 4, size: "62 m²", from: 420, bed: "King + sofa bed", view: "Sea, town and hills",
    note: "Top floor, wraparound veranda, and the best sunset seat in the house.",
    amenities: ["Wraparound veranda", "Separate lounge", "Soaking tub", "Ceiling fan + A/C", "Espresso machine", "Welcome rum punch"],
    plan: PLAN_SUITE,
    gallery: [
      { scene: "dusk", alt: "Lookout Suite veranda at sunset" },
      { scene: "noon", alt: "Lounge opening onto the veranda" },
      { scene: "night", alt: "Town lights from the top floor" },
    ],
  },
  {
    key: "cottage", group: "suites", name: "Family Cottage", sleeps: 5, size: "70 m²", from: 455, bed: "King + two singles + cot", view: "Private garden",
    note: "Two bedrooms, a kitchenette and its own gate onto the garden path.",
    amenities: ["Two bedrooms", "Kitchenette", "Own garden gate", "Ceiling fans + A/C", "Cot on request", "Porch with rockers"],
    plan: PLAN_COTTAGE,
    gallery: [
      { scene: "garden", alt: "Family Cottage garden gate" },
      { scene: "morning", alt: "The porch with rockers" },
      { scene: "hibiscus", alt: "Path through the hibiscus" },
    ],
  },
];

export const TYPE = Object.fromEntries(ROOM_TYPES.map((t) => [t.key, t]));

// The twelve rooms, placed on the property plan (SVG 1000 x 620).
export const UNITS = [
  { id: "101", type: "sea-king", floor: "ground", r: [120, 150, 170, 90] },
  { id: "102", type: "sea-king", floor: "ground", r: [290, 150, 170, 90] },
  { id: "103", type: "sea-twin", floor: "ground", r: [460, 150, 180, 90] },
  { id: "104", type: "breadfruit", floor: "ground", r: [670, 150, 115, 80] },
  { id: "105", type: "breadfruit", floor: "ground", r: [785, 150, 115, 80] },
  { id: "106", type: "hibiscus", floor: "ground", r: [670, 230, 230, 75] },
  { id: "C1", type: "cottage", floor: "ground", r: [130, 450, 170, 105] },
  { id: "C2", type: "cottage", floor: "ground", r: [720, 450, 170, 105] },
  { id: "201", type: "sea-king", floor: "upper", r: [120, 150, 170, 155] },
  { id: "202", type: "sea-twin", floor: "upper", r: [290, 150, 170, 155] },
  { id: "203", type: "lookout", floor: "upper", r: [460, 150, 180, 155] },
  { id: "204", type: "hibiscus", floor: "upper", r: [670, 150, 230, 155] },
];

/* ---------- sample availability + pricing (deterministic, so it never flickers) ---------- */

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export const iso = (d) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const addDays = (isoDate, n) => {
  const d = new Date(isoDate + "T12:00:00");
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const todayIso = () => iso(new Date());

export const money = (n) => `US$${Number(n).toLocaleString("en-US")}`;
export const niceDate = (day, opts = { weekday: "short", day: "numeric", month: "short" }) =>
  new Date(day + "T12:00:00").toLocaleDateString("en-GB", opts);

export const houseFull = (day) => hash("full" + day) % 100 < 4;
export const isBooked = (unitId, day) => houseFull(day) || hash(unitId + day) % 100 < 12;

export const stayNights = (arrive, nights) => Array.from({ length: Number(nights) }, (_, i) => addDays(arrive, i));
export const unitFree = (unitId, arrive, nights) => stayNights(arrive, nights).every((d) => !isBooked(unitId, d));

export function nightlyRate(base, day) {
  const d = new Date(day + "T12:00:00");
  const m = d.getMonth(), date = d.getDate(), dow = d.getDay();
  let k = 1;
  if (dow === 5 || dow === 6) k *= 1.12;
  if ((m === 11 && date >= 18) || (m === 0 && date <= 3)) k *= 1.3; // holidays
  else if (m >= 5 && m <= 9) k *= 0.88; // summer
  return Math.round((base * k) / 5) * 5;
}
export const stayTotal = (base, arrive, nights) => stayNights(arrive, nights).reduce((s, d) => s + nightlyRate(base, d), 0);
export const LOWEST = Math.min(...ROOM_TYPES.map((t) => t.from));

/* ---------- around Ochi (real places; drive times approximate; map not to scale) ---------- */

export const HOTEL_PIN = { x: 640, y: 168 };
export const OCHI = [
  { name: "Dunn's River Falls", time: "8 min", kind: "Climb", x: 270, y: 176, line: "Climb the falls hand in hand from the beach to the road. Go early and you beat the cruise crowds." },
  { name: "Mystic Mountain", time: "10 min", kind: "Ride", x: 352, y: 232, line: "A chairlift through the canopy and a bobsled run back down the hill." },
  { name: "Fern Gully", time: "12 min", kind: "Drive", x: 478, y: 318, line: "Three miles of road under tree ferns, where an old riverbed runs green and cool." },
  { name: "Blue Hole", time: "20 min", kind: "Swim", x: 600, y: 362, line: "Cold, clear pools up in the hills. Jump from the ledge, or float and look up at the trees." },
  { name: "Reggae Beach", time: "15 min", kind: "Beach", x: 846, y: 150, line: "A quieter cove east of town. Bring a book and stay for jerk at the shack." },
];

export const PERKS = [
  { t: "Pickup from Montego Bay", d: "A driver meets you at arrivals with cold coconut water. The ride along the north coast takes about 90 minutes.", icon: "car" },
  { t: "Breakfast on the sea wall", d: "Ackee and saltfish, fried dumpling and fresh juice, served until 11 because you're on holiday.", icon: "sun" },
  { t: "Snorkels and kayaks", d: "The reef starts 40 metres out. All gear is free, and someone will show you the turtles.", icon: "wave" },
  { t: "A host on WhatsApp", d: "One number for tables, drivers, tours and late checkout. Real people answer from 7am to 11pm.", icon: "chat" },
];

export const MENU = [
  ["Escovitch snapper", "Pickled scotch bonnet, carrot, bammy"],
  ["Pepper shrimp", "Middle Quarters style, lime, sea salt"],
  ["Curry goat", "Rice and peas, fried plantain"],
  ["Coconut drops", "Ginger, brown sugar, served warm"],
];

// Sample reviews for the concept build. Not real guests.
export const REVIEWS = [
  { q: "We came for three nights and stayed six. The staff learned our kids' names before we learned theirs.", who: "Andrea M.", from: "Toronto" },
  { q: "Breakfast on the sea wall is the whole reason to book. The pepper shrimp at night is the reason to come back.", who: "Marcus T.", from: "Atlanta" },
  { q: "Small enough that it feels like someone's house. Close enough to the falls that we walked back covered in river water.", who: "Priya & Sam", from: "London" },
  { q: "They had a driver waiting at MBJ and a cold Ting in his hand. Five stars for that alone.", who: "Dwayne R.", from: "Kingston" },
];

export const STEPS = [
  ["Pick dates and a room", "Choose your nights, then pick your exact room off the property plan. Every price is shown up front."],
  ["Message the house", "Your request goes straight to the host on WhatsApp, with no booking engine and no wait."],
  ["Confirmed same day", "You get a written confirmation and a link to pay the deposit. The rest is due on arrival."],
];

export const HOSTS = [
  { n: "Simone", r: "Host & bookings", i: "S" },
  { n: "Delroy", r: "Kitchen", i: "D" },
  { n: "Kemar", r: "Driver & tours", i: "K" },
];
