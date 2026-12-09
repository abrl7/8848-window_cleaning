# Sitemap & MVP Plan — Ontario Window Cleaning Website

> **Status:** Draft v1 · 2026-12-03
> **Working assumptions (confirm or change):**
> - Customers: **both residential and commercial**, with high-rise / rope access as a premium commercial service.
> - Service area: **Greater Toronto & Hamilton Area (GTHA)** to start — Toronto, Mississauga, Brampton, Vaughan, Markham, Oakville, Burlington, Hamilton.
> - Business name: `[Company Name]` placeholder throughout.
> - Stack: decided separately (recommendation at the end).

---

## 1. Goals

| Goal | How we measure it |
|---|---|
| Generate quote requests | Quote form submissions / month, calls from site |
| Rank locally on Google | Top-3 for "window cleaning [city]" in target cities |
| Build trust fast | Bounce rate on homepage, time to first CTA click |
| Win repeat business | Maintenance-plan sign-ups (phase 2) |

**Primary call to action:** Get a Free Quote
**Secondary call to action:** Call / Text us

---

## 2. Sitemap

```
/                                   Home
├── /services                       Services overview
│   ├── /services/residential-window-cleaning
│   ├── /services/commercial-window-cleaning      (storefronts, offices, low-rise)
│   ├── /services/high-rise-window-cleaning       (rope access, swing stage)
│   ├── /services/post-construction-cleaning
│   ├── /services/eavestrough-cleaning
│   ├── /services/pressure-washing
│   └── /services/screen-track-cleaning           (could fold into residential)
│
├── /service-areas                  Map + list of cities
│   ├── /service-areas/toronto
│   ├── /service-areas/mississauga
│   ├── /service-areas/brampton
│   ├── /service-areas/vaughan
│   ├── /service-areas/oakville
│   └── … (one page per city, added over time)
│
├── /commercial                     Landing page for property managers (B2B)
├── /pricing                        Price ranges + estimator (phase 2)
├── /maintenance-plans              Recurring plans (phase 2)
├── /our-work                       Before/after gallery + case studies
├── /reviews                        Google reviews + testimonials
├── /about                          Story, team, safety & certifications
│   └── /about/safety               WSIB, insurance, working-at-heights, IWCA
├── /faq
├── /blog                           Seasonal tips & local SEO content (phase 2)
│   └── /blog/[slug]
├── /quote                          Multi-step quote form
├── /contact                        Phone, email, hours, map, simple form
├── /careers                        Hiring (optional, low priority)
├── /privacy-policy                 PIPEDA-compliant
└── /terms
```

### Global elements (every page)
- **Header:** logo, nav (Services ▾, Service Areas ▾, Commercial, Our Work, Reviews, About, FAQ), phone number, **Get a Free Quote** button.
- **Sticky mobile bar:** Call · Text · Quote.
- **Footer:** services list, cities list, contact info, hours, insurance/WSIB badges, Google rating, social links, privacy/terms.
- **Trust strip** (reused block): ★ rating · "Fully insured · WSIB covered" · years in business · satisfaction guarantee.

---

## 3. Page outlines

### Home `/`
1. **Hero** — clear headline that says what and where: *"Streak-free window cleaning across the GTA — homes, storefronts & high-rises."* Subline + Get a Free Quote + Call buttons. Real photo of the crew at work.
2. **Trust strip** — Google rating, insured/WSIB, guarantee, response-time promise ("Quote within 2 business hours").
3. **Services grid** — 6 cards linking to service pages.
4. **Residential vs Commercial split** — two paths with tailored CTAs.
5. **How it works** — 3 steps: Request quote → We confirm a time → Streak-free result.
6. **Before/after slider** — 2–3 best examples.
7. **Reviews carousel** — Google reviews.
8. **Client logos** (commercial) — labelled.
9. **Service areas** — city list + map.
10. **FAQ preview** — 4–5 questions.
11. **Final CTA band** — quote form (short version) or button.

### Service page template `/services/[service]`
- Hero (service name + city mention) + CTA
- What's included (checklist)
- Who it's for
- How we do it / equipment & safety
- Price guide ("starting at" or ranges) — if we're comfortable publishing
- Before/after photos for this service
- Service-specific FAQ
- Related services
- Quote CTA (form pre-selects this service)

### City page template `/service-areas/[city]`
- H1: "Window Cleaning in [City]"
- **Unique** local intro (neighbourhoods served, local projects, typical property types) — not copy-paste
- Services available in this city
- Reviews from customers in that city (where possible)
- Embedded map / service boundary
- Quote CTA

### Commercial `/commercial`
Aimed at property managers & building owners:
- Building types served (retail, office, condo, industrial)
- Safety & compliance (WSIB clearance certificate, liability coverage, Ontario Reg. 213/91 / working-at-heights training, rope access certs)
- Recurring contracts & scheduling
- Client logos + case studies
- "Request a site assessment" CTA

### Quote `/quote` — multi-step form
1. Service(s) needed (multi-select)
2. Property type: house / townhouse / condo unit / storefront / office / high-rise / other
3. Size details: storeys, approx. number of windows, inside / outside / both
4. Extras: screens, tracks, eavestroughs, solar panels
5. Address + postal code (validate it's in our service area)
6. Preferred date / time window
7. Photos (optional upload)
8. Name, phone, email, how to contact, consent checkbox (CASL/PIPEDA)
→ Confirmation page + email to customer + notification to us

### About `/about` + `/about/safety`
Story, owner/team photos, values, years in business, insurance details, WSIB, training, equipment, guarantee.

### FAQ `/faq`
Pricing, how often to clean, winter cleaning, do we need to be home, payment methods, HST, rain policy, damage/insurance, guarantee.

---

## 4. MVP scope

### ✅ Phase 1 — MVP (launch)
| Area | Included |
|---|---|
| Pages | Home, Services overview + 6 service pages, Commercial, Service Areas + **3–5 city pages**, Our Work (gallery), Reviews, About (+ safety section), FAQ, Quote, Contact, Privacy, Terms |
| Lead capture | Multi-step quote form with photo upload, email notifications, thank-you page; click-to-call & click-to-text |
| Trust | Google reviews embed, trust strip, insurance/WSIB badges, guarantee, before/after slider |
| Mobile | Fully responsive, sticky Call/Text/Quote bar |
| SEO | Unique titles/meta per page, LocalBusiness + Service + FAQ schema, XML sitemap, robots.txt, Google Business Profile linked, fast load (Core Web Vitals green) |
| Analytics | GA4 (or privacy-friendly alternative), form-submit & call-click conversion tracking, Google Search Console |
| Compliance | Privacy policy (PIPEDA), form consent checkbox, cookie notice if tracking cookies are used, accessible to **AODA / WCAG 2.0 AA** |

### 🔜 Phase 2 — Growth (1–3 months after launch)
- **Instant price estimator** on `/pricing` (property type + windows + extras → price range)
- **Online booking** (pick a time slot; integrate with Jobber / Housecall Pro / Calendly)
- **Maintenance plans** page with plan tiers
- **Blog** with seasonal + local content
- More city pages (Hamilton, Burlington, Markham, Richmond Hill, Pickering, Ajax…)
- Case studies for commercial clients
- Automated review requests after each job (SMS/email)

### 🔮 Phase 3 — Later
- Client portal (upcoming visits, invoices, rebook)
- Online payments / deposits
- French version (Ottawa / Eastern Ontario expansion)
- Live chat or AI assistant for instant answers
- Referral program

---

## 5. Content we need from the business

- [ ] Company name, logo, brand colours
- [ ] Phone, email, address, business hours
- [ ] Final list of services + what's included in each
- [ ] Price ranges (even rough "starting at" numbers)
- [ ] Final list of cities served
- [ ] Real photos: crew, equipment, before/after (avoid stock where possible)
- [ ] Google Business Profile access + existing reviews
- [ ] Insurance amount, WSIB clearance, certifications, years in business
- [ ] Commercial client names/logos (with permission)
- [ ] Guarantee wording
- [ ] Owner story for About page

---

## 6. Tech recommendation (to confirm)

| Option | Good for | Trade-off |
|---|---|---|
| **Next.js + headless CMS (e.g. Sanity)** — *recommended* | Speed, SEO, custom quote form & estimator, easy to add portal later | Needs a developer for structural changes |
| WordPress + page builder | Owner can edit everything easily | Slower, plugin maintenance, harder to build custom estimator |
| Webflow | Nice design, easy edits | Monthly cost, custom logic (estimator, booking) is limited |

Hosting: Vercel or Netlify (Next.js). Forms → email + stored in CMS or a CRM (e.g. Jobber, HubSpot free tier).

---

## 7. Open questions
1. Residential, commercial, or both — and which is the priority?
2. Which cities exactly?
3. Are we comfortable showing prices publicly?
4. Do we already use job/scheduling software (Jobber, Housecall Pro, etc.)?
5. Who will update content after launch?
6. Target launch date?
