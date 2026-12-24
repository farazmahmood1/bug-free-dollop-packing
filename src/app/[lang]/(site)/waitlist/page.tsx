import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FeatureTabs } from "@/components/FeatureTabs";
import { SignupForm, WaitlistForm } from "@/components/SignupForm";
import { Rise } from "@/components/Rise";
import { waitlist } from "@/content/resources";
import { getT, translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Waitlist",
  description: "Join The Package House email list to hear first about new packaging products, Rewards and the B2B portal.",
});

export default async function WaitlistPage() {
  const t = await getT();
  if (!waitlist.open) notFound();
  return (
    <main className="bg-ivory">
      <section className="wrap grid gap-12 pt-32 pb-16 lg:grid-cols-[50.8fr_49.2fr] lg:gap-0 lg:pt-[9rem] lg:pb-20">
        <div className="self-center lg:pe-[4.7vw] lg:ps-[2.9vw]">
          <h1 className="text-[clamp(2.2rem,2.55vw,3.05rem)] leading-tight font-light tracking-[-0.02em]"><Rise now text={waitlist.title} /></h1>
          <p className="mt-4 mb-9 max-w-xl text-xl leading-snug font-light">{t(waitlist.text)}</p>
          <Suspense fallback={<SignupForm kind="waitlist" />}>
            <WaitlistForm />
          </Suspense>
        </div>
        <div className="photo-now relative order-first aspect-square overflow-hidden rounded-2xl bg-ink lg:order-none">
          <Image src={waitlist.image} alt={t("Hands holding three clear cups of yogurt and fruit")} fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 46vw, 92vw" className="object-cover" />
        </div>
      </section>

      <section className="wrap pt-6 pb-20 lg:pb-24">
        <h2 className="text-[clamp(2rem,2.55vw,3.05rem)] leading-tight font-light tracking-[-0.02em]"><Rise text="Coming soon" /></h2>
        <ul className="mt-9 grid grid-cols-2 gap-x-4.5 gap-y-8 lg:grid-cols-4">
          {waitlist.soon.map((p) => (
            <li key={p.name} data-reveal="card">
              <div className="relative aspect-square overflow-hidden rounded-lg bg-cream">
                <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 23vw, 46vw" className="object-cover" />
                <span aria-hidden className="absolute top-3 end-0 rounded-s-sm bg-ink px-1 py-2 text-[0.6rem] font-semibold tracking-wide text-cream uppercase [writing-mode:vertical-rl] lg:px-1.5 lg:py-3 lg:text-base">{t("Coming soon")}</span>
              </div>
              <h3 className="mt-4">{t(p.name)}</h3>
            </li>
          ))}
        </ul>
      </section>

      <FeatureTabs {...waitlist.making} />
      <FeatureTabs {...waitlist.design} dark />
    </main>
  );
}
