import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ServiceCategoryEnum } from '../types';

const services = [
  { name: 'Plumbing', category: ServiceCategoryEnum.Plumbing, image: '/landing-plumbing.jpg', description: 'Find local help for repairs, installations and plumbing work.' },
  { name: 'Hair Styling', category: ServiceCategoryEnum.HairStyling, image: '/landing-hairstyling.jpg', description: 'Connect with hair stylists for the look you have in mind.' },
  { name: 'House Cleaning', category: ServiceCategoryEnum.HouseCleaning, image: '/landing-house-cleaning.jpg', description: 'Find a helping hand to keep your home clean and cared for.' },
  { name: 'Electrical', category: ServiceCategoryEnum.Electrical, image: '/landing-electrical.jpg', description: 'Find local professionals for electrical work around your home.' },
  { name: 'Gardening', category: ServiceCategoryEnum.Gardening, image: '/landing-gardening.jpg', description: 'Connect with people who can help care for your outdoor space.' },
];

export default function ServiceStory() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const element = section.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -bounds.top / Math.max(1, bounds.height - window.innerHeight)));
      const position = progress * (services.length - 1);
      element.style.setProperty('--story-position', String(position));
      setActive(Math.min(services.length - 1, Math.round(position)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); if (frame) cancelAnimationFrame(frame); };
  }, []);
  const service = services[active];
  return <>
    <section className="service-story-opening" aria-label="We do"><span>WE DO</span></section>
    <section ref={section} className="service-story" aria-label="Explore services">
      <div className="service-story__stage">
        <div className="service-story__titles" aria-hidden="true">{services.map((item, index) => <span key={item.name} className={index === active ? 'is-active' : ''} style={{ '--story-index': index } as CSSProperties}>{item.name}</span>)}</div>
        <p className="service-story__description">{service.description}</p>
        <Link className="service-story__image-window" to={`/signin?${new URLSearchParams({ role: 'client', category: service.category })}`} aria-label={`Explore ${service.name}`}>
          <span className="service-story__image-track">{services.map(item => <img key={item.name} src={item.image} alt="" />)}</span>
        </Link>
        <span className="service-story__counter" aria-hidden="true"><span>{String(active + 1).padStart(2, '0')} &nbsp; | &nbsp; 05</span></span>
        <div className="service-story__accessible">{services.map(item => <Link key={item.name} to={`/signin?${new URLSearchParams({ role: 'client', category: item.category })}`}>{item.name}</Link>)}</div>
      </div>
    </section>
  </>;
}
