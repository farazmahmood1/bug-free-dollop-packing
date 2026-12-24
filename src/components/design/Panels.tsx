"use client";

import { useT } from "@/components/Lang";
import { useRef, useState } from "react";
import { patterns, shapes, templates, textStyles } from "@/content/artwork";
import { upload } from "@/content/forms";
import { options } from "@/content/prices";
import type { Side } from "@/lib/box";
import { type Doc, printsOn } from "@/lib/design";
import { withBoard, withInk } from "@/lib/design-link";
import type { Item } from "@/lib/pricing";
import { SampleNote } from "../SampleNote";
import type { Pictures } from "./draw";
import { families } from "./fonts";
import { Icon } from "./icons";
import { BoardPicture, boards, Cards, finishes, inks, offered, prints, QuantityPicker, Segments, SizePicker, StripPicture, strips } from "./parts";
import { Colours } from "./Toolbar";

const Title = ({ children }: { children: React.ReactNode }) => <h2 className="text-2xl font-light">{children}</h2>;
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useT();
  return <section className="mt-7"><h3 className="mb-3 font-medium">{t(title)}</h3>{children}</section>;
}
const tile = "grid place-items-center rounded-lg border border-transparent bg-cream transition-colors hover:border-ink/50 aria-pressed:border-ink aria-pressed:bg-white";
const groupsOf = <T extends { group: string }>(list: readonly T[]) => [...new Set(list.map((l) => l.group))].map((g) => [g, list.filter((l) => l.group === g)] as const);

export function OptionsPanel({ item, onItem, onSize, onQuantity }: { item: Item; onItem: (i: Item) => void; onSize: (s: number[], ok: boolean) => void; onQuantity: (q: number, ok: boolean) => void }) {
  const t = useT();
  const o = options[item.slug], solid = o.shape === "tuck";
  const sides = offered(prints, o.prints), films = offered(finishes, o.finishes), tapes = offered(strips, o.strips);
  return (
    <>
      <Title>{t("Options")}</Title>
      <Group title="Inside size"><SizePicker item={item} onChange={onSize} /></Group>
      <Group title="Print colour"><Cards name="colour" list={inks} value={item.ink!} onChange={(v) => onItem(withInk(item, v))} picture={(v) => <BoardPicture board={v === "White ink" ? "Kraft" : item.board} ink={v} solid={solid} />} /></Group>
      <Group title="Material"><Cards name="material" list={boards} value={item.board} onChange={(v) => onItem(withBoard(item, v))} picture={(v) => <BoardPicture board={v} solid={solid} />} /></Group>
      {sides.length > 1 && <Group title="Print coverage"><Cards name="coverage" list={sides} value={item.print as "Outside"} onChange={(v) => onItem({ ...item, print: v })} small /></Group>}
      {films.length > 1 && <Group title="Finish"><Cards name="finish" list={films} value={item.finish} onChange={(v) => onItem({ ...item, finish: v })} small /></Group>}
      {tapes.length > 1 && <Group title="Adhesive strip"><Cards name="strip" list={tapes} value={item.strip!} onChange={(v) => onItem({ ...item, strip: v })} picture={(v) => <StripPicture strip={v} board={item.board} />} wide /></Group>}
      <Group title="Quantity"><QuantityPicker item={item} onChange={onQuantity} /><SampleNote /></Group>
    </>
  );
}

/** A box to click or drop a file on. */
function Drop({ label, accept, onFile }: { label: string; accept: string; onFile: (f: File) => void }) {
  const t = useT();
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) onFile(f); }}
      className={`mt-5 flex min-h-24 cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed px-4 text-center transition-colors hover:border-ink hover:bg-cream has-focus-visible:outline-2 has-focus-visible:outline-orange ${over ? "border-ink bg-cream" : "border-ink/50"}`}
    >
      <Icon name="upload" />{t(label)}
      <input ref={input} type="file" accept={accept} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onFile(f); }} />
    </label>
  );
}

export function UploadPanel({ title, doc, pictures, problem, onFile, onUse }: { title: string; doc: Doc; pictures: Pictures; problem: string | null; onFile: (f: File) => void; onUse: (id: string) => void }) {
  const t = useT();
  const list = doc.assets.filter((a) => pictures.has(a.id));
  return (
    <>
      <Title>{t(title)}</Title>
      <Drop label="Add a picture or drop it here" accept=".png,.jpg,.jpeg,.webp,.svg" onFile={onFile} />
      {problem && <p role="alert" className="mt-3 text-[#b3261e]">{t(problem)}</p>}
      <p className="mt-3 text-sm text-ink/75">{t("PNG, JPG, WebP or SVG, up to 4 MB. SVG stays sharp at any size. A clear background looks best for a logo.")}</p>
      {list.length > 0 && (
        <Group title="Your pictures">
          <div className="grid grid-cols-3 gap-2.5">
            {list.map((a) => (
              <button key={a.id} type="button" onClick={() => onUse(a.id)} title={a.name} aria-label={t("Use {name}", { name: a.name })} className={`${tile} aspect-square p-2`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a file from the visitor's own browser */}
                <img src={pictures.get(a.id)!.src} alt="" className="max-h-full max-w-full object-contain" />
              </button>
            ))}
          </div>
        </Group>
      )}
    </>
  );
}

const PatternPicture = ({ id, back, ink }: { id: string; back?: string; ink: string }) => {
  const p = patterns.find((v) => v.id === id)!;
  return (
    <svg viewBox="0 0 200 200" className="size-full rounded-md" style={{ background: back }} aria-hidden>
      {[0, 100].flatMap((x) => [0, 100].map((y) => <path key={`${x}${y}`} d={p.d} transform={`translate(${x} ${y})`} {...(p.line ? { fill: "none", stroke: ink, strokeWidth: p.line } : { fill: ink })} />))}
    </svg>
  );
};

export function TemplatesPanel({ onUse, onClear }: { onUse: (t: (typeof templates)[number]) => void; onClear: () => void }) {
  const t = useT();
  return (
    <>
      <Title>{t("Templates")}</Title>
      <p className="mt-2 text-ink/75">{t("A template replaces what is on the outside. Undo brings it back.")}</p>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={onClear} className={`${tile} aspect-square`}>{t("Start empty")}</button>
        {templates.map((one) => (
          <button key={one.id} type="button" onClick={() => onUse(one)} aria-label={t(one.name)} title={t(one.name)} className={`${tile} relative aspect-square overflow-hidden p-1.5`}>
            <span className="absolute inset-1.5 overflow-hidden rounded-md" style={{ background: one.back?.color ?? "#fff" }}>{one.back?.pattern && <PatternPicture id={one.back.pattern} ink={one.back.ink!} />}</span>
            <svg viewBox="-50 -50 100 100" className="absolute inset-1.5" aria-hidden>
              {one.pieces.filter((p) => p.face === "top").map((p, i) => {
                if ("shape" in p) { const s = shapes.find((v) => v.id === p.shape)!; return <path key={i} d={s.d} transform={`scale(${p.size}) translate(-50 -50)`} fill={p.color} fillRule="evenodd" />; }
                const lines = p.text.split("\n"), size = Math.min(p.size * 100, 86 / (Math.max(...lines.map((l) => l.length)) * 0.5));
                return <text key={i} textAnchor="middle" fontFamily={families[p.font]} fontWeight={p.bold ? 700 : 400} fontSize={size} fill={p.color}>{lines.map((l, k) => <tspan key={k} x="0" y={(p.y ?? 0) * 100 + (k - (lines.length - 1) / 2) * size * 1.16 + size * 0.34}>{l}</tspan>)}</text>;
              })}
            </svg>
          </button>
        ))}
      </div>
    </>
  );
}

export function TextPanel({ onAdd }: { onAdd: (style: (typeof textStyles)[number] | null) => void }) {
  const t = useT();
  return (
    <>
      <Title>{t("Text")}</Title>
      <button type="button" onClick={() => onAdd(null)} className="mt-5 h-12 w-full rounded-md border border-ink/45 font-medium transition-colors hover:border-ink hover:bg-cream">{t("Add text")}</button>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {textStyles.map((s) => (
          <button key={s.id} type="button" onClick={() => onAdd(s)} aria-label={t(s.name)} title={t(s.name)} className={`${tile} aspect-[4/3] overflow-hidden p-2`}>
            <span className="grid place-items-center gap-1 text-center leading-tight whitespace-pre-line" aria-hidden>
              {s.lines.map((l, i) => <span key={i} dir="auto" style={{ fontFamily: families[l.font], fontWeight: l.bold ? 700 : 400, fontStyle: l.italic ? "italic" : undefined, fontSize: `${Math.max(0.6, Math.min(2.3, l.size * 11))}rem`, lineHeight: l.font === "urdu" ? 1.9 : 1.1 }}>{l.text}</span>)}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

export function BackgroundPanel({ item, doc, onChange, onInk }: { item: Item; doc: Doc; onChange: (side: Side, back: Partial<Doc["back"]["outside"]>, gesture: string) => void; onInk: (c: string) => void }) {
  const t = useT();
  const sides = (["outside", "inside"] as const).filter((s) => printsOn(item, s));
  const [picked, setPicked] = useState<Side>("outside");
  const side = sides.includes(picked) ? picked : sides[0];
  const back = doc.back[side];
  const single = item.ink === "One colour" || item.ink === "White ink";
  return (
    <>
      <Title>{t("Background")}</Title>
      {sides.length > 1 && <Segments label="Side" list={[["outside", "Outside"], ["inside", "Inside"]]} value={side} onChange={setPicked} className="mt-5" />}
      {item.ink === "One colour" && <Group title="Ink for the whole box"><Colours label="Ink colour" value={doc.ink} onChange={onInk} /></Group>}
      {!single && (
        <Group title="Colour">
          <button type="button" aria-pressed={!back.color} onClick={() => onChange(side, { color: null }, "")} className={`${tile} mb-3 h-11 w-full`}>{t("Plain board")}</button>
          <Colours label="Background colour" value={back.color} onChange={(color) => onChange(side, { color }, `back-${side}`)} />
        </Group>
      )}
      <Group title="Pattern">
        <button type="button" aria-pressed={!back.pattern} onClick={() => onChange(side, { pattern: null }, "")} className={`${tile} h-11 w-full`}>{t("No pattern")}</button>
        {back.pattern && (
          <div className="mt-4 grid gap-3 rounded-xl bg-cream p-4">
            {!single && <Colours label="Pattern colour" value={back.ink} onChange={(ink) => onChange(side, { ink }, `pattern-${side}`)} />}
            <label className="flex items-center gap-3 text-sm">{t("Size")}<input type="range" min={0.4} max={3} step={0.05} value={back.scale} onChange={(e) => onChange(side, { scale: Number(e.target.value) }, `scale-${side}`)} className="flex-1 accent-ink" /></label>
          </div>
        )}
        {groupsOf(patterns).map(([name, list]) => (
          <div key={name} className="mt-5">
            <h4 className="mb-2 text-sm text-ink/75">{t(name)}</h4>
            <div className="grid grid-cols-3 gap-2.5">{list.map((p) => <button key={p.id} type="button" aria-label={t(p.name)} title={t(p.name)} aria-pressed={back.pattern === p.id} onClick={() => onChange(side, { pattern: p.id }, "")} className={`${tile} aspect-square p-2`}><PatternPicture id={p.id} ink="#1c1b19" /></button>)}</div>
          </div>
        ))}
      </Group>
    </>
  );
}

export function ShapesPanel({ onAdd }: { onAdd: (id: string) => void }) {
  const t = useT();
  return (
    <>
      <Title>{t("Shapes and symbols")}</Title>
      {groupsOf(shapes).map(([name, list]) => (
        <Group key={name} title={name}>
          <div className="grid grid-cols-4 gap-2.5">
            {list.map((s) => (
              <button key={s.id} type="button" aria-label={t(s.name)} title={t(s.name)} onClick={() => onAdd(s.id)} className={`${tile} aspect-square p-3`}>
                <svg viewBox="-4 -4 108 108" className="size-full" aria-hidden><path d={s.d} fillRule="evenodd" {...(s.line ? { fill: "none", stroke: "currentColor", strokeWidth: s.line, strokeLinejoin: "round", strokeLinecap: "round" } : { fill: "currentColor" })} /></svg>
              </button>
            ))}
          </div>
        </Group>
      ))}
    </>
  );
}

export function FilePanel({ doc, problem, busy, shown, onTemplate, onFile, onRemove }: { doc: Doc; problem: string | null; busy: boolean; shown: boolean; onTemplate: () => void; onFile: (f: File) => void; onRemove: () => void }) {
  const t = useT();
  const file = doc.assets.find((a) => a.id === doc.file);
  const step = "text-sm text-ink/75";
  return (
    <>
      <Title>{t("Use your own design file")}</Title>
      <ol className="mt-6 grid gap-6 border-t border-ink/20 pt-6">
        <li>
          <p className={step}>{t("Step 1")}</p><p className="mt-1 text-lg">{t("Download the template")}</p>
          <button type="button" onClick={onTemplate} disabled={busy} className="mt-3 h-12 w-full rounded-md border border-ink/45 font-medium transition-colors hover:border-ink hover:bg-cream disabled:opacity-60">{t("PDF template")}</button>
          <p className="mt-2 text-sm text-ink/75">{t("It is real size for the options you picked. Download it again if you change the size.")}</p>
        </li>
        <li className="border-t border-ink/20 pt-6"><p className={step}>{t("Step 2")}</p><p className="mt-1 text-lg">{t("Make your design on it")}</p><p className="mt-2 text-sm text-ink/75">{t("Use Illustrator, CorelDRAW, Canva or any tool that opens a PDF. Keep the page size the same.")}</p></li>
        <li className="border-t border-ink/20 pt-6">
          <p className={step}>{t("Step 3")}</p><p className="mt-1 text-lg">{t("Upload the finished file")}</p>
          {file ? (
            <div className="mt-3 rounded-xl bg-cream p-4">
              <p className="font-medium break-all">{file.name}</p>
              <p className="mt-1 text-sm text-ink/75">{t(shown ? "Check that it lines up with the folds." : "We cannot show this type of file on the box. We will check it and send you a proof.")}</p>
              <button type="button" onClick={onRemove} className="mt-2 underline underline-offset-4 hover:decoration-orange">{t("Remove")}</button>
            </div>
          ) : <Drop label="Add your file or drop it here" accept={upload.types.map((t) => `.${t}`).join(",")} onFile={onFile} />}
          {problem && <p role="alert" className="mt-3 text-[#b3261e]">{t(problem)}</p>}
          <p className="mt-2 text-sm text-ink/75">{t("PDF, AI, EPS, SVG, PNG or JPG, up to 4 MB. PNG, JPG and SVG also show on the 3D box.")}</p>
        </li>
      </ol>
    </>
  );
}
