"use client";

import { useT } from "@/components/Lang";
import { colours, fonts } from "@/content/artwork";
import type { El } from "@/lib/design";
import { Icon, type IconName } from "./icons";

/** Letter sizes are kept in mm and shown in points, as in other design tools. */
const POINT = 72 / 25.4;

export function Colours({ label, value, onChange }: { label: string; value: string | null; onChange: (c: string) => void }) {
  const t = useT();
  return (
    <div role="group" aria-label={t(label)} className="flex flex-wrap items-center gap-1.5">
      {colours.map((c) => (
        <button key={c} type="button" aria-label={t("Colour {code}", { code: c })} aria-pressed={c === value?.toLowerCase()} onClick={() => onChange(c)} style={{ background: c }} className="size-7 rounded-full border border-ink/25 aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-ink" />
      ))}
      <label className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-ink/40 px-2.5 text-sm hover:border-ink">
        <input type="color" value={value ?? "#1c1b19"} onChange={(e) => onChange(e.target.value)} className="size-4 cursor-pointer border-0 bg-transparent p-0" />{t("Other")}
      </label>
    </div>
  );
}

type Props = {
  el: El;
  /** The only ink, when printing in one. Colours cannot be mixed then. */
  ink: { color: string; fixed: boolean } | null;
  warning: string | null;
  onInk: (c: string) => void;
  onChange: (el: El, gesture: string) => void;
  onDone: () => void;
  onCopy: () => void;
  onDelete: () => void;
  onOrder: (by: 1 | -1) => void;
};

export function Toolbar({ el, ink, warning, onInk, onChange, onDone, onCopy, onDelete, onOrder }: Props) {
  const t = useT();
  const tool = "grid size-9 place-items-center rounded-md transition-colors hover:bg-cream aria-pressed:bg-ink aria-pressed:text-cream";
  const button = (icon: IconName, name: string, run: () => void, pressed?: boolean) => <button type="button" title={t(name)} aria-label={t(name)} aria-pressed={pressed} onClick={run} className={tool}><Icon name={icon} /></button>;
  const field = "h-9 rounded-md border border-ink/40 bg-white px-2 text-[0.95rem]";
  return (
    <div role="region" aria-label={t("Edit the selected item")} className="grid gap-2.5 bg-white p-4 lg:rounded-xl lg:p-3 lg:shadow-lg">
      <div className="flex items-center justify-between lg:hidden"><p className="text-xl font-light">{t(el.kind === "text" ? "Text" : el.kind === "image" ? "Picture" : "Shape")}</p><button type="button" onClick={onDone} className="h-10 rounded-full bg-ink px-5 text-cream">{t("Done")}</button></div>
      <div className="flex flex-wrap items-center gap-1.5">
        {el.kind === "text" && (
          <>
            <textarea aria-label={t("Text")} rows={Math.min(3, el.text.split("\n").length)} maxLength={200} value={el.text} onChange={(e) => onChange({ ...el, text: e.target.value || " " }, `text-${el.id}`)} onFocus={(e) => e.target.select()} dir="auto" className={`${field} h-auto min-h-9 w-52 resize-none py-1.5`} />
            <select aria-label={t("Font")} value={el.font} onChange={(e) => onChange({ ...el, font: e.target.value }, "")} className={field}>{fonts.map((f) => <option key={f.id} value={f.id}>{t(f.name)}</option>)}</select>
            <label className="flex items-center gap-1 text-sm"><input type="number" aria-label={t("Letter size in points")} min={5} max={2000} value={Math.round(el.size * POINT)} onChange={(e) => { const v = Number(e.target.value); if (v >= 5 && v <= 2000) onChange({ ...el, size: +(v / POINT).toFixed(2) }, `size-${el.id}`); }} className={`${field} w-18`} />pt</label>
            {(["left", "center", "right"] as const).map((a) => <span key={a}>{button(a, `Align ${a === "center" ? "to the centre" : a}`, () => onChange({ ...el, align: a }, ""), el.align === a)}</span>)}
            <button type="button" aria-label={t("Bold")} aria-pressed={Boolean(el.bold)} onClick={() => onChange({ ...el, bold: !el.bold }, "")} className={`${tool} font-bold`}>B</button>
            <button type="button" aria-label={t("Italic")} aria-pressed={Boolean(el.italic)} onClick={() => onChange({ ...el, italic: !el.italic }, "")} className={`${tool} font-serif italic`}>I</button>
          </>
        )}
        <span className="flex">
          {button("copy", "Copy", onCopy)}
          {button("trash", "Delete", onDelete)}
          {button("forward", "Bring forward", () => onOrder(1))}
          {button("back", "Send back", () => onOrder(-1))}
          {button("middle", "Put in the middle", () => onChange({ ...el, x: 0, y: 0 }, ""))}
        </span>
        <label className="flex items-center gap-1 text-sm">{t("Turn")}<input type="number" aria-label={t("Turn in degrees")} min={0} max={359} value={Math.round(el.r)} onChange={(e) => onChange({ ...el, r: ((Number(e.target.value) % 360) + 360) % 360 }, `turn-${el.id}`)} className={`${field} w-16`} /></label>
        <label className="flex items-center gap-2 px-1 text-sm"><input type="checkbox" checked={Boolean(el.over)} onChange={(e) => onChange({ ...el, over: e.target.checked }, "")} className="size-4 accent-ink" />{t("Carry on over edges")}</label>
      </div>
      {ink?.fixed ? <p className="text-sm text-ink/75">{t("Prints in white ink. On top of a shape, the board shows through instead.")}</p>
        : ink ? <div className="flex flex-wrap items-center gap-2 text-sm">{t("Ink for the whole box")}<Colours label="Ink colour" value={ink.color} onChange={onInk} /></div>
        : el.kind !== "image" && <Colours label="Colour" value={el.color} onChange={(color) => onChange({ ...el, color }, `color-${el.id}`)} />}
      {warning && <p className="text-sm text-[#b3261e]">{t(warning)}</p>}
    </div>
  );
}
