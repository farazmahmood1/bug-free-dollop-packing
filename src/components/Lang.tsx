"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useMemo } from "react";
import { type Lang, localLink, plainPath, translator, type Words } from "@/lib/lang";

const Context = createContext<{ lang: Lang; words: Words }>({ lang: "en", words: {} });

export function LangProvider({ lang, words, children }: { lang: Lang; words: Words; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, words }), [lang, words]);
  return <Context value={value}>{children}</Context>;
}

export const useLang = () => useContext(Context).lang;

/** Translates text in the browser. On the server use getT(). */
export function useT() {
  const { words } = useContext(Context);
  return useMemo(() => translator(words), [words]);
}

/** The address of this page without the language in front. */
export const usePath = () => plainPath(usePathname());

/** Opens another page of the site in the same language. */
export function useOpen() {
  const router = useRouter();
  const lang = useLang();
  return (href: string) => router.push(localLink(lang, href));
}
