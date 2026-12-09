import { faqs, services } from "@site/shared/site.js";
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
      <PageHeader title="Questions and answers" />
      <section className="mx-auto max-w-3xl px-5 py-16">
        <FaqList items={all} withSchema />
      </section>
      <CtaBand heading="Still have a question?" />
    </>
  );
}
