import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { services } from "@site/shared/site.js";
import { Section, cx, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CtaBand from "../components/CtaBand.jsx";

export default function Services() {
  return (
    <>
      <Seo
        title="Services"
        description="Residential, storefront, high-rise and post-construction window cleaning, plus eavestroughs and pressure washing."
      />
      <PageHeader eyebrow="Services" title="What we can help with">
        Glass is our main job. We also clear eavestroughs and pressure wash, because they&apos;re often needed on the
        same visit.
      </PageHeader>
      <Section>
        <ul className="grid gap-6 md:grid-cols-2">
          {services.map((s) => (
            <li key={s.slug} className={cx(ui.surface.card, "flex flex-col")}>
              <p className={ui.text.small}>{s.audience}</p>
              <h2 className={cx(ui.text.h3, "mt-2")}>{s.name}</h2>
              <p className={cx(ui.text.muted, "mt-3 leading-relaxed")}>{s.intro}</p>
              <Link to={`/services/${s.slug}`} className={cx(ui.link.arrow, "mt-auto pt-5")}>
                What&apos;s included <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}
