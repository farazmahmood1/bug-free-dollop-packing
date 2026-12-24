import { getT } from "@/lib/words";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { CustomBand } from "@/components/CustomBand";
import { FaqList } from "@/components/FaqList";
import { ProductCard } from "@/components/ProductCard";
import { SolutionHero } from "@/components/SolutionHero";
import { Rise } from "@/components/Rise";
import { products } from "@/content/products";
import { faqGroup } from "@/content/faqs";
import { solutions } from "@/content/solutions";

export const generateStaticParams = () => solutions.map((s) => ({ slug: s.slug }));

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return solutions.find((s) => s.slug === slug);
};

export async function generateMetadata({ params }: PageProps<"/[lang]/solutions/[slug]">): Promise<Metadata> {
  const s = await find(params);
  if (!s) return {};
  const t = await getT();
  return { title: t(s.title), description: t(s.intro) };
}

export default async function SolutionPage({ params }: PageProps<"/[lang]/solutions/[slug]">) {
  const t = await getT();
  const s = await find(params);
  if (!s) notFound();
  const picks = s.products.flatMap((slug) => products.filter((p) => p.slug === slug));

  return (
    <main className="bg-ivory">
      <SolutionHero solution={s} />

      <section className="wrap grid gap-12 py-20 lg:grid-cols-2 lg:gap-22 lg:py-32">
        <div className="self-center">
          <h2 className="h2"><Rise text={s.detail.title} /></h2>
          <p data-reveal="up" className="mt-7 max-w-lg text-lg text-ink/75">{t(s.detail.text)}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:gap-4.5">
          {s.detail.images.map((src) => (
            <div key={src} data-reveal="photo" className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-sand">
              <Image src={src} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      <section className="wrap pb-20 lg:pb-32">
        <div className="flex items-end justify-between gap-6">
          <h2 className="h2"><Rise text={`Shop for ${s.name.toLowerCase()}`} /></h2>
          <Link href="/shop" className="btn h-11 px-5">{t("See all")}</Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4.5 gap-y-8 lg:grid-cols-4">
          {picks.map((p) => <li key={p.slug} data-reveal="card"><ProductCard product={p} /></li>)}
        </ul>
      </section>

      <section className="bg-cream py-20 lg:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="max-w-[9em] text-[clamp(1.9rem,2vw,2.5rem)] leading-tight font-light"><Rise text="Frequently asked questions" /></h2>
            <Link href="/faq" className="btn mt-7 h-10 px-5">{t("View all")}</Link>
          </div>
          <FaqList items={faqGroup("general").slice(1)} />
        </div>
      </section>

      <CustomBand />
    </main>
  );
}
