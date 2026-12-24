const paths = {
  options: "M7 4v7M7 15v5M17 4v3M17 11v9M4.5 11h5v4h-5zM14.5 7h5v4h-5z",
  logo: "M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5c0 3-2 6.5-9 11.5z",
  templates: "M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L3.4 9.800l6-.7z",
  text: "M5 7V4.500h14V7M12 4.500v15M9 19.500h6",
  background: "M4 4h16v16H4zM4 12L12 4M4 20L20 4M12 20l8-8",
  shapes: "M12 3l4.500 7.500h-9zM4 14h6.500v6.500H4zM20.500 17.200a3.300 3.300 0 1 1-6.600 0 3.300 3.300 0 1 1 6.600 0z",
  upload: "M12 15V4M8 8l4-4 4 4M4 15v5h16v-5",
  add: "M12 5v14M5 12h14",
  copy: "M9 9h11v11H9zM15 9V4H4v11h5",
  trash: "M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5",
  undo: "M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3",
  redo: "M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3",
  left: "M4 6h16M4 12h10M4 18h13",
  center: "M4 6h16M7 12h10M5.500 18h13",
  right: "M4 6h16M10 12h10M7 18h13",
  forward: "M12 19V5M6 11l6-6 6 6",
  back: "M12 5v14M6 13l6 6 6-6",
  middle: "M12 3v18M3 12h18M8 8h8v8H8z",
} as const;
export type IconName = keyof typeof paths;
export const Icon = ({ name, className = "size-5" }: { name: IconName; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={paths[name]} /></svg>
);
