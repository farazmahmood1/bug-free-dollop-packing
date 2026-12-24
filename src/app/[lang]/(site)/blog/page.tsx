import Image from "next/image";
import Link from "@/components/Link";
import { ArticleMeta } from "@/components/ArticleCard";
import { ArticleGrid } from "@/components/ArticleGrid";
import { CustomBand } from "@/components/CustomBand";
import { Rise } from "@/components/Rise";
import { articles } from "@/content/articles";
import { translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Packaging guides and articles",
  description: "Practical guides from The Package House on measuring a product, choosing a box, preparing artwork and wasting less packaging.",
});

export default function BlogPage() {
  const [first, ...rest] = articles;
  return (
    <main className="bg-ivory">
      <div className="wrap pt-32 pb-16 lg:pt-[10.5rem] lg:pb-24">
        <h1 className="text-[clamp(2.9rem,5.1vw,6.1rem)] leading-[1.15] font-light tracking-[-0.03em]"><Rise now text="Latest articles" /></h1>
        <article className="group relative mt-10 grid gap-7 lg:mt-16 lg:grid-cols-[57.4fr_40.8fr] lg:gap-[1.8%]">
          <div className="photo-now relative aspect-[5/3] overflow-hidden rounded-2xl bg-sand">
            <Image src={first.image} alt={first.alt} fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 53vw, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
          <div className="up-now flex flex-col justify-end">
            <ArticleMeta article={first} />
            <h2 lang="en" dir="auto" className="mt-4 max-w-[16em] text-[clamp(1.7rem,1.85vw,2.2rem)] leading-[1.3] font-normal">
              <Link href={`/blog/${first.slug}`} className="after:absolute after:inset-0">{first.title}</Link>
            </h2>
            <p lang="en" dir="auto" className="mt-3 max-w-lg text-lg">{first.summary}</p>
            <span aria-hidden className="btn mt-8 size-13 group-hover:bg-orange group-hover:text-ink">
              <svg viewBox="0 0 20 20" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 10h16M12.5 4.5 18 10l-5.5 5.5" /></svg>
            </span>
          </div>
        </article>
      </div>
      <div className="border-t border-ink/25">
        <div className="wrap py-16 lg:py-24"><ArticleGrid articles={rest} /></div>
      </div>
      <CustomBand />
    </main>
  );
}
