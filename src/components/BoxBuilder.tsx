"use client";

import { useOpen, useT } from "@/components/Lang";
import Link from "@/components/Link";
import { useEffect, useMemo, useState } from "react";
import { options } from "@/content/prices";
import type { Product } from "@/content/products";
import { addToCart } from "@/lib/cart";
import { newDoc } from "@/lib/design";
import { designLink, withBoard, withInk } from "@/lib/design-link";
import { type Item, number, priceOf, rupees } from "@/lib/pricing";
import { boxModel, boxShape } from "@/lib/box";
import BoxStage from "./design/BoxStage";
import { BoardPicture, boards, Cards, finishes, inks, Layout, offered, prints, QuantityPicker, Segments, SizePicker, StripPicture, strips, ZoomButtons } from "./design/parts";
import { rich } from "./rich";
import { SampleNote } from "./SampleNote";

const blank = newDoc();
const noPictures = new Map<string, HTMLImageElement>();

function Section({ id, title, text, children }: { id: string; title: string; text?: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <section id={id} data-step={title} aria-labelledby={`${id}-title`} className="scroll-mt-[calc(44svh+1rem)] lg:scroll-mt-28">
      <h2 id={`${id}-title`} className="text-xl font-medium">{t(title)}</h2>
      {text && <p className="mt-1 text-ink/75">{t(text)}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** The page for a box people can design: a 3D box beside its options. */
export function BoxBuilder({ product, twin, styles }: { product: Product; twin: Product; styles: { href: string; name: string; here: boolean }[] }) {
  const t = useT();
  const openPage = useOpen();
  const o = options[product.slug];
  const [item, setItem] = useState<Item>({ slug: product.slug, size: o.sizes.map((s) => s.start), board: o.boards[0], print: "Outside", finish: "Uncoated", quantity: 500, ink: "Full colour", ...(o.strips && { strip: "None" }) });
  const [valid, setValid] = useState({ size: true, quantity: true });
  const [view, setView] = useState<"3d" | "2d">("3d");
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [message, setMessage] = useState<{ bad?: boolean; text: string } | null>(null);
  const [step, setStep] = useState("size");

  const change = (next: Item) => { setItem(next); setMessage(null); };
  const ok = valid.size && valid.quantity;
  const price = ok ? priceOf(item) : null;
  const shape = boxShape(product.slug)!, solid = shape === "tuck";
  const model = useMemo(() => boxModel(shape, item.size), [shape, item.size]);
  // Only what this box comes with. A choice of one is no choice, so it is not shown.
  const sides = offered(prints, o.prints), films = offered(finishes, o.finishes), tapes = offered(strips, o.strips);
  const [canBePlain, manySides, manyFilms, manyTapes] = [o.prints.includes("None"), sides.length > 1, films.length > 1, tapes.length > 1];
  const shown = item.slug === product.slug ? product : twin;
  const plain = item.print === "None";

  const steps = useMemo(
    () => ([["size", "Size"], ["print", "Print", canBePlain], ["coverage", "Print coverage", !plain && manySides], ["colour", "Print colour", !plain], ["material", "Material"], ["finish", "Finish", manyFilms], ["strip", "Adhesive strip", manyTapes], ["quantity", "Quantity"]] as [string, string, boolean?][]).filter(([, , shown]) => shown !== false),
    [plain, canBePlain, manySides, manyFilms, manyTapes],
  );
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => { const top = seen.find((s) => s.isIntersecting); if (top) setStep(top.target.id); }, { rootMargin: "-45% 0px -45% 0px" });
    for (const [id] of steps) { const e = document.getElementById(id); if (e) watch.observe(e); }
    return () => watch.disconnect();
  }, [steps]);
  const next = steps[steps.findIndex(([id]) => id === step) + 1];

  const check = () => {
    if (ok) return true;
    setMessage({ bad: true, text: valid.size ? "Check the quantity first." : "Check the size first." });
    document.getElementById(valid.size ? "quantity" : "size")?.scrollIntoView();
    return false;
  };
  const add = () => {
    if (!check()) return;
    const problem = addToCart(item);
    setMessage({ bad: Boolean(problem), text: problem ?? "Added to your cart." });
  };
  const design = () => { if (check()) openPage(designLink(item)); };
  const main = plain ? { run: add, name: "Add to cart" } : { run: design, name: "Design your box" };

  return (
    <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_25rem] xl:gap-x-16 xl:grid-cols-[minmax(0,1fr)_27rem]">
      <div className="sticky top-0 z-20 -mx-(--gutter) h-[44svh] bg-ivory px-(--gutter) pb-2 lg:top-24 lg:z-0 lg:mx-0 lg:h-[calc(100svh-13.75rem)] lg:min-h-120 lg:p-0">
        <div className="relative size-full overflow-hidden rounded-3xl bg-cream">
          <div className={`absolute inset-0 ${view === "3d" ? "" : "invisible"}`}>
            <BoxStage model={model} item={item} doc={blank} pictures={noPictures} open={open} zoom={zoom} scroll hidden={view !== "3d"} label={`${t("3D view")}: ${t(shown.name)}, ${item.size.join(" x ")} mm, ${t(open ? "open" : "closed")}`} />
          </div>
          {view === "2d" && <Layout model={model} className="absolute inset-0 m-auto h-[calc(100%-9rem)] w-[calc(100%-4rem)] -translate-y-6" />}
          <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 lg:inset-x-6 lg:bottom-6">
            <Segments label="View" list={[["3d", "3D view"], ["2d", "2D view"]]} value={view} onChange={setView} />
            {view === "3d" && <div className="hidden sm:block"><ZoomButtons zoom={zoom} onChange={setZoom} /></div>}
            {view === "3d" && <Segments label="Lid" list={[["closed", "Close"], ["open", "Open"]]} value={open ? "open" : "closed"} onChange={(v) => setOpen(v === "open")} />}
          </div>
        </div>
      </div>

      <div className="relative">
        <h1 className="text-[clamp(2.1rem,3vw,3.1rem)] leading-[1.08] font-light tracking-tight">{t(shown.name)}</h1>
        <p className="mt-4 text-lg font-light">{t(shown.text)}</p>
        <nav aria-label={t("Box style")} className="mt-6 flex flex-wrap gap-2">
          {styles.map((s) => (
            <Link key={s.href} href={s.href} aria-current={s.here ? "page" : undefined} className="rounded-full border border-ink/30 px-4 py-1.5 transition-colors hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-cream">{t(s.name)}</Link>
          ))}
        </nav>
        <div className="mt-10 grid gap-14">
          <Section id="size" title="Size" text="Inside size. Measure what you are packing, then add 2 to 3 mm.">
            <SizePicker item={item} onChange={(size, good) => { setValid((v) => ({ ...v, size: good })); if (good) change({ ...item, size }); }} />
          </Section>
          {canBePlain && <Section id="print" title="Print" text="Choose whether to print your design on the box.">
            <Cards name="print" list={[{ id: "custom", name: "Custom", text: "Printed with your own artwork." }, { id: "plain", name: "Plain", text: "No printing." }]} value={plain ? "plain" : "custom"} onChange={(v) => change({ ...item, print: v === "plain" ? "None" : "Outside" })} />
          </Section>}
          {!plain && (
            <>
              {manySides && <Section id="coverage" title="Print coverage" text="Choose which sides carry your print.">
                <Cards name="coverage" list={sides} value={item.print as "Outside"} onChange={(v) => { change({ ...item, print: v }); setOpen(v !== "Outside"); }} />
              </Section>}
              <Section id="colour" title="Print colour" text="This changes the look and the price.">
                <Cards name="colour" list={inks} value={item.ink!} onChange={(v) => change(withInk(item, v))} picture={(v) => <BoardPicture board={v === "White ink" ? "Kraft" : item.board} ink={v} solid={solid} />} />
              </Section>
            </>
          )}
          <Section id="material" title="Material" text="Pick the board. This changes the look and the price.">
            <Cards name="material" list={boards} value={item.board} onChange={(v) => change(withBoard(item, v))} picture={(v) => <BoardPicture board={v} solid={solid} />} />
          </Section>
          {manyFilms && <Section id="finish" title="Finish" text="A thin film over the outside, or none.">
            <Cards name="finish" list={films} value={item.finish} onChange={(v) => change({ ...item, finish: v })} />
          </Section>}
          {manyTapes && <Section id="strip" title="Adhesive strip" text="Peel-and-seal strips on the inside of the lid.">
            <Cards name="strip" list={tapes} value={item.strip!} onChange={(v) => { change({ ...item, strip: v }); if (v !== "None") setOpen(true); }} picture={(v) => <StripPicture strip={v} board={item.board} />} wide />
          </Section>}
          <Section id="quantity" title="Quantity" text="Prices include the one-time setup.">
            <QuantityPicker item={item} onChange={(quantity, good) => { setValid((v) => ({ ...v, quantity: good })); if (good) change({ ...item, quantity }); }} />
            <p className="mt-4 text-ink/75">{rich(t("Need more, or a different box? <a>Ask us</a>"), (words) => <Link href={`/contact?product=${item.slug}`} className="text-ink underline underline-offset-4 hover:decoration-orange">{words}</Link>)}</p>
          </Section>
        </div>

        <div className="mt-12 border-t border-ink/30 pt-6">
          <dl className="grid gap-2" aria-live="polite">
            <div className="flex justify-between gap-4 text-ink/75"><dt>{price ? `${number(item.quantity)} x ${rupees(price.each)}` : t("Pieces")}</dt><dd>{price ? rupees(price.pieces) : "-"}</dd></div>
            <div className="flex justify-between gap-4 text-ink/75"><dt>{t(plain ? "Cutting setup, one time" : "Cutting and print setup, one time")}</dt><dd>{price ? rupees(price.setup) : "-"}</dd></div>
            <div className="mt-2 flex items-baseline justify-between gap-4"><dt className="text-lg">{t("Total before delivery")}</dt><dd className="text-3xl font-light">{price ? rupees(price.total) : "-"}</dd></div>
          </dl>
          <SampleNote />
          <button type="button" onClick={main.run} className="btn mt-6 h-13 w-full px-7">{t(main.name)}</button>
          {!plain && <button type="button" onClick={add} className="mt-2.5 h-13 w-full rounded-md bg-ink/8 px-7 font-medium transition-colors hover:bg-ink/15">{t("Skip design for now")}</button>}
          {!plain && <p className="mt-3 text-sm text-ink/75">{t("If you skip, the box goes in your cart and you can send artwork at checkout.")}</p>}
          <p role="status" className={`mt-3 min-h-7 ${message?.bad ? "text-[#b3261e]" : ""}`}>
            {t(message?.text)} {message && !message.bad && <Link href="/cart" className="font-semibold underline underline-offset-4 hover:decoration-orange">{t("View cart")}</Link>}
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-ink/25">
          <Link href={`/contact?product=${item.slug}`} className="flex items-center justify-between px-5 py-4 hover:underline hover:decoration-orange hover:underline-offset-4">{t("Talk to us")}<span aria-hidden className="rtl:-scale-x-100">&rsaquo;</span></Link>
          <details className="group border-t border-ink/25 px-5">
            <summary className="flex cursor-pointer list-none items-center justify-between py-4 [&::-webkit-details-marker]:hidden">{t("Specification")}<span aria-hidden className="transition-transform group-open:rotate-90">&rsaquo;</span></summary>
            <dl className="pb-4">{shown.specs.map(([k, v]) => <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 border-t border-ink/15 py-3"><dt className="text-ink/75">{t(k)}</dt><dd>{t(v)}</dd></div>)}</dl>
          </details>
        </div>

        {/* Stays in view while the options scroll past. */}
        <div className="sticky bottom-0 z-20 -mx-(--gutter) mt-8 border-t border-ink/20 bg-ivory/95 px-(--gutter) py-3 backdrop-blur lg:mx-0 lg:rounded-t-2xl lg:border-x lg:px-5">
          {next && <a href={`#${next[0]}`} className="absolute -top-14 left-1/2 hidden h-10 -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 text-[0.95rem] whitespace-nowrap shadow-md lg:inline-flex" aria-label={`${t("Next")}: ${t(next[1])}`}>{t("More options")} <span aria-hidden className="rotate-90">&rsaquo;</span></a>}
          <div className="flex items-center justify-between gap-4">
            <div><p className="text-sm text-ink/75">{t(ok ? `${number(item.quantity)} pieces` : "Check the options")}</p><p className="text-xl font-medium tabular-nums">{price ? rupees(price.total) : "-"}</p></div>
            <button type="button" onClick={main.run} className="btn h-12 px-6">{t(main.name)}</button>
          </div>
        </div>
      </div>

      <nav aria-label={t("Options on this page")} className="fixed top-1/2 end-3 z-20 hidden -translate-y-1/2 lg:block">
        <ul>
          {steps.map(([id, name]) => (
            <li key={id}><a href={`#${id}`} aria-label={t(name)} title={t(name)} aria-current={id === step ? "true" : undefined} className="group grid h-4.5 w-6 place-items-center"><span className="block size-1.5 rounded-full bg-ink/30 transition-all group-hover:bg-ink group-aria-[current]:h-4 group-aria-[current]:bg-ink" /></a></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
