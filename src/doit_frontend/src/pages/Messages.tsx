import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import PresenceStatus from '../components/PresenceStatus';
import { Search, SlidersHorizontal, Star, Tag } from 'lucide-react';
import { bookingHistoryPath, conversations, formatInboxTime, inboxKey, messagePath, messageThread, readMessages, sendMessage } from '../utils/inbox';

function ConversationPanel({ accountId, bookingId, starred, onToggleStar }: { accountId: string; bookingId: string; starred: boolean; onToggleStar: () => void }) {
  const thread = useInfiniteQuery(messageThread(accountId, bookingId));
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState('');
  const messageList = useRef<HTMLDivElement>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: [...inboxKey, accountId] });
  const send = useMutation({
    mutationFn: (text: string) => sendMessage(bookingId, text),
    onSuccess: async () => {
      setDraft('');
      await refresh();
    },
  });
  const { mutate: markSeen, isError: readFailed, variables: readBatches } = useMutation({
    mutationFn: (batches: string[][]) => Promise.all(batches.map(ids => readMessages(bookingId, ids))),
    onSuccess: refresh,
    retry: 1,
  });

  useEffect(() => {
    const batches = thread.data?.pages
      .map(page => page.items.filter(message => message.kind === 'message' && !message.mine && !message.read).map(message => message.id))
      .filter(ids => ids.length > 0);
    if (batches?.length) markSeen(batches);
  }, [thread.data, markSeen]);

  const openingPage = thread.data?.pages[0];
  const newestMessage = openingPage?.items[0]?.id;
  useEffect(() => {
    if (messageList.current) messageList.current.scrollTop = messageList.current.scrollHeight;
  }, [newestMessage]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (text && !send.isPending) send.mutate(text);
  }

  return (
    <section aria-label="Conversation" className="message-panel min-w-0 rounded-xl border border-gray-700 bg-gray-800">
      {thread.isPending && <p role="status" className="p-5 text-gray-300">Loading conversation…</p>}
      {thread.isError && (
        <p role="alert" className="p-5 text-red-300">
          {thread.error.message} <button type="button" className="underline" onClick={() => thread.refetch()}>Try again</button>
        </p>
      )}
      {openingPage && !thread.isError && (
        <>
          <header className="message-panel__header">
            <span className="messages-thread__avatar" aria-hidden="true">{initials(openingPage.contactName)}</span>
            <div className="message-panel__contact"><h2>{openingPage.contactName}</h2><PresenceStatus userId={openingPage.contactId} /></div>
            <button type="button" className="message-panel__star" aria-label={starred ? 'Remove star from conversation' : 'Star conversation'} aria-pressed={starred} onClick={onToggleStar}><Star size={18} fill={starred ? 'currentColor' : 'none'} aria-hidden="true" /></button>
          </header>
          <div ref={messageList} className="max-h-[55vh] min-h-44 space-y-3 overflow-y-auto p-4">
            {thread.hasNextPage && (
              <button type="button" disabled={thread.isFetching} className="text-sm text-orange-300 hover:underline"
                onClick={() => thread.fetchNextPage()}>Load earlier messages</button>
            )}
            {openingPage.items.length === 0 && <p className="text-sm text-gray-300">No messages yet.</p>}
            {thread.data.pages.slice().reverse().flatMap(page => page.items.slice().reverse()).map(message => message.kind !== 'message' ? (
              <div key={message.id} className="text-center text-xs text-gray-300"><span className="message-event inline-block rounded-full bg-gray-700 px-3 py-1">{message.body} · {formatInboxTime(message.createdAt)}</span></div>
            ) : (
              <div key={message.id} className={`flex ${message.mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`message-bubble max-w-[85%] rounded-xl px-3 py-2 ${message.mine ? 'is-mine bg-orange-900/60' : 'bg-gray-700'}`}>
                  <p className="whitespace-pre-wrap break-words">{message.body}</p>
                  <p className="mt-1 text-xs text-gray-300">
                    {formatInboxTime(message.createdAt)}{message.mine && message.read ? ' · Read' : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {openingPage.closed ? <p className="border-t border-gray-700 p-4 text-sm text-gray-300">This conversation is closed. You can message again when another quotation is requested or booking is created.</p> : <form className="space-y-3 border-t border-gray-700 p-4" onSubmit={submit}>
            <label className="sr-only" htmlFor="message-body">Message</label>
            <textarea id="message-body" rows={3} required maxLength={2000} value={draft} disabled={send.isPending}
              onChange={event => setDraft(event.target.value)} placeholder="Write a message…" className="w-full rounded-lg border border-gray-600 bg-gray-900 p-3" />
            {send.isError && <p role="alert" className="text-sm text-red-300">{send.error.message}</p>}
            {readFailed && <p role="alert" className="text-sm text-red-300">
              Could not mark messages as read.{' '}
              <button type="button" className="underline" onClick={() => readBatches && markSeen(readBatches)}>Try again</button>
            </p>}
            <button type="submit" disabled={send.isPending || !draft.trim()} className="btn-primary disabled:opacity-50">
              {send.isPending ? 'Sending…' : 'Send message'}
            </button>
          </form>}
        </>
      )}
    </section>
  );
}

function ConversationOverview({ accountId, bookingId }: { accountId: string; bookingId: string }) {
  const { currentUser } = useAuth();
  const thread = useInfiniteQuery(messageThread(accountId, bookingId));
  const details = thread.data?.pages[0];
  if (!details || thread.isError) return null;
  const destination = details.activeBookingId ? bookingHistoryPath(details.activeBookingId) : details.quoteRequestId ? `/quotes?${new URLSearchParams({ request: details.quoteRequestId })}` : null;
  return <aside className="messages-overview" aria-label="Conversation overview"><h2>Overview</h2><div className="messages-overview__section"><h3>Service</h3><p>{details.serviceTitle}</p>{destination && <Link to={destination}>{details.activeBookingId ? 'View booking' : 'View quote request'}</Link>}</div><div className="messages-overview__section"><h3>About</h3><div className="messages-overview__person"><span className="messages-thread__avatar" aria-hidden="true">{initials(details.contactName)}</span><div><strong>{details.contactName}</strong><PresenceStatus userId={details.contactId} /></div></div>{currentUser?.profile?.role === 'client' && <Link to={`/providers/${encodeURIComponent(details.contactId)}`}>View profile</Link>}</div></aside>;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase() || 'A';
}

function listTime(value: string) {
  const date = new Date(value);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return new Intl.DateTimeFormat('en-ZA', { hour: '2-digit', minute: '2-digit' }).format(date);
  return new Intl.DateTimeFormat('en-ZA', { month: 'short', day: 'numeric' }).format(date);
}

export default function Messages() {
  const { currentUser } = useAuth();
  const accountId = currentUser?.id ?? '';
  const [params] = useSearchParams();
  const bookingId = params.get('booking');
  const threads = useQuery(conversations(accountId));
  const [filter, setFilter] = useState<'all' | 'unread' | 'starred'>('all');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [starred, setStarred] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem('atlasveld-message-stars') || '[]') as string[]); } catch { return new Set(); }
  });
  const items = threads.data ?? [];
  const normalized = query.trim().toLowerCase();
  const visible = items.filter(thread => {
    if (filter === 'unread' && thread.unread < 1) return false;
    if (filter === 'starred' && !starred.has(thread.bookingId)) return false;
    if (normalized && !`${thread.contactName} ${thread.serviceTitle} ${thread.latest.body}`.toLowerCase().includes(normalized)) return false;
    return true;
  });
  const reset = () => { setFilter('all'); setQuery(''); };
  const toggleStar = (threadId: string) => {
    setStarred(previous => {
      const next = new Set(previous);
      if (next.has(threadId)) next.delete(threadId); else next.add(threadId);
      localStorage.setItem('atlasveld-message-stars', JSON.stringify([...next]));
      return next;
    });
  };

  return (
    <main className="messages-page">
      <div className={`messages-shell${bookingId ? ' messages-shell--active' : ''}`}>
        <aside className="messages-sidebar">
          <header className="messages-sidebar__head">
            <h1>Inbox</h1>
            <div className="messages-sidebar__tools">
              <button type="button" aria-label={searchOpen ? 'Close search' : 'Search inbox'} aria-pressed={searchOpen} onClick={() => setSearchOpen(open => !open)}><Search size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Reset filters" onClick={reset}><SlidersHorizontal size={18} aria-hidden="true" /></button>
            </div>
          </header>
          {searchOpen && <div className="messages-search"><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search inbox" aria-label="Search inbox" maxLength={120} autoFocus /></div>}
          <div className="messages-filters">
            <button type="button" className={filter === 'unread' ? 'is-active' : ''} aria-pressed={filter === 'unread'} onClick={() => setFilter(current => current === 'unread' ? 'all' : 'unread')}>Unread</button>
            <button type="button" className={filter === 'starred' ? 'is-active' : ''} aria-pressed={filter === 'starred'} onClick={() => setFilter(current => current === 'starred' ? 'all' : 'starred')}><Star size={13} aria-hidden="true" /> Starred</button>
            <button type="button" className="messages-filters__clear" aria-label="Clear filters" onClick={reset}><Tag size={14} aria-hidden="true" /></button>
          </div>
          <div className="messages-sidebar__body">
            {threads.isPending && <p className="messages-sidebar__status" role="status">Loading inbox…</p>}
            {threads.isError && <p className="messages-sidebar__status" role="alert">{threads.error.message} <button type="button" onClick={() => threads.refetch()}>Try again</button></p>}
            {threads.isSuccess && items.length === 0 && <p className="messages-sidebar__empty">Your inbox is empty</p>}
            {threads.isSuccess && items.length > 0 && visible.length === 0 && <p className="messages-sidebar__empty">No messages match these filters.</p>}
            {visible.length > 0 && <ul className="messages-thread-list">{visible.map(thread => {
              const active = thread.bookingId === bookingId;
              const isStarred = starred.has(thread.bookingId);
              return <li key={thread.bookingId} className={`messages-thread${active ? ' is-active' : ''}`}>
                <Link to={messagePath(thread.bookingId)} aria-current={active ? 'page' : undefined} className="messages-thread__link">
                  <span className="messages-thread__avatar" aria-hidden="true">{initials(thread.contactName)}</span>
                  <span className="messages-thread__name"><strong>{thread.contactName}</strong>{thread.unread > 0 && <i>{thread.unread > 99 ? '99+' : thread.unread}</i>}</span>
                  <span className="messages-thread__preview">{thread.latest.kind === 'message' && thread.latest.mine ? 'You: ' : ''}{thread.latest.body || thread.serviceTitle}</span>
                  <span className="messages-thread__time">{listTime(thread.latest.createdAt)}</span>
                </Link>
                <button type="button" className={`messages-thread__star${isStarred ? ' is-starred' : ''}`} aria-label={isStarred ? 'Remove star' : 'Star conversation'} aria-pressed={isStarred} onClick={() => toggleStar(thread.bookingId)}><Star size={14} fill={isStarred ? 'currentColor' : 'none'} aria-hidden="true" /></button>
              </li>;
            })}</ul>}
          </div>
        </aside>
        <section className="messages-pane">
          {bookingId ? <ConversationPanel key={bookingId} accountId={accountId} bookingId={bookingId} starred={starred.has(bookingId)} onToggleStar={() => toggleStar(bookingId)} /> : <div className="messages-empty-state">
            <div className="messages-empty-state__art" aria-hidden="true"><svg viewBox="0 0 250 160" fill="none">
              <circle cx="66" cy="101" r="36" fill="#f3f5f5" /><circle cx="66" cy="90" r="13" fill="#e1e4e4" /><path d="M44 136c0-13 10-23 22-23s22 10 22 23" fill="#e1e4e4" />
              <circle cx="186" cy="101" r="36" fill="#f3f5f5" /><circle cx="186" cy="90" r="13" fill="#e1e4e4" /><path d="M164 136c0-13 10-23 22-23s22 10 22 23" fill="#e1e4e4" />
              <circle cx="126" cy="94" r="39" fill="#0f9d94" /><circle cx="126" cy="82" r="14" fill="#fff" /><path d="M102 136c0-15 11-25 24-25s24 10 24 25" fill="#fff" />
              <rect x="145" y="46" width="50" height="28" rx="14" fill="#fff" stroke="#e9eceb" /><circle cx="161" cy="60" r="2.4" fill="#363b3d" /><circle cx="170" cy="60" r="2.4" fill="#363b3d" /><circle cx="179" cy="60" r="2.4" fill="#363b3d" />
            </svg></div>
            <p>Your inbox will appear here</p>
          </div>}
        </section>
        {bookingId && <ConversationOverview accountId={accountId} bookingId={bookingId} />}
      </div>
    </main>
  );
}
