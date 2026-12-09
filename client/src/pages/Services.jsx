import { Link } from "react-router";
import { services } from "@site/shared/site.js";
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
      <PageHeader title="Services">
        Glass is our main job. We also clear eavestroughs and pressure wash, because they&apos;re usually needed on the
        same visit.
      </PageHeader>
      <section className="mx-auto max-w-6xl px-5 py-16">
        <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
          {services.map((s) => (
            <li key={s.slug} className="border-t-[6px] border-ink pt-5">
              <p className="text-sm text-slate">{s.audience}</p>
              <h2 className="heading mt-1 text-2xl">{s.name}</h2>
              <p className="mt-3 text-slate">{s.intro}</p>
              <Link
                to={`/services/${s.slug}`}
                className="mt-4 inline-block font-semibold underline decoration-safety decoration-2 underline-offset-4"
              >
                What&apos;s included
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
