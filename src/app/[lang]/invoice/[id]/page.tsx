import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrintButton } from "@/components/PrintButton";
import { business } from "@/content/business";
import { methodNames } from "@/content/payments";
import { priceBook } from "@/content/prices";
import { contact, whatsappText } from "@/content/site";
import { openOrder } from "@/lib/orders";
import { describe, number, rupees } from "@/lib/pricing";

// The address holds the order's key, so it must not be passed on to other sites.
export const metadata: Metadata = { title: "Invoice", robots: { index: false }, referrer: "no-referrer" };

const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" });

/** Made by itself for every paid order. The link is in the confirmation email and on the admin page. */
async function Invoice({ params, searchParams }: PageProps<"/[lang]/invoice/[id]">) {
  const [{ id }, { key }] = await Promise.all([params, searchParams]);
  const o = await openOrder(id, key);
  if (!o?.invoice || !o.paid_at) notFound();
  const rest = o.total - o.received;
  const pickup = o.area === priceBook.delivery.find((d) => d.id === "pickup")?.name;
  const from = [business.legalName, contact.address, contact.phone, contact.email, business.ntn && `NTN ${business.ntn}`, business.strn && `STRN ${business.strn}`].filter(Boolean);
  const to = [o.name, ...(pickup ? [] : [o.address, o.city]), o.phone, o.email];
  const sums: [string, string][] = [
    ["Items", rupees(o.items.reduce((sum, i) => sum + i.total, 0))],
    ...(o.discount ? [["Business discount", `-${rupees(o.discount)}`] as [string, string]] : []),
    [pickup ? "Pickup" : "Delivery", o.delivery ? rupees(o.delivery) : "Free"],
  ];
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-6">
        <Image src="/logo-mark.png" alt="" width={128} height={128} loading="eager" className="size-16" />
        <div className="print:hidden"><PrintButton /></div>
      </div>
      {(o.test || o.status === "cancelled") && <p className="mt-8 rounded-lg border border-orange px-5 py-3 font-semibold">{o.status === "cancelled" ? "This order was cancelled." : "Test order. No money was taken."}</p>}
      <h1 className="mt-8 text-5xl font-light">Invoice</h1>
      <dl className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-3">
        {[["Invoice number", `INV-${o.invoice}`], ["Date", day(o.paid_at)], ["Order number", o.id]].map(([k, v]) => <div key={k}><dt className="text-sm text-ink/75">{k}</dt><dd className="font-medium">{v}</dd></div>)}
      </dl>
      <div className="mt-8 grid gap-8 border-t border-ink/30 pt-6 sm:grid-cols-2">
        {([["From", from], ["To", to]] as const).map(([title, lines]) => <div key={title}><h2 className="text-sm text-ink/75">{title}</h2>{lines.map((l, i) => <p key={i} className={`break-words ${i ? "" : "font-medium"}`}>{l}</p>)}</div>)}
      </div>
      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b border-ink text-sm">{["Item", "Pieces", "Each", "Setup", "Total"].map((h, i) => <th key={h} className={`py-2 font-medium ${i ? "pl-4 text-right" : ""} ${i > 0 && i < 4 ? "max-sm:hidden print:table-cell" : ""}`}>{h}</th>)}</tr></thead>
          <tbody>
            {o.items.map((i, n) => (
              <tr key={n} className="border-b border-ink/25 align-top">
                <td className="py-3"><p className="font-medium">{i.name}</p><p className="text-sm text-ink/75">{describe(i)}</p><p className="mt-1 text-sm sm:hidden print:hidden">{number(i.quantity)} at {rupees(i.each)} each, plus {rupees(i.setup)} setup</p></td>
                {[number(i.quantity), rupees(i.each), rupees(i.setup), rupees(i.total)].map((v, k) => <td key={k} className={`py-3 pl-4 text-right whitespace-nowrap tabular-nums ${k < 3 ? "max-sm:hidden print:table-cell" : ""}`}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="mt-6 ml-auto grid max-w-sm gap-2 tabular-nums">
        {sums.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-ink/75">{k}</dt><dd>{v}</dd></div>)}
        <div className="flex justify-between gap-4 border-t border-ink/30 pt-3 text-xl"><dt>Total</dt><dd>{rupees(o.total)}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-ink/75">Paid{rest > 0 || o.plan === "full" ? ` by ${methodNames[o.method]}` : ""}</dt><dd>{rupees(o.received)}</dd></div>
        <div className="flex justify-between gap-4 font-semibold"><dt>{rest > 0 ? `Due in cash ${pickup ? "when you collect" : "on delivery"}` : "Still to pay"}</dt><dd>{rupees(rest)}</dd></div>
      </dl>
      {o.reference && <p className="mt-10 text-sm text-ink/75">{methodNames[o.method]} transaction ID {o.reference}</p>}
      <p className="mt-10 border-t border-ink/30 pt-5 text-sm text-ink/75">Thank you for your order.{contact.whatsapp && ` Questions? WhatsApp ${whatsappText}.`}</p>
    </>
  );
}

export default function InvoicePage(props: PageProps<"/[lang]/invoice/[id]">) {
  return <main className="mx-auto min-h-svh max-w-4xl bg-white px-6 py-10 sm:px-10 print:p-0"><Suspense fallback={<p role="status">Opening your invoice</p>}><Invoice {...props} /></Suspense></main>;
}
