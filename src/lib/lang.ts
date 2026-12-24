/** The languages of the site. English has no prefix in the address, the others do: /ur/shop. */
export const languages = [
  { code: "en", name: "English" },
  { code: "ur", name: "اردو" },
  { code: "es", name: "Español" },
  { code: "zh", name: "中文" },
] as const;

export type Lang = (typeof languages)[number]["code"];
export type Words = Record<string, string>;

export const isLang = (value: unknown): value is Lang => languages.some((l) => l.code === value);
export const direction = (lang: Lang) => (lang === "ur" ? "rtl" : "ltr");

/** An address on this site in the given language. Invoices and admin pages are only in English. */
export function localLink(lang: Lang, href: string) {
  if (lang === "en" || !href.startsWith("/") || /^\/(invoice|admin|api|images)\b/.test(href)) return href;
  return `/${lang}${/^\/(?=[?#]|$)/.test(href) ? href.slice(1) : href}`;
}

/** The same address without the language: /ur/shop becomes /shop. */
export const plainPath = (path: string) => path.replace(/^\/(en|ur|es|zh)(?=\/|$)/, "") || "/";

type Values = Record<string, string | number>;
/** Keeps "250 x 180 x 80" in this order inside text that runs from right to left. */
const keepSizes = (line: string) => (/\p{Script=Arabic}/u.test(line) ? line.replace(/\d+(?: x \d+)+/g, "\u2066$&\u2069") : line);
const numbers = /(?<![\p{L}\d#])\d+(?:[.,]\d+)*/gu;

/**
 * Makes the t() function that turns English text into another language.
 * In the word lists each number is written as #, so "Orders from 50 pieces" still works when 50 changes.
 * Use #2 and #1 where a language needs the numbers in another order. Text without a translation stays in English.
 */
export function translator(words: Words) {
  return function t<T extends string | null | undefined>(text: T, values?: Values): T extends string ? string : T {
    if (!text) return text as never;
    const found = Object.hasOwn(words, text.replace(numbers, "#")) ? words[text.replace(numbers, "#")] : undefined;
    const own = text.match(numbers) ?? [];
    let next = 0;
    const line = found ? keepSizes(found.replace(/#(\d)?/g, (_, place) => own[place ? place - 1 : next++] ?? "")) : text;
    return (values ? line.replace(/\{(\w+)\}/g, (all, name) => String(values[name] ?? all)) : line) as never;
  };
}

/** Translates a line made of parts, such as "250 x 180 x 80 mm, white, no print", one part at a time. */
export const eachPart = (t: ReturnType<typeof translator>, line: string) => line.split(", ").map((part) => t(part)).join(t(", "));

const dates: Record<Lang, string> = { en: "en-GB", ur: "ur-PK-u-nu-latn", es: "es-ES", zh: "zh-CN" };
/** A date in words, on Pakistan time. */
export const dayIn = (lang: Lang, date: Date, month: "short" | "long" = "long") =>
  date.toLocaleDateString(dates[lang], { day: "numeric", month, year: "numeric", timeZone: "Asia/Karachi" });
