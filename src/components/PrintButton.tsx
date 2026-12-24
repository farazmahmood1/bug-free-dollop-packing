"use client";

import { useT } from "@/components/Lang";

export function PrintButton() {
  const t = useT();
  return <button type="button" onClick={() => window.print()} className="btn h-12 px-6">{t("Print or save as PDF")}</button>;
}
