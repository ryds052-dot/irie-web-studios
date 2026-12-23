export const PROJECTS = [
  {
    slug: "earth-family-farms",
    tone: "#4f7a4a",
    shots: {
      desktop: "Earth Family Farms home page: a forested ridge above the sea with the headline A hundred acres above Ocho Rios.",
      detail: "The land drawing lit by the sun, with controls for the month and the time of day.",
      phone: "Earth Family Farms on a phone.",
    },
    index: "01",
    status: "PREVIEW BUILD",
    title: "Earth Family Farms",
    sector: "Private estate / Pre-development land",
    year: "2026",
    outcome: "Pre-development land. Private viewings only.",
    brief:
      "A 100-acre highland estate in Ocho Rios selling parcels before anything is built. No public checkout, no marketplace listing. Viewings are arranged privately, so the site has to make the land legible before anyone drives up the hill.",
    approach: [
      "Phasing plan and parcel map shown without putting prices on the open web.",
      "Lot detail sits behind a short enquiry form, so viewings arrive qualified.",
      "Pages built to load on one bar of signal up in the hills.",
    ],
    stack: ["React", "Tailwind CSS", "Vercel Edge", "SEO"],
    images: [
      { src: "/work/earth-family-farms/ridge-aerial.jpg", alt: "Forested ridge above the Ocho Rios coastline at golden hour", caption: "The ridge" },
      { src: "/work/earth-family-farms/project-masterplan.jpg", alt: "Aerial of the full development: spine road, terraced pads and retained canopy", caption: "Masterplan", wide: true },
      { src: "/work/earth-family-farms/villa-community.jpg", alt: "Three villas stepping down a misty forested ridge", caption: "The community" },
      { src: "/work/earth-family-farms/villa-dusk.jpg", alt: "Cantilevered villa in stone and hardwood above the drop", caption: "Livity" },
      { src: "/work/earth-family-farms/villa-interior.jpg", alt: "Villa interior opening onto a veranda above the treetops", caption: "Inside out" },
      { src: "/work/earth-family-farms/villa-veranda-night.jpg", alt: "Lantern-lit veranda above a dark canopy at night", caption: "Night" },
      { src: "/work/earth-family-farms/pavilion-night.jpg", alt: "Open-air pavilion with a fire bowl at night", caption: "The pavilion" },
    ],
    results: [["100+", "Acres"], ["300+", "Fruit trees"], ["2", "Rivers"]],
    quote: ["The site does the walking for us. People arrive already serious.", "Michael Lee", "Owner"],
    href: "https://earth-family-farms.vercel.app/",
  },
  {
    slug: "trini-yaad",
    tone: "#9a6b08",
    shots: {
      desktop: "Trini-Yaad home page: the name in white and gold over a photo of doubles being unwrapped.",
      detail: "The Trini-Yaad stall under string lights, beside the address and opening hours.",
      phone: "Trini-Yaad on a phone.",
    },
    index: "02",
    status: "PREVIEW BUILD",
    title: "Trini-Yaad",
    sector: "Street food / Takeaway",
    year: "2026",
    outcome: "Order in two taps. No app install.",
    brief:
      "Friday night at 82 Lady Musgrave Road. A Trinidadian street food vendor with a queue down the pavement and one hard constraint: nobody is installing an app to order doubles. The site had to take the order in the time it takes to read a menu board, then hand it somewhere the kitchen already looks.",
    approach: [
      "Pepper levels and sauce builds resolve in the browser, so there is no loading state between taps.",
      "The basket hands straight to WhatsApp, where the kitchen already lives. Nothing new to learn on a Friday.",
      "Sized and built for a 3G phone, because that is the connection a queue actually has.",
    ],
    stack: ["React", "Tailwind CSS", "Edge CDN", "WhatsApp handoff"],
    results: [["2", "Taps to order"], ["1", "Order channel"], ["0", "App installs"]],
    quote: ["The queue does not wait for a slow page.", "Misir Ramberran", "Founder"],
    href: "https://trini-yaad.vercel.app/",
  },
  {
    slug: "saltgrass-house",
    tone: "#1f5a66",
    shots: {
      desktop: "Saltgrass House home page: Twelve rooms on the sea wall, over the house at dusk, with a booking bar.",
      detail: "A 3D model of the house at night with free rooms lit, above a rack of room keys.",
      phone: "Saltgrass House on a phone, with the booking bar filled in.",
    },
    index: "03",
    status: "CONCEPT BUILD",
    title: "Saltgrass House",
    sector: "Boutique hotel / Ocho Rios",
    year: "2026",
    outcome: "Dates, room and price in one bar. The request lands in WhatsApp.",
    brief:
      "A twelve-room hotel on the sea wall in Ocho Rios, made up to show what a small property can do without a booking engine. Guests want three things before they message: what the room looks like, what it costs for their dates, and how far it is from the falls. The site had to answer all three before anyone scrolls.",
    approach: [
      "Dates, nights, guests and room sit in one bar over the hero, with the price for the stay updating as you choose.",
      "Rooms are grouped by side of the house, sea wall, garden or suites, and every card sends you straight back to the booking bar with that room picked.",
      "No booking engine and no commission: the finished request becomes a WhatsApp message to the front desk.",
    ],
    stack: ["React", "Tailwind CSS", "Vercel", "WhatsApp handoff"],
    results: [["12", "Rooms"], ["1", "Booking bar"], ["0", "OTA commission"]],
    href: "/demo/saltgrass",
  },
];

export const getProject = (slug) => PROJECTS.find((p) => p.slug === slug);


