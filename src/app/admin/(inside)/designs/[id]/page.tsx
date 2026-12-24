import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DesignView } from "@/components/admin/DesignView";
import { requireAdmin } from "@/lib/admin";
import { findDesign } from "@/lib/designs";
import { describe, number } from "@/lib/pricing";

export const metadata: Metadata = { title: "Design" };
// Only the owner sees these pages, and they always wait for the sign-in check.
export const instant = false;

export default async function OrderedDesignPage({ params }: PageProps<"/admin/designs/[id]">) {
  await requireAdmin();
  const design = await findDesign((await params).id);
  if (!design) notFound();
  const { item } = design;
  return (
    <>
      <Link href={`/admin/orders/${design.order}`} className="nav-link text-ink/75">Order {design.order}</Link>
      <h1 className="mt-3 text-4xl font-light">Design for {number(item.quantity)} x {design.name}</h1>
      <p className="mt-2 text-ink/75">{describe(item)}</p>
      <DesignView design={design} />
    </>
  );
}
