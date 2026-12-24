import { getT } from "@/lib/words";
import Link from "@/components/Link";
import type { Faq } from "@/content/faqs";
import { FaqList } from "./FaqList";
import { Rise } from "./Rise";

/** Short heading and button on the left, questions on the right. */
export async function FaqSection({ title, href, items }: { title: string; href: string; items: Faq[] }) {
  const t = await getT();
  return (
    <section className="bg-cream py-20 lg:py-24">
      <div className="wrap grid gap-10 lg:grid-cols-[51fr_49fr] lg:gap-0">
        <div>
          <h2 className="max-w-[9em] text-[clamp(1.75rem,1.9vw,2.3rem)] leading-[1.3] font-light"><Rise text={title} /></h2>
          <Link href={href} className="btn mt-7 h-10 px-5">{t("View FAQs")}</Link>
        </div>
        <FaqList items={items} />
      </div>
    </section>
  );
}
