import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Phone, Shield, User, X } from 'lucide-react';

export default function AuthModal({ open, onClose, onLoginSuccess }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSendOtp = (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    const generated = String(Math.floor(1000 + Math.random() * 9000));
    setDemoOtp(generated);
    setOtpInput(generated);
    setOtpSent(true);
    setError('');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpInput.trim() !== demoOtp) {
      setError('OTP does not match. Check the demo OTP shown above.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    onLoginSuccess({
      name: name.trim(),
      phone: digits,
      verifiedAt: new Date().toISOString()
    });
    setOtpSent(false);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
              Citizen Verification (Optional)
            </p>
            <h2 id="auth-modal-title" className="mt-0.5 text-lg font-extrabold text-[#0F172A]">
              Sign In via Mobile OTP
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          Verifying your mobile lets you view all your filed tickets under{' '}
          <strong>My Complaints</strong> and prevents duplicate spam. Senior citizens can also{' '}
          <strong>continue as Guest</strong> without signing in.
        </p>

        {!otpSent ? (
          <form onSubmit={handleSendOtp} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700" htmlFor="auth-name">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Rajesh Kumar"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 pl-9 pr-3 text-sm focus:border-[#EA580C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700" htmlFor="auth-phone">
                10-Digit Mobile Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="auth-phone"
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g., 9811004102"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 pl-9 pr-3 text-sm focus:border-[#EA580C] focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Tip for pitch demo: try <code>9811004102</code> to see seeded citizen tickets.
              </p>
            </div>

            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

            <button
              type="submit"
              className="min-h-[46px] w-full rounded-xl bg-[#0F172A] text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Send Pitch Demo OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-4 space-y-3">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
              <Shield className="h-4 w-4 shrink-0 text-[#059669]" />
              <span>
                <strong>Pitch Sandbox OTP:</strong>{' '}
                <span className="font-mono text-sm font-extrabold">{demoOtp}</span> (auto-filled)
              </span>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700" htmlFor="auth-otp">
                Enter 4-Digit OTP
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="auth-otp"
                  type="text"
                  maxLength={4}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 pl-9 pr-3 font-mono text-base font-bold tracking-widest focus:border-[#059669] focus:outline-none"
                />
              </div>
            </div>

            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#059669] text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Verify &amp; Continue</span>
              </button>
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="min-h-[46px] rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Back
              </button>
            </div>
          </form>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-3 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 hover:bg-slate-100"
        >
          Continue as Guest (Zero-Barrier Accessibility)
        </button>
      </div>
    </div>
  );
}
