'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import type { RecaptchaHandle } from '@/components/RecaptchaWidget';

const RecaptchaWidget = dynamic(() => import('@/components/RecaptchaWidget'), { ssr: false });

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked]     = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<RecaptchaHandle>(null);

  useEffect(() => {
    if (!locked || lockTimer <= 0) return;
    const t = setInterval(() => {
      setLockTimer(s => {
        if (s <= 1) { setLocked(false); clearInterval(t); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [locked, lockTimer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return;

    // ── reCAPTCHA check ──
    const token = captchaToken || captchaRef.current?.getToken() || null;
    if (!token) {
      setError('Please complete the reCAPTCHA verification.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Verify captcha server-side first
      const captchaRes = await fetch('/api/recaptcha/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const captchaData = await captchaRes.json() as { success: boolean };
      if (!captchaData.success) {
        setError('reCAPTCHA verification failed. Please try again.');
        captchaRef.current?.reset();
        setCaptchaToken(null);
        setLoading(false);
        return;
      }

      // Login
      const res  = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();

      if (res.ok) {
        router.replace('/dashboard');
        return;
      }

      captchaRef.current?.reset();
      setCaptchaToken(null);

      if (res.status === 429) {
        setLocked(true);
        setLockTimer(15 * 60);
        setError('Too many attempts. Try again in 15 minutes.');
      } else {
        const next = attempts + 1;
        setAttempts(next);
        if (next >= 5) {
          setLocked(true);
          setLockTimer(15 * 60);
          setError('Too many attempts. Try again in 15 minutes.');
        } else {
          setError(data.error || 'Invalid username or password.');
        }
      }
    } catch {
      setError('Connection error. Please try again.');
      captchaRef.current?.reset();
      setCaptchaToken(null);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const inputCls = (hasValue: boolean) =>
    `w-full bg-[#0A0A0B] border rounded-xl px-4 py-3.5 text-[#E8E4DE] placeholder-[#A8A298]/40 focus:outline-none focus:ring-1 transition-all text-sm ${
      hasValue
        ? 'border-[#F5A623]/40 focus:border-[#F5A623]/70 focus:ring-[#F5A623]/20'
        : 'border-[#1F1F24] focus:border-[#F5A623]/50 focus:ring-[#F5A623]/10'
    }`;

  return (
    <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center px-4">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_40%_at_50%_20%,rgba(245,166,35,0.07)_0%,transparent_60%)]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[radial-gradient(ellipse,rgba(245,166,35,0.04)_0%,transparent_70%)]" />
      </div>

      <div className="w-full max-w-sm relative">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#F5A623] to-[#FF6B2B] flex items-center justify-center text-3xl shadow-lg shadow-[#F5A623]/20">
            💎
          </div>
          <h1 className="text-2xl font-bold text-[#E8E4DE]">FF Diamond</h1>
          <p className="text-[#A8A298] text-sm mt-1">Admin Dashboard</p>
        </div>

        {/* Card */}
        <div className="bg-[#111114] border border-[#1F1F24] rounded-3xl p-8 shadow-2xl">

          <div className="mb-6">
            <h2 className="text-lg font-bold text-[#E8E4DE]">Sign In</h2>
            <p className="text-[#A8A298] text-xs mt-1">Enter your credentials to continue</p>
          </div>

          {/* Locked notice */}
          {locked && (
            <div className="mb-5 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 flex items-center gap-3">
              <span className="text-xl">🔒</span>
              <div>
                <p className="text-red-400 text-xs font-semibold">Account temporarily locked</p>
                <p className="text-red-400/70 text-xs mt-0.5">Try again in <span className="font-mono font-bold">{formatTime(lockTimer)}</span></p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">

            {/* Username */}
            <div>
              <label className="block text-xs font-medium text-[#A8A298] mb-1.5">Username</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A298]/50 text-sm">👤</span>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="admin"
                  className={`${inputCls(!!username)} pl-10`}
                  autoComplete="username"
                  disabled={locked || loading}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-[#A8A298] mb-1.5">Password</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A298]/50 text-sm">🔑</span>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls(!!password)} pl-10 pr-10`}
                  autoComplete="current-password"
                  disabled={locked || loading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A8A298]/50 hover:text-[#A8A298] transition-colors text-xs"
                  tabIndex={-1}
                >
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* reCAPTCHA */}
            <div className="py-1">
              <RecaptchaWidget
                ref={captchaRef}
                theme="dark"
                onVerify={(token: string) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken(null)}
              />
            </div>

            {/* Error */}
            {error && !locked && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                <span className="text-red-400 text-sm">⚠️</span>
                <p className="text-red-400 text-xs">{error}</p>
              </div>
            )}

            {/* Attempts warning */}
            {attempts > 0 && attempts < 5 && !locked && (
              <p className="text-yellow-400/70 text-xs text-center">
                {5 - attempts} attempt{5 - attempts !== 1 ? 's' : ''} remaining before lockout
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || locked || !username || !password || !captchaToken}
              className="w-full py-3.5 rounded-xl font-bold text-[#0A0A0B] bg-gradient-to-r from-[#F5A623] to-[#FF6B2B] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 mt-2 shadow-lg shadow-[#F5A623]/10"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Signing in...
                </>
              ) : (
                <>🔐 Sign In</>
              )}
            </button>
          </form>
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-center gap-2 mt-5 text-[#A8A298]/40 text-xs">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
          </svg>
          <span>Secured with reCAPTCHA · JWT · Rate limited</span>
        </div>
      </div>
    </div>
  );
}
