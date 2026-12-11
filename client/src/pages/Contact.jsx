import { Link } from "react-router";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { site } from "@site/shared/site.js";
import { Section, cx, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";

const rows = [
  ...site.phones.map((p) => ({ icon: Phone, label: "Call", value: p.display, href: p.href })),
  { icon: MessageSquare, label: "Text", value: site.phone, href: site.smsHref },
  { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
];

export default function Contact() {
  return (
    <>
      <Seo title="Contact" description={`Call, text or email ${site.name}. ${site.hours}.`} />
      <PageHeader eyebrow="Contact" title="Say hello">
        We pick up {site.hours}. If you&apos;d like a price, the{" "}
        <Link to="/quote" className={ui.link.inline}>
          quote form
        </Link>{" "}
        is the quickest way.
      </PageHeader>
      <Section width="narrow">
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.href}>
              <a href={r.href} className={cx(ui.surface.cardLink, "flex flex-wrap items-center gap-4")}>
                <span className="flex size-11 items-center justify-center rounded-full bg-gold/15 text-gold-deep">
                  <r.icon size={20} aria-hidden="true" />
                </span>
                <span className={ui.text.h3}>{r.label}</span>
                <span className="ml-auto text-lg break-all">{r.value}</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
