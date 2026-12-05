import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CalendarDays, MessageSquare, Receipt, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import type { AppNotification } from '../types';
import { apiRequest } from '../utils/apiRequest';
import { myReliability, reliabilityKey } from '../utils/reliability';
import { quoteAlerts, quoteKey } from '../utils/quotes';
import { bookingHistoryPath, formatInboxTime, inboxKey, inboxUnread, messagePath, quoteMessagePath, notifications, readNotifications } from '../utils/inbox';
import LandingFooter from '../components/LandingFooter';

export function notificationLabel(notification: AppNotification) {
  switch (notification.kind) {
    case 'BookingRequested': return { title: 'New booking request', icon: CalendarDays };
    case 'BookingStatusChanged':
      return { title: notification.bookingStatus ? `Your booking is ${notification.bookingStatus.toLowerCase()}` : 'Your booking was updated', icon: CalendarDays };
    case 'MessageReceived': return { title: 'New message', icon: MessageSquare };
    case 'ServiceCompletionConfirmation': return { title: 'Service completion confirmed', icon: CalendarDays };
    case 'AppointmentReminder': return { title: 'Your appointment is coming up', icon: CalendarDays };
    case 'ReviewReceived': return { title: 'You received a review', icon: Star };
    case 'PaymentRecorded': return { title: 'Payment recorded', icon: Receipt };
    case 'PaymentVoided': return { title: 'Payment record voided', icon: Receipt };
  }
}

export default function Notifications() {
  const { currentUser } = useAuth();
  const accountId = currentUser?.id ?? '';
  const alerts = useInfiniteQuery(notifications(accountId));
  const unread = useQuery(inboxUnread(accountId));
  const quoteNotices = useQuery(quoteAlerts(accountId));
  const reliability = useQuery(myReliability(accountId));
  const queryClient = useQueryClient();
  const read = useMutation({
    mutationFn: readNotifications,
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...inboxKey, accountId] }),
  });
  const reliabilityReadAll = useMutation({ mutationFn: () => apiRequest('/reliability/alerts/read-all', { method: 'PATCH' }), onSettled: () => queryClient.invalidateQueries({ queryKey: reliabilityKey }) });
  const quoteReadAll = useMutation({ mutationFn: () => apiRequest('/quotes/alerts/read-all', { method: 'PATCH' }), onSettled: () => queryClient.invalidateQueries({ queryKey: quoteKey }) });
  const quoteRead = useMutation({ mutationFn: (id: string) => apiRequest(`/quotes/alerts/${id}/read`, { method: 'PATCH' }), onSettled: () => queryClient.invalidateQueries({ queryKey: quoteKey }) });
  const items = alerts.data?.pages.flatMap(page => page.items) ?? [];

  return (
    <><main className="polished-page notifications-page min-h-screen bg-gray-900 px-4 py-12 text-white sm:px-6">
      <div className="notifications-shell">
        <header className="workspace-page-header notifications-header">
          <div>
            <h1 className="mt-2 text-3xl font-bold">Notifications</h1><p className="notifications-intro">Updates about your bookings, quotes and messages.</p>
          </div>
          <button type="button" className="btn-secondary disabled:opacity-50"
            disabled={read.isPending || quoteReadAll.isPending || reliabilityReadAll.isPending || !(unread.data?.notifications || items.some(alert => !alert.read) || quoteNotices.data?.some(alert => !alert.readAt) || reliability.data?.alerts.some(alert => !alert.readAt))}
            onClick={() => { read.mutate(undefined); quoteReadAll.mutate(); reliabilityReadAll.mutate(); }}>Mark all as read</button>
        </header>
        {alerts.isPending && <p role="status" className="text-gray-300">Loading notifications…</p>}
        {alerts.isError && <p role="alert" className="text-red-300">
          {alerts.error.message} <button type="button" className="underline" onClick={() => alerts.refetch()}>Try again</button>
        </p>}
        {read.isError && <p role="alert" className="mb-3 text-red-300">{read.error.message}</p>}
        {quoteReadAll.isError && <p role="alert" className="mb-3 text-red-300">{quoteReadAll.error.message}</p>}
        {reliabilityReadAll.isError && <p role="alert" className="mb-3 text-red-300">{reliabilityReadAll.error.message}</p>}
        {alerts.isSuccess && quoteNotices.isSuccess && reliability.isSuccess && items.length === 0 && quoteNotices.data.length === 0 && reliability.data.alerts.length === 0 && (
          <div className="notifications-empty">
            <span className="notifications-empty__icon"><Bell aria-hidden="true" /></span><div><strong>You’re all caught up</strong><p>When there’s an update, you’ll find it here.</p></div>
          </div>
        )}
        {quoteNotices.isError && <p role="alert" className="mb-3 text-red-300">Could not load quote notifications. <button type="button" className="underline" onClick={() => quoteNotices.refetch()}>Try again</button></p>}
        {reliability.isError && <p role="alert" className="mb-3 text-red-300">Could not load reliability updates.</p>}
        {(items.length > 0 || (quoteNotices.data?.length ?? 0) > 0 || (reliability.data?.alerts.length ?? 0) > 0) && <ul className="notifications-list">
          {reliability.data?.alerts.map(alert => <li key={alert.id} className="notification-row notification-row--reliability flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-700 bg-gray-800 p-4"><Link to="/reliability" className="flex items-start gap-3"><Bell aria-hidden="true" className="mt-1 h-5 w-5 text-emerald-300" /><span className="notification-row__content"><span className="block font-medium">{alert.message}{!alert.readAt && <span className="ml-2 text-xs text-emerald-300">Unread</span>}</span><span className="block text-xs text-gray-400">{formatInboxTime(alert.createdAt)}</span></span></Link></li>)}
          {quoteNotices.data?.map(alert => <li key={alert.id} className="notification-row flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-700 bg-gray-800 p-4">
            <Link to={`/quotes?${new URLSearchParams({ request: alert.requestId })}`} onClick={() => { if (!alert.readAt) quoteRead.mutate(alert.id); }} className="flex items-start gap-3">
              <Bell aria-hidden="true" className="mt-1 h-5 w-5 text-emerald-300" /><span className="notification-row__content"><span className="block font-medium">{alert.message}{!alert.readAt && <span className="ml-2 text-xs text-emerald-300">Unread</span>}</span><span className="block text-sm text-gray-300">{alert.request.listing.title}</span><span className="block text-xs text-gray-400">{formatInboxTime(alert.createdAt)}</span></span>
            </Link>
            {!alert.readAt && <button type="button" className="text-sm text-emerald-300 underline" onClick={() => quoteRead.mutate(alert.id)}>Mark as read</button>}
          </li>)}
          {items.map(notification => {
            const { title, icon: Icon } = notificationLabel(notification);
            const destination = notification.quoteRequestId ? quoteMessagePath(notification.quoteRequestId) : notification.kind === 'MessageReceived' ? messagePath(notification.bookingId!) : bookingHistoryPath(notification.bookingId!);
            return (
              <li key={notification.id} className="notification-row flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-700 bg-gray-800 p-4">
                <Link to={destination} className="flex min-w-0 items-start gap-3 hover:text-orange-300"
                  onClick={() => { if (!notification.read) read.mutate(notification.id); }}>
                  <Icon aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-orange-300" />
                  <div className="notification-row__content">
                    <p className="font-medium">{title}{!notification.read && <span className="ml-2 text-xs text-orange-200">Unread</span>}</p>
                    <p className="break-words text-sm text-gray-300">{notification.serviceTitle}</p>
                    <p className="mt-1 text-xs text-gray-400">{formatInboxTime(notification.createdAt)}</p>
                  </div>
                </Link>
                {!notification.read && <button type="button" disabled={read.isPending} className="text-sm text-orange-300 hover:underline"
                  onClick={() => read.mutate(notification.id)}>Mark as read</button>}
              </li>
            );
          })}
        </ul>}
        {alerts.hasNextPage && <button type="button" disabled={alerts.isFetching} className="btn-secondary mt-5"
          onClick={() => alerts.fetchNextPage()}>Load older notifications</button>}
      </div>
    </main><div className="landing-page client-dashboard-footer"><LandingFooter /></div></>
  );
}
