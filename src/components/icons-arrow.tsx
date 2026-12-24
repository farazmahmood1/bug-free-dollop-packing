export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`rtl:-scale-x-100 ${className ?? ""}`} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d="M1 19 19 1M2 1h17v17" />
    </svg>
  );
}
