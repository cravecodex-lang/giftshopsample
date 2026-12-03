import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import AdminWorkspace from '../components/AdminWorkspace';

function AdminSignInPage() {
  const [admin, setAdmin] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch('/api/admin/session');
        const result = await response.json();
        if (!active) return;
        if (response.ok) setAdmin(result.user);
        else if (response.status !== 401) {
          setMessage(result.error || 'We could not connect to the admin service.');
        }
      } catch (error) {
        console.error('Admin session check failed.', error);
        if (active) setMessage('We could not reach the admin service. Please try again.');
      } finally {
        if (active) setIsCheckingSession(false);
      }
    };

    checkSession();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.get('email'),
          password: formData.get('password'),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || 'We could not sign you in. Please try again.');
        return;
      }

      form.reset();
      setAdmin(result.user);
    } catch (error) {
      console.error('Admin sign-in failed.', error);
      setMessage('We could not reach the admin service. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/logout', { method: 'POST' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not sign out.');
      setAdmin(null);
      setMessage('You have been signed out.');
    } catch (error) {
      console.error('Admin sign-out failed.', error);
      setMessage(error.message || 'We could not sign you out.');
    }
  }, []);

  if (isCheckingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#102D43] px-4 text-white">
        <p className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm">Checking admin session…</p>
      </main>
    );
  }
  if (admin) return <AdminWorkspace admin={admin} onLogout={handleLogout} />;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F3F8FC] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-[#E1EAF0] bg-white px-6 py-8 shadow-[0_20px_60px_rgba(23,60,85,0.12)] sm:px-10 sm:py-10">
        <div className="mb-6 flex justify-center">
          <img
            src="/Lina's Mr & Mrs Gifts Logo.png"
            alt="Lina's Mr & Mrs Gifts"
            className="h-28 w-44 object-contain"
          />
        </div>

        <header className="mb-8 text-center">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#173C55]">
            Admin login
          </h1>
          <p className="mt-2 text-sm text-[#718293]">Sign in to manage your store.</p>
        </header>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-[#29465C]">
              Email address
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="admin@example.com"
              required
              className="h-12 w-full rounded-xl border border-[#DCE3E8] bg-[#FBFCFD] px-4 text-sm text-[#173C55] outline-none transition placeholder:text-[#A7B2BC] focus:border-[#557F98] focus:bg-white focus:ring-4 focus:ring-[#557F98]/10"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-[#29465C]">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                className="h-12 w-full rounded-xl border border-[#DCE3E8] bg-[#FBFCFD] px-4 pr-12 text-sm text-[#173C55] outline-none transition placeholder:text-[#A7B2BC] focus:border-[#557F98] focus:bg-white focus:ring-4 focus:ring-[#557F98]/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((isVisible) => !isVisible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#8595A2] transition hover:text-[#173C55]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {message && (
            <p role="status" className="rounded-xl border border-[#E8D9C9] bg-[#FBF6F0] px-4 py-3 text-sm leading-5 text-[#795A3F]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full rounded-xl bg-[#173C55] px-5 text-sm font-semibold text-white transition hover:bg-[#214D69] focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-[#96A2AC]">
          Admin access is restricted to authorized staff.
        </p>
      </section>
    </main>
  );
}

export default AdminSignInPage;
