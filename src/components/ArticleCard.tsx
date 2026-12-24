"use client";

import { useT } from "@/components/Lang";
import Image from "next/image";
import Link from "@/components/Link";
import { type Article, formatDate } from "@/content/articles";

export function ArticleMeta({ article }: { article: Article }) {
  const t = useT();
  return (
    <p className="flex gap-3">
      <span className="font-semibold">{t(article.category)}</span>
      <time dateTime={article.date}>{formatDate(article.date)}</time>
    </p>
  );
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group relative">
      <div className="relative aspect-[5/3] overflow-hidden rounded-2xl bg-sand">
        <Image src={article.image} alt="" fill sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
      </div>
      <div className="mt-6"><ArticleMeta article={article} /></div>
      <h3 lang="en" dir="auto" className="mt-3 text-[1.4rem] leading-snug font-normal text-balance">
        <Link href={`/blog/${article.slug}`} className="decoration-orange underline-offset-4 after:absolute after:inset-0 group-hover:underline">{article.title}</Link>
      </h3>
    </article>
  );
}
