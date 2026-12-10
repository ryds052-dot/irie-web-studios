// Seven Mile Dive Co., Negril: concept build data.
// The shop, crew and prices are made up. Dive sites and landmarks are real Negril places.

export const PLACES = ["Seven Mile Beach", "Bloody Bay", "Booby Cay", "Long Bay", "Norman Manley Boulevard", "West End cliffs", "Negril Lighthouse", "Rutland Point"];

export const ZONES = [
  { m: 0, name: "Seven Mile shallows", line: "Turtle grass off the beach, water like a warm bath.", sees: "Green turtles" },
  { m: 6, name: "Reef crest", line: "Elkhorn and brain coral catching the afternoon light.", sees: "Stoplight parrotfish" },
  { m: 12, name: "The Arches", line: "Coral-covered rock arches. Nurse sharks sleep underneath.", sees: "Nurse sharks" },
  { m: 18, name: "Throne Room", line: "A low cavern under the West End, walls wrapped in sponge.", sees: "Elephant ear sponge" },
  { m: 27, name: "King Fish Point", line: "Ledges and overhangs running down to white sand.", sees: "King mackerel" },
];

// x/y are percent positions on the map (north up, sea to the west)
export const SITES = [
  { key: "booby", name: "Booby Cay Reef", x: 37, y: 12, depth: 10, level: "Beginner", line: "Shallow reef around the little island off Bloody Bay. Calm and bright." },
  { key: "kingfish", name: "King Fish Point", x: 18, y: 30, depth: 27, level: "Advanced", line: "A sloping reef with ledges and overhangs, named for the king mackerel." },
  { key: "plane", name: "Deep Plane", x: 26, y: 48, depth: 21, level: "Open Water", line: "A small plane resting on the sand, soft coral growing through the cockpit." },
  { key: "arches", name: "The Arches", x: 38, y: 64, depth: 14, level: "Beginner", line: "Natural arches crusted in coral, a few minutes from shore." },
  { key: "throne", name: "Throne Room", x: 30, y: 84, depth: 21, level: "Open Water", line: "Enter through a crack in the reef into a cavern lit from both ends." },
];

export const LANDMARKS = [
  { name: "Bloody Bay", x: 66, y: 9 },
  { name: "Seven Mile Beach", x: 60, y: 40, big: true },
  { name: "West End cliffs", x: 56, y: 78 },
  { name: "Negril Lighthouse", x: 46, y: 95, lighthouse: true },
];

export const DIVES = [
  { key: "discover", name: "Discover scuba", price: 129, time: "9:00", note: "No certificate. Shallow water first, then the reef." },
  { key: "two", name: "Two-tank morning", price: 110, time: "8:30", note: "Two sites. Back on the sand for lunch." },
  { key: "sunset", name: "Sunset at the cliffs", price: 95, time: "16:45", note: "Dive the West End, surface as the sun drops." },
  { key: "course", name: "Open Water course", price: 495, time: "3 days", note: "Leave Negril certified to 18 metres." },
];

export const GEAR = 20;

export const PERKS = [
  { k: "8", t: "divers per boat, never more", d: "Small groups, so nobody waits at the ladder." },
  { k: "8 min", t: "from the sand to the first reef", d: "We leave from the beach on Seven Mile, not a marina." },
  { k: "Free", t: "pickup on Norman Manley Boulevard", d: "Anywhere on the beach strip or up to the lighthouse." },
  { k: "28°C", t: "water most of the year", d: "A 3 mm shorty is all you need." },
];

export const CREW = [
  { name: "Miss Lou", kind: "Boat", line: "36-foot dive boat with shade, a freshwater shower and cold coconut water.", n: "36 ft" },
  { name: "Andre", kind: "Instructor", line: "Born in Little London. Twenty years leading the Throne Room and King Fish Point.", n: "20 yrs" },
  { name: "Kemesha", kind: "Instructor", line: "Runs every Discover dive. Patient with nervous first-timers.", n: "2,400 dives" },
  { name: "Little Lou", kind: "Boat", line: "Fast 24-footer for the sunset dive along the West End and private trips.", n: "24 ft" },
];

export const FAQ = [
  ["I've never dived. Can I come?", "Yes. Discover scuba starts in shallow water off Seven Mile Beach with an instructor beside you the whole time."],
  ["What if the sea is rough?", "We move you to a sheltered site or another day, free. If neither works, you get your money back."],
  ["Do I need my own gear?", "No. Mask, fins, wetsuit, BCD and computer are US$20 a day if you want ours."],
  ["Where do we leave from?", "Our hut on Seven Mile Beach, near the middle of Long Bay. Pickup anywhere on Norman Manley Boulevard or the West End road is free."],
];

// ---- dates and sea conditions (deterministic so a given day looks the same on every visit)
const pad = (n) => String(n).padStart(2, "0");
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  // avalanche so neighbouring dates don't land on similar values
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
};

export function nextDays(n = 10) {
  const out = [];
  const d = new Date();
  for (let i = 1; i <= n; i++) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    const r = hash(iso(day));
    const wave = Math.round((0.3 + r * 1.6) * 10) / 10;
    out.push({
      iso: iso(day),
      dow: day.toLocaleDateString("en-US", { weekday: "short" }),
      day: day.getDate(),
      month: day.toLocaleDateString("en-US", { month: "short" }),
      wave,
      viz: Math.round(30 - r * 15),
      calm: wave < 1.2,
      seats: hash(iso(day) + "s") < 0.12 ? 0 : 1 + Math.round(hash(iso(day) + "t") * 7),
    });
  }
  return out;
}

export const money = (n) => `US$${n.toLocaleString("en-US")}`;

// Negril local time, whatever the visitor's own time zone is
export const negrilTime = () =>
  new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Jamaica" });
