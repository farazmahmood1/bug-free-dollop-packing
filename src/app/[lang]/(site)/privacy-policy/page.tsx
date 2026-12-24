import { LegalDocument } from "@/components/LegalDocument";
import { privacy } from "@/content/legal";
import { translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Privacy policy",
  description: "What personal details The Package House collects through its website and orders, how they are used, and your choices.",
});

export default function PrivacyPage() {
  return <LegalDocument page={privacy} />;
}
