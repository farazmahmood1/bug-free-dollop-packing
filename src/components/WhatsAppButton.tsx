"use client";

import { useLang, usePath, useT } from "@/components/Lang";
import { localLink } from "@/lib/lang";
import { contact } from "@/content/site";
import { WhatsAppIcon } from "./icons";

/** Opens WhatsApp once the number is filled in; until then it goes to the contact details. */
export function WhatsAppButton() {
  const t = useT();
  const lang = useLang();
  // At checkout it would sit on top of the prices.
  const path = usePath();
  const hidden = path.startsWith("/checkout");
  // The box pages keep a price bar along the bottom, so the button moves above it.
  const raised = /^\/shop\/.*-(mailer-box|carton)$/.test(path);
  if (hidden) return null;
  const ready = Boolean(contact.whatsapp);
  return (
    <a
      href={ready ? `https://wa.me/${contact.whatsapp}` : localLink(lang, "/contact")}
      aria-label={t(ready ? "Chat on WhatsApp" : "Contact us")}
      className={`fixed end-5 ${raised ? "bottom-24 lg:end-4 lg:bottom-10" : "bottom-5 lg:end-10 lg:bottom-10 lg:size-16"} z-40 grid size-14 place-items-center rounded-full bg-forest text-white shadow-lg transition-transform hover:scale-105`}
    >
      <WhatsAppIcon className="size-7 lg:size-8" />
    </a>
  );
}
