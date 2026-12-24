"use client";

import { useT } from "@/components/Lang";
/** One row of words that slides forever. Put it inside .marquee-group to pause it on hover. */
export function Marquee({ words, reverse }: { words: string[]; reverse?: boolean }) {
  const t = useT();
  return (
    <div className={`marquee ${reverse ? "marquee-reverse" : ""}`}>
      {/* Four copies: the track slides by half its width, so the loop has no visible seam. */}
      {[0, 1, 2, 3].map((copy) => (
        <ul key={copy} aria-hidden={copy > 0} className="flex shrink-0">
          {words.map((w) => (
            <li key={w} className="pe-[0.7em] whitespace-nowrap">{t(w)}</li>
          ))}
        </ul>
      ))}
    </div>
  );
}
