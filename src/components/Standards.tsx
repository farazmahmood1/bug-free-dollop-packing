import { getT } from "@/lib/words";
import { standards } from "@/content/site";
import { Rise } from "./Rise";

export async function Standards() {
  const t = await getT();
  return (
    <section id="standards" className="bg-ivory py-20 lg:py-24">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-22">
          <h2 className="text-[clamp(2.1rem,2.6vw,3.2rem)] leading-tight font-light tracking-[-0.02em]"><Rise text={standards.title} /></h2>
          <p data-reveal="up" className="max-w-2xl text-lg">{t(standards.text)}</p>
        </div>
        <ul className="mt-12 grid lg:mt-20 lg:grid-cols-2 lg:gap-x-22">
          {standards.items.map((item) => (
            <li key={item} data-reveal="up" className="flex items-center gap-7 border-b border-[#dcd8c8] py-6 text-[clamp(1.35rem,1.85vw,2.25rem)] font-light">
              <span className="size-3 shrink-0 rounded-[4px] bg-ink" aria-hidden />
              {t(item)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
