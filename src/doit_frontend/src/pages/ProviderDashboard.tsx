import LandingFooter from '../components/LandingFooter';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import { VerificationPortraits } from './Dashboard';
import { myVerification } from '../utils/verification';
import { quotes } from '../utils/quotes';
import { accountBookings } from '../utils/bookings';

export default function ProviderDashboard() {
  const { currentUser } = useAuth();
  const id = currentUser?.id ?? '';
  const bookings = useQuery(accountBookings(id));
  const requests = useQuery(quotes(id));
  const verification = useQuery(myVerification(id));
  const tier = verification.data?.tier ?? currentUser?.profile?.verificationTier;
  const verified = !!tier && tier !== 'Basic';
  const pending = verification.data?.submission?.status === 'Pending';
  const [activityView, setActivityView] = useState<'upcoming' | 'today' | 'past'>('upcoming');
  const localDate = (value: string | Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
  const today = localDate(new Date());
  const activityItems = [
    ...(requests.data ?? []).filter(item => !item.booking).map(item => ({ id: `q-${item.id}`, title: item.listing.title, detail: item.status, date: localDate(item.preferredAt), closed: ['Declined', 'SlotUnavailable'].includes(item.status), href: `/quotes?${new URLSearchParams({ request: item.id })}` })),
    ...(bookings.data ?? []).map(item => ({ id: `b-${item.id}`, title: item.serviceTitle, detail: item.status, date: localDate(item.startsAt), closed: ['Completed', 'Cancelled', 'Declined'].includes(item.status), href: `/bookings?${new URLSearchParams({ booking: item.id })}` })),
  ];
  const visibleActivity = activityItems.filter(item => activityView === 'past' ? item.closed || item.date < today : !item.closed && (activityView === 'today' ? item.date === today : item.date > today));
  return <><main className="dashboard-page provider-overview provider-home min-h-screen"><div className="provider-home__inner">
    <header className="provider-home__welcome"><div><h1>Welcome to <span className="client-welcome__brand atlas-wordmark">ATLAS<span className="atlas-wordmark__v">V</span>ELD</span>, {currentUser?.name || 'Atlas'}.</h1></div></header>
    <section className="client-verification-prompt" aria-label="Account verification"><div className="client-verification-prompt__copy"><p className="client-verification-prompt__eyebrow">BUILT ON TRUST</p><h2>{verified ? 'Your account is verified' : pending ? 'Your verification is in review' : 'Real people. Real connections. Greater trust.'}</h2>{!verified && !pending && <p className="client-verification-prompt__description"><span className="verification-copy--desktop">Atlasveld brings neighbours and local service professionals together. We believe every great connection starts with trust. That&apos;s why we ask members to verify their accounts, helping everyone feel more confident about who they&apos;re connecting with.</span><span className="verification-copy--mobile">Verify your account to help build trust with the people you connect with.</span></p>}<Link to="/settings#verification-settings">{verified || pending ? 'View status' : 'Verify account'}</Link></div><VerificationPortraits /></section>
    <section className="client-projects" aria-label="Your service activity"><div className="client-projects__tabs" aria-label="Activity views">{([{ id: 'upcoming', label: 'Upcoming' }, { id: 'today', label: 'Today' }, { id: 'past', label: 'Past' }] as const).map(view => <button type="button" key={view.id} className={activityView === view.id ? 'is-active' : ''} aria-pressed={activityView === view.id} onClick={() => setActivityView(view.id)}>{view.label}</button>)}</div><div className="client-projects__body">{bookings.isPending || requests.isPending ? <p role="status">Loading activity…</p> : bookings.isError || requests.isError ? <p role="alert">Your activity could not be loaded.</p> : visibleActivity.length ? <div className="client-projects__list">{visibleActivity.map(item => <Link key={item.id} to={item.href}><span>{item.title}</span><small>{item.detail}</small></Link>)}</div> : <div className="client-projects__empty"><p>{activityView === 'upcoming' ? 'You don’t have any upcoming services yet.' : activityView === 'today' ? 'You don’t have any services scheduled for today.' : 'You don’t have any past services yet.'}</p></div>}</div></section>
  </div></main><div className="landing-page client-dashboard-footer"><LandingFooter /></div></>;
}
