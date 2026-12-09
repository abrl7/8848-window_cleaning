import { site } from "@site/shared/site.js";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CtaBand from "../components/CtaBand.jsx";

// TODO: replace with the owner's real story, team photos and actual credentials.
const safety = [
  ["Liability insurance", "TODO: coverage amount and insurer"],
  ["WSIB", "TODO: clearance certificate on request"],
  ["Working at heights", "Ontario-approved training for every crew member"],
  ["High-rise work", "Written fall-protection plan and anchor inspection for every site"],
];

export default function About() {
  return (
    <>
      <Seo
        title="About us"
        description={`Who we are, how we work safely, and what's covered on every ${site.shortName} job.`}
      />
      <PageHeader title="Local crews who treat your home like their own">
        {site.name} is a Toronto window cleaning company serving homes and businesses across the GTA.
      </PageHeader>

      <section className="mx-auto grid max-w-6xl gap-14 px-5 py-16 md:grid-cols-2">
        <div className="space-y-4 text-lg">
          <h2 className="heading text-2xl">How we work</h2>
          <p>
            Every crew member is trained in-house before they clean a single window on their own. We use pure-water
            poles where we can, ladders where we have to, and rope access for anything above four storeys.
          </p>
          <p>
            Inside your home we wear shoe covers and lay drop sheets. At the end of the visit we walk the job with you,
            and if anything&apos;s missed we fix it before we leave.
          </p>
        </div>

        <div id="safety">
          <h2 className="heading text-2xl">Safety and insurance</h2>
          <p className="mt-4 text-slate">
            Window cleaning is work at height. Here&apos;s what we have in place, and we&apos;ll send copies before any
            job.
          </p>
          <dl className="mt-6 divide-y divide-ink/15 border-y border-ink/15">
            {safety.map(([term, desc]) => (
              <div key={term} className="grid gap-1 py-4 sm:grid-cols-[1fr_1.4fr]">
                <dt className="font-semibold">{term}</dt>
                <dd className="text-slate">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
