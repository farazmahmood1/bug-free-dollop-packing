"use client";

import { useT } from "@/components/Lang";
import { useState } from "react";

/** Opens the phone's share sheet, or copies the link where there is none. */
export function ShareButton({ title }: { title: string }) {
  const t = useT();
  const [label, setLabel] = useState("Share");

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      // Rejects when the visitor closes the sheet, which is fine.
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    const copied = await navigator.clipboard?.writeText(url).then(() => true, () => false);
    setLabel(copied ? "Link copied" : "Copy the link from the address bar");
    setTimeout(() => setLabel("Share"), 2500);
  };

  return (
    <button type="button" onClick={share} className="flex h-11 items-center gap-2.5 rounded-md border border-ink/40 px-4 transition-colors hover:border-ink hover:bg-ink hover:text-cream">
      <svg viewBox="0 0 20 20" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        <circle cx="5" cy="10" r="2.3" /><circle cx="15" cy="4.5" r="2.3" /><circle cx="15" cy="15.5" r="2.3" />
        <path d="m7.1 9 5.9-3.3M7.1 11l5.9 3.3" />
      </svg>
      <span aria-live="polite">{t(label)}</span>
    </button>
  );
}
