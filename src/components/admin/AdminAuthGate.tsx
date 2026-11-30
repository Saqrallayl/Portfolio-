import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../BrandMark';

interface AdminAuthGateProps {
  needsSetup: boolean;
  envPasscodeConfigured: boolean;
  onAuthenticated: (token: string, admin: { email: string; name: string }) => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  needsSetup,
  envPasscodeConfigured,
  onAuthenticated,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsSetup) {
      if (password.length < 8) {
        setError('Choose a password of at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setError('Enter your admin password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Authentication failed.');
      }
      onAuthenticated(json.token, json.admin);
    } catch (err: any) {
      setError(err?.message || 'Unable to authenticate.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#11110F] text-[#F4F1EA] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs text-[#A8A298] hover:text-[#F4F1EA] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#B85C38]" />
            <span>Back to Portfolio</span>
          </Link>
          <BrandMark className="text-2xl text-[#F4F1EA]" />
        </div>

        <div className="rounded-2xl bg-[#181815] border border-[#F4F1EA]/12 p-7 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#B85C38]/15 border border-[#B85C38]/40 flex items-center justify-center text-[#B85C38]">
              {needsSetup ? <KeyRound className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <h1 className="font-editorial text-3xl font-semibold">
              {needsSetup ? 'Claim Studio Admin' : 'Studio CMS Login'}
            </h1>
            <p className="text-xs text-[#A8A298] leading-relaxed">
              {needsSetup
                ? 'First-run setup: set a studio password to lock and manage your portfolio CMS.'
                : envPasscodeConfigured
                ? 'Authenticated using your configured environment secret.'
                : 'Sign in to manage projects, experiments, skills, messages, and site layout.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-medium text-[#A8A298]">
                {needsSetup ? 'Create Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={needsSetup ? 'Minimum 8 characters' : 'Enter studio password'}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#11110F] border border-[#F4F1EA]/15 text-sm text-[#F4F1EA] placeholder:text-[#A8A298]/50 focus:border-[#B85C38] outline-none"
              />
            </div>

            {needsSetup && (
              <div className="space-y-1.5">
                <label htmlFor="admin-confirm-password" className="block text-xs font-medium text-[#A8A298]">
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] px-4 rounded-xl bg-[#11110F] border border-[#F4F1EA]/15 text-sm text-[#F4F1EA] placeholder:text-[#A8A298]/50 focus:border-[#B85C38] outline-none"
                />
              </div>
            )}

            {error && (
              <p className="text-xs text-[#E57353]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] rounded-xl bg-[#B85C38] hover:bg-[#a04d2c] disabled:opacity-60 text-sm font-medium text-[#F4F1EA] inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>
                {submitting
                  ? 'Verifying...'
                  : needsSetup
                  ? 'Claim Admin & Enter Studio'
                  : 'Sign In to CMS'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};
