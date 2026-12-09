import { Link, useParams } from "react-router";
import { Check } from "lucide-react";
import { services, site } from "@site/shared/site.js";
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
      <PageHeader title={service.name}>
        <p>{service.intro}</p>
        <Link
          to={`/quote?service=${service.slug}`}
          className="mt-8 inline-block rounded-sm bg-safety px-6 py-3.5 text-base font-semibold text-ink hover:bg-safety-deep"
        >
          Get a quote for this
        </Link>
      </PageHeader>

      <section className="mx-auto grid max-w-6xl gap-14 px-5 py-16 md:grid-cols-2">
        <div>
          <h2 className="heading text-2xl">What&apos;s included</h2>
          <ul className="mt-5 space-y-3">
            {service.included.map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={20} className="mt-0.5 shrink-0 text-sky-deep" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="heading text-2xl">Who it&apos;s for</h2>
          <ul className="mt-5 space-y-3">
            {service.forWho.map((item) => (
              <li key={item} className="border-l-4 border-sky pl-3">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-slate">On every job: {site.trust.join(" · ")}</p>
        </div>
      </section>

      {service.faqs.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <h2 className="heading mb-6 text-2xl">Questions about {service.name.toLowerCase()}</h2>
          <FaqList items={service.faqs} withSchema />
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="heading text-xl">Often booked together</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link
                to={`/services/${o.slug}`}
                className="inline-block rounded-sm border border-ink/20 px-4 py-2 hover:border-ink"
              >
                {o.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand />
    </>
  );
}
