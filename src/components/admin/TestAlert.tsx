"use client";

import { useActionState } from "react";
import { type AdminState, testAlertAction } from "@/app/admin/actions";

export function TestAlert() {
  const [state, action, pending] = useActionState<AdminState, FormData>(testAlertAction, {});
  return (
    <form action={action} className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
      <button type="submit" disabled={pending} className="underline underline-offset-4 hover:decoration-orange">{pending ? "Sending" : "Send a test email"}</button>
      <p role="status" className={state.ok ? "" : "text-[#b3261e]"}>{state.message}</p>
    </form>
  );
}
