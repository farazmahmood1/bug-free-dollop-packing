/** What every box style is made from: the shared types, and strips of board that fold. All sizes are in mm. */

export type BoxShape = "mailer" | "carton" | "tuck";
export type Side = "outside" | "inside";

export const faceNames = {
  top: "Top", "top-front": "Top, front half", "top-back": "Top, back half", front: "Front", left: "Left side", right: "Right side", back: "Back",
  bottom: "Bottom", "bottom-front": "Bottom, front half", "bottom-back": "Bottom, back half", wall: "Front wall",
  "in-top": "Top (inside)", "in-front": "Front flap (inside)", "in-left": "Left side (inside)", "in-right": "Right side (inside)", "in-bottom": "Bottom (inside)", "in-back": "Back (inside)", "in-wall": "Front wall (inside)",
};
export type FaceId = keyof typeof faceNames;
/** A flat part people can design. x and y are its centre on the sheet; turn is how far "up" is turned, in degrees. */
export type Face = { id: FaceId; name: string; side: Side; x: number; y: number; w: number; h: number; turn: number };
export const face = (id: FaceId, side: Side, x: number, y: number, w: number, h: number, turn = 0, name = faceNames[id]): Face => ({ id, side, name, x, y, w, h, turn });

export type V = [number, number, number];
export type Frame = { centre: V; size: V };
/** What the rest of the site needs to know about a box, whatever its style. */
export type Common = {
  /** Board thickness. */
  T: number;
  /** The flat sheet, with a blank border round it. */
  width: number;
  height: number;
  faces: Face[];
  /** Where ready-made designs go: the big piece and the small line. The first main face is also the one patterns are centred on. */
  spots: { main: FaceId[]; small: FaceId[] };
  /** Direction the box is seen from at first, and on small pictures. */
  view: V;
  thumb: V;
  /** Where the light comes from, and how much space to leave round the box: 1 is a tight fit. */
  light: V;
  room: number;
  /** Room the box takes up when closed and when open. */
  frames: [Frame, Frame];
};
export type Line = [number, number][];
export type LayoutLines = { cut: Line[]; folds: Line[]; bounds: { x: number; y: number; w: number; h: number } };

/** Blank border round the sheet, so artwork can run past the cut edge. */
export const margin = 12;
export const n = (v: number) => +v.toFixed(2);

/* ---------- Strips of board ---------- */

/** Triangles for one surface: positions, normals and texture positions. */
type Surface = { position: number[]; normal: number[]; uv: number[] };
export type Mesh = Record<"outside" | "inside" | "edge", Surface>;
/** How wide the sheet is across a strip, at each point along it. */
export type Extent = (s: number) => [number, number];
export type Step = { length: number; angle?: number; parts?: number; stops?: number[] };

export const add = (p: V, d: V, k: number): V => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
const mix = (p: V, k: number, q: V, l: number): V => [p[0] * k + q[0] * l, p[1] * k + q[1] * l, p[2] * k + q[2] * l];
const rad = (d: number) => (d * Math.PI) / 180;

export type Point = { p: V; along: V; out: V; s: number };

/** Follows a strip of board through its folds. A positive angle folds towards the inside. */
export function follow(start: Omit<Point, "s">, steps: Step[]): Point[] {
  let now: Point = { ...start, s: 0 };
  const points = [now];
  for (const { length, angle = 0, parts = 1, stops } of steps) {
    const from = now;
    const at = (k: number): Point => {
      const turn = rad(angle) * k, s = from.s + length * k;
      if (Math.abs(turn) < 1e-5) return { ...from, p: add(from.p, from.along, length * k), s };
      const radius = length / rad(angle);
      const out = mix(from.out, Math.cos(turn), from.along, Math.sin(turn));
      return { p: add(add(from.p, from.out, -radius), out, radius), along: mix(from.along, Math.cos(turn), from.out, -Math.sin(turn)), out, s };
    };
    for (const k of stops ?? Array.from({ length: parts }, (_, i) => (i + 1) / parts)) points.push(at(k));
    now = at(1);
    if (points.at(-1)!.s < now.s - 1e-6) points.push(now);
  }
  return points;
}

/** How open the box is from 0 to 1, eased so the flap comes out before it unfolds. */
export const between = (t: number, from: number, to: number) => { const k = Math.min(1, Math.max(0, (t - from) / (to - from))); return k * k * (3 - 2 * k); };
export const lerp = (from: number, to: number, k: number) => from + (to - from) * k;

/** Collects the strips of one box. `T` is the board thickness; width and height are those of the flat sheet. */
export function build(T: number, width: number, height: number) {
  const mesh: Mesh = { outside: { position: [], normal: [], uv: [] }, inside: { position: [], normal: [], uv: [] }, edge: { position: [], normal: [], uv: [] } };

  const quad = (to: Surface, corners: V[], normals: V[], uvs: [number, number][]) => {
    const [p, q, r] = corners;
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    // Corners go round so that the surface faces the way its normal points.
    const order = c[0] * normals[0][0] + c[1] * normals[0][1] + c[2] * normals[0][2] >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    for (const i of order) { to.position.push(...corners[i]); to.normal.push(...normals[i]); to.uv.push(...uvs[i]); }
  };

  /** Gives a strip its thickness. `sheet` says where each point sits on the flat sheet. */
  const board = (points: Point[], across: V, extent: Extent, sheet: (s: number, e: number) => [number, number], ends: [boolean, boolean] = [true, true]) => {
    const uv = (s: number, e: number, side: Side): [number, number] => { const [x, y] = sheet(s, e); return [side === "outside" ? x / width : 1 - x / width, 1 - y / height]; };
    const at = (q: Point, e: number, k: number) => add(add(q.p, across, e), q.out, k * T / 2);
    const minus = (v: V): V => [-v[0], -v[1], -v[2]];
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1], q = points[i];
      const jump = q.s - p.s < 1e-6;
      if (jump) continue;
      const [p0, p1] = extent(p.s + 1e-4), [q0, q1] = extent(q.s - 1e-4);
      for (const [side, k] of [["outside", 1], ["inside", -1]] as const) {
        const np = k > 0 ? p.out : minus(p.out), nq = k > 0 ? q.out : minus(q.out);
        quad(mesh[side], [at(p, p0, k), at(p, p1, k), at(q, q1, k), at(q, q0, k)], [np, np, nq, nq], [uv(p.s, p0, side), uv(p.s, p1, side), uv(q.s, q1, side), uv(q.s, q0, side)]);
      }
      for (const [e, f, d] of [[p0, q0, minus(across)], [p1, q1, across]] as const) {
        quad(mesh.edge, [at(p, e, -1), at(p, e, 1), at(q, f, 1), at(q, f, -1)], [d, d, d, d], [[p.s / 9, 0], [p.s / 9, 1], [q.s / 9, 1], [q.s / 9, 0]]);
      }
    }
    const cap = (q: Point, e: [number, number], d: V) =>
      quad(mesh.edge, [at(q, e[0], -1), at(q, e[1], -1), at(q, e[1], 1), at(q, e[0], 1)], [d, d, d, d], [[e[0] / 9, 0], [e[1] / 9, 0], [e[1] / 9, 1], [e[0] / 9, 1]]);
    if (ends[0]) cap(points[0], extent(1e-4), minus(points[0].along));
    if (ends[1]) cap(points.at(-1)!, extent(points.at(-1)!.s - 1e-4), points.at(-1)!.along);
  };
  return { mesh, board };
}
