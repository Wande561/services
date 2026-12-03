import { ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, ChevronRight, Facebook, FileText, Instagram, Linkedin, MapPin, Search, Youtube } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import { accountDestination, accountHome } from '../utils/accountRoutes';
import { ServiceCategoryEnum } from '../types';
import { categoryLabel } from '../utils/serviceUtils';
import { ServiceCategoryIcon } from '../components/ServiceCategoryIcon';
import { AccountsIcon, AiAgentIcon, BookingsIcon, ConnectionCheckIcon, MessagingIcon, PaymentsIcon, ProvidersIcon, VerificationIcon } from '../components/LandingIcons';

const steps = [
  { number: '01', title: 'Say what you need.' },
  { number: '02', title: 'Compare real quotes: no chasing, no guessing.' },
  { number: '03', title: 'Book it and get on with your day.' },
];
const providerSteps = [
  { number: '01', title: 'Show what you do: your profile does the talking.' },
  { number: '02', title: 'Get requests that fit: jobs near you, in your skills.' },
  { number: '03', title: 'Do great work, collect reviews: your reputation grows with every job.' },
];
const bookingStatuses = [
  { icon: FileText, label: 'Request sent', pill: 'Sent', tone: 'green' },
  { icon: Search, label: 'Quotes received', pill: '3 new', tone: 'teal' },
  { icon: CalendarDays, label: 'Booking confirmed', pill: 'Booked', tone: 'green' },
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
  const [howAudience, setHowAudience] = useState<'hiring' | 'work'>('hiring');
  const [activeBookingStatus, setActiveBookingStatus] = useState(0);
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
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setActiveBookingStatus(step => (step + 1) % bookingStatuses.length), 2600);
    return () => window.clearInterval(timer);
  }, []);
  if (isLoading) return <main className="landing-loading" role="status">Loading ATLASVELD…</main>;
  if (currentUser) return <Navigate to={currentUser.isVerificationAdmin && currentUser.profile ? '/admin' : pendingQuote ? accountDestination(currentUser.profile?.role, new URLSearchParams(pendingQuote)) : accountHome(currentUser.profile?.role)} replace />;
  return <div className="landing-page"><header className="landing-nav"><nav aria-label="Welcome navigation" className="landing-nav__links" onKeyDown={event => { if (event.key === 'Escape') setOpenMenu(null); }}>
        <div className="landing-menu-buttons">{([{ id: 'services', label: 'Find services' }, { id: 'providers', label: 'Offer services' }, { id: 'learn', label: 'How it works' }] as const).map(item => <button ref={item.id === 'providers' ? offerButton : undefined} key={item.id} type="button" className="landing-menu-trigger" aria-expanded={openMenu === item.id} aria-controls={`landing-menu-${item.id}`} onClick={() => setOpenMenu(openMenu === item.id ? null : item.id)}>{item.label}<ChevronDown size={14} aria-hidden="true" /></button>)}</div>
        <Link to="/" className="landing-nav__brand"><span>ATLASVELD</span></Link><div className="landing-nav__actions"><Link to="/signin" className="landing-nav__signin">Sign in</Link><Link ref={getStartedButton} to="/signin?role=client" className="landing-nav__join">Get started <ArrowRight size={15} aria-hidden="true" /></Link><Link to="/complaints" className="landing-nav__support">Help &amp; support</Link></div>
        {openMenu && <div id={`landing-menu-${openMenu}`} className="landing-mega">
          {openMenu === 'services' ? <><div className="landing-mega__categories"><p>CATEGORIES</p>{Object.values(ServiceCategoryEnum).map(item => <button key={item} type="button" className={category === item ? 'is-selected' : ''} onMouseEnter={() => setCategory(item)} onFocus={() => setCategory(item)} onClick={() => setCategory(item)} aria-pressed={category === item}>{categoryLabel(item)}<ChevronRight size={15} aria-hidden="true" /></button>)}</div><div className="landing-mega__content"><p>FIND A SERVICE</p><h2>{categoryLabel(category)}</h2><span>Browse providers and request a quote.</span><Link to={`/signin?${new URLSearchParams({ role: 'client', category })}`}>Browse {categoryLabel(category)} <ArrowUpRight size={15} aria-hidden="true" /></Link><Link to="/signin?role=client">Browse all services <ArrowRight size={15} aria-hidden="true" /></Link></div></> : openMenu === 'providers' ? <><div className="landing-mega__intro"><p>FOR PROVIDERS</p><h2>Offer your services</h2><span>List your services and respond to client requests.</span></div><div className="landing-mega__content"><p>GET STARTED</p><Link to="/signin?role=provider">Create a provider account <ArrowUpRight size={15} aria-hidden="true" /></Link><Link to="/signin">Sign in to your account <ArrowRight size={15} aria-hidden="true" /></Link></div></> : <><div className="landing-mega__intro"><p>ABOUT ATLASVELD</p><h2>Find and offer services</h2><span>Browse services, request quotes and manage bookings.</span></div><div className="landing-mega__content"><p>LEARN MORE</p><a href="#how-title" onClick={() => setOpenMenu(null)}>How to book a service <ArrowRight size={15} aria-hidden="true" /></a><a href="#how-title" onClick={() => { setHowAudience('work'); setOpenMenu(null); }}>For service providers <ArrowRight size={15} aria-hidden="true" /></a></div></>}
        </div>}
      </nav></header><main className="landing-wrap">
    <section className="landing-hero">
      <div className="landing-hero__copy"><div className="landing-actions"><div className="landing-role-toggle" role="group" aria-label="Choose how to use ATLASVELD"><button type="button" aria-pressed={landingRole === 'client'} onClick={() => setLandingRole('client')}>Find a service</button><button type="button" aria-pressed={landingRole === 'provider'} onClick={() => setLandingRole('provider')}>Offer your services</button></div></div><h1 className="landing-hero__headline">The right person is<br />already nearby.</h1><p className="landing-lead">{landingRole === 'client' ? <><span className="landing-inline-brand">ATLASVELD</span> helps you find them before your weekend disappears.</> : <><span className="landing-inline-brand">ATLASVELD</span> puts your work in front of the people nearby who need it.</>}</p></div>

    </section>
    <div className="landing-photo" ref={photoContainer}><img src="/landing-handshake.jpg" alt="A handshake through a laptop" /></div>
    <section className="landing-categories" aria-label="Service categories">{Object.values(ServiceCategoryEnum).map(item => { const replacement = landingCategoryReplacements[item]; const params = new URLSearchParams({ role: 'client' }); params.set(replacement ? 'search' : 'category', replacement ?? item); return <Link key={item} className="landing-category" to={`/signin?${params}`}><ServiceCategoryIcon category={item} /><span>{replacement ?? categoryLabel(item)}</span></Link>; })}</section>
    <div className="landing-how__switch-row"><div className="landing-how__switch" role="group" aria-label="Choose how to use ATLASVELD"><button type="button" aria-pressed={howAudience === 'hiring'} onClick={() => setHowAudience('hiring')}>Become a Client</button><button type="button" aria-pressed={howAudience === 'work'} onClick={() => setHowAudience('work')}>Become an Atlas</button></div></div>
    <section className="landing-how" aria-labelledby="how-title"><div className="landing-how__content"><h2 id="how-title">How it works</h2><ul className="landing-how__list">{(howAudience === 'hiring' ? steps : providerSteps).map(({ number, title }) => <li key={number}><span className="landing-how__check" aria-hidden="true">{Number(number)}</span><div><h3>{title}</h3></div></li>)}</ul><Link className="landing-how__cta" to={`/signin?role=${howAudience === 'hiring' ? 'client' : 'provider'}`}>Get started for free <ArrowRight size={15} aria-hidden="true" /></Link></div><div className="landing-how__visual" aria-hidden="true"><div className="landing-how__portrait"><img src="/how-service-aurora.jpg" alt="" /><div className="landing-how__caption"><strong>Your local Atlas</strong><span>Verified profiles and reviews</span></div></div><div className="landing-how__float-card"><span className="landing-how__float-icon"><MapPin size={16} aria-hidden="true" /></span><span>Arrange a booking</span></div><div className="landing-how__status-card">{bookingStatuses.map(({ icon: Icon, label, pill, tone }, index) => <div key={label} className={`landing-how__status-row${activeBookingStatus === index ? ' is-active' : ''}`}><span className="landing-how__status-icon"><Icon size={15} aria-hidden="true" /></span><span className="landing-how__status-label">{label}</span><span className={`landing-how__pill landing-how__pill--${tone}`}>{pill}</span></div>)}</div></div></section>
    <section className="landing-connections" aria-label="Find and connect with service providers">
      <div className="landing-connections__services">{[{ icon: AccountsIcon, title: 'Customer accounts', description: 'User profiles', tone: 'purple' }, { icon: ProvidersIcon, title: 'Service providers', description: 'Provider network', tone: 'blue' }, { icon: BookingsIcon, title: 'Bookings', description: 'Appointment management', tone: 'teal' }, { icon: MessagingIcon, title: 'Messaging', description: 'Customer-provider communication', tone: 'pink' }, { icon: PaymentsIcon, title: 'Payments', description: 'Deposit processing', tone: 'yellow' }].map(({ icon: Icon, title, tone }) => <div key={title} className={`landing-connections__service landing-connections__service--${tone}`}><Icon /><span className="landing-connections__service-copy"><strong>{title}</strong></span><ConnectionCheckIcon /></div>)}</div>
      <div className="landing-connections__middle" aria-hidden="true"><svg viewBox="0 0 200 400" preserveAspectRatio="none"><path d="M0 35 100 200 0 117M0 200h200M0 283 100 200 0 365M200 35 100 200 200 117M200 283 100 200 200 365" /></svg>{connectionDots.map(dot => <span key={dot.key} className={`landing-connections__dot ${dot.className}`} style={dot.style} data-motion={dot.motion} />)}<div className="landing-connections__mark"><img src="/atlasveld-mark-black.png" alt="" /></div></div>
      <div className="landing-connections__panel"><h2 className="landing-connections__panel-title"><span className="landing-connections__panel-brand">ATLASVELD</span><span className="landing-connections__panel-word">ECOSYSTEM</span></h2><div className="landing-connections__features">{[{ icon: MessagingIcon, title: 'Customer Support', text: 'Help when you need it.', tone: 'red' }, { icon: AccountsIcon, title: 'Community', text: 'Local clients and providers.', tone: 'terracotta' }, { icon: AiAgentIcon, title: 'AI Agent', text: 'Smarter assistance.', tone: 'lime' }, { icon: VerificationIcon, title: 'Verification', text: 'Trusted accounts and badges.', tone: 'plum' }].map(({ icon: Icon, title, tone }) => <div key={title} className={`landing-connections__feature landing-connections__feature--${tone}`}><Icon /><h3>{title}</h3></div>)}</div></div>
    </section>
    <section className="landing-end"><div className="landing-end__content"><h2>Find the service you need.</h2><div className="landing-end__actions"><Link className="landing-end__primary" to="/signin?role=client">Find Atlas <ArrowRight size={16} aria-hidden="true" /></Link></div></div><div className="landing-end__visual" aria-hidden="true">{[{ image: '/landing-find-atlas.jpg', label: <>Find local<br />services</>, items: ['Browse services', 'Explore providers', 'Find an Atlas'] }, { image: '/landing-atlas-portrait-two.jpg', label: <>Compare<br />quotes</>, items: ['Share your needs', 'Request a quote', 'Compare options'] }, { image: '/landing-atlas-portrait-three.jpg', label: <>Arrange a<br />booking</>, items: ['Choose an Atlas', 'Agree on a time', 'Confirm a booking'] }].map(({ image, label, items }) => <div className="landing-end__slide" key={image}><img src={image} alt="" /><div className="landing-end__visual-label"><MapPin size={17} /><span>{label}</span></div><div className="landing-end__visual-card">{items.map((item, index) => { const Icon = [Search, FileText, CalendarDays][index]; return <div key={item}><i><Icon size={15} /></i><span>{item}</span></div>; })}</div></div>)}</div></section>
  </main><footer className="landing-footer"><div className="landing-footer__inner"><div className="landing-footer__brand"><span>ATLASVELD</span><p>Find and offer local services.</p></div><nav className="landing-footer__group" aria-label="Services"><span>Services</span><Link to="/signin?role=client">Find services</Link><Link to="/signin?role=provider">Offer services</Link><a href="#how-title">How it works</a></nav><nav className="landing-footer__group" aria-label="Account"><span>Account</span><Link to="/signin">Sign in</Link><Link to="/signin?role=client">Get started</Link></nav><nav className="landing-footer__group" aria-label="Support"><span>Support</span><Link to="/complaints">Help &amp; support</Link></nav></div><div className="landing-footer__bottom"><small>© {new Date().getFullYear()} ATLASVELD</small><div className="landing-footer__social" aria-label="Social media"><span role="img" aria-label="Instagram"><Instagram /></span><span role="img" aria-label="Facebook"><Facebook /></span><span role="img" aria-label="LinkedIn"><Linkedin /></span><span role="img" aria-label="YouTube"><Youtube /></span><span role="img" aria-label="TikTok"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2c.3 2.2 1.6 3.5 3.9 3.6v3.2a8 8 0 0 1-3.9-1.1v6.6c0 3.4-2.3 5.7-5.4 5.7a5.5 5.5 0 0 1-.8-10.9v3.4a2.3 2.3 0 1 0 2.9 2.2V2h3.3Z" /></svg></span><span role="img" aria-label="X"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.4L5.5 22H2.4l7.6-8.7L.8 2h6.5l4.5 6.8L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" /></svg></span></div></div></footer></div>;
}
