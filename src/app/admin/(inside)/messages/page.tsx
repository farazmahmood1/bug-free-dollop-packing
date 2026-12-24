import type { Metadata } from "next";
import Link from "next/link";
import { deleteMessageAction, messageDoneAction } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Filters, Pages } from "@/components/admin/parts";
import { type Form, forms, type FormKind } from "@/content/forms";
import { requireAdmin, when } from "@/lib/admin";
import { listMessages, pageSize } from "@/lib/submissions";

export const metadata: Metadata = { title: "Messages" };
// Only the owner sees these pages, and they always wait for the sign-in check.
export const instant = false;

const names: Record<FormKind, string> = { contact: "Contact form", waitlist: "Waitlist", b2b: "B2B portal" };
const link = "underline underline-offset-4 hover:decoration-orange";

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await requireAdmin();
  const params = await searchParams;
  const form = typeof params.form === "string" && Object.hasOwn(names, params.form) ? params.form : "";
  const page = Math.min(Math.max(Number.parseInt(String(params.page)) || 1, 1), 10_000);
  const rows = await listMessages(form, page);
  const url = (p: number, f = form) => `/admin/messages?${new URLSearchParams({ ...(f && { form: f }), ...(p > 1 && { page: String(p) }) })}`;
  return (
    <>
      <h1 className="text-4xl font-light">Messages</h1>
      <Filters current={form} items={[{ id: "", name: "All", href: url(1, "") }, ...Object.entries(names).map(([id, name]) => ({ id, name, href: url(1, id) }))]} />
      {rows.length === 0 && <p className="mt-10 text-lg text-ink/75">No messages here yet.</p>}
      <ul className="mt-6 grid gap-4">
        {rows.slice(0, pageSize).map((m) => {
          const e = m.entry;
          const fields = ((forms[m.form] as Form | undefined)?.fields ?? []).filter((f) => !["firstName", "lastName", "email", "phone"].includes(f.name) && e[f.name]);
          return (
            <li key={m.id} className={`rounded-2xl border border-ink/25 p-6 ${m.done ? "opacity-70" : "bg-cream"}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className="text-xl">{e.firstName} {e.lastName}</h2>
                <p className="text-ink/75">{names[m.form] ?? m.form}, {when(m.at)}</p>
              </div>
              <p className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1">
                <a href={`mailto:${e.email}`} className={link}>{e.email}</a>
                {e.phone && <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className={link}>{e.phone}</a>}
              </p>
              <dl className="mt-4 grid gap-2">
                {fields.map((f) => <div key={f.name} className="grid gap-x-4 sm:grid-cols-[15rem_1fr]"><dt className="text-ink/75">{f.label}</dt><dd className="min-w-0 break-words whitespace-pre-line">{e[f.name]}</dd></div>)}
              </dl>
              {m.file_id && <p className="mt-4"><a href={`/admin/files/${m.file_id}`} download className={link}>Download {m.file_name}</a></p>}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                <form action={messageDoneAction.bind(null, m.id, !m.done)}><button type="submit" className="btn h-10 px-5">{m.done ? "Mark as not done" : "Mark as done"}</button></form>
                {m.form === "b2b" && !m.done && <Link href={`/admin/accounts?${new URLSearchParams({ message: m.id, name: `${e.firstName} ${e.lastName}`, email: e.email, company: e.company ?? "", phone: e.phone ?? "" })}`} className="btn h-10 px-5">Open an account</Link>}
                <ConfirmButton action={deleteMessageAction.bind(null, m.id)} label="Delete" question="Delete it for good?" />
              </div>
            </li>
          );
        })}
      </ul>
      <Pages page={page} more={rows.length > pageSize} link={url} />
    </>
  );
}
