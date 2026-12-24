import { LegalDocument } from "@/components/LegalDocument";
import { terms } from "@/content/legal";
import { translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Terms and conditions",
  description: "Terms for quotes, artwork, proofs, payment, delivery, cancellations and faults when you order packaging from The Package House.",
});

export default function TermsPage() {
  return <LegalDocument page={terms} />;
}
