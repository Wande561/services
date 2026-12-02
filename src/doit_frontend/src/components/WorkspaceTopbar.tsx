import { useState } from 'react';
import { Bell, ChevronDown } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import ThemeToggle from './ThemeToggle';
import { accountHome } from '../utils/accountRoutes';

function pageLabel(path: string) {
  if (path.startsWith('/provider-dashboard/listings')) return 'My listings';
  if (path.startsWith('/provider-dashboard/hours')) return 'Working hours';
  if (path.startsWith('/services/') && path.endsWith('/reviews')) return 'Reviews';
  if (path.startsWith('/services/')) return 'Service details';
  if (path.startsWith('/providers/')) return 'Provider profile';
  if (path.startsWith('/workspaces/')) return 'Business workspace';
  const labels: Record<string, string> = { '/services': 'Services', '/book': 'Request a quote', '/bookings': 'Bookings', '/quotes': 'Quotes', '/messages': 'Messages', '/notifications': 'Notifications', '/settings': 'Settings', '/complaints': 'Help & support', '/reliability': 'Reliability & credits', '/workspace': 'Business workspace', '/workspace/accept': 'Workspace invitation', '/about': 'About' };
  return labels[path] || 'Workspace';
}

export default function WorkspaceTopbar() {
  const { currentUser, switchRole, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const profile = currentUser?.profile;
  if (!currentUser || !profile || (profile.role !== 'client' && profile.role !== 'provider')) return null;
  const role = profile.role;
  const nextRole = role === 'client' ? 'provider' : 'client';
  const canBeProvider = profile.providerEnabled ?? role === 'provider';

  async function changeMode() {
    if (!currentUser || !profile || busy) return;
    if (nextRole === 'provider' && !canBeProvider) { navigate('/onboarding?role=provider&addRole=1'); return; }
    setBusy(true); setError('');
    try {
      const common = { name: currentUser.name || 'My account', phone: profile.phone, location: profile.location };
      await switchRole(nextRole === 'client' ? { ...common, role: 'client' } : { ...common, role: 'provider', businessName: profile.businessName || '', serviceCategories: profile.serviceCategories, otherService: profile.otherService ?? '' });
      navigate(accountHome(nextRole));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not switch account mode'); }
    finally { setBusy(false); }
  }

  return <div className="workspace-topbar-wrap"><div className="workspace-topbar provider-home__top"><span>{role === 'provider' && <><Link to={accountHome(role)}>Workspace</Link><span aria-hidden="true">/</span></>}<strong>{pageLabel(pathname)}</strong></span><div><details className="provider-home__mode"><summary>{role === 'provider' ? 'Provider mode' : 'Client mode'} <ChevronDown size={14} aria-hidden="true" /></summary><div className="provider-home__account-menu"><strong>{currentUser.name || profile.businessName || 'My account'}</strong><small>{currentUser.email}</small><button type="button" onClick={() => void changeMode()} disabled={busy}>{busy ? 'Switching…' : nextRole === 'provider' && !canBeProvider ? 'Become a provider' : `Switch to ${nextRole}`}</button><button type="button" onClick={() => void logout()}>Sign out</button></div></details><ThemeToggle /><Link to="/notifications" className="provider-home__icon-link" aria-label="Notifications"><Bell size={19} aria-hidden="true" /></Link></div></div>{error && <p role="alert" className="workspace-topbar__error">{error}</p>}</div>;
}
