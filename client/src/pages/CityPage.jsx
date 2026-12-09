import { Link, useParams } from "react-router";
import { cities, services } from "@site/shared/site.js";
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
      <PageHeader title={`Window cleaning in ${city.name}`}>
        <p>{city.intro}</p>
        <Link
          to="/quote"
          className="mt-8 inline-block rounded-sm bg-safety px-6 py-3.5 text-base font-semibold text-ink hover:bg-safety-deep"
        >
          Get a free quote in {city.name}
        </Link>
      </PageHeader>
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="heading text-2xl">Services in {city.name}</h2>
        <ul className="mt-6 border-t-[6px] border-ink">
          {services.map((s) => (
            <li key={s.slug} className="border-b border-ink/15">
              <Link
                to={`/services/${s.slug}`}
                className="flex flex-wrap justify-between gap-2 py-5 hover:bg-glass sm:px-3"
              >
                <span className="font-semibold">{s.name}</span>
                <span className="text-slate">{s.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand heading={`Booking in ${city.name}?`} />
    </>
  );
}
