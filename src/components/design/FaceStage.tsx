"use client";

import { useT } from "@/components/Lang";
import { useEffect, useRef, useState } from "react";
import type { Face, Model } from "@/lib/box";
import type { Doc, El } from "@/lib/design";
import type { Item } from "@/lib/pricing";
import { draw, loadFonts, type Pictures, sizeOf } from "./draw";

type Props = {
  model: Model;
  item: Item;
  doc: Doc;
  face: Face;
  pictures: Pictures;
  selected: string | null;
  onSelect: (id: string | null) => void;
  /** `gesture` is the same for every step of one drag, so it is undone in one go. */
  onChange: (el: El, gesture: string) => void;
};
type Gesture = { id: string; kind: "move" | "size" | "turn" | "wide" | "tall"; from: El; x: number; y: number };

const rotate = (x: number, y: number, deg: number): [number, number] => { const r = (deg * Math.PI) / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };
const round = (v: number) => +v.toFixed(2);

/** One face of the box, flat and the right way up, where things can be moved, sized and turned. */
export function FaceStage({ model, item, doc, face, pictures, selected, onSelect, onChange }: Props) {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [room, setRoom] = useState([0, 0]);
  const [turn, setTurn] = useState(0);
  const [guides, setGuides] = useState<{ x: boolean; y: boolean } | null>(null);
  const [fonts, setFonts] = useState(0);
  const gesture = useRef<Gesture | null>(null);

  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setRoom([e.contentRect.width, e.contentRect.height]));
    watch.observe(host.current!);
    return () => watch.disconnect();
  }, []);

  const side = turn % 180 !== 0;
  const pad = room[0] < 600 ? 34 : 70;
  const scale = Math.max(0.1, Math.min((room[0] - 2 * pad) / (side ? face.h : face.w), (room[1] - 2 * pad - 40) / (side ? face.w : face.h)));
  const [w, h] = [face.w * scale, face.h * scale];

  useEffect(() => { let live = true; loadFonts(doc).then(() => live && setFonts((f) => f + 1)); return () => { live = false; }; }, [doc]);
  useEffect(() => {
    const c = canvas.current;
    if (!c || !room[0]) return;
    const frame = requestAnimationFrame(() => {
      const dpr = Math.min(devicePixelRatio, 2);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      draw(c, model, item, doc, face.side, pictures, {}, { face, scale: scale * dpr });
    });
    return () => cancelAnimationFrame(frame);
  }, [model, item, doc, face, pictures, room, scale, w, h, fonts]);

  /** Pointer position in mm from the centre of the face. */
  const at = (e: React.PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return rotate((e.clientX - r.left - r.width / 2) / scale, (e.clientY - r.top - r.height / 2) / scale, -turn);
  };
  const here = doc.els.filter((e) => e.face === face.id);
  const el = here.find((e) => e.id === selected);

  const start = (e: React.PointerEvent, kind: Gesture["kind"], from: El) => {
    e.stopPropagation();
    const [x, y] = at(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = { id: `${kind}-${from.id}-${e.timeStamp}`, kind, from, x, y };
  };
  const press = (e: React.PointerEvent) => {
    if (e.button) return;
    const [x, y] = at(e);
    const hit = here.findLast((v) => {
      const [u, t] = rotate(x - v.x, y - v.y, -v.r), [a, b] = sizeOf(v), slack = 8 / scale;
      return Math.abs(u) <= Math.max(a / 2, slack) && Math.abs(t) <= Math.max(b / 2, slack);
    });
    onSelect(hit?.id ?? null);
    if (hit) start(e, "move", hit);
  };
  const move = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    const [x, y] = at(e), { from } = g;
    if (g.kind === "move") {
      let nx = from.x + x - g.x, ny = from.y + y - g.y;
      const near = 6 / scale;
      const snap = { x: Math.abs(nx) < near, y: Math.abs(ny) < near };
      if (snap.x) nx = 0;
      if (snap.y) ny = 0;
      setGuides(snap);
      // At least the middle stays on the face, so nothing can get lost.
      onChange({ ...from, x: round(Math.max(-face.w / 2, Math.min(face.w / 2, nx))), y: round(Math.max(-face.h / 2, Math.min(face.h / 2, ny))) }, g.id);
    } else if (g.kind === "turn") {
      let r = (Math.atan2(y - from.y, x - from.x) * 180) / Math.PI + 90;
      const step = Math.round(r / 45) * 45;
      if (Math.abs(r - step) < 4) r = step;
      onChange({ ...from, r: round(((r % 360) + 360) % 360) }, g.id);
    } else if (g.kind === "size") {
      const k = Math.max(0.05, Math.hypot(x - from.x, y - from.y) / Math.max(0.01, Math.hypot(g.x - from.x, g.y - from.y)));
      const limit = 2 * Math.max(face.w, face.h);
      if (from.kind === "text") onChange({ ...from, size: round(Math.min(limit, Math.max(1.5, from.size * k))) }, g.id);
      else { const q = Math.min(limit / Math.max(from.w, from.h), Math.max(3 / Math.min(from.w, from.h), k)); onChange({ ...from, w: round(from.w * q), h: round(from.h * q) }, g.id); }
    } else if (from.kind !== "text") {
      const [u, t] = rotate(x - from.x, y - from.y, -from.r);
      onChange(g.kind === "wide" ? { ...from, w: round(Math.max(2, Math.abs(u) * 2)) } : { ...from, h: round(Math.max(2, Math.abs(t) * 2)) }, g.id);
    }
  };
  const end = () => { gesture.current = null; setGuides(null); };

  const [ew, eh] = el ? sizeOf(el).map((v) => v * scale) : [0, 0];
  const handle = "absolute size-3.5 -translate-1/2 touch-none rounded-[3px] border-[1.5px] border-orange bg-white after:absolute after:-inset-3";
  return (
    <div ref={host} className="absolute inset-0 grid touch-none place-items-center" onPointerDown={press} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <div className="relative shrink-0" style={{ width: w, height: h, transform: `rotate(${turn}deg)` }}>
        <canvas ref={canvas} className="absolute inset-0 size-full rounded-[2px] shadow-[0_1px_12px_rgba(28,27,25,.14)]" />
        <span className="pointer-events-none absolute inset-x-0 -top-6 border-t border-dashed border-ink/40 text-center"><span className="relative -top-3 bg-cream px-2 text-sm text-ink/75">{Math.round(face.w)} mm</span></span>
        <span className="pointer-events-none absolute inset-y-0 -left-6 grid items-center border-l border-dashed border-ink/40"><span className="-translate-x-1/2 -rotate-90 bg-cream px-2 text-sm whitespace-nowrap text-ink/75">{Math.round(face.h)} mm</span></span>
        {guides?.x && <span className="absolute inset-y-0 left-1/2 w-px bg-orange" />}
        {guides?.y && <span className="absolute inset-x-0 top-1/2 h-px bg-orange" />}
        {el && (
          <div className="absolute cursor-move border-[1.5px] border-orange" style={{ width: ew, height: eh, left: w / 2 + el.x * scale - ew / 2, top: h / 2 + el.y * scale - eh / 2, transform: `rotate(${el.r}deg)` }}>
            {[[0, 0, "cursor-nwse-resize"], [100, 0, "cursor-nesw-resize"], [100, 100, "cursor-nwse-resize"], [0, 100, "cursor-nesw-resize"]].map(([x, y, c]) => (
              <span key={`${x}${y}`} data-handle="size" className={`${handle} ${c}`} style={{ left: `${x}%`, top: `${y}%` }} onPointerDown={(e) => start(e, "size", el)} />
            ))}
            {el.kind === "shape" && (
              <>
                <span data-handle="wide" className={`${handle} !h-5 !w-2 cursor-ew-resize`} style={{ left: "100%", top: "50%" }} onPointerDown={(e) => start(e, "wide", el)} />
                <span data-handle="tall" className={`${handle} !h-2 !w-5 cursor-ns-resize`} style={{ left: "50%", top: "100%" }} onPointerDown={(e) => start(e, "tall", el)} />
              </>
            )}
            <span data-handle="turn" className={`${handle} !size-5 cursor-grab !rounded-full`} style={{ left: "50%", top: -24 }} onPointerDown={(e) => start(e, "turn", el)}>
              <svg viewBox="0 0 16 16" className="size-full p-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M12.5 5.5A5 5 0 1 0 13 9M13 2.5v3.3H9.7" /></svg>
            </span>
          </div>
        )}
      </div>
      <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => setTurn((t) => (t + 90) % 360)} className="absolute right-2 -bottom-13 h-11 rounded-full bg-ink/8 px-4 text-[0.95rem] lg:right-6 lg:bottom-6">{t("Rotate view")}</button>
    </div>
  );
}
