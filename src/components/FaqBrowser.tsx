import { getT } from "@/lib/words";
import { faqGroups } from "@/content/faqs";
import { FaqList } from "./FaqList";
import { SectionNav } from "./SectionNav";

export async function FaqBrowser() {
  const t = await getT();
  return (
    <SectionNav label="Question groups" sections={faqGroups.map(({ id, name }) => ({ id, name }))}>
      {faqGroups.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="scroll-mt-8">
          <h2 id={`${g.id}-title`} className="mb-6 text-[clamp(1.6rem,1.85vw,2.2rem)] leading-tight font-normal">{t(g.name)}</h2>
          <FaqList items={g.items} />
        </section>
      ))}
    </SectionNav>
  );
}
