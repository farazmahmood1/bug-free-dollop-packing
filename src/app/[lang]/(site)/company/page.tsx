import Image from "next/image";
import Link from "@/components/Link";
import { Globe } from "@/components/Globe";
import { Journey } from "@/components/Journey";
import { Rise } from "@/components/Rise";
import { SpaceGallery } from "@/components/SpaceGallery";
import { company, planet, promise, values } from "@/content/company";
import { getT, translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Company",
  description: "The Package House makes printed boxes, cups, bags and labels for online stores, beauty brands and cafés. See how we work and what we value.",
});

const dot = <span aria-hidden className="size-3 shrink-0 rounded-[0.25rem] bg-ink" />;
const display = "text-[clamp(2.6rem,5.2vw,6.25rem)] leading-[1.13] font-extralight tracking-[-0.02em]";

export default async function CompanyPage() {
  const t = await getT();
  return (
    <main className="bg-ivory">
      <section className="bg-cream pt-28 pb-14 text-forest lg:pt-[9.4rem] lg:pb-11">
        <div className="wrap grid gap-12 lg:grid-cols-[59.3fr_40.7fr] lg:gap-0">
          <div className="flex flex-col">
            <h1 className={`max-w-[8.5em] ${display}`}><Rise now text={company.title} /></h1>
            <div className="mt-14 flex items-end lg:mt-auto lg:pt-20">
              <svg viewBox="0 0 48 68" className="ms-5 hidden w-12 shrink-0 lg:block" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden>
                <path d="M24 0v8M24 15v11M24 33v32M2 43l22 22 22-22" />
              </svg>
              <div className="lg:ms-[clamp(2rem,10vw,12rem)] lg:pe-7">
                <h2 className="max-w-[13em] text-[clamp(1.75rem,2.5vw,3rem)] leading-[1.27] font-light tracking-[-0.01em]"><Rise now text={company.intro.title} /></h2>
                <p className="up-now mt-5 max-w-[38rem] leading-relaxed text-ink">{t(company.intro.text)}</p>
              </div>
            </div>
          </div>
          <div className="photo-now [--corner:0px] relative aspect-[4/5] overflow-hidden bg-forest">
            <Image src={company.image} alt="" fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 41vw, 100vw" className="object-cover" />
            <Image src="/logo-mark.png" alt="" width={256} height={256} className="absolute inset-0 m-auto w-[25%] opacity-90 brightness-0 invert" />
          </div>
        </div>
      </section>

      <Journey />

      <section className="bg-cream py-20 lg:py-36">
        <div className="wrap grid gap-x-10 gap-y-14 lg:grid-cols-[3fr_1fr] lg:gap-y-24">
          <h2 className={`max-w-[9em] ${display}`}><Rise text={planet.title} /></h2>
          <Globe className="w-64 max-w-full lg:w-full lg:self-center" />
          <div data-reveal="up" className="self-end">
            <p className="max-w-[23em] text-[clamp(1.3rem,1.45vw,1.7rem)] leading-snug font-light">{t(planet.lead)}</p>
            <p className="mt-4 max-w-[37rem] leading-relaxed">{t(planet.text)}</p>
          </div>
          <div data-reveal="up">
            <p className="flex items-end gap-5 text-[clamp(5rem,8.5vw,10rem)] leading-none font-extralight tracking-[-0.04em]">
              {t(planet.fact)}
              <svg viewBox="0 0 44 62" className="mb-[0.14em] w-9 shrink-0 lg:w-11" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M22 0v60M1 39l21 21 21-21" />
              </svg>
            </p>
            <p className="mt-7 max-w-sm text-xl leading-relaxed font-light">{t(planet.factText)}</p>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap grid gap-6 pt-16 pb-14 lg:grid-cols-[59.3fr_40.7fr] lg:gap-0 lg:pt-24 lg:pb-22">
          <h2 className="max-w-[11em] text-[clamp(2.25rem,3.75vw,4.5rem)] leading-[1.1] font-light tracking-[-0.02em]"><Rise text={promise.title} /></h2>
          <p data-reveal="up" className="max-w-[38rem] text-xl leading-relaxed font-light lg:pt-6">{t(promise.text)}</p>
        </div>
        {promise.items.map((item) => (
          <div key={item.title} className="border-t border-ink/40">
            <div data-reveal="up" className="wrap grid items-center gap-5 py-12 lg:grid-cols-[59.3fr_40.7fr] lg:gap-0 lg:py-22">
              <h3 className="flex items-center gap-5 text-[clamp(1.6rem,1.9vw,2.25rem)] font-light">{dot}{t(item.title)}</h3>
              <p className="max-w-[38rem] text-xl leading-relaxed font-light">{t(item.text)}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="border-t border-ink/40 py-16 lg:py-24">
        <div className="wrap">
          <h2 className="text-[clamp(2.25rem,3.75vw,4.5rem)] leading-[1.1] font-light tracking-[-0.02em]"><Rise text="We value" /></h2>
          <ul className="mt-10 gap-x-22 sm:columns-2 lg:mt-22">
            {values.map((v) => (
              <li key={v} data-reveal="up" className="flex break-inside-avoid items-center gap-5 border-b border-[#ded6c0] py-5 text-[clamp(1.6rem,2.5vw,3rem)] leading-tight font-light lg:gap-7 lg:py-[1.65rem]">
                {dot}{t(v)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SpaceGallery />

      <section className="wrap py-16 text-center lg:pt-20 lg:pb-32">
        <h2 className="text-[clamp(2.25rem,3.2vw,3.9rem)] leading-tight font-light tracking-[-0.02em]"><Rise text="Let’s work together" /></h2>
        <p data-reveal="up" className="mx-auto mt-6 max-w-4xl text-[clamp(1.3rem,1.8vw,2.1rem)] leading-snug font-light text-balance">
          {t("Bring the product and the idea. We'll make the box.")}
        </p>
        <Link data-reveal="up" href="/contact" className="btn mt-9 h-11 px-6">{t("Contact us")}</Link>
      </section>
    </main>
  );
}
