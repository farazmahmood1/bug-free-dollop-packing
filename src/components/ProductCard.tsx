"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import Link from "@/components/Link";
import { options } from "@/content/prices";
import type { Product } from "@/content/products";

export function ProductCard({ product: p }: { product: Product }) {
  const t = useT();
  return (
    <Link href={`/shop/${p.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-cream">
        <Image
          src={p.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <h2 className="mt-4">{t(p.name)}</h2>
      <p className="mt-0.5 font-medium underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-orange">
        {t(Object.hasOwn(options, p.slug) ? "See price" : "Get a price")}
      </p>
    </Link>
  );
}
