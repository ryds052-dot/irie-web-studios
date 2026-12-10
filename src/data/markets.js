// Market and niche landing pages. One page per real search intent, not one
// per city. prerender.mjs reads this file too, so the static HTML Google
// fetches carries the same title, description, headings and copy as the app.
// Keep every claim true to what the studio actually offers: no invented
// clients, ratings or numbers. Saltgrass House is a concept build.

export const MARKETS = [
  {
    path: "/web-design-jamaica",
    nav: "Web design in Jamaica",
    label: "Jamaica",
    title: "Web Design in Jamaica from US$285 | Irie Web Studios",
    description: "Hand-coded websites built in Kingston for businesses across Jamaica. Price in writing before you pay, launched in 7 days from US$285. You own everything.",
    service: "Web design",
    areaServed: [{ "@type": "Country", name: "Jamaica" }, { "@type": "City", name: "Kingston" }],
    h1: ["Web design in Jamaica,", "priced in the open."],
    lede: "Two people in Kingston 6 build hand-coded websites for Jamaican businesses. The price is in writing before you pay, landing pages launch in 7 days, and the code, domain and accounts are yours at launch.",
    sections: [
      {
        h2: "Three ways in",
        rows: [
          ["Launch, US$285", "One page for one offer. Live 7 days from the day your content lands."],
          ["Presence, US$985", "A fuller site, plus Google Business Profile setup and three months of local SEO."],
          ["Store, US$2,165", "Sell direct with payments, staff training and three months of care."],
        ],
        link: ["/services", "See every price →"],
      },
      {
        h2: "Built for how Jamaica browses",
        rows: [
          ["Mobile data first", "Pages are sized for a phone on mobile data and tested on a real handset before launch."],
          ["WhatsApp front desk", "Enquiries, orders and booking requests can go straight to WhatsApp, where your customers already message you."],
          ["Readable by Google", "Clear titles, descriptions and structured data, plus a Google Business Profile if you need one, so local searches can find you."],
          ["Prices in US$", "Every rate is printed on the services page. No 'contact us for pricing'."],
        ],
      },
      {
        h2: "How it works",
        rows: [
          ["Free 15 min call", "Tell us what the site has to do. No pitch, no prep."],
          ["Price in writing", "You get the scope and the number the same day. Half to start, half at launch."],
          ["Build", "Ryder builds it, Nelson runs the brief. Three revision rounds are included."],
          ["Launch", "The code, domain and every account are handed over in your name."],
        ],
      },
    ],
    faqs: [
      ["Do you only work in Kingston?", "No. We are based in Kingston 6 and work with businesses anywhere on the island over WhatsApp, phone and email."],
      ["How long does it take?", "Landing pages launch 7 days from the day your content lands. Bigger builds get a date in writing before you pay."],
      ["Will this put me at the top of Google?", "Nobody can honestly promise that. We build the site so Google can read it properly and set up the basics for local search. Real reviews and time do the rest."],
      ["Do I own the site?", "Yes. Code, domain, analytics and accounts are in your name at launch."],
    ],
    related: ["/hotel-villa-booking-websites", "/caribbean-web-design"],
  },
  {
    path: "/caribbean-web-design",
    nav: "Caribbean web design",
    label: "Caribbean",
    title: "Caribbean Web Design, Fixed Price | Irie Web Studios",
    description: "A Kingston, Jamaica studio building hand-coded websites for Caribbean businesses. Remote over WhatsApp, priced in US$, launched in 7 days from US$285.",
    service: "Web design",
    areaServed: [{ "@type": "Place", name: "Caribbean" }],
    h1: ["Caribbean web design,", "from a Caribbean studio."],
    lede: "We work from Kingston, Jamaica with businesses on other islands the same way we work with clients down the road: over WhatsApp, with the price in writing and the launch date in the contract.",
    sections: [
      {
        h2: "Why a studio in the region",
        rows: [
          ["Close in time", "Jamaica is on UTC-5. Most of the Eastern Caribbean is one hour ahead, so replies land in your working day."],
          ["Island connections", "Pages are sized to load on mobile data, not just on office broadband."],
          ["Visitors and locals", "One site that works for guests planning from abroad and for customers already on the island."],
          ["Priced in US$", "Every rate is on the services page in US dollars, so there is no currency guesswork."],
        ],
      },
      {
        h2: "What we build",
        rows: [
          ["Landing page", "The US$285 Launch package. One offer, live in 7 days."],
          ["Brochure site, 5-8 pages", "US$480 to US$800."],
          ["Booking site", "US$480 to US$800. Rooms, dates and requests to WhatsApp.", "/hotel-villa-booking-websites"],
          ["Online store", "US$950 to US$1,275 for the build, payments quoted with it."],
          ["Security audit", "US$205 to US$535 for a security posture audit of an existing site."],
        ],
      },
      {
        h2: "Working remotely",
        rows: [
          ["Call", "A free 15 min call on WhatsApp to scope the job."],
          ["Pay", "50% deposit to start, the balance at launch."],
          ["Review", "Drafts as links you open on your own phone. Three revision rounds included."],
          ["Handover", "Code, domain and accounts in your name. Hosting moves to your own account on request."],
        ],
      },
    ],
    faqs: [
      ["Which islands do you work with?", "Anywhere with WhatsApp and an internet connection. Everything from the first call to the handover happens remotely."],
      ["Can you connect a local payment gateway?", "Usually, yes. Payment gateway integration is US$160 to US$400. Which gateway depends on your bank and country, so we confirm it on the call before you pay."],
      ["How long does it take?", "Landing pages launch 7 days from the day your content lands. Bigger builds get a date in writing before you pay."],
    ],
    related: ["/web-design-jamaica", "/hotel-villa-booking-websites"],
  },
  {
    path: "/hotel-villa-booking-websites",
    nav: "Hotel and villa booking sites",
    label: "Hotels and villas",
    title: "Villa and Hotel Booking Sites, Jamaica | Irie Web Studios",
    description: "Direct booking websites for small hotels, villas and guesthouses in Jamaica and the Caribbean. Guests pick dates and a room, the request lands in WhatsApp.",
    service: "Direct booking website design",
    areaServed: [{ "@type": "Country", name: "Jamaica" }, { "@type": "Place", name: "Caribbean" }],
    h1: ["Bookings that come to you,", "not the platform."],
    lede: "A booking site for small hotels, villas and guesthouses in Jamaica and across the Caribbean. Guests see the rooms, pick their dates and send the request straight to your front desk on WhatsApp. No platform takes a cut of those bookings.",
    sections: [
      {
        h2: "What the guest sees",
        rows: [
          ["One booking bar", "Dates, guests and room picked on the first screen, with the price for the stay shown as they choose."],
          ["Rooms that sell", "Photos, sizes and what is included, grouped the way your property is actually laid out."],
          ["Where you are", "A map with the beach, the falls or the airport, so guests stop asking how far."],
          ["One tap to send", "The finished request opens WhatsApp with dates, room and guests already written out."],
        ],
      },
      {
        h2: "What it costs",
        rows: [
          ["Booking site", "US$480 to US$800, fixed in writing before you pay."],
          ["Booking and WhatsApp automation", "US$285, added if you want requests and replies handled by a flow."],
          ["Online deposits", "Payment gateway integration, US$160 to US$400."],
          ["Google Business Profile", "Setup is US$115 to US$270, so the property shows on Maps."],
          ["Hosting", "From US$25 a month. The code, domain and accounts are yours."],
        ],
        link: ["/services", "See every price →"],
      },
      {
        h2: "See one working",
        rows: [
          ["Saltgrass House", "A concept build, not a real hotel. Twelve made-up rooms on the sea wall in Ocho Rios, built to show the booking bar, the room list and the map. Click through it like a guest.", "/work/saltgrass-house"],
        ],
      },
    ],
    faqs: [
      ["Does this replace Airbnb or Booking.com?", "It does not have to. You can keep your listings. Your own site gives repeat guests, referrals and anyone who finds you on Google a way to book you directly, with no platform commission on those bookings."],
      ["Is there a live availability calendar?", "The standard build takes a request and your team confirms it on WhatsApp. If you need live availability synced with a channel manager, we quote that separately, in writing."],
      ["Does it work for a single villa?", "Yes. One villa, a few cottages or a twelve-room hotel all use the same booking bar. The room list just gets shorter."],
    ],
    related: ["/web-design-jamaica", "/caribbean-web-design"],
  },
];

export const getMarket = (path) => MARKETS.find((m) => m.path === path);
