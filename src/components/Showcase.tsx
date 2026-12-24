import { getT } from "@/lib/words";
import Image from "next/image";
import Link from "@/components/Link";
import { showcase } from "@/content/site";
import { Marquee } from "./Marquee";
import { Rise } from "./Rise";

export async function Showcase() {
  const t = await getT();
  return (
    <section className="overflow-hidden bg-[#dfd9c7]">
      <div className="marquee-group relative flex h-[clamp(26rem,47vw,56rem)] items-center">
        <Image
          data-reveal="pop"
          src={showcase.image}
          alt=""
          width={1400}
          height={1400}
          sizes="(min-width: 768px) 52vw, 110vw"
          className="absolute top-1/2 left-1/2 w-[110vw] max-w-none -translate-1/2 md:w-[52vw]"
        />
        <div className="relative w-full space-y-[0.45em] text-[clamp(2.25rem,3.7vw,4.75rem)] leading-[1.3] font-light tracking-[-0.02em]">
          <Marquee words={showcase.rows[0]} />
          <Marquee words={showcase.rows[1]} reverse />
        </div>
      </div>
      <div className="wrap pb-24 text-center lg:pb-40">
        <p className="mx-auto max-w-[27em] text-[clamp(1.5rem,1.9vw,2.4rem)] leading-[1.3] font-light text-balance">
          <Rise text={showcase.text} />
        </p>
        <Link data-reveal="up" href="/shop" className="btn mt-9 h-11 px-5">{t("See products")}</Link>
      </div>
    </section>
  );
}
