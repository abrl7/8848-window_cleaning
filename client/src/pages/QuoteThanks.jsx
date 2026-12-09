import { Link } from "react-router";
import { site } from "@site/shared/site.js";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function QuoteThanks() {
  return (
    <>
      <Seo title="Quote request sent" noindex />
      <PageHeader title="Quote request sent">
        <p>Thanks. We&apos;ll look over the details and get back to you with a price. {site.responsePromise}.</p>
        <p className="mt-4">
          Need it sooner? Call{" "}
          <a href={site.phoneHref} className="font-semibold text-ink underline">
            {site.phone}
          </a>
          .
        </p>
        <Link
          to="/"
          className="mt-8 inline-block font-semibold text-ink underline decoration-safety decoration-2 underline-offset-4"
        >
          Back to the home page
        </Link>
      </PageHeader>
    </>
  );
}
