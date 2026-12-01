import React, { useState } from 'react';
import {
  Building2,
  Clock,
  Filter,
  MapPin,
  Search,
  ShieldAlert,
  ThumbsUp,
  Users
} from 'lucide-react';

const FILTER_DEPARTMENTS = ['All', 'Electricity', 'Sanitation', 'Roads', 'Water Supply', 'Drainage'];
const FILTER_STATUSES = ['All', 'Filed', 'Assigned', 'In Progress', 'Resolved'];

const DEPARTMENT_COLORS = {
  Electricity: 'bg-amber-50 text-amber-800 ring-amber-200',
  Sanitation: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Roads: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  'Water Supply': 'bg-sky-50 text-sky-800 ring-sky-200',
  Drainage: 'bg-teal-50 text-teal-800 ring-teal-200'
};

const URGENCY_COLORS = {
  Critical: 'bg-red-100 text-red-800 ring-red-300',
  High: 'bg-orange-100 text-orange-800 ring-orange-300',
  Medium: 'bg-amber-100 text-amber-800 ring-amber-300',
  Low: 'bg-slate-100 text-slate-700 ring-slate-300'
};

const STATUS_COLORS = {
  Filed: 'bg-blue-50 text-blue-800 ring-blue-200',
  Assigned: 'bg-purple-50 text-purple-800 ring-purple-200',
  'In Progress': 'bg-orange-50 text-orange-800 ring-orange-200',
  Resolved: 'bg-emerald-50 text-emerald-800 ring-emerald-200'
};

function formatRelativeTime(isoDate) {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function CivicBoard({
  complaints,
  totalCount,
  departmentCounts,
  selectedDepartment,
  onSelectDepartment,
  selectedStatus,
  onSelectStatus,
  searchQuery,
  onSearchChange,
  onUpvote,
  onTrackTicket,
  highlightedId,
  loading
}) {
  const [upvotedIds, setUpvotedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('janawaaz_upvoted_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [upvotingId, setUpvotingId] = useState('');

  const handleUpvoteClick = async (id) => {
    if (upvotingId) return;
    setUpvotingId(id);
    try {
      await onUpvote(id);
      if (!upvotedIds.includes(id)) {
        const next = [...upvotedIds, id];
        setUpvotedIds(next);
        try {
          localStorage.setItem('janawaaz_upvoted_ids', JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
      }
    } finally {
      setUpvotingId('');
    }
  };

  return (
    <section
      id="civic-board"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#EA580C]" />
            <h2 className="text-xl font-extrabold text-[#0F172A]">Live Civic Issue Board</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
              {totalCount} Total
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Public accountability board across Indian municipalities. Click any card&apos;s timeline
            or tap &ldquo;Support&rdquo;.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search ID, city, authority..."
              aria-label="Search complaints"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-[#F8FAFC] pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#EA580C] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="relative flex items-center">
            <Filter className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <select
              aria-label="Filter by status"
              value={selectedStatus}
              onChange={(e) => onSelectStatus(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-[#F8FAFC] pl-9 pr-4 text-sm font-semibold text-slate-700 focus:border-[#EA580C] focus:bg-white focus:outline-none"
            >
              {FILTER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Department filter pills */}
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Department filters">
        {FILTER_DEPARTMENTS.map((dept) => {
          const count = departmentCounts?.[dept] ?? (dept === 'All' ? totalCount : 0);
          const active = selectedDepartment === dept;
          return (
            <button
              key={dept}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectDepartment(dept)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition ${
                active
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'border border-slate-200 bg-[#F8FAFC] text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>{dept}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  active ? 'bg-white/20 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Complaint cards grid */}
      <div className="mt-5">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-slate-50"
              />
            ))}
          </div>
        ) : complaints.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] px-6 py-10 text-center">
            <p className="text-sm font-bold text-slate-700">No complaints match your filter.</p>
            <p className="mt-1 text-xs text-slate-500">
              Try switching to &ldquo;All&rdquo; departments or clearing the search box.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {complaints.map((item) => {
              const isHighlighted = item.id === highlightedId;
              const isSupported = upvotedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition sm:p-5 ${
                    isHighlighted
                      ? 'border-[#059669] bg-emerald-50/40 ring-2 ring-emerald-200'
                      : 'border-slate-200 bg-[#F8FAFC]/60 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#0F172A]">
                        {item.id}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                            DEPARTMENT_COLORS[item.department] ||
                            'bg-slate-100 text-slate-700 ring-slate-200'
                          }`}
                        >
                          {item.department}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ring-1 ${
                            URGENCY_COLORS[item.urgency] || URGENCY_COLORS.Medium
                          }`}
                        >
                          {item.urgency}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                            STATUS_COLORS[item.status] || STATUS_COLORS.Filed
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.escalated && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                            <ShieldAlert className="h-3 w-3" /> Escalated
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="mt-2.5 text-base font-bold leading-snug text-[#0F172A]">
                      {item.formalTitle}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {item.formalDescription}
                    </p>

                    {item.routing?.shortCode && (
                      <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                        <Building2 className="h-3 w-3 text-[#EA580C]" />
                        Routed: {item.routing.shortCode}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                        {item.location}
                        {item.city ? `, ${item.city}` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {onTrackTicket && (
                        <button
                          type="button"
                          onClick={() => onTrackTicket(item.id)}
                          className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F172A] hover:bg-slate-100"
                        >
                          Timeline
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleUpvoteClick(item.id)}
                        disabled={upvotingId === item.id}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
                          isSupported
                            ? 'bg-orange-50 text-[#EA580C] ring-1 ring-orange-300'
                            : 'border border-slate-200 bg-white text-slate-700 hover:border-[#EA580C] hover:text-[#EA580C]'
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span>Support ({item.upvotes})</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
