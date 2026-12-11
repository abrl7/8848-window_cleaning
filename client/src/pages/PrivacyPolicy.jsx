import { site } from "@site/shared/site.js";
import { Section, ui } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";

// TODO: have this reviewed for PIPEDA compliance before launch. This is a starting draft, not legal advice.
export default function PrivacyPolicy() {
  return (
    <>
      <Seo title="Privacy policy" />
      <PageHeader title="Privacy policy" />
      <Section width="prose" className="space-y-5 leading-relaxed">
        <p>
          {site.name} collects the details you give us in the quote form (name, contact details, address and
          information about your property) so we can prepare a quote and book your job.
        </p>
        <p>
          We don&apos;t sell or share your information with anyone outside our business, except service providers
          that help us run it (for example, our email and hosting providers), and only as needed.
        </p>
        <p>
          You can ask to see, correct or delete the information we hold about you at any time by emailing{" "}
          <a href={`mailto:${site.email}`} className={ui.link.inline}>
            {site.email}
          </a>
          .
        </p>
      </Section>
    </>
  );
}
