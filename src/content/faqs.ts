import { priceBook } from "./prices";
import { rewards } from "./resources";
import { leadDays } from "./site";

/** Every question on /faq, in groups. The home page shows the first group. */
export type Faq = { q: string; a: string };
type Group = { id: string; name: string; items: Faq[] };

const delivery = priceBook.delivery.find((d) => d.id === "pakistan")!;
const advance = Math.round(priceBook.advance * 100);

const groups: Group[] = [
  {
    id: "general",
    name: "General",
    items: [
      { q: "What can you make?", a: "Mailer boxes, tuck-end cartons, rigid boxes, shipping cartons, pizza and burger boxes, paper cups, bags, labels, tissue and tape. All of them can carry your logo." },
      { q: "What is the smallest order?", a: `${priceBook.minQuantity} pieces of one design and size. You can also order 1 piece as a sample.` },
      { q: "How do I place an order?", a: "Pick a box, choose the size and design it on this website, or send us your artwork. For products without a price on the website, ask us for a quote." },
      { q: "How long does it take?", a: `About ${leadDays} days in Pakistan, counted from the day you approve the proof. If you need it sooner, tick the rush option at checkout. We confirm the date and any extra cost before we print.` },
      { q: "What does delivery cost?", a: `Rs ${delivery.fee} for one order, anywhere in Pakistan. We send it with PostEx. You can also collect your order for free.` },
      { q: "Do you deliver to the United States?", a: "Yes, by quote. Send us the size, quantity and city through the contact page, and we reply with the price, shipping cost and delivery time. Online checkout is only for Pakistan for now." },
      { q: "How do I track my order?", a: "Open Track order at the bottom of any page and enter your order number and email. If you ordered by quote, contact us." },
    ],
  },
  {
    id: "boxes",
    name: "Boxes",
    items: [
      { q: "Which size do I give for a box?", a: "The inside length, width and height in millimetres. If you are not sure, send the measurements of the product and we work out the box from there." },
      { q: "What is the difference between a mailer and a shipping carton?", a: "A mailer has a locking lid and needs no tape, so it suits single courier orders. A shipping carton closes with tape and suits bigger or heavier shipments." },
      { q: "When should I choose a tuck-end carton?", a: "For small retail products such as bottles, jars and tubes. It is made from folding board, so put it inside a mailer or carton if it travels by courier." },
      { q: "When should I choose a rigid box?", a: "For gift sets and products you want to feel special. The board is thick and does not fold flat, so it costs more to make and to ship than a carton." },
      { q: "Is it strong enough for courier delivery?", a: "Corrugated board is made for shipping. For heavy or fragile items, tell us the weight and we suggest a stronger board." },
      { q: "Do boxes arrive assembled?", a: "Mailers and cartons arrive flat to save space and delivery cost, and fold up by hand in seconds. Rigid boxes arrive assembled." },
      { q: "Can you print inside the box?", a: "Yes, on mailer boxes and tuck-end cartons. Inside print costs more because the sheet is printed twice." },
      { q: "Can I have kraft or white board?", a: "Yes, both. Colours look brighter on white board. Kraft gives a natural brown look and makes colours darker and softer." },
    ],
  },
  {
    id: "bags-and-labels",
    name: "Bags, labels and wrap",
    items: [
      { q: "Which size do I give for a paper bag?", a: "Width across the front, side depth, and height without the handles, in millimetres." },
      { q: "What size should my sticker be?", a: "For sealing a mailer lid, 40 to 60 mm across works well." },
      { q: "Which paper are the stickers made from?", a: "White or kraft sticker paper, left uncoated or finished with matte or gloss lamination." },
      { q: "Can you match the tissue and tape to my box?", a: "Yes. Send your logo once and we use the same artwork on the box, tissue, tape and stickers." },
    ],
  },
  {
    id: "cups-and-food",
    name: "Cups and food packs",
    items: [
      { q: "Are the cups and food packs safe for food?", a: "Yes, and we can send you the proof. Ask for it when you order." },
      { q: "Which sizes do you have?", a: "All sizes. Tell us how much the cup or bowl should hold, or the size of the food, and we suggest one." },
      { q: "Can you print my logo on them?", a: "Yes. Send your logo with your enquiry and tell us how many pieces you need." },
    ],
  },
  {
    id: "artwork",
    name: "Artwork and printing",
    items: [
      { q: "Can you design it for me?", a: "Yes, as a paid service. Tell us what you need and we give you the price before we start. Designing your own box on this website is free." },
      { q: "How should I prepare my artwork?", a: "Let backgrounds run 3 mm past the edge, and keep text and logos at least 3 mm inside it. Photos should be at least 150 dpi at print size; 300 dpi is better." },
      { q: "How small can my text be?", a: "Keep text at 6 pt or larger, and lines at 0.25 mm or thicker. Anything finer may not print clearly on board." },
      { q: "Do I see the design before you print?", a: "Yes. We send a proof showing how your artwork sits on the box, and print only after you approve it." },
      { q: "Which finishes can I choose?", a: "Uncoated, matte lamination or gloss lamination on the website. Foil, embossing, spot UV, windows, inserts and handles are priced by quote." },
    ],
  },
  {
    id: "payment",
    name: "Payment and returns",
    items: [
      { q: "How can I pay?", a: `The checkout shows every way to pay that is open right now: JazzCash, Easypaisa or card. Pay in full, or pay ${advance}% first and the rest in cash when your order arrives.` },
      { q: "How do JazzCash and Easypaisa payments work?", a: "After checkout we show you the account and the amount. Send the money from your app, then type in the transaction ID. We check it and email you when it has arrived." },
      { q: "Can I pay everything in cash on delivery?", a: `No. Each box is made only for you, so we ask for ${advance}% before we start. You pay the rest in cash on delivery.` },
      { q: "Do I get an invoice?", a: "Yes. The website makes one as soon as your payment is confirmed. The link is in your confirmation email." },
      { q: "Can I cancel my order?", a: "Yes, until you approve the proof. After that we start making boxes that only you can use." },
      { q: "What if something is wrong with my order?", a: "Tell us within 5 days of delivery and send photos. When the fault is ours, we replace the pieces or give you the money back for them." },
    ],
  },
  ...(rewards.open
    ? [{
        id: "rewards",
        name: "Rewards",
        items: [
          { q: "How is cashback worked out?", a: "As a percentage of what you spend on orders. The rate and the terms are on the Rewards page." },
          { q: "Is the amount in the calculator guaranteed?", a: "No. It is an example to show how the program works." },
        ],
      }]
    : []),
  {
    id: "b2b-portal",
    name: "B2B portal",
    items: [
      { q: "Who is the B2B portal for?", a: "Businesses that order packaging often, in larger quantities, or for more than one branch." },
      { q: "How do I get an account?", a: "Fill in the form on the B2B portal page. When we approve it, we email you a link to sign in." },
      { q: "What can I do in the portal?", a: "See your orders and invoices, order again with the same size and artwork, and save an address for each branch. Your business discount comes off at checkout." },
      { q: "How do I sign in without a password?", a: "Type your work email and we send you a 6-digit code. It works for 10 minutes." },
      { q: "Does the price change with quantity?", a: "Yes. Setting up the print is a one-time job for each run, so the price per piece comes down as the quantity goes up." },
    ],
  },
];

export const faqGroups = groups;
export const faqGroup = (id: string) => faqGroups.find((g) => g.id === id)?.items ?? [];
