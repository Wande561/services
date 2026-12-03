import { useEffect, useRef } from 'react';
import { Mail } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import { conversations, formatInboxTime, inboxUnread, messagePath } from '../utils/inbox';

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase() || 'A';
}

export default function InboxMenu() {
  const { currentUser } = useAuth();
  const id = currentUser?.id ?? '';
  const ref = useRef<HTMLDetailsElement>(null);
  const unread = useQuery(inboxUnread(id));
  const threads = useQuery(conversations(id));
  const count = unread.data?.messages ?? 0;
  const items = threads.data ?? [];
  const close = () => { if (ref.current) ref.current.open = false; };

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (ref.current?.open && event.target instanceof Node && !ref.current.contains(event.target)) ref.current.open = false;
    };
    const closeEscape = (event: KeyboardEvent) => { if (event.key === 'Escape' && ref.current?.open) ref.current.open = false; };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeEscape);
    return () => { document.removeEventListener('pointerdown', closeOutside); document.removeEventListener('keydown', closeEscape); };
  }, []);

  return <details ref={ref} className="client-inbox">
    <summary className="client-navbar__icon" aria-label={`Inbox${count ? `, ${count} unread` : ''}`}>
      <Mail aria-hidden="true" />
      {count > 0 && <span className="client-navbar__dot" />}
    </summary>
    <div className="client-inbox__panel">
      <div className="client-inbox__header"><span><Mail size={17} aria-hidden="true" /> Inbox ({count})</span></div>
      <div className="client-inbox__body">
        {threads.isPending && <p className="client-inbox__status" role="status">Loading inbox…</p>}
        {threads.isError && <p className="client-inbox__status" role="alert">Inbox could not be loaded. Please try again.</p>}
        {threads.isSuccess && items.length === 0 && <div className="client-inbox__empty">
          <svg viewBox="0 0 120 88" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 52h80v29H20zM31 52c-4-16 5-31 21-31 8 0 13 3 19 7 6 4 10 0 16 0 9 0 14 6 13 15M31 44c10-3 19-2 27 3h33M48 59h24" /><path d="M48 21c-2 12-9 18-19 18M77 28c-3 6-3 11 4 13 6 1 10-3 12-8" fill="currentColor" /></svg>
          <strong>No messages...yet</strong>
          <p>It all starts with <em>hello</em>.</p>
        </div>}
        {items.length > 0 && <div className="client-inbox__list">{items.map(thread => <Link key={thread.bookingId} to={messagePath(thread.bookingId)} onClick={close}>
          <span className="client-inbox__avatar" aria-hidden="true">{initials(thread.contactName)}</span>
          <span className="client-inbox__copy"><strong>{thread.contactName}</strong><small>{thread.latest.body || thread.serviceTitle}</small></span>
          <span className="client-inbox__meta">{formatInboxTime(thread.latest.createdAt)}{thread.unread > 0 && <i>{thread.unread > 99 ? '99+' : thread.unread}</i>}</span>
        </Link>)}</div>}
      </div>
      <Link className="client-inbox__all" to="/messages" onClick={close}>See All Inbox</Link>
    </div>
  </details>;
}
