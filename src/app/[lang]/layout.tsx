import type { Metadata } from "next";
import { LangProvider } from "@/components/Lang";
import { leadDays } from "@/content/site";
import { direction, languages } from "@/lib/lang";
import { siteUrl } from "@/lib/site-url";
import { social } from "@/lib/social";
import { getLang, getT, getWords } from "@/lib/words";
import { fonts } from "../fonts";
import "../globals.css";

export const generateStaticParams = () => languages.map((l) => ({ lang: l.code }));

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `The Package House | ${t("Custom boxes for online stores and beauty brands")}`,
      template: "%s | The Package House",
    },
    description: t(`Custom printed boxes, cups, bags and labels in Pakistan, made to your size. Orders from 50 pieces, in about ${leadDays} days.`),
    openGraph: social,
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLang();
  return (
    <html data-scroll-behavior="smooth" lang={lang} dir={direction(lang)} className={fonts}>
      {/* Browser extensions such as Grammarly add attributes to <body>, which is harmless. */}
      <body className="font-sans" suppressHydrationWarning>
        <LangProvider lang={lang} words={await getWords()}>{children}</LangProvider>
      </body>
    </html>
  );
}
