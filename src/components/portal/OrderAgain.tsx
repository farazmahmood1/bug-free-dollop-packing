"use client";

import { useOpen, useT } from "@/components/Lang";
import { useState } from "react";
import { addToCart } from "@/lib/cart";
import { type Item, readItem } from "@/lib/pricing";
import { addNote } from "../checkoutDraft";

/** Puts an old order in the cart. We keep the approved artwork, so the note tells us which order to copy it from. */
export function OrderAgain({ id, items }: { id: string; items: Item[] }) {
  const t = useT();
  const open = useOpen();
  const [problem, setProblem] = useState<string | null>(null);
  return (
    <span>
      <button
        type="button"
        className="font-semibold underline underline-offset-4 hover:decoration-orange"
        onClick={() => {
          const ready = items.map(readItem).filter((i) => i !== null);
          if (ready.length < items.length) return setProblem("Something in this order has changed. Contact us to repeat it.");
          for (const item of ready) {
            const wrong = addToCart(item);
            if (wrong) return setProblem(wrong);
          }
          addNote(`Repeat of ${id}. Use the same artwork.`);
          open("/cart");
        }}
      >
        {t("Order again")}
      </button>
      {problem && <span role="alert" className="block max-w-56 text-sm text-[#b3261e]">{t(problem)}</span>}
    </span>
  );
}
