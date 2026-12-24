import { getT } from "@/lib/words";
import Image from "next/image";
import Link from "@/components/Link";
import { custom } from "@/content/site";
import { Rise } from "./Rise";

export async function CustomBand({ dark, href = "/contact" }: { dark?: boolean; href?: string }) {
  const t = await getT();
  return (
    <section id="custom" className={`overflow-hidden ${dark ? "bg-[#1e1e1c]" : "bg-forest"} pb-14 text-white lg:pb-20`}>
      <div className="relative">
        <Image
          data-reveal="pop"
          src={custom.image}
          alt=""
          width={1000}
          height={1000}
          sizes="(min-width: 1024px) 36vw, 80vw"
          className="mx-auto -mb-10 w-4/5 max-w-96 lg:absolute lg:top-1/2 lg:end-[-6vw] lg:mb-0 lg:w-[36vw] lg:max-w-none lg:-translate-y-1/2"
        />
        <div className="wrap relative pb-14 lg:py-22">
          <p data-reveal="up" className="text-xl">{t(custom.label)}</p>
          <h2 className="mt-6 text-[clamp(2rem,3.6vw,4.5rem)] leading-[1.15] font-light tracking-[-0.02em] lg:max-w-[16.5em]">
            <Rise text={custom.title} />
          </h2>
        </div>
      </div>
      <Link href={href} className="marquee-group block border-y border-white/80 py-9 -outline-offset-4 lg:py-14">
        <span className="marquee text-[clamp(1.75rem,2.7vw,3.4rem)] leading-tight font-light">
          {[0, 1, 2, 3, 4, 5].map((copy) => (
            <span key={copy} aria-hidden={copy > 0} className="flex shrink-0 items-center gap-[0.8em] pe-[0.8em] whitespace-nowrap">
              {t(custom.link)}
              <svg viewBox="0 0 20 20" className="size-[0.95em] rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
                <path d="M1 19 19 1M2 1h17v17" />
              </svg>
            </span>
          ))}
        </span>
      </Link>
    </section>
  );
}
