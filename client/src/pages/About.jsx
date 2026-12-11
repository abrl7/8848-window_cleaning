import { site } from "@site/shared/site.js";
import { Section, cx, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CtaBand from "../components/CtaBand.jsx";

// TODO(owner): add the real story behind 8848, team photos and actual credentials.
const safety = [
  ["Liability insurance", "TODO: coverage amount and insurer"],
  ["WSIB", "TODO: clearance certificate on request"],
  ["Working at heights", "Ontario-approved training for every crew member"],
  ["High-rise work", "Written fall-protection plan and anchor inspection for every site"],
];

export default function About() {
  return (
    <>
      <Seo title="About us" description={`Who we are, how we work safely, and what you can expect from ${site.name}.`} />
      <PageHeader eyebrow="About us" title="Local people who treat your home like their own">
        {site.name} cleans windows for homes and businesses across {site.area}.
      </PageHeader>

      <Section className="grid gap-14 md:grid-cols-2">
        <div className={cx(ui.text.body, "space-y-4 text-lg")}>
          <h2 className={ui.text.h3}>How we work</h2>
          <p>
            Everyone on our crew is trained by us before they clean a single window on their own. We use pure-water
            poles where we can, ladders where we have to, and rope access for anything above four storeys.
          </p>
          <p>
            Inside your home we wear shoe covers and lay down drop sheets. Before we leave, we walk around with you, and
            if we&apos;ve missed anything we fix it there and then.
          </p>
        </div>

        <div id="safety" className={ui.surface.card}>
          <h2 className={ui.text.h3}>Safety and insurance</h2>
          <p className={cx(ui.text.muted, "mt-3")}>
            Window cleaning is work at height. Here&apos;s what we have in place, and we&apos;re happy to send copies
            before any job.
          </p>
          <dl className="mt-6 divide-y divide-ink/10">
            {safety.map(([term, desc]) => (
              <div key={term} className="grid gap-1 py-4 sm:grid-cols-[1fr_1.4fr]">
                <dt className={ui.text.label}>{term}</dt>
                <dd className={ui.text.muted}>{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
