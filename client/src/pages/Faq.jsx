import { faqs, services } from "@site/shared/site.js";
import { Section } from "../ui";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CtaBand from "../components/CtaBand.jsx";
import FaqList from "../components/FaqList.jsx";

const all = [...faqs, ...services.flatMap((s) => s.faqs)];

export default function Faq() {
  return (
    <>
      <Seo
        title="Frequently asked questions"
        description="Pricing, winter cleaning, rain, insurance and payment: answers to common window cleaning questions."
      />
      <PageHeader eyebrow="FAQ" title="Questions and answers" />
      <Section width="narrow">
        <FaqList items={all} withSchema />
      </Section>
      <CtaBand heading="Still have a question?" />
    </>
  );
}
