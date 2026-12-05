// Sixfathom Dive, Negril: concept build data. Business, sites and crew are made up.

export const ZONES = [
  { m: 0, name: "Surface", line: "Turtle grass and warm, flat water inside the bay.", sees: "Green turtles" },
  { m: 6, name: "Reef crest", line: "Elkhorn coral catching the light. Snorkellers stop here.", sees: "Parrotfish" },
  { m: 12, name: "Wall top", line: "The sand runs out and the reef drops away.", sees: "Spotted eagle rays" },
  { m: 18, name: "The wall", line: "Barrel sponges big enough to sit in. Do not sit in them.", sees: "Barrel sponges" },
  { m: 30, name: "The blue", line: "Open water below the wall. Advanced divers only.", sees: "Caribbean reef sharks" },
];

export const SITES = [
  { key: "throne", name: "Throne Room", x: 58, y: 62, depth: 14, level: "Beginner", line: "A swim-through cave with a ceiling of soft coral. Light comes in from both ends." },
  { key: "arches", name: "The Arches", x: 34, y: 40, depth: 18, level: "Open Water", line: "Three limestone arches in a row. Tarpon hang in the middle one." },
  { key: "gallon", name: "Gallon Reef", x: 74, y: 30, depth: 9, level: "Beginner", line: "Shallow, calm, and full of life. Where most first dives happen." },
  { key: "wreck", name: "Kingfish Wreck", x: 20, y: 70, depth: 24, level: "Advanced", line: "A 1960s fishing boat sitting upright on the sand, wheelhouse still on." },
  { key: "deep", name: "Sands Wall", x: 46, y: 84, depth: 32, level: "Advanced", line: "Negril's deepest wall. Reef sharks on most mornings." },
];

export const DIVES = [
  { key: "discover", name: "Discover scuba", price: 129, note: "No certificate needed. Pool, then the reef." },
  { key: "two", name: "Two-tank morning", price: 110, note: "Two sites, back for lunch." },
  { key: "night", name: "Night dive", price: 85, note: "Torches, octopus, bioluminescence." },
  { key: "course", name: "Open Water course", price: 495, note: "Three days. Leave certified." },
];

export const GEAR = 20;

export const CREW = [
  { name: "Miss Lou", kind: "Boat", line: "36-foot dive boat with shade and a freshwater shower. Takes twelve." },
  { name: "Andre", kind: "Instructor", line: "Twenty years on these reefs. Leads the wreck and the wall." },
  { name: "Kemesha", kind: "Instructor", line: "Runs every Discover dive. Patient with nervous first-timers." },
  { name: "Little Lou", kind: "Boat", line: "Fast 24-footer for the night dive and private trips." },
];

export const FAQ = [
  ["I've never dived. Can I come?", "Yes. Discover scuba starts in shallow water with an instructor beside you the whole time."],
  ["What if the sea is rough?", "We move you to a calmer site or another day, free. If neither works, you get your money back."],
  ["Do I need my own gear?", "No. Mask, fins, wetsuit, BCD and computer are US$20 a day if you want ours."],
  ["Where do we leave from?", "Our dock on the beach at Long Bay. Hotel pickup on Norman Manley Boulevard is free."],
];

// ---- dates and sea conditions (deterministic so the page looks the same on every visit for a given day)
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
      seats: hash(iso(day) + "s") < 0.12 ? 0 : 2 + Math.round(hash(iso(day) + "t") * 10),
    });
  }
  return out;
}

export const money = (n) => `US$${n.toLocaleString("en-US")}`;
