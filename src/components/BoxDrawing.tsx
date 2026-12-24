import { getT } from "@/lib/words";
type P = [x: number, y: number, z: number];

// Size of the drawn box, and how far its lid is open.
const L = 300, W = 210, H = 84;
const OPEN = (112 * Math.PI) / 180;
const EAR = H * 0.82;

const flat = ([x, y, z]: P) => [(x - y) * 0.866, (x + y) * 0.5 - z];
const path = (points: P[], close = true) =>
  points.map((p, i) => `${i ? "L" : "M"}${flat(p).map((n) => n.toFixed(1)).join(" ")}`).join("") + (close ? "Z" : "");

/** A point on the lid: `along` the hinge, `out` from the hinge, `in` towards the front when folded over. */
const lid = (along: number, out: number, fold = 0): P => [
  along,
  Math.cos(OPEN) * out + Math.sin(OPEN) * fold,
  H + Math.sin(OPEN) * out - Math.cos(OPEN) * fold,
];

/** Drawn back to front, so each filled face hides the lines behind it. */
const faces: P[][] = [
  [lid(0, 0), lid(L, 0), lid(L, W), lid(0, W)],
  [[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]],
  [[0, 0, 0], [0, W, 0], [0, W, H], [0, 0, H]],
  [[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0]],
  [lid(0, W * 0.06), lid(0, W * 0.97), lid(0, W * 0.9, EAR), lid(0, W * 0.2, EAR)],
  [lid(L * 0.02, W), lid(L * 0.98, W), lid(L * 0.95, W, EAR), lid(L * 0.05, W, EAR)],
  [lid(L, W * 0.06), lid(L, W * 0.97), lid(L, W * 0.9, EAR), lid(L, W * 0.2, EAR)],
  [[0, W, 0], [L, W, 0], [L, W, H], [0, W, H]],
  [[L, 0, 0], [L, W, 0], [L, W, H], [L, 0, H]],
];

const T = 7;
const rim: P[] = [[T, W - T, H], [L - T, W - T, H], [L - T, T, H], [T, T, H]];
const GAP = 26;
const tick = 7;

const sizes: { name: string; from: P; to: P; turn: number; dx: number; dy: number }[] = [
  { name: "Length", from: [0, W + GAP, 0], to: [L, W + GAP, 0], turn: 30, dx: -9, dy: 20 },
  { name: "Width", from: [L + GAP, W, 0], to: [L + GAP, 0, 0], turn: -30, dx: 9, dy: 20 },
  { name: "Height", from: [-GAP * 0.7, W + GAP * 0.7, 0], to: [-GAP * 0.7, W + GAP * 0.7, H], turn: -90, dx: -11, dy: 0 },
];

/** Line drawing of an open mailer box, marked with the three sizes the form asks for. */
export async function BoxDrawing({ className }: { className?: string }) {
  const t = await getT();
  return (
    <svg viewBox="-245 -326 585 604" role="img" aria-label={t("An open mailer box marked with its length, width and height")} className={className}>
      <g fill="var(--color-ivory)" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round">
        {faces.map((f, i) => <path key={i} d={path(f)} />)}
        <path d={path(rim)} fill="none" />
        <path d={path([[L * 0.36, W, H], [L * 0.38, W, H - 16], [L * 0.62, W, H - 16], [L * 0.64, W, H]], false)} fill="none" />
      </g>
      <g stroke="var(--color-orange)" strokeWidth="1.5" strokeLinecap="round">
        {sizes.map((s) => {
          const [x1, y1] = flat(s.from);
          const [x2, y2] = flat(s.to);
          const length = Math.hypot(x2 - x1, y2 - y1);
          const nx = (-(y2 - y1) / length) * tick, ny = ((x2 - x1) / length) * tick;
          return <path key={s.name} d={`M${x1} ${y1}L${x2} ${y2}M${x1 - nx} ${y1 - ny}l${2 * nx} ${2 * ny}M${x2 - nx} ${y2 - ny}l${2 * nx} ${2 * ny}`} />;
        })}
      </g>
      <g fill="currentColor" fontSize="15" textAnchor="middle">
        {sizes.map((s) => {
          const [x1, y1] = flat(s.from);
          const [x2, y2] = flat(s.to);
          const x = (x1 + x2) / 2 + s.dx, y = (y1 + y2) / 2 + s.dy;
          return <text key={s.name} x={x} y={y} transform={`rotate(${s.turn} ${x} ${y})`}>{t(s.name)}</text>;
        })}
      </g>
    </svg>
  );
}
