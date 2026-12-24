/** Text and photos for the Waitlist, Rewards and B2B portal pages. The Resources menu is at the end of this file. */

export type Feature = { icon: string; name: string; text: string; image: string };

/** While `open` is false the page does not exist and nothing links to it. */
export const waitlist = {
  open: false,
  title: "What's next in packaging?",
  text: "Join our email list and be the first to hear about new products, Rewards and the B2B portal.",
  image: "/images/waitlist-hero.jpg",
  /** Placeholders. List only products you really plan to launch. */
  soon: [
    { name: "Bubble tea straw", image: "/images/soon-straw.jpg" },
    { name: "Kraft burger box", image: "/images/soon-burger-box.jpg" },
    { name: "Ice cream cup", image: "/images/soon-ice-cream-cup.jpg" },
    { name: "Corrugated burger box", image: "/images/soon-corrugated-burger-box.jpg" },
  ],
  making: {
    title: "Made around your product",
    text: "Every box starts with your measurements and ends with a proof you approve. These are the choices in between.",
    items: [
      { icon: "ruler", name: "Cut to your size", text: "Give the inside length, width and height in millimetres. We cut the box to fit the product, so it does not slide around.", image: "/images/product-kraft-mailer-box.jpg" },
      { icon: "print", name: "Print on both sides", text: "Put your logo on the outside, a message on the inside, or both. The inside is the first thing people see when they open the lid.", image: "/images/steps.jpg" },
      { icon: "check", name: "Proof before print", text: "See how your artwork sits on the box before anything is made. We print after you approve it.", image: "/images/intro.jpg" },
      { icon: "layers", name: "Kraft or white board", text: "White board keeps colours bright. Kraft gives a natural brown look that suits one-colour artwork.", image: "/images/product-kraft-tuck-end-carton.jpg" },
      { icon: "shine", name: "Matte or gloss finish", text: "Matte lamination looks soft and quiet. Gloss makes colours stand out. You can also leave the board uncoated.", image: "/images/product-tuck-end-carton.jpg" },
    ] satisfies Feature[],
  },
  design: {
    title: "Smart designs, less waste",
    items: [
      { icon: "fit", name: "Made to fit", text: "A box close to the size of the product uses less board and needs less filler.", image: "/images/product-mailer-box.jpg" },
      { icon: "lock", name: "Closes without tape", text: "Mailer lids lock into the front of the box, so there is no tape to buy, stick or cut.", image: "/images/industry-online-stores.jpg" },
      { icon: "flat", name: "Ships flat", text: "Boxes arrive flat, take little room on a shelf, and fold up by hand in seconds.", image: "/images/product-kraft-shipping-carton.jpg" },
      { icon: "sticker", name: "One label, many boxes", text: "Print one sticker and use it on plain boxes, bags and tissue. It suits small runs and changing designs.", image: "/images/product-stickers.jpg" },
    ] satisfies Feature[],
  },
};

/**
 * Rewards calculator. `rate` is an EXAMPLE percentage. Before opening the program, set the real
 * rate, rewrite `note` with the real terms and set `open` to true. While `open` is false the page
 * does not exist and nothing links to it. The waitlist has its own `open` switch above.
 */
export const rewards = {
  open: false,
  rate: 5,
  title: "House Rewards",
  image: "/images/rewards-hero.jpg",
  question: "How much do you usually spend on packaging each month?",
  slider: { min: 10000, max: 500000, step: 5000, start: 125000 },
  note: "Example only, worked out at 5% of your monthly spend. Rewards has not opened yet. The final rate and terms will be published here first.",
};

export const b2b = {
  title: "B2B portal",
  image: "/images/b2b-hero.jpg",
  heading: "One place for every business order.",
  features: [
    { name: "Order again in two clicks", text: "Every order keeps its size and options, and we use the same artwork, so the next order starts where the last one ended." },
    { name: "Your own discount", text: "We agree a rate with you. It comes off the price of your items at checkout, for every branch." },
    { name: "All your branches", text: "Save the address of each shop or kitchen once, then choose it when you order." },
    { name: "Every invoice", text: "Open, print or save the invoice for any order you have paid for." },
    { name: "A direct contact", text: "Message us on WhatsApp about new sizes, artwork changes or an order on its way." },
  ],
  form: {
    title: "Apply for an account",
    text: "Tell us about your business and what you order. When we approve it, we email you a link to sign in.",
  },
};

/** The Resources menu. */
export const resources = [
  ...(waitlist.open ? [{ name: "Waitlist", href: "/waitlist", image: "/images/menu-waitlist.jpg" }] : []),
  ...(rewards.open ? [{ name: "Rewards", href: "/rewards", image: "/images/rewards-hero.jpg" }] : []),
  { name: "B2B portal", href: "/b2b-portal", image: "/images/b2b-hero.jpg" },
  { name: "Blog & guides", href: "/blog", image: "/images/steps.jpg" },
  { name: "FAQs", href: "/faq", image: "/images/industry-online-stores.jpg" },
  { name: "Track order", href: "/track-order", image: "/images/product-tape.jpg" },
];
