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
      <img className="landing-showcase__image" src="/landing-laptop-wide-ai.png" alt="Laptop on a dark pedestal" />
      <div className="landing-showcase__shade" aria-hidden="true" />
      <div className="landing-showcase__content">
        <h2 id="landing-showcase-title">Local services, made simple.</h2>
        <p>Find the right person for the work you need done.</p>
        <Link to="/signin?role=client">Explore services</Link>
      </div>
    </div>
  </section>;
}
