"use client";

import { useT } from "@/components/Lang";
import Link from "@/components/Link";
import { useCart } from "@/lib/cart";

export function CartLink() {
  const t = useT();
  const count = useCart()?.length ?? 0;
  return (
    <Link
      href="/cart"
      aria-label={t(count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart")}
      className="relative grid size-10 place-items-center rounded-md border border-ink transition-colors hover:bg-ink hover:text-cream"
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        <path d="M2 3h2.5l2 9h8.5l2-6.5H5.2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="7.5" cy="15.8" r="1.1" />
        <circle cx="14" cy="15.8" r="1.1" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-2 -end-2 grid h-5 min-w-5 place-items-center rounded-full bg-orange px-1 text-xs font-semibold text-ink">{count}</span>
      )}
    </Link>
  );
}
