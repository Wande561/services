import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import { accountBookings } from '../utils/bookings';
import { quotes } from '../utils/quotes';
import { myVerification } from '../utils/verification';
import Quotes from './Quotes';
import Bookings from './Bookings';

export default function ClientActivity() {
  const { currentUser } = useAuth();
  const id = currentUser?.id ?? '';
  const bookings = useQuery(accountBookings(id));
  const requests = useQuery(quotes(id));
  const verification = useQuery(myVerification(id));
  const tier = verification.data?.tier ?? currentUser?.profile?.verificationTier;
  const verified = tier && tier !== 'Basic';
  const pending = verification.data?.submission?.status === 'Pending';
  const activeBookings = (bookings.data ?? []).filter(item => item.status === 'Pending' || item.status === 'Confirmed');
  const activeQuotes = (requests.data ?? []).filter(item => !item.booking && ['Pending', 'Quoted', 'RevisionRequested', 'DepositPending'].includes(item.status));
  return <main className="client-activity"><div className="client-activity__shell">
    <div className="client-activity__layout"><div className="client-activity__main">
      <section className="client-activity__card"><div className="client-activity__card-head"><h1>Bookings</h1></div><Bookings embedded /></section>
      <section className="client-activity__card"><div className="client-activity__card-head"><h2>Quote requests</h2></div><Quotes embedded /></section>
    </div><aside className="client-activity__aside"><section className="client-activity__card"><h2>Account verification</h2><p>{verified ? 'Your identity is verified.' : pending ? 'Your verification is in review.' : 'Verify your account to build trust with local providers.'}</p><Link className="client-activity__button" to="/settings#verification-settings">{verified || pending ? 'View status' : 'Verify account'}</Link></section><section className="client-activity__card"><h2>Your activity</h2><div className="client-activity__stats"><div><span>Active bookings</span><strong>{bookings.isSuccess ? activeBookings.length : '—'}</strong></div><div><span>Active quotes</span><strong>{requests.isSuccess ? activeQuotes.length : '—'}</strong></div><div><span>Completed bookings</span><strong>{bookings.isSuccess ? bookings.data.filter(item => item.status === 'Completed').length : '—'}</strong></div></div><Link className="client-activity__text-link" to="/dashboard?view=payments">View payments <ArrowUpRight size={14} aria-hidden="true" /></Link></section><section className="client-activity__card"><h2>Need help?</h2><p>Get support with your account or a service.</p><Link className="client-activity__button" to="/complaints">Help and support</Link></section></aside></div>
  </div></main>;
}
