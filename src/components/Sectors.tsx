"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import Link from "@/components/Link";
import { useState } from "react";
import { solutions } from "@/content/solutions";

export function Sectors() {
  const t = useT();
  const [active, setActive] = useState(0);

  return (
    <section
      id="sectors"
      aria-label={t("Packaging by type of business")}
      className="sectors relative isolate flex min-h-[44rem] items-center overflow-hidden bg-ink py-20 lg:min-h-[max(100svh,38rem)]"
    >
      {solutions.map((s, i) => (
        <Image
          key={s.name}
          src={s.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 100vw, 150vw"
          className={`-z-10 object-cover transition-opacity duration-700 ${i === active ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 -z-10 bg-black/30" />

      <ul className="wrap flex flex-col justify-center gap-3 lg:h-[var(--card-open)] lg:flex-row lg:items-center lg:gap-6.5">
        {solutions.map((s, i) => {
          const open = i === active;
          return (
            <li
              key={s.name}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              className={`relative w-full shrink-0 overflow-hidden rounded-2xl backdrop-blur-2xl transition-[width,height,background-color] duration-500 ease-out ${
                open
                  ? "h-88 bg-[#fffdf6] lg:size-[var(--card-open)]"
                  : "h-24 bg-[#77726a]/55 lg:size-[var(--card)]"
              }`}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setActive(i)}
                className={`absolute inset-0 grid place-items-center rounded-2xl px-3 text-[clamp(1.5rem,1.9vw,2.2rem)] font-light text-white transition-opacity duration-200 focus-visible:-outline-offset-4 ${
                  open ? "opacity-0 focus-visible:opacity-100" : "delay-200"
                }`}
              >
                {t(s.name)}
              </button>
              {/* Fixed to the open size, so the text does not re-wrap while the card grows */}
              <div
                inert={!open}
                className={`absolute top-0 start-0 flex h-88 w-full flex-col p-6 transition-opacity lg:size-[var(--card-open)] lg:p-[clamp(1.25rem,1.4vw,1.7rem)] ${
                  open ? "opacity-100 delay-200 duration-300" : "opacity-0 duration-100"
                }`}
              >
                <h3 className="text-[clamp(1.9rem,2.5vw,3rem)] leading-tight font-light tracking-[-0.02em]">{t(s.name)}</h3>
                <p className="mt-4 text-[clamp(1.0625rem,1.12vw,1.35rem)] leading-[1.45]">{t(s.text)}</p>
                <Link
                  href={`/solutions/${s.slug}`}
                  className="mt-auto flex items-center justify-between border-t border-ink pt-5 text-[clamp(1.125rem,1.35vw,1.6rem)] after:absolute after:inset-0"
                >
                  {t("Tell me more")}
                  <svg viewBox="0 0 20 20" className="size-7 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
                    <path d="M1.5 10h17M12.5 4l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
