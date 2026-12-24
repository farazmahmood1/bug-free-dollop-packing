import Image from "next/image";
import { Suspense } from "react";
import { BoxDrawing } from "@/components/BoxDrawing";
import { CustomBand } from "@/components/CustomBand";
import { FaqSection } from "@/components/FaqSection";
import { ContactForm, SignupForm } from "@/components/SignupForm";
import { Rise } from "@/components/Rise";
import { faqGroup } from "@/content/faqs";
import { contact, whatsappText } from "@/content/site";
import { getT, translated } from "@/lib/words";

export const generateMetadata = translated({
  title: "Contact us",
  description: "Ask The Package House for a price, a sample or help with artwork. Send your size, quantity and logo, and we will reply.",
});

const details = [
  { name: "Our address", lines: contact.address ? [contact.address] : [] },
  { name: "Phone", lines: contact.phone ? [contact.phone] : [], href: `tel:${contact.phone.replace(/\s/g, "")}` },
  { name: "WhatsApp", lines: whatsappText ? [whatsappText] : [], href: `https://wa.me/${contact.whatsapp}` },
  { name: "Email", lines: contact.email ? [contact.email] : [], href: `mailto:${contact.email}` },
  { name: "Opening hours", lines: contact.hours },
].filter((d) => d.lines.length > 0);

const title = "text-[clamp(1.9rem,2.55vw,3.05rem)] leading-tight font-light tracking-[-0.02em]";

export default async function ContactPage() {
  const t = await getT();
  return (
    <main className="bg-ivory">
      <section className="wrap flex items-center justify-between gap-6 pt-28 lg:pt-[9.5rem]">
        <h1 className="text-[clamp(3.2rem,7vw,8.4rem)] leading-[1.1] font-light tracking-[-0.035em]"><Rise now text="Let’s talk" /></h1>
        <Image src="/images/cut-mailer.webp" alt="" width={900} height={900} loading="eager" sizes="(min-width: 1024px) 26vw, 40vw" className="-my-[4vw] w-[38%] max-w-[27rem] lg:w-[27%]" />
      </section>

      <section id="form" className="wrap grid gap-12 pt-12 pb-20 lg:grid-cols-[52.6fr_47.4fr] lg:gap-0 lg:pt-10 lg:pb-32">
        <div className="hidden lg:block">
          <BoxDrawing className="sticky top-28 w-[82%] max-w-[39rem]" />
        </div>
        <div className="lg:pe-3">
          <h2 className={title}><Rise text="We’re here to help" /></h2>
          <p className="mt-3 mb-8 max-w-xl text-xl leading-snug font-light">
            {t("Ask for a price, a sample or advice. The more you tell us about size and quantity, the closer our first answer will be.")}
          </p>
          <Suspense fallback={<SignupForm kind="contact" />}>
            <ContactForm />
          </Suspense>
        </div>
      </section>

      <section className="wrap grid gap-12 pb-20 lg:grid-cols-[50.6fr_49.4fr] lg:gap-0 lg:pb-32">
        <div>
          <h2 className={title}><Rise text={contact.address ? "Meet us" : "Talk to us"} /></h2>
          <p className="mt-3 text-xl font-light">{t(contact.address ? "Would you like to talk, or come and see us?" : "WhatsApp is the quickest way to reach us.")}</p>
          <dl className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:mt-16 lg:max-w-[34rem]">
            {details.map((d) => (
              <div key={d.name} data-reveal="up">
                <dt className="font-semibold">{t(d.name)}</dt>
                {d.lines.map((line) => (
                  <dd key={line} className="mt-2 break-words text-ink/75">
                    {d.href ? <a href={d.href} dir="ltr" className="inline-block underline underline-offset-4 hover:text-ink hover:decoration-orange">{t(line)}</a> : line}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </div>
        <div data-reveal="photo" className="relative min-h-[24rem] overflow-hidden rounded-2xl bg-sand lg:min-h-[45rem]">
          {contact.address ? (
            <iframe
              title={t("Map showing our address")}
              src={`https://www.google.com/maps?q=${encodeURIComponent(contact.address)}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 size-full border-0 grayscale"
            />
          ) : (
            <Image src="/images/office-5.jpg" alt="" fill sizes="(min-width: 1024px) 46vw, 92vw" className="object-cover object-[50%_35%]" />
          )}
        </div>
      </section>

      <FaqSection title="Frequently asked questions" href="/faq" items={faqGroup("general")} />
      <CustomBand dark href="#form" />
    </main>
  );
}
