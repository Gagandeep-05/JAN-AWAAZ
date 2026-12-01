import React from 'react';
import {
  ClipboardList,
  Cpu,
  Globe,
  Home,
  LogOut,
  Mic,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { getUiCopy, LANGUAGE_OPTIONS } from '../utils/i18n.js';

export default function Header({
  activeTab,
  onTabChange,
  language,
  onLanguageChange,
  engineStatus,
  citizenUser,
  onOpenAuth,
  onLogoutCitizen,
  onOpenCompare
}) {
  const aiActive = Boolean(engineStatus?.aiConfigured);
  const copy = getUiCopy(language);

  const navItems = [
    { id: 'home', label: copy.navHome, icon: Home },
    { id: 'file', label: copy.navFile, icon: Mic },
    { id: 'track', label: copy.navTrack, icon: Search },
    { id: 'board', label: copy.navBoard, icon: ClipboardList },
    { id: 'officer', label: copy.navOfficer, icon: ShieldCheck }
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Subtle 3px Indian civic tricolor hairline */}
      <div className="grid h-[3px] w-full grid-cols-3">
        <div className="bg-[#EA580C]" />
        <div className="bg-slate-200" />
        <div className="bg-[#059669]" />
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange('home')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-sm">
              <Mic className="h-5 w-5 text-[#EA580C]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-[#0F172A]">
                  JanAwaaz
                </span>
                <span className="hidden rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#EA580C] ring-1 ring-orange-200 sm:inline-block">
                  Pitch MVP
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500">{copy.tagline}</p>
            </div>
          </button>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Scale className="h-3.5 w-3.5 text-[#0F172A]" />
              <span className="hidden md:inline">Old Form vs Voice</span>
            </button>

            {/* 4-Language Selector */}
            <div className="flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-2">
              <Globe className="h-3.5 w-3.5 text-slate-500" />
              <select
                aria-label="Select voice and UI language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="bg-transparent py-1.5 pr-1 text-xs font-bold text-[#0F172A] focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Citizen Login / Session */}
            {citizenUser ? (
              <div className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-emerald-50 px-3 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                <UserCheck className="h-3.5 w-3.5 text-[#059669]" />
                <span>{citizenUser.name}</span>
                <button
                  type="button"
                  onClick={onLogoutCitizen}
                  title="Sign out"
                  aria-label="Sign out citizen session"
                  className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-[#0F172A] transition hover:bg-slate-100"
              >
                <UserCheck className="h-3.5 w-3.5 text-[#EA580C]" />
                <span>Citizen OTP Login</span>
              </button>
            )}

            {/* Engine Status Badge */}
            <div
              title={engineStatus?.notice || 'Local Voice Engine Active (AI API key not set)'}
              className={`hidden min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-[11px] font-semibold ring-1 xl:inline-flex ${
                aiActive
                  ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
                  : 'bg-slate-100 text-slate-700 ring-slate-200'
              }`}
            >
              {aiActive ? (
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Cpu className="h-3.5 w-3.5 text-slate-600" />
              )}
              <span>
                {aiActive ? 'Gemini AI Enhanced' : 'Local Voice Engine • No Key Needed'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#EA580C]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
