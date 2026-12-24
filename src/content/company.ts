import { priceBook } from "./prices";
import { leadDays } from "./site";

/** All text and photos for the Company page. */

export const company = {
  title: "Packaging that grows with your business.",
  image: "/images/company-hero.jpg",
  intro: {
    title: "Every order starts with a size and an idea.",
    text: "The Package House makes printed boxes, cups, bags and labels for online stores, beauty brands and cafés. Tell us what goes inside and we make the box to fit it, then print your artwork on the outside, the inside or both.",
  },
};

/**
 * The scrolling timeline. `label` is the large word on the card and on the line below it.
 * To show company history instead, change each label to a year and rewrite its title and text.
 */
export const journey = {
  title: "The journey of your box",
  steps: [
    { label: "Size", title: "It starts with what goes inside", text: "Type the inside length, width and height in millimetres. If you only have the product, send us its measurements.", image: "/images/journey-1.jpg", tone: "dark" },
    { label: "Artwork", title: "Your design takes shape", text: "Design the box in 3D on our website or send your artwork. Choose kraft or white board, with a matte or gloss finish.", image: "/images/journey-2.jpg", tone: "tan" },
    { label: "Proof", title: "You check it first", text: "We send a layout showing how your artwork sits on the box. Nothing is printed until you approve it.", image: "/images/journey-3.jpg", tone: "dark" },
    { label: "Print", title: "The whole run is made", text: "Your boxes are printed and cut to the size you approved, on the outside, the inside or both.", image: "/images/journey-4.jpg", tone: "tan" },
    { label: "Delivery", title: "Ready for your customers", text: `It arrives in about ${leadDays} days in Pakistan. Mailers and cartons come flat and fold up by hand in seconds.`, image: "/images/journey-5.jpg", tone: "dark" },
  ],
} as const;

export const promise = {
  title: "Made with care, checked with you",
  text: "You see the layout before we print. If something is not right, we change it first.",
  items: [
    { title: "Our mission", text: `To give small brands packaging that looks as good as a big one's, at a price they can afford and from an order of ${priceBook.minQuantity}.` },
    { title: "Our vision", text: "To be the packaging maker that growing brands in Pakistan and the United States trust with their first box and come back to for the next." },
  ],
};

export const values = [
  "Quality",
  "Customer focus",
  "Sustainability",
  "Integrity",
  "New ideas",
  "Efficiency",
  "Safety",
  "Working together",
  "Clear answers",
  "Reliability",
];

/** Photos keep their own shape, so give the real width and height of each file. */
export const space = [
  { src: "/images/office-1.jpg", width: 800, height: 1208, alt: "Corridor with glass-walled offices" },
  { src: "/images/office-4.jpg", width: 1860, height: 1227, alt: "Meeting room with a long table" },
  { src: "/images/office-3.jpg", width: 800, height: 1208, alt: "Tall potted plant in the office" },
  { src: "/images/office-2.jpg", width: 1860, height: 1227, alt: "Office with desks and a round table" },
  { src: "/images/office-5.jpg", width: 800, height: 1208, alt: "Front entrance" },
  { src: "/images/office-8.jpg", width: 2000, height: 1334, alt: "Reception seating area" },
  { src: "/images/office-7.jpg", width: 1370, height: 1707, alt: "Staircase between floors" },
];

export const planet = {
  title: "Less empty space, less waste",
  lead: "A box that fits its product uses only the board it needs, and leaves less to fill.",
  text: "We cut to your inside size, so you are not paying to ship air or stuffing gaps with filler. Plain kraft board is there when you want a simpler box.",
  /** Swap for a figure, such as a percentage, once you have one you can prove. */
  fact: "Flat",
  factText: "Mailers and cartons ship flat, so more of them fit in each delivery.",
};
