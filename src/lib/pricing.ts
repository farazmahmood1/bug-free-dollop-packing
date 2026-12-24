import { type Board, type Finish, type Ink, options, priceBook, type Print, type Shape, type Strip } from "@/content/prices";
import { products } from "@/content/products";

/** One line in the cart. It never holds a price: the price is always worked out from the options. */
export type Item = { slug: string; size: number[]; board: Board; print: Print; finish: Finish; quantity: number; ink?: Ink; strip?: Strip; /** The saved design made for this item. */ design?: string };

export const maxItems = 20;

/** Flat sheet in mm for each shape, from the inside size. Needs checking by your printer. */
const sheet: Record<Shape, (size: number[]) => [number, number]> = {
  // Board 3 mm thick, double side and front walls, tuck-in lid.
  mailer: ([l, w, h]) => [l + 4 * h + 20, 2 * w + 4 * h + 6 + Math.max(10, Math.min(h - 6, 0.6 * w)) + 20],
  carton: ([l, w, h]) => [2 * (l + w) + 55, h + w + 20],
  tuck: ([l, w, h]) => [2 * (l + w) + 35, h + 2 * w + 50],
  bag: ([w, d, h]) => [2 * (w + d) + 40, h + 0.75 * d + 60],
  label: ([w, h]) => [w + 6, h + 6],
};

const family = { mailer: "corrugated", carton: "corrugated", tuck: "folding", bag: "bag", label: "label" } as const;
const sides: Record<Print, number> = { None: 0, Outside: 1, Inside: 1, "Inside and outside": 2 };

export function perPiece({ slug, size, board, print, finish, ink = "Full colour", strip = "None" }: Item, quantity: number) {
  const { shape } = options[slug];
  const [a, b] = sheet[shape](size);
  const area = (a * b / 1_000_000) * (1 + priceBook.waste);
  const rate = priceBook.board[family[shape]][board] + sides[print] * priceBook.print[ink] + (finish === "Uncoated" ? 0 : priceBook.lamination);
  const strips = strip === "None" ? 0 : ((strip === "Double" ? 2 : 1) * size[0] / 1000) * priceBook.strip;
  const { factor } = priceBook.quantities.findLast((q) => quantity >= q.from) ?? priceBook.quantities[0];
  // Rounded up to a whole rupee, so the price per piece times the quantity is always the total shown.
  // The small rounding first stops 12.000000001 from becoming 13.
  return Math.max(priceBook.lowestPerPiece, Math.ceil(+((area * rate + strips) * factor).toFixed(6)));
}

export function priceOf(item: Item) {
  const each = perPiece(item, item.quantity);
  const pieces = each * item.quantity;
  const setup = item.print === "None" ? priceBook.setup.plain : priceBook.setup.printed;
  return { each, pieces, setup, total: pieces + setup };
}

export const cartTotal = (items: Item[]) => items.reduce((sum, i) => sum + priceOf(i).total, 0);

/** Pay everything now, or an advance now and the rest in cash when the order arrives. */
export type Plan = "full" | "advance";
export const dueNow = (total: number, plan: Plan) => (plan === "advance" ? Math.ceil(total * priceBook.advance) : total);
/** What a business account takes off the price of the items. `percent` is a whole number, such as 10. */
export const discountOn = (items: number, percent: number) => Math.floor((items * percent) / 100);
export const advancePercent = Math.round(priceBook.advance * 100);

export const sizeProblem = (slug: string, value: number) => {
  const { min, max } = options[slug];
  return Number.isFinite(value) && value >= min && value <= max ? null : `Enter ${min} to ${max} mm.`;
};

export const quantityProblem = (value: number) => {
  const { minQuantity: min, maxQuantity: max } = priceBook;
  if (value === 1) return null; // a sample
  if (!Number.isInteger(value) || value < min) return min > 1 ? `Order 1 piece as a sample, or ${min} or more.` : "Enter a whole number.";
  return value > max ? `For more than ${number(max)} pieces, ask us for a price.` : null;
};

/** Checks something that came from the browser. Returns null unless it is an item we can make and price. */
export function readItem(raw: unknown): Item | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { slug, size, board, print, finish, quantity, ink, strip, design } = raw as Record<string, unknown>;
  if (typeof slug !== "string" || !Object.hasOwn(options, slug) || !products.some((p) => p.slug === slug)) return null;
  const o = options[slug];
  if (!Array.isArray(size) || size.length !== o.sizes.length || size.some((s) => typeof s !== "number" || sizeProblem(slug, s))) return null;
  if (!o.boards.includes(board as Board) || !o.prints.includes(print as Print) || !o.finishes.includes(finish as Finish)) return null;
  if (typeof quantity !== "number" || quantityProblem(quantity)) return null;
  const item: Item = { slug, size: size as number[], board: board as Board, print: print as Print, finish: finish as Finish, quantity };
  // Carts saved before these choices existed do not have them, so a missing choice means the usual one.
  if (o.strips) {
    if (strip !== undefined && !o.strips.includes(strip as Strip)) return null;
    item.strip = (strip as Strip) ?? "None";
  }
  if (o.inks) {
    if (ink !== undefined && !o.inks.includes(ink as Ink)) return null;
    item.ink = (ink as Ink) ?? "Full colour";
    if (print !== "None" && typeof design === "string" && isId(design)) item.design = design;
  }
  return item;
}

export const isId = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id);
export const productOf = (item: Item) => products.find((p) => p.slug === item.slug)!;
export const itemKey = ({ slug, size, board, print, finish, ink, strip, design }: Item) => [slug, ...size, board, print, finish, ink ?? "", strip ?? "", design ?? ""].join("|");

export const number = (n: number) => n.toLocaleString("en-US");
export const rupees = (n: number) => `Rs ${number(n)}`;

/** "250 x 180 x 80 mm, white, printed outside, matte" */
export const describe = (i: Item) =>
  [
    `${i.size.join(" x ")} mm`,
    i.board.toLowerCase(),
    i.print === "None" ? "no print" : `printed ${i.print.toLowerCase()}${i.ink ? ` in ${i.ink.toLowerCase()}` : ""}`,
    i.finish === "Uncoated" ? "uncoated" : `${i.finish.toLowerCase()} lamination`,
    ...(i.strip && i.strip !== "None" ? [`${i.strip.toLowerCase()} adhesive strip`] : []),
  ].join(", ");
