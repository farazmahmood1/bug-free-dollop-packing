"use client";

import { useT } from "@/components/Lang";
import { eachPart } from "@/lib/lang";
import Image from "next/image";
import Link from "@/components/Link";
import { useState } from "react";
import { removeItem, setQuantity, useCart } from "@/lib/cart";
import { cartTotal, describe, type Item, itemKey, priceOf, productOf, quantityProblem, rupees } from "@/lib/pricing";
import { useSaved } from "./design/store";
import { inputBox } from "./inputBox";
import { SampleNote } from "./SampleNote";

function Line({ item }: { item: Item }) {
  const t = useT();
  const key = itemKey(item);
  const product = productOf(item);
  const price = priceOf(item);
  const [typed, setTyped] = useState<string | null>(null);
  const problem = typed === null ? null : quantityProblem(Number(typed));
  const design = useSaved(item.design);
  const id = `quantity-${key}`;
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-x-5 gap-y-4 border-b border-ink/30 py-7 sm:grid-cols-[9rem_1fr_auto] sm:gap-x-8">
      <Link href={item.design ? `/design?design=${item.design}` : `/shop/${product.slug}`} aria-label={item.design ? t("Edit the design of {name}", { name: t(product.name) }) : t(product.name)} className="relative aspect-square overflow-hidden rounded-lg bg-cream sm:row-span-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small picture kept in this browser */}
        {design?.thumb ? <img src={design.thumb} alt="" className="size-full object-cover" /> : (!item.design || design === null) && <Image src={product.image} alt="" fill sizes="9rem" className="object-cover" />}
      </Link>
      <div>
        <h2 className="text-xl"><Link href={`/shop/${product.slug}`} className="nav-link">{t(product.name)}</Link></h2>
        <p className="mt-1.5 text-ink/75">{eachPart(t, describe(item))}</p>
        <p className="mt-1.5 text-ink/75">{t("{each} each, plus {setup} one-time setup", { each: rupees(price.each), setup: rupees(price.setup) })}</p>
        {item.design && (design === null
          ? <p className="mt-1.5 text-[#b3261e]">{t("The design is no longer in this browser. Remove this line and design the box again.")}</p>
          : <Link href={`/design?design=${item.design}`} className="mt-1.5 inline-block underline underline-offset-4 hover:decoration-orange">{t("Edit your design")}</Link>)}
      </div>
      <p className="col-start-2 text-xl sm:col-start-3 sm:text-end">{rupees(price.total)}</p>
      <div className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2">
        <label htmlFor={id}>{t("Pieces")}</label>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          value={typed ?? item.quantity}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? `${id}-error` : undefined}
          onChange={(e) => {
            const value = e.target.value;
            setTyped(value);
            if (!quantityProblem(Number(value))) setQuantity(key, Number(value));
          }}
          onBlur={() => setTyped(null)}
          className={`${inputBox} h-11 !w-28 ${problem ? "border-[#b3261e]" : "border-ink/45"}`}
        />
        <button type="button" onClick={() => removeItem(key)} aria-label={t("Remove {name}", { name: t(product.name) })} className="py-2 underline underline-offset-4 hover:decoration-orange">{t("Remove")}</button>
        {problem && <p id={`${id}-error`} role="alert" className="w-full text-sm text-[#b3261e]">{t(problem)}</p>}
      </div>
    </li>
  );
}

export function CartView() {
  const t = useT();
  const cart = useCart();
  if (!cart) return <h1 className="h2">{t("Your cart")}</h1>;
  if (!cart.length) {
    return (
      <>
        <h1 className="h2">{t("Your cart is empty")}</h1>
        <p className="mt-6 text-lg text-ink/75">{t("Pick a box style, enter your size and add it here.")}</p>
        <Link href="/shop" className="btn mt-9 h-13 px-7">{t("See box styles")}</Link>
      </>
    );
  }
  return (
    <>
      <h1 className="h2">{t("Your cart")}</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-20">
        <ul className="border-t border-ink/30">{cart.map((i) => <Line key={itemKey(i)} item={i} />)}</ul>
        <section aria-labelledby="summary" className="h-fit rounded-2xl bg-cream p-7 lg:sticky lg:top-28 lg:p-8">
          <h2 id="summary" className="text-2xl font-light">{t("Summary")}</h2>
          <dl className="mt-6 grid gap-3">
            <div className="flex justify-between gap-4"><dt>{t("Items")}</dt><dd aria-live="polite">{rupees(cartTotal(cart))}</dd></div>
            <div className="flex justify-between gap-4"><dt>{t("Delivery")}</dt><dd className="text-ink/75">{t("Added at checkout")}</dd></div>
          </dl>
          <SampleNote />
          <Link href="/checkout" className="btn mt-7 h-13 w-full px-7">{t("Checkout")}</Link>
          <Link href="/shop" className="mt-5 block text-center underline underline-offset-4 hover:decoration-orange">{t("Add another product")}</Link>
        </section>
      </div>
    </>
  );
}
