import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { Button } from "../ui";

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" noindex />
      <PageHeader title="Sorry, we couldn't find that page">
        <p>The link may be out of date. Try our services, or head back to the home page.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/services">See services</Button>
          <Button to="/" variant="secondary">
            Home page
          </Button>
        </div>
      </PageHeader>
    </>
  );
}
