import { Link } from "react-router";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" noindex />
      <PageHeader title="We couldn't find that page">
        <p>The link may be out of date. Try the services list, or go back to the home page.</p>
        <div className="mt-8 flex flex-wrap gap-6 text-base font-semibold text-ink">
          <Link to="/services" className="underline decoration-safety decoration-2 underline-offset-4">
            See services
          </Link>
          <Link to="/" className="underline decoration-safety decoration-2 underline-offset-4">
            Home page
          </Link>
        </div>
      </PageHeader>
    </>
  );
}
