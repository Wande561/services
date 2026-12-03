import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PopularServices from '../components/PopularServices';
import LandingFooter from '../components/LandingFooter';
import ClientPayments from '../components/ClientPayments';
import { useAuth } from '../contexts/AppContext';
import { accountBookings } from '../utils/bookings';
import { clientDiscovery } from '../utils/discovery';
import { quotes } from '../utils/quotes';
import { myVerification } from '../utils/verification';

function VerificationPortraits() {
  const [centre, setCentre] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setInterval> | undefined;
    const update = () => {
      if (timer) clearInterval(timer);
      if (!motion.matches) timer = setInterval(() => setCentre(current => (current + 1) % 6), 3600);
    };
    update();
    motion.addEventListener('change', update);
    return () => { if (timer) clearInterval(timer); motion.removeEventListener('change', update); };
  }, []);
  return <div className="client-verification-prompt__portraits" aria-hidden="true">{[1, 2, 3, 4, 5, 6].map((number, index) => {
    const offset = (index - centre + 6) % 6;
    const position = offset === 0 ? 'centre' : offset === 1 ? 'right' : offset === 5 ? 'left' : offset < 3 ? 'off-right' : 'off-left';
    return <img key={number} className={`is-${position}`} src={`/verification-portrait-${number}.jpg`} alt="" />;
  })}</div>;
}
export default function Dashboard() {
  const { currentUser } = useAuth(); const id = currentUser?.id ?? '';
  const [params] = useSearchParams();
  const [activityView, setActivityView] = useState<'upcoming' | 'today' | 'past'>('upcoming');
  const bookings = useQuery(accountBookings(id)); const requests = useQuery(quotes(id)); const discovery = useQuery(clientDiscovery(id, true));
  const verification = useQuery(myVerification(id));
  const tier = verification.data?.tier ?? currentUser?.profile?.verificationTier;
  const verified = !!tier && tier !== 'Basic';
  const pending = verification.data?.submission?.status === 'Pending';
  const localDate = (value: string | Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
  const today = localDate(new Date());
  const activityItems = [
    ...(requests.data ?? []).filter(item => !item.booking).map(item => ({ id: `q-${item.id}`, title: item.listing.title, detail: item.status, date: localDate(item.preferredAt), closed: ['Declined', 'SlotUnavailable'].includes(item.status), href: `/quotes?${new URLSearchParams({ request: item.id })}` })),
    ...(bookings.data ?? []).map(item => ({ id: `b-${item.id}`, title: item.serviceTitle, detail: item.status, date: localDate(item.startsAt), closed: ['Completed', 'Cancelled', 'Declined'].includes(item.status), href: `/bookings?${new URLSearchParams({ booking: item.id })}` })),
  ];
  const visibleActivity = activityItems.filter(item => activityView === 'past' ? item.closed || item.date < today : !item.closed && (activityView === 'today' ? item.date === today : item.date > today));
  return <><main className="dashboard-page client-overview client-home min-h-screen"><div className="provider-home__inner">
    <header className="provider-home__welcome"><div><h1>Welcome to Atlasveld, {currentUser?.name || 'Client'}.</h1></div></header>
    {params.get('view') === 'payments' ? <ClientPayments bookings={bookings.data} quotes={requests.data} loading={bookings.isPending} error={bookings.isError} quotesLoading={requests.isPending} quotesError={requests.isError} /> : <>
      <section className="client-verification-prompt" aria-label="Account verification"><div className="client-verification-prompt__copy"><p className="client-verification-prompt__eyebrow">Account verification</p><h2>{verified ? 'Your account is verified' : pending ? 'Your verification is in review' : <>Verify your account and build trust on <span className="client-verification-prompt__brand">Atlasveld</span></>}</h2>{!verified && !pending && <p className="client-verification-prompt__description">Atlasveld runs on local trust, so we ask everyone to verify their account. It's a quick, one-time step that confirms you're a real person with real details, which keeps your account secure and gives neighbours and Atlases the confidence to work together.</p>}<Link to="/settings#verification-settings">{verified || pending ? 'View status' : 'Verify account'}</Link></div><VerificationPortraits /></section>
      <section className="client-projects" aria-label="Your service activity"><div className="client-projects__tabs" aria-label="Activity views">{([{ id: 'upcoming', label: 'Upcoming' }, { id: 'today', label: 'Today' }, { id: 'past', label: 'Past' }] as const).map(view => <button type="button" key={view.id} className={activityView === view.id ? 'is-active' : ''} aria-pressed={activityView === view.id} onClick={() => setActivityView(view.id)}>{view.label}</button>)}</div><div className="client-projects__body">{bookings.isPending || requests.isPending ? <p role="status">Loading activity…</p> : bookings.isError || requests.isError ? <p role="alert">Your activity could not be loaded.</p> : visibleActivity.length ? <div className="client-projects__list">{visibleActivity.map(item => <Link key={item.id} to={item.href}><span>{item.title}</span><small>{item.detail}</small></Link>)}</div> : <div className="client-projects__empty"><p>{activityView === 'upcoming' ? 'You don’t have any upcoming services yet. Use the search bar to find an Atlas.' : activityView === 'today' ? 'You don’t have any services scheduled for today.' : 'You don’t have any past services yet.'}</p></div>}</div></section>
      {discovery.isPending && <p className="mt-6">Loading services…</p>}{discovery.data && <div className="mt-6 space-y-6">
        <PopularServices items={discovery.data.popular} /></div>}
      {discovery.isError && <p role="alert" className="mt-4 text-red-300">Services could not be loaded. Refresh to try again.</p>}
    </>}
  </div></main><div className="landing-page client-dashboard-footer"><LandingFooter /></div></>;
}
