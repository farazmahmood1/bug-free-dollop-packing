import { Host_Grotesk, Noto_Sans_Arabic } from "next/font/google";

const host = Host_Grotesk({ variable: "--font-host", subsets: ["latin"] });
/** Letters for Urdu. Browsers only download it on Urdu pages. */
const urdu = Noto_Sans_Arabic({ variable: "--font-urdu", subsets: ["arabic"], preload: false });

export const fonts = `${host.variable} ${urdu.variable} antialiased`;
