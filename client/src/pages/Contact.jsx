import { Link } from "react-router";
import { site } from "@site/shared/site.js";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";

const rows = [
  { label: "Call", value: site.phone, href: site.phoneHref },
  { label: "Text", value: site.phone, href: site.smsHref },
  { label: "Email", value: site.email, href: `mailto:${site.email}` },
];

export default function Contact() {
  return (
    <>
      <Seo title="Contact" description={`Call, text or email ${site.name}. ${site.hours}.`} />
      <PageHeader title="Contact us">
        {site.hours}. For a price, the{" "}
        <Link to="/quote" className="font-semibold text-ink underline">
          quote form
        </Link>{" "}
        is fastest.
      </PageHeader>
      <section className="mx-auto max-w-3xl px-5 py-16">
        <ul className="divide-y divide-ink/15 border-y border-ink/15">
          {rows.map((r) => (
            <li key={r.label}>
              <a href={r.href} className="flex flex-wrap justify-between gap-2 py-6 hover:bg-glass sm:px-3">
                <span className="heading text-xl">{r.label}</span>
                <span className="text-lg">{r.value}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
