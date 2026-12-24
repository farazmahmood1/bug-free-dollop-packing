import { add, between, build, type Common, type Extent, face, type Face, follow, type Frame, type LayoutLines, lerp, type Line, margin, type Mesh, n, type Step, type V } from "./box-board";

/**
 * Boxes made of four walls in a row, joined by a glue tab, with flaps at both ends:
 * - carton: a regular slotted carton (FEFCO 0201). Four flaps at each end; the long pair meets in the middle.
 * - tuck: a reverse tuck-end carton. One closure at each end that tucks in, over two dust flaps.
 *
 * The box stands on y = 0 with its front towards +z. The sheet is drawn printed side up, from left to right:
 * glue tab, left, front, right, back.
 */

export type Wrap = ReturnType<typeof wrapModel>;
type End = "top" | "bottom";
type WallId = "left" | "front" | "right" | "back";
/** One wall: its middle, the way it faces, and the way "right" goes along it. x is where its middle sits on the sheet. */
type Wall = { id: WallId; c: V; out: V; across: V; x: number };
/** A flap: how wide it is on each side of the middle of the wall, and its length after the fold. */
type Flap = { wall: WallId; end: End; kind: "outer" | "inner" | "closure"; from: number; to: number; length: number };

function shapeOf(shape: "carton" | "tuck", [L, W, H]: number[]) {
  const T = shape === "carton" ? 3 : 0.5;
  /** Sheet length taken up by a right-angle fold. */
  const fold = (Math.PI / 4) * T;
  const tab = shape === "carton" ? 35 : Math.min(15, L * 0.4);
  // The left wall is one board thickness narrower, so the tab can sit inside the back wall.
  const leftW = W - T, backL = L + T;
  /** How far flaps stop short of the wall edges, which leaves the slots between them. */
  const inset = shape === "carton" ? 1.8 : 0.5;
  const tuck = Math.max(10, Math.min(W * 0.3, H * 0.6, 20));

  const flaps: Flap[] = [];
  for (const end of ["top", "bottom"] as const) {
    if (shape === "carton") {
      for (const wall of ["front", "back"] as const) flaps.push({ wall, end, kind: "outer", from: -L / 2 + inset, to: L / 2 - inset, length: W / 2 - 0.5 });
    } else flaps.push({ wall: end === "top" ? "back" : "front", end, kind: "closure", from: -L / 2 + inset, to: L / 2 - inset, length: W - T - 0.2 });
    const inner = shape === "carton" ? Math.min(W / 2, L / 2) - 0.5 : Math.min(L * 0.48, Math.max(8, W * 0.7));
    flaps.push({ wall: "left", end, kind: "inner", from: -(W / 2 - T) + inset, to: W / 2 - inset - T, length: inner });
    flaps.push({ wall: "right", end, kind: "inner", from: -W / 2 + inset + T, to: W / 2 - inset - T, length: inner });
  }
  const reach = Math.max(...flaps.map((f) => fold + f.length + (f.kind === "inner" ? 0 : T) + (f.kind === "closure" ? fold + tuck : 0)));

  const xFront = margin + tab + fold + leftW + fold;
  const xRight = xFront + L + fold, xBack = xRight + W + fold, xEnd = xBack + backL;
  /** Sheet position of the top of the side walls. */
  const y0 = margin + reach;
  const width = xEnd + margin, height = y0 + H + reach + margin;
  /** Height above the ground to position on the sheet, and the folds at each end. */
  const sheetY = (y: number) => y0 + 2 * T + H - y;
  const crease = (kind: Flap["kind"], end: End) => (kind === "inner" ? (end === "top" ? 2 * T + H : 2 * T) : end === "top" ? 3 * T + H : T);

  const walls: Wall[] = [
    { id: "left", c: [-L / 2 - T / 2, 0, 0], out: [-1, 0, 0], across: [0, 0, 1], x: xFront - fold - W / 2 },
    { id: "front", c: [0, 0, W / 2 + T / 2], out: [0, 0, 1], across: [1, 0, 0], x: xFront + L / 2 },
    { id: "right", c: [L / 2 + T / 2, 0, 0], out: [1, 0, 0], across: [0, 0, -1], x: xRight + W / 2 },
    { id: "back", c: [0, 0, -W / 2 - T / 2], out: [0, 0, -1], across: [-1, 0, 0], x: xBack + L / 2 },
  ];
  const wall = (id: WallId) => walls.find((w) => w.id === id)!;

  const middle = y0 + H / 2;
  const faces: Face[] = [
    face("front", "outside", wall("front").x, middle, L, H),
    face("right", "outside", wall("right").x, middle, W, H),
    face("back", "outside", wall("back").x, middle, L, H),
    face("left", "outside", xFront - fold - leftW / 2, middle, leftW, H),
  ];
  // "Up" on top of the box is away from you, and underneath it is towards the back too.
  for (const f of flaps) {
    if (f.kind === "inner") continue;
    const id: Face["id"] = f.kind === "closure" ? f.end : `${f.end}-${f.wall === "front" ? "front" : "back"}`;
    const far = f.end === "top" ? -1 : 1;
    faces.push(face(id, "outside", wall(f.wall).x, sheetY(crease(f.kind, f.end)) + far * (fold + f.length / 2), f.to - f.from, f.length, f.wall === "back" ? 180 : 0));
  }
  if (shape === "tuck") {
    // The inside is drawn as you see it, which is the sheet mirrored left to right.
    const names = { left: "Left side (inside)", front: "Front (inside)", right: "Right side (inside)", back: "Back (inside)", top: "Top (inside)" };
    for (const f of faces.slice()) if (f.id in names) faces.push(face(`in-${f.id}` as Face["id"], "inside", width - f.x, f.y, f.w, f.h, 0, names[f.id as keyof typeof names]));
  }

  const spots: Common["spots"] = { main: ["front", "back"], small: ["right", "left"] };
  const view: V = shape === "carton" ? [0.55, 0.5, 1] : [0.55, 0.32, 1];
  // These stand taller than a mailer, so their fronts need more of the light.
  const light: V = [-0.5, 1.05, 1.15];
  return { shape, T, width, height, faces, spots, view, thumb: view, light, room: shape === "carton" ? 1.16 : 1.24, L, W, H, fold, tab, leftW, inset, tuck, flaps, walls, xFront, xRight, xBack, xEnd, y0, sheetY, crease };
}
type Parts = ReturnType<typeof shapeOf>;

export function wrapModel(shape: "carton" | "tuck", size: number[]) {
  const m = shapeOf(shape, size);
  const frame = (open: number): Frame => {
    const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    const { position } = foldParts(m, open).outside;
    for (let i = 0; i < position.length; i++) { low[i % 3] = Math.min(low[i % 3], position[i]); high[i % 3] = Math.max(high[i % 3], position[i]); }
    return { centre: low.map((v, i) => (v + high[i]) / 2) as V, size: low.map((v, i) => high[i] - v) as V };
  };
  return { ...m, frames: [frame(0), frame(1)] as [Frame, Frame] };
}

/* ---------- The flat layout ---------- */

/** Rounds the two far corners of a flap that is `length` long. */
const rounded = (from: number, to: number, length: number, r: number): Extent => (s) => {
  const d = Math.max(0, s - (length - r)), cut = r - Math.sqrt(Math.max(0, r * r - d * d));
  return [from + cut, to - cut];
};
const steps = Array.from({ length: 8 }, (_, i) => Math.sin(((i + 1) / 8) * (Math.PI / 2)));

/** The shape of each flap after its fold: its width at every point, and the points worth drawing. */
function outline(m: Parts, f: Flap): { extent: Extent; stops: number[] } {
  if (m.shape === "carton" || f.kind === "closure") return { extent: () => [f.from, f.to], stops: [1] };
  // Dust flaps narrow towards the end, so they slide in easily.
  const start = 0.35, slope = Math.min(f.length * 0.2, (f.to - f.from) * 0.18);
  return { extent: (s) => { const k = Math.max(0, (s / f.length - start) / (1 - start)); return [f.from + slope * k, f.to - slope * k]; }, stops: [start, 1] };
}
const tuckCorner = (m: Parts, f: Flap) => Math.min(m.tuck * 0.8, (f.to - f.from) * 0.3);

export function wrapLines(m: Wrap): LayoutLines {
  const { T, H, fold, tab, leftW, xFront, xRight, xBack, xEnd, y0, sheetY, crease, walls, flaps, tuck } = m;
  const xLeft = xFront - fold - leftW;
  const folds: Line[] = [];
  const low = y0 + H;
  /** Goes along one end of the four walls from left to right. */
  const along = (end: End) => {
    const line: Line = [], far = end === "top" ? -1 : 1, base = end === "top" ? y0 : low;
    for (const w of walls) {
      const f = flaps.find((v) => v.wall === w.id && v.end === end);
      if (!f) {
        const x = m.L / 2 - m.inset;
        line.push([w.x - x, base], [w.x - x, base + far * T], [w.x + x, base + far * T], [w.x + x, base]);
        continue;
      }
      const from = sheetY(crease(f.kind, end)), { extent, stops } = outline(m, f);
      const left: Line = [[w.x + f.from, base]], right: Line = [[w.x + f.to, base]];
      const mark = (e: [number, number], s: number) => { left.push([w.x + e[0], from + far * s]); right.push([w.x + e[1], from + far * s]); };
      for (const k of [0, ...stops]) mark(extent(k * f.length), fold + k * f.length);
      folds.push([[w.x + f.from, from + (far * fold) / 2], [w.x + f.to, from + (far * fold) / 2]]);
      if (f.kind === "closure") {
        const at = fold + f.length, r = tuckCorner(m, f), round = rounded(f.from, f.to, tuck, r);
        folds.push([[w.x + f.from, from + far * (at + fold / 2)], [w.x + f.to, from + far * (at + fold / 2)]]);
        for (const s of [0, tuck - r, ...steps.map((k) => tuck - r + r * k)]) mark(round(s), at + fold + s);
      }
      line.push(...left, ...right.reverse());
    }
    return line;
  };
  const slope = Math.min(tab * 0.35, H * 0.2), step = Math.min(3, H * 0.05);
  const cut: Line = [
    [xLeft, y0], ...along("top"), [xEnd, y0], [xEnd, low], ...along("bottom").reverse(), [xLeft, low],
    [xLeft, low - step], [xLeft - fold, low - step], [xLeft - fold - tab, low - step - slope], [xLeft - fold - tab, y0 + step + slope], [xLeft - fold, y0 + step], [xLeft, y0 + step], [xLeft, y0],
  ];
  for (const x of [xLeft, xFront, xRight, xBack]) folds.push([[x - fold / 2, x === xLeft ? y0 + step : y0], [x - fold / 2, x === xLeft ? low - step : low]]);
  const tidy = (l: Line): Line => l.map(([x, y]) => [n(x), n(y)]);
  const ys = cut.map((p) => p[1]), x = xLeft - fold - tab, y = Math.min(...ys);
  return { cut: [tidy(cut)], folds: folds.map(tidy), bounds: { x, y, w: xEnd - x, h: Math.max(...ys) - y } };
}

/* ---------- The folded box ---------- */

export const foldWrap = (m: Wrap, open: number): Mesh => foldParts(m, open);

function foldParts(m: Parts, open: number): Mesh {
  const { T, L, W, H, fold, tab, leftW, inset, tuck, flaps, walls, xFront, sheetY, crease } = m;
  const { mesh, board } = build(T, m.width, m.height);

  // The four walls and the glue tab. Front and back are taller where their flaps begin.
  const corner = { p: [-L / 2, 0, W / 2 + T / 2] as V, out: [0, 0, 1] as V };
  const backAt = L + fold + W + fold;
  const height: Extent = (s) => {
    const x = s > backAt ? s - backAt : s;
    return (s < L || s > backAt) && x > inset && x < L - inset ? [T, 3 * T + H] : [2 * T, 2 * T + H];
  };
  const stops = (length: number) => [inset / length, (L - inset) / length, 1];
  const right = follow({ ...corner, along: [1, 0, 0] }, [{ length: L, stops: stops(L) }, { length: fold, angle: 90, parts: 6 }, { length: W }, { length: fold, angle: 90, parts: 6 }, { length: L + T, stops: stops(L + T) }]);
  board(right, [0, 1, 0], height, (s, e) => [xFront + s, sheetY(e)], [false, true]);
  const tabAt = 2 * fold + leftW, slope = Math.min(tab * 0.35, H * 0.2), step = Math.min(3, H * 0.05);
  const left = follow({ ...corner, along: [-1, 0, 0] }, [{ length: fold, angle: 90, parts: 6 }, { length: leftW }, { length: fold, angle: 90, parts: 6 }, { length: tab }]);
  board(left, [0, 1, 0], (s) => {
    const in_ = s < fold + leftW ? 0 : step + (slope * Math.max(0, s - tabAt)) / tab;
    return [2 * T + in_, 2 * T + H - in_];
  }, (s, e) => [xFront - s, sheetY(e)], [false, true]);

  // The flaps. The bottom stays shut. At the top the outer ones move first, then the ones they cover.
  const tucked = m.shape === "tuck";
  for (const f of flaps) {
    const w = walls.find((v) => v.id === f.wall)!, up = f.end === "top" ? 1 : -1, k = f.end === "top" ? open : 0;
    const angle = f.kind === "inner" ? lerp(90, tucked ? -28 : -42, between(k, tucked ? 0.45 : 0.3, 1))
      : f.kind === "closure" ? lerp(90, -22, between(k, 0, 0.9))
      : lerp(90, f.wall === "front" ? -68 : -24, between(k, 0, 0.8));
    const at = crease(f.kind, f.end), { extent, stops: marks } = outline(m, f);
    const parts: Step[] = [{ length: fold, angle, parts: 6 }, { length: f.length, stops: marks }];
    let shape: Extent = (s) => extent(Math.max(0, s - fold));
    if (f.kind === "closure") {
      const r = tuckCorner(m, f), round = rounded(f.from, f.to, tuck, r), bend = fold + f.length + fold;
      // It bends in a little more at first, so it clears the front wall on its way out.
      const turn = lerp(90 + 20 * between(k, 0, 0.12), 12, between(k, 0.35, 1));
      parts.push({ length: fold, angle: turn, parts: 6 }, { length: tuck, stops: [(tuck - r) / tuck, ...steps.map((v) => (tuck - r + r * v) / tuck)] });
      shape = (s) => (s < bend ? [f.from, f.to] : round(s - bend));
    }
    const strip = follow({ p: add(w.c, [0, 1, 0], at), along: [0, up, 0], out: w.out }, parts);
    board(strip, w.across, shape, (s, e) => [w.x + e, sheetY(at) - up * s], [false, true]);
  }
  return mesh;
}
