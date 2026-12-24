"use client";

import { useT } from "@/components/Lang";
import Link from "@/components/Link";
import { useState } from "react";
import { options, priceBook } from "@/content/prices";
import { addToCart } from "@/lib/cart";
import { type Item, number, perPiece, priceOf, quantityProblem, rupees, sizeProblem } from "@/lib/pricing";
import { inputBox } from "./inputBox";
import { SampleNote } from "./SampleNote";

const chip =
  "flex min-h-11 cursor-pointer items-center rounded-md border border-ink/45 px-4 py-2 transition-colors hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-cream has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-orange";
const names: Record<string, string> = { None: "No print" };

function Choice<T extends string>({ legend, name, list, value, onChange }: { legend: string; name: string; list: T[]; value: T; onChange: (v: T) => void }) {
  const t = useT();
  if (list.length < 2) return null;
  return (
    <fieldset>
      <legend className="mb-3 font-medium">{t(legend)}</legend>
      <div className="flex flex-wrap gap-2">
        {list.map((v) => (
          <label key={v} className={chip}>
            <input type="radio" name={name} value={v} checked={v === value} onChange={() => onChange(v)} className="sr-only" />
            {t(names[v] ?? v)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Size, print and quantity for one product, with the price and the "Add to cart" button. */
export function Configurator({ slug }: { slug: string }) {
  const t = useT();
  const o = options[slug];
  const [size, setSize] = useState(o.sizes.map((s) => String(s.start)));
  const [quantity, setQuantity] = useState("500");
  const [board, setBoard] = useState(o.boards[0]);
  const [print, setPrint] = useState(o.prints[0]);
  const [finish, setFinish] = useState(o.finishes[0]);
  const [result, setResult] = useState<{ added: boolean; text: string } | null>(null);

  const sizeErrors = size.map((s) => sizeProblem(slug, s.trim() ? Number(s) : NaN));
  const quantityError = quantityProblem(Number(quantity));
  const sized = sizeErrors.every((e) => !e);
  const item: Item = { slug, size: size.map(Number), board, print, finish, quantity: Number(quantity) };
  const price = sized && !quantityError ? priceOf(item) : null;
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setResult(null); };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!price) {
          e.currentTarget.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
          return;
        }
        const problem = addToCart(item);
        setResult({ added: !problem, text: problem ?? "Added to your cart." });
      }}
      className="mt-10 grid gap-8"
    >
      <fieldset>
        <legend className="mb-3 font-medium">{t(o.shape === "label" || o.shape === "bag" ? "Size in mm" : "Inside size in mm")}</legend>
        <div className="grid grid-cols-3 gap-2">
          {o.sizes.map((s, i) => (
            <div key={s.name}>
              <label htmlFor={`size-${i}`} className="mb-1.5 block text-sm text-ink/75">{t(s.name)}</label>
              <input
                id={`size-${i}`}
                type="number"
                inputMode="decimal"
                min={o.min}
                max={o.max}
                step="any"
                value={size[i]}
                aria-invalid={sizeErrors[i] ? true : undefined}
                aria-describedby={sizeErrors[i] ? `size-${i}-error` : undefined}
                onChange={(e) => change(setSize)(size.with(i, e.target.value))}
                className={`${inputBox} h-13 ${sizeErrors[i] ? "border-[#b3261e]" : "border-ink/45"}`}
              />
              {sizeErrors[i] && <p id={`size-${i}-error`} className="pt-1.5 text-sm text-[#b3261e]">{t(sizeErrors[i])}</p>}
            </div>
          ))}
        </div>
      </fieldset>
      <Choice legend={o.shape === "bag" || o.shape === "label" ? "Paper" : "Board"} name="board" list={o.boards} value={board} onChange={change(setBoard)} />
      <Choice legend="Print" name="print" list={o.prints} value={print} onChange={change(setPrint)} />
      <Choice legend="Finish" name="finish" list={o.finishes} value={finish} onChange={change(setFinish)} />

      <fieldset>
        <legend className="mb-3 font-medium">{t("Quantity")}</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2">
          {priceBook.quantities.filter((q) => q.from >= priceBook.minQuantity).map((q) => (
            <label key={q.from} className={`${chip} flex-col !items-start`}>
              <input type="radio" name="pack" checked={quantity === String(q.from)} onChange={() => change(setQuantity)(String(q.from))} className="sr-only" />
              <span className="font-medium">{number(q.from)}</span>
              <span className="text-sm opacity-80">{t(sized ? `${rupees(perPiece(item, q.from))} each` : "Enter a size")}</span>
            </label>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label htmlFor="quantity">{t("Or enter a quantity")}</label>
          <input
            id="quantity"
            type="number"
            inputMode="numeric"
            min={priceBook.minQuantity}
            max={priceBook.maxQuantity}
            value={quantity}
            aria-invalid={quantityError ? true : undefined}
            aria-describedby={quantityError ? "quantity-error" : undefined}
            onChange={(e) => change(setQuantity)(e.target.value)}
            className={`${inputBox} h-11 !w-32 ${quantityError ? "border-[#b3261e]" : "border-ink/45"}`}
          />
          {quantityError && <p id="quantity-error" className="w-full text-sm text-[#b3261e]">{t(quantityError)}</p>}
        </div>
      </fieldset>

      <div className="border-t border-ink/30 pt-6">
        <dl aria-live="polite" className="grid gap-2">
          <div className="flex justify-between gap-4 text-ink/75">
            <dt>{price ? `${number(item.quantity)} x ${rupees(price.each)}` : "Pieces"}</dt>
            <dd>{price ? rupees(price.pieces) : "-"}</dd>
          </div>
          <div className="flex justify-between gap-4 text-ink/75">
            <dt>{t(print === "None" ? "Cutting setup, one time" : "Cutting and print setup, one time")}</dt>
            <dd>{price ? rupees(price.setup) : "-"}</dd>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-4">
            <dt className="text-lg">{t("Total before delivery")}</dt>
            <dd className="text-3xl font-light">{price ? rupees(price.total) : "-"}</dd>
          </div>
        </dl>
        <SampleNote />
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button type="submit" className="btn h-13 px-7">{t("Add to cart")}</button>
          <Link href={`/contact?product=${slug}`} className="underline underline-offset-4 hover:decoration-orange">{t("Need something different? Ask us")}</Link>
        </div>
        <p role="status" className={`mt-4 min-h-7 ${result && !result.added ? "text-[#b3261e]" : ""}`}>
          {t(result?.text)}{" "}
          {result?.added && <Link href="/cart" className="font-semibold underline underline-offset-4 hover:decoration-orange">{t("View cart")}</Link>}
        </p>
      </div>
    </form>
  );
}
