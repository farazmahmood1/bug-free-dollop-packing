import { priceBook } from "@/content/prices";
import { useT } from "./Lang";

/** Shown next to prices until real ones are filled in. */
export function SampleNote() {
  const t = useT();
  return priceBook.sample ? <p className="mt-4 text-sm text-ink/75"><strong className="font-semibold text-ink">{t("Sample prices.")}</strong> {t("These are examples, not our real prices.")}</p> : null;
}
