import { useEffect, useRef } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import { notificationLabel } from '../pages/Notifications';
import { apiRequest } from '../utils/apiRequest';
import { bookingHistoryPath, formatInboxTime, inboxKey, inboxUnread, messagePath, notifications, quoteMessagePath, readNotifications } from '../utils/inbox';
import { quoteAlerts, quoteKey } from '../utils/quotes';
import { myReliability, reliabilityKey } from '../utils/reliability';

export default function NotificationMenu() {
  const { currentUser } = useAuth();
  const id = currentUser?.id ?? '';
  const ref = useRef<HTMLDetailsElement>(null);
  const cache = useQueryClient();
  const alerts = useInfiniteQuery(notifications(id));
  const unread = useQuery(inboxUnread(id));
  const quotes = useQuery(quoteAlerts(id));
  const reliability = useQuery(myReliability(id));
  const read = useMutation({ mutationFn: readNotifications, onSettled: () => cache.invalidateQueries({ queryKey: [...inboxKey, id] }) });
  const quoteRead = useMutation({ mutationFn: (alertId: string) => apiRequest(`/quotes/alerts/${encodeURIComponent(alertId)}/read`, { method: 'PATCH' }), onSettled: () => cache.invalidateQueries({ queryKey: quoteKey }) });
  const readAll = useMutation({ mutationFn: async () => { await Promise.all([readNotifications(), apiRequest('/quotes/alerts/read-all', { method: 'PATCH' }), apiRequest('/reliability/alerts/read-all', { method: 'PATCH' })]); }, onSettled: () => Promise.all([cache.invalidateQueries({ queryKey: [...inboxKey, id] }), cache.invalidateQueries({ queryKey: quoteKey }), cache.invalidateQueries({ queryKey: reliabilityKey })]) });
  useEffect(() => { const close = (event: PointerEvent) => { if (ref.current?.open && event.target instanceof Node && !ref.current.contains(event.target)) ref.current.open = false; }; document.addEventListener('pointerdown', close); return () => document.removeEventListener('pointerdown', close); }, []);
  const items = alerts.data?.pages.flatMap(page => page.items) ?? [];
  const quoteItems = quotes.data ?? [];
  const reliabilityItems = reliability.data?.alerts ?? [];
  const count = (unread.data?.notifications ?? 0) + quoteItems.filter(item => !item.readAt).length + reliabilityItems.filter(item => !item.readAt).length;
  const empty = !items.length && !quoteItems.length && !reliabilityItems.length;
  const closeMenu = () => { if (ref.current) ref.current.open = false; };
  return <details ref={ref} className="client-notifications"><summary className="client-navbar__icon" aria-label={`Notifications${count ? `, ${count} unread` : ''}`}><Bell aria-hidden="true" />{count > 0 && <span className="client-navbar__dot" />}</summary><div className="client-notifications__panel"><div className="client-notifications__header"><span><Bell size={17} aria-hidden="true" /> Notifications ({count})</span>{count > 0 && <button type="button" disabled={readAll.isPending} onClick={() => readAll.mutate()}>Mark all as read</button>}</div><div className="client-notifications__body">{(alerts.isPending || quotes.isPending || reliability.isPending) && <p className="client-notifications__status" role="status">Loading notifications…</p>}{(alerts.isError || quotes.isError || reliability.isError || readAll.isError || read.isError || quoteRead.isError) && <p className="client-notifications__status" role="alert">Some notifications could not be loaded or updated. Please try again.</p>}{alerts.isSuccess && quotes.isSuccess && reliability.isSuccess && empty && <div className="client-notifications__empty"><svg viewBox="0 0 120 88" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 52h80v29H20zM31 52c-4-16 5-31 21-31 8 0 13 3 19 7 6 4 10 0 16 0 9 0 14 6 13 15M31 44c10-3 19-2 27 3h33M48 59h24"/><path d="M48 21c-2 12-9 18-19 18M77 28c-3 6-3 11 4 13 6 1 10-3 12-8" fill="currentColor"/></svg><strong>No notifications yet</strong><p>When there’s news about your services, you’ll see it here.</p></div>}{!empty && <div className="client-notifications__list">{reliabilityItems.map(item => <Link key={`r-${item.id}`} to="/reliability" onClick={closeMenu}><span>{item.message}</span><small>{formatInboxTime(item.createdAt)}</small></Link>)}{quoteItems.map(item => <Link key={`q-${item.id}`} to={`/quotes?${new URLSearchParams({ request: item.requestId })}`} onClick={() => { if (!item.readAt) quoteRead.mutate(item.id); closeMenu(); }}><span>{item.message}</span><small>{item.request.listing.title} · {formatInboxTime(item.createdAt)}</small></Link>)}{items.map(item => { const destination = item.quoteRequestId ? quoteMessagePath(item.quoteRequestId) : item.kind === 'MessageReceived' ? messagePath(item.bookingId!) : bookingHistoryPath(item.bookingId!); return <Link key={item.id} to={destination} onClick={() => { if (!item.read) read.mutate(item.id); closeMenu(); }}><span>{notificationLabel(item).title}{!item.read && <i aria-label="Unread" />}</span><small>{item.serviceTitle} · {formatInboxTime(item.createdAt)}</small></Link>; })}{alerts.hasNextPage && <button className="client-notifications__more" type="button" disabled={alerts.isFetching} onClick={() => alerts.fetchNextPage()}>Load older notifications</button>}</div>}</div></div></details>;
}
