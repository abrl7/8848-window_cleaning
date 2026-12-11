import { Link } from "react-router";
import { ArrowRight, Check } from "lucide-react";
import { cities, faqs, services, site } from "@site/shared/site.js";
import { Button, Section, cx, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import WindowHero from "../components/WindowHero.jsx";
import CtaBand from "../components/CtaBand.jsx";
import FaqList from "../components/FaqList.jsx";

const steps = [
  { title: "Tell us about your windows", body: "Fill in a two-minute form or just give us a call. Photos help, but you don't need them." },
  { title: "Get one fixed price", body: "We reply with a single price, HST included, and a few times that work for you." },
  {
    title: "We clean, you check",
    body: "At the end we walk around with you. If we missed a spot, we fix it before we leave.",
  },
];

export default function Home() {
  return (
    <>
      <Seo description="Careful, streak-free window cleaning for homes, storefronts and high-rises across Toronto and the GTA. Fixed prices, free quotes." />

      {/* Hero */}
      <section className="bg-sand">
        <div className={cx(ui.layout.container, "grid items-center gap-14 py-16 md:grid-cols-[1.15fr_1fr] md:py-24")}>
          <div>
            <p className={ui.text.eyebrow}>Window cleaning · {site.area}</p>
            <h1 className={cx(ui.text.display, "mt-5")}>Clear windows, cared for by people who notice the details</h1>
            <p className={cx(ui.text.lead, "mt-6 max-w-[50ch]")}>
              We clean every pane by hand, inside and out, and treat your home or shop like it&apos;s our own. You get one
              fixed price before anything is booked.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to="/quote" size="lg">
                Get a free quote
              </Button>
              <Button href={site.phoneHref} variant="secondary" size="lg">
                Call {site.phone}
              </Button>
            </div>
            <ul className="mt-10 grid max-w-lg gap-x-6 gap-y-3 text-[0.95rem] sm:grid-cols-2">
              {site.trust.map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <span className="flex size-5 items-center justify-center rounded-full bg-gold/20">
                    <Check size={13} strokeWidth={3} className="text-gold-deep" aria-hidden="true" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-center md:justify-end">
            <WindowHero />
          </div>
        </div>
      </section>

      {/* Services */}
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={ui.text.eyebrow}>What we do</p>
            <h2 className={cx(ui.text.h2, "mt-3")}>Glass first, and a few jobs that go with it</h2>
          </div>
          <Link to="/services" className={ui.link.arrow}>
            All services <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.slug}>
              <Link to={`/services/${s.slug}`} className={cx(ui.surface.cardLink, "h-full")}>
                <span className={ui.text.small}>{s.audience}</span>
                <span className={cx(ui.text.h3, "mt-2 block")}>{s.name}</span>
                <span className={cx(ui.text.muted, "mt-3 block")}>{s.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* How it works: a real sequence, so numbered */}
      <Section tone="ink">
        <p className={ui.text.eyebrowOnDark}>How it works</p>
        <h2 className={cx(ui.text.h2, "mt-3")}>Booking is simple</h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title}>
              <span className="flex size-12 items-center justify-center rounded-full border border-gold/60 font-serif text-xl text-gold-light">
                {i + 1}
              </span>
              <h3 className={cx(ui.text.h3, "mt-5")}>{step.title}</h3>
              <p className="mt-2 leading-relaxed text-cream/75">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Reviews slot: wire to Google reviews once the Business Profile is connected. Never use invented reviews. */}

      {/* Service areas */}
      <Section className="grid gap-10 md:grid-cols-2">
        <div>
          <p className={ui.text.eyebrow}>Where we work</p>
          <h2 className={cx(ui.text.h2, "mt-3")}>Across Toronto and the GTA</h2>
          <p className={cx(ui.text.muted, "mt-4 max-w-prose leading-relaxed")}>
            These are the cities we visit most. Live somewhere else nearby? Ask anyway: we&apos;re happy to travel,
            especially for bigger jobs.
          </p>
        </div>
        <ul className="flex flex-wrap content-start gap-3">
          {cities.map((c) => (
            <li key={c.slug}>
              <Link
                to={`/service-areas/${c.slug}`}
                className="inline-block rounded-full border border-ink/15 bg-white px-5 py-2.5 font-semibold hover:border-gold"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* FAQ preview */}
      <Section tone="sand" className="grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <p className={ui.text.eyebrow}>Good questions</p>
          <h2 className={cx(ui.text.h2, "mt-3")}>Things people ask us</h2>
          <Link to="/faq" className={cx(ui.link.arrow, "mt-6")}>
            All questions <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <FaqList items={faqs.slice(0, 4)} />
      </Section>

      <CtaBand />
    </>
  );
}
