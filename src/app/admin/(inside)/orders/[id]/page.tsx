import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { collectAction, deleteOrderAction, settleAction } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Badge } from "@/components/admin/parts";
import { ProgressForm } from "@/components/admin/ProgressForm";
import { requireAdmin, when } from "@/lib/admin";
import { emailName, unsentEmails } from "@/lib/customer-emails";
import { emailOn } from "@/lib/email";
import { methodNames } from "@/content/payments";
import { invoiceLink, payLink } from "@/lib/order-links";
import { findOrder, listEvents, sameReference } from "@/lib/orders";
import { describe, number, rupees } from "@/lib/pricing";

export const metadata: Metadata = { title: "Order" };
// Only the owner sees these pages, and they always wait for the sign-in check.
export const instant = false;

const link = "underline underline-offset-4 hover:decoration-orange";

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const order = await findOrder(id);
  if (!order) notFound();
  const [events, unsent, same] = await Promise.all([listEvents(id), unsentEmails(id), sameReference(order)]);
  const unpaid = order.status === "waiting for payment" || order.status === "payment failed" || order.status === "checking payment";
  const transfer = order.method !== "card";
  const rest = order.total - order.received;
  const money: [string, React.ReactNode][] = [
    ["Paying by", methodNames[order.method]],
    ["To start", `${rupees(order.due || order.total)}${order.plan === "advance" ? " advance" : ", in full"}`],
    ["Received", rupees(order.received)],
    ...(order.status === "paid" && rest > 0 ? [["Still to pay", <strong key="r">{rupees(rest)} in cash</strong>] as [string, React.ReactNode]] : []),
    ...(order.reference ? [["Transaction ID", <span key="t" className="select-all">{order.reference}</span>] as [string, React.ReactNode]] : []),
    ...(order.invoice ? [["Invoice", <a key="i" href={invoiceLink(order)} target="_blank" className={link}>Open INV-{order.invoice}</a>] as [string, React.ReactNode]] : []),
    ...(transfer && unpaid ? [["Payment page", <a key="l" href={payLink(order)} target="_blank" className={link}>Open what the customer sees</a>] as [string, React.ReactNode]] : []),
  ];
  const facts: [string, React.ReactNode][] = [
    ["Name", order.name],
    ["Email", <a key="e" href={`mailto:${order.email}`} className={link}>{order.email}</a>],
    ["Phone", <a key="p" href={`tel:${order.phone.replace(/[^\d+]/g, "")}`} className={link}>{order.phone}</a>],
    ["Deliver to", <>{order.address}<br />{order.city}<br /><span className="text-ink/75">Area chosen: {order.area}</span></>],
    ["Notes", order.notes || "None"],
    ["Artwork", order.file_id ? <a key="a" href={`/admin/files/${order.file_id}`} download className={link}>Download {order.file_name}</a> : order.items.some((i) => i.design) ? "Made in the box editor. See above." : "Not attached"],
  ];
  const title = "text-2xl font-light";
  return (
    <>
      <Link href="/admin" className="nav-link text-ink/75">All orders</Link>
      <div className="mt-3 flex flex-wrap items-center gap-4"><h1 className="text-4xl font-light">{order.id}</h1><Badge order={order} />{order.rush && <span className="rounded-full bg-[#b3261e] px-3 py-1 text-sm text-white">Rush</span>}</div>
      <p className="mt-2 text-ink/75">Ordered {when(order.at)}{order.paid_at && `, paid ${when(order.paid_at)}`}</p>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <div className="grid min-w-0 content-start gap-12">
          <section>
            <h2 className={title}>What to make</h2>
            <ul className="mt-4 border-t border-ink/30">
              {order.items.map((i, n) => (
                <li key={n} className="grid grid-cols-[1fr_auto] gap-4 border-b border-ink/20 py-4">
                  <div><p className="font-medium">{number(i.quantity)} x {i.name}</p><p className="mt-1">{describe(i)}</p><p className="mt-1 text-sm text-ink/75">{rupees(i.each)} each, plus {rupees(i.setup)} setup</p>{i.design && <p className="mt-2"><Link href={`/admin/designs/${i.design}`} className={link}>See the design and print file</Link></p>}</div>
                  <p>{rupees(i.total)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 grid gap-1">
              {order.discount > 0 && <div className="flex justify-between"><dt className="text-ink/75">Business discount</dt><dd>-{rupees(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink/75">Delivery</dt><dd>{rupees(order.delivery)}</dd></div>
              <div className="flex justify-between text-lg font-medium"><dt>Total</dt><dd>{rupees(order.total)}</dd></div>
            </dl>
            {order.stripe_payment && <p className="mt-4"><a href={`https://dashboard.stripe.com/${order.test ? "test/" : ""}payments/${order.stripe_payment}`} target="_blank" rel="noreferrer" className={link}>See the payment in Stripe</a></p>}
          </section>
          <section>
            <h2 className={title}>Payment</h2>
            <dl className="mt-4 border-t border-ink/30">
              {money.map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-ink/20 py-3"><dt className="text-ink/75">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>)}
            </dl>
            {same.length > 0 && <p role="alert" className="mt-4 rounded-lg border border-[#b3261e] px-5 py-4 text-[#b3261e]">The same transaction ID was given for {same.map((s) => s.id).join(", ")}. Check that the money really arrived twice.</p>}
            {order.status === "paid" && rest > 0 && <div className="mt-5"><ConfirmButton strong action={collectAction.bind(null, order.id)} label={`${rupees(rest)} received`} question="Do you have the cash?" yes="Yes, mark as paid in full" busy="Saving" no="Not yet" /></div>}
          </section>
          <section>
            <h2 className={title}>Customer</h2>
            <dl className="mt-4 border-t border-ink/30">
              {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-ink/20 py-3"><dt className="text-ink/75">{k}</dt><dd className="min-w-0 break-words whitespace-pre-line">{v}</dd></div>)}
            </dl>
          </section>
          <section>
            <h2 className={title}>History</h2>
            {emailOn() && unsent.length > 0 && (
              <ul className="mt-4 grid gap-1 rounded-lg border border-orange bg-orange/10 px-5 py-4">
                {unsent.map((e, n) => <li key={n}>Email {e.late ? "never sent" : "not sent yet"}: {emailName(e.kind)}. {e.problem}</li>)}
              </ul>
            )}
            <ul className="mt-4 grid gap-2">{events.map((e) => <li key={e.id}><span className="text-ink/75">{when(e.at)}</span> {e.text}</li>)}</ul>
          </section>
        </div>
        <section className="h-fit rounded-2xl bg-cream p-7">
          <h2 className={title}>Progress</h2>
          {unpaid ? (
            <>
              {transfer && (
                <div className="mt-4 mb-7 grid gap-4 border-b border-ink/30 pb-7">
                  <p>{order.status === "checking payment" ? `Look for ${rupees(order.due)} in your ${methodNames[order.method]} account, with transaction ID ${order.reference}.` : `The customer has not given a transaction ID yet. You can still confirm the payment if you see ${rupees(order.due)} in your ${methodNames[order.method]} account.`}</p>
                  <div><ConfirmButton strong action={settleAction.bind(null, order.id, true)} label="The money arrived" question="Start this order and send the invoice?" yes="Yes, it arrived" busy="Saving" no="Go back" /></div>
                  {order.status === "checking payment" && <div><ConfirmButton action={settleAction.bind(null, order.id, false)} label="It is not there" question="Ask the customer to check it?" yes="Yes, ask them" busy="Saving" no="Go back" /></div>}
                </div>
              )}
              <p className="mt-4">This order has not been paid, so there is nothing to make yet.</p>
              {order.status !== "checking payment" && <><p className="mt-3 mb-5 text-ink/75">You can delete it a day after it was placed. Until then the customer can still pay.</p>
              <ConfirmButton action={deleteOrderAction.bind(null, order.id)} label="Delete order" question="Delete it for good?" /></>}
            </>
          ) : (
            <ProgressForm emailOn={emailOn()} version={events[0]?.id ?? ""} order={{ id: order.id, step: order.status === "cancelled" ? "cancelled" : order.stage, expected: order.expected, courier_name: order.courier_name, courier_number: order.courier_number, courier_link: order.courier_link }} />
          )}
        </section>
      </div>
    </>
  );
}
