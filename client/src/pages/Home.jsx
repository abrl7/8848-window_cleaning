import { Link } from "react-router";
import { Check } from "lucide-react";
import { cities, faqs, services, site } from "@site/shared/site.js";
import Seo from "../components/Seo.jsx";
import WindowHero from "../components/WindowHero.jsx";
import CtaBand from "../components/CtaBand.jsx";
import FaqList from "../components/FaqList.jsx";

const steps = [
  { title: "Tell us about your windows", body: "A two-minute form or a quick call. Photos help but aren't required." },
  { title: "Get a fixed price", body: "We reply with one price, HST shown, and a few time slots that suit you." },
  {
    title: "We clean, you check",
    body: "Walk the house or storefront with us at the end. Missed a spot? We fix it before we leave.",
  },
];

const underlineLink = "font-semibold underline decoration-safety decoration-2 underline-offset-4";

export default function Home() {
  return (
    <>
      <Seo description="Streak-free window cleaning for homes, storefronts and high-rises across Toronto and the GTA. Insured, WSIB covered, free quotes." />

      {/* Hero */}
      <section className="bg-glass">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:grid-cols-[1.15fr_1fr] md:py-20">
          <div>
            <h1 className="display text-4xl sm:text-5xl lg:text-6xl">
              Window cleaning for Toronto homes, storefronts and high-rises
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg text-slate">
              Insured, WSIB-covered crews who clean every pane by hand, inside and out. You get a fixed price before we
              book.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/quote" className="rounded-sm bg-safety px-6 py-3.5 font-semibold hover:bg-safety-deep">
                Get a free quote
              </Link>
              <a href={site.phoneHref} className="rounded-sm border-2 border-ink px-6 py-3 font-semibold hover:bg-white">
                Call {site.phone}
              </a>
            </div>
            <ul className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {site.trust.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check size={16} className="text-sky-deep" aria-hidden="true" />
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
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-3xl sm:text-4xl">What we clean</h2>
          <Link to="/services" className={underlineLink}>
            All services
          </Link>
        </div>
        <ul className="mt-10 border-t-[6px] border-ink">
          {services.map((s) => (
            <li key={s.slug} className="border-b border-ink/15">
              <Link
                to={`/services/${s.slug}`}
                className="grid gap-1 py-6 hover:bg-glass sm:grid-cols-[1.2fr_2fr_auto] sm:items-baseline sm:gap-8 sm:px-3"
              >
                <span className="heading text-xl">{s.name}</span>
                <span className="text-slate">{s.short}</span>
                <span className="text-sm text-slate">{s.audience}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works: a real sequence, so numbered */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="display text-3xl sm:text-4xl">How booking works</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="border-l-4 border-safety pl-5">
                <span className="text-sm text-white/60">Step {i + 1}</span>
                <h3 className="heading mt-1 text-xl">{step.title}</h3>
                <p className="mt-2 text-white/75">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Reviews slot: wire to Google reviews once the Business Profile is connected. Never use invented reviews. */}

      {/* Service areas */}
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-2">
        <div>
          <h2 className="display text-3xl sm:text-4xl">Across Toronto and the GTA</h2>
          <p className="mt-4 max-w-prose text-slate">
            We run daily routes through these cities. Outside them? Send a quote request anyway: we often travel for
            commercial and high-rise work.
          </p>
        </div>
        <ul className="grid grid-cols-2 self-start border-t border-l border-ink/15 sm:grid-cols-3">
          {cities.map((c) => (
            <li key={c.slug} className="border-r border-b border-ink/15">
              <Link to={`/service-areas/${c.slug}`} className="block px-4 py-4 font-semibold hover:bg-glass">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ preview */}
      <section className="bg-glass">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="display text-3xl sm:text-4xl">Common questions</h2>
            <Link to="/faq" className={`mt-4 inline-block ${underlineLink}`}>
              All questions
            </Link>
          </div>
          <FaqList items={faqs.slice(0, 4)} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
