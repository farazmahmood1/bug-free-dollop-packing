type Props = { className?: string };

export function WhatsAppIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
      <path d="M3 21l1.4-4.6A9 9 0 1 1 7.8 19.8z" />
      <path d="M9 7.5c-1.4.8-1 3 1.2 5.3s4.6 2.6 5.3 1.2l-2-1.3-1 .9c-1-.4-1.7-1.2-2.2-2.2l.9-1z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-1.6 19.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.2c-1.2 0-1.6.8-1.6 1.5V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 12 2z" />
    </svg>
  );
}

export function InstagramIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedInIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M3 3h18v18H3zM6 10v8h2.7v-8zM7.3 5.8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM10.5 10v8h2.7v-4.2c0-2.2 2.3-2 2.3 0V18H18v-5c0-3.7-3.5-3.8-4.8-1.8V10z" fillRule="evenodd" />
    </svg>
  );
}
