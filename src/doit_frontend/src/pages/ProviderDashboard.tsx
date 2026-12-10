import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, FileText, X } from 'lucide-react';
import LandingFooter from '../components/LandingFooter';
import { VerificationPortraits } from './Dashboard';
import { myVerification } from '../utils/verification';
import { useAuth } from '../contexts/AppContext';
import { quotes } from '../utils/quotes';
import { accountBookings } from '../utils/bookings';
import './provider-dashboard.css';
import './provider-dashboard-v2.css';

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
    <div className="provider-dash__verification-copy"><h2>{title}{!verified && !pending && <svg className="provider-dash__verify-badge" width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><path fill="#5ea2e8" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" /><path d="m9 12 2 2 4-4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>}</h2><p>{verified ? 'View your verification status.' : pending ? 'We’ll let you know when the review is complete.' : 'Help clients feel confident working with you.'}</p><Link to={preview ? '#' : '/settings#verification-settings'}>{verified || pending ? 'View status' : 'Verify profile'} <ArrowRight size={14} aria-hidden="true" /></Link></div>
    <VerificationPortraits />
    <button type="button" className="provider-dash__verification-close" aria-label="Dismiss verification notice" onClick={() => { setDismissed(true); try { localStorage.setItem(storageKey, '1'); } catch { /* Still dismiss for this visit. */ } }}><X size={18} /></button>
  </section>;
}

export default function ProviderDashboard({ preview = false }: { preview?: boolean }) {
  const { currentUser } = useAuth();
  const id = preview ? '' : currentUser?.id ?? '';
  const bookings = useQuery(accountBookings(id));
  const requests = useQuery(quotes(id));
  const [filter, setFilter] = useState<'all' | 'today' | 'past'>('all');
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
  const shown = sorted.filter(item => filter === 'all' || (filter === 'today' ? day(item.date) === today : day(item.date) < today));
  const loading = !preview && (bookings.isPending || requests.isPending);
  const error = !preview && (bookings.isError || requests.isError);
  return <><main className="provider-dash provider-dash--v2">
    <div className="provider-dash__wrap">
      {(preview || id) && <VerificationNotice key={preview ? 'preview' : id} accountId={id} tier={currentUser?.profile?.verificationTier} preview={preview} />}
      <div className="provider-dash__content"><section className="provider-dash__activity"><div className="provider-dash__section-head"><div><h2>Your activity<span>.</span></h2></div><Link to={preview ? '#' : '/activity'}>View all activity</Link></div><div className="provider-dash__tabs" aria-label="Filter activity">{([{id:'all',label:'All activity'}, {id:'today',label:'Today'}, {id:'past',label:'Past'}] as const).map(tab => <button type="button" aria-pressed={filter === tab.id} className={filter === tab.id ? 'active' : ''} onClick={() => setFilter(tab.id)} key={tab.id}>{tab.label}</button>)}</div>
        {loading ? <div className="provider-dash__empty" role="status">Loading your activity…</div> : error ? <div className="provider-dash__empty" role="alert">Your activity couldn’t be loaded. Please try again.</div> : shown.length ? <div className="provider-dash__list">{shown.slice(0,5).map(item => <Link to={item.href} key={item.id} className="provider-dash__row"><span className="provider-dash__row-icon">{item.kind === 'request' ? <FileText size={19} /> : <CalendarDays size={19} />}</span><span className="provider-dash__row-main"><strong>{item.title}</strong><small>{item.person} · {dateLabel(item.date)}</small></span><span className="provider-dash__status">{item.status}</span></Link>)}</div> : <div className="provider-dash__empty"><CalendarDays className="provider-dash__empty-icon" size={36} strokeWidth={1.3} aria-hidden="true" /><strong>{filter === 'today' ? 'Nothing scheduled for today.' : filter === 'past' ? 'No past activity yet.' : 'No active requests or bookings.'}</strong><p>When clients reach out or book a service, it will appear here.</p></div>}
      </section><aside className="provider-dash__aside"><div className="provider-dash__next"><div className="provider-dash__aside-heading"><span>UP NEXT</span></div>{loading ? <p role="status">Loading your next booking…</p> : error ? <p>Booking information is unavailable.</p> : sorted.find(item => item.kind === 'booking' && day(item.date) >= today) ? <><h3>{sorted.find(item => item.kind === 'booking' && day(item.date) >= today)?.title}</h3><p>{dateLabel(sorted.find(item => item.kind === 'booking' && day(item.date) >= today)!.date)}</p><Link to={preview ? '#' : '/bookings'}>View booking</Link></> : <><h3>No upcoming bookings.</h3><p>Your next booking will appear here.</p><div className="provider-dash__next-art" aria-hidden="true"><CalendarDays size={76} strokeWidth={0.9} /></div></>}</div></aside></div>
    </div>
  </main><div className="landing-page client-dashboard-footer"><LandingFooter /></div></>;
}
