import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-url";
import { fonts } from "../fonts";
import "../globals.css";

export const metadata: Metadata = { metadataBase: new URL(siteUrl()), title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html data-scroll-behavior="smooth" lang="en" className={fonts}>
      <body className="font-sans" suppressHydrationWarning>
        <div className="min-h-svh bg-ivory">{children}</div>
      </body>
    </html>
  );
}
