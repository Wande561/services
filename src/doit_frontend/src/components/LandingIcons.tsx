type IconProps = { className?: string };

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/** A profile with a connection signal, not a generic user glyph. */
export function AccountsIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <circle cx="9.2" cy="7.8" r="3.1" />
    <path d="M4.2 19.2c.3-3.6 2.2-5.5 5-5.5s4.7 1.9 5 5.5" />
    <path d="M16.8 5.2a6.9 6.9 0 0 1 0 13.6" strokeDasharray="1.2 2.6" />
    <circle cx="18.9" cy="12" r="1.15" fill="currentColor" stroke="none" />
  </svg>;
}

/** A shopfront with an awning and a sign light, not a briefcase. */
export function ProvidersIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <path d="M5 9.9 6.4 4.9h11.2L19 9.9" />
    <path d="M5 9.9v9.2h14V9.9" />
    <path d="M8.2 19.1v-5.3h4.1v5.3" />
    <path d="M5 9.9c1.3 0 2.4 1 2.4 2.2 0-1.2 1-2.2 2.3-2.2s2.3 1 2.3 2.2c0-1.2 1-2.2 2.3-2.2s2.3 1 2.3 2.2c0-1.2 1-2.2 2.4-2.2" />
    <circle cx="17.3" cy="6.6" r="1.05" fill="currentColor" stroke="none" />
  </svg>;
}

/** A calendar with a folded corner and a clock hand. */
export function BookingsIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <path d="M5 5.5h10.6L20 9.9V19H5z" />
    <path d="M15.6 5.5v4.4H20" />
    <path d="M8 3v4M14 3v4M5 11h15" />
    <path d="M12 13.2v3.1l2.1 1.3" />
    <circle cx="12" cy="17.6" r="0.9" fill="currentColor" stroke="none" />
  </svg>;
}

/** Two interlocking conversations with a live connection dot. */
export function MessagingIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <path d="M4.2 6.5h9.2a3 3 0 0 1 3 3v3.2a3 3 0 0 1-3 3H8.4L5 18.4v-2.7a3 3 0 0 1-.8-2V9.5a3 3 0 0 1 3-3Z" />
    <path d="M11.8 15.6h5.8a3 3 0 0 0 3-3V9.4a3 3 0 0 0-3-3h-2.4" />
    <path d="M8 10.4h4.2M8 13h2.4" />
    <circle cx="18.6" cy="15.2" r="1.1" fill="currentColor" stroke="none" />
  </svg>;
}

/** A payment card with a deposit coin, not a generic credit-card glyph. */
export function PaymentsIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <rect x="3.8" y="6.4" width="16.4" height="11.2" rx="2.2" />
    <path d="M3.8 10.2h16.4" />
    <path d="M7 14.6h3.2" />
    <circle cx="16.2" cy="14.7" r="2.5" />
    <path d="M16.2 13v3.4M14.5 14.7h3.4" />
  </svg>;
}

/** A small hand-drawn connection check for the ecosystem rows. */
export function ConnectionCheckIcon() {
  return <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <circle cx="10" cy="10" r="7" />
    <path d="m6.8 10.1 2.1 2.1 4.4-4.6" />
    <circle cx="16.4" cy="3.6" r="1.1" fill="currentColor" stroke="none" />
  </svg>;
}
