import { getT } from "@/lib/words";
export async function FaqList({ items }: { items: { q: string; a: string }[] }) {
  const t = await getT();
  return (
    <div className="border-t border-ink/40">
      {items.map((f, i) => (
        <details key={f.q} data-reveal="up" className={`fold group border-ink/40 ${i < items.length - 1 ? "border-b" : ""}`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[clamp(1.2rem,1.4vw,1.7rem)] font-light [&::-webkit-details-marker]:hidden">
            {t(f.q)}
            <svg viewBox="0 0 20 20" className="size-6 shrink-0 transition-transform group-open:rotate-45" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M10 3.5v13M3.5 10h13" />
            </svg>
          </summary>
          <p className="max-w-xl pb-7 text-lg text-ink/75">{t(f.a)}</p>
        </details>
      ))}
    </div>
  );
}
