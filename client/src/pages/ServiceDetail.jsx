import { Link, useParams } from "react-router";
import { Check } from "lucide-react";
import { services, site } from "@site/shared/site.js";
import { Button, Section, cx, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CtaBand from "../components/CtaBand.jsx";
import FaqList from "../components/FaqList.jsx";
import NotFound from "./NotFound.jsx";

export default function ServiceDetail() {
  const { slug } = useParams();
  const service = services.find((s) => s.slug === slug);
  if (!service) return <NotFound />;

  const others = services.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <>
      <Seo title={`${service.name} in Toronto and the GTA`} description={service.intro} />
      <PageHeader eyebrow={service.audience} title={service.name}>
        <p>{service.intro}</p>
        <Button to={`/quote?service=${service.slug}`} className="mt-8">
          Get a quote for this
        </Button>
      </PageHeader>

      <Section className="grid gap-8 md:grid-cols-2">
        <div className={ui.surface.card}>
          <h2 className={ui.text.h3}>What&apos;s included</h2>
          <ul className="mt-5 space-y-3">
            {service.included.map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={20} className="mt-0.5 shrink-0 text-gold-deep" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className={ui.surface.cardFlat}>
          <h2 className={ui.text.h3}>Who it&apos;s for</h2>
          <ul className="mt-5 space-y-3">
            {service.forWho.map((item) => (
              <li key={item} className="border-l-2 border-gold pl-3">
                {item}
              </li>
            ))}
          </ul>
          <p className={cx(ui.text.small, "mt-8")}>On every job: {site.trust.join(" · ")}</p>
        </div>
      </Section>

      {service.faqs.length > 0 && (
        <Section tight className="pt-0 md:pt-0">
          <h2 className={cx(ui.text.h3, "mb-6")}>Questions about {service.name.toLowerCase()}</h2>
          <FaqList items={service.faqs} withSchema />
        </Section>
      )}

      <Section tight className="pt-0 md:pt-0">
        <h2 className={ui.text.h3}>Often booked together</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link
                to={`/services/${o.slug}`}
                className="inline-block rounded-full border border-ink/15 bg-white px-5 py-2.5 hover:border-gold"
              >
                {o.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />
    </>
  );
}
