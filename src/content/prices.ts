/**
 * EXAMPLE PRICES. Every rate here is a placeholder from the previous website, not a real price.
 * While `sample` is true, the site marks prices as samples and refuses real card payments.
 * Put in your own rates, then set `sample` to false. All rates are in rupees.
 */
export const priceBook = {
  sample: true,
  /** Board or paper, per square metre of the flat sheet. */
  board: {
    corrugated: { White: 90, Kraft: 75 },
    folding: { White: 65, Kraft: 55 },
    bag: { White: 95, Kraft: 85 },
    label: { White: 140, Kraft: 150 },
  },
  /** Per printed side, per square metre. Products without a choice of ink are printed in full colour. */
  print: { "One colour": 20, "White ink": 25, "Full colour": 35, "Full colour plus": 50 },
  /** Peel-and-seal strip on a mailer lid, per metre of strip. */
  strip: 12,
  /** Lamination, per square metre. */
  lamination: 15,
  /** Extra sheet lost in cutting: 0.15 is 15%. */
  waste: 0.15,
  /** Charged once for each design and size. Printed includes the cutting die and the print setup. */
  setup: { plain: 1000, printed: 2500 },
  /** The price per piece is multiplied by the factor for the quantity. */
  quantities: [
    { from: 1, factor: 1.6 },
    { from: 50, factor: 1.6 },
    { from: 250, factor: 1.25 },
    { from: 500, factor: 1 },
    { from: 1000, factor: 0.82 },
    { from: 2500, factor: 0.7 },
    { from: 5000, factor: 0.62 },
  ],
  lowestPerPiece: 3,
  /** Fewest and most pieces someone can order online. One piece can always be ordered as a sample. */
  minQuantity: 50,
  maxQuantity: 100_000,
  /** Share of the total paid first when the rest is paid in cash. 0.25 is 25%. */
  advance: 0.25,
  delivery: [
    { id: "pakistan", name: "Anywhere in Pakistan", text: "Sent with PostEx", fee: 300 },
    { id: "pickup", name: "Collect it yourself", text: "We tell you where and when it is ready", fee: 0 },
  ],
};

export type Board = "White" | "Kraft";
export type Print = "None" | "Outside" | "Inside" | "Inside and outside";
export type Finish = "Uncoated" | "Matte" | "Gloss";
export type Ink = "One colour" | "White ink" | "Full colour" | "Full colour plus";
export type Strip = "None" | "Single" | "Double";
export type Shape = "mailer" | "carton" | "tuck" | "bag" | "label";

export type Options = {
  shape: Shape;
  /** Names of the sizes the customer enters, and the sizes shown first, in mm. */
  sizes: { name: string; start: number }[];
  min: number;
  max: number;
  boards: Board[];
  prints: Print[];
  finishes: Finish[];
  /** Choices of ink. A box, carton or tuck box that has these is designed in the 3D box builder. */
  inks?: Ink[];
  /** Peel-and-seal strips on the lid. */
  strips?: Strip[];
};

/** Sizes offered under "Standard size", in mm. They are cut to order like any other size. */
export const standardSizes: Partial<Record<Shape, number[][]>> = {
  mailer: [[150, 100, 50], [200, 150, 60], [250, 180, 80], [300, 220, 100], [350, 250, 120]],
  carton: [[200, 150, 100], [250, 200, 150], [300, 200, 200], [400, 300, 300], [500, 400, 400]],
  tuck: [[30, 30, 90], [40, 40, 120], [60, 60, 150], [80, 50, 160], [100, 50, 180]],
};
const inks: Ink[] = ["Full colour", "One colour", "White ink", "Full colour plus"];

const box = (l: number, w: number, h: number) => [
  { name: "Length", start: l },
  { name: "Width", start: w },
  { name: "Height", start: h },
];
const mailer = { shape: "mailer", sizes: box(250, 180, 80), min: 50, max: 600, prints: ["Outside", "Inside", "Inside and outside", "None"], finishes: ["Uncoated", "Matte", "Gloss"], inks, strips: ["None", "Single", "Double"] } satisfies Partial<Options>;
const carton = { shape: "carton", sizes: box(300, 200, 200), min: 80, max: 1000, prints: ["Outside", "None"], finishes: ["Uncoated"], inks } satisfies Partial<Options>;
const tuck = { shape: "tuck", sizes: box(60, 60, 150), min: 20, max: 350, prints: ["Outside", "Inside and outside"], finishes: ["Uncoated", "Matte", "Gloss"], inks } satisfies Partial<Options>;
const label: Options = {
  shape: "label", sizes: [{ name: "Width", start: 50 }, { name: "Height", start: 50 }], min: 15, max: 300,
  boards: ["White", "Kraft"], prints: ["Outside"], finishes: ["Uncoated", "Matte", "Gloss"],
};

/** Products people can order online. Anything not listed here shows "Get a price" instead. */
export const options: Record<string, Options> = {
  "white-mailer-box": { ...mailer, boards: ["White"] },
  "kraft-mailer-box": { ...mailer, boards: ["Kraft"] },
  "white-shipping-carton": { ...carton, boards: ["White"] },
  "kraft-shipping-carton": { ...carton, boards: ["Kraft"] },
  "white-tuck-end-carton": { ...tuck, boards: ["White"] },
  "kraft-tuck-end-carton": { ...tuck, boards: ["Kraft"] },
  "printed-paper-bag": {
    shape: "bag", sizes: [{ name: "Width", start: 260 }, { name: "Depth", start: 120 }, { name: "Height", start: 320 }], min: 80, max: 600,
    boards: ["Kraft", "White"], prints: ["Outside"], finishes: ["Uncoated", "Matte"],
  },
  "label-rolls": label,
  "logo-stickers": label,
};
