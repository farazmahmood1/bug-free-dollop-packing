"use client";

import { startTransition, useActionState } from "react";
import { addAccountAction, type AdminState, saveAccountAction } from "@/app/admin/actions";
import { inputBox } from "../inputBox";

type Account = { id: string; company: string; name: string; email: string; phone: string; discount: number; active: boolean; orders: number };
const box = `${inputBox} h-11 border-ink/45 bg-ivory`;

/** Sending the form ourselves keeps what was typed if something needs fixing. */
const keep = (action: (data: FormData) => void) => (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => action(data));
};
const Answer = ({ state }: { state: AdminState }) => <p role="status" className={`mt-3 ${state.ok ? "" : "text-[#b3261e]"}`}>{state.message}</p>;

export function AccountRow({ account: a }: { account: Account }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveAccountAction, {});
  return (
    <li className="border-b border-ink/20 py-5">
      <form action={action} onSubmit={keep(action)} className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <input type="hidden" name="id" value={a.id} />
        <div className="min-w-0">
          <p className="font-semibold">{a.company}{!a.active && <span className="ml-3 rounded-full border border-ink/45 px-3 py-0.5 text-sm font-normal">Closed</span>}</p>
          <p className="break-words">{a.name}, <a href={`mailto:${a.email}`} className="underline underline-offset-4">{a.email}</a></p>
          <p className="text-sm text-ink/75">{[a.phone, `${a.orders} paid orders`].filter(Boolean).join(", ")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <label className="flex items-center gap-2">Discount %<input name="discount" type="number" min={0} max={99} defaultValue={a.discount} className={`${box} !w-20`} /></label>
          <label className="flex items-center gap-2"><input name="active" type="checkbox" defaultChecked={a.active} className="size-4.5 accent-ink" />Can sign in</label>
          <button type="submit" disabled={pending} className="btn h-11 px-5 disabled:opacity-60">{pending ? "Saving" : "Save"}</button>
        </div>
      </form>
      {state.message && <Answer state={state} />}
    </li>
  );
}

export function AddAccount({ preset }: { preset: Record<"message" | "name" | "email" | "company" | "phone", string> }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(addAccountAction, {});
  const fields = [["company", "Company", "text"], ["name", "Contact name", "text"], ["email", "Email", "email"], ["phone", "Phone (optional)", "tel"], ["discount", "Discount in percent", "number"]] as const;
  return (
    <form action={action} onSubmit={keep(action)}>
      <input type="hidden" name="message" value={preset.message} />
      {fields.map(([name, label, type]) => (
        <div key={name} className="mt-4">
          <label htmlFor={`new-${name}`} className="mb-1.5 block text-sm">{label}</label>
          <input id={`new-${name}`} name={name} type={type} defaultValue={name === "discount" ? "0" : preset[name]} {...(type === "number" && { min: 0, max: 99 })} required={name !== "phone"} className={box} />
        </div>
      ))}
      <button type="submit" disabled={pending} className="btn mt-6 h-12 w-full disabled:opacity-60">{pending ? "Saving" : "Open account and invite"}</button>
      <Answer state={state} />
    </form>
  );
}
