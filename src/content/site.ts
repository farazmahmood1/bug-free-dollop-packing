import { priceBook } from "./prices";

/** All text and image paths for the site. To swap a photo, replace the file in public/images. */

export const nav = [
  { label: "Shop", href: "/shop" },
  { label: "Packaging solutions", href: "/#sectors" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Company", href: "/company" },
  { label: "Resources", href: "/blog" },
  { label: "Contact us", href: "/contact" },
];

/** The main button in the header, on the first screen and in other places. */
export const mainButton = { label: "Design your box", href: "/shop/white-mailer-box" };

/** Usual number of days from the approved proof to delivery in Pakistan. */
export const leadDays = 4;

/** Empty values are left out of the site until you fill them in. */
export const contact = {
  whatsapp: "923034450790", // digits with country code
  phone: "+92 303 4450790",
  email: "",
  address: "", // also turns on the map on the contact page
  hours: [] as string[], // e.g. ["Monday to Saturday: 10 am to 6 pm", "Sunday: closed"]
};
/** The WhatsApp number with spaces, so it is easy to read. */
export const whatsappText = contact.whatsapp && `+${contact.whatsapp.replace(/^(92)(\d{3})(\d{7})$/, "$1 $2 $3")}`;

/** The first screen of the home page. */
export const hero = {
  title: "Custom boxes for online and beauty brands.",
  text: `From ${priceBook.minQuantity} pieces, in about ${leadDays} days in Pakistan.`,
};

export const categories = [
  { name: "Boxes", href: "/shop?category=boxes", text: "Mailers, shipping cartons, tuck-end cartons and rigid boxes, cut to your inside size and printed with your artwork." },
  { name: "Labels", href: "/shop?category=labels", text: "Labels, stickers, tissue and tape with your logo, to finish every order you send." },
  { name: "Cups", href: "/shop?category=cups", text: "Paper cups, sleeves, ice cream cups and straws for cafés, juice bars and events." },
];

const delivery = priceBook.delivery.find((d) => d.id === "pakistan")!;

/** "Packaging that fits what you sell" on the home page. */
export const intro = {
  title: "Packaging that fits what you sell",
  text: "The Package House makes printed boxes, cups, bags and labels for online stores, beauty brands and cafés. You give the inside size, we cut the box to it and print your artwork on the outside, the inside or both.",
  /** Keep these true. The number of orders is your own figure. */
  facts: [
    { figure: `${priceBook.minQuantity}`, text: "pieces is the smallest order" },
    { figure: `${leadDays} days`, text: "is the usual time in Pakistan, after you approve the proof" },
    { figure: "1,000+", text: "orders made so far" },
    { figure: `Rs ${delivery.fee}`, text: "for delivery anywhere in Pakistan" },
  ],
};

/** Businesses that do not have their own page under Packaging solutions. */
export const industries = [
  { name: "Clothing", text: "Mailers for folded garments, bags for the counter.", image: "/images/industry-clothing.jpg" },
  { name: "Gifts and candles", text: "Boxes and bags for hampers, Eid and weddings.", image: "/images/industry-gifts.jpg" },
  { name: "Sweets and dry fruits", text: "Boxes for sweets, dry fruit and bakery orders.", image: "/images/industry-food.jpg" },
];

export const steps = [
  { title: "Pick a box and a size", text: "Choose a style and type the inside size in millimetres. The price changes as you choose." },
  { title: "Design it in 3D", text: "Add your logo, colours and text on the website, or send us finished artwork." },
  { title: "Approve the proof", text: `We check your file and send a proof. We print after you approve it, and it arrives in about ${leadDays} days.` },
];

/** Cups and food packs on the home page. */
export const cups = {
  title: "Cups and food packs",
  text: "For cafés, restaurants, bakeries and juice bars. All sizes, with your logo.",
  image: "/images/sector-food-service.jpg",
  items: [
    { name: "Paper cups", href: "/shop/paper-cup", image: "/images/cut-cup.webp" },
    { name: "Burger boxes", href: "/shop/kraft-burger-box", image: "/images/cut-burger-box.jpg" },
    { name: "Kraft bowls", href: "/shop/kraft-bowl", image: "/images/food-bowl.webp" },
  ],
};

/** Moving text section under the hero. */
export const showcase = {
  image: "/images/cut-mailer-light.webp",
  rows: [
    ["Mailer boxes", "Tuck-end cartons", "Rigid boxes", "Paper cups", "Labels"],
    ["Your size", "Your logo", "Kraft or white", "Inside print", "Ships flat"],
  ],
  text: "Your box is the first thing a customer holds. Make it look like it came from you.",
};

/** Dark green band with the moving link. */
export const custom = {
  label: "Custom packaging",
  title: "Can't find the right box? Send us the size and your idea, and we'll work it out with you.",
  link: "Not sure if it can be made? Ask us.",
  image: "/images/cut-rigid.webp",
};

/** Only list certifications here (FSC, ISO, food contact) if you hold the certificate. */
export const standards = {
  title: "Materials and finishes",
  text: "Choose the board, print and lamination when you design your box. Foil, embossing and the other extras are priced by quote.",
  items: [
    "Corrugated board for shipping",
    "Folding board for retail cartons",
    "Kraft or white",
    "White ink, one colour or full colour",
    "Print outside, inside or both",
    "Matte or gloss lamination",
    "Foil, embossing and spot UV",
    "Windows, inserts and handles",
  ],
};

export const footer = {
  title: "Tell us the size. We'll send a price.",
  text: "Include the box style, inside size in millimetres, quantity and where it ships.",
  copyright: "The Package House 2027. All rights reserved.",
  /** Paste your profile links. An icon appears once its link is filled in. */
  social: { facebook: "", instagram: "", linkedin: "" },
};
