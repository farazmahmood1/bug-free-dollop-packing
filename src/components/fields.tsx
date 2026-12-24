"use client";

import { useT } from "@/components/Lang";
import { useState } from "react";
import { fileProblem, upload } from "@/content/forms";

export function FilePicker({ id, error }: { id: string; error?: string }) {
  const t = useT();
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const message = problem ?? error;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <label className="inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-md border border-ink px-4 transition-colors hover:bg-ink hover:text-cream has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-orange">
        <svg viewBox="0 0 20 20" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
          <path d="m15.5 9-6 6a3.7 3.7 0 0 1-5.2-5.2l6.5-6.5a2.5 2.5 0 0 1 3.5 3.5l-6.4 6.4a1.2 1.2 0 0 1-1.7-1.7l5.6-5.6" />
        </svg>
        {t("Attach a file")}
        <input
          id={id}
          name="file"
          type="file"
          accept={upload.types.map((t) => `.${t}`).join(",")}
          aria-invalid={message ? true : undefined}
          aria-describedby={`${id}-note`}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            const wrong = file ? fileProblem(file) : null;
            if (wrong) e.target.value = "";
            setProblem(wrong);
            setName(file && !wrong ? file.name : "");
          }}
        />
      </label>
      <p id={`${id}-note`} aria-live="polite" className={`min-w-0 text-sm break-all ${message ? "text-[#b3261e]" : "text-ink/75"}`}>
        {t(message ?? (name || "Artwork or photo, up to 4 MB"))}
      </p>
    </div>
  );
}
