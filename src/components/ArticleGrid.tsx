"use client";

import { useT } from "@/components/Lang";
import { useState } from "react";
import type { Article } from "@/content/articles";
import { ArticleCard } from "./ArticleCard";
import { Rise } from "./Rise";

export function ArticleGrid({ articles }: { articles: Article[] }) {
  const t = useT();
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(articles.map((a) => a.category))];
  const shown = articles.filter((a) => category === "All" || a.category === category);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h2 className="text-[clamp(2rem,2.55vw,3.05rem)] leading-tight font-light tracking-[-0.02em]"><Rise text="More articles" /></h2>
        <div className="relative">
          <label htmlFor="category" className="pointer-events-none absolute top-1/2 start-4 -translate-y-1/2">{t("Category:")}</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 w-64 appearance-none rounded-md border border-ink/40 bg-transparent pe-10 ps-25 transition-colors hover:border-ink">
            {categories.map((c) => <option key={c} className="bg-ivory">{t(c)}</option>)}
          </select>
          <svg viewBox="0 0 20 20" className="pointer-events-none absolute top-1/2 end-3 size-5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </div>
      </div>
      <ul className="mt-10 grid gap-x-6.5 gap-y-14 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
        {shown.map((a) => <li key={a.slug} data-reveal="card"><ArticleCard article={a} /></li>)}
      </ul>
    </>
  );
}
