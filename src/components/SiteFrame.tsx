import { Footer } from "./Footer";
import { Header } from "./Header";
import { Motion } from "./Motion";
import { WhatsAppButton } from "./WhatsAppButton";

/** Header and footer for every page except the admin pages. */
export const SiteFrame = ({ children }: { children: React.ReactNode }) => (
  <>
    <Motion />
    <Header />
    {children}
    <Footer />
    <WhatsAppButton />
  </>
);
