"use client";

import { useT } from "@/components/Lang";
import { type Ref, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { Face, Model } from "@/lib/box";
import { type Doc, sideOf } from "@/lib/design";
import type { Item } from "@/lib/pricing";
import { draw, loadFonts, type Pictures } from "./draw";
import type { BoxScene, Spot } from "./scene";

export type StageHandle = { picture: (size: number) => string | null; look: (turn: [number, number, number]) => void };
type Props = {
  model: Model;
  item: Item;
  doc: Doc;
  pictures: Pictures;
  open: boolean;
  zoom: number;
  label: string;
  /** Faces to light up while someone picks where to put something. */
  choose?: Face[];
  onPick?: (spot: Spot) => void;
  onWheel?: (up: boolean) => void;
  /** True on pages that scroll. */
  scroll?: boolean;
  /** Covered by another view, so there is no need to redraw it. */
  hidden?: boolean;
  ref?: Ref<StageHandle>;
};

/** Longest side of the drawing put on the box. Phones get a smaller one to save memory. */
const detail = () => (Math.min(innerWidth, innerHeight) < 600 ? 2048 : 4096);

export default function BoxStage({ model, item, doc, pictures, open, zoom, label, choose, onPick, onWheel, scroll = false, hidden = false, ref }: Props) {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<BoxScene | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [hover, setHover] = useState<Face | null>(null);
  const events = useRef({ onPick, onWheel, choose });
  useEffect(() => { events.current = { onPick, onWheel, choose }; });

  const repaint = useRef(() => {});
  useImperativeHandle(ref, () => ({ picture: (size) => { repaint.current(); return scene.current?.picture(size) ?? null; }, look: (turn) => scene.current?.look(turn) }), []);

  useEffect(() => {
    let live = true;
    let watch: IntersectionObserver | undefined;
    import("./scene").then(({ BoxScene }) => {
      if (!live || !host.current) return;
      const made = new BoxScene(host.current, { scroll, onLost: () => setState("failed") });
      if (!scroll) made.onWheel((up) => events.current.onWheel?.(up));
      scene.current = made;
      watch = new IntersectionObserver(([e]) => made.setSeen(e.isIntersecting));
      watch.observe(host.current);
      setState("ready");
    }).catch((error) => { console.warn("3D is not available", error); if (live) setState("failed"); });
    return () => { live = false; watch?.disconnect(); scene.current?.dispose(); scene.current = null; };
  }, [scroll]);

  const ready = state === "ready";
  useEffect(() => { if (ready) scene.current?.setModel(model); }, [ready, model]);
  useEffect(() => { if (ready) scene.current?.setLook(item); }, [ready, item]);
  useEffect(() => { if (ready) scene.current?.setOpen(open); }, [ready, open]);
  useEffect(() => { if (ready) scene.current?.setZoom(zoom); }, [ready, zoom]);

  const sheets = useMemo(() => (ready ? { outside: document.createElement("canvas"), inside: document.createElement("canvas") } : null), [ready]);
  const painted = useRef<Partial<Record<"outside" | "inside", unknown[]>>>({});
  useEffect(() => {
    if (!sheets) return;
    let live = true;
    const paint = (again = false) => {
      const k = detail() / Math.max(model.width, model.height);
      for (const side of ["outside", "inside"] as const) {
        // Drawing a sheet is the slow part, so leave a side alone when nothing on it changed.
        const now = [scene.current, sheets, model, pictures, choose, hover, item.board, item.print, item.ink, item.strip, item.finish, doc.mode, doc.file, doc.ink, JSON.stringify([doc.back[side], doc.els.filter((e) => sideOf(e.face) === side)])];
        if (!again && painted.current[side]?.every((v, i) => v === now[i])) continue;
        painted.current[side] = now;
        const c = sheets[side], w = Math.round(model.width * k), h = Math.round(model.height * k);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        draw(c, model, item, doc, side, pictures, { marks: choose && { faces: choose, hover } });
        scene.current?.setSheet(side, c);
      }
    };
    repaint.current = paint;
    if (hidden) return;
    // Many changes can arrive in one frame, for example while a slider moves.
    const frame = requestAnimationFrame(() => {
      paint();
      // Drawn once more if a font was still on its way.
      const late = doc.els.some((e) => e.kind === "text") && !fontsSeen.has(key(doc));
      if (late) loadFonts(doc).then(() => { fontsSeen.add(key(doc)); if (live) paint(true); });
    });
    return () => { live = false; cancelAnimationFrame(frame); };
  }, [sheets, model, item, doc, pictures, choose, hover, hidden]);

  const down = useRef<[number, number] | null>(null);
  return (
    <div className="relative size-full" role="img" aria-label={t(label)}>
      <div
        ref={host}
        className={`size-full ${choose && hover ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
        onPointerDown={(e) => { down.current = [e.clientX, e.clientY]; }}
        onPointerMove={(e) => {
          if (!choose || e.buttons) return;
          const face = scene.current?.spot(e.clientX, e.clientY)?.face ?? null;
          setHover(face && choose.some((f) => f.id === face.id) ? face : null);
        }}
        onPointerLeave={() => setHover(null)}
        onPointerUp={(e) => {
          const from = down.current;
          down.current = null;
          // A drag turns the box. Only a press that stayed put picks a face.
          if (!from || !onPick || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 6) return;
          const spot = scene.current?.spot(e.clientX, e.clientY);
          if (spot) onPick(spot);
        }}
      />
      {state === "loading" && <span className="absolute inset-0 m-auto size-7 animate-spin rounded-full border-2 border-ink/20 border-t-ink motion-reduce:animate-none" />}
      {state === "failed" && <p className="absolute inset-0 m-auto h-fit max-w-sm px-6 text-center">{t("Your browser cannot show the 3D box. Switch to 2D view to see the flat layout. Everything else works.")}</p>}
    </div>
  );
}

const fontsSeen = new Set<string>();
const key = (doc: Doc) => doc.els.map((e) => (e.kind === "text" ? `${e.font}${e.bold}${e.italic}` : "")).sort().join();
