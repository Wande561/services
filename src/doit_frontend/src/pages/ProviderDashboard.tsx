import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, FileText, Wallet, X } from 'lucide-react';
import LandingFooter from '../components/LandingFooter';
import { VerificationPortraits } from './Dashboard';
import { myVerification } from '../utils/verification';
import { useAuth } from '../contexts/AppContext';
import { quotes } from '../utils/quotes';
import { accountBookings } from '../utils/bookings';
import './provider-dashboard.css';

type Item = { id: string; title: string; person: string; status: string; date: string; href: string; kind: 'request' | 'booking' };
const day = (value: string | Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
const dateLabel = (value: string) => new Intl.DateTimeFormat('en-ZA', { timeZone: 'Africa/Johannesburg', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(value));

function VerificationNotice({ accountId, tier, preview }: { accountId: string; tier?: string; preview: boolean }) {
  const verification = useQuery(myVerification(preview ? '' : accountId));
  const storageKey = `atlas-verification-dismissed:${preview ? 'preview' : accountId}`;
  const [dismissed, setDismissed] = useState(() => { try { return localStorage.getItem(storageKey) === '1'; } catch { return false; } });
  if (dismissed) return null;
  const currentTier = verification.data?.tier ?? tier;
  const verified = !!currentTier && currentTier !== 'Basic';
  const pending = verification.data?.submission?.status === 'Pending';
  const title = verified ? 'Your profile is verified' : pending ? 'Verification is in review' : 'Verify your profile';
  return <section className="provider-dash__verification" aria-label="Profile verification">
    <div className="provider-dash__verification-copy"><h2>{title}</h2><p>{verified ? 'View your verification status.' : pending ? 'We’ll let you know when the review is complete.' : 'Help clients feel confident working with you.'}</p><Link to={preview ? '#' : '/settings#verification-settings'}>{verified || pending ? 'View status' : 'Verify profile'}</Link></div>
    <VerificationPortraits />
    <button type="button" className="provider-dash__verification-close" aria-label="Dismiss verification notice" onClick={() => { setDismissed(true); try { localStorage.setItem(storageKey, '1'); } catch { /* Still dismiss for this visit. */ } }}><X size={18} /></button>
  </section>;
}

export default function ProviderDashboard({ preview = false }: { preview?: boolean }) {
  const { currentUser } = useAuth();
  const id = preview ? '' : currentUser?.id ?? '';
  const bookings = useQuery(accountBookings(id));
  const requests = useQuery(quotes(id));
  const [filter, setFilter] = useState<'all' | 'request' | 'booking'>('all');
  const today = day(new Date());
  const future = (days: number) => new Date(Date.now() + days * 86400000).toISOString();
  const demo: Item[] = [
    { id: '1', title: 'Kitchen tap repair', person: 'Nomsa M.', status: 'New request', date: future(1), href: '#', kind: 'request' },
    { id: '2', title: 'Bathroom installation', person: 'Daniel P.', status: 'Confirmed', date: future(2), href: '#', kind: 'booking' },
    { id: '3', title: 'Geyser assessment', person: 'Thabo N.', status: 'Quote requested', date: future(4), href: '#', kind: 'request' },
  ];
  const items: Item[] = preview ? demo : [
    ...(requests.data ?? []).filter(item => !item.booking && !['Declined', 'SlotUnavailable'].includes(item.status)).map(item => ({ id: `q-${item.id}`, title: item.listing.title, person: item.client?.user?.name || 'Client', status: item.status, date: item.preferredAt, href: `/quotes?${new URLSearchParams({ request: item.id })}`, kind: 'request' as const })),
    ...(bookings.data ?? []).filter(item => !['Completed', 'Cancelled', 'Declined'].includes(item.status)).map(item => ({ id: `b-${item.id}`, title: item.serviceTitle, person: item.clientName || 'Client', status: item.status, date: item.startsAt, href: `/bookings?${new URLSearchParams({ booking: item.id })}`, kind: 'booking' as const })),
  ];
  const sorted = items.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const shown = sorted.filter(item => filter === 'all' || item.kind === filter);
  const requestCount = items.filter(item => item.kind === 'request').length;
  const upcomingCount = items.filter(item => item.kind === 'booking' && day(item.date) >= today).length;
  const completedRevenueCents = (bookings.data ?? []).filter(booking => booking.status === 'Completed').reduce((total, booking) => total + (booking.payments ?? []).filter(payment => !payment.voidedAt).reduce((sum, payment) => sum + payment.amountCents, 0), 0);
  const completedRevenue = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', minimumFractionDigits: 2 }).format((preview ? 275000 : completedRevenueCents) / 100);
  const name = preview ? 'Alex' : currentUser?.name?.split(' ')[0] || 'Atlas';
  const loading = !preview && (bookings.isPending || requests.isPending);
  const error = !preview && (bookings.isError || requests.isError);
  return <><main className="provider-dash">
    {preview && <div className="provider-dash__preview">LOCAL DESIGN PREVIEW <span>Sample data · No account needed</span><Link to="/signin?role=provider">Sign in instead</Link></div>}
    <div className="provider-dash__wrap">
      <header className="provider-dash__hero"><div><h1>Welcome, {name}!</h1></div><Link className="provider-dash__hero-link" to={preview ? '#' : '/provider-dashboard/listings'}>Manage your services</Link></header>
      <section className="provider-dash__summary" aria-label="Your work at a glance">
        <div className="provider-dash__summary-heading"><strong>Overview</strong><span>Requests, bookings and payments</span></div>
        <div className="provider-dash__summary-metrics">
          <Link to={preview ? '#' : '/quotes'}><strong>{loading || error ? '—' : requestCount}</strong><p><FileText size={14} aria-hidden="true" /> Open requests</p></Link>
          <Link to={preview ? '#' : '/bookings'}><strong>{loading || error ? '—' : upcomingCount}</strong><p><CalendarDays size={14} aria-hidden="true" /> Upcoming bookings</p></Link>
          <Link to={preview ? '#' : '/bookings'}><strong className="provider-dash__revenue">{!preview && (bookings.isPending || bookings.isError) ? '—' : completedRevenue}</strong><p><Wallet size={14} aria-hidden="true" /> Completed revenue</p><small>Recorded payments for completed jobs</small></Link>
        </div>
      </section>
      {(preview || id) && <VerificationNotice key={preview ? 'preview' : id} accountId={id} tier={currentUser?.profile?.verificationTier} preview={preview} />}
      <div className="provider-dash__content"><section className="provider-dash__activity"><div className="provider-dash__section-head"><div><h2>Your activity<span>.</span></h2></div><Link to={preview ? '#' : '/activity'}>View all activity</Link></div><div className="provider-dash__tabs" aria-label="Filter activity">{([{id:'all',label:'All activity'}, {id:'request',label:'Requests'}, {id:'booking',label:'Bookings'}] as const).map(tab => <button type="button" aria-pressed={filter === tab.id} className={filter === tab.id ? 'active' : ''} onClick={() => setFilter(tab.id)} key={tab.id}>{tab.label}</button>)}</div>
        {loading ? <div className="provider-dash__empty" role="status">Loading your activity…</div> : error ? <div className="provider-dash__empty" role="alert">Your activity couldn’t be loaded. Please try again.</div> : shown.length ? <div className="provider-dash__list">{shown.slice(0,5).map(item => <Link to={item.href} key={item.id} className="provider-dash__row"><span className="provider-dash__row-icon">{item.kind === 'request' ? <FileText size={19} /> : <CalendarDays size={19} />}</span><span className="provider-dash__row-main"><strong>{item.title}</strong><small>{item.person} · {dateLabel(item.date)}</small></span><span className="provider-dash__status">{item.status}</span></Link>)}</div> : <div className="provider-dash__empty"><CheckCircle2 size={22} /><strong>{filter === 'request' ? 'No open requests.' : filter === 'booking' ? 'No active bookings.' : 'No active requests or bookings.'}</strong></div>}
      </section><aside className="provider-dash__aside"><div className="provider-dash__next"><div className="provider-dash__aside-heading"><span>UP NEXT</span></div>{loading ? <p role="status">Loading your next booking…</p> : error ? <p>Booking information is unavailable.</p> : sorted.find(item => item.kind === 'booking' && day(item.date) >= today) ? <><h3>{sorted.find(item => item.kind === 'booking' && day(item.date) >= today)?.title}</h3><p>{dateLabel(sorted.find(item => item.kind === 'booking' && day(item.date) >= today)!.date)}</p><Link to={preview ? '#' : '/bookings'}>View booking</Link></> : <><h3>No upcoming bookings.</h3><p>Your next booking will appear here.</p></>}</div></aside></div>
    </div>
  </main><div className="landing-page client-dashboard-footer"><LandingFooter /></div></>;
}
