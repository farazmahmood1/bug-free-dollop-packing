import { Suspense } from "react";
import { ShopBrowser, ShopFromUrl } from "@/components/ShopBrowser";
import { translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Shop boxes, cups, bags and labels",
  description: "Mailer boxes, tuck-end cartons, rigid boxes, paper cups, bags, labels, tissue and tape, printed with your artwork. From 50 pieces.",
});

export default function ShopPage() {
  return (
    <main className="min-h-svh bg-ivory pt-28 pb-24 lg:pt-36">
      {/* The fallback is the full product list, so search engines get every product in the HTML. */}
      <Suspense fallback={<ShopBrowser category="all" />}>
        <ShopFromUrl />
      </Suspense>
    </main>
  );
}
