export default function LoadingScreen({ label = 'Loading…' }: { label?: string }) {
  return <main className="loading-screen" role="status" aria-live="polite">
    <div className="loading-screen__aura" aria-hidden="true" />
    <div className="loading-screen__brand" aria-label="Atlasveld">ATLAS<span>V</span>ELD</div>
    <div className="loading-screen__bar" aria-hidden="true"><span /></div>
    <p>{label}</p>
  </main>;
}
