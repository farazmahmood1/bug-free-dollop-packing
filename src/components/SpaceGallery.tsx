"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import { space } from "@/content/company";
import { Rise } from "./Rise";
import { useRail } from "./useRail";

const two = (n: number) => String(n).padStart(2, "0");

export function SpaceGallery() {
  const t = useT();
  const { ref, index, atEnd, move } = useRail<HTMLUListElement>();

  return (
    <section aria-labelledby="space-title" className="overflow-hidden py-16 lg:py-24">
      <div className="wrap">
        <h2 id="space-title" className="text-[clamp(2rem,2.6vw,3.2rem)] leading-tight font-light tracking-[-0.02em]"><Rise text="Our space" /></h2>
        <ul
          ref={ref}
          data-reveal="rail"
          tabIndex={0}
          aria-label={t("Photos of our space")}
          className="rail relative mt-8 me-[calc(50%-50vw)] flex snap-x gap-4.5 overflow-x-auto pe-[calc(50vw-50%)] lg:mt-11 lg:gap-7"
        >
          {space.map((p) => (
            <li key={p.src} className="shrink-0 snap-start">
              <Image
                src={p.src}
                alt={t(p.alt)}
                width={p.width}
                height={p.height}
                sizes={p.width > p.height ? "(min-width: 1024px) 1050px, 86vw" : "(min-width: 1024px) 550px, 86vw"}
                className="h-[clamp(20rem,35.5vw,42.5rem)] w-auto max-w-[86vw] rounded-2xl bg-sand object-cover"
              />
            </li>
          ))}
        </ul>
        <div className="mt-8 flex items-center justify-end gap-3 lg:mt-12">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => move(dir)}
              disabled={dir < 0 ? index === 0 : atEnd}
              aria-label={t(dir < 0 ? "Previous photo" : "Next photo")}
              className={`grid size-11 place-items-center transition-opacity disabled:opacity-40 ${dir > 0 ? "order-3" : ""}`}
            >
              <svg viewBox="0 0 20 20" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                <path d={dir < 0 ? "M19 10H1.5M7 4.5 1.5 10 7 15.5" : "M1 10h17.5M13 4.5 18.5 10 13 15.5"} />
              </svg>
            </button>
          ))}
          <p aria-live="polite" className="order-2 min-w-14 text-center tabular-nums">{two(index + 1)}/{two(space.length)}</p>
        </div>
      </div>
    </section>
  );
}
