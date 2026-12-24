"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import Link from "@/components/Link";
import { useEffect, useRef } from "react";
import type { Solution } from "@/content/solutions";
import { ArrowUpRight } from "./icons-arrow";
import { Marquee } from "./Marquee";
import { Rise } from "./Rise";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/**
 * On large screens the text stays put while the photo scrolls over it, and the product travels
 * to the middle of the coloured section (styles: .sol-* in globals.css). On phones, and when
 * the visitor prefers reduced motion, it is a normal page with the same content.
 */
export function SolutionHero({ solution: s }: { solution: Solution }) {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const rtl = getComputedStyle(el).direction === "rtl";
    const update = () => {
      frame = 0;
      const w = document.documentElement.clientWidth;
      const h = window.innerHeight;
      const t = clamp(window.scrollY / (el.offsetHeight - h));
      const turn = 0.72; // the product is at the left edge here
      const a = ease(clamp(t / turn));
      const b = ease(clamp((t - turn) / (1 - turn)));
      const across = mix(mix(0.785, 0.2, a), 0.5, b);
      const x = (rtl ? 1 - across : across) * w; // in Urdu the title is on the right, so it travels the other way
      const y = (mix(mix(0.31, 0.42, a), 0.5, b) + 0.14 * Math.sin(Math.PI * a) * (1 - b)) * h;
      el.style.setProperty("--x", `${x}px`);
      el.style.setProperty("--y", `${y}px`);
      el.style.setProperty("--scale", String(mix(0.5, 1, b)));
      // the text drifts up, clear of the product
      el.style.setProperty("--lift", `${-0.55 * Math.max(0, window.scrollY - h * 0.25)}px`);
      el.style.setProperty("--grow", String(clamp(window.scrollY / (h * 0.3))));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  const lines = (
    <>
      <p className="max-w-[12em] text-[clamp(2rem,3.4vw,4.2rem)] leading-[1.2] font-light tracking-[-0.02em]">{t(s.headline)}</p>
      <p className="max-w-md text-lg lg:text-[clamp(1.0625rem,1.15vw,1.35rem)]">{t(s.intro)}</p>
    </>
  );

  return (
    <div ref={root} className="relative bg-ivory">
      <div className="sol-intro pt-28 pb-12 lg:pt-[9.4rem] text-forest">
        <div className="sol-title">
          <h1 className="wrap text-[clamp(3.25rem,min(8.6vw,19svh),11rem)] leading-none font-light tracking-[-0.035em]"><Rise now text={s.name} /></h1>
        </div>
        <Image src={s.cutout} alt="" width={1000} height={1000} loading="eager" className="sol-static mx-auto w-4/5 max-w-sm" />
        <div className="sol-lines"><div className="wrap flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">{lines}</div></div>
      </div>

      <div className="sol-photo relative mx-3 h-[34rem] overflow-hidden rounded-2xl bg-ink text-white">
        <Image src={s.hero} alt="" fill loading="eager" sizes="(min-width: 1024px) 130vw, 160vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/30" />
        <Link href="/contact" className="sol-strip marquee-group absolute inset-x-0 top-[8%] block border-t border-white/80 pt-8 -outline-offset-4">
          <span className="marquee text-[clamp(1.75rem,2.7vw,3.4rem)] leading-tight font-light">
            {[0, 1, 2, 3, 4, 5].map((copy) => (
              <span key={copy} aria-hidden={copy > 0} className="flex shrink-0 items-center gap-[0.8em] pe-[0.8em] whitespace-nowrap">
                {t("Need a price? Ask us now")}
                <ArrowUpRight className="size-[0.95em]" />
              </span>
            ))}
          </span>
        </Link>
        <div aria-hidden className="sol-lines sol-copy"><div className="wrap flex items-end justify-between">{lines}</div></div>
      </div>

      <div className="sol-order wrap">
        <Link
          href="/contact"
          className="flex w-full items-center justify-between rounded-2xl bg-ink/35 px-6 py-6 text-[clamp(1.5rem,1.9vw,2.25rem)] font-light text-white backdrop-blur-2xl transition-colors hover:bg-ink/60 lg:ms-auto lg:w-[32%] lg:min-w-80"
        >
          {t("Get a price")}
          <ArrowUpRight className="size-7" />
        </Link>
      </div>

      <div className="sol-track"><div className="sol-stage">
        <Image src={s.cutout} alt="" width={1400} height={1400} loading="eager" sizes="42vw" className="sol-product" />
      </div></div>

      <section
        aria-label={t("Who we pack for")}
        style={{ backgroundColor: s.color }}
        className="sol-color marquee-group relative mt-3 flex h-[30rem] items-center overflow-hidden"
      >
        <Image src={s.cutout} alt="" width={1400} height={1400} sizes="110vw" className="sol-static absolute top-1/2 left-1/2 w-[110vw] max-w-2xl -translate-1/2" />
      </section>
      <div className="sol-words marquee-group">
        <div className="w-full space-y-[0.45em] text-[clamp(2.25rem,3.7vw,4.75rem)] leading-[1.3] font-light tracking-[-0.02em]">
          <Marquee words={s.rows[0]} />
          <Marquee words={s.rows[1]} reverse />
        </div>
      </div>
    </div>
  );
}
