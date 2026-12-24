import { notFound } from "next/navigation";
import { FaqSection } from "@/components/FaqSection";
import { PageHero } from "@/components/PageHero";
import { RewardsCalculator } from "@/components/RewardsCalculator";
import { faqGroup } from "@/content/faqs";
import { rewards } from "@/content/resources";
import { translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Rewards",
  description: "House Rewards is a cashback program planned for The Package House customers. See an example and join the waitlist.",
  robots: rewards.open ? undefined : { index: false },
});

export default function RewardsPage() {
  if (!rewards.open) notFound();
  return (
    <main className="bg-ivory">
      <PageHero title={rewards.title} image={rewards.image} alt="A phone showing a kraft mailer box in The Package House shop" />
      <section className="bg-cream pt-20 pb-12 lg:pt-28">
        <RewardsCalculator />
      </section>
      <FaqSection title="Have a question about Rewards?" href="/faq#rewards" items={faqGroup("rewards")} />
    </main>
  );
}
