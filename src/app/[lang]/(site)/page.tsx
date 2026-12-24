import { getT } from "@/lib/words";
import Image from "next/image";
import Link from "@/components/Link";
import { CustomBand } from "@/components/CustomBand";
import { FaqList } from "@/components/FaqList";
import { Hero } from "@/components/Hero";
import { ProductRail } from "@/components/ProductRail";
import { Rise } from "@/components/Rise";
import { Sectors } from "@/components/Sectors";
import { Showcase } from "@/components/Showcase";
import { Standards } from "@/components/Standards";
import { faqGroup } from "@/content/faqs";
import { cups, industries, intro, mainButton, steps } from "@/content/site";

const office = [
  { src: "/images/office-8.jpg", span: "col-span-2 aspect-[3/2]" },
  { src: "/images/office-5.jpg", span: "aspect-[3/4] md:aspect-auto" },
  { src: "/images/office-3.jpg", span: "aspect-[3/4] md:aspect-auto" },
  { src: "/images/office-1.jpg", span: "aspect-[3/4] md:aspect-auto" },
  { src: "/images/office-7.jpg", span: "aspect-[3/4] md:aspect-auto" },
  { src: "/images/office-4.jpg", span: "col-span-2 aspect-[3/2]" },
];

export default async function Home() {
  const t = await getT();
  return (
    <main>
      <Hero />
      <Showcase />

      <div className="bg-cream"><ProductRail /></div>

      <Sectors />

      <section className="wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-24 lg:py-32">
        <div data-reveal="photo" className="drift relative aspect-square overflow-hidden rounded-2xl bg-sand">
          <Image src="/images/intro.jpg" alt={t("Hands holding a printed kraft mailer box")} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div>
          <h2 className="h2"><Rise text={intro.title} /></h2>
          <p data-reveal="up" className="mt-7 max-w-lg text-lg text-ink/75">{t(intro.text)}</p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:mt-14">
            {intro.facts.map((f) => (
              <div key={f.text} data-reveal="up" className="flex flex-col-reverse justify-end border-t border-ink/25 pt-4">
                <dt className="mt-1 max-w-52 text-ink/75">{t(f.text)}</dt>
                <dd className="text-[clamp(2rem,2.6vw,3.2rem)] leading-tight font-light tracking-[-0.02em]"><bdi>{t(f.figure)}</bdi></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="how-it-works" className="bg-sand">
        <div className="wrap grid gap-12 py-20 lg:grid-cols-2 lg:gap-24 lg:py-28">
          <div>
            <h2 className="h2"><Rise text="Three steps to your own box" /></h2>
            <ol className="mt-12 border-t border-ink/20">
              {steps.map((s, n) => (
                <li key={s.title} data-reveal="up" className="flex gap-7 border-b border-ink/20 py-7">
                  <span className="w-8 shrink-0 text-4xl font-light" aria-hidden>{n + 1}</span>
                  <div>
                    <h3 className="text-2xl font-light">{t(s.title)}</h3>
                    <p className="mt-2 text-ink/75">{t(s.text)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div data-reveal="up" className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href={mainButton.href} className="btn h-13 px-7">{t(mainButton.label)}</Link>
              <Link href="/contact" className="underline underline-offset-4 hover:decoration-orange">{t("Or ask us for a quote")}</Link>
            </div>
          </div>
          <div data-reveal="photo" className="drift relative min-h-96 overflow-hidden rounded-2xl">
            <Image src="/images/steps.jpg" alt={t("A printed mailer box opened flat beside a closed one")} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section id="industries" className="wrap py-20 lg:py-28">
        <h2 className="h2 max-w-2xl"><Rise text="Also made for" /></h2>
        <ul className="mt-12 grid gap-4.5 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((i) => (
            <li key={i.name} data-reveal="card" className="relative aspect-square overflow-hidden sm:aspect-[4/5] rounded-2xl bg-sand">
              <Image src={i.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              <div className="absolute inset-x-3 bottom-3 rounded-xl bg-cream/85 p-4 backdrop-blur-xl sm:p-5">
                <h3 className="text-2xl font-light">{t(i.name)}</h3>
                <p className="mt-1 text-ink/75">{t(i.text)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="cups" className="bg-cream">
        <div className="grid lg:grid-cols-[2fr_3fr]">
          <div className="drift relative min-h-[28rem] overflow-hidden">
            <Image src={cups.image} alt={t("Two cups of iced coffee on white blocks")} fill sizes="(min-width: 1024px) 90vh, 100vw" className="object-cover object-[72%_50%]" />
          </div>
          <div className="px-[var(--gutter)] py-20 lg:py-28 lg:ps-20">
            <h2 className="h2"><Rise text={cups.title} /></h2>
            <p data-reveal="up" className="mt-6 max-w-md text-lg text-ink/75">{t(cups.text)}</p>
            <ul className="mt-12 grid grid-cols-3 gap-2.5 sm:gap-4.5">
              {cups.items.map((f) => (
                <li key={f.name} data-reveal="card">
                  <Link href={f.href} className="group block h-full rounded-2xl bg-sand p-3 sm:p-5">
                    {/* Multiply lets the card colour show through photos that have a plain light background. */}
                    <Image src={f.image} alt="" width={400} height={400} className="mx-auto aspect-square w-full max-w-60 object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]" />
                    <h3 className="mt-3 leading-snug font-light sm:text-xl">{t(f.name)}</h3>
                  </Link>
                </li>
              ))}
            </ul>
            <Link data-reveal="up" href="/shop?category=cups" className="btn mt-10 h-13 px-7">{t("See all cups")}</Link>
          </div>
        </div>
      </section>

      <Standards />

      <section id="company" className="bg-cream py-20 lg:py-28">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="h2 max-w-2xl"><Rise text="Inside The Package House" /></h2>
            <Link href="/company" className="btn h-13 px-7">{t("About us")}</Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4.5">
            {office.map((o) => (
              <div key={o.src} data-reveal="photo" className={`relative overflow-hidden rounded-2xl bg-sand ${o.span}`}>
                <Image src={o.src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 lg:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="max-w-[9em] text-[clamp(1.9rem,2vw,2.5rem)] leading-tight font-light"><Rise text="Frequently asked questions" /></h2>
            <Link href="/faq" className="btn mt-7 h-10 px-5">{t("View all")}</Link>
          </div>
          <FaqList items={faqGroup("general")} />
        </div>
      </section>

      <CustomBand />
    </main>
  );
}
