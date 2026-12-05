import { AccountAvatar } from './ProfilePhoto';
import BrandMark from './BrandMark';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowRightLeft, ArrowUpRight, Bell, Briefcase, Building2, CalendarDays, ChevronDown, ChevronRight, ClipboardList, FileText, Home, LayoutDashboard, LogOut, Menu, Scale, MessageSquare, Heart, Search, Settings, ShieldCheck, Store, LifeBuoy, X, Wrench, Scissors, Sparkles, Zap, Sprout, PawPrint, BookOpen, Hammer, Dumbbell, Grid2X2 } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import type { OnboardingInput } from '../types';
import { accountHome } from '../utils/accountRoutes';
import { inboxUnread } from '../utils/inbox';
import { reliabilityUnread } from '../utils/reliability';
import { quoteAlerts } from '../utils/quotes';
import { tierLabel } from '../utils/verification';
import { ServiceCategoryEnum } from '../types';
import { categoryLabel } from '../utils/serviceUtils';
import { ServiceCategoryIcon } from './ServiceCategoryIcon';
import NotificationMenu from './NotificationMenu';
import InboxMenu from './InboxMenu';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300';
function CategorySectionIcon({ featured }: { featured?: boolean }) {
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{featured ? <><path d="M16 3.5 19 9.6l6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1L16 3.5Z"/><path d="M11 22.5v5l5-2.6 5 2.6v-5M13 13.2l2 2 4-4"/></> : <><path d="M5 8.5h22v18H5zM4 5h24v3.5H4zM10 12h12v10H10zM13 15h6M13 18h4"/><path d="M8 26.5V29M24 26.5V29M8 3.5h16M24 13v5"/><circle cx="24" cy="21" r=".7" fill="currentColor" stroke="none"/></>}</svg>;
}
function ClientSearch() {
  return <form className="client-navbar__search" action="/services" method="get"><input type="search" name="search" maxLength={120} aria-label="Search services" placeholder="What service are you looking for?" required /><button type="submit" aria-label="Search"><Search size={19} aria-hidden="true" /></button></form>;
}
function CategoriesMenu() {
  const [view, setView] = useState<'featured' | 'all'>('featured');
  const menuRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (menuRef.current?.open && event.target instanceof Node && !menuRef.current.contains(event.target)) menuRef.current.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);
  const categories = view === 'featured' ? [ServiceCategoryEnum.Plumbing, ServiceCategoryEnum.HairStyling, ServiceCategoryEnum.HouseCleaning, ServiceCategoryEnum.Electrical, ServiceCategoryEnum.Gardening, ServiceCategoryEnum.PetGrooming] : Object.values(ServiceCategoryEnum);
  const icons: Record<ServiceCategoryEnum, typeof Wrench> = { Plumbing: Wrench, HairStyling: Scissors, HouseCleaning: Sparkles, Electrical: Zap, Gardening: Sprout, PetGrooming: PawPrint, Tutoring: BookOpen, Construction: Hammer, PersonalTraining: Dumbbell, Other: Grid2X2 };
  return <details ref={menuRef} className="client-category-menu"><summary><Menu size={17} strokeWidth={1.8} aria-hidden="true" /> Categories</summary><div className="client-category-menu__panel"><div className="client-category-menu__sections"><button type="button" className={view === 'featured' ? 'is-active' : ''} onClick={() => setView('featured')}><CategorySectionIcon featured /> Featured</button><button type="button" className={view === 'all' ? 'is-active' : ''} onClick={() => setView('all')}><CategorySectionIcon /> By service</button></div><div className="client-category-menu__list">{categories.map(category => { const Icon = icons[category]; const illustrated = [ServiceCategoryEnum.Plumbing, ServiceCategoryEnum.HairStyling, ServiceCategoryEnum.HouseCleaning, ServiceCategoryEnum.Electrical, ServiceCategoryEnum.Gardening, ServiceCategoryEnum.PetGrooming, ServiceCategoryEnum.PersonalTraining].includes(category); return <Link key={category} to={`/services?${new URLSearchParams({ category })}`} onClick={event => { event.currentTarget.closest('details')?.removeAttribute('open'); event.currentTarget.closest('.client-navbar__menu')?.removeAttribute('open'); }}><span className="client-category-menu__icon">{illustrated ? <ServiceCategoryIcon category={category} /> : <Icon size={22} strokeWidth={1.8} aria-hidden="true" />}</span><span>{categoryLabel(category)}</span><ChevronRight size={16} aria-hidden="true" /></Link>; })}</div></div></details>;
}
function BrandName() {
  return <span className="whitespace-nowrap font-editorial text-[1.65rem] leading-none tracking-tight text-home-text">Service<span className="italic text-emerald-300">Connect</span></span>;
}
export default function SiteNavbar() {
  const { currentUser, isLoading, logout, switchRole, error } = useAuth();
  const [open, setOpen] = useState(false);
  const [roleError, setRoleError] = useState('');
  const accountMenuRef = useRef<HTMLDetailsElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const profileRole = currentUser?.profile?.role;
  const canBeProvider = currentUser?.profile?.providerEnabled ?? profileRole === 'provider';
  const role = profileRole === 'admin' ? undefined : profileRole;
  const { data: unread } = useQuery(inboxUnread(role ? currentUser!.id : ''));
  const { data: quoteNotices } = useQuery(quoteAlerts(role ? currentUser!.id : ''));
  const { data: reliability } = useQuery(reliabilityUnread(role ? currentUser!.id : ''));
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (accountMenuRef.current?.open && event.target instanceof Node && !accountMenuRef.current.contains(event.target)) accountMenuRef.current.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);
  useEffect(() => { if (!open) return; const key = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); }; document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key); }, [open]);
  useEffect(() => {
    if (!open || !mobileDrawerRef.current) return;
    const desktop = window.matchMedia('(min-width: 761px)');
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [open]);
  useEffect(() => {
    if (!open || !mobileDrawerRef.current) return;
    const drawer = mobileDrawerRef.current;
    drawer.querySelector<HTMLButtonElement>('button')?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = Array.from(drawer.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled)'));
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
    };
    document.addEventListener('keydown', trapFocus);
    return () => { document.removeEventListener('keydown', trapFocus); mobileMenuButtonRef.current?.focus(); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);
  const adminMode = !!currentUser?.isVerificationAdmin && (profileRole === 'admin' || pathname.startsWith('/admin') || pathname.startsWith('/verification-review'));
  async function selectRole(next: 'client' | 'provider') {
    if (!currentUser?.profile) return;
    if (next === 'provider' && !canBeProvider) {
      setOpen(false);
      navigate('/onboarding?role=provider&addRole=1');
      return;
    }
    try {
      setRoleError('');
      const details: OnboardingInput = next === 'client'
        ? { role: 'client', name: currentUser.name || 'My account', phone: currentUser.profile.phone, location: currentUser.profile.location }
        : { role: 'provider', name: currentUser.name || 'My account', phone: currentUser.profile.phone, location: currentUser.profile.location, businessName: currentUser.profile.businessName || '', serviceCategories: currentUser.profile.serviceCategories, otherService: currentUser.profile.otherService ?? '' };
      await switchRole(details);
      setOpen(false);
      navigate(accountHome(next));
    } catch (err) { setRoleError(err instanceof Error ? err.message : 'Could not switch account mode'); }
  }
  const links: { to: string; label: string; icon: typeof Home; end?: boolean; count?: number }[] = adminMode ? [
    { to: '/admin', label: 'Control centre', icon: LayoutDashboard, end: true },
    { to: '/verification-review', label: 'Verification review', icon: ShieldCheck },
    { to: '/admin/reliability', label: 'Reliability review', icon: Scale },
    { to: '/settings', label: 'Account settings', icon: Settings },
  ] : [
    ...(role ? [{ to: accountHome(role), label: 'Overview', icon: LayoutDashboard, end: true }] : [{ to: '/', label: 'Home', icon: Home, end: true }]),
    { to: '/services', label: 'Services', icon: Briefcase },
    ...(role ? [
      { to: '/quotes', label: 'Quotes', icon: FileText },
      { to: '/bookings', label: 'Bookings', icon: ClipboardList },
      { to: '/messages', label: 'Messages', icon: MessageSquare, count: unread?.messages ?? 0 },
      { to: '/notifications', label: 'Notifications', icon: Bell, count: (unread?.notifications ?? 0) + (quoteNotices?.filter(alert => !alert.readAt).length ?? 0) + (reliability?.count ?? 0) },
      ...(role === 'provider' ? [{ to: '/workspace', label: 'Business workspace', icon: Building2 }] : []),
      ...(role === 'provider' ? [{ to: '/provider-dashboard/listings', label: 'My listings', icon: Store }, { to: '/provider-dashboard/hours', label: 'Working hours', icon: CalendarDays }] : []),
      { to: '/complaints', label: 'Help & support', icon: LifeBuoy },
      { to: '/settings', label: 'Settings', icon: Settings },
      ...(currentUser?.isVerificationAdmin ? [{ to: '/admin', label: 'Admin centre', icon: ShieldCheck }] : []),
    ] : []),
  ];
  const providerNavigation = (role === 'provider' || role === 'client') && !adminMode;
  if ((role === 'client' || role === 'provider') && !adminMode) {
    const primary = links.filter(link => ['/services', '/quotes'].includes(link.to)).map(link => link.to === '/quotes' ? { ...link, to: '/activity', label: 'Activity' } : link.to === '/services' ? { ...link, label: 'Categories' } : link);
    const mobileLinks = role === 'provider' ? [
      { to: accountHome(role), label: 'Overview', icon: Home, end: true },
      { to: '/workspace', label: 'Workspace', icon: Building2 },
      { to: '/provider-dashboard/listings', label: 'Listings', icon: Store },
      { to: '/provider-dashboard/insights', label: 'Business insights', icon: LayoutDashboard },
    ] : [
      { to: accountHome(role), label: 'Home', icon: Home, end: true },
      { to: '/services', label: 'Find services', icon: Search },
      { to: '/favourites', label: 'Favourites', icon: Heart },
    ];
    return <><header className={`client-navbar${role === 'provider' ? ' client-navbar--provider' : ''}`}>
      <div className="client-navbar__inner">
        <button ref={mobileMenuButtonRef} type="button" className="mobile-nav-trigger" aria-label="Open navigation" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(true)}><Menu aria-hidden="true" /></button>
        <Link to={accountHome(role)} className="client-navbar__brand">ATLAS<span className="client-navbar__brand-v">V</span>ELD</Link>
        <nav className="client-navbar__links" aria-label="Main navigation">{role === 'provider' ? <><NavLink to="/workspace" className={({ isActive }) => `client-navbar__link${isActive ? ' is-active' : ''}`}>Workspace</NavLink><NavLink to="/provider-dashboard/listings" className={({ isActive }) => `client-navbar__link${isActive ? ' is-active' : ''}`}>Listings</NavLink></> : <><CategoriesMenu /><ClientSearch /></>}</nav>
        <div className="client-navbar__actions">{role === 'provider' && <NavLink to="/provider-dashboard/insights" className={({ isActive }) => `client-navbar__link atlas-insights-link${isActive ? ' is-active' : ''}`}>Business insights</NavLink>}<NotificationMenu /><InboxMenu />{role === 'client' && <Link className="client-navbar__icon" to="/favourites" aria-label="Favourites"><Heart aria-hidden="true" /></Link>}<NavLink to="/activity" className={({ isActive }) => `client-navbar__link client-navbar__activity${isActive || pathname === '/bookings' || pathname === '/quotes' ? ' is-active' : ''}`}>Activity</NavLink>
        <details ref={accountMenuRef} className="client-navbar__menu"><summary aria-label="Account and navigation menu"><span className="client-navbar__avatar" aria-hidden="true">{currentUser && <AccountAvatar key={currentUser.photoUpdatedAt || 'none'} id={currentUser.id} name={currentUser.name || currentUser.email} version={currentUser.photoUpdatedAt ?? null} />}</span></summary><div className="client-navbar__dropdown" onClick={event => { if ((event.target as HTMLElement).closest('a') && !(event.target as HTMLElement).closest('.client-category-menu')) event.currentTarget.parentElement?.removeAttribute('open'); }}><div className="client-navbar__mobile-links">{role === 'provider' ? <><NavLink to="/workspace"><Building2 aria-hidden="true" /><span>Workspace</span></NavLink><NavLink to="/provider-dashboard/listings"><Store aria-hidden="true" /><span>Listings</span></NavLink><NavLink to="/provider-dashboard/insights"><LayoutDashboard aria-hidden="true" /><span>Business insights</span></NavLink><NavLink to="/activity"><ClipboardList aria-hidden="true" /><span>Activity</span></NavLink></> : <><ClientSearch />{primary.map(({ to, label, end, count }) => to === '/services' ? <CategoriesMenu key={to} /> : <NavLink key={to} to={to} end={end}>{label}{!!count && ` (${count > 99 ? '99+' : count})`}</NavLink>)}</>}</div><div className="client-profile-menu__header"><strong>{currentUser?.name || 'My account'}</strong><span title={currentUser?.email}>{currentUser?.email}</span><button className="client-profile-menu__switch" type="button" onClick={() => void selectRole(role === 'provider' ? 'client' : 'provider')}>{role === 'provider' ? 'Switch to client' : canBeProvider ? 'Switch to provider' : 'Become an Atlas'}</button></div><div className="client-profile-menu__group"><NavLink to="/settings">Account settings</NavLink><NavLink to="/complaints">Help and support</NavLink>{currentUser?.isVerificationAdmin && <NavLink to="/admin">Admin centre</NavLink>}</div><div className="client-profile-menu__group client-profile-menu__signout"><button type="button" onClick={() => void logout()}><LogOut size={17} aria-hidden="true" /> Sign out</button></div>{roleError && <p role="alert">{roleError}</p>}{error && <p role="alert">{error}</p>}</div></details></div>
      </div>
    </header>{open && <div className="mobile-nav-overlay" onClick={() => setOpen(false)}><div ref={mobileDrawerRef} id="mobile-navigation" className="mobile-nav-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu" onClick={event => event.stopPropagation()}>
      <div className="mobile-nav-drawer__head"><Link to={accountHome(role)} onClick={() => setOpen(false)} className="mobile-nav-drawer__brand">ATLAS<span>V</span>ELD</Link><button type="button" aria-label="Close navigation" onClick={() => setOpen(false)}><X aria-hidden="true" /></button></div>
      <div className="mobile-nav-drawer__account"><span className="mobile-nav-drawer__avatar">{currentUser && <AccountAvatar key={currentUser.photoUpdatedAt || 'none'} id={currentUser.id} name={currentUser.name || currentUser.email} version={currentUser.photoUpdatedAt ?? null} />}</span><span><strong>{currentUser?.name || 'My account'}</strong><small>{role === 'provider' ? 'Atlas account' : 'Client account'}</small></span></div>
      <nav className="mobile-nav-drawer__links" aria-label="Mobile navigation">{[...mobileLinks, { to: '/activity', label: 'Activity', icon: ClipboardList }, { to: '/messages', label: 'Messages', icon: MessageSquare }, { to: '/notifications', label: 'Notifications', icon: Bell }, { to: '/settings', label: 'Account settings', icon: Settings }, { to: '/complaints', label: 'Help and support', icon: LifeBuoy }].map(({ to, label, icon: Icon, ...options }) => <NavLink key={to} to={to} end={'end' in options && options.end} onClick={() => setOpen(false)}><Icon aria-hidden="true" /><span>{label}</span></NavLink>)}</nav>
      <div className="mobile-nav-drawer__footer"><button type="button" className="mobile-nav-drawer__switch" onClick={() => void selectRole(role === 'provider' ? 'client' : 'provider')}>{role === 'provider' ? 'Switch to client' : canBeProvider ? 'Switch to Atlas' : 'Become an Atlas'}</button><button type="button" className="mobile-nav-drawer__signout" onClick={() => { setOpen(false); void logout(); }}><LogOut aria-hidden="true" /> Sign out</button>{(roleError || error) && <p role="alert">{roleError || error}</p>}</div>
    </div></div>}</>;
  }
  const providerGroups = [
    { label: 'Workspace', paths: [role === 'provider' ? '/provider-dashboard' : '/dashboard', '/workspace', '/bookings', '/quotes', '/messages', '/services'] },
    { label: role === 'provider' ? 'Business' : 'Your account', paths: role === 'provider' ? ['/provider-dashboard/hours', '/provider-dashboard/listings'] : [] },
    { label: 'Administration', paths: ['/admin'] },
  ];
  const panel = providerNavigation ? <div className="site-sidebar provider-sidebar flex h-full flex-col">
    <Link to={accountHome(role)} onClick={() => setOpen(false)} className={`provider-sidebar__brand ${focus}`}><span className="provider-sidebar__wordmark">ATLAS<span>V</span>ELD</span></Link>
    <Link to="/settings#verification-settings" onClick={() => setOpen(false)} className={`provider-sidebar__account ${focus}`}>
      <span className="provider-sidebar__account-icon"><Briefcase size={17} aria-hidden="true" /></span><span><strong>{(role === 'provider' && currentUser?.profile?.businessName) || currentUser?.name || 'My account'}</strong><small>{tierLabel(currentUser?.profile?.verificationTier ?? 'Basic')}</small></span><ChevronDown size={15} aria-hidden="true" />
    </Link>
    <nav aria-label="Main navigation" className="provider-sidebar__nav">{providerGroups.filter(group => group.paths.some(path => links.some(link => link.to === path))).map(group => <div className="provider-sidebar__group" key={group.label}><p>{group.label}</p>{group.paths.map(path => {
      const item = links.find(link => link.to === path);
      if (!item) return null;
      const Icon = item.icon;
      return <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)} className={({ isActive }) => `provider-sidebar__link ${focus} ${isActive ? 'is-active' : ''}`}><Icon size={17} strokeWidth={1.7} aria-hidden="true" /><span>{item.label}</span>{!!item.count && <b>{item.count > 99 ? '99+' : item.count}</b>}</NavLink>;
    })}</div>)}</nav>
    <div className="provider-sidebar__footer"><NavLink to="/complaints" onClick={() => setOpen(false)} className={({ isActive }) => `provider-sidebar__link ${isActive ? 'is-active' : ''}`}><LifeBuoy size={17} aria-hidden="true" /><span>Help &amp; support</span></NavLink><NavLink to="/settings" onClick={() => setOpen(false)} className={({ isActive }) => `provider-sidebar__link ${isActive ? 'is-active' : ''}`}><Settings size={17} aria-hidden="true" /><span>Settings</span></NavLink><button type="button" onClick={() => void selectRole(role === 'provider' ? 'client' : 'provider')} className={`provider-sidebar__switch ${focus}`}><ArrowRightLeft size={17} aria-hidden="true" /><span>{role === 'provider' ? 'Switch to client' : canBeProvider ? 'Switch to provider' : 'Become a provider'}</span><ArrowRight size={15} aria-hidden="true" /></button>{roleError && <p role="alert">{roleError}</p>}{error && <p role="alert">{error}</p>}</div>
  </div> : <div className="site-sidebar flex h-full flex-col bg-home-surface">
    <Link to={adminMode ? '/admin' : role ? accountHome(role) : '/'} onClick={() => setOpen(false)} className={`site-sidebar__brand flex items-center gap-3 border-b border-home-line px-5 py-6 ${focus}`}>
      <BrandMark />
      <BrandName />
    </Link>
    <nav aria-label="Main navigation" className="site-sidebar__nav flex-1 overflow-y-auto px-3 py-5">
      <p className="px-3 pb-3 text-[11px] font-semibold uppercase tracking-widest text-emerald-300/60">{adminMode ? 'Administration' : 'Navigation'}</p>
      <div className="space-y-1">{links.map(({ to, label, icon: Icon, end, count }) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `site-sidebar__link flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${focus} ${isActive ? 'is-active bg-emerald-300/10 text-emerald-200' : 'text-emerald-300/80 hover:bg-home-raised hover:text-emerald-200'}`}>
        <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} /><span className="flex-1">{label}</span>{!!count && <span className="rounded-full bg-emerald-300 px-2 py-0.5 text-xs text-green-900">{count > 99 ? '99+' : count}</span>}
      </NavLink>)}</div>
    </nav>
    <div className="site-sidebar__footer border-t border-home-line p-4">
      {!isLoading && (currentUser ? <>
        <div className="site-sidebar__account"><span aria-hidden="true" className="site-sidebar__avatar">{(currentUser.name || currentUser.email || 'S').trim().charAt(0).toUpperCase()}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-home-text">{currentUser.name || 'My account'}</p><p className="mt-1 truncate text-xs text-emerald-300/70">{currentUser.email}</p></div></div>
        {currentUser.profile && profileRole !== 'admin' && <div className="sidebar-switch">
          <p><ArrowRightLeft size={13} aria-hidden="true" /> Switch account mode</p>
          {profileRole === 'provider'
            ? <button type="button" onClick={() => void selectRole('client')} className={`sidebar-switch__button ${focus}`}>Become a client <ArrowUpRight size={14} aria-hidden="true" /></button>
            : <button type="button" onClick={() => void selectRole('provider')} className={`sidebar-switch__button ${focus}`}>Become a provider <ArrowUpRight size={14} aria-hidden="true" /></button>}
        </div>}
        <button type="button" onClick={() => { setOpen(false); void logout(); }} className={`sidebar-signout ${focus}`}><LogOut aria-hidden="true" className="h-4 w-4" />Sign out</button>
      </> : <div className="space-y-3"><Link to="/signin" className={`block text-sm font-semibold text-emerald-300 ${focus}`}>Sign in</Link><Link to="/provider-login" className={`block text-sm font-semibold text-emerald-300 ${focus}`}>List a service</Link></div>)}
      {roleError && <p role="alert" className="mt-2 text-sm text-red-300">{roleError}</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  </div>;
  return <>
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-home-line md:block">{panel}</aside>
    <div className="mobile-site-header flex h-16 items-center justify-between border-b border-home-line bg-home-canvas px-5 md:hidden"><Link to={adminMode ? '/admin' : role ? accountHome(role) : '/'} className="flex items-center gap-2 text-home-text"><BrandMark size="small" /><BrandName /></Link><button type="button" onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open} aria-controls="mobile-navigation" className={`rounded-lg p-2 text-emerald-300 ${focus}`}><Menu aria-hidden="true" /></button></div>
    {open && <div className="fixed inset-0 z-50 md:hidden"><button type="button" aria-label="Close navigation" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} /><aside id="mobile-navigation" className="absolute inset-y-0 left-0 w-[min(18rem,85vw)] shadow-2xl">{panel}<button type="button" aria-label="Close navigation" onClick={() => setOpen(false)} className={`absolute right-3 top-5 rounded-lg p-2 text-emerald-300 ${focus}`}><X aria-hidden="true" className="h-5 w-5" /></button></aside></div>}
  </>;
}
