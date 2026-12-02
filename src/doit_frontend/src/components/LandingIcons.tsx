type IconProps = { className?: string };

const base = {
  viewBox: '0 0 44 44',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/** Three small people/nodes above the scene. */
function NetworkNodes() {
  return <>
    <circle cx="15" cy="7.6" r="2" />
    <circle cx="22" cy="5.2" r="2" />
    <circle cx="29" cy="7.6" r="2" />
  </>;
}

/** A small exhibition/podium base with a soft ground line. */
function Plinth() {
  return <>
    <rect x="12.8" y="29" width="18.4" height="7" rx="1.6" />
    <path d="M16.6 32.6h10.8" />
    <path d="M10.2 39.1h23.6" strokeOpacity={0.45} strokeWidth={1.5} />
  </>;
}

/** A person behind a podium with a small network above. */
export function AccountsIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <NetworkNodes />
    <circle cx="22" cy="16.4" r="3.2" />
    <path d="M15.7 27.2c1-3.4 3.3-5.1 6.3-5.1s5.3 1.7 6.3 5.1" />
    <Plinth />
  </svg>;
}

/** A small shopfront on the podium. */
export function ProvidersIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <NetworkNodes />
    <path d="M14.8 22.4 16.2 17h11.6l1.4 5.4" />
    <path d="M14.8 22.4h14.4" />
    <path d="M16.6 22.4a1.8 1.8 0 0 0 3.6 0M20.2 22.4a1.8 1.8 0 0 0 3.6 0M23.8 22.4a1.8 1.8 0 0 0 3.6 0" />
    <path d="M15.4 22.4v6.6h13.2v-6.6" />
    <path d="M19.5 29v-4.2h4.2V29" />
    <Plinth />
  </svg>;
}

/** A calendar with a clock face, sitting on the podium. */
export function BookingsIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <NetworkNodes />
    <rect x="13.6" y="17" width="16.8" height="12" rx="1.6" />
    <path d="M13.6 21.2h16.8M17.4 14.6v4.4M26.6 14.6v4.4" />
    <circle cx="22" cy="25.1" r="2.5" />
    <path d="M22 23.8v1.6l1.2.7" />
    <Plinth />
  </svg>;
}

/** Two interlocking conversations above the podium. */
export function MessagingIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <NetworkNodes />
    <path d="M12.6 16.8h8.8a2 2 0 0 1 2 2v3.1a2 2 0 0 1-2 2h-4.2l-3 2.2v-2.2a2 2 0 0 1-1.6-2v-5.1Z" />
    <path d="M22.8 21.4h5.8a2 2 0 0 0 2-2v-3.1a2 2 0 0 0-2-2h-2.2" />
    <path d="M15.8 19.7h4.2M15.8 22.1h2.3" />
    <Plinth />
  </svg>;
}

/** A payment card with a deposit coin above the podium. */
export function PaymentsIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <NetworkNodes />
    <rect x="13" y="18" width="18" height="10.8" rx="2" />
    <path d="M13 21.5h18M16.8 25.5h3.4" />
    <circle cx="27.4" cy="25.3" r="2.5" />
    <path d="M27.4 23.8v3M25.9 25.3h3" />
    <Plinth />
  </svg>;
}

/** A hand-drawn connection check for the ecosystem rows. */
export function ConnectionCheckIcon() {
  return <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="10" cy="10" r="7" />
    <path d="m6.8 10.1 2.1 2.1 4.4-4.6" />
    <circle cx="16.4" cy="3.6" r="1.1" fill="currentColor" stroke="none" />
  </svg>;
}

/** A small assistant head on the podium, with a subtle antenna. */
export function AiAgentIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <NetworkNodes />
    <rect x="13.5" y="16.8" width="17" height="11" rx="3" />
    <path d="M22 16.8v-2.1" />
    <circle cx="22" cy="13.3" r="1" fill="currentColor" stroke="none" />
    <circle cx="18.7" cy="21.6" r="1" fill="currentColor" stroke="none" />
    <circle cx="25.3" cy="21.6" r="1" fill="currentColor" stroke="none" />
    <path d="M19 25c1.8 1.3 4.2 1.3 6 0" />
    <Plinth />
  </svg>;
}

/** A shield with a check, on the podium. */
export function VerificationIcon({ className }: IconProps) {
  return <svg {...base} className={className}>
    <NetworkNodes />
    <path d="M22 15.2 30 18v4.8c0 4-2.9 6.9-8 8.4-5.1-1.5-8-4.4-8-8.4V18l8-2.8Z" />
    <path d="m18.6 23 2.3 2.3 4.8-5" />
    <Plinth />
  </svg>;
}
