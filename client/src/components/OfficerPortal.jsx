import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { updateComplaintStatus } from '../utils/api.js';

const URGENCY_RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 };

export default function OfficerPortal({
  complaints,
  stats,
  onStatusUpdated,
  onTrackTicket
}) {
  const [officerProfile, setOfficerProfile] = useState(null);
  const [deptFilter, setDeptFilter] = useState('All');
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState('');
  const [feedback, setFeedback] = useState('');

  const sortedQueue = useMemo(() => {
    return [...(complaints || [])]
      .filter((item) => deptFilter === 'All' || item.department === deptFilter)
      .sort((a, b) => {
        if (a.status === 'Resolved' && b.status !== 'Resolved') return 1;
        if (a.status !== 'Resolved' && b.status === 'Resolved') return -1;
        if (a.escalated && !b.escalated) return -1;
        if (!a.escalated && b.escalated) return 1;
        return (URGENCY_RANK[a.urgency] ?? 3) - (URGENCY_RANK[b.urgency] ?? 3);
      });
  }, [complaints, deptFilter]);

  const updateDraft = (id, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), [field]: value }
    }));
  };

  const handleTransition = async (item, nextStatus) => {
    setSavingId(item.id);
    setFeedback('');
    const draft = drafts[item.id] || {};
    try {
      await updateComplaintStatus(item.id, {
        status: nextStatus,
        assignedOfficer: draft.assignedOfficer || officerProfile?.name || item.assignedOfficer,
        officerNote: draft.officerNote || '',
        actor: officerProfile?.name || 'Ward Nodal Officer'
      });
      setFeedback(`Updated ${item.id} → ${nextStatus}`);
      if (onStatusUpdated) await onStatusUpdated();
    } catch (err) {
      setFeedback(err.message || 'Failed to update status.');
    } finally {
      setSavingId('');
    }
  };

  if (!officerProfile) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-white">
            <ShieldCheck className="h-6 w-6 text-[#EA580C]" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Governance &amp; Committee Demo Portal
            </p>
            <h2 className="text-xl font-extrabold text-[#0F172A]">
              Municipal Officer Action Desk
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          Demonstrate the full closed-loop governance workflow to the committee: log in with a
          1-click sandbox officer role to assign ward engineers, add inspection notes, and update
          complaint statuses from <strong>Filed</strong> → <strong>Assigned</strong> →{' '}
          <strong>In Progress</strong> → <strong>Resolved</strong>.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              setOfficerProfile({
                name: 'Anil Deshmukh (Ward Junior Engineer)',
                role: 'Ward Field Engineer'
              })
            }
            className="flex flex-col items-start rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition hover:border-[#EA580C] hover:bg-orange-50/40"
          >
            <span className="rounded-full bg-[#0F172A] px-2.5 py-0.5 text-[10px] font-bold text-white">
              1-Click Pitch Demo Login
            </span>
            <span className="mt-2 text-sm font-extrabold text-[#0F172A]">
              Ward Junior Engineer
            </span>
            <span className="mt-1 text-xs text-slate-500">
              Assign crews, log field repairs, and close local tickets.
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              setOfficerProfile({
                name: 'Dr. Kavita Nair (Municipal Commissioner)',
                role: 'Nodal Escalation Officer'
              })
            }
            className="flex flex-col items-start rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition hover:border-[#059669] hover:bg-emerald-50/40"
          >
            <span className="rounded-full bg-[#059669] px-2.5 py-0.5 text-[10px] font-bold text-white">
              1-Click Pitch Demo Login
            </span>
            <span className="mt-2 text-sm font-extrabold text-[#0F172A]">
              Municipal Commissioner / Nodal Officer
            </span>
            <span className="mt-1 text-xs text-slate-500">
              Monitor SLA compliance, critical hazards, and escalated cases.
            </span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Officer Header + Stats */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] text-white">
              <ClipboardCheck className="h-5 w-5 text-[#EA580C]" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Signed In: {officerProfile.role}
              </p>
              <h2 className="text-lg font-extrabold text-[#0F172A]">{officerProfile.name}</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter officer queue by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 text-xs font-bold text-slate-700"
            >
              {['All', 'Electricity', 'Sanitation', 'Roads', 'Water Supply', 'Drainage'].map(
                (d) => (
                  <option key={d} value={d}>
                    Dept: {d}
                  </option>
                )
              )}
            </select>
            <button
              type="button"
              onClick={() => setOfficerProfile(null)}
              className="min-h-[42px] rounded-xl border border-slate-300 px-3 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              Switch Role
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: 'Total Queue', val: stats?.total ?? 0, cls: 'text-[#0F172A]' },
            { label: 'Critical Active', val: stats?.critical ?? 0, cls: 'text-red-600' },
            { label: 'Filed (New)', val: stats?.filed ?? 0, cls: 'text-blue-700' },
            { label: 'Assigned / WIP', val: (stats?.assigned ?? 0) + (stats?.inProgress ?? 0), cls: 'text-purple-700' },
            { label: 'Resolved', val: stats?.resolved ?? 0, cls: 'text-[#059669]' }
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-bold uppercase text-slate-500">{kpi.label}</p>
              <p className={`mt-0.5 text-xl font-extrabold ${kpi.cls}`}>{kpi.val}</p>
            </div>
          ))}
        </div>

        {feedback && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-[#059669]" />
            <span>{feedback}</span>
          </div>
        )}
      </section>

      {/* Priority Ticket Queue */}
      <div className="space-y-4">
        {sortedQueue.map((item) => {
          const draft = drafts[item.id] || {};
          return (
            <article
              key={item.id}
              className={`rounded-2xl border bg-white p-5 shadow-sm ${
                item.escalated
                  ? 'border-red-300 ring-1 ring-red-200'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-[#0F172A]">
                      {item.id}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                      {item.department}
                    </span>
                    <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold uppercase text-orange-800">
                      {item.urgency}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                      {item.status}
                    </span>
                    {item.escalated && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                        <ShieldAlert className="h-3 w-3" /> ESCALATED
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-[#0F172A]">{item.formalTitle}</h3>
                  <p className="mt-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                      {item.location}
                      {item.city ? `, ${item.city}` : ''}
                    </span>{' '}
                    • Routed via <strong>{item.routing?.shortCode || 'Municipal ULB'}</strong> (
                    {item.routing?.slaHours || 48}h SLA)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onTrackTicket(item.id)}
                  className="min-h-[38px] rounded-xl border border-slate-300 px-3 text-xs font-bold text-[#0F172A] hover:bg-slate-100"
                >
                  Open Timeline
                </button>
              </div>

              {/* Officer Controls */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 md:grid-cols-12">
                <div className="md:col-span-4">
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-600">
                    <UserCheck className="h-3 w-3" /> Assigned Engineer
                  </label>
                  <input
                    type="text"
                    value={draft.assignedOfficer ?? item.assignedOfficer ?? ''}
                    onChange={(e) => updateDraft(item.id, 'assignedOfficer', e.target.value)}
                    placeholder="Engineer name"
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800"
                  />
                </div>
                <div className="md:col-span-4">
                  <label className="mb-1 block text-[11px] font-bold text-slate-600">
                    Official Inspection / Action Note
                  </label>
                  <input
                    type="text"
                    value={draft.officerNote ?? ''}
                    onChange={(e) => updateDraft(item.id, 'officerNote', e.target.value)}
                    placeholder="e.g., Feeder crew dispatched, parts replaced"
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800"
                  />
                </div>
                <div className="flex flex-wrap items-end gap-1.5 md:col-span-4">
                  {['Assigned', 'In Progress', 'Resolved'].map((statusOpt) => (
                    <button
                      key={statusOpt}
                      type="button"
                      disabled={savingId === item.id || item.status === statusOpt}
                      onClick={() => handleTransition(item, statusOpt)}
                      className={`min-h-[40px] flex-1 rounded-lg px-2.5 text-[11px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-45 ${
                        statusOpt === 'Resolved'
                          ? 'bg-[#059669] hover:bg-emerald-700'
                          : statusOpt === 'In Progress'
                            ? 'bg-[#EA580C] hover:bg-orange-700'
                            : 'bg-[#0F172A] hover:bg-slate-800'
                      }`}
                    >
                      {statusOpt}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
