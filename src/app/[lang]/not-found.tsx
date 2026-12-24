import Link from "@/components/Link";
import { SiteFrame } from "@/components/SiteFrame";
import { getT, translated } from "@/lib/words";

export const generateMetadata = translated({ title: "Page not found" });

export default async function NotFound() {
  const t = await getT();
  return (
    <SiteFrame>
      <main className="min-h-[70svh] bg-ivory pt-32 pb-24 lg:pt-44">
        <div className="wrap">
          <h1 className="h2">{t("Page not found")}</h1>
          <p className="mt-6 text-lg text-ink/75">{t("The link may be old or mistyped.")}</p>
          <Link href="/shop" className="btn mt-9 h-13 px-7">{t("See box styles")}</Link>
        </div>
      </main>
    </SiteFrame>
  );
}
