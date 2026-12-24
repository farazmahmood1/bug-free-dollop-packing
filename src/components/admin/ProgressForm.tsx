"use client";

import { startTransition, useActionState } from "react";
import { type AdminState, saveOrderAction } from "@/app/admin/actions";
import { stages } from "@/content/tracking";
import { inputBox } from "../inputBox";

/** `version` changes after each save, which loads the saved values into the fields again. */
type Props = { version: string; emailOn: boolean; order: { id: string; step: string; expected: string; courier_name: string; courier_number: string; courier_link: string } };

export function ProgressForm({ version, emailOn, order }: Props) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveOrderAction, {});
  const text = [
    { name: "expected", label: "Expected delivery", type: "date", value: order.expected },
    { name: "courier_name", label: "Courier", type: "text", value: order.courier_name },
    { name: "courier_number", label: "Tracking number", type: "text", value: order.courier_number },
    { name: "courier_link", label: "Tracking link", type: "url", value: order.courier_link },
  ];
  return (
    <form
      action={action}
      onSubmit={(e) => {
        // Sending it ourselves keeps what was typed if something needs fixing.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="id" value={order.id} />
      <div key={version}>
      <fieldset className="mt-4 grid gap-1">
        <legend className="sr-only">Step</legend>
        {[...stages, { id: "cancelled", staff: "Cancelled" }].map((s) => (
          <label key={s.id} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-ivory has-checked:bg-ivory has-checked:font-semibold">
            <input type="radio" name="stage" value={s.id} defaultChecked={s.id === order.step} className="size-4.5 accent-ink" />
            {s.staff}
          </label>
        ))}
      </fieldset>
      <p className="mt-2 text-sm text-ink/75">Cancelling does not return the money. Refund a card in Stripe, and a JazzCash or Easypaisa payment from your own account.</p>
      {text.map((f) => (
        <div key={f.name} className="mt-4">
          <label htmlFor={f.name} className="mb-1.5 block text-sm">{f.label}</label>
          <input id={f.name} name={f.name} type={f.type} defaultValue={f.value} className={`${inputBox} h-11 border-ink/45 bg-ivory`} />
        </div>
      ))}
      </div>
      {emailOn ? (
        <label className="mt-5 flex items-start gap-3">
          <input type="checkbox" name="notify" defaultChecked className="mt-1 size-4.5 shrink-0 accent-ink" />
          Email the customer about this change
        </label>
      ) : <p className="mt-5 text-sm text-ink/75">Customer emails are off until SendGrid is set up.</p>}
      <button type="submit" disabled={pending} className="btn mt-6 h-12 w-full disabled:opacity-60">{pending ? "Saving" : "Save"}</button>
      <p role="status" className={`mt-3 min-h-6 ${state.ok ? "" : "text-[#b3261e]"}`}>{state.message}</p>
    </form>
  );
}
