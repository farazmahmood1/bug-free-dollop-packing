import { useEffect, useRef, useState } from "react";

/** Lists run from right to left in Urdu, and there the browser counts scrolling below zero. */
const way = (el: HTMLElement) => (getComputedStyle(el).direction === "rtl" ? -1 : 1);
const scrolled = (el: HTMLElement) => Math.abs(el.scrollLeft);
const offsets = (el: HTMLElement) => {
  const start = way(el) > 0 ? (i: HTMLElement) => i.offsetLeft : (i: HTMLElement) => -i.offsetLeft - i.offsetWidth;
  const items = [...el.children] as HTMLElement[];
  return items.map((i) => start(i) - start(items[0]));
};

/** Tracks which item of a sideways-scrolling list is at the front, and moves between items. */
export function useRail<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [index, setIndex] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const end = scrolled(el) >= el.scrollWidth - el.clientWidth - 4;
      const at = offsets(el);
      const front = at.findLastIndex((x) => x <= scrolled(el) + 40);
      setAtEnd(end);
      setIndex(end ? at.length - 1 : Math.max(0, front));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const size = new ResizeObserver(update);
    size.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      size.disconnect();
    };
  }, []);

  const goTo = (i: number) => {
    const el = ref.current;
    if (el) el.scrollTo({ left: way(el) * offsets(el)[i], behavior: "smooth" });
  };

  /** Moves by position, not by index, because the last few items can share one stopping point. */
  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const at = offsets(el);
    const next = dir > 0 ? at.findIndex((x) => x > scrolled(el) + 8) : at.findLastIndex((x) => x < scrolled(el) - 8);
    if (next >= 0) goTo(next);
  };

  return { ref, index, atEnd, goTo, move };
}
