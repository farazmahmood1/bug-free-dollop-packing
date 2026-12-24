"use client";

import { useT } from "@/components/Lang";
import { useEffect, useState } from "react";

/** List of sections beside a long page. Marks the one being read. `children` are the sections. */
export function SectionNav({ label, sections, children }: { label: string; sections: { id: string; name: string }[]; children: React.ReactNode }) {
  const t = useT();
  const [current, setCurrent] = useState(sections[0].id);

  useEffect(() => {
    const update = () => {
      const found = sections.map((s) => document.getElementById(s.id)!);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = found.findLast((s) => s.getBoundingClientRect().top < window.innerHeight * 0.4);
      setCurrent((atEnd ? found.at(-1)! : (passed ?? found[0])).id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [sections]);

  return (
    <div className="wrap grid gap-10 lg:grid-cols-[15.3%_57.6%] lg:gap-[1.8%]">
      <nav aria-label={t(label)} className="min-w-0">
        <ul className="rail -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:sticky lg:top-28 lg:mx-0 lg:max-h-[calc(100svh-8rem)] lg:flex-col lg:gap-1 lg:overflow-y-auto lg:px-0">
          {sections.map((s) => (
            <li key={s.id} className="shrink-0">
              <a
                href={`#${s.id}`}
                aria-current={s.id === current ? "true" : undefined}
                className={`flex h-12 items-center rounded-md border border-ink/20 px-4 leading-snug whitespace-nowrap transition-colors -outline-offset-2 lg:h-auto lg:min-h-13 lg:rounded-none lg:border-0 lg:border-s-2 lg:py-2.5 lg:whitespace-normal ${
                  s.id === current ? "bg-cream font-semibold lg:border-ink lg:bg-[#efeadb]" : "hover:bg-cream lg:border-transparent"
                }`}
              >
                {t(s.name)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0 space-y-14 lg:space-y-16">{children}</div>
    </div>
  );
}
