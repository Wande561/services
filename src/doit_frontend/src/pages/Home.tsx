import LandingShowcase from '../components/LandingShowcase';
import ServiceStory from '../components/ServiceStory';
import LandingLocations from '../components/LandingLocations';
import ImmersiveIntro from '../components/ImmersiveIntro';
import LandingFooter from '../components/LandingFooter';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, MessageCircle, Menu, X, Search, BriefcaseBusiness, CircleHelp, LogIn } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import { accountDestination, accountHome } from '../utils/accountRoutes';
import { ServiceCategoryEnum } from '../types';
import { categoryLabel } from '../utils/serviceUtils';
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
const connectionDots = [
  { key: 'upper-left', motion: 'up-left', className: 'landing-connections__dot--teal', style: { top: '21.1%', left: '15%' } },
  { key: 'upper-right', motion: 'up-right', className: 'landing-connections__dot--amber', style: { top: '21.1%', left: '85%' } },
  { key: 'mid-left', motion: 'left', className: 'landing-connections__dot--magenta', style: { top: '50%', left: '12%' } },
  { key: 'lower-left', motion: 'down-left', className: 'landing-connections__dot--blue', style: { top: '64.5%', left: '15%' } },
  { key: 'lower-right', motion: 'down-right', className: 'landing-connections__dot--green', style: { top: '64.5%', left: '85%' } },
];

export default function Home() {
  const { currentUser, isLoading } = useAuth();
  const [openMenu, setOpenMenu] = useState<'services' | 'providers' | 'learn' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);
  const [howAudience, setHowAudience] = useState<'hiring' | 'work'>('hiring');
  const [category, setCategory] = useState<ServiceCategoryEnum>(ServiceCategoryEnum.Plumbing);
  const [pendingQuote] = useState(() => sessionStorage.getItem('pendingQuote'));
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { if (currentUser && pendingQuote) sessionStorage.removeItem('pendingQuote'); }, [currentUser, pendingQuote]);
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const drawer = mobileMenuRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawer?.querySelector<HTMLButtonElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMobileMenuOpen(false); return; }
      if (event.key !== 'Tab' || !drawer) return;
      const items = Array.from(drawer.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)'));
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
    };
    const desktop = window.matchMedia('(min-width: 761px)');
    const closeOnDesktop = () => { if (desktop.matches) setMobileMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', closeOnDesktop);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', onKey); desktop.removeEventListener('change', closeOnDesktop); mobileTriggerRef.current?.focus(); };
  }, [mobileMenuOpen]);
  if (isLoading) return <main className="landing-loading" role="status">Loading ATLASVELD…</main>;
  if (currentUser) return <Navigate to={currentUser.isVerificationAdmin && currentUser.profile ? '/admin' : pendingQuote ? accountDestination(currentUser.profile?.role, new URLSearchParams(pendingQuote)) : accountHome(currentUser.profile?.role)} replace />;
  return <div className="landing-page"><header className={`landing-nav${scrolled ? ' landing-nav--scrolled' : ''}`}><nav aria-label="Welcome navigation" className="landing-nav__links" onKeyDown={event => { if (event.key === 'Escape') setOpenMenu(null); }}>
        <button ref={mobileTriggerRef} type="button" className="landing-mobile-trigger" aria-label="Open navigation" aria-expanded={mobileMenuOpen} aria-controls="landing-mobile-navigation" onClick={() => { setOpenMenu(null); setMobileMenuOpen(true); }}><Menu aria-hidden="true" /></button>
        <div className="landing-menu-buttons">{([{ id: 'services', label: 'Find services' }, { id: 'providers', label: 'Offer services' }, { id: 'learn', label: 'How it works' }] as const).map(item => <button key={item.id} type="button" className="landing-menu-trigger" aria-expanded={openMenu === item.id} aria-controls={`landing-menu-${item.id}`} onClick={() => setOpenMenu(openMenu === item.id ? null : item.id)}>{item.label}<ChevronDown size={14} aria-hidden="true" /></button>)}</div>
        <Link to="/" className="landing-nav__brand"><span className="atlas-wordmark">ATLAS<span className="atlas-wordmark__v">V</span>ELD</span></Link><div className="landing-nav__actions"><Link to="/signin" className="landing-nav__signin">Sign in</Link><Link to="/signin?role=client" className="landing-nav__join">Get started <ArrowRight size={15} aria-hidden="true" /></Link><Link to="/complaints" className="landing-nav__support">Help &amp; support</Link></div>
        {openMenu && <div id={`landing-menu-${openMenu}`} className="landing-mega">
          {openMenu === 'services' ? <><div className="landing-mega__categories"><p>CATEGORIES</p>{Object.values(ServiceCategoryEnum).map(item => <button key={item} type="button" className={category === item ? 'is-selected' : ''} onMouseEnter={() => setCategory(item)} onFocus={() => setCategory(item)} onClick={() => setCategory(item)} aria-pressed={category === item}>{categoryLabel(item)}<ChevronRight size={15} aria-hidden="true" /></button>)}</div><div className="landing-mega__content"><p>FIND A SERVICE</p><h2>{categoryLabel(category)}</h2><span>Browse providers and request a quote.</span><Link to={`/signin?${new URLSearchParams({ role: 'client', category })}`}>Browse {categoryLabel(category)} <ArrowUpRight size={15} aria-hidden="true" /></Link><Link to="/signin?role=client">Browse all services <ArrowRight size={15} aria-hidden="true" /></Link></div></> : openMenu === 'providers' ? <><div className="landing-mega__intro"><p>FOR PROVIDERS</p><h2>Offer your services</h2><span>List your services and respond to client requests.</span></div><div className="landing-mega__content"><p>GET STARTED</p><Link to="/signin?role=provider">Create a provider account <ArrowUpRight size={15} aria-hidden="true" /></Link><Link to="/signin">Sign in to your account <ArrowRight size={15} aria-hidden="true" /></Link></div></> : <><div className="landing-mega__intro"><p>ABOUT ATLASVELD</p><h2>Find and offer services</h2><span>Browse services, request quotes and manage bookings.</span></div><div className="landing-mega__content"><p>LEARN MORE</p><a href="#how-title" onClick={() => setOpenMenu(null)}>How to book a service <ArrowRight size={15} aria-hidden="true" /></a><a href="#how-title" onClick={() => { setHowAudience('work'); setOpenMenu(null); }}>For service providers <ArrowRight size={15} aria-hidden="true" /></a></div></>}
        </div>}
      </nav></header>{mobileMenuOpen && <div className="landing-mobile-overlay" onClick={() => setMobileMenuOpen(false)}><div id="landing-mobile-navigation" ref={mobileMenuRef} className="landing-mobile-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu" onClick={event => event.stopPropagation()}>
        <div className="landing-mobile-drawer__head"><Link to="/" className="landing-mobile-drawer__brand atlas-wordmark" onClick={() => setMobileMenuOpen(false)}>ATLAS<span className="atlas-wordmark__v">V</span>ELD</Link><button type="button" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)}><X aria-hidden="true" /></button></div>
        <nav className="landing-mobile-drawer__links" aria-label="Mobile navigation"><Link to="/signin?role=client" onClick={() => setMobileMenuOpen(false)}><Search aria-hidden="true" />Find services</Link><Link to="/signin?role=provider" onClick={() => setMobileMenuOpen(false)}><BriefcaseBusiness aria-hidden="true" />Offer services</Link><a href="#how-title" onClick={() => { setHowAudience('hiring'); setMobileMenuOpen(false); }}><CircleHelp aria-hidden="true" />How it works</a><Link to="/complaints" onClick={() => setMobileMenuOpen(false)}><MessageCircle aria-hidden="true" />Help &amp; support</Link></nav>
        <div className="landing-mobile-drawer__footer"><Link to="/signin?role=client" className="landing-mobile-drawer__join" onClick={() => setMobileMenuOpen(false)}>Get started</Link><Link to="/signin" className="landing-mobile-drawer__signin" onClick={() => setMobileMenuOpen(false)}><LogIn aria-hidden="true" />Sign in</Link></div>
      </div></div>}<main className="landing-wrap">
    <ImmersiveIntro />
    <ServiceStory />
    <div className="landing-how__switch-row"><div className="landing-how__switch" role="group" aria-label="Choose how to use ATLASVELD"><button type="button" aria-pressed={howAudience === 'hiring'} onClick={() => setHowAudience('hiring')}>Become a Client</button><button type="button" aria-pressed={howAudience === 'work'} onClick={() => setHowAudience('work')}>Become an Atlas</button></div></div>
    <section className="landing-how" aria-labelledby="how-title"><div className="landing-how__content"><h2 id="how-title">How it works</h2><ul className="landing-how__list">{(howAudience === 'hiring' ? steps : providerSteps).map(({ number, title }) => <li key={number}><span className="landing-how__check" aria-hidden="true">{Number(number)}</span><div><h3>{title}</h3></div></li>)}</ul><Link className="landing-how__cta" to={`/signin?role=${howAudience === 'hiring' ? 'client' : 'provider'}`}>Get started for free <ArrowRight size={15} aria-hidden="true" /></Link></div><figure className="landing-how__media"><img src="/how-service-aurora.jpg" alt="" /><span className="landing-how__stars" aria-hidden="true">{Array.from({ length: 10 }, (_, index) => <i key={index} />)}</span></figure></section>
    <LandingLocations />
    <LandingShowcase />
    <section className="landing-connections" aria-label="Find and connect with service providers">
      <div className="landing-connections__services">{[{ icon: AccountsIcon, title: 'Customer accounts', description: 'User profiles', tone: 'purple' }, { icon: ProvidersIcon, title: 'Service providers', description: 'Provider network', tone: 'blue' }, { icon: BookingsIcon, title: 'Bookings', description: 'Appointment management', tone: 'teal' }, { icon: MessagingIcon, title: 'Messaging', description: 'Customer-provider communication', tone: 'pink' }, { icon: PaymentsIcon, title: 'Payments', description: 'Deposit processing', tone: 'yellow' }].map(({ icon: Icon, title, tone }) => <div key={title} className={`landing-connections__service landing-connections__service--${tone}`}><Icon /><span className="landing-connections__service-copy"><strong>{title}</strong></span><ConnectionCheckIcon /></div>)}</div>
      <div className="landing-connections__middle" aria-hidden="true"><svg viewBox="0 0 200 400" preserveAspectRatio="none"><path d="M0 35 100 200 0 117M0 200h200M0 283 100 200 0 365M200 35 100 200 200 117M200 283 100 200 200 365" /></svg>{connectionDots.map(dot => <span key={dot.key} className={`landing-connections__dot ${dot.className}`} style={dot.style} data-motion={dot.motion} />)}<div className="landing-connections__mark"><img src="/atlasveld-mark-black.png" alt="" /></div></div>
      <div className="landing-connections__panel"><h2 className="landing-connections__panel-title"><span className="landing-connections__panel-brand atlas-wordmark">ATLAS<span className="atlas-wordmark__v">V</span>ELD</span><span className="landing-connections__panel-word">ECOSYSTEM</span></h2><div className="landing-connections__features">{[{ icon: MessagingIcon, title: 'Customer Support', text: 'Help when you need it.', tone: 'red' }, { icon: AccountsIcon, title: 'Community', text: 'Local clients and providers.', tone: 'terracotta' }, { icon: AiAgentIcon, title: 'AI Agent', text: 'Smarter assistance.', tone: 'lime' }, { icon: VerificationIcon, title: 'Verification', text: 'Trusted accounts and badges.', tone: 'plum' }].map(({ icon: Icon, title, tone }) => <div key={title} className={`landing-connections__feature landing-connections__feature--${tone}`}><Icon /><h3>{title}</h3></div>)}</div></div>
    </section>
    <section className="landing-statement" aria-labelledby="landing-statement-title">
      <div className="landing-statement__art" aria-hidden="true"><img src="/landing-butterfly-transparent.png" alt="" /></div>
      <h2 id="landing-statement-title">GOOD PEOPLE.<br />GREAT WORK.</h2>
      <p>Find local people with the skills you need, request a quote and get your next job done.</p>
      <Link to="/signin?role=client" className="landing-statement__action">Find a service</Link>
    <div className="landing-end" aria-labelledby="booking-timeline-title">
      <h2 id="booking-timeline-title">Timeline</h2>
      <ol className="landing-end__timeline" aria-label="Booking a service">
        <li><h3>Find a service</h3><p>Browse local services and choose an Atlas that fits what you need.</p></li>
        <li><h3>Request a quote</h3><p>Share the details of your request with the Atlas.</p></li>
        <li><h3>Review and accept the quote</h3><p>Review the quotation and accept it when you are ready to proceed.</p></li>
        <li><h3>Booking created</h3><p>Once the quote is accepted, your booking is created.</p></li>
      </ol>
    </div>
    </section>
  </main><LandingFooter /></div>;
}
