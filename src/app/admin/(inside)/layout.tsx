import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { counts } from "@/lib/orders";
import { logOutAction } from "../actions";

async function Nav() {
  await requireAdmin();
  const n = await counts();
  return <AdminNav orders={(n.artwork ?? 0) + (n.checking ?? 0)} messages={n.messages ?? 0} />;
}

export default function InsideLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-ink/25">
        <div className="wrap flex min-h-18 flex-wrap items-center gap-x-8 gap-y-2 py-3">
          <p className="font-semibold">The Package House admin</p>
          <Suspense><Nav /></Suspense>
          <div className="ml-auto flex items-center gap-6">
            <Link href="/" className="nav-link">View site</Link>
            <form action={logOutAction}><button type="submit" className="nav-link">Log out</button></form>
          </div>
        </div>
      </header>
      <main className="wrap py-10 lg:py-14"><Suspense fallback={<p role="status">Loading</p>}>{children}</Suspense></main>
    </>
  );
}
