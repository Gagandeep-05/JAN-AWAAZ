import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  MapPin,
  Mic,
  RotateCcw,
  Search,
  ShieldAlert,
  ThumbsUp,
  Trash2,
  Volume2,
  VolumeX
} from 'lucide-react';

const DEPARTMENTS = ['Electricity', 'Sanitation', 'Roads', 'Water Supply', 'Drainage'];
const URGENCIES = ['Critical', 'High', 'Medium', 'Low'];

const DEPARTMENT_BADGE_COLORS = {
  Electricity: 'bg-amber-50 text-amber-800 ring-amber-200',
  Sanitation: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Roads: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  'Water Supply': 'bg-sky-50 text-sky-800 ring-sky-200',
  Drainage: 'bg-teal-50 text-teal-800 ring-teal-200'
};

const URGENCY_BADGE_COLORS = {
  Critical: 'bg-red-100 text-red-800 ring-red-300',
  High: 'bg-orange-100 text-orange-800 ring-orange-300',
  Medium: 'bg-amber-100 text-amber-800 ring-amber-300',
  Low: 'bg-slate-100 text-slate-700 ring-slate-300'
};

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 720;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function downloadOfficialSummary(complaint) {
  const routing = complaint.routing || {};
  const lines = [
    '====================================================',
    'JANAWAAZ — FORMAL MUNICIPAL GRIEVANCE PACKET',
    '====================================================',
    `Tracking ID       : ${complaint.id}`,
    `Status            : ${complaint.status}`,
    `Filed Timestamp   : ${complaint.createdAt}`,
    `Department        : ${complaint.department}`,
    `Urgency           : ${complaint.urgency}`,
    `Location          : ${complaint.location}`,
    `City / State      : ${[complaint.city, complaint.state].filter(Boolean).join(', ') || 'Auto'}`,
    `Duration          : ${complaint.duration}`,
    '',
    '--- TARGET AUTHORITY ROUTING ---',
    `Jurisdiction      : ${routing.jurisdiction || 'Municipal ULB'}`,
    `Authority         : ${routing.authorityName || 'Local Municipal Body'}`,
    `Department Wing   : ${routing.departmentWing || complaint.department}`,
    `Portal Reference  : ${routing.portalUrl || 'https://pgportal.gov.in'}`,
    `Target SLA        : ${routing.slaHours || 48} hours`,
    `Escalation Officer: ${routing.escalationOfficer || 'Municipal Commissioner'}`,
    '',
    '--- FORMAL SUBJECT ---',
    complaint.formalTitle,
    '',
    '--- FORMAL DESCRIPTION ---',
    complaint.formalDescription,
    '',
    '--- ORIGINAL CITIZEN TRANSCRIPT ---',
    complaint.transcript || '(Voice transcript attached)',
    '===================================================='
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${complaint.id}-grievance.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function TicketPreview({
  flowState,
  ticket,
  onTicketChange,
  aiNotice,
  potentialDuplicates,
  photoDataUrl,
  onPhotoChange,
  citizenUser,
  onOpenAuth,
  onSupportExisting,
  submittedComplaint,
  isSpeaking,
  isSubmitting,
  isListening,
  listenMode,
  onReadBack,
  onStopSpeaking,
  onSpeakLocation,
  onListenConfirmation,
  onConfirmSubmit,
  onReRecord,
  onTrackSubmitted,
  onViewBoard,
  submitError
}) {
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyId = async () => {
    if (!submittedComplaint?.id) return;
    try {
      await navigator.clipboard.writeText(submittedComplaint.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      onPhotoChange(compressed);
    } catch {
      // Ignore invalid image
    }
  };

  if (flowState === 'SUBMITTED' && submittedComplaint) {
    const routing = submittedComplaint.routing || {};
    return (
      <section className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#059669] text-white">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Complaint Successfully Filed &amp; Routed
                </p>
                <h2 className="mt-0.5 text-xl font-extrabold text-[#0F172A]">
                  Dispatched to {routing.shortCode || 'Municipal Portal'}
                </h2>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Tracking ID
                </p>
                <p className="font-mono text-xl font-extrabold tracking-wide text-[#0F172A]">
                  {submittedComplaint.id}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
              >
                {copiedId ? (
                  <>
                    <Check className="h-4 w-4 text-[#059669]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy ID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                  DEPARTMENT_BADGE_COLORS[submittedComplaint.department] ||
                  'bg-slate-100 text-slate-700 ring-slate-200'
                }`}
              >
                {submittedComplaint.department}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase ring-1 ${
                  URGENCY_BADGE_COLORS[submittedComplaint.urgency] || URGENCY_BADGE_COLORS.Medium
                }`}
              >
                {submittedComplaint.urgency}
              </span>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800 ring-1 ring-blue-200">
                {routing.authorityName} ({routing.slaHours || 48}h SLA)
              </span>
            </div>

            <h3 className="text-base font-bold text-[#0F172A]">
              {submittedComplaint.formalTitle}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              {submittedComplaint.formalDescription}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                {submittedComplaint.location}
                {submittedComplaint.city ? `, ${submittedComplaint.city}` : ''}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                {submittedComplaint.duration}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onTrackSubmitted(submittedComplaint.id)}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            <Search className="h-4 w-4 text-[#EA580C]" />
            <span>Track Live Timeline</span>
          </button>
          <button
            type="button"
            onClick={() => downloadOfficialSummary(submittedComplaint)}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <Download className="h-4 w-4" />
            <span>Download Packet</span>
          </button>
          <button
            type="button"
            onClick={onViewBoard}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Civic Board
          </button>
          <button
            type="button"
            onClick={onReRecord}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-[#EA580C] transition hover:bg-orange-50"
          >
            <Mic className="h-4 w-4" />
            <span>New Complaint</span>
          </button>
        </div>
      </section>
    );
  }

  if (!ticket) {
    return (
      <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Auto-Filled Municipal &amp; CPGRAMS Form
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold text-[#0F172A]">
                Structured Ticket &amp; Authority Preview
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              Waiting for voice
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { label: 'Primary Department', hint: 'Electricity / Sanitation / Roads / Water / Drainage' },
              { label: 'Target Govt Authority', hint: 'CPGRAMS (Central) or State ULB Portal + SLA' },
              { label: 'Location / Landmark', hint: 'Sector, Ward, Market, School + GPS' },
              { label: 'Urgency & Duration', hint: 'Critical / High / Medium / Low + Timeframe' }
            ].map((slot) => (
              <div
                key={slot.label}
                className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-3.5"
              >
                <p className="text-xs font-bold text-slate-600">{slot.label}</p>
                <p className="mt-1 text-xs text-slate-400">{slot.hint}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-3">
            <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-3.5">
              <p className="text-xs font-bold text-slate-600">Formal Municipal Title &amp; Description</p>
              <p className="mt-1 text-xs text-slate-400">
                Auto-generated formal English subject &amp; summary from Hindi, Marathi, Tamil, Hinglish, or English voice
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-orange-50/70 px-4 py-3 text-xs font-medium text-slate-700 ring-1 ring-orange-200">
          Tap the <strong>Saffron Mic</strong> or pick any <strong>Quick Voice Demo</strong> chip on
          the left to watch extraction + CPGRAMS/State routing happen live.
        </div>
      </section>
    );
  }

  const locationMissing = !ticket.location?.trim();
  const routing = ticket.routing || {};

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {aiNotice || 'Local Voice Engine Active (AI API key not set)'}
          </p>
          <h2 className="mt-0.5 text-lg font-extrabold text-[#0F172A]">
            Review &amp; Confirm Civic Ticket
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${
              DEPARTMENT_BADGE_COLORS[ticket.department] ||
              'bg-slate-100 text-slate-700 ring-slate-200'
            }`}
          >
            {ticket.department}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase ring-1 ${
              URGENCY_BADGE_COLORS[ticket.urgency] || URGENCY_BADGE_COLORS.Medium
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {ticket.urgency}
          </span>
        </div>
      </div>

      {/* Duplicate Detection Banner */}
      {potentialDuplicates?.length > 0 && (
        <div className="flex flex-col gap-2 rounded-xl border border-indigo-200 bg-indigo-50 p-3.5 text-xs text-indigo-950">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-bold">Similar Active Issue Already Filed Nearby</p>
              <p className="mt-0.5 text-indigo-900">
                <strong>{potentialDuplicates[0].id}</strong>: {potentialDuplicates[0].formalTitle} (
                {potentialDuplicates[0].upvotes} supporters)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSupportExisting(potentialDuplicates[0].id)}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-indigo-700 px-3 text-xs font-bold text-white hover:bg-indigo-800"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              <span>Support Existing</span>
            </button>
          </div>
        </div>
      )}

      {/* Smart CPGRAMS / State Portal Routing Preview */}
      <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#EA580C]" />
            <span className="text-xs font-extrabold text-[#0F172A]">
              Smart Authority Route: {routing.authorityName}
            </span>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ring-1 ${
              routing.jurisdiction?.includes('Central')
                ? 'bg-purple-50 text-purple-800 ring-purple-200'
                : 'bg-sky-50 text-sky-800 ring-sky-200'
            }`}
          >
            {routing.jurisdiction}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-1 gap-1.5 text-[11px] text-slate-600 sm:grid-cols-2">
          <span>
            <strong>Wing:</strong> {routing.departmentWing}
          </span>
          <span>
            <strong>Target SLA:</strong> {routing.slaHours || 48} hours •{' '}
            <strong>Escalation:</strong> {routing.escalationOfficer}
          </span>
        </div>
        <p className="mt-1.5 text-[10px] font-semibold text-slate-500">
          {routing.dispatchMode} • Portal: {routing.portalUrl}
        </p>
      </div>

      {/* Missing Location Alert */}
      {locationMissing && (
        <div className="flex flex-col gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Location Missing — Targeted Follow-Up</p>
              <p className="mt-0.5 text-amber-900">
                {ticket.followUpPrompt ||
                  'Please enter or speak the exact Sector, Ward, or Landmark.'}
              </p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={onSpeakLocation}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 text-xs font-bold text-white transition hover:bg-amber-700"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>
                {isListening && listenMode === 'location'
                  ? 'Listening for location...'
                  : 'Speak Location Only'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Editable structured fields */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600" htmlFor="ticket-dept">
            Department
          </label>
          <select
            id="ticket-dept"
            value={ticket.department}
            onChange={(e) => onTicketChange({ ...ticket, department: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-[#EA580C] focus:outline-none"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600" htmlFor="ticket-urgency">
            Urgency Level
          </label>
          <select
            id="ticket-urgency"
            value={ticket.urgency}
            onChange={(e) => onTicketChange({ ...ticket, urgency: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-[#EA580C] focus:outline-none"
          >
            {URGENCIES.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600" htmlFor="ticket-location">
            Location / Landmark <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <input
              id="ticket-location"
              type="text"
              value={ticket.location}
              onChange={(e) => onTicketChange({ ...ticket, location: e.target.value })}
              placeholder="e.g., Sector 14 Market"
              className={`min-h-[44px] w-full rounded-xl border bg-white pl-9 pr-3 text-sm font-medium text-slate-900 focus:outline-none ${
                locationMissing
                  ? 'border-amber-400 ring-2 ring-amber-200'
                  : 'border-slate-300 focus:border-[#EA580C]'
              }`}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600" htmlFor="ticket-duration">
            Duration
          </label>
          <div className="relative">
            <Clock className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <input
              id="ticket-duration"
              type="text"
              value={ticket.duration}
              onChange={(e) => onTicketChange({ ...ticket, duration: e.target.value })}
              placeholder="e.g., 3 days"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm font-medium text-slate-900 focus:border-[#EA580C] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-slate-600" htmlFor="ticket-title">
          Formal Municipal Title
        </label>
        <div className="relative">
          <FileText className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
          <input
            id="ticket-title"
            type="text"
            value={ticket.formalTitle}
            onChange={(e) => onTicketChange({ ...ticket, formalTitle: e.target.value })}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm font-semibold text-slate-900 focus:border-[#EA580C] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-slate-600" htmlFor="ticket-desc">
          Formal Municipal Description
        </label>
        <textarea
          id="ticket-desc"
          rows={3}
          value={ticket.formalDescription}
          onChange={(e) => onTicketChange({ ...ticket, formalDescription: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 focus:border-[#EA580C] focus:outline-none"
        />
      </div>

      {/* Optional Photo Proof + Reporter Identity Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100">
            <Camera className="h-3.5 w-3.5 text-[#EA580C]" />
            <span>{photoDataUrl ? 'Change Photo' : 'Attach Photo (Optional)'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
          {photoDataUrl && (
            <div className="flex items-center gap-2">
              <img
                src={photoDataUrl}
                alt="Attached civic issue proof"
                className="h-9 w-9 rounded-lg object-cover ring-1 ring-slate-300"
              />
              <button
                type="button"
                onClick={() => onPhotoChange('')}
                aria-label="Remove attached photo"
                className="rounded p-1 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="text-xs text-slate-600">
          {citizenUser ? (
            <span className="font-semibold text-emerald-700">
              Filing as: {citizenUser.name}
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="font-bold text-[#0F172A] underline decoration-dotted hover:text-[#EA580C]"
            >
              Filing as Guest • Link Mobile OTP?
            </button>
          )}
        </div>
      </div>

      {/* Voice confirmation helper bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
        <span className="font-medium">
          Say <strong>&ldquo;Haan, submit karo&rdquo;</strong> / <strong>&ldquo;Confirm&rdquo;</strong> or tap below.
        </span>
        <button
          type="button"
          onClick={onListenConfirmation}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-white px-2.5 font-bold text-[#059669] ring-1 ring-emerald-300 transition hover:bg-emerald-100"
        >
          <Mic className="h-3.5 w-3.5" />
          <span>{isListening && listenMode === 'confirmation' ? 'Listening...' : 'Voice Confirm'}</span>
        </button>
      </div>

      {submitError && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 ring-1 ring-red-200">
          {submitError}
        </p>
      )}

      {/* Primary action row */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        <button
          type="button"
          onClick={isSpeaking ? onStopSpeaking : onReadBack}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 transition hover:bg-slate-100"
        >
          {isSpeaking ? (
            <>
              <VolumeX className="h-4 w-4 text-red-600" />
              <span>Stop Audio</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-[#0F172A]" />
              <span>Read Back Aloud</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onConfirmSubmit}
          disabled={isSubmitting || locationMissing || !ticket.formalTitle?.trim()}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{isSubmitting ? 'Filing & Routing...' : 'Confirm & File Ticket'}</span>
        </button>

        <button
          type="button"
          onClick={onReRecord}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Re-record</span>
        </button>
      </div>
    </section>
  );
}
