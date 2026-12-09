import { Link } from "react-router";
import { site } from "@site/shared/site.js";

export default function CtaBand({ heading = "Ready for clear glass?" }) {
  return (
    <section className="bg-safety">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="display text-3xl sm:text-4xl">{heading}</h2>
          <p className="mt-2 max-w-prose text-ink/80">
            Tell us about your windows and we&apos;ll send a fixed price. {site.responsePromise}.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/quote" className="rounded-sm bg-ink px-6 py-3 font-semibold text-white hover:bg-ink/90">
            Get a free quote
          </Link>
          <a href={site.phoneHref} className="rounded-sm border-2 border-ink px-6 py-3 font-semibold hover:bg-ink/5">
            Call {site.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
