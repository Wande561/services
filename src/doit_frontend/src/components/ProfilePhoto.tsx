import { useRef, useState } from 'react';
import { useAuth } from '../contexts/AppContext';

export function AccountAvatar({ id, name, version }: { id: string; name: string; version?: string | null }) {
  const [failed, setFailed] = useState(false);
  return <><span aria-hidden="true">{(name.trim().charAt(0) || 'A').toUpperCase()}</span>{version !== null && !failed && <img src={`/api/auth/photo/${encodeURIComponent(id)}${version ? `?v=${encodeURIComponent(version)}` : ''}`} alt="" onError={() => setFailed(true)} />}</>;
}

export default function ProfilePhoto({ onBusy }: { onBusy?: (busy: boolean) => void }) {
  const { currentUser, updatePhoto } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  if (!currentUser) return null;
  async function save(file: File | null) {
    if (!file) return;
    setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1048576 || !file.size) { setError('Choose a JPEG, PNG or WebP image up to 1 MB.'); if (input.current) input.current.value = ''; return; }
    setBusy(true); onBusy?.(true);
    try {
      const photo = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('Could not read this photo.')); reader.readAsDataURL(file); });
      await updatePhoto(photo);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save your photo.'); }
    finally { setBusy(false); onBusy?.(false); if (input.current) input.current.value = ''; }
  }
  async function remove() {
    setError(''); setBusy(true); onBusy?.(true);
    try { await updatePhoto(null); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not remove your photo.'); }
    finally { setBusy(false); onBusy?.(false); }
  }
  return <div className="profile-photo-editor"><div className="profile-photo-editor__avatar"><AccountAvatar key={currentUser.photoUpdatedAt || 'none'} id={currentUser.id} name={currentUser.name || ''} version={currentUser.photoUpdatedAt ?? null} /></div><div><strong>Profile photo <span>(optional)</span></strong><div className="profile-photo-editor__actions"><button type="button" disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Saving…' : currentUser.photoUpdatedAt ? 'Change photo' : 'Add photo'}</button>{currentUser.photoUpdatedAt && <button type="button" disabled={busy} onClick={() => void remove()}>Remove</button>}</div><input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose profile photo" onChange={event => void save(event.target.files?.[0] ?? null)} />{error && <p role="alert" className="profile-photo-editor__error">{error}</p>}</div></div>;
}
