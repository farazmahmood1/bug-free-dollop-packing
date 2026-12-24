"use client";

import { useT } from "@/components/Lang";
import Link from "@/components/Link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { groups, products, type Product } from "@/content/products";
import { ProductCard } from "./ProductCard";

const facets = [
  { key: "use", title: "Good for", values: (p: Product) => p.uses },
  { key: "type", title: "Type", values: (p: Product) => [p.type] },
  { key: "material", title: "Material", values: (p: Product) => p.materials },
];
type Picked = Record<string, string[]>;

const matches = (p: Product, picked: Picked, skip?: string) =>
  facets.every((f) => f.key === skip || !picked[f.key]?.length || f.values(p).some((v) => picked[f.key].includes(v)));

/** Reads the category from the address, so /shop?category=boxes can be linked to. */
export function ShopFromUrl() {
  const category = useSearchParams().get("category") ?? "all";
  return <ShopBrowser key={category} category={category} />;
}

export function ShopBrowser({ category }: { category: string }) {
  const t = useT();
  const group = groups.find((g) => g.id === category);
  const [picked, setPicked] = useState<Picked>({});
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [sort, setSort] = useState("featured");
  // null = the default: open on large screens, closed on phones
  const [filters, setFilters] = useState<boolean | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const inGroup = products.filter(
    (p) => (!group || p.group === group.id) && (!q || [p.name, p.type, ...p.materials, ...p.uses].flatMap((word) => [word, t(word)]).join(" ").toLowerCase().includes(q)),
  );
  const shown = inGroup.filter((p) => matches(p, picked));
  if (sort !== "featured") shown.sort((a, b) => t(a.name).localeCompare(t(b.name)) * (sort === "az" ? 1 : -1));

  const toggle = (key: string, value: string) =>
    setPicked((prev) => {
      const now = prev[key] ?? [];
      return { ...prev, [key]: now.includes(value) ? now.filter((v) => v !== value) : [...now, value] };
    });
  const clear = () => {
    setPicked({});
    setQuery("");
  };

  const panel = filters === null ? "hidden lg:block" : filters ? "block" : "hidden";
  const wide = filters === false ? "lg:grid-cols-4" : "lg:grid-cols-3 xl:grid-cols-4";

  return (
    <div className="wrap">
      <div className="flex min-h-16 items-center justify-between gap-6">
        <h1 className="text-[clamp(2.4rem,3.4vw,4.2rem)] leading-tight font-light tracking-[-0.025em]">
          {t(group ? group.name : "Shop all products")}
        </h1>
        <div className="flex items-center gap-3">
          {searching && (
            <input
              ref={input}
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={t("Search products")}
              placeholder={t("Search")}
              className="w-32 border-b border-ink bg-transparent py-2 text-lg outline-none sm:w-64"
            />
          )}
          <button
            type="button"
            aria-label={t(searching ? "Close search" : "Search products")}
            onClick={() => {
              if (searching) setQuery("");
              setSearching(!searching);
            }}
            className="grid size-14 shrink-0 place-items-center"
          >
            <svg viewBox="0 0 44 44" className="size-10" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              {searching ? <path d="M10 10l24 24M34 10 10 34" /> : <path d="M28.5 28.5 41 41M17 31a14 14 0 1 0 0-28 14 14 0 0 0 0 28z" />}
            </svg>
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-[1fr_auto] items-center gap-x-7 gap-y-5 lg:mt-12 lg:grid-cols-[18.5rem_1fr_auto]">
        <button
          type="button"
          aria-controls="shop-filters"
          aria-expanded={filters ?? undefined}
          onClick={() => setFilters(filters === null ? !window.matchMedia("(min-width: 64rem)").matches : !filters)}
          className="flex items-center gap-3 font-medium"
        >
          <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M0 4h11M15 4h5M13 1.500v5M0 10h4M8 10h12M6 7.500v5M0 16h11M15 16h5M13 13.500v5" />
          </svg>
          {filters === null ? (
            <>
              <span className="lg:hidden">{t("Show filters")}</span>
              <span className="hidden lg:inline">{t("Hide filters")}</span>
            </>
          ) : filters ? "Hide filters" : "Show filters"}
        </button>
        <nav
          aria-label={t("Product categories")}
          className="rail order-last col-span-2 -mx-[var(--gutter)] flex gap-7 overflow-x-auto px-[var(--gutter)] whitespace-nowrap lg:order-none lg:col-span-1 lg:mx-0 lg:px-0"
        >
          <Link href="/shop" scroll={false} aria-current={!group ? "page" : undefined} className={group ? "nav-link" : "font-semibold"}>
            {t("All products")}
          </Link>
          {groups.map((g) => (
            <Link
              key={g.id}
              href={`/shop?category=${g.id}`}
              scroll={false}
              aria-current={g === group ? "page" : undefined}
              className={g === group ? "font-semibold" : "nav-link"}
            >
              {t(g.name)}
              <sup className="ms-1.5 text-sm font-normal text-ink/70">{products.filter((p) => p.group === g.id).length}</sup>
            </Link>
          ))}
        </nav>
        <label className="flex items-center gap-1.5">
          <span className="hidden text-ink/75 sm:inline">{t("Sort by:")}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("Sort by")} className="cursor-pointer bg-transparent py-1">
            <option value="featured">{t("Featured")}</option>
            <option value="az">{t("Name A to Z")}</option>
            <option value="za">{t("Name Z to A")}</option>
          </select>
        </label>
      </div>

      <div className={`mt-8 grid gap-x-7 gap-y-8 ${filters === false ? "" : "lg:grid-cols-[18.5rem_1fr]"}`}>
        <aside
          id="shop-filters"
          aria-label={t("Filters")}
          className={`${panel} filter-scroll lg:sticky lg:top-28 lg:max-h-[calc(100svh-8rem)] lg:self-start lg:overflow-y-auto lg:pe-3`}
        >
          {facets.map((f) => {
            const chosen = picked[f.key] ?? [];
            const values = [...new Set(inGroup.flatMap(f.values))];
            const count = (v: string) => inGroup.filter((p) => f.values(p).includes(v) && matches(p, picked, f.key)).length;
            return (
              <details key={f.key} open className="fold group border-b border-ink/60 pb-6 [&:not(:first-child)]:pt-6 last:border-0">
                <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-xl font-medium [&::-webkit-details-marker]:hidden">
                  {t(f.title)}
                  <svg viewBox="0 0 20 20" className="size-5 rotate-180 transition-transform group-open:rotate-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="M4 13l6-6 6 6" />
                  </svg>
                </summary>
                <div className="mt-3">
                  <Check label="All" checked={!chosen.length} onChange={() => setPicked({ ...picked, [f.key]: [] })} />
                  {values.map((v) => (
                    <Check key={v} label={v} count={count(v)} checked={chosen.includes(v)} onChange={() => toggle(f.key, v)} />
                  ))}
                </div>
              </details>
            );
          })}
        </aside>

        <div>
          <p className="sr-only" role="status">{t("{length} products shown", { length: shown.length })}</p>
          {shown.length ? (
            <ul className={`grid grid-cols-2 gap-x-4.5 gap-y-8 ${wide}`}>
              {shown.map((p) => (
                <li key={p.slug} data-reveal="card"><ProductCard product={p} /></li>
              ))}
            </ul>
          ) : (
            <div className="py-16">
              <p className="text-2xl font-light">{t("No products match.")}</p>
              <button type="button" onClick={clear} className="btn mt-6 h-11 px-5">{t("Clear filters")}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Check({ label, count, checked, onChange }: { label: string; count?: number; checked: boolean; onChange: () => void }) {
  const t = useT();
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1">
      <span className="relative grid size-4.5 shrink-0 place-items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-[3px] border border-ink/70 checked:border-ink checked:bg-ink"
        />
        <svg viewBox="0 0 12 12" className="pointer-events-none relative size-3 text-ivory opacity-0 peer-checked:opacity-100" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M1.5 6.5 4.5 9.5 10.5 2.5" />
        </svg>
      </span>
      <span className={checked ? "font-medium" : ""}>{t(label)}</span>
      {count !== undefined && <span className="text-sm text-ink/70">({count})</span>}
    </label>
  );
}
