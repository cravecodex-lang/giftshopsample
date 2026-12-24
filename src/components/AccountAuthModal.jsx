import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Store, Warehouse, Sparkles, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { readJsonResponse } from '../data/readJsonResponse.js';

let googleIdentityServicesPromise;

function loadGoogleIdentityServices() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!googleIdentityServicesPromise) {
    googleIdentityServicesPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = resolve;
      script.onerror = () => {
        googleIdentityServicesPromise = null;
        reject(new Error('Google sign-in could not be loaded. Please try again.'));
      };
      document.head.appendChild(script);
    });
  }
  return googleIdentityServicesPromise;
}

async function requestCustomerApi(url, options = {}) {
  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const result = await readJsonResponse(response);
  if (!response.ok) throw new Error(result.error || 'The account request could not be completed.');
  return result;
}

function AccountAuthModal({ isOpen, onClose }) {
  const [mode, setMode] = useState('login');
  const [accountType, setAccountType] = useState('retailer');
  const [customer, setCustomer] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmationPassword, setShowConfirmationPassword] = useState(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [googleSignInError, setGoogleSignInError] = useState('');
  const [message, setMessage] = useState('');
  const googleButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    const loadSession = async () => {
      setIsCheckingSession(true);
      setMessage('');
      try {
        const response = await fetch('/api/customer-auth/session', { cache: 'no-store' });
        if (response.status === 401) {
          if (active) setCustomer(null);
          return;
        }
        const result = await readJsonResponse(response);
        if (!response.ok) throw new Error(result.error || 'Could not load your account.');
        if (active) setCustomer(result.user);
      } catch (error) {
        console.error('Customer account session could not be loaded.', error);
        if (active) setMessage(error.message || 'Could not check your account. Please try again.');
      } finally {
        if (active) setIsCheckingSession(false);
      }
    };
    loadSession();
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || customer || isCheckingSession) return undefined;
    let active = true;
    const googleButton = googleButtonRef.current;

    const setupGoogleSignIn = async () => {
      setIsLoadingGoogle(true);
      setGoogleSignInError('');
      try {
        const { clientId } = await requestCustomerApi('/api/customer-auth/google/config');
        if (!clientId) {
          if (active) setGoogleSignInError('Google sign-in needs to be configured by the store.');
          return;
        }

        await loadGoogleIdentityServices();
        if (!active || !googleButton) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async ({ credential }) => {
            if (!active || !credential) {
              if (active) setGoogleSignInError('Google did not return a sign-in credential. Please try again.');
              return;
            }
            setIsSubmitting(true);
            setGoogleSignInError('');
            try {
              const result = await requestCustomerApi('/api/customer-auth/google', {
                method: 'POST',
                body: JSON.stringify({ credential, accountType }),
              });
              if (active) {
                setCustomer(result.user);
                setMessage('You are signed in with Google.');
              }
            } catch (error) {
              console.error('Google customer sign-in failed.', error);
              if (active) setGoogleSignInError(error.message || 'Google sign-in could not be completed.');
            } finally {
              if (active) setIsSubmitting(false);
            }
          },
        });
        window.google.accounts.id.renderButton(googleButton, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          logo_alignment: 'left',
          width: 280,
        });
      } catch (error) {
        console.error('Google sign-in could not be initialized.', error);
        if (active) setGoogleSignInError(error.message || 'Google sign-in could not be loaded.');
      } finally {
        if (active) setIsLoadingGoogle(false);
      }
    };

    setupGoogleSignIn();
    return () => {
      active = false;
      googleButton?.replaceChildren();
    };
  }, [accountType, customer, isCheckingSession, isOpen]);

  if (!isOpen) return null;

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setShowPassword(false);
    setShowConfirmationPassword(false);
    setMessage('');
  };

  const handleClose = () => {
    setMode('login');
    setAccountType('retailer');
    setShowPassword(false);
    setShowConfirmationPassword(false);
    setGoogleSignInError('');
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const password = String(values.get('password') || '');
    const confirmation = String(values.get('confirmPassword') || '');

    if (mode === 'signup' && password !== confirmation) {
      setMessage('The passwords do not match. Please check and try again.');
      return;
    }

    const body = {
      email: String(values.get('email') || '').trim(),
      password,
      accountType,
    };
    if (mode === 'signup') {
      body.firstName = String(values.get('firstName') || '').trim();
      body.lastName = String(values.get('lastName') || '').trim();
    }

    setIsSubmitting(true);
    setMessage('');
    try {
      const result = await requestCustomerApi(`/api/customer-auth/${mode === 'signup' ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setCustomer(result.user);
      setMessage(mode === 'signup' ? 'Your account has been created.' : 'You are signed in.');
      form.reset();
    } catch (error) {
      console.error('Customer sign-in request failed.', error);
      setMessage(error.message || 'The account request could not be completed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071B2D]/75 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-auth-title"
        className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-[430px] overflow-y-auto rounded-[28px] border border-white/60 bg-[#F7FAFD] px-5 py-7 shadow-[0_32px_100px_rgba(2,18,34,0.42)] sm:max-h-[calc(100dvh-2.5rem)] sm:px-9 sm:py-8"
      >
        <div className="pointer-events-none absolute left-3 top-3 h-8 w-8 border-l border-t border-[#87CEEB]/70 sm:left-4 sm:top-4" />
        <div className="pointer-events-none absolute bottom-3 right-3 h-8 w-8 border-b border-r border-[#87CEEB]/70 sm:bottom-4 sm:right-4" />

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close account dialog"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-[#45627A] transition hover:bg-[#E8F2FA] hover:text-[#153B60]"
        >
          <X size={19} />
        </button>

        <div className="relative mb-5 mt-2 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4F1FA] text-[#2476A5] shadow-inner">
            <Sparkles size={22} />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#71869A]">Lina&apos;s Gift Club</p>
        </div>

        {!customer && (
          <div className="relative mx-auto mt-3 flex w-fit rounded-lg border border-[#AFC2D1] bg-white p-0.5">
            <button
              type="button"
              onClick={() => handleModeChange('signup')}
              aria-pressed={mode === 'signup'}
              className={`rounded-md px-5 py-2 text-sm font-semibold transition ${mode === 'signup' ? 'bg-[#153B60] text-white shadow-sm' : 'text-[#45627A] hover:bg-[#EAF2F8]'}`}
            >
              Create account
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('login')}
              aria-pressed={mode === 'login'}
              className={`rounded-md px-5 py-2 text-sm font-semibold transition ${mode === 'login' ? 'bg-[#153B60] text-white shadow-sm' : 'text-[#45627A] hover:bg-[#EAF2F8]'}`}
            >
              Log in
            </button>
          </div>
        )}

        <h2 id="account-auth-title" className="mt-5 text-center font-display text-[clamp(1.7rem,7vw,2.1rem)] leading-tight text-[#153B60]">
          {customer ? 'Your account.' : mode === 'signup' ? 'Create your account.' : 'Welcome back.'}
        </h2>
        <p className="mt-2 text-center text-sm leading-6 text-[#59758B]">
          {customer
            ? `Signed in as ${customer.email}.`
            : mode === 'signup'
              ? 'Sign up to keep your favourite gifts close.'
              : 'Log in to continue to your account.'}
        </p>

        {!customer && (
          <fieldset className="mt-5">
            <legend className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#71869A]">
              Account type
            </legend>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccountType('wholesale')}
                aria-pressed={accountType === 'wholesale'}
                className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border px-3 py-3 text-sm font-semibold transition ${
                  accountType === 'wholesale'
                    ? 'border-[#153B60] bg-[#E8F2FA] text-[#153B60] shadow-[0_8px_20px_rgba(21,59,96,0.12)]'
                    : 'border-[#CFDCE5] bg-white text-[#59758B] hover:border-[#91AEC1] hover:bg-[#F7FAFD]'
                }`}
              >
                <Warehouse size={24} strokeWidth={1.8} />
                <span className="mt-1.5">Wholesale</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountType('retailer')}
                aria-pressed={accountType === 'retailer'}
                className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border px-3 py-3 text-sm font-semibold transition ${
                  accountType === 'retailer'
                    ? 'border-[#153B60] bg-[#E8F2FA] text-[#153B60] shadow-[0_8px_20px_rgba(21,59,96,0.12)]'
                    : 'border-[#CFDCE5] bg-white text-[#59758B] hover:border-[#91AEC1] hover:bg-[#F7FAFD]'
                }`}
              >
                <Store size={24} strokeWidth={1.8} />
                <span className="mt-1.5">Retailer</span>
              </button>
            </div>
          </fieldset>
        )}

        {isCheckingSession ? (
          <p role="status" className="mt-6 rounded-lg bg-[#E8F2FA] px-3 py-3 text-center text-sm text-[#153B60]">
            Checking your account…
          </p>
        ) : customer ? (
          <div className="mt-6 space-y-3">
            {message && <p role="status" className="rounded-lg bg-[#E8F2FA] px-3 py-2 text-xs leading-5 text-[#153B60]">{message}</p>}
            <button
              type="button"
              onClick={handleClose}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#153B60] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(21,59,96,0.2)] transition hover:bg-[#214D73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82B9]"
            >
              Continue
            </button>
          </div>
        ) : (
          <>
            <form className="mt-6 space-y-3" onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="sr-only" htmlFor="account-first-name">First name</label>
                  <input
                    id="account-first-name"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="First name"
                    maxLength={50}
                    required
                    className="min-w-0 rounded-lg border border-[#BFCED9] bg-white px-3 py-3 text-sm text-[#173B5B] outline-none placeholder:text-[#8A9AA8] focus:border-[#3B82B9] focus:ring-2 focus:ring-[#3B82B9]/15"
                  />
                  <label className="sr-only" htmlFor="account-last-name">Last name</label>
                  <input
                    id="account-last-name"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Last name"
                    maxLength={49}
                    required
                    className="min-w-0 rounded-lg border border-[#BFCED9] bg-white px-3 py-3 text-sm text-[#173B5B] outline-none placeholder:text-[#8A9AA8] focus:border-[#3B82B9] focus:ring-2 focus:ring-[#3B82B9]/15"
                  />
                </div>
              )}
              <label className="sr-only" htmlFor="account-email">Email address</label>
              <input
                id="account-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Email address"
                maxLength={254}
                required
                className="w-full rounded-lg border border-[#BFCED9] bg-white px-3 py-3 text-sm text-[#173B5B] outline-none placeholder:text-[#8A9AA8] focus:border-[#3B82B9] focus:ring-2 focus:ring-[#3B82B9]/15"
              />
              <label className="sr-only" htmlFor="account-password">Password</label>
              <div className="relative">
                <input
                  id="account-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  placeholder="Password"
                  minLength={8}
                  maxLength={128}
                  required
                  className="w-full rounded-lg border border-[#BFCED9] bg-white px-3 py-3 pr-12 text-sm text-[#173B5B] outline-none placeholder:text-[#8A9AA8] focus:border-[#3B82B9] focus:ring-2 focus:ring-[#3B82B9]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[#71869A] transition hover:text-[#153B60] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82B9]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {mode === 'signup' && (
                <>
                  <label className="sr-only" htmlFor="account-confirm-password">Re-enter password</label>
                  <div className="relative">
                    <input
                      id="account-confirm-password"
                      name="confirmPassword"
                      type={showConfirmationPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      minLength={8}
                      maxLength={128}
                      required
                      className="w-full rounded-lg border border-[#BFCED9] bg-white px-3 py-3 pr-12 text-sm text-[#173B5B] outline-none placeholder:text-[#8A9AA8] focus:border-[#3B82B9] focus:ring-2 focus:ring-[#3B82B9]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmationPassword((visible) => !visible)}
                      aria-label={showConfirmationPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                      aria-pressed={showConfirmationPassword}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[#71869A] transition hover:text-[#153B60] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3B82B9]"
                    >
                      {showConfirmationPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </>
              )}

              {message && <p role="alert" className="rounded-lg bg-[#E8F2FA] px-3 py-2 text-xs leading-5 text-[#153B60]">{message}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex min-h-12 w-full items-center justify-center rounded-full bg-[#153B60] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(21,59,96,0.2)] transition hover:bg-[#214D73] focus-visible:outline-offset-4 disabled:opacity-60"
              >
                {isSubmitting ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}
              </button>
            </form>

            <div className="my-4 flex items-center gap-3 text-xs font-medium text-[#71869A]">
              <span className="h-px flex-1 bg-[#D7E1E9]" />
              or
              <span className="h-px flex-1 bg-[#D7E1E9]" />
            </div>

            <div className="mt-3 flex min-h-10 justify-center">
              <div ref={googleButtonRef} className="w-full [&>div]:mx-auto" />
              {isLoadingGoogle && <p role="status" className="py-2 text-xs text-[#71869A]">Loading Google sign-in…</p>}
            </div>
            {googleSignInError && (
              <p role="alert" className="mt-2 rounded-lg bg-[#E8F2FA] px-3 py-2 text-center text-xs leading-5 text-[#153B60]">
                {googleSignInError}
              </p>
            )}
          </>
        )}
      </section>
    </div>,
    document.body,
  );
}

export default AccountAuthModal;
