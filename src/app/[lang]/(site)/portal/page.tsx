import Link from "@/components/Link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Branches } from "@/components/portal/Branches";
import { OrderAgain } from "@/components/portal/OrderAgain";
import { contact } from "@/content/site";
import { stages } from "@/content/tracking";
import { currentAccount, listBranches } from "@/lib/account";
import { invoiceLink, payLink } from "@/lib/order-links";
import { ordersOf } from "@/lib/orders";
import { describe, number, rupees } from "@/lib/pricing";
import { signOutAction } from "./actions";
import { dayIn, eachPart, localLink } from "@/lib/lang";
import { getLang, getT, translated } from "@/lib/words";

export const generateMetadata = translated({ title: "Business portal", robots: { index: false }, referrer: "same-origin" });

const link = "underline underline-offset-4 hover:decoration-orange";

async function Portal() {
  const t = await getT();
  const lang = await getLang();
  const account = await currentAccount();
  if (!account) redirect(localLink(lang, "/portal/login"));
  const [orders, branches] = await Promise.all([ordersOf(account.email), listBranches(account.id)]);
  const title = "text-[clamp(1.6rem,2vw,2.3rem)] font-light";
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="h2">{account.company}</h1>
          <p className="mt-4 text-lg text-ink/75">{t("Signed in as {name}, {email}", { name: account.name, email: account.email })}</p>
        </div>
        <form action={signOutAction}><input type="hidden" name="lang" value={lang} /><button type="submit" className={link}>{t("Sign out")}</button></form>
      </div>

      <div className="mt-12 grid gap-4.5 md:grid-cols-3">
        <div className="rounded-2xl bg-cream p-7">
          <p className="text-ink/75">{t("Your price")}</p>
          <p className="mt-2 text-3xl font-light">{t(account.discount ? `${account.discount}% off` : "Shop price")}</p>
          <p className="mt-2 text-ink/75">{t(account.discount ? "Taken off every item at checkout, for every branch." : "Order often? Ask us about a business discount.")}</p>
        </div>
        <div className="rounded-2xl bg-cream p-7">
          <p className="text-ink/75">{t("Your contact")}</p>
          <p className="mt-2 text-3xl font-light">{t("Talk to us")}</p>
          <p className="mt-2">{contact.whatsapp ? <a href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`Hello, this is ${account.name} from ${account.company}.`)}`} className={link}>{t("Message us on WhatsApp")}</a> : <Link href="/contact" className={link}>{t("Send us a message")}</Link>}</p>
        </div>
        <div className="flex flex-col rounded-2xl bg-forest p-7 text-white">
          <p className="text-white/80">{t("Something new?")}</p>
          <p className="mt-2 text-3xl font-light">{t("Start an order")}</p>
          <Link href="/shop" className="mt-auto pt-4 underline underline-offset-4 hover:decoration-orange">{t("See the shop")}</Link>
        </div>
      </div>

      <section className="mt-16">
        <h2 className={title}>{t("Your orders")}</h2>
        {orders.length === 0 && <p className="mt-4 text-lg text-ink/75">{t("Orders you place with {email} show here.", { email: account.email })}</p>}
        <ul className="mt-6 border-t border-ink/30">
          {orders.map((o) => {
            const status = o.status === "paid" ? stages.find((s) => s.id === o.stage)!.name : o.status === "checking payment" ? "Checking your transfer" : o.status === "cancelled" ? "Cancelled" : "Not paid";
            const rest = o.total - o.received;
            return (
              <li key={o.id} className="grid gap-x-8 gap-y-4 border-b border-ink/30 py-6 md:grid-cols-[1fr_auto]">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-1"><strong className="font-semibold">{o.id}</strong><span className="rounded-full bg-sand px-3 py-0.5 text-sm">{t(status)}</span><span className="text-ink/75">{dayIn(lang, o.at, "short")}, {t(o.city)}</span></p>
                  <ul className="mt-3 grid gap-1">{o.items.map((i, n) => <li key={n}>{number(i.quantity)} x {t(i.name)}<span className="block text-sm text-ink/75">{eachPart(t, describe(i))}</span></li>)}</ul>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:flex-col md:items-end">
                  <p className="text-xl">{rupees(o.total)}{o.status === "paid" && rest > 0 && <span className="block text-end text-sm text-ink/75">{t("{rest} still to pay in cash", { rest: rupees(rest) })}</span>}</p>
                  <p className="flex flex-wrap gap-x-5 gap-y-2">
                    {o.invoice && <a href={invoiceLink(o)} target="_blank" className={link}>{t("Invoice")}</a>}
                    {o.method !== "card" && (o.status === "waiting for payment" || o.status === "payment failed") && <Link href={payLink(o)} className={link}>{t("Pay now")}</Link>}
                    <OrderAgain id={o.id} items={o.items.map(({ slug, size, board, print, finish, quantity, ink, strip }) => ({ slug, size, board, print, finish, quantity, ink, strip }))} />
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className={title}>{t("Your branches")}</h2>
        <p className="mt-2 text-ink/75">{t("Save each address once, then choose it at checkout.")}</p>
        <Branches branches={branches} />
      </section>
    </>
  );
}

export default async function PortalPage() {
  const t = await getT();
  return (
    <main className="min-h-[70svh] bg-ivory pt-32 pb-24 lg:pt-44">
      <div className="wrap"><Suspense fallback={<p role="status" className="text-lg">{t("Opening your account")}</p>}><Portal /></Suspense></div>
    </main>
  );
}
