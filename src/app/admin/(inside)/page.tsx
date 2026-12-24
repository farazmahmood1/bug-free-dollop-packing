import type { Metadata } from "next";
import Link from "next/link";
import { inputBox } from "@/components/inputBox";
import { Badge, Filters, Pages } from "@/components/admin/parts";
import { TestAlert } from "@/components/admin/TestAlert";
import { stages } from "@/content/tracking";
import { queueEmails, waitingEmails } from "@/lib/alerts";
import { alertsOn, alertsTo, emailOn } from "@/lib/email";
import { requireAdmin, when } from "@/lib/admin";
import { counts, listOrders, orderPageSize } from "@/lib/orders";
import { number, rupees } from "@/lib/pricing";

export const metadata: Metadata = { title: "Orders" };
// Only the owner sees these pages, and they always wait for the sign-in check.
export const instant = false;

async function Alerts() {
  const waiting = emailOn() ? await waitingEmails() : 0;
  if (waiting) queueEmails(); // try again with anything that could not be sent before
  return (
    <section className="mt-16 max-w-2xl border-t border-ink/30 pt-6">
      <h2 className="text-xl font-light">Emails</h2>
      {emailOn() ? (
        <>
          <p className="mt-2 text-ink/75">Customers get a confirmation when they pay, and an update when you move their order on.</p>
          <p className="mt-2 text-ink/75">{alertsOn() ? `New paid orders, transfers to check and messages are sent to ${alertsTo().join(", ")}.` : "To get alerts yourself, add ALERT_EMAIL to .env.local, then restart the site."}</p>
          {waiting > 0 && <p className="mt-2 font-medium">Waiting to be sent: {waiting}</p>}
          {alertsOn() && <TestAlert />}
        </>
      ) : (
        <p className="mt-2 text-ink/75">These are off. Add SENDGRID_API_KEY, EMAIL_FROM and ALERT_EMAIL to .env.local, then restart the site.</p>
      )}
    </section>
  );
}

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 100) : "");

export default async function OrdersPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const params = await searchParams;
  const filters = [{ id: "", name: "All" }, { id: "checking", name: "Check transfer" }, ...stages.map((s) => ({ id: s.id as string, name: s.staff as string })), { id: "unpaid", name: "Not paid" }, { id: "cancelled", name: "Cancelled" }];
  const show = filters.find((f) => f.id === one(params.show))?.id ?? "";
  const search = one(params.search);
  const page = Math.min(Math.max(Number.parseInt(one(params.page)) || 1, 1), 10_000);
  const [n, rows] = await Promise.all([counts(), listOrders(show, search, page)]);
  const orders = rows.slice(0, orderPageSize);
  const link = (p: number, s = show) => `/admin?${new URLSearchParams({ ...(s && { show: s }), ...(search && { search }), ...(p > 1 && { page: String(p) }) })}`;

  return (
    <>
      <h1 className="text-4xl font-light">Orders</h1>
      <form className="mt-7 flex max-w-xl gap-2">
        {show && <input type="hidden" name="show" value={show} />}
        <label htmlFor="search" className="sr-only">Search orders</label>
        <input id="search" name="search" type="search" defaultValue={search} placeholder="Order number, name, email, phone or city" className={`${inputBox} h-12 border-ink/45`} />
        <button type="submit" className="btn h-12 px-6">Search</button>
      </form>
      <Filters items={filters.map((f) => ({ ...f, href: link(1, f.id), count: f.id ? n[f.id] : undefined }))} current={show} />
      {orders.length === 0 ? (
        <p className="mt-10 text-lg text-ink/75">{search ? "No orders match your search." : "No orders here yet."}</p>
      ) : (
        <ul className="mt-6 border-t border-ink/30">
          {orders.map((o) => (
            <li key={o.id} className="border-b border-ink/20">
              <Link href={`/admin/orders/${o.id}`} className="grid gap-x-6 gap-y-1 px-2 py-4 transition-colors hover:bg-cream md:grid-cols-[9rem_1fr_1.2fr_7rem_12rem] md:items-center">
                <span className="font-semibold">{o.id}</span>
                <span className="min-w-0"><span className="block truncate">{o.name}</span><span className="block text-sm text-ink/75">{o.city}, {when(o.at)}</span></span>
                <span className="min-w-0 text-ink/75">{o.items.map((i) => `${i.name} (${number(i.quantity)})`).join(", ")}</span>
                <span>{rupees(o.total)}</span>
                <span className="flex flex-wrap gap-1.5"><Badge order={o} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pages page={page} more={rows.length > orderPageSize} link={link} />
      <Alerts />
    </>
  );
}
