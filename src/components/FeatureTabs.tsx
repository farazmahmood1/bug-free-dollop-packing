"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import { useId, useState } from "react";
import type { Feature } from "@/content/resources";
import { Rise } from "./Rise";

const icons: Record<string, string> = {
  ruler: "M4 15 15 4l5 5L9 20zM8 11l2 2M11 8l2 2M14 5l2 2",
  print: "M6 9V3.5h12V9M6 17H3.5V9h17v8H18M6 14h12v6.5H6zM9 17h6",
  check: "M6 3.5h9l4 4v13H6zM15 3.5v4h4M9 14l2.5 2.5L16 11.5",
  layers: "m12 3.5 9 4.5-9 4.5L3 8zM3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5",
  shine: "M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8zM18 3.5v4M16 5.5h4M18.5 16v4M16.5 18h4",
  fit: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8h8v8H8z",
  lock: "M3 9.5 6 4h12l3 5.5V20H3zM3 9.5h18M9 9.5V14h6V9.5",
  flat: "M3 17h18M3 20.5h18M3 13.5h18M12 3v7M8.5 7 12 10.5 15.5 7",
  sticker: "M12 3.5a8.5 8.5 0 1 0 8.5 8.5zM12 3.5V12h8.5",
};

function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <path d={icons[name]} />
    </svg>
  );
}

const panel = (first: boolean) => `col-start-1 row-start-1 transition-opacity duration-500 ${first ? "opacity-100" : "invisible opacity-0"}`;

/** Photo and text that move on by themselves. Pauses under the pointer, and stops once a tab is chosen. */
export function FeatureTabs({ title, text, items, dark }: { title: string; text?: string; items: Feature[]; dark?: boolean }) {
  const t = useT();
  const [current, setCurrent] = useState(0);
  const [auto, setAuto] = useState(true);
  const id = useId();

  const choose = (i: number) => {
    setAuto(false);
    setCurrent(i);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const step = flip * ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] ?? 0);
    if (!step) return;
    e.preventDefault();
    const next = (current + step + items.length) % items.length;
    choose(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <section className={`py-16 lg:py-24 ${dark ? "bg-[#1e1e1c] text-white" : "bg-cream"}`}>
      <div className="feature-tabs wrap">
        <div className="grid gap-5 lg:grid-cols-[1fr_41.5%] lg:items-end">
          <h2 className="text-[clamp(2.1rem,3.25vw,3.9rem)] leading-[1.15] font-light tracking-[-0.02em]"><Rise text={title} /></h2>
          {text && <p data-reveal="up" className="max-w-2xl text-xl leading-snug font-light">{t(text)}</p>}
        </div>

        <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[49fr_51fr] lg:gap-11">
          <div className="grid">
            {items.map((f, i) => (
              <div key={f.name} className={`relative aspect-square overflow-hidden rounded-2xl bg-sand ${panel(i === current)}`}>
                <Image src={f.image} alt="" fill sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" />
              </div>
            ))}
          </div>
          <div className={`grid lg:border-s lg:ps-9 ${dark ? "border-white/40" : "border-ink/40"}`}>
            {items.map((f, i) => (
              <div key={f.name} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} className={`flex flex-col ${panel(i === current)}`}>
                <Icon name={f.icon} className="size-13" />
                <h3 className="mt-8 max-w-[14em] text-[clamp(1.9rem,3.1vw,3.75rem)] leading-[1.2] font-light tracking-[-0.02em] lg:mt-auto">{t(f.name)}</h3>
                <p className="mt-5 max-w-[41rem] leading-relaxed lg:min-h-[5.5rem]">{t(f.text)}</p>
              </div>
            ))}
          </div>
        </div>

        <div role="tablist" aria-label={t(title)} onKeyDown={onKeyDown} className="mt-9 grid sm:auto-cols-fr sm:grid-flow-col">
          {items.map((f, i) => (
            <button
              key={f.name}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === current}
              aria-controls={`${id}-panel-${i}`}
              tabIndex={i === current ? 0 : -1}
              onClick={() => choose(i)}
              className={`relative flex items-center gap-3 border-t py-4 text-start transition-opacity sm:flex-col sm:items-start sm:px-2 lg:flex-row lg:items-center lg:justify-center lg:py-7 ${
                dark ? "border-white/35" : "border-ink/35"
              } ${i === current ? "" : "opacity-65 hover:opacity-100"}`}
            >
              {i === current && (
                <span
                  key={String(auto)}
                  aria-hidden
                  onAnimationEnd={() => setCurrent((current + 1) % items.length)}
                  className={`absolute inset-x-0 -top-px h-0.5 origin-left bg-current rtl:origin-right ${auto ? "tab-progress" : ""}`}
                />
              )}
              <Icon name={f.icon} className="size-9 shrink-0" />
              <span className="leading-snug">{t(f.name)}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
