import { Link, useParams } from "react-router";
import { ArrowRight } from "lucide-react";
import { cities, services } from "@site/shared/site.js";
import { Button, Section, cx, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CtaBand from "../components/CtaBand.jsx";
import NotFound from "./NotFound.jsx";

export default function CityPage() {
  const { city: slug } = useParams();
  const city = cities.find((c) => c.slug === slug);
  if (!city) return <NotFound />;

  return (
    <>
      <Seo
        title={`Window cleaning in ${city.name}`}
        description={`Residential, storefront and high-rise window cleaning in ${city.name}, Ontario. ${city.intro}`}
      />
      <PageHeader eyebrow="Where we work" title={`Window cleaning in ${city.name}`}>
        <p>{city.intro}</p>
        <Button to="/quote" className="mt-8">
          Get a free quote in {city.name}
        </Button>
      </PageHeader>
      <Section>
        <h2 className={ui.text.h3}>What we do in {city.name}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {services.map((s) => (
            <li key={s.slug}>
              <Link to={`/services/${s.slug}`} className={cx(ui.surface.cardLink, "flex h-full items-start gap-4")}>
                <span>
                  <span className={cx(ui.text.label, "block")}>{s.name}</span>
                  <span className={cx(ui.text.muted, "mt-1 block")}>{s.short}</span>
                </span>
                <ArrowRight size={18} className="mt-1 ml-auto shrink-0 text-gold-deep" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand heading={`Booking in ${city.name}?`} />
    </>
  );
}
