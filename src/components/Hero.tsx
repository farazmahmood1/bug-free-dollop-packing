import { direction } from "@/lib/lang";
import { getLang, getT } from "@/lib/words";
import Link from "@/components/Link";
import { categories, hero, mainButton } from "@/content/site";
import { Rise } from "./Rise";

export async function Hero() {
  const t = await getT();
  const left = direction(await getLang()) === "rtl"; // Urdu text starts on the right, so the box moves to the left
  return (
    <section className="hero relative flex min-h-[max(100svh,26rem+96vw)] md:min-h-[max(100svh,38rem)] flex-col overflow-hidden bg-sand">
      <picture>
        <source media="(min-width: 768px)" srcSet={`/images/hero-box-desktop${left ? "-left" : ""}.jpg`} />
        <img
          src="/images/hero-box-mobile.jpg"
          alt=""
          fetchPriority="high"
          className="hero-photo absolute inset-0 size-full object-cover object-bottom md:object-right-bottom md:rtl:object-left-bottom"
        />
      </picture>
      <div className="wrap relative flex flex-1 flex-col justify-between gap-10 pt-28 pb-6 lg:pt-[9.4rem] lg:pb-11">
        <div>
          <h1 className="max-w-[8.4em] text-[clamp(2.6rem,min(5vw,10svh),6rem)] leading-[1.08] font-light tracking-[-0.03em]">
            <Rise now text={hero.title} />
          </h1>
          <div className="up-now mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-8">
            <Link href={mainButton.href} className="btn h-13 px-7">{t(mainButton.label)}</Link>
            <p className="basis-full text-ink/80 sm:basis-auto">{t(hero.text)}</p>
          </div>
        </div>
        <ul className="grid grid-cols-3 gap-2.5 md:flex md:gap-4.5">
          {categories.map((c, i) => (
            <li key={c.name}>
              <Link
                href={c.href}
                style={{ "--i": i } as React.CSSProperties}
                className="hero-card group relative grid aspect-square place-items-center overflow-hidden rounded-2xl border border-ink/10 bg-white/45 backdrop-blur-2xl md:size-[clamp(11rem,min(18.7vw,37svh),22.4rem)] lg:size-[clamp(14.5rem,min(18.7vw,37svh),22.4rem)]"
              >
                <span className="px-2 text-center text-base transition-opacity duration-300 md:text-[clamp(1.4rem,1.9vw,2.2rem)] md:font-light lg:group-hover:opacity-0 lg:group-focus-visible:opacity-0">
                  {t(c.name)}
                </span>
                {/* Hover panel: large screens only, phone cards are too small for the text */}
                <span className="absolute inset-0 hidden flex-col justify-between bg-[#fffdf6] p-[clamp(1.1rem,1.4vw,1.7rem)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 lg:flex">
                  <span className="text-[clamp(0.95rem,0.9vw,1.0625rem)] leading-[1.55]">{t(c.text)}</span>
                  <span className="flex items-center justify-between border-t border-ink pt-[clamp(0.8rem,1.1vw,1.25rem)]">
                    {t("Tell me more")}
                    <svg viewBox="0 0 20 20" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                      <path d="M2.5 10h15M12.5 5l5 5-5 5" />
                    </svg>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
