// The full service directory, restored from the old Services page and
// rewritten for the firm's voice. Each item: [name, one-line scope, rate].
// Rates are the old published figures in US$. They stay out of the page
// only while SHOW_RATES is true.

export const SHOW_RATES = true;

export const DIRECTORY = [
  { id: "web", label: "Web and build", items: [
    ["Landing page", "Single art-directed page for one offer or launch.", "$250"],
    ["Brochure site, 5–8 pages", "Full company site with services, about and contact.", "$480–$800"],
    ["Ecommerce build", "Own storefront with catalogue, cart and checkout.", "$950–$1,275"],
    ["Booking and reservation site", "Availability, requests and confirmations in one flow.", "$480–$800"],
    ["Rebuild and migration", "Move an existing site to a modern stack without losing rankings.", "$540"],
    ["Web app and client portal", "Logged-in tools, dashboards and customer accounts.", "from $1,275"],
    ["Mobile responsive retrofit", "Bring an existing desktop site up to standard on phones.", "$255"],
  ]},
  { id: "automation", label: "Automation and systems", items: [
    ["CRM setup", "Pipeline, contact model and lead routing configured to how you sell.", "$270–$890"],
    ["Booking and WhatsApp automation", "Requests, confirmations and reminders without manual follow-up.", "$285"],
    ["Payment gateway integration", "Card and local payments wired into your checkout or invoices.", "$160–$400"],
    ["Inventory and POS integration", "Stock and sales kept in sync between shop floor and site.", "from $445"],
    ["Analytics and conversion tracking", "Events, goals and attribution you can actually trust.", "$190–$380"],
    ["Automation workflows", "Single-purpose flows between the tools you already use, per flow.", "$50–$135"],
  ]},
  { id: "security", label: "Security", items: [
    ["Security posture audit", "Written review of site, accounts, email and infrastructure risk.", "$205–$535"],
    ["Website hardening", "Headers, dependencies, access and backups brought to a baseline.", "$415"],
    ["Malware removal and recovery", "Clean-up, root cause and restored, verified operation.", "$180–$670"],
    ["Email security: SPF, DKIM, DMARC", "Domain authentication enforced so your mail lands and cannot be spoofed.", "$115–$225"],
    ["MFA rollout", "Multi-factor authentication across staff accounts and admin tools.", "$90–$270"],
    ["Cloud config review, M365 and Google", "Sharing, admin roles and retention settings audited and fixed.", "$180–$400"],
    ["Network and Wi-Fi review", "Office network segmentation, credentials and exposure.", "$135–$310"],
    ["Patch management", "Monthly updates applied and verified across your stack.", "$65–$180 / mo"],
    ["DMARC reporting", "Monthly report on who is sending mail as your domain.", "$38–$90 / mo"],
    ["Phishing simulation", "Monthly test campaigns with results by team.", "$65–$160 / mo"],
    ["Awareness training", "Practical staff session on the attacks that actually reach you.", "$135–$310"],
    ["Incident response retainer", "Guaranteed response capacity when something goes wrong.", "$115–$270 / mo"],
    ["Emergency response", "Same-day containment and recovery for an active incident.", "$355–$1,115"],
    ["Post-incident review", "What happened, why, and what changes so it does not recur.", "$180–$400"],
  ]},
  { id: "hosting", label: "Hosting and infrastructure", items: [
    ["Hosting", "Deploy, SSL, CDN and DNS on edge infrastructure.", "$25 / mo"],
    ["Managed hosting", "Hosting plus updates, monitoring and fixes handled for you.", "$45–$95 / mo"],
    ["Domain and DNS management", "Records, renewals and transfers kept in order.", "$10–$22 / mo"],
    ["Business email setup", "Mailboxes, aliases and authentication on your own domain.", "$65–$135"],
    ["Backup and monitoring", "Scheduled backups with restore tests and alerting.", "$38–$90 / mo"],
    ["Uptime and integrity monitoring", "Availability and file-change monitoring with alerts.", "$115–$310 / mo"],
    ["Emergency callout", "One-off fix when something breaks outside a plan.", "$75"],
  ]},
  { id: "compliance", label: "Compliance", items: [
    ["Data Protection Act registration support", "Registration with the Jamaican regulator, prepared and filed.", "$180–$400"],
    ["Privacy notice and consent flows", "Notices and consent capture that match what you actually collect.", "$115–$270"],
    ["Data mapping exercise", "Where personal data lives, who touches it and why.", "$355–$800"],
    ["Policy pack", "Five core policies written for how your business runs.", "$270–$625"],
    ["PCI scope reduction", "Payment architecture changed so less of your stack is in scope.", "$160–$355"],
  ]},
  { id: "content", label: "Content and SEO", items: [
    ["Technical SEO audit", "Crawl, indexation, speed and structured data reviewed and prioritised.", "$160–$400"],
    ["Local SEO", "Monthly local ranking work across maps, citations and pages.", "$180–$535 / mo"],
    ["Keyword research report", "What your customers search, ranked by intent and difficulty.", "$90–$205"],
    ["On-page optimisation", "Titles, headings, copy and schema tuned per page.", "$25–$70"],
    ["Copywriting", "Page copy written to convert, per page.", "$38–$115"],
    ["Blog article", "Researched 800-word article written for search.", "$38–$90"],
    ["Content plan", "Three months of topics mapped to search demand.", "$135–$310"],
    ["Backlink outreach campaign", "Earned links from relevant, real publications.", "$180–$445"],
  ]},
  { id: "google", label: "Google Business Profile and reviews", items: [
    ["Google Business Profile setup", "Claim, verify, categories, photos and hours.", "$115–$270"],
    ["Google Business Profile management", "Monthly posts, updates and Q&A kept current.", "$115–$270 / mo"],
    ["Review management", "Request flows and reply handling, monthly.", "$90–$225 / mo"],
    ["Local citation cleanup", "Name, address and phone made consistent across directories.", "$115–$310"],
  ]},
  { id: "brand", label: "Brand and design", items: [
    ["Logo and identity", "Mark, type and colour system built to scale.", "$180–$670"],
    ["Brand guidelines", "The rules that keep every touchpoint consistent.", "$270–$535"],
    ["Social template pack", "Ten on-brand templates your team can reuse.", "$115–$250"],
    ["Photography, half day", "On-site shoot for product, space or team.", "$135–$355"],
    ["Product photography", "Clean catalogue shots, per item.", "$6–$18"],
    ["Print collateral", "Cards, menus and brochures, per piece.", "$50–$160"],
    ["Signage and vehicle wrap design", "Large-format artwork prepared for production.", "$160–$400"],
  ]},
  { id: "social", label: "Social media and ads", items: [
    ["Paid ads management", "Campaign management on Meta and Google, monthly.", "12–15% of spend, min $225"],
    ["Campaign setup", "Accounts, pixels, audiences and first campaigns configured.", "$135–$310"],
    ["Ad creative pack", "Five ad creatives built for the placement.", "$90–$205"],
    ["Social management", "Monthly content and community management.", "$160–$445 / mo"],
    ["Influencer brief and outreach", "Brief, shortlist and outreach to the right creators.", "$115–$270"],
  ]},
  { id: "training", label: "Training and documentation", items: [
    ["Staff CMS training", "Two sessions so your team can run the site themselves.", "$135–$270"],
    ["Written SOP and handbook", "Operating procedures documented for handover.", "$180–$445"],
    ["Recorded walkthrough library", "Short videos for every routine task.", "$115–$270"],
  ]},
  { id: "web3", label: "Crypto and web3", items: [
    ["Wallet security audit", "Custody, keys and signing practices reviewed.", "$320"],
    ["Seed and backup setup", "Guided session to secure recovery material properly.", "$190"],
    ["Smart contract review", "Baseline review of contract logic and permissions.", "$270–$890"],
    ["Token and NFT site build", "Launch site with wallet connection.", "$1,340"],
    ["Post-compromise wallet forensics", "Tracing and documentation after a loss, monthly.", "$285 / mo"],
  ]},
];

export const CARE_PLANS = [
  ["Care Basic", "Updates, backups, uptime monitoring and one hour of edits a month.", "$50 / mo"],
  ["Care Standard", "Adds security monitoring, three hours of edits and a monthly report.", "$130 / mo"],
  ["Care Priority", "Adds same-day response, eight hours of edits and quarterly strategy.", "$240 / mo"],
  ["Security Baseline", "Patching, backups, monitoring, DMARC and a quarterly phishing test.", "$240 / mo"],
];

export const TERMS = [
  "50% to start, balance at launch.",
  "Work is delivered against the written scope. Anything outside it is a signed change order.",
  "Code, domain and every account are handed to you at launch. Hosting moves to your own account on request.",
  "Revision rounds are set in the scope before work begins.",
  "Work pauses if an invoice is 14 days overdue.",
  "Plans bill monthly in advance, cancel with 30 days' written notice. A 12-month term takes 10% off.",
];

export const SERVICE_COUNT = DIRECTORY.reduce((n, g) => n + g.items.length, 0);
