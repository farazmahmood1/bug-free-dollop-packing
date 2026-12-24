import { FaqBrowser } from "@/components/FaqBrowser";
import { JsonLd } from "@/components/JsonLd";
import { Rise } from "@/components/Rise";
import { faqGroups } from "@/content/faqs";
import { translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Frequently asked questions",
  description: "Answers about sizes, smallest orders, delivery, artwork, payment and returns at The Package House.",
});

export default function FaqPage() {
  return (
    <main className="bg-ivory pt-32 pb-24 lg:pt-[11.5rem] lg:pb-36">
      <JsonLd
        data={{
          "@type": "FAQPage",
          mainEntity: faqGroups.flatMap((g) => g.items).map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <h1 className="wrap mb-10 text-[clamp(2.4rem,3.7vw,4.45rem)] leading-[1.1] font-light tracking-[-0.025em] lg:mb-22"><Rise now text="Frequently asked questions" /></h1>
      <FaqBrowser />
    </main>
  );
}
