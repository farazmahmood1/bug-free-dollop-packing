import { DesignEditor } from "@/components/design/Editor";
import { translated } from "@/lib/words";

export const generateMetadata = translated({ title: "Design your box", description: "Add your logo, text and patterns to a 3D box.", robots: { index: false } });

export default function DesignPage() {
  return <DesignEditor />;
}
