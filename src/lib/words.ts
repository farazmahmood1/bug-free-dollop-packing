import type { Metadata } from "next";
import { lang } from "next/root-params";
import { cache } from "react";
import { isLang, type Lang, translator, type Words } from "./lang";

/** `site` is also sent to the browser. `pages` is text that only the server writes into pages. */
type Lists = { site: Words; pages: Words };
const lists: Record<Lang, () => Promise<Lists>> = {
  en: async () => ({ site: {}, pages: {} }),
  ur: async () => (await import("@/words/ur.json")).default,
  es: async () => (await import("@/words/es.json")).default,
  zh: async () => (await import("@/words/zh.json")).default,
};

export async function getLang(): Promise<Lang> {
  const code = await lang();
  return isLang(code) ? code : "en";
}

export const getWords = async () => (await lists[await getLang()]()).site;

/** Translates text in pages and other parts that run on the server. In the browser use useT(). */
export const getT = cache(async () => {
  const { site, pages } = await lists[await getLang()]();
  return translator({ ...site, ...pages });
});

/** Page title and description in the language of the page. */
export const translated = (page: Metadata & { title: string }) => async (): Promise<Metadata> => {
  const t = await getT();
  return { ...page, title: t(page.title), description: t(page.description) };
};
