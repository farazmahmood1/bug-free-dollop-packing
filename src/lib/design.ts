import type { Item } from "./pricing";
import { type FaceId, faceNames, type Side } from "./box";
import { fonts, patterns, shapes } from "@/content/artwork";

/** One thing placed on the box. Positions are in mm from the centre of its face. */
type Placed = { id: string; face: FaceId; x: number; y: number; /** Turned clockwise, in degrees. */ r: number; /** Carries on over the fold instead of stopping at the edge of the face. */ over?: boolean };
export type TextEl = Placed & { kind: "text"; text: string; font: string; /** Letter height in mm. */ size: number; align: "left" | "center" | "right"; bold?: boolean; italic?: boolean; color: string };
export type ShapeEl = Placed & { kind: "shape"; shape: string; w: number; h: number; color: string };
export type ImageEl = Placed & { kind: "image"; asset: string; w: number; h: number };
export type El = TextEl | ShapeEl | ImageEl;
export type Back = { color: string | null; pattern: string | null; ink: string; /** Size of the pattern, where 1 is normal. */ scale: number };
export type Asset = { id: string; name: string; type: string };
export type Doc = {
  /** "editor" is made here. "file" is a finished file made on our cutting template. */
  mode: "editor" | "file";
  /** The one ink used when printing in one colour. */
  ink: string;
  back: Record<Side, Back>;
  els: El[];
  assets: Asset[];
  file: string | null;
};

export const limits = { els: 60, assets: 12, text: 200 };
const plain = (): Back => ({ color: null, pattern: null, ink: "#1c1b19", scale: 1 });
export const newDoc = (): Doc => ({ mode: "editor", ink: "#1c1b19", back: { outside: plain(), inside: plain() }, els: [], assets: [], file: null });

export const printsOn = (item: Pick<Item, "print">, side: Side) => item.print === "Inside and outside" || item.print === (side === "outside" ? "Outside" : "Inside");
export const sideOf = (face: FaceId): Side => (face.startsWith("in-") ? "inside" : "outside");
export const isEmpty = (d: Doc) => (d.mode === "file" ? !d.file : !d.els.length && !(["outside", "inside"] as const).some((s) => d.back[s].color || d.back[s].pattern));

/** Leaves out anything on a side that is not printed, and pictures that are no longer used. */
export function finalDoc(d: Doc, item: Pick<Item, "print">): Doc {
  if (d.mode === "file") return { ...newDoc(), mode: "file", file: d.file, assets: d.assets.filter((a) => a.id === d.file) };
  const els = d.els.filter((e) => printsOn(item, sideOf(e.face)));
  const used = new Set(els.map((e) => (e.kind === "image" ? e.asset : "")));
  return { ...d, file: null, els, assets: d.assets.filter((a) => used.has(a.id)), back: { outside: printsOn(item, "outside") ? d.back.outside : plain(), inside: printsOn(item, "inside") ? d.back.inside : plain() } };
}

/** Checks a design that came from the browser or the database. Returns null if anything in it is not valid. */
export function readDoc(raw: unknown): Doc | null {
  const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  const isColor = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
  const isNumber = (v: unknown, min: number, max: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
  const isText = (v: unknown, max: number): v is string => typeof v === "string" && v.length > 0 && v.length <= max;
  if (!isObject(raw) || (raw.mode !== "editor" && raw.mode !== "file") || !isColor(raw.ink) || !isObject(raw.back)) return null;
  if (!Array.isArray(raw.els) || raw.els.length > limits.els || !Array.isArray(raw.assets) || raw.assets.length > limits.assets) return null;

  const assets: Asset[] = [];
  for (const a of raw.assets) {
    if (!isObject(a) || !isText(a.id, 40) || !isText(a.name, 200) || typeof a.type !== "string" || a.type.length > 60) return null;
    assets.push({ id: a.id, name: a.name, type: a.type });
  }
  const has = (id: unknown) => assets.some((a) => a.id === id);
  const back = {} as Doc["back"];
  for (const side of ["outside", "inside"] as const) {
    const b = raw.back[side];
    if (!isObject(b) || !(b.color === null || isColor(b.color)) || !(b.pattern === null || patterns.some((p) => p.id === b.pattern)) || !isColor(b.ink) || !isNumber(b.scale, 0.3, 4)) return null;
    back[side] = { color: b.color, pattern: b.pattern as string | null, ink: b.ink, scale: b.scale };
  }
  const els: El[] = [];
  for (const e of raw.els) {
    if (!isObject(e) || !isText(e.id, 40) || typeof e.face !== "string" || !Object.hasOwn(faceNames, e.face) || !isNumber(e.x, -2000, 2000) || !isNumber(e.y, -2000, 2000) || !isNumber(e.r, -720, 720)) return null;
    const base = { id: e.id, face: e.face as FaceId, x: e.x, y: e.y, r: e.r, over: e.over === true };
    if (e.kind === "text") {
      if (!isText(e.text, limits.text) || !fonts.some((f) => f.id === e.font) || !isNumber(e.size, 1, 1000) || !["left", "center", "right"].includes(e.align as string) || !isColor(e.color)) return null;
      els.push({ ...base, kind: "text", text: e.text, font: e.font as string, size: e.size, align: e.align as TextEl["align"], bold: e.bold === true, italic: e.italic === true, color: e.color });
    } else {
      if (!isNumber(e.w, 0.5, 4000) || !isNumber(e.h, 0.5, 4000)) return null;
      if (e.kind === "shape" && shapes.some((s) => s.id === e.shape) && isColor(e.color)) els.push({ ...base, kind: "shape", shape: e.shape as string, w: e.w, h: e.h, color: e.color });
      else if (e.kind === "image" && has(e.asset)) els.push({ ...base, kind: "image", asset: e.asset as string, w: e.w, h: e.h });
      else return null;
    }
  }
  const file = raw.file ?? null;
  if (file !== null && !has(file)) return null;
  return { mode: raw.mode, ink: raw.ink, back, els, assets, file: file as string | null };
}

