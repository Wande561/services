import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';

/** Local development only: sign into the isolated sample account. */
export default function LocalProviderLogin() {
  const { login } = useAuth();
  const started = useRef(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void login('atlas-preview@localhost.test', 'AtlasPreview2026!', true)
      .then(() => setStatus('ready'))
      .catch(() => setStatus('error'));
  }, [login]);
  if (status === 'ready') return <Navigate to="/provider-dashboard" replace />;
  if (status === 'error') return <main style={{ padding: 40 }}>The local test account could not sign in. Please check that the local API is running.</main>;
  return <main style={{ padding: 40 }}>Opening your local provider dashboard…</main>;
}
