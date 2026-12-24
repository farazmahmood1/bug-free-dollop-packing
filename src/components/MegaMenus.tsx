"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import Link from "@/components/Link";
import { useState } from "react";
import { groups } from "@/content/products";
import { resources } from "@/content/resources";
import { solutions } from "@/content/solutions";

const line = "mt-auto block border-t pt-6 text-[clamp(1.25rem,1.4vw,1.6rem)] font-light after:absolute after:inset-0";
const card = "relative flex min-h-[clamp(24rem,58svh,29.8rem)] flex-col overflow-hidden rounded-2xl p-6.5";
const title = "relative text-[clamp(1.5rem,1.9vw,2.25rem)] leading-tight font-light";

function SpecificCard() {
  const t = useT();
  return (
    <div className={`${card} bg-cream`}>
      <Image src="/images/cut-rigid.webp" alt="" width={600} height={600} className="absolute end-[-22%] bottom-[-2%] w-[92%] max-w-none" />
      <p className={title}>{t("Looking for something specific?")}</p>
      <p className="relative mt-4">{t("We can make packaging to fit your product.")}</p>
      <Link href="/#custom" className={`${line} border-ink/50`}>{t("Explore")}</Link>
    </div>
  );
}

/** The large panel under "Shop" in the header. */
export function ShopMenu() {
  const t = useT();
  return (
    <div className="wrap grid grid-cols-[2fr_1fr_1fr] gap-9 py-11">
      <div className="flex flex-col">
        <ul className="space-y-2.5 text-[clamp(1.35rem,1.45vw,1.7rem)] font-light">
          {groups.map((g) => (
            <li key={g.id}><Link href={`/shop?category=${g.id}`} className="nav-link">{t(g.name)}</Link></li>
          ))}
        </ul>
        <Link href="/shop" className="mt-auto border-t border-ink/50 pt-4 text-[clamp(2rem,2.6vw,3.1rem)] font-light tracking-[-0.02em] hover:underline hover:decoration-orange hover:decoration-2 hover:underline-offset-8">
          {t("Shop all products")}
        </Link>
      </div>
      <SpecificCard />
      <div className={`${card} bg-forest text-white`}>
        <p className={title}>{t("Want to feel the board before you order?")}</p>
        <Link href="/contact?for=sample" className={`${line} border-white/50`}>{t("Ask for a sample")}</Link>
      </div>
    </div>
  );
}

/** The large panel under "Packaging solutions" in the header. */
export function SolutionsMenu() {
  const t = useT();
  return (
    <div className="wrap grid grid-cols-4 gap-6.5 py-11">
      {solutions.map((s) => (
        <div key={s.slug} className={`${card} group bg-ink text-white`}>
          <Image src={s.card} alt="" fill sizes="25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
          <div className="absolute inset-0 bg-black/35" />
          <p className={title}>{t(s.name)}</p>
          <Link href={`/solutions/${s.slug}`} aria-label={`${t("Explore")}: ${t(s.name)}`} className={`${line} relative border-white/70 after:-inset-x-6.5 after:-top-[60rem] after:-bottom-6.5`}>
            {t("Explore")}
          </Link>
        </div>
      ))}
      <SpecificCard />
    </div>
  );
}

/** The large panel under "Resources" in the header. The photo follows the link you point at. */
export function ResourcesMenu() {
  const t = useT();
  const [current, setCurrent] = useState(0);
  return (
    <div className="wrap grid grid-cols-2 gap-6.5 py-11">
      <ul>
        {resources.map((r, i) => (
          <li key={r.href}>
            <Link
              href={r.href}
              onMouseEnter={() => setCurrent(i)}
              onFocus={() => setCurrent(i)}
              className="inline-block py-1.5 text-[clamp(2rem,2.55vw,3.05rem)] leading-[1.2] font-light tracking-[-0.02em] decoration-orange decoration-2 underline-offset-8 hover:underline"
            >
              {t(r.name)}
            </Link>
          </li>
        ))}
      </ul>
      <div className="relative aspect-[1.55] max-h-[62svh] w-full overflow-hidden rounded-lg bg-ink">
        {resources.map((r, i) => (
          <Image key={r.href} src={r.image} alt="" fill sizes="50vw" className={`object-cover transition-opacity duration-500 ${i === current ? "opacity-100" : "opacity-0"}`} />
        ))}
      </div>
    </div>
  );
}
