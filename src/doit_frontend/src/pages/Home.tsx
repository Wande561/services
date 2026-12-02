import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronRight, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import { accountDestination, accountHome } from '../utils/accountRoutes';
import { ServiceCategoryEnum } from '../types';
import { categoryLabel } from '../utils/serviceUtils';
import { ServiceCategoryIcon } from '../components/ServiceCategoryIcon';
import { AccountsIcon, AiAgentIcon, BookingsIcon, ConnectionCheckIcon, MessagingIcon, PaymentsIcon, ProvidersIcon, VerificationIcon } from '../components/LandingIcons';

const steps = [
  { number: '01', title: 'Find a service', text: 'Browse services from providers in your area.' },
  { number: '02', title: 'Request a quote', text: 'Request a quotation, share the details and chat directly with your provider.' },
  { number: '03', title: 'Arrange your booking', text: 'Agree on a time and confirm your booking.' },
];
const connectionDots = [
  { key: 'upper-left', motion: 'up-left', className: 'landing-connections__dot--teal', style: { top: '21.1%', left: '15%' } },
  { key: 'upper-right', motion: 'up-right', className: 'landing-connections__dot--amber', style: { top: '21.1%', left: '85%' } },
  { key: 'mid-left', motion: 'left', className: 'landing-connections__dot--magenta', style: { top: '50%', left: '12%' } },
  { key: 'lower-left', motion: 'down-left', className: 'landing-connections__dot--blue', style: { top: '64.5%', left: '15%' } },
  { key: 'lower-right', motion: 'down-right', className: 'landing-connections__dot--green', style: { top: '64.5%', left: '85%' } },
];

const landingCategoryReplacements: Partial<Record<ServiceCategoryEnum, string>> = {
  [ServiceCategoryEnum.Tutoring]: 'Moving',
  [ServiceCategoryEnum.Construction]: 'Painting',
  [ServiceCategoryEnum.Other]: 'Barber',
};
export default function Home() {
  const { currentUser, isLoading } = useAuth();
  const [openMenu, setOpenMenu] = useState<'services' | 'providers' | 'learn' | null>(null);
  const [landingRole, setLandingRole] = useState<'client' | 'provider'>('client');
  const [howAudience, setHowAudience] = useState<'hiring' | 'work'>('work');
  const [category, setCategory] = useState<ServiceCategoryEnum>(ServiceCategoryEnum.Plumbing);
  const [pendingQuote] = useState(() => sessionStorage.getItem('pendingQuote'));
  const offerButton = useRef<HTMLButtonElement>(null);
  const getStartedButton = useRef<HTMLAnchorElement>(null);
  const photoContainer = useRef<HTMLDivElement>(null);
  useEffect(() => { if (currentUser && pendingQuote) sessionStorage.removeItem('pendingQuote'); }, [currentUser, pendingQuote]);
  useEffect(() => {
    const container = photoContainer.current;
    const offer = offerButton.current;
    const getStarted = getStartedButton.current;
    if (!container || !offer || !getStarted) return;
    const alignPhoto = () => {
      if (window.innerWidth <= 760) {
        container.style.removeProperty('--photo-left');
        container.style.removeProperty('--photo-right');
        return;
      }
      const bounds = container.getBoundingClientRect();
      container.style.setProperty('--photo-left', `${Math.max(0, offer.getBoundingClientRect().left - bounds.left)}px`);
      container.style.setProperty('--photo-right', `${Math.max(0, bounds.right - getStarted.getBoundingClientRect().right)}px`);
    };
    alignPhoto();
    const observer = new ResizeObserver(alignPhoto);
    observer.observe(container);
    observer.observe(offer);
    observer.observe(getStarted);
    window.addEventListener('resize', alignPhoto);
    document.fonts.ready.then(alignPhoto);
    return () => { observer.disconnect(); window.removeEventListener('resize', alignPhoto); };
  }, [isLoading, currentUser]);
  if (isLoading) return <main className="landing-loading" role="status">Loading ATLASVELD…</main>;
  if (currentUser) return <Navigate to={currentUser.isVerificationAdmin && currentUser.profile ? '/admin' : pendingQuote ? accountDestination(currentUser.profile?.role, new URLSearchParams(pendingQuote)) : accountHome(currentUser.profile?.role)} replace />;
  return <div className="landing-page"><header className="landing-nav"><nav aria-label="Welcome navigation" className="landing-nav__links" onKeyDown={event => { if (event.key === 'Escape') setOpenMenu(null); }}>
        <div className="landing-menu-buttons">{([{ id: 'services', label: 'Find services' }, { id: 'providers', label: 'Offer services' }, { id: 'learn', label: 'How it works' }] as const).map(item => <button ref={item.id === 'providers' ? offerButton : undefined} key={item.id} type="button" className="landing-menu-trigger" aria-expanded={openMenu === item.id} aria-controls={`landing-menu-${item.id}`} onClick={() => setOpenMenu(openMenu === item.id ? null : item.id)}>{item.label}<ChevronDown size={14} aria-hidden="true" /></button>)}</div>
        <Link to="/" className="landing-nav__brand"><span>ATLASVELD</span></Link><div className="landing-nav__actions"><Link to="/signin" className="landing-nav__signin">Sign in</Link><Link ref={getStartedButton} to="/signin?role=client" className="landing-nav__join">Get started <ArrowRight size={15} aria-hidden="true" /></Link><Link to="/complaints" className="landing-nav__support">Help &amp; support</Link></div>
        {openMenu && <div id={`landing-menu-${openMenu}`} className="landing-mega">
          {openMenu === 'services' ? <><div className="landing-mega__categories"><p>CATEGORIES</p>{Object.values(ServiceCategoryEnum).map(item => <button key={item} type="button" className={category === item ? 'is-selected' : ''} onMouseEnter={() => setCategory(item)} onFocus={() => setCategory(item)} onClick={() => setCategory(item)} aria-pressed={category === item}>{categoryLabel(item)}<ChevronRight size={15} aria-hidden="true" /></button>)}</div><div className="landing-mega__content"><p>FIND A SERVICE</p><h2>{categoryLabel(category)}</h2><span>Browse providers and request a quote.</span><Link to={`/signin?${new URLSearchParams({ role: 'client', category })}`}>Browse {categoryLabel(category)} <ArrowUpRight size={15} aria-hidden="true" /></Link><Link to="/signin?role=client">Browse all services <ArrowRight size={15} aria-hidden="true" /></Link></div></> : openMenu === 'providers' ? <><div className="landing-mega__intro"><p>FOR PROVIDERS</p><h2>Offer your services</h2><span>List your services and respond to client requests.</span></div><div className="landing-mega__content"><p>GET STARTED</p><Link to="/signin?role=provider">Create a provider account <ArrowUpRight size={15} aria-hidden="true" /></Link><Link to="/signin">Sign in to your account <ArrowRight size={15} aria-hidden="true" /></Link></div></> : <><div className="landing-mega__intro"><p>ABOUT ATLASVELD</p><h2>Find and offer services</h2><span>Browse services, request quotes and manage bookings.</span></div><div className="landing-mega__content"><p>LEARN MORE</p><a href="#how-title" onClick={() => setOpenMenu(null)}>How to book a service <ArrowRight size={15} aria-hidden="true" /></a><a href="#providers" onClick={() => setOpenMenu(null)}>For service providers <ArrowRight size={15} aria-hidden="true" /></a></div></>}
        </div>}
      </nav></header><main className="landing-wrap">
    <section className="landing-hero">
      <div className="landing-hero__copy"><div className="landing-actions"><div className="landing-role-toggle" role="group" aria-label="Choose how to use ATLASVELD"><button type="button" aria-pressed={landingRole === 'client'} onClick={() => setLandingRole('client')}>Find a service</button><button type="button" aria-pressed={landingRole === 'provider'} onClick={() => setLandingRole('provider')}>Offer your services</button></div></div><h1 className="landing-hero__headline">The right person is<br />already nearby.</h1><p className="landing-lead">{landingRole === 'client' ? <><span className="landing-inline-brand">ATLASVELD</span> helps you find them before your weekend disappears.</> : <><span className="landing-inline-brand">ATLASVELD</span> puts your work in front of the people nearby who need it.</>}</p></div>

    </section>
    <div className="landing-photo" ref={photoContainer}><img src="/landing-handshake.jpg" alt="A handshake through a laptop" /></div>
    <section className="landing-categories" aria-label="Service categories">{Object.values(ServiceCategoryEnum).map(item => { const replacement = landingCategoryReplacements[item]; const params = new URLSearchParams({ role: 'client' }); params.set(replacement ? 'search' : 'category', replacement ?? item); return <Link key={item} className="landing-category" to={`/signin?${params}`}><ServiceCategoryIcon category={item} /><span>{replacement ?? categoryLabel(item)}</span></Link>; })}</section>
    <section className="landing-connections" aria-label="Find and connect with service providers">
      <div className="landing-connections__services">{[{ icon: AccountsIcon, title: 'Customer accounts', description: 'User profiles', tone: 'purple' }, { icon: ProvidersIcon, title: 'Service providers', description: 'Provider network', tone: 'blue' }, { icon: BookingsIcon, title: 'Bookings', description: 'Appointment management', tone: 'teal' }, { icon: MessagingIcon, title: 'Messaging', description: 'Customer-provider communication', tone: 'pink' }, { icon: PaymentsIcon, title: 'Payments', description: 'Deposit processing', tone: 'yellow' }].map(({ icon: Icon, title, description, tone }) => <div key={title} className={`landing-connections__service landing-connections__service--${tone}`}><Icon /><span className="landing-connections__service-copy"><strong>{title}</strong><small>{description}</small></span><ConnectionCheckIcon /></div>)}</div>
      <div className="landing-connections__middle" aria-hidden="true"><svg viewBox="0 0 200 400" preserveAspectRatio="none"><path d="M0 35 100 200 0 117M0 200h200M0 283 100 200 0 365M200 35 100 200 200 117M200 283 100 200 200 365" /></svg>{connectionDots.map(dot => <span key={dot.key} className={`landing-connections__dot ${dot.className}`} style={dot.style} data-motion={dot.motion} />)}<div className="landing-connections__mark"><img src="/atlasveld-mark-black.png" alt="" /></div></div>
      <div className="landing-connections__panel"><h2 className="landing-connections__panel-title"><span className="landing-connections__panel-brand">ATLASVELD</span><span className="landing-connections__panel-word">ECOSYSTEM</span></h2><div className="landing-connections__features">{[{ icon: MessagingIcon, title: 'Customer Support', text: 'Help when you need it.', tone: 'red' }, { icon: AccountsIcon, title: 'Community', text: 'Local clients and providers.', tone: 'terracotta' }, { icon: AiAgentIcon, title: 'AI Agent', text: 'Smarter assistance.', tone: 'lime' }, { icon: VerificationIcon, title: 'Verification', text: 'Trusted accounts and badges.', tone: 'plum' }].map(({ icon: Icon, title, text, tone }) => <div key={title} className={`landing-connections__feature landing-connections__feature--${tone}`}><Icon /><h3>{title}</h3><p>{text}</p></div>)}</div></div>
    </section>
    <div className="landing-how__switch-row"><div className="landing-how__switch" role="group" aria-label="Choose how to use ATLASVELD"><button type="button" aria-pressed={howAudience === 'hiring'} onClick={() => setHowAudience('hiring')}>For hiring</button><button type="button" aria-pressed={howAudience === 'work'} onClick={() => setHowAudience('work')}>For finding work</button></div></div>
    <section className="landing-how" aria-labelledby="how-title"><div className="landing-how__content"><p className="landing-eyebrow">HOW IT WORKS</p><h2 id="how-title">How to book a service</h2><p className="landing-how__intro">Browse services, request a quote and agree on a booking.</p><ul className="landing-how__list">{steps.map(({ number, title, text }) => <li key={number}><span className="landing-how__check"><Check size={13} strokeWidth={3} aria-hidden="true" /></span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ul><Link className="landing-how__cta" to="/signin?role=client">Get started <ArrowRight size={15} aria-hidden="true" /></Link></div><figure className="landing-how__media"><img src="/how-service-panels.jpg" alt="" /><figcaption><strong>Trusted local providers</strong><span>Verified profiles and reviews</span></figcaption></figure></section>
    <section id="providers" className="landing-provider"><div className="landing-provider__icon"><Users size={27} /></div><div><p className="landing-eyebrow">FOR SERVICE PROVIDERS</p><h2>Offer your services<br /><em>to local clients.</em></h2><p>List your services, respond to requests and manage bookings.</p></div><Link className="landing-primary" to="/signin?role=provider">Join as a provider <ArrowUpRight size={17} /></Link></section>
    <section className="landing-end"><p className="landing-eyebrow">GET STARTED</p><h2>Find the service you need.</h2><p>Create an account to browse services and request quotes.</p><Link className="landing-primary" to="/signin?role=client">Get started <ArrowRight size={17} /></Link></section>
  </main><footer className="landing-footer"><span>ATLASVELD</span><p>Find and offer local services.</p><a href="#how-title">How it works <ArrowUpRight size={14} /></a></footer></div>;
}
