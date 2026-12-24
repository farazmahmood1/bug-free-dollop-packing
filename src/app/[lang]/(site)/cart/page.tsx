import { CartView } from "@/components/CartView";
import { translated } from "@/lib/words";

export const generateMetadata = translated({ title: "Cart", robots: { index: false } });

export default function CartPage() {
  return (
    <main className="min-h-[70svh] bg-ivory pt-32 pb-24 lg:pt-44">
      <div className="wrap"><CartView /></div>
    </main>
  );
}
