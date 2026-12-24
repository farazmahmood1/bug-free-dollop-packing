import type { Block } from "./articles";
import { priceBook } from "./prices";
import { rewards, waitlist } from "./resources";
import { contact, leadDays } from "./site";

/**
 * Privacy policy and terms. These describe what the site and the business do, so update them
 * when that changes: for example if you add analytics or advertising, or start selling online
 * in another country. No lawyer has checked them.
 */

export type LegalPage = { title: string; updated: string; intro: string; sections: { id: string; name: string; body: Block[] }[] };

const contactLink: Block = { link: ["Contact us", "/contact"] };
const advance = Math.round(priceBook.advance * 100);
const delivery = priceBook.delivery.find((d) => d.id === "pakistan")!;

export const privacy: LegalPage = {
  title: "Privacy policy",
  updated: "2026-12-24",
  intro: "What The Package House collects when you use this website or order from us, why we need it, and the choices you have.",
  sections: [
    {
      id: "what-we-collect",
      name: "What we collect",
      body: [
        "We collect only what you choose to give us.",
        { list: [
          ["Contact form.", "Your name, email, what you need, the country we would deliver to and your message. If you add them: phone number, size, quantity, how you heard about us and a file such as your artwork."],
          ...(waitlist.open ? [["Waitlist.", "Your name, email and what you want to hear about. If you add them: phone number and company."] as [string, string]] : []),
          ["Business accounts.", "Your name, email, company, country and how often you order. If you add them: phone number, details of what you order and the addresses of your branches. We also keep the discount we agreed."],
          ["Orders.", "Your name, email, phone number, delivery address, what you ordered, any notes, artwork or box designs, and a record of the payment. For JazzCash and Easypaisa this includes the transaction ID you give us."],
          ["Messages.", "What you send us by WhatsApp, phone or email."],
        ] },
        "When you pay by card, you enter the card number on Stripe's page. We never see or keep it. When you pay with JazzCash or Easypaisa, you pay inside that app. We will never ask for your PIN, password or a one-time code from your app or bank, so please do not send them to anyone.",
      ],
    },
    {
      id: "how-we-use-it",
      name: "How we use it",
      body: [
        { list: [
          ["To answer you.", "We reply to your question or prepare your price."],
          ["To make and deliver your order.", "This includes proofs, printing, delivery and payment."],
          ["To run your business account.", "We email you a code when you sign in, and show you your orders, invoices and branches."],
          ...(waitlist.open ? [["To send news, if you asked for it.", "Waitlist emails go only to people who ticked the box to receive them."] as [string, string]] : []),
          ["To keep proper records.", "We keep the business and tax records the law asks for."],
          ["To prevent misuse.", "Our forms include a simple check that filters out automated spam."],
        ] },
        "We do not use your details to make automatic decisions about you.",
      ],
    },
    {
      id: "who-we-share-it-with",
      name: "Who we share it with",
      body: [
        "We do not sell your personal details. We share them only when it is needed for the reasons above:",
        { list: [
          ["Delivery companies.", "The name, address and phone number needed to deliver your order, and any cash to collect. In Pakistan we use PostEx."],
          ["People who help make your order.", "The sizes and artwork needed for printing."],
          ["Service providers.", "Companies that host this website or carry our email and messages."],
          ["Stripe.", "Handles card payments. It receives your contact and delivery details, your order and your card details, under its own privacy policy."],
          ["Banks, JazzCash and Easypaisa.", "What is needed to receive a transfer or return a payment."],
          ["Authorities.", "When the law requires it."],
        ] },
        "Some service providers may store information on computers outside Pakistan.",
      ],
    },
    {
      id: "cookies",
      name: "Cookies and other sites",
      body: [
        "This website sets one cookie, and only if you sign in to a business account. It keeps you signed in for up to 30 days and is removed when you sign out. The website also saves your cart, the boxes you design and the pictures you add to them in your own browser so they are there when you come back, and keeps what you type at checkout until you close the tab. A design is sent to us only when you go to pay. You can clear all of this in your browser settings.",
        "The website has no advertising or visitor-tracking tools. Like any website, the company that hosts it may keep technical records of visits, such as IP addresses, to keep the service secure.",
        "If you pay by card, Stripe's payment page may set its own cookies. If you follow a link to WhatsApp or a social network, that company's own privacy policy applies.",
        ...(contact.address
          ? ["Our contact page shows a map from Google. When the map loads, Google receives your IP address and may set its own cookies."]
          : []),
      ],
    },
    {
      id: "how-long-we-keep-it",
      name: "How long we keep it",
      body: [
        "We keep your details for as long as we need them to answer you, complete your order and handle any problem with it. We keep order and payment records for as long as the law requires.",
        ...(waitlist.open ? ["We keep waitlist details until you ask us to remove them."] : []),
        "We keep a business account until you ask us to close it.",
        "We may keep your approved artwork and sizes so you can order again. Tell us if you would like them deleted.",
      ],
    },
    {
      id: "security",
      name: "How we protect it",
      body: [
        "We limit who can see your details to the people who need them for their work. Files you send through our forms are not placed on the public website.",
        "No website or email is completely secure. If we learn of a problem that puts your details at risk, we will tell you.",
      ],
    },
    {
      id: "your-choices",
      name: "Your choices",
      body: [
        "You can ask us at any time to:",
        { list: [
          ["Show you", "the details we hold about you."],
          ["Correct", "anything that is wrong."],
          ["Delete", "your details, unless we must keep them for an order in progress or by law."],
          ...(waitlist.open ? [["Stop", "sending you news."] as [string, string]] : []),
          ["Close", "your business account."],
        ] },
        "We may ask you to confirm who you are first, so we do not give your details to someone else.",
      ],
    },
    {
      id: "children",
      name: "Children",
      body: ["This website is for businesses and adults. We do not knowingly collect details from anyone under 18. If you think a child has sent us their details, tell us and we will delete them."],
    },
    {
      id: "changes",
      name: "Changes and contact",
      body: [
        "If we change how we use personal details, we will update this page and the date at the top.",
        "For questions about your details, or to use any of the choices above, write to us.",
        contactLink,
      ],
    },
  ],
};

export const terms: LegalPage = {
  title: "Terms and conditions",
  updated: "2026-12-24",
  intro: "The terms that apply when you use this website or order packaging from The Package House. Your quote may add details for your order. If the two differ, the quote applies.",
  sections: [
    {
      id: "quotes",
      name: "Quotes and prices",
      body: [
        "Prices depend on size, material, print, finish and quantity. For products you can order online, the website shows the price before you pay. For anything else we prepare a quote. Your quote shows what is included, and whether tax and delivery are part of the price.",
        `The smallest order is ${priceBook.minQuantity} pieces of one design and size. You can also order 1 piece as a sample.`,
        "A quote is based on the details you give us. If the size, quantity or artwork changes, we will send a new one before going ahead.",
      ],
    },
    {
      id: "orders",
      name: "Placing an order",
      body: [
        "When you order online, there is an agreement between us once your payment goes through. With JazzCash and Easypaisa, that is when we confirm that your transfer reached us. Sending a contact form is a request, not an order. For quotes, there is an agreement once you accept the quote and we confirm the order.",
        "If you ask for a rush order, we confirm the date and any extra cost first. If that does not suit you, the order continues at the usual speed.",
        "We may decline an order. If you have already paid for it, we will return the payment.",
      ],
    },
    {
      id: "sizes-and-artwork",
      name: "Sizes and artwork",
      body: [
        "You give us the inside size and the artwork, and we make the box from them. Please measure carefully. If you are unsure, ask us before you approve the proof.",
        "Send only artwork that you own or have permission to use, including logos, photos and fonts. You are responsible if someone claims it belongs to them.",
        "You are also responsible for the information printed on your packaging, such as ingredients, warnings and claims about your product.",
        "If you ask us to design something for you, that is a paid service. We agree the price with you before we start.",
        "We do not print anything unlawful.",
      ],
    },
    {
      id: "proofs",
      name: "Proofs",
      body: [
        "We send a proof before printing. Check the size, spelling, phone numbers, position and colours. We print only after you approve it.",
        "Once you approve the proof, we make the order to match it. We cannot take responsibility for a mistake that was visible in the proof you approved.",
      ],
    },
    {
      id: "colour",
      name: "Colour, quantity and small differences",
      body: [
        "Some pieces are lost while a machine is set up, so a run can come out slightly over or under. We may deliver up to 5% more or 5% fewer pieces than you ordered. This is normal in printing and is not a fault.",
        "Screens show colour with light and printing uses ink, so a printed box will not look exactly like your screen. Kraft board makes colours darker. Small differences in colour, cutting and folding are normal in printed packaging and are not faults.",
      ],
    },
    {
      id: "payment",
      name: "Payment",
      body: [
        "The checkout shows the ways to pay that are open: JazzCash, Easypaisa, or a card through Stripe. For orders by quote, your quote says how and when to pay.",
        `You can pay in full, or pay ${advance}% first and the rest in cash when you receive the order. We start work once the first payment reaches us. The first payment is part of the price, not an extra charge.`,
        "With JazzCash or Easypaisa, send the exact amount to the account shown on your payment page and give us the transaction ID. We compare it with our own account before we confirm the order. If you find an account number anywhere other than this website, our emails or a quote from us, ask us before you send money.",
        "We make an invoice for every paid order. The link is in your confirmation email.",
      ],
    },
    {
      id: "delivery",
      name: "Delivery",
      body: [
        `Orders in Pakistan usually arrive about ${leadDays} days after you approve the proof. This is an estimate, not a promise, and we will tell you if it changes.`,
        `Delivery costs Rs ${delivery.fee} for each order, anywhere in Pakistan. You can also collect your order from us at no cost. We tell you where and when it is ready.`,
        "We deliver to other countries by quote. The quote says what shipping costs and who pays any import tax.",
        "Boxes arrive flat. Please check the parcel when it arrives and note any damage with the courier if you can.",
      ],
    },
    {
      id: "cancelling",
      name: "Changing or cancelling",
      body: [
        "You can change or cancel your order until you approve the proof. If we have already paid for something made only for you, we may ask you to cover that cost, and we will tell you the amount first. We return the rest of what you paid, the same way you paid it.",
        "After you approve the proof, we start making packaging that only you can use, so the order can no longer be cancelled.",
      ],
    },
    {
      id: "problems",
      name: "Faults and returns",
      body: [
        "If your order is faulty, damaged on arrival or different from the proof you approved, tell us within 5 days of receiving it. Send photos and the number of pieces affected.",
        "When the fault is ours, we will replace the affected pieces or refund what you paid for them.",
        "Because each order is made to your size and design, we cannot take back packaging that matches the approved proof.",
        "These terms do not take away any rights you have under consumer law in Pakistan.",
      ],
    },
    {
      id: "your-design",
      name: "Your design stays yours",
      body: [
        "You keep all rights in the logo and artwork you send. We use them only to prepare and make your order, and to make it again if you ask.",
        "We will ask you before we show your packaging in our photos or on social media.",
      ],
    },
    {
      id: "website",
      name: "Using this website",
      body: [
        "We try to keep this website correct, but product photos and descriptions are a guide. Your quote and approved proof decide what you receive.",
        ...(rewards.open ? ["Rewards has its own terms, on the Rewards page."] : []),
        "If you have a business account, the discount we agreed applies to orders you place while signed in. Keep your sign-in codes to yourself. We may change a discount or close an account, and we will tell you by email. Orders you have already paid for are not affected.",
        "The text, design and logo of this website belong to The Package House or are used with permission. Please do not copy them for business use without asking.",
      ],
    },
    {
      id: "responsibility",
      name: "Our responsibility",
      body: [
        "We are responsible for making your order with care and to match the approved proof. We are not responsible for delays caused by events we cannot control, such as strikes, power cuts, floods or courier disruption, or for losses that neither of us could have expected when you ordered.",
        "Test a sample with your own product before you order a large quantity, especially for food, liquids and fragile items.",
        "Nothing here limits a responsibility that the law does not allow us to limit.",
      ],
    },
    {
      id: "law",
      name: "Law, changes and contact",
      body: [
        "These terms follow the laws of Pakistan. If something goes wrong, please talk to us first so we can try to put it right.",
        "We may update these terms. The version on this page when you place an order is the one that applies to it.",
        contactLink,
      ],
    },
  ],
};
