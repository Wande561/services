import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

export default function LandingShowcase() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = section.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight * .8)));
      element.style.setProperty('--showcase-progress', String(progress));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);

  return <section ref={section} className="landing-showcase" aria-labelledby="landing-showcase-title">
    <div className="landing-showcase__stage">
      <img className="landing-showcase__image" src="/landing-laptop-wide-ai.webp" alt="Laptop on a dark pedestal" loading="lazy" decoding="async" />
      <div className="landing-showcase__shade" aria-hidden="true" />
      <div className="landing-showcase__content">
        <h1 id="landing-showcase-title">The right person is<br />already nearby.</h1>
        <p><span className="atlas-wordmark">ATLAS<span className="atlas-wordmark__v">V</span>ELD</span> helps you find them before your weekend disappears.</p>
        <Link to="/signin?role=client">Explore services</Link>
      </div>
    </div>
  </section>;
}
