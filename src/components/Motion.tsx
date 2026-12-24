"use client";

import type Lenis from "lenis";
import { usePath } from "@/components/Lang";
import { useEffect, useLayoutEffect, useRef } from "react";

const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Part = { el: Element; from: Keyframe; to?: Keyframe; delay?: number; duration?: number };

/** What each data-reveal value does. An effect without `to` ends at the element's own style. */
const effects: Record<string, (el: Element) => Part[]> = {
  words: (el) => [...el.querySelectorAll(".word > span")].map((w, i) => ({ el: w, from: { translate: "0 130%" }, delay: i * 35 })),
  up: (el) => [{ el, from: { opacity: 0, translate: "0 2.5rem" } }],
  card: (el) => [{ el, from: { translate: "0 5rem", rotate: "2deg" } }],
  pop: (el) => [{ el, from: { opacity: 0, scale: 0.8, rotate: "-8deg" }, duration: 1600 }],
  photo: (el) => [
    { el, from: { clipPath: "inset(14% 8% round 1.5rem)" }, to: { clipPath: `inset(0% 0% round ${getComputedStyle(el).borderRadius})` }, duration: 1500 },
    ...[...el.querySelectorAll(":scope > img")].map((img) => ({ el: img, from: { scale: 1.35 }, duration: 1800 })),
  ],
  // The item inside each <li> moves, not the <li>, so the snap points stay where they are.
  rail: (el) => [...el.querySelectorAll(":scope > li > *")].map((c, i) => ({ el: c, from: { translate: "7rem 0", rotate: "2deg" }, delay: Math.min(i, 6) * 70 })),
};

/**
 * Smooth scrolling, and the movement of anything marked data-reveal="..." as it comes into view.
 * Waiting elements are held by a paused animation, so without JavaScript everything is simply visible.
 * Does nothing for visitors who ask for reduced motion.
 */
export function Motion() {
  const path = usePath();
  const lastPath = useRef(path);
  const arrived = useRef(-Infinity);
  const lenis = useRef<Lenis | null>(null);
  const done = useRef(new WeakSet<Element>());

  // A new page: drop leftover scroll speed and fade the page in.
  useLayoutEffect(() => {
    if (lastPath.current === path) return;
    lastPath.current = path;
    arrived.current = performance.now();
    lenis.current?.stop();
    lenis.current?.start();
    if (calm()) return;
    for (const main of document.querySelectorAll("main")) {
      if (main.checkVisibility()) main.animate({ opacity: [0, 1] }, { duration: 500, easing: "ease-out" });
    }
  }, [path]);

  useLayoutEffect(() => {
    if (calm()) return;
    const waiting = new Map<Element, Animation[]>();

    const play = (el: Element, wait = 0) => {
      for (const a of waiting.get(el) ?? []) {
        const delay = Number(a.effect?.getTiming().delay ?? 0);
        a.effect?.updateTiming({ delay: delay + wait });
        a.play();
      }
      waiting.delete(el);
      done.current.add(el);
      seen.unobserve(el);
    };

    const seen = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          play(e.target, Math.min(n, 6) * 70);
          if (e.boundingClientRect.bottom > 0) n++;
        }
      },
      // The large top margin counts everything above the screen as seen, for example after a jump to the end.
      { rootMargin: "1000000px 0px -6% 0px" },
    );

    const add = (el: Element) => {
      if (waiting.has(el) || done.current.has(el)) return;
      const box = el.getBoundingClientRect();
      const visible = box.height > 0 && box.top < window.innerHeight;
      // Already on screen, and not because of a page change: hiding it now would make it blink.
      if (visible && performance.now() - arrived.current > 1000) {
        done.current.add(el);
        return;
      }
      const parts = effects[el.getAttribute("data-reveal")!]?.(el) ?? [];
      waiting.set(
        el,
        parts.map((p) => {
          const a = p.el.animate(p.to ? [p.from, p.to] : [{ ...p.from, offset: 0 }], {
            duration: p.duration ?? 1200,
            delay: p.delay ?? 0,
            easing: ease,
            fill: "backwards",
          });
          a.pause();
          return a;
        }),
      );
      seen.observe(el);
    };
    const scan = (node: Element) => {
      if (node.hasAttribute("data-reveal")) add(node);
      node.querySelectorAll("[data-reveal]").forEach(add);
    };

    scan(document.body);
    const added = new MutationObserver((records) => {
      for (const r of records) for (const n of r.addedNodes) if (n instanceof Element && n.isConnected) scan(n);
      for (const el of waiting.keys()) {
        if (el.isConnected) continue;
        seen.unobserve(el);
        waiting.delete(el);
      }
    });
    added.observe(document.body, { childList: true, subtree: true });

    const showAll = () => [...waiting].forEach(([el, list]) => {
      list.forEach((a) => a.cancel());
      waiting.delete(el);
      done.current.add(el);
    });
    window.addEventListener("beforeprint", showAll);

    return () => {
      seen.disconnect();
      added.disconnect();
      window.removeEventListener("beforeprint", showAll);
      waiting.forEach((list) => list.forEach((a) => a.cancel()));
    };
  }, []);

  useEffect(() => {
    // Phones and tablets already scroll smoothly by themselves.
    if (calm() || !window.matchMedia("(any-pointer: fine)").matches) return;
    let gone = false;

    import("lenis").then(({ default: Lenis }) => {
      if (gone) return;
      lenis.current = new Lenis({
        autoRaf: true,
        allowNestedScroll: true, // menus, filters and text boxes keep their own scrolling
        duration: 1.1,
        easing: (t) => 1 - (1 - t) ** 5,
      });
    });

    // Links to a place on the same page glide there. Runs before Next.js, which would jump.
    // Keyboard presses (detail 0) keep the normal jump, because that also moves the focus.
    const onClick = (e: MouseEvent) => {
      if (!lenis.current || e.detail === 0 || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.("a");
      if (!link || link.target || link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
      const top = link.getAttribute("href") === "#";
      const place = top ? 0 : link.hash && document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!top && !place) return;
      e.preventDefault();
      if (!top && link.hash !== location.hash) history.pushState(null, "", link.hash);
      lenis.current.scrollTo(place as 0 | HTMLElement, { duration: 1.6 });
    };
    window.addEventListener("click", onClick, true);

    return () => {
      gone = true;
      window.removeEventListener("click", onClick, true);
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  return null;
}
