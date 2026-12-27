import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  browserSessionPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { Lock, ShieldAlert, Compass, ShieldCheck } from 'lucide-react';
import { auth, isFirebaseConfigured, verifyAdminUser } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 60;

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { isAdmin, refreshClaims } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockoutLeft, setLockoutLeft] = useState(0);

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, navigate]);

  useEffect(() => {
    if (lockoutLeft <= 0) return;
    const timer = setInterval(() => {
      setLockoutLeft((prev) => {
        if (prev <= 1) {
          setAttempts(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutLeft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutLeft > 0) return;
    setError('');

    if (!isFirebaseConfigured || !auth) {
      setError(
        'Firebase client config is missing. Populate VITE_FIREBASE_API_KEY and VITE_FIREBASE_APP_ID in .env.'
      );
      return;
    }

    setLoading(true);
    try {
      await setPersistence(auth, browserSessionPersistence);
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const authorized = await verifyAdminUser(credential.user);

      if (!authorized) {
        await signOut(auth);
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= MAX_ATTEMPTS) {
          setLockoutLeft(LOCKOUT_SECONDS);
        }
        setError(
          'Access denied: this account is not authorized for the VK Real Estates Admin Panel.'
        );
        setLoading(false);
        return;
      }

      setAttempts(0);
      await refreshClaims();
      navigate('/admin', { replace: true });
    } catch (err) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= MAX_ATTEMPTS) {
        setLockoutLeft(LOCKOUT_SECONDS);
      }
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F3EA] px-4 pt-24 pb-12">
      <div className="glass-card-gold w-full max-w-md rounded-2xl p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4af37]/50 bg-[#0E3B2E]">
            <Compass className="h-6 w-6 text-[#f2dc91]" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#0E3B2E]">
            VK Admin Portal
          </h1>
          <p className="mt-1 inline-flex items-center gap-1 text-xs uppercase tracking-[0.2em] text-[#9e7316]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Strict Authorized Access Only
          </p>
        </div>

        {lockoutLeft > 0 ? (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-400 bg-amber-50 p-4 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Too many failed login attempts. Please wait <strong>{lockoutLeft}s</strong> before
              trying again.
            </span>
          </div>
        ) : (
          error && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs text-rose-800">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0E3B2E]">
              Authorized Admin Email
            </label>
            <input
              type="email"
              required
              disabled={lockoutLeft > 0}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vkrealestates1@gmail.com"
              className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-3 text-sm text-[#142822] outline-none focus:border-[#b8891e] disabled:opacity-60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0E3B2E]">
              Password
            </label>
            <input
              type="password"
              required
              disabled={lockoutLeft > 0}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-[#dfd4bc] bg-[#FAF7F0] px-4 py-3 text-sm text-[#142822] outline-none focus:border-[#b8891e] disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={loading || lockoutLeft > 0}
            className="btn-gold mt-2 w-full disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading
              ? 'Verifying Claims...'
              : lockoutLeft > 0
                ? `Locked (${lockoutLeft}s)`
                : 'Sign In to Dashboard'}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-[#6F827A]">
          Session expires automatically on browser close or after 30 minutes of inactivity.
        </p>
      </div>
    </div>
  );
}
