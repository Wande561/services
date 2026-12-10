import { useEffect, useRef } from 'react';

/** The artwork is a temporary placeholder and can be replaced independently. */
export default function ImmersiveIntro() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / distance));
      element.style.setProperty('--world-progress', String(progress));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);

  return <section ref={section} className="immersive-intro" aria-labelledby="immersive-title">
    <div className="immersive-intro__stage">
      <div className="immersive-intro__architecture" aria-hidden="true"><span /><span /><span /><span /><span /></div>
      <div className="immersive-intro__art" aria-hidden="true">
        <img className="immersive-intro__object immersive-intro__object--drill" src="/immersive-ai-drill.webp" alt="" decoding="async" />
        <img className="immersive-intro__object immersive-intro__object--scissors" src="/immersive-ai-scissors.webp" alt="" decoding="async" />
        <img className="immersive-intro__object immersive-intro__object--plant" src="/immersive-ai-plant.webp" alt="" decoding="async" />
        <img className="immersive-intro__object immersive-intro__object--paint" src="/immersive-ai-paint.webp" alt="" decoding="async" />
      </div>
      <div className="immersive-intro__copy"><h2 id="immersive-title">Feel at home.<br />Beautifully.</h2><p>YOUR WORLD OF LOCAL SERVICES</p></div>
      <span className="immersive-intro__hint" aria-hidden="true">SCROLL TO EXPLORE <span>↓</span></span>
    </div>
  </section>;
}
