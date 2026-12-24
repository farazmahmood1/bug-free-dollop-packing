/** The product list behind /shop, the product pages, the Shop menu and the home page rail. */

export const groups = [
  { id: "boxes", name: "Boxes" },
  { id: "bags", name: "Bags" },
  { id: "labels", name: "Labels and wrap" },
  { id: "cups", name: "Cups" },
  { id: "food", name: "Food packs" },
] as const;

export type GroupId = (typeof groups)[number]["id"];

export type Product = {
  slug: string;
  name: string;
  group: GroupId;
  type: string;
  materials: string[];
  uses: string[];
  text: string;
  image: string;
  /** Rows in the details table on the product page. */
  specs: [string, string][];
  /** Shown in the scrolling rail on the home page. */
  featured?: boolean;
};

const extras: [string, string] = ["Extras", "Foil, embossing and spot UV, by quote"];
const mailer: [string, string][] = [
  ["Style", "FEFCO 0427 mailer"],
  ["Size", "Made to your inside size"],
  ["Print", "Plain, outside, inside or both"],
  ["Finish", "Uncoated, matte or gloss lamination"],
  extras,
  ["Arrives", "Flat"],
];
const carton: [string, string][] = [
  ["Style", "FEFCO 0201 regular slotted carton"],
  ["Size", "Made to your inside size"],
  ["Print", "Plain or outside"],
  ["Arrives", "Flat, closes with tape"],
];
const tuck: [string, string][] = [
  ["Style", "Reverse tuck-end folding carton"],
  ["Size", "Made to your inside size"],
  ["Print", "Outside, or inside and outside"],
  ["Finish", "Uncoated, matte or gloss lamination"],
  ["Extras", "Foil, embossing, spot UV, window or insert, by quote"],
  ["Arrives", "Flat, glued along one side"],
];
const allSizes: [string, string] = ["Size", "All sizes. Tell us the size or volume you need"];
const label: [string, string][] = [
  ["Material", "White or kraft sticker paper"],
  ["Size", "Made to your width and height"],
  ["Finish", "Uncoated, matte or gloss lamination"],
];

export const products: Product[] = [
  {
    slug: "white-mailer-box", name: "White mailer box", group: "boxes", type: "Mailer boxes",
    materials: ["White board"], uses: ["Online stores", "Cosmetics", "Clothing", "Gifts"],
    text: "Corrugated mailer with a locking lid. White board keeps your colours bright.",
    image: "/images/product-mailer-box.jpg", specs: [["Material", "White corrugated board"], ...mailer], featured: true,
  },
  {
    slug: "white-tuck-end-carton", name: "White tuck-end carton", group: "boxes", type: "Tuck-end cartons",
    materials: ["White board"], uses: ["Cosmetics", "Jewelry", "Gifts"],
    text: "Folding carton for cosmetics, jars and small retail products.",
    image: "/images/product-tuck-end-carton.jpg", specs: [["Material", "White folding board"], ...tuck], featured: true,
  },
  {
    slug: "rigid-box", name: "Rigid box", group: "boxes", type: "Rigid boxes",
    materials: ["Rigid board"], uses: ["Cosmetics", "Jewelry", "Gifts"],
    text: "Stiff two-piece box with a lift-off lid, for skincare sets and gifts.",
    image: "/images/product-rigid-box.jpg", specs: [["Style", "Two-piece box with a lift-off lid"], ["Size", "Made to your inside size"], ["Finish", "Matte or gloss lamination"], ["Extras", "Foil, embossing, spot UV or insert"], ["Arrives", "Assembled, ready to fill"]], featured: true,
  },
  {
    slug: "kraft-mailer-box", name: "Kraft mailer box", group: "boxes", type: "Mailer boxes",
    materials: ["Kraft board"], uses: ["Online stores", "Clothing", "Food", "Gifts"],
    text: "Corrugated mailer with a locking lid, in natural brown board. No tape needed.",
    image: "/images/product-kraft-mailer-box.jpg", specs: [["Material", "Kraft corrugated board"], ...mailer], featured: true,
  },
  {
    slug: "kraft-tuck-end-carton", name: "Kraft tuck-end carton", group: "boxes", type: "Tuck-end cartons",
    materials: ["Kraft board"], uses: ["Cosmetics", "Jewelry", "Gifts"],
    text: "Folding carton in natural brown board for small retail products.",
    image: "/images/product-kraft-tuck-end-carton.jpg", specs: [["Material", "Kraft folding board"], ...tuck],
  },
  {
    slug: "white-shipping-carton", name: "White shipping carton", group: "boxes", type: "Shipping cartons",
    materials: ["White board"], uses: ["Online stores", "Food"],
    text: "Regular slotted carton in white board, for courier and bulk shipments.",
    image: "/images/product-shipping-carton.jpg", specs: [["Material", "White corrugated board"], ...carton],
  },
  {
    slug: "kraft-shipping-carton", name: "Kraft shipping carton", group: "boxes", type: "Shipping cartons",
    materials: ["Kraft board"], uses: ["Online stores", "Food"],
    text: "Regular slotted carton in brown board, for courier and bulk shipments.",
    image: "/images/product-kraft-shipping-carton.jpg", specs: [["Material", "Kraft corrugated board"], ...carton],
  },
  {
    slug: "label-rolls", name: "Label rolls", group: "labels", type: "Labels and stickers",
    materials: ["Paper"], uses: ["Online stores", "Food", "Cosmetics"],
    text: "Logo labels on a roll, to seal mailers, bags and tissue.",
    image: "/images/product-labels.jpg", specs: label, featured: true,
  },
  {
    slug: "logo-stickers", name: "Logo stickers", group: "labels", type: "Labels and stickers",
    materials: ["Paper"], uses: ["Online stores", "Jewelry", "Gifts"],
    text: "Single stickers with your logo, for box lids and thank-you notes.",
    image: "/images/product-stickers.jpg", specs: label,
  },
  {
    slug: "tissue-paper", name: "Tissue paper", group: "labels", type: "Tissue paper",
    materials: ["Paper"], uses: ["Online stores", "Clothing", "Cosmetics", "Gifts"],
    text: "Printed tissue to wrap the product inside the box.",
    image: "/images/product-tissue-paper.jpg", specs: [["Print", "Your logo or pattern, repeated over the sheet"], ["Size", "Sheets cut to the size you need"]], featured: true,
  },
  {
    slug: "packaging-tape", name: "Branded tape", group: "labels", type: "Packaging tape",
    materials: ["Tape"], uses: ["Online stores"],
    text: "Tape with your logo, to close shipping cartons.",
    image: "/images/product-tape.jpg", specs: [["Print", "Your logo, repeated along the roll"], ["Size", "Tell us the width and length you need"]],
  },
  {
    slug: "paper-cup", name: "Paper cup", group: "cups", type: "Paper cups",
    materials: ["Paper"], uses: ["Cafés", "Food"],
    text: "Printed cup for coffee, tea and cold drinks, with or without a lid.",
    image: "/images/product-paper-cup.jpg", specs: [["Material", "Food-safe paper"], ["Print", "All the way round, with your logo or pattern"], allSizes], featured: true,
  },
  {
    slug: "cup-sleeve", name: "Cup sleeve", group: "cups", type: "Cup sleeves",
    materials: ["Paper"], uses: ["Cafés", "Food"],
    text: "Kraft sleeve with your logo that keeps hands cool.",
    image: "/images/product-cup-sleeve.jpg", specs: [["Material", "Kraft board"], ["Print", "Outside"], ["Size", "Made to fit your cup"]],
  },
  {
    slug: "ice-cream-cup", name: "Ice cream cup", group: "cups", type: "Ice cream cups",
    materials: ["Paper"], uses: ["Cafés", "Food"],
    text: "Paper cup for ice cream, desserts and sauces.",
    image: "/images/product-ice-cream-cup.jpg", specs: [["Material", "Food-safe paper"], ["Print", "Plain, or printed with your logo"], allSizes],
  },
  {
    slug: "bubble-tea-straw", name: "Bubble tea straw", group: "cups", type: "Straws",
    materials: ["Other"], uses: ["Cafés"],
    text: "Wide straw with a pointed end, for bubble tea and thick drinks.",
    image: "/images/product-straw.jpg", specs: [["Size", "Tell us the length and width you need"]],
  },
  {
    slug: "printed-paper-bag", name: "Printed paper bag", group: "bags", type: "Paper bags",
    materials: ["Paper"], uses: ["Clothing", "Food", "Gifts"],
    text: "Carrier bag with your logo for the shop counter and events.",
    image: "/images/product-paper-bags.jpg",
    specs: [["Material", "Kraft or white paper"], ["Size", "Made to your width, depth and height"], ["Print", "Outside"], ["Finish", "Uncoated or matte lamination"]], featured: true,
  },
  {
    slug: "pizza-box", name: "Pizza box", group: "food", type: "Pizza boxes",
    materials: ["Kraft board", "White board"], uses: ["Food"],
    text: "Corrugated box with a lid that folds shut, for dine-in and delivery.",
    image: "/images/product-pizza-box.jpg", specs: [["Material", "Kraft or white corrugated board"], ["Print", "Plain or outside"], allSizes, ["Arrives", "Flat"]], featured: true,
  },
  {
    slug: "kraft-burger-box", name: "Kraft burger box", group: "food", type: "Burger boxes",
    materials: ["Kraft board"], uses: ["Food"],
    text: "Folding board box with a hinged lid, for burgers and snacks.",
    image: "/images/product-kraft-burger-box.jpg", specs: [["Material", "Food-safe kraft board"], ["Print", "Plain, or printed with your logo"], allSizes],
  },
  {
    slug: "corrugated-burger-box", name: "Corrugated burger box", group: "food", type: "Burger boxes",
    materials: ["Kraft board"], uses: ["Food"],
    text: "Stronger burger box in corrugated board, for delivery.",
    image: "/images/product-corrugated-burger-box.jpg", specs: [["Material", "Food-safe corrugated board"], ["Print", "Plain, or printed with your logo"], allSizes],
  },
  {
    slug: "kraft-bowl", name: "Kraft bowl with lid", group: "food", type: "Bowls",
    materials: ["Paper"], uses: ["Food"],
    text: "Round kraft bowl with a clear lid, for salads and hot meals.",
    image: "/images/food-bowl.webp", specs: [["Material", "Kraft paper, clear lid"], allSizes],
  },
  {
    slug: "black-tray", name: "Black tray", group: "food", type: "Trays",
    materials: ["Plastic"], uses: ["Food"],
    text: "Deep black tray for fresh cuts and prepared food.",
    image: "/images/food-tray.webp", specs: [["Material", "Black plastic"], allSizes],
  },
  {
    slug: "clear-container", name: "Clear container", group: "food", type: "Containers",
    materials: ["Plastic"], uses: ["Food"],
    text: "Clear container with a lid, so the food stays visible.",
    image: "/images/food-clear.webp", specs: [["Material", "Clear plastic"], allSizes],
  },
];
