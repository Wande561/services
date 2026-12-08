import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Eye, EyeOff, MailCheck } from 'lucide-react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AppContext';
import { accountDestination } from '../utils/accountRoutes';
import Home from './Home';
import LoadingScreen from '../components/LoadingScreen';

export default function SignIn() {
  const { login, register, googleLogin, currentUser, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const role = searchParams.get('role');
  const hasRoleHint = role === 'client' || role === 'provider';
  const [creating, setCreating] = useState(hasRoleHint);
  const [emailOpen, setEmailOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (backdropRef.current) backdropRef.current.inert = true; }, [isLoading, currentUser]);

  useEffect(() => {
    const messages: Record<string, string> = {
      not_configured: 'Google sign-in is not configured right now. You can sign in with your email and password.',
      invalid_state: 'Google sign-in could not be verified. Please try again.',
      cancelled: 'Google sign-in was cancelled.',
      existing_account: 'An account already uses this email. Sign in with your email and password.',
      suspended: 'This account is suspended. Please contact support.',
      invalid_response: 'Google did not return a valid sign-in response. Please try again.',
      unavailable: 'Google sign-in is temporarily unavailable. Please try again or use your password.',
    };
    const code = searchParams.get('google_error');
    if (!code) return;
    setError(messages[code] || 'Google sign-in could not be completed. Please try again.');
    const next = new URLSearchParams(searchParams);
    next.delete('google_error');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (creating) {
        const next = await register(name, email, password, keepSignedIn);
        if (next === 'google') { googleLogin(keepSignedIn); return; }
        setVerificationSent(true);
      }
      else await login(email, password, keepSignedIn);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally { setBusy(false); }
  }

  if (isLoading) {
    return <LoadingScreen label="Loading your account…" />;
  }
  if (currentUser) {
    return <Navigate to={currentUser.isVerificationAdmin && currentUser.profile ? '/admin' : accountDestination(currentUser.profile?.role, searchParams)} replace />;
  }

  const googleButton = <button type="button" onClick={() => { if (searchParams.get('book') || searchParams.get('category') || searchParams.get('search')) sessionStorage.setItem('pendingQuote', searchParams.toString()); else sessionStorage.removeItem('pendingQuote'); googleLogin(keepSignedIn); }} className="auth-google"><svg className="auth-google__mark" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-3-.4-4.5H24v8.5h11a9.4 9.4 0 0 1-4.1 6.2v5.5h6.6c3.9-3.6 6.1-8.9 6.1-15.7Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.5c-1.8 1.2-4.2 2-6.9 2-5.3 0-9.8-3.6-11.4-8.5H5.8v5.7A20.4 20.4 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.1a12.2 12.2 0 0 1 0-7.8v-5.7H5.8a20 20 0 0 0 0 19.2l6.8-5.7Z"/><path fill="#EA4335" d="M24 10.8c3 0 5.6 1 7.7 3l5.8-5.7A19.6 19.6 0 0 0 24 2 20.4 20.4 0 0 0 5.8 13.6l6.8 5.7C14.2 14.4 18.7 10.8 24 10.8Z"/></svg>Continue with Google</button>;

  return <><div className="auth-backdrop" ref={backdropRef} aria-hidden="true"><div className="auth-backdrop__page"><Home /></div></div><main className="auth-page" onClick={event => { if (!(event.target as HTMLElement).closest('.auth-layout')) navigate('/'); }}><div className="auth-shell"><div className="auth-layout"><div className="auth-story"><h1>Find your Atlas</h1><ul className="auth-story__benefits"><li><span aria-hidden="true">✓</span>Quality work done faster</li><li><span aria-hidden="true">✓</span>Access to talent and businesses locally</li></ul></div>
    <section className={`auth-card${!creating ? ' auth-card--signin' : ''}`}>{creating && emailOpen && !verificationSent && <button type="button" className="auth-email-back" onClick={() => { setEmailOpen(false); setError(''); }}>← Back</button>}<h2 className={creating && !verificationSent && !emailOpen ? 'auth-card__heading--centered' : undefined}>{verificationSent ? 'Check your inbox.' : creating ? (emailOpen ? 'Continue with your email' : 'Create a new account') : 'Welcome back.'}</h2>{verificationSent ? <p className="auth-card__intro">Open the verification email to continue.</p> : !creating && <p className="auth-card__intro auth-card__switch">New to <span className="auth-inline-brand atlas-wordmark">ATLAS<span className="atlas-wordmark__v">V</span>ELD</span>? <button type="button" onClick={() => { setCreating(!creating); setEmailOpen(false); setError(''); }}>{creating ? 'Sign in' : 'Create an account'}</button></p>}
      {creating && emailOpen && !verificationSent && <p className="auth-email-description">Additional verification may be required at a later stage</p>}
      {verificationSent ? <div role="status" className="auth-email-notice"><div className="auth-email-notice__icon"><MailCheck aria-hidden="true" /></div><p>If <strong>{email.trim()}</strong> can be used to create an account, we’ve sent a verification link there.</p><p>Open the link in the email to choose your password and finish setting up your account.</p><p className="auth-email-notice__hint">Check your spam folder too. If you find it there, mark it as “Not spam”. The link expires in one hour. If you already have an account, sign in using your usual method, such as Google.</p><button type="button" className="auth-google" onClick={() => { setVerificationSent(false); setCreating(false); }}>Go to sign in</button><button type="button" className="auth-google" onClick={() => { setVerificationSent(false); setEmailOpen(true); }}>Try another email</button></div> : <><div className="auth-methods" hidden={creating && emailOpen}>{creating && !emailOpen && <p className="auth-card__intro auth-card__switch">Already have an account? <button type="button" onClick={() => { setCreating(false); setError(''); }}>Sign in</button></p>}{googleButton}{creating && !emailOpen && <button type="button" className="auth-email-choice" onClick={() => setEmailOpen(true)}>Or sign up using email</button>}</div>{creating && !emailOpen && <p className="auth-verification-note">Additional verification may be required at a later stage</p>}{(!creating || emailOpen) && <><form onSubmit={submit} className="auth-form">
        {creating && <label>Name<input required value={name} onChange={e => setName(e.target.value)} autoComplete="name" placeholder="Your name" /></label>}
        <label>Email address<input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" /></label>
        {!creating && <label>Password<span className="auth-password"><input required type={showPassword ? 'text' : 'password'} minLength={8} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" placeholder="Enter your password" /><button type="button" onClick={() => setShowPassword(visible => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>{showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button></span></label>}
        {!creating && <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}><input type="checkbox" checked={keepSignedIn} onChange={e => setKeepSignedIn(e.target.checked)} style={{ width: 'auto', minHeight: 0 }} /> Keep me signed in</label>}
        {error && <p role="alert" className="auth-error">{error}</p>}<button disabled={busy} className="auth-submit">{busy ? 'Please wait…' : creating ? 'Continue' : 'Sign in'} <ArrowRight aria-hidden="true" /></button>
      </form>{!creating && <Link className="mt-3 inline-block text-sm text-emerald-300 underline" to="/forgot-password">Forgot your password?</Link>}</>}{error && creating && !emailOpen && <p role="alert" className="auth-error">{error}</p>}</>}
    </section></div></div></main></>;
}
