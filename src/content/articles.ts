/** Blog articles, newest first. The first one is the large one at the top of /blog. */

export type Block = string | { heading: string } | { list: [string, string][] } | { link: [label: string, href: string] };

export type Article = {
  slug: string;
  title: string;
  category: string;
  /** Year-month-day */
  date: string;
  summary: string;
  image: string;
  alt: string;
  short: { text: string; image: string };
  sections: { title: string; body: Block[] }[];
};

export const articles: Article[] = [
  {
    slug: "how-to-measure-your-product-for-a-box",
    title: "How to measure your product for a box that fits",
    category: "Guides",
    date: "2026-12-23",
    summary: "Three measurements, a little room for padding, and the mistake that makes most boxes too big.",
    image: "/images/steps.jpg",
    alt: "A printed mailer box opened flat beside a closed one",
    short: {
      text: "Measure length, width and height of the packed product in millimetres, at its widest points. Add a few millimetres so it slides in, or more if you use padding. Give us that as the inside size.",
      image: "/images/product-kraft-mailer-box.jpg",
    },
    sections: [
      {
        title: "Start with the product as you ship it",
        body: [
          "Measure the product the way it goes into the box, not the way it looks on a table. A folded shirt in its bag is a different size from a folded shirt. A jar with its lid on is taller than a jar.",
          "If you send several items in one order, pack them together first, then measure the whole group.",
        ],
      },
      {
        title: "Take three measurements",
        body: [
          "Use a ruler or tape and write everything down in millimetres. Millimetres avoid the rounding that comes with inches.",
          { list: [
            ["Length.", "The longest side of the opening."],
            ["Width.", "The shorter side of the opening."],
            ["Height.", "From the base to the top of the product when it sits in the box."],
          ] },
          "Measure at the widest point each time. Caps, handles and seams count.",
        ],
      },
      {
        title: "Leave the right amount of room",
        body: [
          "A box with no spare room is hard to pack and can crush the corners. A box with too much lets the product move.",
          { list: [
            ["No padding.", "Add 3 to 5 mm to each side so the product slides in easily."],
            ["Tissue or paper.", "Add 5 to 10 mm, depending on how much you use."],
            ["Bubble wrap or foam.", "Wrap the product first, then measure it wrapped."],
          ] },
          "These are starting points. If the product is fragile, tell us what it is and how it travels.",
        ],
      },
      {
        title: "Inside size and outside size are not the same",
        body: [
          "Board has thickness, so the outside of a box is always bigger than the inside. The mistake that makes boxes too big is giving the outside size of an old box as if it were the inside.",
          "We always work from the inside size. If you like a box you already have, open it and measure inside, from wall to wall.",
        ],
      },
      {
        title: "Check it before you order",
        body: [
          "Cut the shape from scrap card, tape it together and put the product in. It takes ten minutes and shows you more than any drawing.",
          "Then send us the three numbers, the quantity and what goes inside.",
        ],
      },
    ],
  },
  {
    slug: "mailer-shipping-carton-or-tuck-end",
    title: "Mailer, shipping carton or tuck-end: which box do you need?",
    category: "Guides",
    date: "2026-12-23",
    summary: "Three box styles, what each one is good at, and when to use two of them together.",
    image: "/images/product-kraft-shipping-carton.jpg",
    alt: "A printed kraft shipping carton",
    short: {
      text: "Sending single orders by courier? Choose a mailer. Shipping in bulk or something heavy? Choose a carton. Selling a small product from a shelf? Choose a tuck-end carton, and put it inside one of the others to ship it.",
      image: "/images/product-mailer-box.jpg",
    },
    sections: [
      {
        title: "Mailer boxes",
        body: [
          "A mailer is one piece of corrugated board that folds into a tray with a lid. The lid locks into the front, so it needs no tape.",
          { list: [
            ["Good for.", "Online orders, gift sets, folded clothing and anything where opening the box is part of the experience."],
            ["Print.", "Outside, inside or both."],
            ["Think twice if.", "The product is very heavy or tall. A shipping carton is easier to pack and close."],
          ] },
        ],
      },
      {
        title: "Shipping cartons",
        body: [
          "This is the classic brown box: four flaps at the top, four at the bottom, closed with tape. In the trade it is called a regular slotted carton.",
          { list: [
            ["Good for.", "Bulk shipments, heavier goods and deliveries to shops."],
            ["Print.", "Usually a logo and handling marks on the outside."],
            ["Think twice if.", "The customer opens it at home and you want it to feel like a gift."],
          ] },
        ],
      },
      {
        title: "Tuck-end cartons",
        body: [
          "A tuck-end is a light carton made from folding board, the kind that holds a face cream or a light bulb. A flap tucks in at each end.",
          { list: [
            ["Good for.", "Bottles, jars, tubes and small items sold on a shelf."],
            ["Print.", "Smooth board suits fine detail and full-colour artwork."],
            ["Think twice if.", "It has to travel by courier alone. Folding board is for display more than protection."],
          ] },
        ],
      },
      {
        title: "Using two together",
        body: [
          "Many brands use a tuck-end for the product and a mailer for the journey. The mailer takes the knocks and the carton arrives looking new.",
          "If you do this, size the mailer around the finished carton, not around the product.",
        ],
      },
    ],
  },
  {
    slug: "kraft-or-white-board",
    title: "Kraft or white board: what it does to your colours",
    category: "Materials",
    date: "2026-12-23",
    summary: "The board under the ink changes how your logo looks. Here is how to choose before you print.",
    image: "/images/product-kraft-tuck-end-carton.jpg",
    alt: "Printed kraft tuck-end cartons",
    short: {
      text: "Ink is see-through, so the board shows underneath. White board keeps colours close to your screen. Kraft makes them darker and warmer. Choose white for photos and bright brand colours, and kraft for simple, dark artwork.",
      image: "/images/industry-cosmetics.jpg",
    },
    sections: [
      {
        title: "Why the same logo looks different",
        body: [
          "Printing inks are partly see-through. Light passes through the ink, reaches the board and comes back. On white board it returns clean. On kraft it returns brown.",
          "So a light blue can look grey-green on kraft, and yellow can almost disappear. Black and other dark colours change very little.",
        ],
      },
      {
        title: "When white board is the better choice",
        body: [{ list: [
          ["Photos.", "Skin, food and fabric need a white base to look right."],
          ["Bright or pale colours.", "Pinks, yellows and pastels stay true."],
          ["Strict brand colours.", "If your logo colour has to match, start with white."],
        ] }],
      },
      {
        title: "When kraft is the better choice",
        body: [{ list: [
          ["One or two dark colours.", "Black, deep green and dark red look crisp on brown."],
          ["A natural look.", "Kraft shows the paper instead of covering it, which suits handmade and food brands."],
          ["Lots of bare board.", "If most of the box is unprinted, kraft looks finished on its own."],
        ] }],
      },
      {
        title: "Two things to check on kraft",
        body: [
          "White parts of your artwork will not be white. They will show the brown board, because ordinary printing has no white ink. Look at your logo and decide if that still works.",
          "QR codes need contrast to scan. On kraft, place the code on a light background or keep it on a white label.",
        ],
      },
    ],
  },
  {
    slug: "prepare-artwork-for-a-printed-box",
    title: "How to prepare artwork for a printed box",
    category: "Design",
    date: "2026-12-23",
    summary: "Bleed, safe area, resolution and text size, explained without the jargon.",
    image: "/images/industry-gifts.jpg",
    alt: "A printed red gift carton with its lid open",
    short: {
      text: "Run backgrounds 3 mm past the edge. Keep text and logos 3 mm inside it. Use photos of at least 150 dpi at print size, text of 6 pt or more and lines of 0.25 mm or more. Then check the proof carefully.",
      image: "/images/product-tuck-end-carton.jpg",
    },
    sections: [
      {
        title: "Two margins to remember",
        body: [
          "Boxes are printed first and cut afterwards, and the cut can move by a tiny amount. Two margins protect you from that.",
          { list: [
            ["Bleed: 3 mm outside.", "Let background colours and pictures run 3 mm past the cut line, so no white edge shows."],
            ["Safe area: 3 mm inside.", "Keep text, logos and QR codes at least 3 mm away from every cut and fold."],
          ] },
        ],
      },
      {
        title: "Pictures and logos",
        body: [
          "Send your logo as a vector file if you have one: AI, EPS, SVG or a PDF exported from design software. Vector files stay sharp at any size.",
          "Photos should be at least 150 dpi at the size they will print, and 300 dpi is better. A picture saved from a website or WhatsApp is usually too small.",
        ],
      },
      {
        title: "Text and fine lines",
        body: [
          "Board is rougher than paper, so small details fill in or break up.",
          { list: [
            ["Text.", "6 pt or larger. Go bigger for light text on a dark background."],
            ["Lines.", "0.25 mm or thicker."],
            ["QR codes.", "Dark on light, with empty space around the code. Print it at real size and scan it before you send it."],
          ] },
        ],
      },
      {
        title: "Colours",
        body: [
          "Screens make colour with light and printers make it with ink, so very bright greens, blues and oranges look calmer in print. If your software allows it, work in CMYK from the start.",
          "Remember the board too: kraft makes every colour darker.",
        ],
      },
      {
        title: "Before you approve the proof",
        body: [{ list: [
          ["Read every word.", "Names, phone numbers and web addresses first."],
          ["Check which way is up.", "Look at each side as it will be when the box is folded."],
          ["Look at the folds.", "Nothing important should sit on one."],
          ["Ask someone else.", "A fresh pair of eyes finds what you have stopped seeing."],
        ] }],
      },
    ],
  },
  {
    slug: "packaging-that-wastes-less",
    title: "Five simple ways to waste less packaging",
    category: "Sustainability",
    date: "2026-12-23",
    summary: "Most savings come from size and simplicity, and they usually lower your costs as well.",
    image: "/images/product-paper-bags.jpg",
    alt: "A plain kraft paper bag with handles",
    short: {
      text: "Use a box that fits. Drop the filler you no longer need. Print less. Use fewer materials, so the box is easy to recycle. Only make claims you can prove.",
      image: "/images/industry-clothing.jpg",
    },
    sections: [
      {
        title: "1. Fit the box to the product",
        body: ["An oversized box wastes board, needs more filler and takes more room in the van. Couriers may also charge by size as well as weight, so a smaller box can cost less to send."],
      },
      {
        title: "2. Question the filler",
        body: ["Once the box fits, you may not need filler at all. If you do, paper is easy for customers to recycle along with the box."],
      },
      {
        title: "3. Print only what helps",
        body: ["A strong logo on bare kraft can look better than a full-colour wrap, and it uses far less ink. Put the design where people look: the lid and the inside."],
      },
      {
        title: "4. Keep to one material",
        body: [
          "Plain board is widely recycled. Plastic film, foil and mixed layers make it harder. Lamination protects a box and looks good, but choose it because the product needs it, not out of habit.",
          "The same goes for tape. A mailer that locks shut needs none.",
        ],
      },
      {
        title: "5. Say only what you can prove",
        body: ["Words like “eco-friendly” mean little on their own. Tell people something they can check instead, such as “This box is plain board. Please recycle it.” If you want to use a certification logo, ask for the certificate first."],
      },
    ],
  },
  {
    slug: "choosing-a-sticker-label",
    title: "Choosing a sticker label for your packaging",
    category: "Guides",
    date: "2026-12-23",
    summary: "A good label can brand a plain box, bag or jar. Pick the size, paper and finish that suit the job.",
    image: "/images/product-stickers.jpg",
    alt: "A stack of round printed stickers",
    short: {
      text: "For sealing a mailer lid, choose a sticker 40 to 60 mm across. Use white paper for bright colours and kraft for a natural look. Add lamination if the label will be handled a lot or may get damp.",
      image: "/images/product-labels.jpg",
    },
    sections: [
      {
        title: "Why start with a label",
        body: ["Labels let you brand plain packaging without printing the box itself. One design can go on mailers, bags, tissue and jars, and you can change it without throwing boxes away. That makes labels a good first step for a new brand."],
      },
      {
        title: "Pick a size",
        body: [
          { list: [
            ["Sealing a mailer or tissue.", "40 to 60 mm across."],
            ["Branding a bag or box lid.", "Large enough to read at arm's length. Try a paper cut-out first."],
            ["Jars and bottles.", "Measure the flat part only. Labels wrinkle on curves that bend two ways."],
          ] },
        ],
      },
      {
        title: "Paper and finish",
        body: [
          "White paper shows colours as you designed them. Kraft paper makes them darker and gives a handmade feel.",
          "Uncoated paper is easy to write on, which is useful for dates and names. Matte or gloss lamination protects the print from rubbing and light moisture.",
        ],
      },
      {
        title: "Stick a sample first",
        body: ["Test on the real surface. Dust, oil and cold all stop glue from holding, and rough board holds less well than smooth board. Leave the sample for a day, then check the edges."],
      },
    ],
  },
];

const words = (a: Article) =>
  JSON.stringify([a.short.text, a.sections]).split(/\s+/).length;

export const readingTime = (a: Article) => `${Math.max(1, Math.round(words(a) / 200))} min`;

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
