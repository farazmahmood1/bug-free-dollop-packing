"use client";

import { useT } from "@/components/Lang";
import { Fragment } from "react";

/**
 * Heading text whose words slide up into place: when scrolled to, or with `now` as the page opens.
 * Styles: .word and .rise-now in globals.css. Scrolling part: Motion.tsx.
 */
export function Rise({ text, now }: { text: string; now?: boolean }) {
  const t = useT();
  return (
    <span className={now ? "rise-now" : undefined} data-reveal={now ? undefined : "words"}>
      {t(text).split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="word"><span style={{ "--i": i } as React.CSSProperties}>{word}</span></span>
        </Fragment>
      ))}
    </span>
  );
}
