import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  MapPin,
  Search,
  ShieldAlert,
  UserCheck
} from 'lucide-react';
import {
  escalateComplaint,
  fetchComplaintById,
  fetchComplaints
} from '../utils/api.js';
import { downloadOfficialSummary } from './TicketPreview.jsx';

const STAGES = ['Filed', 'Assigned', 'In Progress', 'Resolved'];

function getStageIndex(status) {
  const idx = STAGES.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export default function TrackTicket({
  initialTrackingId,
  recentComplaints,
  citizenUser,
  onOpenAuth,
  onComplaintUpdated
}) {
  const [queryId, setQueryId] = useState(initialTrackingId || '');
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [myComplaints, setMyComplaints] = useState([]);
  const [copiedPacket, setCopiedPacket] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const [escalationReason, setEscalationReason] = useState('');

  const lookupTicket = async (idToFetch) => {
    const clean = String(idToFetch || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchComplaintById(clean);
      setTicket(data);
      setQueryId(data.id);
    } catch (err) {
      setTicket(null);
      setError(err.message || `No complaint found with Tracking ID "${clean}".`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTrackingId) {
      setQueryId(initialTrackingId);
      lookupTicket(initialTrackingId);
    } else if (!ticket && recentComplaints?.length > 0) {
      lookupTicket(recentComplaints[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTrackingId]);

  useEffect(() => {
    if (!citizenUser?.phone) {
      setMyComplaints([]);
      return;
    }
    fetchComplaints({ phone: citizenUser.phone })
      .then((res) => setMyComplaints(res.complaints || []))
      .catch(() => setMyComplaints([]));
  }, [citizenUser]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    lookupTicket(queryId);
  };

  const handleCopyPacket = async () => {
    if (!ticket) return;
    const routing = ticket.routing || {};
    const text = [
      `[${ticket.id}] ${ticket.formalTitle}`,
      `Department: ${ticket.department} | Urgency: ${ticket.urgency} | Status: ${ticket.status}`,
      `Location: ${ticket.location}${ticket.city ? `, ${ticket.city}` : ''}${ticket.state ? `, ${ticket.state}` : ''}`,
      `Target Authority: ${routing.authorityName || 'Municipal ULB'} (${routing.portalUrl || ''})`,
      `Details: ${ticket.formalDescription}`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedPacket(true);
      setTimeout(() => setCopiedPacket(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleEscalate = async () => {
    if (!ticket || escalating) return;
    setEscalating(true);
    try {
      const updated = await escalateComplaint(ticket.id, {
        reason: escalationReason || 'Citizen requested escalation for timely resolution.',
        actor: citizenUser?.name || 'Citizen'
      });
      setTicket(updated);
      setEscalationReason('');
      if (onComplaintUpdated) onComplaintUpdated();
    } catch (err) {
      setError(err.message || 'Could not escalate complaint.');
    } finally {
      setEscalating(false);
    }
  };

  const activeStageIdx = ticket ? getStageIndex(ticket.status) : 0;
  const routing = ticket?.routing || {};

  return (
    <div className="flex flex-col gap-6">
      {/* Search + My Complaints Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
              Citizen Grievance Tracker
            </p>
            <h2 className="mt-0.5 text-xl font-extrabold text-[#0F172A]">
              Track Submitted Complaint &amp; Authority Dispatch
            </h2>
          </div>

          {!citizenUser && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-bold text-[#0F172A] hover:bg-slate-100"
            >
              <UserCheck className="h-4 w-4 text-[#EA580C]" />
              <span>Sign In with OTP to See My Complaints</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-wrap gap-2.5">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value.toUpperCase())}
              placeholder="Enter Tracking ID (e.g., JAW-2026-4102)"
              className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-[#F8FAFC] pl-10 pr-4 font-mono text-sm font-bold text-[#0F172A] placeholder:font-sans placeholder:font-normal focus:border-[#EA580C] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !queryId.trim()}
            className="min-h-[46px] rounded-xl bg-[#0F172A] px-6 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Track Status'}
          </button>
        </form>

        {/* Quick sample IDs */}
        {recentComplaints?.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Quick Demo IDs:</span>
            {recentComplaints.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => lookupTicket(item.id)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition ${
                  ticket?.id === item.id
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.id}
              </button>
            ))}
          </div>
        )}

        {/* Signed-in citizen's tickets */}
        {citizenUser && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
            <p className="text-xs font-extrabold text-emerald-900">
              My Complaints ({citizenUser.name} • ******{citizenUser.phone.slice(-4)})
            </p>
            {myComplaints.length === 0 ? (
              <p className="mt-1 text-xs text-emerald-800">
                No complaints linked to this mobile yet. File one via Voice while signed in!
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {myComplaints.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => lookupTicket(item.id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#059669]"
                  >
                    <span className="font-mono font-bold text-[#0F172A]">{item.id}</span>
                    <span>• {item.department}</span>
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {item.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">
            {error}
          </p>
        )}
      </section>

      {/* Ticket Detail & Timeline */}
      {ticket && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Details + 4-stage timeline */}
          <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-base font-extrabold text-[#0F172A]">
                    {ticket.id}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                    {ticket.department}
                  </span>
                  <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold uppercase text-orange-800">
                    {ticket.urgency}
                  </span>
                  {ticket.escalated && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                      <ShieldAlert className="h-3 w-3" /> Escalated
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-[#0F172A]">
                  {ticket.formalTitle}
                </h3>
              </div>

              <span className="rounded-xl bg-[#0F172A] px-3 py-1.5 text-xs font-bold text-white">
                Current: {ticket.status}
              </span>
            </div>

            {/* 4-Stage Progress Bar */}
            <div className="grid grid-cols-4 gap-2">
              {STAGES.map((stage, idx) => {
                const done = idx <= activeStageIdx;
                return (
                  <div
                    key={stage}
                    className={`flex flex-col items-center rounded-xl border p-2.5 text-center ${
                      done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 ${done ? 'text-[#059669]' : 'text-slate-300'}`}
                    />
                    <span className="mt-1 text-[11px] font-bold">{stage}</span>
                  </div>
                );
              })}
            </div>

            <p className="text-sm leading-relaxed text-slate-700">{ticket.formalDescription}</p>

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                {ticket.location}
                {ticket.city ? `, ${ticket.city}` : ''}
                {ticket.state ? ` (${ticket.state})` : ''}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                Reported Duration: {ticket.duration}
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="h-3.5 w-3.5 text-slate-500" />
                Officer: {ticket.assignedOfficer || 'Pending Assignment'}
              </span>
            </div>

            {ticket.photoDataUrl && (
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase text-slate-500">
                  Attached Field Evidence
                </p>
                <img
                  src={ticket.photoDataUrl}
                  alt="Citizen uploaded evidence"
                  className="max-h-56 rounded-xl border border-slate-200 object-cover"
                />
              </div>
            )}

            {/* Detailed Audit Timeline */}
            <div>
              <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Action &amp; Officer Audit Trail
              </h4>
              <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
                {(ticket.timeline || []).map((entry, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#EA580C] ring-4 ring-white" />
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#0F172A]">
                          {entry.label}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{entry.note}</p>
                      <p className="mt-1 text-[10px] font-bold uppercase text-slate-400">
                        Actor: {entry.actor}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Right: CPGRAMS / State Portal Dispatch Card & Escalation */}
          <section className="flex flex-col gap-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Building2 className="h-5 w-5 text-[#EA580C]" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {routing.jurisdiction || 'Municipal ULB'}
                  </p>
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    {routing.authorityName || 'Local Municipal Authority'}
                  </h3>
                </div>
              </div>

              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="font-semibold text-slate-500">Target Wing</dt>
                  <dd className="text-right font-bold text-slate-800">{routing.departmentWing}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="font-semibold text-slate-500">SLA Deadline</dt>
                  <dd className="font-bold text-[#EA580C]">{routing.slaHours || 48} Hours</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="font-semibold text-slate-500">Escalation Officer</dt>
                  <dd className="text-right font-bold text-slate-800">
                    {routing.escalationOfficer}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="font-semibold text-slate-500">Integration Mode</dt>
                  <dd className="text-right font-semibold text-emerald-700">
                    {routing.dispatchMode}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyPacket}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-3 text-xs font-bold text-white hover:bg-slate-800"
                >
                  {copiedPacket ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span>Copied Summary</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Formal Grievance</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadOfficialSummary(ticket)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Download className="h-4 w-4" />
                  <span>.TXT Packet</span>
                </button>
              </div>

              {routing.portalUrl && (
                <a
                  href={routing.portalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <span>Visit Official Portal ({routing.shortCode})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {/* Citizen Escalation Box */}
            {ticket.status !== 'Resolved' && (
              <div className="rounded-2xl border border-red-200 bg-red-50/40 p-5 shadow-sm">
                <div className="flex items-center gap-2 text-red-900">
                  <AlertOctagon className="h-5 w-5 text-red-600" />
                  <h3 className="text-sm font-extrabold">Delayed or Unattended?</h3>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Escalate directly to <strong>{routing.escalationOfficer}</strong> and mark this
                  ticket high-attention in the Officer Portal.
                </p>

                <input
                  type="text"
                  value={escalationReason}
                  onChange={(e) => setEscalationReason(e.target.value)}
                  placeholder="Optional reason (e.g., No crew visited after 48h)"
                  className="mt-3 min-h-[42px] w-full rounded-xl border border-red-200 bg-white px-3 text-xs text-slate-800 focus:border-red-500 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={handleEscalate}
                  disabled={escalating || ticket.escalated}
                  className="mt-2.5 min-h-[44px] w-full rounded-xl bg-red-600 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {ticket.escalated
                    ? 'Already Escalated to Senior Officer'
                    : escalating
                      ? 'Escalating...'
                      : 'Escalate to Senior Officer'}
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
