import { getT } from "@/lib/words";
import { social } from "@/lib/social";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { Blocks } from "@/components/Blocks";
import { CustomBand } from "@/components/CustomBand";
import { JsonLd } from "@/components/JsonLd";
import { ShareButton } from "@/components/ShareButton";
import { Rise } from "@/components/Rise";
import { EnglishOnly } from "@/components/EnglishOnly";
import { articles, formatDate, readingTime } from "@/content/articles";

export const generateStaticParams = () => articles.map((a) => ({ slug: a.slug }));

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return articles.find((a) => a.slug === slug);
};

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const a = await find(params);
  return a
    ? { title: a.title, description: a.summary, openGraph: { ...social, type: "article", title: a.title, description: a.summary, publishedTime: a.date, images: a.image } }
    : {};
}

const h2 = "text-[clamp(2rem,3.1vw,3.75rem)] leading-[1.2] font-light tracking-[-0.02em] text-balance";

export default async function ArticlePage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const t = await getT();
  const a = await find(params);
  if (!a) notFound();
  const others = articles.filter((o) => o !== a);
  const more = [...others.filter((o) => o.category === a.category), ...others.filter((o) => o.category !== a.category)].slice(0, 3);
  const facts = [["Author", "The Package House"], ["Date", formatDate(a.date)], ["Reading time", readingTime(a)]];

  return (
    <main className="bg-ivory">
      <JsonLd
        data={{
          "@type": "BlogPosting",
          headline: a.title,
          description: a.summary,
          datePublished: a.date,
          articleSection: a.category,
          author: { "@type": "Organization", name: "The Package House" },
        }}
      />
      <article lang="en" dir="ltr">
        <header className="wrap pt-30 lg:pt-[8.7rem]">
          <nav aria-label={t("Breadcrumb")} className="flex gap-2">
            <Link href="/blog" className="nav-link font-semibold">{t("Blog")}</Link>
            <span aria-hidden>/</span>
            <span>{t(a.category)}</span>
          </nav>
          <h1 className="mt-6 max-w-[14em] text-[clamp(2.5rem,5.1vw,6.1rem)] leading-[1.14] font-light tracking-[-0.03em] text-balance"><Rise now text={a.title} /></h1>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-8 lg:mt-20">
            <dl className="flex flex-wrap gap-x-16 gap-y-5 lg:gap-x-24">
              {facts.map(([name, value]) => (
                <div key={name}>
                  <dt className="font-semibold">{t(name)}</dt>
                  <dd className="mt-1">{value}</dd>
                </div>
              ))}
            </dl>
            <ShareButton title={a.title} />
          </div>
          <div className="photo-now relative mt-10 aspect-[4/3] overflow-hidden rounded-2xl bg-sand sm:aspect-[1.75] lg:mt-20">
            <Image src={a.image} alt={a.alt} fill loading="eager" fetchPriority="high" sizes="(min-width: 1640px) 1512px, 92vw" className="object-cover" />
          </div>
        </header>

        <div className="wrap mt-8"><EnglishOnly text="This article is in English." /></div>
        <section className="mt-16 bg-[#e6e5da] py-16 lg:mt-28 lg:py-22">
          <div className="wrap grid gap-10 lg:grid-cols-[51fr_49fr] lg:gap-0">
            <div>
              <h2 className={h2}><Rise text="The short version" /></h2>
              <p data-reveal="up" className="mt-8 max-w-[38rem] text-lg leading-relaxed lg:mt-14">{a.short.text}</p>
            </div>
            <div data-reveal="photo" className="drift relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
              <Image src={a.short.image} alt="" fill sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />
            </div>
          </div>
        </section>

        <div className="wrap py-8 lg:py-12">
          {a.sections.map((s) => (
            <section key={s.title} className="grid gap-6 py-10 lg:grid-cols-[51fr_49fr] lg:gap-0 lg:py-16">
              <h2 className={`max-w-[10em] ${h2}`}><Rise text={s.title} /></h2>
              <div data-reveal="up" className="max-w-[38.5rem] space-y-5 text-lg leading-relaxed lg:pt-3">
                <Blocks blocks={s.body} />
              </div>
            </section>
          ))}
        </div>
      </article>

      <section className="border-t border-ink/25">
        <div className="wrap py-16 lg:py-24">
          <h2 className="text-[clamp(2rem,2.55vw,3.05rem)] leading-tight font-light tracking-[-0.02em]"><Rise text="Read next" /></h2>
          <ul className="mt-10 grid gap-x-6.5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((o) => <li key={o.slug} data-reveal="card"><ArticleCard article={o} /></li>)}
          </ul>
        </div>
      </section>
      <CustomBand />
    </main>
  );
}
