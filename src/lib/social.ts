import type { Metadata } from "next";

/** Name and picture shown when a link is shared, on WhatsApp for example. A page with its own openGraph must include this too. */
export const social = {
  siteName: "The Package House",
  type: "website",
  images: [{ url: "/images/share.jpg", width: 1200, height: 630, alt: "A printed skincare box with its lid open" }],
} satisfies Metadata["openGraph"];
