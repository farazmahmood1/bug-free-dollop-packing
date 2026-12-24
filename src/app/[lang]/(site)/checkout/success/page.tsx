import Link from "@/components/Link";
import { Suspense } from "react";
import { ClearCart } from "@/components/ClearCart";
import { emailOn } from "@/lib/email";
import { rupees } from "@/lib/pricing";
import { canPay, paymentMode, recordPayment, stripe } from "@/lib/stripe";
import { getT, translated } from "@/lib/words";

export const generateMetadata = translated({ title: "Your order", robots: { index: false } });

async function find(id: unknown) {
  if (typeof id !== "string" || !/^cs_[A-Za-z0-9_]{5,200}$/.test(id) || !canPay(paymentMode())) return null;
  try {
    return await stripe().checkout.sessions.retrieve(id);
  } catch (error) {
    console.error("Could not look up a payment", error);
    return null;
  }
}

async function Message({ title, text, href, link }: { title: string; text: string; href: string; link: string }) {
  const t = await getT();
  return (
    <>
      <h1 className="h2">{t(title)}</h1>
      <p className="mt-6 max-w-xl text-lg text-ink/75">{t(text)}</p>
      <Link href={href} className="btn mt-9 h-13 px-7">{t(link)}</Link>
    </>
  );
}

const next = [
  ["We check your artwork", "If something is missing, we contact you by email or phone."],
  ["You approve the proof", "We send a proof showing the layout. Nothing is printed until you approve it."],
  ["We print and deliver", "We tell you the expected delivery date once the proof is approved."],
];

async function Result({ searchParams }: Pick<PageProps<"/[lang]/checkout/success">, "searchParams">) {
  const t = await getT();
  const session = await find((await searchParams).session_id);
  if (!session) return <Message title="We could not find this order" text="If you have paid, your payment is safe. Contact us with the name and email you used and we will check it." href="/contact" link="Contact us" />;
  if (session.payment_status === "unpaid") return <Message title="Payment not finished" text="We have not received a payment for this order. Your cart is still saved." href="/checkout" link="Back to checkout" />;

  // Stripe also tells us directly. This covers the moment before that message arrives.
  try { await recordPayment(session); } catch (error) { console.error("Could not record a payment", error); }

  const id = session.client_reference_id ?? "";
  const rows = [["Order number", id], ["Paid", rupees((session.amount_total ?? 0) / 100)], ["Email", session.customer_details?.email ?? session.customer_email ?? ""]];
  return (
    <>
      <ClearCart order={id} />
      <svg viewBox="0 0 40 40" className="mb-8 size-14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        <circle cx="20" cy="20" r="18" />
        <path d="m12 20.5 5.5 5.5L28.5 15" />
      </svg>
      <h1 className="h2">{t("Thank you for your order")}</h1>
      <p className="mt-6 max-w-xl text-lg text-ink/75">
        {t("We have your payment.")} {t(emailOn() ? "We are emailing you a confirmation." : "Keep the order number in case you need to contact us.")} {!session.livemode && t("This was a test, so no money was taken.")}
      </p>
      <dl className="mt-10 max-w-xl border-t border-ink/30">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-ink/30 py-4">
            <dt className="text-ink/75">{t(k)}</dt>
            <dd className="font-medium break-words">{v}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-16 text-[clamp(1.6rem,2vw,2.3rem)] font-light">{t("What happens next")}</h2>
      <ol className="mt-6 grid gap-8 md:grid-cols-3">
        {next.map(([title, text], i) => (
          <li key={title} className="border-t border-ink/30 pt-4">
            <p className="font-medium">{i + 1}. {t(title)}</p>
            <p className="mt-2 max-w-sm text-ink/75">{t(text)}</p>
          </li>
        ))}
      </ol>
      <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Link href={`/track-order?order=${id}`} className="btn h-13 px-7">{t("Track your order")}</Link>
        <Link href="/shop" className="underline underline-offset-4 hover:decoration-orange">{t("Back to the shop")}</Link>
      </div>
    </>
  );
}

export default async function SuccessPage({ searchParams }: PageProps<"/[lang]/checkout/success">) {
  const t = await getT();
  return (
    <main className="min-h-[70svh] bg-ivory pt-32 pb-24 lg:pt-44">
      <div className="wrap">
        <Suspense fallback={<p role="status" className="text-lg">{t("Checking your payment")}</p>}><Result searchParams={searchParams} /></Suspense>
      </div>
    </main>
  );
}
