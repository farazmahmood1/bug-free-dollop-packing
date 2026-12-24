import type { Metadata } from "next";
import Link from "@/components/Link";
import { SiteFrame } from "@/components/SiteFrame";
import { siteUrl } from "@/lib/site-url";
import { fonts } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { metadataBase: new URL(siteUrl()), title: "Page not found | The Package House" };

/** For addresses that match no page at all. Next.js cannot tell the language here, so it is in English. */
export default function GlobalNotFound() {
  return (
    <html data-scroll-behavior="smooth" lang="en" className={fonts}>
      <body className="font-sans" suppressHydrationWarning>
        <SiteFrame>
          <main className="min-h-[70svh] bg-ivory pt-32 pb-24 lg:pt-44">
            <div className="wrap">
              <h1 className="h2">Page not found</h1>
              <p className="mt-6 text-lg text-ink/75">The link may be old or mistyped.</p>
              <Link href="/shop" className="btn mt-9 h-13 px-7">See box styles</Link>
            </div>
          </main>
        </SiteFrame>
      </body>
    </html>
  );
}
