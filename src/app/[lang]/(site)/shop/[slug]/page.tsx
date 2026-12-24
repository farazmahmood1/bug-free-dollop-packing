import { getT } from "@/lib/words";
import { social } from "@/lib/social";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { BoxBuilder } from "@/components/BoxBuilder";
import { Configurator } from "@/components/Configurator";
import { ProductCard } from "@/components/ProductCard";
import { Rise } from "@/components/Rise";
import { options } from "@/content/prices";
import { boxShape } from "@/lib/box";
import { groups, products } from "@/content/products";

export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return products.find((p) => p.slug === slug);
};

export async function generateMetadata({ params }: PageProps<"/[lang]/shop/[slug]">): Promise<Metadata> {
  const p = await find(params);
  if (!p) return {};
  const t = await getT();
  const title = t(p.name), description = t(p.text);
  return { title, description, openGraph: { ...social, title, description, images: p.image } };
}

export default async function ProductPage({ params }: PageProps<"/[lang]/shop/[slug]">) {
  const t = await getT();
  const p = await find(params);
  if (!p) notFound();
  const group = groups.find((g) => g.id === p.group)!;
  const related = [...products.filter((o) => o.group === p.group), ...products.filter((o) => o.group !== p.group)]
    .filter((o) => o !== p)
    .slice(0, 4);

  const shape = boxShape(p.slug);
  // One link for each box people can design, in the same board as this one where there is a choice.
  const styles = [["mailer", "Mailer box"], ["tuck", "Tuck-end carton"], ["carton", "Shipping carton"]].map(([id, name]) => {
    const same = products.filter((o) => boxShape(o.slug) === id);
    return { name, here: id === shape, href: `/shop/${(same.find((o) => o.materials[0] === p.materials[0]) ?? same[0]).slug}` };
  });

  return (
    <main className="bg-ivory pt-28 pb-24 lg:pt-36">
      <div className="wrap">
        <nav aria-label={t("Breadcrumb")} className="flex flex-wrap gap-2 text-ink/75">
          <Link href="/shop" className="nav-link">{t("Shop")}</Link>
          <span aria-hidden>/</span>
          <Link href={`/shop?category=${group.id}`} className="nav-link">{t(group.name)}</Link>
        </nav>
        {shape ? (
          <BoxBuilder key={p.slug} product={p} twin={products.find((o) => o !== p && boxShape(o.slug) === shape)!} styles={styles} />
        ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-22">
          <div className="h-fit lg:sticky lg:top-28">
            <div className="photo-now relative aspect-square overflow-hidden rounded-2xl bg-cream">
              <Image src={p.image} alt={t(p.name)} fill loading="eager" sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div className="lg:py-6">
            <h1 className="h2"><Rise now text={p.name} /></h1>
            <p className="mt-6 max-w-lg text-xl font-light">{t(p.text)}</p>
            <dl className="mt-10 border-t border-ink/30">
              {p.specs.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-ink/30 py-4">
                  <dt className="text-ink/75">{t(k)}</dt>
                  <dd>{t(v)}</dd>
                </div>
              ))}
            </dl>
            {Object.hasOwn(options, p.slug) ? (
              <Configurator key={p.slug} slug={p.slug} />
            ) : (
              <Link href={`/contact?product=${p.slug}`} className="btn mt-10 h-13 px-7">{t("Get a price")}</Link>
            )}
          </div>
        </div>
        )}
        <section className="mt-24">
          <h2 className="text-[clamp(1.9rem,2.6vw,3.2rem)] font-light"><Rise text="More products" /></h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4.5 gap-y-8 lg:grid-cols-4">
            {related.map((o) => <li key={o.slug} data-reveal="card"><ProductCard product={o} /></li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}
