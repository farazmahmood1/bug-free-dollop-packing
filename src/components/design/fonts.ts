import { Abril_Fatface, Bebas_Neue, Caveat, Host_Grotesk, Noto_Nastaliq_Urdu, Pacifico, Playfair_Display, Space_Mono } from "next/font/google";

// Only downloaded when a design uses them.
const host = Host_Grotesk({ subsets: ["latin"], preload: false });
const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], preload: false });
const abril = Abril_Fatface({ weight: "400", subsets: ["latin"], preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], preload: false });
const pacifico = Pacifico({ weight: "400", subsets: ["latin"], preload: false });
const caveat = Caveat({ subsets: ["latin"], preload: false });
const mono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], preload: false });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], preload: false });

/** The font names the browser knows, by the names used in saved designs. */
export const families: Record<string, string> = {
  host: host.style.fontFamily,
  bebas: bebas.style.fontFamily,
  abril: abril.style.fontFamily,
  playfair: playfair.style.fontFamily,
  pacifico: pacifico.style.fontFamily,
  caveat: caveat.style.fontFamily,
  mono: mono.style.fontFamily,
  urdu: urdu.style.fontFamily,
};
