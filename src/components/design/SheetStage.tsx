"use client";

import { useT } from "@/components/Lang";
import { useEffect, useMemo, useRef } from "react";
import { faceAt, type Face, type Model, type Side } from "@/lib/box";
import type { Doc } from "@/lib/design";
import type { Item } from "@/lib/pricing";
import { draw, layoutPaths, loadFonts, type Pictures } from "./draw";

/** The whole box laid flat with the design on it. */
export function SheetStage({ model, item, doc, side, pictures, onPick, className = "" }: { model: Model; item: Item; doc: Doc; side: Side; pictures: Pictures; onPick?: (f: Face) => void; className?: string }) {
  const t = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const { cut, folds } = useMemo(() => layoutPaths(model), [model]);
  useEffect(() => {
    let live = true;
    const paint = () => {
      const c = canvas.current;
      if (!c) return;
      const k = 1600 / Math.max(model.width, model.height);
      c.width = Math.round(model.width * k); c.height = Math.round(model.height * k);
      draw(c, model, item, doc, side, pictures);
    };
    paint();
    loadFonts(doc).then(() => live && paint());
    return () => { live = false; };
  }, [model, item, doc, side, pictures]);
  // The inside is seen from the other side of the sheet, so its outline is mirrored.
  const flip = side === "inside" ? `translate(${model.width} 0) scale(-1 1)` : undefined;
  return (
    <div className={`grid place-items-center ${className}`}>
      <div
        className={`relative max-h-full max-w-full ${onPick ? "cursor-pointer" : ""}`}
        style={{ aspectRatio: `${model.width} / ${model.height}`, [model.width > model.height ? "width" : "height"]: "100%" }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const face = faceAt(model, side, ((e.clientX - r.left) / r.width) * model.width, ((e.clientY - r.top) / r.height) * model.height);
          if (face) onPick?.(face);
        }}
      >
        <canvas ref={canvas} className="absolute inset-0 size-full" style={{ clipPath: "url(#sheet-cut)" }} />
        <svg viewBox={`0 0 ${model.width} ${model.height}`} className="absolute inset-0 size-full" role="img" aria-label={t(`Flat view of the ${side}`)}>
          <defs><clipPath id="sheet-cut" clipPathUnits="objectBoundingBox"><path d={cut} transform={`scale(${1 / model.width} ${1 / model.height}) ${flip ?? ""}`} /></clipPath></defs>
          <path d={folds} transform={flip} fill="none" stroke="#1c1b19" strokeOpacity=".45" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
          <path d={cut} transform={flip} fill="none" stroke="#1c1b19" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  );
}
