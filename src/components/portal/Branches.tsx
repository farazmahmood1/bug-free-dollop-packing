"use client";

import { useT } from "@/components/Lang";
import { startTransition, useActionState, useRef, useTransition } from "react";
import { addBranchAction, type BranchState, removeBranchAction } from "@/app/[lang]/(site)/portal/actions";
import type { Branch } from "@/lib/account";
import { inputBox } from "../inputBox";

export function Branches({ branches }: { branches: Branch[] }) {
  const t = useT();
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<BranchState, FormData>(async (previous, data) => {
    const next = await addBranchAction(previous, data);
    if (!next.message) form.current?.reset();
    return next;
  }, {});
  const [removing, remove] = useTransition();
  return (
    <>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {branches.map((b) => (
          <li key={b.id} className="rounded-2xl border border-ink/25 p-5">
            <p className="font-medium">{b.name}</p>
            <p className="text-ink/75"><bdi>{b.address}, {b.city}</bdi></p>
            <button type="button" disabled={removing} onClick={() => remove(() => removeBranchAction(b.id))} aria-label={t("Remove {name}", { name: b.name })} className="mt-3 text-sm underline underline-offset-4 hover:decoration-orange">{t("Remove")}</button>
          </li>
        ))}
      </ul>
      <form
        ref={form}
        action={action}
        onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }}
        className="mt-6 grid max-w-4xl gap-2 md:grid-cols-[1fr_2fr_1fr_auto]"
      >
        {([["name", "Branch name", 80], ["address", "Street address", 300], ["city", "City", 80]] as const).map(([name, label, max]) => (
          <input key={name} name={name} aria-label={t(label)} placeholder={t(label)} required maxLength={max} className={`${inputBox} h-13 border-ink/45`} />
        ))}
        <button type="submit" disabled={pending} className="btn h-13 px-6 disabled:opacity-60">{t(pending ? "Saving" : "Add branch")}</button>
        <p role="alert" className="text-[#b3261e] md:col-span-4">{t(state.message)}</p>
      </form>
    </>
  );
}
