// Saltgrass House is a fictional hotel: a concept build by Irie Web Studios.
// Every name, price and review below is sample content for the demo.

// Photo slots. Each one renders a designed colour plate until a real photo
// is added: drop the file in public/demo/saltgrass/ and set src, e.g.
// hero: { src: "/demo/saltgrass/hero.jpg", ... }
export const PHOTOS = {
  hero: { src: null, scene: "dusk", alt: "The sea wall and pool at dusk" },
  intro: { src: null, scene: "noon", alt: "The house from the water" },
  "room-sea": { src: null, scene: "noon", alt: "Sea Wall King with shutters open to the water" },
  "room-twin": { src: null, scene: "morning", alt: "Sea Wall Twin balcony set for breakfast" },
  "room-garden": { src: null, scene: "garden", alt: "Breadfruit Room under the tree" },
  "room-garden-2": { src: null, scene: "hibiscus", alt: "Hibiscus Room four-poster" },
  suite: { src: null, scene: "dusk", alt: "Lookout Suite veranda at sunset" },
  cottage: { src: null, scene: "garden", alt: "Family Cottage garden gate" },
  dining: { src: null, scene: "night", alt: "Lantern-lit tables on the sea wall" },
};

export const NAV = [
  { id: "rooms", label: "Rooms" },
  { id: "ochi", label: "Around Ochi" },
  { id: "dining", label: "Dining" },
  { id: "stay", label: "How to book" },
];

export const ROOM_GROUPS = [
  {
    key: "sea",
    label: "Sea wall",
    rooms: [
      { name: "Sea Wall King", sleeps: 2, size: "34 m²", from: 245, photo: "room-sea", note: "Shutters open straight onto the water. You hear the reef before you see it." },
      { name: "Sea Wall Twin", sleeps: 3, size: "38 m²", from: 265, photo: "room-twin", note: "Two beds, a daybed and a balcony wide enough for breakfast." },
    ],
  },
  {
    key: "garden",
    label: "Garden",
    rooms: [
      { name: "Breadfruit Room", sleeps: 2, size: "28 m²", from: 175, photo: "room-garden", note: "Ground floor, under the breadfruit tree, twelve steps from the pool." },
      { name: "Hibiscus Room", sleeps: 2, size: "30 m²", from: 189, photo: "room-garden-2", note: "A four-poster in mahogany and a rain shower open to the garden wall." },
    ],
  },
  {
    key: "suites",
    label: "Suites",
    rooms: [
      { name: "The Lookout Suite", sleeps: 4, size: "62 m²", from: 420, photo: "suite", note: "Top floor, wraparound veranda, and the best sunset seat in the house." },
      { name: "Family Cottage", sleeps: 5, size: "70 m²", from: 455, photo: "cottage", note: "Two bedrooms, a kitchenette and its own gate onto the garden path." },
    ],
  },
];

// Real places around Ocho Rios. Drive times are approximate.
export const OCHI = [
  { name: "Dunn's River Falls", time: "8 min", kind: "Climb", line: "Climb the falls hand in hand from the beach to the road. Go early and you beat the cruise crowds." },
  { name: "Blue Hole", time: "20 min", kind: "Swim", line: "Cold, clear pools up in the hills. Jump from the ledge, or float and look up at the trees." },
  { name: "Mystic Mountain", time: "10 min", kind: "Ride", line: "A chairlift through the canopy and a bobsled run back down the hill." },
  { name: "Fern Gully", time: "12 min", kind: "Drive", line: "Three miles of road under tree ferns, where an old riverbed runs green and cool." },
  { name: "Reggae Beach", time: "15 min", kind: "Beach", line: "A quieter cove east of town. Bring a book and stay for jerk at the shack." },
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
  ["Pick dates", "Choose your arrival, nights and room. Prices are shown up front, with tax included."],
  ["Message the house", "Your request goes straight to the host on WhatsApp, with no booking engine and no wait."],
  ["Confirmed same day", "You get a written confirmation and a link to pay the deposit. The rest is due on arrival."],
];

export const HOSTS = [
  { n: "Simone", r: "Host & bookings", i: "S" },
  { n: "Delroy", r: "Kitchen", i: "D" },
  { n: "Kemar", r: "Driver & tours", i: "K" },
];
