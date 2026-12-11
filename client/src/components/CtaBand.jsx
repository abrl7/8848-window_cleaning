import { site } from "@site/shared/site.js";
import { Button, cx, ui } from "../ui";
import Logo from "./Logo.jsx";

export default function CtaBand({ heading = "Ready for clear glass?" }) {
  return (
    <section className={ui.tone.ink}>
      <div className={cx(ui.layout.container, "flex flex-col gap-8 py-16 md:flex-row md:items-center md:justify-between")}>
        <div className="flex items-start gap-6">
          <span className="hidden sm:block">
            <Logo height={72} />
          </span>
          <div>
            <h2 className={ui.text.h2}>{heading}</h2>
            <p className="mt-3 max-w-prose text-cream/75">
              Tell us a little about your windows and we&apos;ll send you a fixed price. {site.responsePromise}.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button to="/quote">Get a free quote</Button>
          <Button href={site.phoneHref} variant="onDark">
            Call {site.phone}
          </Button>
        </div>
      </div>
    </section>
  );
}
