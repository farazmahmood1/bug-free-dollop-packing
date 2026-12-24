import { getT } from "@/lib/words";
import Image from "next/image";
import { Rise } from "./Rise";

/** Very large title with an arrow, above one wide photo. */
export async function PageHero({ title, image, alt }: { title: string; image: string; alt: string }) {
  const t = await getT();
  return (
    <section className="wrap pt-32 pb-16 lg:pt-[10.5rem] lg:pb-28">
      <div className="flex items-center justify-between gap-6">
        <h1 className="text-[clamp(3.2rem,8.2vw,9.9rem)] leading-[1.1] font-light tracking-[-0.035em] text-forest"><Rise now text={title} /></h1>
        <svg viewBox="0 0 48 68" className="me-6 hidden w-11 shrink-0 lg:block" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden>
          <path d="M24 0v8M24 15v11M24 33v32M2 43l22 22 22-22" />
        </svg>
      </div>
      <div className="photo-now relative mt-8 aspect-[4/3] overflow-hidden rounded-2xl bg-ink sm:aspect-[2/1] lg:mt-14">
        <Image src={image} alt={t(alt)} fill loading="eager" fetchPriority="high" sizes="(min-width: 1640px) 1512px, 92vw" className="object-cover" />
      </div>
    </section>
  );
}
