import Link from "@/components/Link";
import { Suspense } from "react";
import { rich } from "@/components/rich";
import { ClearCart } from "@/components/ClearCart";
import { TransferForm } from "@/components/TransferForm";
import { methodNames } from "@/content/payments";
import { contact } from "@/content/site";
import { emailOn } from "@/lib/email";
import { invoiceLink } from "@/lib/order-links";
import { openOrder } from "@/lib/orders";
import { wallet } from "@/lib/payments";
import { rupees } from "@/lib/pricing";
import { getT, translated } from "@/lib/words";

// The address holds the order's key, so it must not be passed on to other sites.
export const generateMetadata = translated({ title: "Pay for your order", robots: { index: false }, referrer: "no-referrer" });

const link = "underline underline-offset-4 hover:decoration-orange";
const lead = "mt-6 max-w-xl text-lg text-ink/75";

async function Pay({ searchParams }: PageProps<"/[lang]/checkout/pay">) {
  const t = await getT();
  const { order: id, key } = await searchParams;
  const order = await openOrder(id, key);
  if (!order) {
    return (
      <>
        <h1 className="h2">{t("We could not open this order")}</h1>
        <p className={lead}>{t("The link may be incomplete. Open it again from our email, or contact us with your order number.")}</p>
        <Link href="/contact" className="btn mt-9 h-13 px-7">{t("Contact us")}</Link>
      </>
    );
  }
  const name = methodNames[order.method];
  const help = contact.whatsapp && <p className="mt-10 text-ink/75">{rich(t("Stuck? <a>Message us on WhatsApp</a>."), (words) => <a href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`Hello, I need help paying for order ${order.id}.`)}`} className={link}>{words}</a>)}</p>;

  if (order.status === "paid") {
    return (
      <>
        <ClearCart order={order.id} />
        <h1 className="h2">{t("We have your payment")}</h1>
        <p className={lead}>{t("{received} reached us for order {id}. Next we check your artwork and send you a proof.", { received: rupees(order.received), id: order.id })}</p>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href={`/track-order?order=${order.id}`} className="btn h-13 px-7">{t("Track your order")}</Link>
          <Link href={invoiceLink(order)} className={link}>{t("See your invoice")}</Link>
        </div>
      </>
    );
  }
  if (order.status === "cancelled") return <><h1 className="h2">{t("This order was cancelled")}</h1><p className={lead}>{t("Do not send any money for it. If this is a surprise, contact us.")}</p><Link href="/contact" className="btn mt-9 h-13 px-7">{t("Contact us")}</Link></>;
  if (order.status === "checking payment") {
    return (
      <>
        <ClearCart order={order.id} />
        <h1 className="h2">{t("Thank you. We are checking your transfer")}</h1>
        <p className={lead}>
          {t("We are looking for {due} with transaction ID {reference}.", { due: rupees(order.due), reference: order.reference })} {t(emailOn() ? "We email you as soon as we find it." : "Come back to this page, or use Track order, to see when we have found it.")}
        </p>
        <p className="mt-6 text-lg">{rich(t("Your order number is <a>{id}</a>.", { id: order.id }), (words) => <strong className="font-semibold">{words}</strong>)}</p>
        <Link href={`/track-order?order=${order.id}`} className="btn mt-9 h-13 px-7">{t("Track your order")}</Link>
        {help}
      </>
    );
  }
  const to = wallet(order.method);
  if (!to) return <><h1 className="h2">{t("Payment is not available right now")}</h1><p className={lead}>{t("Your order {id} is saved. Contact us and we will help you pay for it.", { id: order.id })}</p><Link href="/contact" className="btn mt-9 h-13 px-7">{t("Contact us")}</Link></>;
  return (
    <>
      <h1 className="h2">{t("Send {due} with {name}", { due: rupees(order.due), name })}</h1>
      {order.status === "payment failed" && <p role="status" className="mt-8 max-w-2xl rounded-lg border border-orange bg-orange/10 px-5 py-4">{order.reference ? t("We could not find a transfer with transaction ID {reference}. Check it in your app and send it again.", { reference: order.reference }) : t("We could not find your transfer. Check the transaction ID in your app and send it again.")}</p>}
      {order.test && <p role="status" className="mt-8 max-w-2xl rounded-lg border border-orange bg-orange/10 px-5 py-4">{t("This is a test order. Do not send real money. Type any transaction ID to go on.")}</p>}
      {order.total > order.due && <p className={lead}>{t("This is the advance. The other {due} is paid in cash when you get your order.", { due: rupees(order.total - order.due) })}</p>}
      <ol className="mt-10 grid max-w-2xl gap-8 border-t border-ink/30 pt-8">
        <li>
          <h2 className="text-2xl font-light">{t("1. Send the money")}</h2>
          <dl className="mt-4 grid gap-3 rounded-2xl bg-cream p-6">
            {[["Send to", t("{name} account", { name })], ["Account name", to.name], ["Account number", to.number], ["Amount", rupees(order.due)], ["Order number", order.id]].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-4"><dt className="text-ink/75">{t(k)}</dt><dd className="font-medium break-words select-all">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-ink/75">{t("Check that the account name matches before you confirm.")}</p>
        </li>
        <li>
          <h2 className="text-2xl font-light">{t("2. Tell us the transaction ID")}</h2>
          <p className="mt-2 text-ink/75">{t("You find it in the app and in the SMS you get after sending.")}</p>
          <TransferForm id={order.id} orderKey={order.key} />
        </li>
      </ol>
      {help}
    </>
  );
}

export default async function PayPage(props: PageProps<"/[lang]/checkout/pay">) {
  const t = await getT();
  return (
    <main className="min-h-[70svh] bg-ivory pt-32 pb-24 lg:pt-44">
      <div className="wrap"><Suspense fallback={<p role="status" className="text-lg">{t("Opening your order")}</p>}><Pay {...props} /></Suspense></div>
    </main>
  );
}
