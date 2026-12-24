"use client";

import { useT } from "@/components/Lang";
import { startTransition, useActionState } from "react";
import { claimAction, type TransferState } from "@/app/[lang]/(site)/checkout/actions";
import { inputBox } from "./inputBox";

/** Where the customer types the transaction ID of a JazzCash or Easypaisa transfer. */
export function TransferForm({ id, orderKey }: { id: string; orderKey: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<TransferState, FormData>(claimAction, {});
  return (
    <form
      action={action}
      onSubmit={(e) => {
        // Sending it ourselves keeps what was typed if something needs fixing.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="mt-4"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="key" value={orderKey} />
      <div className="flex flex-wrap gap-2">
        <label htmlFor="reference" className="sr-only">{t("Transaction ID")}</label>
        <input id="reference" name="reference" required maxLength={50} autoComplete="off" placeholder={t("Transaction ID")} aria-invalid={state.message ? true : undefined} aria-describedby="reference-problem" className={`${inputBox} h-13 !w-auto min-w-0 flex-1 ${state.message ? "border-[#b3261e]" : "border-ink/45"}`} />
        <button type="submit" disabled={pending} className="btn h-13 px-7 disabled:opacity-60">{t(pending ? "Sending" : "I have sent it")}</button>
      </div>
      <p id="reference-problem" role="alert" className="mt-2 min-h-6 text-[#b3261e]">{t(state.message)}</p>
    </form>
  );
}
