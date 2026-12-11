import { Link } from "react-router";
import { cities } from "@site/shared/site.js";
import { Section, cx, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CtaBand from "../components/CtaBand.jsx";

export default function ServiceAreas() {
  return (
    <>
      <Seo title="Service areas" description="Window cleaning in Toronto, Mississauga, Brampton, Vaughan and Oakville." />
      <PageHeader eyebrow="Where we work" title="Across Toronto and the GTA">
        These are the cities we visit most. Don&apos;t see yours? Send a quote request anyway: we&apos;re happy to travel
        for bigger jobs.
      </PageHeader>
      <Section>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((c) => (
            <li key={c.slug}>
              <Link to={`/service-areas/${c.slug}`} className={cx(ui.surface.cardLink, "h-full")}>
                <h2 className={ui.text.h3}>{c.name}</h2>
                <p className={cx(ui.text.muted, "mt-2 leading-relaxed")}>{c.intro}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}
