import Link from "next/link";
/** Two evidence lines meeting at one point. */
export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 rounded font-semibold tracking-tight">
      <svg viewBox="0 0 26 22" width="26" height="22" aria-hidden fill="none" stroke="var(--color-accent)" strokeWidth="2.25" strokeLinecap="round">
        <path d="M2 4h4c5 0 6 7 12 7" /><path d="M2 18h4c5 0 6-7 12-7" strokeDasharray="3.5 4" /><circle cx="21" cy="11" r="3.25" fill="var(--color-accent)" />
      </svg>
      Career Signal
    </Link>
  );
}
