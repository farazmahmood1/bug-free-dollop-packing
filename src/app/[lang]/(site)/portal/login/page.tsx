import Link from "@/components/Link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignIn } from "@/components/portal/SignIn";
import { currentAccount } from "@/lib/account";
import { databaseReady } from "@/lib/db";
import { rich } from "@/components/rich";
import { localLink } from "@/lib/lang";
import { getLang, getT, translated } from "@/lib/words";

export const generateMetadata = translated({ title: "Business sign in", robots: { index: false } });

async function Form() {
  const t = await getT();
  await connection();
  if (!databaseReady()) return <p role="status" className="mt-8 rounded-lg border border-orange bg-orange/10 px-5 py-4">{t("Sign in is not available yet. Please contact us instead.")}</p>;
  if (await currentAccount().catch(() => null)) redirect(localLink(await getLang(), "/portal"));
  return <SignIn />;
}

export default async function PortalLoginPage() {
  const t = await getT();
  return (
    <main className="min-h-[70svh] bg-ivory pt-32 pb-24 lg:pt-44">
      <div className="wrap">
        <div className="max-w-md">
          <h1 className="h2">{t("Business sign in")}</h1>
          <p className="mt-5 text-lg text-ink/75">{t("Type your work email and we will send you a code. There is no password.")}</p>
          <Suspense fallback={<div className="min-h-48" aria-busy="true" />}><Form /></Suspense>
          <p className="mt-10 text-ink/75">{rich(t("No account yet? <a>Apply here</a>."), (words) => <Link href="/b2b-portal#apply" className="text-ink underline underline-offset-4 hover:decoration-orange">{words}</Link>)}</p>
        </div>
      </div>
    </main>
  );
}
