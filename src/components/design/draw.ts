"use client";

import { patterns, shapes } from "@/content/artwork";
import { type Face, findFace, layoutLines, mainFace, type Model, noteStrip, pathOf, type Side, templateNotes } from "@/lib/box";
import { type Doc, type El, printsOn, sideOf, type TextEl } from "@/lib/design";
import type { Item } from "@/lib/pricing";
import { families } from "./fonts";

/**
 * Draws a design. The 3D box, the flat view, the face editor and the print file all use this one renderer,
 * so what someone sees is what gets printed. Units are mm on the flat sheet.
 */
export type Pictures = Map<string, HTMLImageElement>;
export const paper = { White: "#f4f3f0", Kraft: "#c29a6d" };
const white = "#ffffff";

const surface = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/* ---------- Board ---------- */

const grains = new Map<string, HTMLCanvasElement>();
/** A small repeating picture of plain board, with faint fibres. Corrugated board also shows flute lines. */
function grain(board: Item["board"], solid: boolean) {
  const key = `${board} ${solid}`, made = grains.get(key);
  if (made) return made;
  const c = surface(256, 256), ctx = c.getContext("2d")!;
  ctx.fillStyle = paper[board]; ctx.fillRect(0, 0, 256, 256);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const strength = board === "Kraft" ? 1 : 0.4;
  if (!solid) for (let y = 0; y < 256; y += 8) { ctx.fillStyle = `rgba(60,40,20,${0.035 * strength})`; ctx.fillRect(0, y, 256, 3); }
  for (let i = 0; i < 1500; i++) {
    ctx.fillStyle = random() > 0.5 ? `rgba(70,40,10,${0.1 * strength * random()})` : `rgba(255,240,215,${0.16 * strength * random()})`;
    ctx.fillRect(random() * 256, random() * 256, 2 + random() * 9, 1);
  }
  grains.set(key, c);
  return c;
}

/* ---------- Text ---------- */

const ruler = () => (measureCanvas ??= surface(1, 1).getContext("2d")!);
let measureCanvas: CanvasRenderingContext2D | undefined;
const fontOf = (e: TextEl, size: number) => `${e.italic ? "italic " : ""}${e.bold ? 700 : 400} ${size}px ${families[e.font]}`;
/** Nastaliq letters hang far below the line, so it needs more room. */
const leading = (e: TextEl) => (e.font === "urdu" ? 2.1 : 1.16);

/** Width and height in mm. */
export function sizeOf(e: El): [number, number] {
  if (e.kind !== "text") return [e.w, e.h];
  const ctx = ruler();
  ctx.font = fontOf(e, 100);
  const lines = e.text.split("\n");
  return [Math.max(1, ...lines.map((l) => ctx.measureText(l).width)) * e.size / 100 + e.size * 0.1, lines.length * e.size * leading(e)];
}

export const loadFonts = (doc: Doc) =>
  Promise.all(doc.els.filter((e) => e.kind === "text").map((e) => document.fonts.load(fontOf(e, 40), e.text).catch(() => []))).then(() => {});

/* ---------- Pictures in one ink ---------- */

const tinted = new Map<string, HTMLCanvasElement>();
/** Turns a picture into one flat ink. Dark areas print, light areas stay plain. */
function tint(id: string, picture: HTMLImageElement, ink: string) {
  const key = `${id} ${ink}`;
  const made = tinted.get(key);
  if (made) return made;
  const k = Math.min(1, 1600 / Math.max(picture.naturalWidth || 800, picture.naturalHeight || 800));
  const c = surface((picture.naturalWidth || 800) * k, (picture.naturalHeight || 800) * k), ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(picture, 0, 0, c.width, c.height);
  const data = ctx.getImageData(0, 0, c.width, c.height), p = data.data;
  let clear = 0, solid = 0, light = 0;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 128) clear++;
    else { solid++; light += (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255; }
  }
  // A light logo on a clear background would vanish, so print its whole shape instead.
  const shape = clear > p.length / 400 && light / Math.max(1, solid) > 0.75;
  const [r, g, b] = [1, 3, 5].map((n) => parseInt(ink.slice(n, n + 2), 16));
  for (let i = 0; i < p.length; i += 4) {
    const dark = shape ? 1 : 1 - (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255;
    p[i] = r; p[i + 1] = g; p[i + 2] = b; p[i + 3] *= dark;
  }
  ctx.putImageData(data, 0, 0);
  if (tinted.size > 30) tinted.clear();
  tinted.set(key, c);
  return c;
}

/* ---------- Drawing ---------- */

const paths = new Map<string, Path2D>();
const path = (d: string) => { let p = paths.get(d); if (!p) paths.set(d, (p = new Path2D(d))); return p; };
const oneInk = (item: Item, doc: Doc) => (item.ink === "One colour" ? doc.ink : item.ink === "White ink" ? white : null);

function drawEl(ctx: CanvasRenderingContext2D, e: El, item: Item, doc: Doc, pictures: Pictures) {
  const ink = oneInk(item, doc);
  ctx.rotate((e.r * Math.PI) / 180);
  if (e.kind === "text") {
    const [w, h] = sizeOf(e), lines = e.text.split("\n"), step = e.size * leading(e);
    ctx.font = fontOf(e, 100);
    ctx.fillStyle = ink ?? e.color;
    ctx.textAlign = e.align;
    ctx.textBaseline = "alphabetic";
    ctx.direction = /[\u0600-\u06ff]/.test(e.text) ? "rtl" : "ltr";
    const x = e.align === "left" ? -w / 2 + e.size * 0.05 : e.align === "right" ? w / 2 - e.size * 0.05 : 0;
    lines.forEach((line, i) => {
      ctx.save();
      ctx.translate(x, -h / 2 + step * (i + 0.5) + e.size * (e.font === "urdu" ? 0.15 : 0.34));
      // Drawn from a large font size, because browsers will not draw letters under 1 unit well.
      ctx.scale(e.size / 100, e.size / 100);
      ctx.fillText(line, 0, 0);
      ctx.restore();
    });
  } else if (e.kind === "shape") {
    const s = shapes.find((v) => v.id === e.shape)!;
    ctx.scale(e.w / 100, e.h / 100);
    ctx.translate(-50, -50);
    ctx.fillStyle = ctx.strokeStyle = ink ?? e.color;
    if (s.line) { ctx.lineWidth = s.line; ctx.lineJoin = ctx.lineCap = "round"; ctx.stroke(path(s.d)); } else ctx.fill(path(s.d), "evenodd");
  } else {
    const picture = pictures.get(e.asset);
    if (picture) ctx.drawImage(ink ? tint(e.asset, picture, ink) : picture, -e.w / 2, -e.h / 2, e.w, e.h);
  }
}

/** Whether an item sits on a solid shape that was drawn before it. */
function onShape(e: El, els: El[]) {
  const [w, h] = sizeOf(e);
  return els.slice(0, els.indexOf(e)).some((s) => {
    if (s.kind !== "shape" || s.face !== e.face || shapes.find((v) => v.id === s.shape)?.line) return false;
    const r = (-s.r * Math.PI) / 180, dx = e.x - s.x, dy = e.y - s.y;
    const x = dx * Math.cos(r) - dy * Math.sin(r), y = dx * Math.sin(r) + dy * Math.cos(r);
    return Math.abs(x) < s.w / 2 && Math.abs(y) < s.h / 2 && w * h < s.w * s.h * 1.5;
  });
}

/** The printed layer only, in mm on the sheet. */
function drawInk(ctx: CanvasRenderingContext2D, m: Model, item: Item, doc: Doc, side: Side, pictures: Pictures) {
  if (!printsOn(item, side)) return;
  if (doc.mode === "file") {
    const picture = doc.file && pictures.get(doc.file);
    if (!picture || side !== (item.print === "Inside" ? "inside" : "outside")) return;
    // A finished file is made on our template, which has a strip of notes under the sheet. Some people cut that off.
    const page = m.height + noteStrip(templateNotes), shape = picture.naturalHeight / picture.naturalWidth;
    const whole = Math.abs(shape - page / m.width) < Math.abs(shape - m.height / m.width);
    const ink = oneInk(item, doc);
    ctx.drawImage(ink ? tint(doc.file!, picture, ink) : picture, 0, 0, m.width, whole ? page : m.height);
    return;
  }
  const ink = oneInk(item, doc), back = doc.back[side];
  if (back.color && !ink) { ctx.fillStyle = back.color; ctx.fillRect(0, 0, m.width, m.height); }
  const pattern = patterns.find((p) => p.id === back.pattern);
  if (pattern) {
    const size = pattern.tile * back.scale;
    // Starts from the middle of the main face, so the pattern looks even there.
    const main = mainFace(m);
    const x0 = (main.x % size) - size * 1.5, y0 = (main.y % size) - size * 1.5;
    ctx.fillStyle = ctx.strokeStyle = ink ?? back.ink;
    for (let x = x0; x < m.width; x += size) for (let y = y0; y < m.height; y += size) {
      ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, size / 100);
      if (pattern.line) { ctx.lineWidth = pattern.line; ctx.stroke(path(pattern.d)); } else ctx.fill(path(pattern.d));
      ctx.restore();
    }
  }
  for (const e of doc.els) {
    if (sideOf(e.face) !== side) continue;
    const f = findFace(m, e.face);
    if (!f) continue; // Made for another kind of box.
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate((f.turn * Math.PI) / 180);
    if (!e.over) { ctx.beginPath(); ctx.rect(-f.w / 2, -f.h / 2, f.w, f.h); ctx.clip(); }
    ctx.translate(e.x, e.y);
    // One ink on top of itself would vanish, so it is left unprinted there and the board shows through.
    if (ink && onShape(e, doc.els)) ctx.globalCompositeOperation = "xor";
    drawEl(ctx, e, item, doc, pictures);
    ctx.restore();
  }
}

type Marks = { faces?: Face[]; hover?: Face | null };
type Options = { board?: boolean; marks?: Marks };
const layers = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();

/**
 * Draws one side of the sheet. `view` places it: by default the whole sheet fills the canvas,
 * and with a face the canvas shows only that face, the right way up.
 */
export function draw(canvas: HTMLCanvasElement, m: Model, item: Item, doc: Doc, side: Side, pictures: Pictures, { board = true, marks }: Options = {}, view?: { face: Face; scale: number }) {
  const ctx = canvas.getContext("2d")!;
  const place = (c: CanvasRenderingContext2D) => {
    if (!view) { c.setTransform(canvas.width / m.width, 0, 0, canvas.height / m.height, 0, 0); return; }
    c.setTransform(view.scale, 0, 0, view.scale, canvas.width / 2, canvas.height / 2);
    c.rotate((-view.face.turn * Math.PI) / 180);
    c.translate(-view.face.x, -view.face.y);
  };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (board) {
    place(ctx);
    const fill = ctx.createPattern(grain(item.board, m.shape === "tuck"), "repeat")!;
    // Flutes run up the walls of a carton, so that it can carry weight.
    fill.setTransform(new DOMMatrix().rotate(m.shape === "carton" ? 90 : 0).scale(0.22));
    ctx.fillStyle = fill;
    ctx.fillRect(-m.width, -m.height, 3 * m.width, 3 * m.height);
  }
  // Ink is drawn on its own layer first, then laid on the board the way real ink soaks in.
  let layer = layers.get(canvas);
  if (!layer) layers.set(canvas, (layer = surface(1, 1)));
  if (layer.width !== canvas.width || layer.height !== canvas.height) { layer.width = canvas.width; layer.height = canvas.height; }
  const ink = layer.getContext("2d")!;
  ink.setTransform(1, 0, 0, 1, 0, 0);
  ink.clearRect(0, 0, layer.width, layer.height);
  place(ink);
  drawInk(ink, m, item, doc, side, pictures);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = board && item.ink !== "White ink" ? "multiply" : "source-over";
  ctx.drawImage(layer, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  place(ctx);
  const flap = findFace(m, "in-front");
  if (board && side === "inside" && m.shape === "mailer" && flap && item.strip && item.strip !== "None") {
    // The peel-off strip sits on the inside of the flap. It is not printed, so it only shows in previews.
    for (let i = 0; i < (item.strip === "Double" ? 2 : 1); i++) {
      ctx.fillStyle = "#ffffff"; ctx.fillRect(flap.x - m.a + 4, flap.y + flap.h / 2 - 14 - i * 14, m.L - 8, 9);
      ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(flap.x - m.a + 4, flap.y + flap.h / 2 - 5.6 - i * 14, m.L - 8, 0.6);
    }
  }
  for (const f of marks?.faces ?? []) {
    if (f.side !== side) continue;
    ctx.save();
    ctx.translate(f.x, f.y); ctx.rotate((f.turn * Math.PI) / 180);
    ctx.fillStyle = f.id === marks?.hover?.id ? "rgba(245,138,31,.95)" : "rgba(245,138,31,.55)";
    const inset = Math.min(4, f.h * 0.06);
    ctx.fillRect(-f.w / 2 + inset, -f.h / 2 + inset, f.w - 2 * inset, f.h - 2 * inset);
    ctx.restore();
  }
}

export const layoutPaths = (m: Model) => { const { cut, folds, bounds } = layoutLines(m); return { cut: pathOf(cut), folds: pathOf(folds), bounds }; };

/** A picture of one side of the sheet at the given size, for downloads and small previews. */
export function sheet(m: Model, item: Item, doc: Doc, side: Side, pictures: Pictures, longest: number, board: boolean) {
  const k = longest / Math.max(m.width, m.height);
  const c = surface(m.width * k, m.height * k);
  draw(c, m, item, doc, side, pictures, { board });
  layers.delete(c);
  return c;
}
