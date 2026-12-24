"use client";

import { useState, useTransition } from "react";

/** Asks once more before doing something that cannot be undone. */
export function ConfirmButton({ action, label, question, yes = "Yes, delete", busy = "Deleting", no = "Keep", strong = false }: { action: () => Promise<void>; label: string; question: string; yes?: string; busy?: string; no?: string; /** Shown as a main button, for something good. */ strong?: boolean }) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  if (!asking) return <button type="button" onClick={() => setAsking(true)} className={strong ? "btn h-11 px-5" : "underline underline-offset-4 hover:decoration-orange"}>{label}</button>;
  return (
    <span className="flex flex-wrap items-center gap-4">
      {question}
      <button type="button" autoFocus disabled={pending} onClick={() => start(async () => { await action(); setAsking(false); })} className={`font-semibold underline underline-offset-4 ${strong ? "" : "text-[#b3261e]"}`}>{pending ? busy : yes}</button>
      <button type="button" disabled={pending} onClick={() => setAsking(false)} className="underline underline-offset-4">{no}</button>
    </span>
  );
}
