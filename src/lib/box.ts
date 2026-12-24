import { options } from "@/content/prices";
import { type BoxShape, type Face, type FaceId, type LayoutLines, type Mesh, type Side } from "./box-board";
import { foldMailer, type Mailer, mailerLines, mailerModel } from "./box-mailer";
import { foldWrap, type Wrap, wrapLines, wrapModel } from "./box-wrap";

/** Every box style that can be designed in 3D. One model drives the 3D box, the flat layout and the print file, so they always agree. */

export { type BoxShape, type Face, type FaceId, faceNames, type Side } from "./box-board";
export type Model = Mailer | Wrap;

export const boxModel = (shape: BoxShape, size: number[]): Model => (shape === "mailer" ? mailerModel(size) : wrapModel(shape, size));
export const layoutLines = (m: Model): LayoutLines => (m.shape === "mailer" ? mailerLines(m) : wrapLines(m));
export const foldBox = (m: Model, open: number): Mesh => (m.shape === "mailer" ? foldMailer(m, open) : foldWrap(m, open));

/** What to call each style in a sentence. */
export const shapeNames: Record<BoxShape, string> = { mailer: "mailer box", carton: "shipping carton", tuck: "tuck-end carton" };
/** The box style of a product, or null when it cannot be designed in 3D. */
export function boxShape(slug: string): BoxShape | null {
  const o = Object.hasOwn(options, slug) ? options[slug] : null;
  return o?.inks && (o.shape === "mailer" || o.shape === "carton" || o.shape === "tuck") ? o.shape : null;
}

export const findFace = (m: Model, id: FaceId) => m.faces.find((f) => f.id === id);
export const mainFace = (m: Model) => findFace(m, m.spots.main[0])!;

/** Turns a point on a face, measured from its centre, into a point on the sheet. */
export function toSheet(f: Face, x: number, y: number): [number, number] {
  const r = (f.turn * Math.PI) / 180;
  return [f.x + x * Math.cos(r) - y * Math.sin(r), f.y + x * Math.sin(r) + y * Math.cos(r)];
}
export function fromSheet(f: Face, x: number, y: number): [number, number] {
  const r = (-f.turn * Math.PI) / 180;
  const dx = x - f.x, dy = y - f.y;
  return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)];
}
export const faceAt = (m: Model, side: Side, x: number, y: number) =>
  m.faces.find((f) => {
    if (f.side !== side) return false;
    const [u, v] = fromSheet(f, x, y);
    return Math.abs(u) <= f.w / 2 && Math.abs(v) <= f.h / 2;
  });

export const pathOf = (lines: [number, number][][]) => lines.map((l) => `M${l.map((p) => p.join(" ")).join("L")}`).join("");

/** Height of the strip under the sheet where the PDF keeps its notes: a title and then this many lines. */
export const noteStrip = (lines: number) => 14 + lines * 6;
/** Lines of notes on the template customers download. */
export const templateNotes = 2;
