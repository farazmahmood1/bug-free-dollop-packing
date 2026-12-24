import { options } from "@/content/prices";
import { type Item, readItem } from "./pricing";

/** The design editor's address holds the options, so the link works in a new tab. */
export const designLink = (i: Item) =>
  `/design?${new URLSearchParams({ product: i.slug, size: i.size.join("x"), print: i.print === "None" ? "Outside" : i.print, ink: i.ink ?? "", finish: i.finish, strip: i.strip ?? "", quantity: String(i.quantity) })}`;

export function itemFromLink(q: { get: (name: string) => string | null }): Item | null {
  const slug = q.get("product") ?? "white-mailer-box";
  if (!Object.hasOwn(options, slug)) return null;
  const o = options[slug];
  const item = readItem({
    slug,
    size: q.get("size")?.split("x").map(Number) ?? o.sizes.map((s) => s.start),
    board: o.boards[0],
    print: q.get("print") ?? "Outside",
    ink: q.get("ink") || undefined,
    finish: q.get("finish") ?? "Uncoated",
    strip: q.get("strip") || undefined,
    quantity: Number(q.get("quantity") ?? 500),
  });
  return item?.ink ? item : null;
}

/** White and kraft versions of a box are two products, so changing the board changes the product. White ink needs kraft. */
export function withBoard(item: Item, board: Item["board"]): Item {
  const { shape } = options[item.slug];
  const slug = Object.keys(options).find((k) => options[k].shape === shape && options[k].boards.includes(board)) ?? item.slug;
  return { ...item, board, slug, ink: board === "White" && item.ink === "White ink" ? "Full colour" : item.ink };
}
export const withInk = (item: Item, ink: NonNullable<Item["ink"]>): Item => ({ ...(ink === "White ink" ? withBoard(item, "Kraft") : item), ink });
