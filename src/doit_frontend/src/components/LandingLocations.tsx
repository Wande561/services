import { useEffect, useRef } from 'react';

const locations = [
  { name: 'Durban', x: 26, y: 29 },
  { name: 'Sandton', x: 55, y: 17 },
  { name: 'Johannesburg', x: 76, y: 29 },
  { name: 'Pretoria', x: 84, y: 46 },
  { name: 'Cape Town', x: 18, y: 64 },
  { name: 'Gqeberha', x: 39, y: 78 },
  { name: 'Bloemfontein', x: 68, y: 72 },
];

export default function LandingLocations() {
  const section = useRef<HTMLElement>(null);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    const element = section.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const stage = element.querySelector<HTMLElement>('.landing-locations__stage');
      const stageHeight = stage?.offsetHeight ?? window.innerHeight;
      const stageTop = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
      const progress = Math.max(0, Math.min(1, (stageTop - rect.top) / Math.max(1, rect.height - stageHeight)));
      element.style.setProperty('--locations-progress', String(progress));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  return <section ref={section} className="landing-locations" aria-labelledby="landing-locations-title">
    <div className="landing-locations__stage">
    <div className="landing-locations__headline" id="landing-locations-title"><span>Connecting</span><span>South Africa</span></div>
    <div className="landing-locations__globe" aria-hidden="true">
      <svg className="landing-locations__sphere" viewBox="0 0 800 400" aria-hidden="true">
        <ellipse cx="400" cy="200" rx="385" ry="190" />
        {[110, 220, 325].map((radius, index) => <ellipse key={index} className="landing-locations__ring" cx="400" cy="200" rx={radius} ry="190">
          {!reducedMotion && <animate attributeName="rx" values="12;375;12" dur="8s" begin={`${-index * 2.66}s`} repeatCount="indefinite" />}
        </ellipse>)}
      </svg>
      <div className="landing-locations__orbit"><svg className="landing-locations__connections" viewBox="0 0 100 100" preserveAspectRatio="none">
        {locations.map(location => <line key={location.name} x1="50" y1="50" x2={location.x} y2={location.y} />)}
        <circle cx="50" cy="50" r=".45" />
      </svg>
      {locations.map(location => <span key={location.name} className="landing-locations__place" style={{ left: `${location.x}%`, top: `${location.y}%` }}><span>{location.name}</span></span>)}
      </div>
    </div>
    <span className="sr-only">Durban, Sandton, Johannesburg, Pretoria, Cape Town, Gqeberha and Bloemfontein.</span>
    </div>
  </section>;
}
