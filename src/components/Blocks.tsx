import Link from "@/components/Link";
import type { Block } from "@/content/articles";

/** Paragraphs, subheadings, lists and buttons used by articles and legal pages. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) => {
    if (typeof block === "string") return <p key={i}>{block}</p>;
    if ("heading" in block) return <h3 key={i} className="pt-4 text-2xl leading-snug font-light">{block.heading}</h3>;
    if ("link" in block) return <p key={i} className="pt-2"><Link href={block.link[1]} className="btn h-11 px-6 text-base">{block.link[0]}</Link></p>;
    return (
      <ul key={i} className="list-disc space-y-2.5 ps-6 marker:text-ink/60">
        {block.list.map(([name, text]) => <li key={name}><strong className="font-semibold">{name}</strong> {text}</li>)}
      </ul>
    );
  });
}
