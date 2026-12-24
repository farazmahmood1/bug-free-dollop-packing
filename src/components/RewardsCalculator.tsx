"use client";

import { useT } from "@/components/Lang";
import Link from "@/components/Link";
import { useState } from "react";
import { rewards } from "@/content/resources";

const { min, max, step, start } = rewards.slider;
const rupees = (n: number) => `Rs ${n.toLocaleString("en-US")}`;

export function RewardsCalculator() {
  const t = useT();
  const [spend, setSpend] = useState(start);
  const share = (spend - min) / (max - min);
  const cashback = Math.round((spend * rewards.rate) / 100);

  return (
    <div className="wrap grid gap-12 lg:grid-cols-[51fr_49fr] lg:gap-0">
      <div>
        <h2 className="text-[clamp(2.1rem,3.25vw,3.9rem)] leading-[1.15] font-light tracking-[-0.02em]">{t(rewards.title)}</h2>
        <label htmlFor="spend" className="mt-7 block max-w-[13em] text-[clamp(1.5rem,1.85vw,2.2rem)] leading-[1.3] font-light">{t(rewards.question)}</label>
        <div className="relative mt-8 h-11 max-w-[29.5rem]">
          <input
            id="spend"
            type="range"
            min={min}
            max={max}
            step={step}
            value={spend}
            aria-valuetext={t(`${rupees(spend)} a month`)}
            onChange={(e) => setSpend(Number(e.target.value))}
            className="peer absolute inset-0 z-10 size-full cursor-grab opacity-0 active:cursor-grabbing"
          />
          <div aria-hidden className="absolute inset-x-0 top-1/2 h-3.5 -translate-y-1/2 overflow-hidden rounded-sm bg-ink/10">
            <div className="h-full bg-[#6f7d6f]" style={{ width: `${share * 100}%` }} />
          </div>
          <output
            htmlFor="spend"
            className="absolute top-1/2 grid h-9 w-30 -translate-y-1/2 place-items-center rounded-md bg-[#5f6d60] font-semibold text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-orange"
            style={{ left: `calc(${share} * (100% - 7.5rem))` }}
          >
            {rupees(spend)}
          </output>
        </div>
        <Link href="/waitlist?for=rewards" className="btn mt-7 h-11 px-6">{t(rewards.open ? "Get rewards" : "Join the waitlist")}</Link>
      </div>

      <div>
        <div className="flex h-[24rem] flex-col overflow-hidden rounded-lg bg-[#dfd9c7] lg:h-[29.7rem]">
          <div className="p-6.5">
            <p>{t(rewards.open ? "With The Package House" : "Example")}</p>
            <p aria-live="polite" className="mt-1 text-[clamp(2rem,2.4vw,2.9rem)] font-light tabular-nums">{rupees(cashback)}</p>
          </div>
          <div className="mt-auto flex items-end bg-[#1e1e1c] p-6.5 text-xl text-white transition-[height] duration-300" style={{ height: `${22 + share * 42}%` }}>
            {t("Cashback for the month")}
          </div>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-ink/75">{t(rewards.note)}</p>
      </div>
    </div>
  );
}
