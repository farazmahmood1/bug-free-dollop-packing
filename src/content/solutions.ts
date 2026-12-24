/** The pages at /solutions/..., the Packaging solutions menu and the photo section on the home page. */
export type Solution = {
  slug: string;
  name: string;
  /** Title of the page in the browser and in search results. */
  title: string;
  /** Short text on the home page card. */
  text: string;
  headline: string;
  intro: string;
  /** Wide photo on the home page, tall photo in the menu, wide photo on the page itself. */
  image: string;
  card: string;
  hero: string;
  /** Product with a transparent background that moves down the page. */
  cutout: string;
  color: string;
  rows: [string[], string[]];
  detail: { title: string; text: string; images: [string, string] };
  products: string[];
};

export const solutions: Solution[] = [
  {
    slug: "online-stores",
    name: "Online stores",
    title: "Packaging for online stores",
    text: "Mailers for courier orders, with your logo outside and a message inside. Add tissue, tape and stickers to match.",
    headline: "Boxes your customers remember.",
    intro: "Mailers, shipping cartons, tissue, tape and stickers, all with your name on them.",
    image: "/images/industry-online-stores.jpg",
    card: "/images/industry-online-stores.jpg",
    hero: "/images/industry-online-stores.jpg",
    cutout: "/images/cut-mailer-light.webp",
    color: "#d8c79f",
    rows: [
      ["Clothing", "Skincare", "Candles", "Jewelry", "Books"],
      ["Single orders", "Subscription boxes", "Gift sets", "Bulk shipments"],
    ],
    detail: {
      title: "One look, from the tape to the tissue",
      text: "Send your logo once and we use the same artwork on the mailer, the tissue inside it and the tape on your shipping cartons. Start with 50 boxes and order more when you need them.",
      images: ["/images/solution-online-stores-1.jpg", "/images/solution-online-stores-2.jpg"],
    },
    products: ["white-mailer-box", "kraft-shipping-carton", "tissue-paper", "packaging-tape"],
  },
  {
    slug: "beauty-brands",
    name: "Beauty brands",
    title: "Cosmetics and skincare packaging",
    text: "Cartons for serums, creams and lipsticks, and rigid boxes for gift sets. Matte, gloss or foil, from 50 pieces.",
    headline: "Cartons that fit the bottle.",
    intro: "Tuck-end cartons, rigid boxes and labels for skincare, makeup and perfume.",
    image: "/images/industry-jewelry.jpg",
    card: "/images/industry-cosmetics.jpg",
    hero: "/images/industry-jewelry.jpg",
    cutout: "/images/cut-tuck-light.webp",
    color: "#c3cbb0",
    rows: [
      ["Serums", "Creams", "Lipsticks", "Perfume", "Soap"],
      ["Gift sets", "Samples", "Refills", "New launches"],
    ],
    detail: {
      title: "A carton for each bottle, a box for the set",
      text: "Give us the size of the bottle, jar or tube and we cut the carton to fit it. A rigid box with an insert holds the full set in place. Foil, embossing and spot UV are available by quote.",
      images: ["/images/solution-cosmetics-1.jpg", "/images/solution-cosmetics-2.jpg"],
    },
    products: ["white-tuck-end-carton", "rigid-box", "label-rolls", "white-mailer-box"],
  },
  {
    slug: "cafes-and-food",
    name: "Cafés and food",
    title: "Packaging for cafés and restaurants",
    text: "Cups, sleeves and boxes for coffee, pizza, burgers and takeaway, with your logo on every one.",
    headline: "Your name on every cup.",
    intro: "Paper cups and sleeves, pizza and burger boxes, bowls and bags.",
    image: "/images/sector-food-service.jpg",
    card: "/images/solution-food-service-card.jpg",
    hero: "/images/solution-food-service.jpg",
    cutout: "/images/cut-cup-light.webp",
    color: "#c98a5c",
    rows: [
      ["Coffee shops", "Restaurants", "Bakeries", "Food deliveries", "Juice bars"],
      ["Pizza", "Burgers", "Ice cream", "Bubble tea", "Event catering"],
    ],
    detail: {
      title: "From the counter to the customer's door",
      text: "Use a printed cup for the drink, a box or bowl for the meal and a bag to carry it all. Send us your logo once and we use the same artwork on every pack.",
      images: ["/images/solution-food-service-1.jpg", "/images/solution-food-service-2.jpg"],
    },
    products: ["paper-cup", "cup-sleeve", "pizza-box", "kraft-burger-box"],
  },
];
