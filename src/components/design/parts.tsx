"use client";

import { useT } from "@/components/Lang";
import { Fragment, useId, useState } from "react";
import type { Ink, Strip } from "@/content/prices";
import { options, priceBook, standardSizes } from "@/content/prices";
import type { Model } from "@/lib/box";
import { type Item, number, perPiece, quantityProblem, rupees, sizeProblem } from "@/lib/pricing";
import { inputBox } from "../inputBox";
import { layoutPaths, paper } from "./draw";

/* ---------- Words for each choice ---------- */

export const prints = [
  { id: "Outside", name: "Outside", text: "Your artwork on the outside only." },
  { id: "Inside and outside", name: "Outside and inside", text: "Both sides printed, so there is something to see when it opens." },
  { id: "Inside", name: "Inside", text: "A plain box with your artwork inside." },
] as const;
export const inks: { id: Ink; name: string; text: string }[] = [
  { id: "One colour", name: "One colour", text: "A single ink. The lowest print price." },
  { id: "White ink", name: "White ink", text: "White on brown board. Kraft only." },
  { id: "Full colour", name: "Full colour", text: "For photos and artwork with many colours." },
  { id: "Full colour plus", name: "Full colour plus", text: "Full colour with extra inks for stronger shades." },
];
export const boards = [
  { id: "Kraft", name: "Kraft", text: "Natural brown board." },
  { id: "White", name: "White", text: "White board that keeps colours bright." },
] as const;
export const finishes = [
  { id: "Uncoated", name: "Uncoated", text: "Plain board with a natural feel." },
  { id: "Matte", name: "Matte", text: "A smooth film with no shine." },
  { id: "Gloss", name: "Gloss", text: "A shiny film." },
] as const;
export const strips: { id: Strip; name: string; text: string }[] = [
  { id: "None", name: "None", text: "The lid tucks in. Seal it with tape or a sticker if you post it." },
  { id: "Single", name: "Single", text: "One peel-and-seal strip, so you need no tape." },
  { id: "Double", name: "Double", text: "A second strip lets your customer send it back in the same box." },
];

/* ---------- Controls ---------- */

export function Segments<T extends string>({ label, list, value, onChange, className = "" }: { label: string; list: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void; className?: string }) {
  const t = useT();
  return (
    <div role="group" aria-label={t(label)} className={`inline-flex rounded-full bg-ink/8 p-1 ${className}`}>
      {list.map(([id, name]) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)} className="min-h-9 rounded-full px-3.5 text-[0.95rem] whitespace-nowrap transition-colors hover:text-ink aria-pressed:bg-white aria-pressed:shadow-sm">
          {t(name)}
        </button>
      ))}
    </div>
  );
}

export function ZoomButtons({ zoom, onChange }: { zoom: number; onChange: (z: number) => void }) {
  const t = useT();
  const button = "grid size-9 place-items-center rounded-full bg-white text-lg shadow-sm disabled:opacity-40";
  return (
    <div role="group" aria-label={t("Zoom")} className="inline-flex items-center rounded-full bg-ink/8 p-1">
      <button type="button" aria-label={t("Zoom out")} disabled={zoom <= 0.55} onClick={() => onChange(Math.max(0.5, zoom / 1.2))} className={button}>&minus;</button>
      <span className="w-14 text-center text-[0.95rem] tabular-nums" aria-live="polite">{Math.round(zoom * 100)}%</span>
      <button type="button" aria-label={t("Zoom in")} disabled={zoom >= 2.4} onClick={() => onChange(Math.min(2.5, zoom * 1.2))} className={button}>+</button>
    </div>
  );
}

const card = "cursor-pointer rounded-xl border border-transparent bg-cream transition-colors hover:border-ink/40 has-checked:border-ink has-checked:bg-white has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-orange";

type Choice<T extends string> = { id: T; name: string; text: string };
export function Cards<T extends string>({ name, list, value, onChange, picture, wide = false, small = false }: { name: string; list: readonly Choice<T>[]; value: T; onChange: (v: T) => void; picture?: (id: T) => React.ReactNode; wide?: boolean; small?: boolean }) {
  const t = useT();
  return (
    <div className={`grid gap-2.5 ${picture && !wide ? "grid-cols-2" : ""}`}>
      {list.map((c) => (
        <label key={c.id} className={`${card} ${wide && picture ? "flex items-center gap-4 px-4 py-4" : picture ? "overflow-hidden" : small ? "px-4 py-3" : "px-5 py-4"}`}>
          <input type="radio" name={name} value={c.id} checked={c.id === value} onChange={() => onChange(c.id)} className="sr-only" />
          {picture?.(c.id)}
          <span className={picture && !wide ? "block px-4 pt-3 pb-4" : "block"}>
            <span className="block font-medium">{t(c.name)}</span>
            <span className="mt-0.5 block text-[0.95rem] leading-snug text-ink/75">{t(c.text)}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

/** Size boxes, either typed or picked from a list. */
export function SizePicker({ item, onChange }: { item: Item; onChange: (size: number[], valid: boolean) => void }) {
  const t = useT();
  const id = useId();
  const o = options[item.slug];
  const [typed, setTyped] = useState(item.size.map(String));
  const standard = standardSizes[o.shape] ?? [];
  const listed = standard.findIndex((s) => s.join() === typed.join());
  const [mode, setMode] = useState<"custom" | "standard">("custom");
  const errors = typed.map((v) => sizeProblem(item.slug, v.trim() ? Number(v) : NaN));
  const set = (next: string[]) => {
    setTyped(next);
    onChange(next.map(Number), next.every((v) => v.trim() && !sizeProblem(item.slug, Number(v))));
  };
  return (
    <>
      <Segments label="How to choose a size" list={[["custom", "Custom size"], ["standard", "Standard size"]]} value={mode} onChange={(m) => { setMode(m); if (m === "standard" && listed < 0) set(standard[2].map(String)); }} />
      {mode === "custom" ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {o.sizes.map((s, i) => (
            <div key={s.name}>
              <label htmlFor={`${id}${i}`} className="mb-1.5 block text-sm text-ink/75">{t(s.name)}</label>
              <div className="relative">
                <input
                  id={`${id}${i}`} type="number" inputMode="decimal" min={o.min} max={o.max} step="any" value={typed[i]}
                  aria-invalid={errors[i] ? true : undefined} aria-describedby={errors[i] ? `${id}${i}e` : undefined}
                  onChange={(e) => set(typed.with(i, e.target.value))}
                  className={`${inputBox} h-13 !pe-10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none ${errors[i] ? "border-[#b3261e]" : "border-ink/45"}`}
                />
                <span className="pointer-events-none absolute inset-y-0 end-3 grid place-items-center text-sm text-ink/75">mm</span>
              </div>
              {errors[i] && <p id={`${id}${i}e`} className="pt-1.5 text-sm text-[#b3261e]">{t(errors[i])}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <label htmlFor={`${id}s`} className="mb-1.5 block text-sm text-ink/75">{t("Length x width x height")}</label>
          <select id={`${id}s`} value={Math.max(0, listed)} onChange={(e) => set(standard[Number(e.target.value)].map(String))} className={`${inputBox} h-13 border-ink/45`}>
            {standard.map((s, i) => <option key={i} value={i}>{t(`${s.join(" x ")} mm`)}</option>)}
          </select>
        </div>
      )}
    </>
  );
}

const packs = [1, 50, 100, 250, 500, 1000, 2500];
export function QuantityPicker({ item, onChange }: { item: Item; onChange: (quantity: number, valid: boolean) => void }) {
  const t = useT();
  const id = useId();
  const [other, setOther] = useState<string | null>(packs.includes(item.quantity) ? null : String(item.quantity));
  const problem = other === null ? null : quantityProblem(other.trim() ? Number(other) : NaN);
  const setup = item.print === "None" ? priceBook.setup.plain : priceBook.setup.printed;
  return (
    <div className="grid gap-2">
      {packs.map((q) => {
        const each = perPiece(item, q);
        return (
          <label key={q} className={`${card} flex min-h-13 items-center gap-3 px-4 py-2`}>
            <input type="radio" name="quantity" checked={other === null && item.quantity === q} onChange={() => { setOther(null); onChange(q, true); }} className="sr-only" />
            <span className="font-medium">{number(q)}</span>
            {q === 1 && <span className="rounded-full bg-ink/8 px-2.5 py-0.5 text-sm">{t("Sample")}</span>}
            <span className="ms-auto text-sm text-ink/75">{t("{each} each", { each: rupees(each) })}</span>
            <span className="font-semibold tabular-nums">{rupees(each * q + setup)}</span>
          </label>
        );
      })}
      <div className={`rounded-xl border px-4 py-3 ${other === null ? "border-transparent bg-cream" : "border-ink bg-white"}`}>
        <div className="flex items-center justify-between gap-4">
          <label htmlFor={id}>{t("Other quantity")}</label>
          <input
            id={id} type="number" inputMode="numeric" min={priceBook.minQuantity} max={priceBook.maxQuantity} value={other ?? ""} placeholder={t("Type a number")}
            aria-invalid={problem ? true : undefined} aria-describedby={problem ? `${id}e` : undefined}
            onChange={(e) => { setOther(e.target.value); onChange(Number(e.target.value), !quantityProblem(e.target.value.trim() ? Number(e.target.value) : NaN)); }}
            className={`${inputBox} h-11 !w-40 ${problem ? "border-[#b3261e]" : "border-ink/45"}`}
          />
        </div>
        {problem && <p id={`${id}e`} className="pt-1.5 text-sm text-[#b3261e]">{t(problem)}</p>}
      </div>
    </div>
  );
}

/* ---------- Pictures of the choices ---------- */

const wave = (x: number, y: number) => <path d={`M${x} ${y}c10-9 18 9 28 0s18 9 28 0`} fill="none" />;
/** A corner of board, tilted, with sample print on it. */
export function BoardPicture({ board, ink, solid = false }: { board: Item["board"]; ink?: Ink; /** Folding board, which has no wave inside. */ solid?: boolean }) {
  const t = useT();
  const line = ink === "White ink" ? "#fff" : ink === "One colour" ? "#1d3f72" : "#1c1b19";
  const full = ink === "Full colour" || ink === "Full colour plus";
  const strong = ink === "Full colour plus";
  const id = `slab-${board}-${ink ?? "plain"}`.replace(/ /g, "");
  return (
    <svg viewBox="0 0 200 118" className="block w-full" aria-hidden>
      <defs>
        <clipPath id={id}><path d="M0 0H200V46L104 104L96 104L0 46Z" /></clipPath>
      </defs>
      {solid ? <path d="M0 46L96 104H104L200 46V49L104 107H96L0 49Z" fill={board === "Kraft" ? "#a47a4b" : "#cfcabd"} /> : (
        <>
          <path d="M0 46L96 104H104L200 46V56L104 114H96L0 56Z" fill="#6d4d2e" />
          <path d="M0 51L100 109L200 51" fill="none" stroke="#c79a68" strokeWidth="2.4" strokeDasharray="3 2.4" />
        </>
      )}
      <g clipPath={`url(#${id})`}>
        <rect width="200" height="118" fill={paper[board]} />
        {ink && (
          <g transform="matrix(.86 -.5 .86 .5 -6 62)">
            {full && <><rect x="-40" y="-60" width="260" height="260" fill={strong ? "#1d5fd0" : "#7fa9dc"} /><circle cx="30" cy="20" r="34" fill={strong ? "#ff7a00" : "#f0a765"} /><circle cx="112" cy="66" r="40" fill={strong ? "#e0246d" : "#d98bab"} /><circle cx="120" cy="-14" r="26" fill={strong ? "#ffd000" : "#f0dc8c"} /></>}
            {!full && <g stroke={line} strokeWidth="2.4" opacity=".75">{[-30, -14, 2, 54, 70, 86].map((y) => <Fragment key={y}>{wave(-10, y)}{wave(46, y)}{wave(102, y)}</Fragment>)}</g>}
            <text x="18" y="38" fontSize="22" fontWeight="700" fill={line}>{t("YOUR LOGO")}</text>
          </g>
        )}
      </g>
    </svg>
  );
}

export function StripPicture({ strip, board }: { strip: Strip; board: Item["board"] }) {
  const count = strip === "Double" ? 2 : strip === "Single" ? 1 : 0;
  return (
    <svg viewBox="0 0 80 52" className="w-20 shrink-0" aria-hidden>
      <path d="M10 2H70C76 2 79 8 79 14V20H1V14C1 8 4 2 10 2Z" fill={paper[board]} stroke="#1c1b19" strokeOpacity=".25" />
      {count > 0 && <rect x="13" y="5" width="54" height="4" fill="#fff" stroke="#1c1b19" strokeOpacity=".35" strokeWidth=".6" />}
      {count > 1 && <rect x="13" y="12" width="54" height="4" fill="#fff" stroke="#1c1b19" strokeOpacity=".35" strokeWidth=".6" />}
      <path d="M1 22H79L76 51H4Z" fill={paper[board]} stroke="#1c1b19" strokeOpacity=".25" />
    </svg>
  );
}

/** The flat cutting layout, with fold lines dashed. */
export function Layout({ model, className = "" }: { model: Model; className?: string }) {
  const t = useT();
  const { cut, folds, bounds: b } = layoutPaths(model);
  return (
    <svg viewBox={`${b.x - 3} ${b.y - 3} ${b.w + 6} ${b.h + 6}`} className={className} role="img" aria-label={t("Flat layout of the box. Solid lines are cut and dashed lines are folded.")}>
      <path d={folds} fill="none" stroke="currentColor" strokeOpacity=".5" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
      <path d={cut} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** The choices a product really has, in the order they are shown. */
export const offered = <T extends string>(list: readonly Choice<T>[], has: readonly string[] = []) => list.filter((c) => has.includes(c.id));
