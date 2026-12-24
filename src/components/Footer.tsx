import { getT } from "@/lib/words";
import Image from "next/image";
import Link from "@/components/Link";
import { categories, contact, footer, whatsappText } from "@/content/site";
import { FacebookIcon, InstagramIcon, LinkedInIcon } from "./icons";
import { Rise } from "./Rise";

const details = [
  { label: "WhatsApp", value: whatsappText, href: `https://wa.me/${contact.whatsapp}` },
  { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
  { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { label: "Address", value: contact.address, href: "" },
].filter((d) => d.value);

const social = [
  { label: "Facebook", href: footer.social.facebook, Icon: FacebookIcon },
  { label: "Instagram", href: footer.social.instagram, Icon: InstagramIcon },
  { label: "LinkedIn", href: footer.social.linkedin, Icon: LinkedInIcon },
].filter((s) => s.href);

export async function Footer() {
  const t = await getT();
  return (
    <footer className="bg-[#dfd9c7] pt-16 pb-24 text-forest lg:pt-20 lg:pb-11">
      <div className="wrap">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h2 className="text-[clamp(2.1rem,3.3vw,4rem)] leading-[1.1] font-light tracking-[-0.02em] text-balance"><Rise text={footer.title} /></h2>
            <p data-reveal="up" className="mt-5 max-w-xl text-lg">{t(footer.text)}</p>
          </div>
          <a
            href="#"
            aria-label={t("Back to top")}
            className="grid size-14 shrink-0 place-items-center rounded-lg border border-forest transition-colors hover:bg-forest hover:text-white lg:size-22"
          >
            <svg viewBox="0 0 20 20" className="size-6 lg:size-8" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
              <path d="M10 18V2.500M4.5 8 10 2.5 15.5 8" />
            </svg>
          </a>
        </div>

        <dl className="mt-14 grid gap-x-6.5 gap-y-8 sm:auto-cols-fr sm:grid-flow-col lg:mt-20">
          {details.map((d) => (
            <div key={d.label} data-reveal="up" className="border-t border-forest/50 pt-4">
              <dt>{t(d.label)}</dt>
              <dd className="mt-1.5 text-[clamp(1.25rem,1.4vw,1.6rem)] font-light break-words">
                {d.href ? <a href={d.href} dir="ltr" className="nav-link">{d.value}</a> : d.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 grid grid-cols-3 gap-2.5 lg:mt-20 lg:grid-cols-4 lg:gap-6.5">
          <div className="col-span-3 lg:col-span-1">
            <Image src="/logo-mark.png" alt="The Package House" width={256} height={256} className="aspect-square w-32 lg:w-[88%]" />
          </div>
          {categories.map((c) => (
            <Link
              key={c.name}
              data-reveal="card"
              href={c.href}
              className="grid aspect-square place-items-center rounded-2xl border border-forest px-1 text-center transition-colors duration-300 hover:bg-forest hover:text-white lg:text-[clamp(1.4rem,1.9vw,2.2rem)] lg:font-light"
            >
              {t(c.name)}
            </Link>
          ))}
        </div>

        <div className="mt-2.5 flex flex-col gap-5 rounded-lg border border-forest px-5 py-5 lg:mt-6.5 lg:flex-row lg:items-center lg:pe-24 lg:ps-7">
          <p>&copy; {t(footer.copyright)}</p>
          {social.length > 0 && (
            <div className="flex gap-6">
              {social.map(({ label, href, Icon }) => (
                <a key={label} href={href} aria-label={t(label)} className="transition-opacity hover:opacity-70">
                  <Icon className="size-7" />
                </a>
              ))}
            </div>
          )}
          <nav aria-label={t("Footer")} className="flex flex-wrap gap-x-6 gap-y-2 lg:ms-auto">
            <Link href="/shop" className="nav-link">{t("Shop")}</Link>
            <Link href="/company" className="nav-link">{t("Company")}</Link>
            <Link href="/b2b-portal" className="nav-link">{t("B2B portal")}</Link>
            <Link href="/contact" className="nav-link">{t("Contact us")}</Link>
            <Link href="/track-order" className="nav-link">{t("Track order")}</Link>
            <Link href="/blog" className="nav-link">{t("Blog")}</Link>
            <Link href="/faq" className="nav-link">{t("FAQ")}</Link>
            <Link href="/privacy-policy" className="nav-link">{t("Privacy policy")}</Link>
            <Link href="/terms-conditions" className="nav-link">{t("Terms")}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
