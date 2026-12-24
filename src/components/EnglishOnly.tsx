import { getLang, getT } from "@/lib/words";

/** Says that a page is only in English, on the pages of the other languages. */
export async function EnglishOnly({ text }: { text: string }) {
  if ((await getLang()) === "en") return null;
  const t = await getT();
  return <p className="mb-8 max-w-3xl rounded-lg border border-ink/30 px-5 py-4" data-notice>{t(text)}</p>;
}
