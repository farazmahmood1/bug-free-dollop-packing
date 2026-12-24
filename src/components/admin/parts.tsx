import Link from "next/link";
import { stages } from "@/content/tracking";
import type { Order } from "@/lib/orders";

export function Badge({ order: o }: { order: Pick<Order, "status" | "stage" | "test"> }) {
  const text = o.status === "paid" ? stages.find((s) => s.id === o.stage)?.staff : o.status === "waiting for payment" ? "Not paid" : o.status === "checking payment" ? "Check transfer" : o.status === "cancelled" ? "Cancelled" : "Payment failed";
  const look = o.status === "checking payment" ? "bg-orange" : o.status !== "paid" ? "border border-ink/45" : o.stage === "artwork" ? "bg-orange" : o.stage === "delivered" ? "bg-ink text-cream" : "bg-sand";
  return (
    <>
      <span className={`rounded-full px-3 py-1 text-sm ${look}`}>{text}</span>
      {o.test && <span className="rounded-full border border-dashed border-ink/60 px-3 py-1 text-sm">Test</span>}
    </>
  );
}

export const Filters = ({ items, current }: { items: { id: string; name: string; href: string; count?: number }[]; current: string }) => (
  <nav aria-label="Filter" className="mt-6 flex flex-wrap gap-2">
    {items.map((i) => (
      <Link key={i.id} href={i.href} aria-current={i.id === current ? "true" : undefined} className={`rounded-md border px-4 py-2 transition-colors ${i.id === current ? "border-ink bg-ink text-cream" : "border-ink/35 hover:border-ink"}`}>
        {i.name}{i.count ? ` (${i.count})` : ""}
      </Link>
    ))}
  </nav>
);

export const Pages = ({ page, more, link }: { page: number; more: boolean; link: (page: number) => string }) =>
  page > 1 || more ? (
    <nav aria-label="Pages" className="mt-8 flex gap-6">
      {page > 1 && <Link href={link(page - 1)} className="underline underline-offset-4">Newer</Link>}
      {more && <Link href={link(page + 1)} className="underline underline-offset-4">Older</Link>}
    </nav>
  ) : null;
