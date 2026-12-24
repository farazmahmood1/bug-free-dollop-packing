import { add, between, build, type Common, face, type Face, follow, type LayoutLines, lerp, type Line, margin, type Mesh, n, type V } from "./box-board";

/**
 * The mailer box. It stands on y = 0 with its front towards +z. The flat sheet is drawn with its printed
 * side facing you, y pointing down: front wall, base, back, lid, lid flap, with the double side walls left and right.
 */

const T = 3;
/** Sheet length taken up by a right-angle fold. */
const fold = (Math.PI / 4) * T;
const roll = Math.PI * T;

export type Mailer = ReturnType<typeof mailerModel>;

export function mailerModel([L, W, H]: number[]) {
  const a = L / 2;
  const A = a + 2 * T; // half the width of the tray
  const flap = H + T - 1; // height of the lid flap in front
  const lid = W + T;
  const outer = H - T / 2; // height of a side wall up to its rolled edge
  const inner = outer - 0.3;
  const trayEar = Math.max(12, Math.min(W / 2 - 6, 110));
  const lidEar = Math.max(12, Math.min(H - 8, L * 0.3, 90));
  const flapEar = Math.max(12, Math.min(W * 0.45, 90));

  const half = Math.max(A + fold + outer + roll + inner + 4, A + trayEar, a + fold + lidEar, a + T + fold + flapEar);
  const width = 2 * (half + margin);
  const X = width / 2;
  const yWall = margin;
  const yBase = yWall + H + fold;
  const yBack = yBase + W + fold;
  const yLid = yBack + H + fold;
  const yFlap = yLid + lid + fold;
  const height = yFlap + flap + margin;

  const sideX = A + fold + outer / 2;
  const sideY = yBase + (W - T) / 2;
  const faces: Face[] = [
    face("top", "outside", X, yLid + lid / 2, L, lid),
    face("front", "outside", X, yFlap + flap / 2, 2 * (a + T), flap),
    face("left", "outside", X - sideX, sideY, W + 3 * T, outer, -90),
    face("right", "outside", X + sideX, sideY, W + 3 * T, outer, 90),
    face("back", "outside", X, yBack + H / 2, 2 * A, H, 180),
    face("bottom", "outside", X, yBase + W / 2, 2 * A, W),
    face("wall", "outside", X, yWall + H / 2, 2 * A, H),
    // The inside is seen from the other side of the sheet, so left and right swap. These all sit in the middle.
    face("in-top", "inside", X, yLid + lid / 2, L - 2 * T, lid, 180),
    face("in-front", "inside", X, yFlap + flap / 2, 2 * (a + T), flap, 180),
    face("in-bottom", "inside", X, yBase + W / 2, L, W, 180),
    face("in-back", "inside", X, yBack + H / 2, L, H, 180),
    face("in-wall", "inside", X, yWall + H / 2, L, H),
  ];

  const lidEarFrom = 7, lidEarTo = lid - 8, flapEarFrom = 10, flapEarTo = flap - 5;
  const corner = (length: number, from: number, to: number) => Math.min(length * 0.75, (to - from) * 0.45);
  const frame = (k: number) => ({ centre: [0, (H + k * (lid + flap) * 0.9) / 2, -k * W * 0.12] as V, size: [L + k * lidEar * 1.1, H + k * (lid + flap) * 0.9, W] as V });
  const common: Common = { T, width, height, faces, spots: { main: ["top"], small: ["front"] }, view: [0, 0.78, 1], thumb: [0.45, 0.72, 1], light: [-0.55, 1.5, 0.75], room: 1.04, frames: [frame(0), frame(1)] };
  return { ...common, shape: "mailer" as const, L, W, H, a, A, flap, lid, outer, inner, trayEar, lidEar, flapEar, X, yWall, yBase, yBack, yLid, yFlap, lidEarFrom, lidEarTo, flapEarFrom, flapEarTo, corner };
}

/** Cut and fold lines as lists of points on the sheet. Curves are already broken into short lines. */
export function mailerLines(m: Mailer): LayoutLines {
  const { a, A, W, H, X, yWall, yBase, yBack, yLid, yFlap, outer, inner, trayEar, lidEar, flapEar, flap, corner } = m;
  const half: Line = [];
  const to = (x: number, y: number) => half.push([x, y]);
  const arc = (cx: number, cy: number, r: number, from: number, end: number) => {
    for (let i = 0; i <= 10; i++) { const t = ((from + ((end - from) * i) / 10) * Math.PI) / 180; to(cx + r * Math.cos(t), cy + r * Math.sin(t)); }
  };
  const ear = (x: number, length: number, from: number, end: number) => {
    const r = corner(length, from, end);
    to(x, from); arc(x + length - r, from + r, r, -90, 0); arc(x + length - r, end - r, r, 0, 90); to(x, end);
  };
  // Front wall and its ear.
  to(0, yWall); to(A, yWall); to(A + 2, yWall + 3); to(A + trayEar, yWall + 4); to(A + trayEar, yWall + H - 11); to(A + 2, yWall + H - 8); to(A, yWall + H - 5);
  // Double side wall, with two tabs that lock into the base.
  const roll0 = A + fold + outer, roll1 = roll0 + roll, end = roll1 + inner;
  to(A, yBase - 2 * T); to(roll0 + roll / 2, yBase - 2 * T); to(roll1, yBase + 0.5); to(end, yBase + 0.5);
  const tab = Math.min(W / 5, 24);
  for (const c of [W * 0.3, W * 0.7]) { to(end, yBase + c - tab / 2); to(end + 4, yBase + c - tab / 2 + 1); to(end + 4, yBase + c + tab / 2 - 1); to(end, yBase + c + tab / 2); }
  to(end, yBase + W - 0.5); to(roll1, yBase + W - 0.5); to(roll0 + roll / 2, yBase + W + T); to(A, yBase + W + T);
  // Back and its ear.
  to(A, yBack + 4); to(A + 2, yBack + 7); to(A + trayEar, yBack + 10); to(A + trayEar, yBack + H - 4); to(A + 2, yBack + H - 3); to(A, yBack + H);
  // Lid, flap and their ears.
  to(a, yBack + H + fold); to(a, yLid + m.lidEarFrom);
  ear(a - T, fold + lidEar, yLid + m.lidEarFrom, yLid + m.lidEarTo);
  to(a, yLid + m.lidEarTo); to(a, yFlap); to(A, yFlap + 8);
  ear(a + T, fold + flapEar, yFlap + m.flapEarFrom, yFlap + m.flapEarTo);
  to(A, yFlap + m.flapEarTo); to(A - 3, yFlap + flap); to(0, yFlap + flap);

  const right = half.map(([x, y]) => [n(X + x), n(y)] as [number, number]);
  const left = half.map(([x, y]) => [n(X - x), n(y)] as [number, number]).reverse();
  const cut = [[...right, ...left]];
  for (const s of [-1, 1]) for (const c of [W * 0.3, W * 0.7]) {
    const [x0, x1, y0, y1] = [X + s * a, X + s * (a + T), yBase + c - tab / 2 - 0.5, yBase + c + tab / 2 + 0.5];
    cut.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]].map(([x, y]) => [n(x), n(y)]));
  }
  const folds: Line[] = [];
  const across = (y: number, w: number) => folds.push([[n(X - w), n(y)], [n(X + w), n(y)]]);
  across(yBase - fold / 2, A); across(yBack - fold / 2, A); across(yLid - fold / 2, a); across(yFlap - fold / 2, a);
  for (const s of [-1, 1]) {
    const down = (x: number, y0: number, y1: number) => folds.push([[n(X + s * x), n(y0)], [n(X + s * x), n(y1)]]);
    down(A, yWall + 2, yWall + H - 6); down(A, yBack + 6, yBack + H - 2);
    down(A + fold / 2, yBase - 2 * T, yBase + W + T);
    down(roll0, yBase - 2 * T, yBase + W + T); down(roll1, yBase + 0.5, yBase + W - 0.5);
    down(a - T + fold / 2, yLid + m.lidEarFrom, yLid + m.lidEarTo); down(a + T + fold / 2, yFlap + m.flapEarFrom, yFlap + m.flapEarTo);
  }
  return { cut, folds, bounds: { x: X - Math.max(...half.map((p) => p[0])), y: yWall, w: 2 * Math.max(...half.map((p) => p[0])), h: yFlap + flap - yWall } };
}

export function foldMailer(m: Mailer, open: number): Mesh {
  const { a, A, W, H, X, yWall, yBase, yLid, yFlap, outer, inner, lid, flap } = m;
  const { mesh, board } = build(T, m.width, m.height);

  // Front wall, base, back, lid and flap are one long strip.
  const chamfer = [1 / flap, 8 / flap, m.flapEarFrom / flap, m.flapEarTo / flap, 1 - 0.01 / flap, 1];
  const lidStops = [m.lidEarFrom / lid, m.lidEarTo / lid, 1];
  const start = { p: [0, H, W / 2 + T / 2] as V, along: [0, -1, 0] as V, out: [0, 0, 1] as V };
  const backTo = 2 * H + W + 3 * fold;
  const flapAt = yFlap - yWall, lidAt = yLid - yWall;
  const lidAngle = lerp(90, -14, between(open, 0, 0.85)), flapAngle = lerp(90, 10, between(open, 0.3, 1));
  const spine = follow(start, [
    { length: H }, { length: fold, angle: 90, parts: 6 }, { length: W }, { length: fold, angle: 90, parts: 6 }, { length: H },
    { length: fold, angle: lidAngle, parts: 8 }, { length: lid, stops: lidStops }, { length: fold, angle: flapAngle, parts: 8 }, { length: flap, stops: chamfer },
  ]);
  const gap = 0.3;
  board(spine, [1, 0, 0], (s) => {
    let e = A - gap;
    if (s > backTo - fold) e = a - gap;
    if (s > lidAt + m.lidEarFrom && s < lidAt + m.lidEarTo) e = a - T - gap;
    const f = s - flapAt;
    if (f > 0) e = f < 1 ? a - gap : f < 8 ? lerp(a - gap, A - gap, (f - 1) / 7) : f > m.flapEarFrom && f < m.flapEarTo ? a + T : A - gap;
    return [-e, e];
  }, (s, e) => [X + e, yWall + s]);

  // Side walls: up the outside, over the top and down the inside.
  for (const k of [-1, 1]) {
    const wall = follow({ p: [k * A, -T / 2, 0], along: [k, 0, 0], out: [0, -1, 0] }, [
      { length: fold, angle: 90, parts: 6 }, { length: outer }, { length: roll, angle: 180, parts: 16 }, { length: inner },
    ]);
    const turn = fold + outer + roll * 0.6, narrow = fold + outer + roll;
    const back = W / 2 + T, front = W / 2 + 2 * T, short = W / 2 - 0.5;
    board(wall, [0, 0, 1], (s) => {
      const t = Math.min(1, Math.max(0, (s - turn) / (narrow - turn)));
      return [-lerp(back, short, t), lerp(front, short, t)];
    }, (s, e) => [X + k * (A + s), yBase + W / 2 - e], [false, true]);
  }

  // Ears on the lid and the flap.
  const ears = (at: number, x: number, length: number, from: number, to: number, angle: number, y: number) => {
    const base = spine.find((q) => Math.abs(q.s - at) < 1e-6)!;
    const r = m.corner(length, from, to);
    const round = Array.from({ length: 10 }, (_, i) => (length - r + r * Math.sin(((i + 1) / 10) * (Math.PI / 2))) / length);
    for (const k of [-1, 1]) {
      const strip = follow({ p: add(base.p, [1, 0, 0], k * x), along: [k, 0, 0], out: base.out }, [{ length: fold, angle, parts: 6 }, { length, stops: [(length - r) / length, ...round] }]);
      board(strip, base.along, (s) => {
        const d = Math.max(0, s - fold - (length - r));
        const cut = r - Math.sqrt(Math.max(0, r * r - d * d));
        return [from + cut, to - cut];
      }, (s, e) => [X + k * (x + s), y + e], [false, false]);
    }
  };
  ears(lidAt, a - T - gap, m.lidEar, m.lidEarFrom, m.lidEarTo, lerp(90, 14, between(open, 0.3, 1)), yLid);
  ears(flapAt, a + T, m.flapEar, m.flapEarFrom, m.flapEarTo, lerp(90, 8, between(open, 0.25, 0.85)), yFlap);
  return mesh;
}
