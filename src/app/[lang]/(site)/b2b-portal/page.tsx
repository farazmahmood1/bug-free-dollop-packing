import Link from "@/components/Link";
import { FaqSection } from "@/components/FaqSection";
import { PageHero } from "@/components/PageHero";
import { SignupForm } from "@/components/SignupForm";
import { Rise } from "@/components/Rise";
import { faqGroup } from "@/content/faqs";
import { b2b } from "@/content/resources";
import { getT, translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "B2B portal",
  description: "Packaging for businesses that order often or for several branches. See your orders and invoices, order again and get your business discount.",
});

export default async function B2bPage() {
  const t = await getT();
  return (
    <main className="bg-ivory">
      <PageHero title={b2b.title} image={b2b.image} alt="A laptop showing The Package House shop" />

      <section className="bg-[#1e1e1c] pt-16 text-white lg:pt-24">
        <div className="wrap grid items-end gap-8 pb-12 lg:grid-cols-[59.3fr_40.7fr] lg:gap-0">
          <h2 className="max-w-[13em] text-[clamp(2.1rem,3.25vw,3.9rem)] leading-[1.2] font-light tracking-[-0.02em]"><Rise text={b2b.heading} /></h2>
          <div className="flex flex-wrap gap-4">
            <a href="#apply" className="inline-flex h-13 items-center rounded-md bg-white px-5 text-ink transition-colors hover:bg-orange">{t("Apply for an account")}</a>
            <Link href="/portal/login" className="inline-flex h-13 items-center rounded-md border border-white/70 px-5 transition-colors hover:bg-white hover:text-ink">{t("Sign in")}</Link>
          </div>
        </div>
        <ul>
          {b2b.features.map((f) => (
            <li key={f.name} className="border-t border-white/30">
              <div data-reveal="up" className="wrap grid items-center gap-4 py-10 lg:grid-cols-[59.3fr_40.7fr] lg:gap-0 lg:py-18">
                <h3 className="flex items-center gap-5 text-[clamp(1.5rem,1.85vw,2.2rem)] font-light">
                  <span aria-hidden className="size-2.5 shrink-0 rounded-[0.2rem] bg-white" />
                  {t(f.name)}
                </h3>
                <p className="max-w-[38rem] text-xl leading-snug font-light text-white/90">{t(f.text)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="apply" className="wrap grid gap-10 py-20 lg:grid-cols-[51fr_49fr] lg:gap-0 lg:py-28">
        <div className="lg:pe-20">
          <h2 className="text-[clamp(2.1rem,3.25vw,3.9rem)] leading-[1.15] font-light tracking-[-0.02em]"><Rise text={b2b.form.title} /></h2>
          <p data-reveal="up" className="mt-6 max-w-lg text-xl leading-snug font-light">{t(b2b.form.text)}</p>
        </div>
        <SignupForm kind="b2b" />
      </section>

      <FaqSection title="Questions about the B2B portal" href="/faq#b2b-portal" items={faqGroup("b2b-portal")} />
    </main>
  );
}
