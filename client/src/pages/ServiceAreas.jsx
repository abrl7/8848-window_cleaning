import { Link } from "react-router";
import { cities } from "@site/shared/site.js";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CtaBand from "../components/CtaBand.jsx";

export default function ServiceAreas() {
  return (
    <>
      <Seo title="Service areas" description="Window cleaning in Toronto, Mississauga, Brampton, Vaughan and Oakville." />
      <PageHeader title="Where we work">
        Daily routes across Toronto and the GTA. If your city isn&apos;t listed, send a quote request: we travel for
        larger jobs.
      </PageHeader>
      <section className="mx-auto max-w-6xl px-5 py-16">
        <ul className="grid border-t border-l border-ink/15 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((c) => (
            <li key={c.slug} className="border-r border-b border-ink/15">
              <Link to={`/service-areas/${c.slug}`} className="block h-full p-6 hover:bg-glass">
                <h2 className="heading text-2xl">{c.name}</h2>
                <p className="mt-2 text-slate">{c.intro}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
