import { Suspense } from "react";
import { TrackOrder } from "@/components/TrackOrder";
import { getT, translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Track your order",
  description: "See where your packaging order from The Package House is, from artwork check to delivery.",
});

export default async function TrackOrderPage() {
  const t = await getT();
  return (
    <main className="min-h-[80svh] bg-ivory pt-32 pb-24 lg:pt-44">
      <div className="wrap">
        <h1 className="h2">{t("Track your order")}</h1>
        <Suspense fallback={<div className="min-h-80" aria-busy="true" />}><TrackOrder /></Suspense>
      </div>
    </main>
  );
}
