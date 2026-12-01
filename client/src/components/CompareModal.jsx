import React, { useEffect } from 'react';
import { CheckCircle2, Clock, FileWarning, Mic, X } from 'lucide-react';

const OLD_FORM_FIELDS = [
  '1. Municipal Zone / Circle Dropdown',
  '2. Ward Number (4-digit lookup)',
  '3. Grievance Category (25 English options)',
  '4. Sub-Category Code',
  '5. Applicant Full Name & Father/Spouse Name',
  '6. Registered Mobile + OTP Verification',
  '7. 6-Digit Pincode & Locality Dropdown',
  '8. Formal English Subject Line',
  '9. Formal English Description (min 50 chars)',
  '10. Captcha + Attachment Upload'
];

export default function CompareModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Why Voice-First Matters
            </p>
            <h2 id="compare-modal-title" className="mt-0.5 text-xl font-extrabold text-[#0F172A]">
              Traditional 10-Field Municipal Form vs. JanAwaaz
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison modal"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Old form */}
          <div className="rounded-2xl border border-red-200 bg-red-50/40 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-800">
                <FileWarning className="h-5 w-5" />
                <h3 className="text-sm font-extrabold">Traditional Civic Portal</h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-800">
                <Clock className="h-3 w-3" /> ~5–8 mins
              </span>
            </div>
            <p className="mt-2 text-xs text-red-900/80">
              High abandonment for Hindi/Hinglish speakers, senior citizens, and daily-wage workers.
            </p>
            <ul className="mt-3 space-y-1.5 text-xs font-medium text-slate-700">
              {OLD_FORM_FIELDS.map((field) => (
                <li key={field} className="rounded-lg bg-white/80 px-2.5 py-1.5 ring-1 ring-red-100">
                  {field}
                </li>
              ))}
            </ul>
          </div>

          {/* JanAwaaz Voice */}
          <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-800">
                  <Mic className="h-5 w-5 text-[#EA580C]" />
                  <h3 className="text-sm font-extrabold">JanAwaaz Voice Flow</h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  <Clock className="h-3 w-3" /> ~12 secs
                </span>
              </div>
              <p className="mt-2 text-xs text-emerald-950/80">
                Zero typing. Zero English fluency required. Works natively in Hindi, Hinglish, and English.
              </p>

              <div className="mt-4 space-y-3">
                {[
                  {
                    step: '1. Tap One Giant Mic Button',
                    desc: 'Speak naturally: "Sector 14 market ke paas teen din se streetlight kharab hai."'
                  },
                  {
                    step: '2. Automatic Extraction & Priority',
                    desc: 'Detects Department, Location, Duration, Urgency, and drafts formal municipal English.'
                  },
                  {
                    step: '3. Spoken Readback & Voice Confirm',
                    desc: 'Reads ticket aloud in Hindi/English. Say "Haan, submit karo" to receive a Tracking ID.'
                  }
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-2.5 rounded-xl bg-white p-3 ring-1 ring-emerald-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    <div>
                      <p className="text-xs font-bold text-[#0F172A]">{item.step}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 min-h-[44px] w-full rounded-xl bg-[#0F172A] text-xs font-bold text-white transition hover:bg-slate-800"
            >
              Try JanAwaaz Voice Intake Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
