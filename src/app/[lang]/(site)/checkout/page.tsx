import { connection } from "next/server";
import { Suspense } from "react";
import { Checkout } from "@/components/Checkout";
import { currentAccount, listBranches } from "@/lib/account";
import { available } from "@/lib/payments";
import { paymentMode } from "@/lib/stripe";
import { getT, translated } from "@/lib/words";

export const generateMetadata = translated({ title: "Checkout", robots: { index: false } });

async function Ready() {
  const t = await getT();
  await connection();
  const methods = available();
  // If the database is down the page still opens, without the discount. Paying then explains the problem.
  const account = await currentAccount().catch(() => null);
  const branches = account ? await listBranches(account.id).catch(() => []) : [];
  const test = methods.some((m) => m.test);
  // Visitors to the real site do not need to know how to fix it.
  const note = methods.length
    ? test && `Test mode. No real money is taken.${paymentMode() === "test" ? " Pay with Stripe's test card 4242 4242 4242 4242." : ""}`
    : process.env.NODE_ENV === "production"
      ? "Online payment is not available yet. Please contact us to place an order."
      : "No way to pay is switched on yet. Add your Stripe key, or your JazzCash or Easypaisa account, to .env.local and restart the site.";
  return (
    <>
      {note && <p role="status" className="mt-8 rounded-lg border border-orange bg-orange/10 px-5 py-4">{t(note)}</p>}
      <Checkout
        methods={methods.map(({ id, name }) => ({ id, name }))}
        account={account && { name: account.name, email: account.email, phone: account.phone, company: account.company, discount: account.discount }}
        branches={branches}
      />
    </>
  );
}

export default async function CheckoutPage() {
  const t = await getT();
  return (
    <main className="min-h-[70svh] bg-ivory pt-32 pb-24 lg:pt-44">
      <div className="wrap">
        <h1 className="h2">{t("Checkout")}</h1>
        <Suspense fallback={<div className="min-h-[60svh]" aria-busy="true" />}><Ready /></Suspense>
      </div>
    </main>
  );
}
