import type { Metadata } from "next";
import { AccountRow, AddAccount } from "@/components/admin/AccountForms";
import { listAccounts } from "@/lib/account";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Business accounts" };
// Only the owner sees these pages, and they always wait for the sign-in check.
export const instant = false;

export default async function AccountsPage({ searchParams }: PageProps<"/admin/accounts">) {
  await requireAdmin();
  const params = await searchParams;
  const one = (k: string) => (typeof params[k] === "string" ? params[k].slice(0, 200) : "");
  const accounts = await listAccounts();
  return (
    <>
      <h1 className="text-4xl font-light">Business accounts</h1>
      <p className="mt-4 max-w-2xl text-ink/75">These customers can sign in at /portal. They see their orders and invoices, order again, save branches, and get their discount at checkout.</p>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <section>
          <h2 className="text-2xl font-light">Accounts</h2>
          {accounts.length === 0 && <p className="mt-4 text-ink/75">No accounts yet. Applications from the B2B page arrive under Messages.</p>}
          <ul className="mt-4 border-t border-ink/30">
            {accounts.map((a) => <AccountRow key={`${a.id}-${a.discount}-${a.active}`} account={{ id: a.id, company: a.company, name: a.name, email: a.email, phone: a.phone, discount: a.discount, active: a.active, orders: a.orders }} />)}
          </ul>
        </section>
        <section className="h-fit rounded-2xl bg-cream p-7">
          <h2 className="text-2xl font-light">Open an account</h2>
          <AddAccount key={one("message")} preset={{ message: one("message"), name: one("name"), email: one("email"), company: one("company"), phone: one("phone") }} />
        </section>
      </div>
    </>
  );
}
