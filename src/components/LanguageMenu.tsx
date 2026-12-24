"use client";

import { languages, localLink } from "@/lib/lang";
import { useLang, usePath, useT } from "./Lang";

/** Opens the page you are on in another language. */
export function LanguageMenu() {
  const t = useT();
  const lang = useLang();
  const path = usePath();
  const name = languages.find((l) => l.code === lang)!.name;
  return (
    <>
      <button
        type="button"
        popoverTarget="languages"
        aria-label={`${t("Language")}: ${name}`}
        className="inline-flex h-10 items-center gap-2 rounded-md border border-ink px-2.5 transition-colors hover:bg-ink hover:text-cream"
      >
        <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
          <path d="M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM2.7 8h14.6M2.7 12h14.6M10 2.5c-4 4.5-4 10.5 0 15 4-4.5 4-10.5 0-15z" />
        </svg>
        <span aria-hidden className="hidden text-sm sm:inline xl:hidden min-[88rem]:inline">{name}</span>
      </button>
      <ul id="languages" popover="auto" className="fixed inset-auto end-(--gutter) top-[4.6rem] m-0 min-w-40 rounded-lg border border-ink/25 bg-ivory py-2 text-ink shadow-lg">
        {languages.map((l) => (
          <li key={l.code}>
            {/* A full page load, because the whole document changes language and direction. */}
            <a
              href={localLink(l.code, path)}
              lang={l.code}
              hrefLang={l.code}
              aria-current={l.code === lang ? "true" : undefined}
              onClick={(e) => { e.currentTarget.search = window.location.search; }}
              className="block px-5 py-2 hover:bg-cream aria-[current]:font-semibold"
            >
              {l.name}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
