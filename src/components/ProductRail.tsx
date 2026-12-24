"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import Link from "@/components/Link";
import { useRef } from "react";
import { products } from "@/content/products";
import { Rise } from "./Rise";

const featured = products.filter((p) => p.featured);

export function ProductRail() {
  const t = useT();
  const rail = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => {
    const el = rail.current;
    const card = el?.firstElementChild;
    if (el && card) el.scrollBy({ left: dir * (getComputedStyle(el).direction === "rtl" ? -1 : 1) * (card.clientWidth + 18), behavior: "smooth" });
  };

  return (
    <section id="shop" className="py-20 lg:py-28">
      <div className="wrap flex items-end justify-between gap-6">
        <h2 className="h2"><Rise text="Choose a style" /></h2>
        <div className="flex items-center gap-2">
          <Link href="/shop" className="nav-link me-4 hidden sm:block">{t("Shop all products")}</Link>
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => move(dir)}
              aria-label={t(dir < 0 ? "Previous products" : "Next products")}
              className="grid size-12 place-items-center rounded-md border border-ink transition-colors hover:bg-ink hover:text-cream"
            >
              <svg viewBox="0 0 20 20" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                <path d={dir < 0 ? "M12 4l-6 6 6 6" : "M8 4l6 6-6 6"} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div className="wrap mt-10">
        <ul ref={rail} data-reveal="rail" className="rail -me-[var(--gutter)] flex snap-x gap-4.5 overflow-x-auto pe-[var(--gutter)]">
          {featured.map((p) => (
            <li key={p.slug} className="w-[78vw] max-w-[22.4rem] shrink-0 snap-start">
              <Link href={`/shop/${p.slug}`} className="group block">
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
                  <Image
                    src={p.image}
                    alt={t(p.name)}
                    fill
                    sizes="(min-width: 480px) 360px, 78vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-5 text-2xl font-light">{t(p.name)}</h3>
                <p className="mt-2 text-ink/70">{t(p.text)}</p>
                <span className="mt-4 inline-block border-b border-orange pb-0.5">{t("View product")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
