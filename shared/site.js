// Central business content, shared by the React client and the Express server.
// Everything marked TODO must be confirmed by the business before launch:
// do not publish claims (insurance, guarantees) that aren't true.

// Both business lines. The first one is the main number: call and text buttons use it.
const phones = [
  { display: "(437) 484-6559", e164: "+14374846559" },
  { display: "(437) 868-3109", e164: "+14378683109" },
];

export const site = {
  name: "8848 Window Cleaning",
  shortName: "8848",
  url: "https://www.example.com", // TODO: real domain once it's bought
  phones: phones.map((p) => ({ ...p, href: `tel:${p.e164}`, smsHref: `sms:${p.e164}` })),
  phone: phones[0].display,
  phoneHref: `tel:${phones[0].e164}`,
  smsHref: `sms:${phones[0].e164}`,
  email: "8848wbcm@gmail.com",
  // Run from home, so we publish the area we serve, never a street address.
  area: "Toronto and the GTA",
  hours: "Mon–Sat, 7am–7pm",
  responsePromise: "Quotes within 2 business hours", // TODO: confirm we can meet this
  trust: [
    "Fully insured", // TODO: add coverage amount
    "WSIB covered", // TODO: confirm clearance certificate
    "Working-at-heights trained crews",
    "Streak-free guarantee", // TODO: confirm guarantee wording
  ],
};

export const services = [
  {
    slug: "residential-window-cleaning",
    name: "Residential window cleaning",
    short: "Inside and out, plus screens, tracks and sills.",
    audience: "Homes",
    intro:
      "We clean every pane by hand, inside and out, and leave your floors and furniture the way we found them. Most homes take two to four hours.",
    included: [
      "Exterior glass with pure-water poles or ladder work",
      "Interior glass with drop sheets and shoe covers",
      "Frames and sills wiped down",
      "Screens removed, washed and refitted",
      "Tracks vacuumed and wiped",
    ],
    forWho: ["Detached and semi-detached houses", "Townhouses", "Cottages"],
    faqs: [
      {
        q: "Do I need to be home?",
        a: "Only for interior cleaning. Exterior-only visits can be done while you're out, as long as we can reach the side gates.",
      },
      {
        q: "How often should I book?",
        a: "Twice a year suits most homes: once in spring after the salt and pollen, once in fall before the windows close up for winter.",
      },
    ],
  },
  {
    slug: "commercial-window-cleaning",
    name: "Storefront and office windows",
    short: "Scheduled cleaning for storefronts, plazas and low-rise offices.",
    audience: "Businesses",
    intro:
      "Clean glass is the first thing your customers see. We work early or after hours on a weekly, bi-weekly or monthly schedule so your doors stay open.",
    included: [
      "Storefront glass and door glass, inside and out",
      "Signage and frames wiped down",
      "Early-morning or after-hours visits",
      "One invoice per month for recurring service",
    ],
    forWho: ["Retail storefronts", "Restaurants and cafés", "Plazas", "Low-rise offices"],
    faqs: [
      {
        q: "Can you work before we open?",
        a: "Yes. Most storefront routes start at 6am so the glass is done before your first customer.",
      },
    ],
  },
  {
    slug: "high-rise-window-cleaning",
    name: "High-rise window cleaning",
    short: "Rope access and swing stage for condos and office towers.",
    audience: "Businesses",
    intro:
      "For buildings above four storeys we use rope access or the building's swing stage, with a written safety plan for every site and anchors inspected before each drop.",
    included: [
      "Site assessment and written fall-protection plan",
      "Rope access or swing stage work",
      "Anchor inspection records",
      "Resident and tenant notices prepared for property managers",
    ],
    forWho: ["Condominium corporations", "Office towers", "Property management companies"],
    faqs: [
      {
        q: "What paperwork do you provide?",
        a: "Certificate of insurance, WSIB clearance, our safety plan, and anchor inspection records on request.",
      },
    ],
  },
  {
    slug: "post-construction-cleaning",
    name: "Post-construction window cleaning",
    short: "Paint, stucco, labels and silicone removed without scratching.",
    audience: "Homes and businesses",
    intro:
      "New builds and renovations leave glass covered in paint, mortar and stickers. We remove it with the right blades and solvents so the glass isn't scratched.",
    included: [
      "Sticker and label removal",
      "Paint, stucco and silicone removal",
      "Frames, sills and tracks cleaned of debris",
    ],
    forWho: ["Builders and contractors", "Homeowners after a renovation"],
    faqs: [],
  },
  {
    slug: "eavestrough-cleaning",
    name: "Eavestrough cleaning",
    short: "Gutters and downspouts cleared before the freeze.",
    audience: "Homes",
    intro:
      "Blocked eavestroughs overflow, freeze and pull away from the fascia. We clear them by hand, bag the debris and flush every downspout.",
    included: [
      "Eavestroughs cleared by hand",
      "Downspouts flushed",
      "Debris bagged and removed",
      "Photos of any damage we find",
    ],
    forWho: ["Houses and townhouses", "Small commercial buildings"],
    faqs: [],
  },
  {
    slug: "pressure-washing",
    name: "Pressure washing",
    short: "Driveways, walkways, patios and siding.",
    audience: "Homes and businesses",
    intro:
      "We pick the right pressure for each surface: high for concrete, soft wash for siding and brick, so nothing gets etched or forced behind cladding.",
    included: ["Driveways and walkways", "Patios and decks", "Siding soft wash", "Storefront sidewalks"],
    forWho: ["Homeowners", "Storefronts and plazas"],
    faqs: [],
  },
];

// TODO(owner): confirm the service area list and replace intros with genuinely local copy.
export const cities = [
  {
    slug: "toronto",
    name: "Toronto",
    intro:
      "From semis in the Annex to storefronts on Queen West and condo towers downtown, we clean windows across the city.",
  },
  {
    slug: "mississauga",
    name: "Mississauga",
    intro:
      "We cover Mississauga from Port Credit to Meadowvale, with regular storefront routes along Hurontario and Dundas.",
  },
  {
    slug: "brampton",
    name: "Brampton",
    intro: "Residential and commercial window cleaning across Brampton, from Springdale to downtown.",
  },
  {
    slug: "vaughan",
    name: "Vaughan",
    intro:
      "Window cleaning for homes in Woodbridge, Maple and Kleinburg, and offices around the Vaughan Metropolitan Centre.",
  },
  {
    slug: "oakville",
    name: "Oakville",
    intro: "Careful interior and exterior work for Oakville homes, including the large glass common in newer builds.",
  },
];

export const faqs = [
  {
    q: "How much does window cleaning cost?",
    a: "It depends on the number of windows, the height, and whether you want inside, outside or both. Send a quote request with a few details and we'll reply with a fixed price, including HST.",
  },
  {
    q: "Do you clean windows in winter?",
    a: "Yes, interior cleaning runs all year. We clean exteriors whenever it's above about -5°C and dry; below that, water freezes on the glass.",
  },
  {
    q: "What if it rains after you clean?",
    a: "Rain alone doesn't leave much behind on clean glass; most spotting comes from the dirt that was already there. If you're not happy with the result within 7 days, we come back.",
  },
  {
    q: "Are you insured?",
    a: "Yes. We carry liability insurance and WSIB coverage, and we can send a certificate before the job.",
  },
  {
    q: "How do I pay?",
    a: "By e-Transfer, credit card or cheque after the job. Commercial clients on a schedule get one invoice a month.",
  },
];
