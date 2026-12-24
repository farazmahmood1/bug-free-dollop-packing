"use client";

import { usePath, useT } from "@/components/Lang";
import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { resources } from "@/content/resources";
import { mainButton, nav } from "@/content/site";
import { CartLink } from "./CartLink";
import { LanguageMenu } from "./LanguageMenu";
import { Logo } from "./Logo";
import { ResourcesMenu, ShopMenu, SolutionsMenu } from "./MegaMenus";

/** Header links that open a large panel, and the pages they belong to. */
const panels: Record<string, { sections: string[]; Panel: () => React.ReactNode }> = {
  "/shop": { sections: ["/shop"], Panel: ShopMenu },
  "/#sectors": { sections: ["/solutions"], Panel: SolutionsMenu },
  "/blog": { sections: resources.map((r) => r.href), Panel: ResourcesMenu },
};

export function Header() {
  const t = useT();
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const Panel = menu ? panels[menu].Panel : null;
  const path = usePath();
  const solid = scrolled || open || menu || path !== "/";

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      // Phones can scroll a little past either end and bounce back. Ignore that part.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(end, 0));
      setScrolled(y > 24);
      if (y < 100) setAway(false);
      else if (Math.abs(y - last) < 8) return; // too small to count as a direction
      else setAway(y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open && !menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, menu]);

  return (
    <>
    <header
      onMouseLeave={() => setMenu(null)}
      onFocus={() => setAway(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(null)}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[translate,background-color,border-color] duration-300 ${away && !open && !menu ? "-translate-y-full" : ""} ${
        solid ? "border-ink/25 bg-ivory" : "border-ink/15"
      }`}
    >
      <div
        className={`wrap flex items-center transition-[height] duration-300 ${scrolled ? "h-20" : "h-20 lg:h-[6.4rem]"}`}
      >
        <Logo />
        <nav aria-label={t("Main")} className="ms-14 hidden gap-8 self-stretch xl:flex min-[100rem]:ms-22 min-[100rem]:gap-10">
          {nav.map((item) => {
            const panel = panels[item.href];
            const here = (panel?.sections ?? [item.href]).some((s) => path.startsWith(s));
            const active = menu ? menu === item.href : here;
            const show = () => setMenu(panel ? item.href : null);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={here ? "page" : undefined}
                aria-expanded={panel ? menu === item.href : undefined}
                onMouseEnter={show}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && show()}
                onClick={() => setMenu(null)}
                className={`relative flex items-center whitespace-nowrap ${
                  active ? "font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:rounded-t-sm after:bg-ink" : "nav-link"
                }`}
              >
                {t(item.label)}
              </Link>
            );
          })}
        </nav>
        <div className="ms-auto flex items-center gap-2.5">
          <Link
            href="/contact?for=sample"
            className="me-4 hidden items-center gap-2 text-ink/70 transition-colors hover:text-ink min-[100rem]:flex"
          >
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
              <path d="M3 6.5 10 3l7 3.5v7L10 17l-7-3.5zM3 6.5l7 3.5 7-3.5M10 10v7" strokeLinejoin="round" />
            </svg>
            {t("Ask for a sample")}
          </Link>
          <LanguageMenu />
          <CartLink />
          <Link href={mainButton.href} className="btn hidden h-10 px-5 sm:inline-flex">{t(mainButton.label)}</Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={t(open ? "Close menu" : "Open menu")}
            onClick={() => setOpen(!open)}
            className="grid size-10 place-items-center rounded-md bg-ink text-cream xl:hidden"
          >
            <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
              <path d={open ? "M5 5l10 10M15 5 5 15" : "M3 7h14M3 13h14"} />
            </svg>
          </button>
        </div>
      </div>
      {Panel && (
        <div
          onClick={(e) => (e.target as HTMLElement).closest("a") && setMenu(null)}
          className="menu-panel absolute inset-x-0 top-full hidden max-h-[calc(100svh-5rem)] overflow-y-auto border-t border-ink/25 bg-ivory xl:block">
          <Panel />
        </div>
      )}
      {open && (
        <nav id="mobile-menu" aria-label={t("Mobile")} className="menu-panel wrap h-[calc(100svh-5rem)] overflow-y-auto pt-6 xl:hidden">
          {nav.map((item) =>
            item.label === "Resources" ? (
              <div key={item.href} className="border-b border-ink/10 py-4">
                <p className="text-3xl font-light">{t(item.label)}</p>
                <ul className="mt-2">
                  {resources.map((r) => (
                    <li key={r.href}>
                      <Link href={r.href} onClick={() => setOpen(false)} className="block py-2 text-xl font-light">{t(r.name)}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block border-b border-ink/10 py-4 text-3xl font-light"
              >
                {t(item.label)}
              </Link>
            ),
          )}
          <Link href={mainButton.href} onClick={() => setOpen(false)} className="btn mt-7 mb-10 h-13 w-full px-7">{t(mainButton.label)}</Link>
        </nav>
      )}
    </header>
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-40 hidden bg-ink/40 transition-opacity duration-300 xl:block ${menu ? "opacity-100" : "opacity-0"}`}
    />
    </>
  );
}
