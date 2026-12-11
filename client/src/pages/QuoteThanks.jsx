import { site } from "@site/shared/site.js";
import { Button, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function QuoteThanks() {
  return (
    <>
      <Seo title="Quote request sent" noindex />
      <PageHeader eyebrow="All done" title="Thank you, we've got your request">
        <p>We&apos;ll look over your details and get back to you with a price. {site.responsePromise}.</p>
        <p className="mt-4">
          Need it sooner? Call us at{" "}
          <a href={site.phoneHref} className={ui.link.inline}>
            {site.phone}
          </a>
          .
        </p>
        <Button to="/" variant="secondary" className="mt-8">
          Back to the home page
        </Button>
      </PageHeader>
    </>
  );
}
