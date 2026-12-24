import { formatDate } from "@/content/articles";
import type { LegalPage } from "@/content/legal";
import { Blocks } from "./Blocks";
import { EnglishOnly } from "./EnglishOnly";
import { getLang } from "@/lib/words";
import { LangProvider } from "./Lang";
import { Rise } from "./Rise";
import { SectionNav } from "./SectionNav";

export async function LegalDocument({ page }: { page: LegalPage }) {
  // No word list, so the parts inside stay in English while links keep the language.
  const lang = await getLang();
  return (
    <main lang="en" dir="ltr" className="bg-ivory pt-32 pb-24 lg:pt-[10.5rem] lg:pb-36">
      <header className="wrap mb-10 lg:mb-20">
        <EnglishOnly text="This page is in English, and the English text is the one that applies." />
        <h1 className="text-[clamp(2.4rem,3.7vw,4.45rem)] leading-[1.1] font-light tracking-[-0.025em]"><Rise now text={page.title} /></h1>
        <p className="mt-6 max-w-3xl text-xl leading-snug font-light">{page.intro}</p>
        <p className="mt-4 text-ink/75">Last updated <time dateTime={page.updated}>{formatDate(page.updated)}</time></p>
      </header>
      <LangProvider lang={lang} words={{}}>
      <SectionNav label={page.title} sections={page.sections.map(({ id, name }) => ({ id, name }))}>
        {page.sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-8">
            <h2 id={`${s.id}-title`} className="text-[clamp(1.6rem,1.85vw,2.2rem)] leading-tight">{s.name}</h2>
            <div className="mt-5 space-y-5 text-lg leading-relaxed"><Blocks blocks={s.body} /></div>
          </section>
        ))}
      </SectionNav>
      </LangProvider>
    </main>
  );
}
