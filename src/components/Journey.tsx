"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import { journey } from "@/content/company";
import { Rise } from "./Rise";
import { useRail } from "./useRail";

const tones = { dark: "bg-[#1e1e1c] text-white", tan: "bg-[#b9ae97] text-ink" };

export function Journey() {
  const t = useT();
  const { ref, index, goTo } = useRail<HTMLOListElement>();

  return (
    <section aria-labelledby="journey-title" className="overflow-hidden py-16 lg:py-24">
      <div className="wrap">
        <h2 id="journey-title" className="text-[clamp(2rem,2.6vw,3.2rem)] leading-tight font-light tracking-[-0.02em]"><Rise text={journey.title} /></h2>
        <ol
          ref={ref}
          data-reveal="up"
          tabIndex={0}
          aria-label={t(journey.title)}
          className="rail relative mt-8 me-[calc(50%-50vw)] flex snap-x gap-4.5 overflow-x-auto pe-[calc(50vw-50%)] lg:mt-10 lg:gap-12"
        >
          {journey.steps.map((s) => (
            <li
              key={s.label}
              className={`grid w-[84vw] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[34rem] md:h-[34.75rem] md:w-[min(61.75rem,78vw)] md:grid-cols-2 ${tones[s.tone]}`}
            >
              <div className="relative aspect-[4/3] bg-black md:aspect-auto">
                <Image src={s.image} alt="" fill sizes="(min-width: 768px) 660px, 84vw" className="object-cover object-bottom" />
              </div>
              <div className="flex flex-col p-6 md:p-9">
                <p className="text-[clamp(3rem,5vw,6rem)] leading-none font-extralight tracking-[-0.02em]">{t(s.label)}</p>
                <h3 className="mt-10 text-[clamp(1.5rem,1.9vw,2.25rem)] leading-tight font-light text-balance md:mt-auto">{t(s.title)}</h3>
                <p className="mt-4 md:mt-6 md:min-h-[5.2rem]">{t(s.text)}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex lg:mt-11">
          {journey.steps.map((s, i) => (
            <div key={s.label} className={`flex items-end ${i < journey.steps.length - 1 ? "flex-1" : ""}`}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={t("Show step {step}: {name}", { step: i + 1, name: t(s.label) })}
                aria-current={i === index ? "step" : undefined}
                className={`flex flex-col items-center gap-3 rounded-sm py-1 text-sm transition-colors hover:text-ink sm:text-lg lg:text-2xl lg:font-light ${
                  i === index ? "text-ink" : "text-ink/60"
                }`}
              >
                {t(s.label)}
                <span aria-hidden className="size-3 rounded-[0.25rem] bg-current" />
              </button>
              {i < journey.steps.length - 1 && <span aria-hidden className="mx-2 mb-2.5 h-px flex-1 bg-ink/40" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
