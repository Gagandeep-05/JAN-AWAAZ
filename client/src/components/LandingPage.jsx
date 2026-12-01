import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  Mic,
  Scale,
  Search,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { getUiCopy } from '../utils/i18n.js';

export default function LandingPage({
  language,
  stats,
  onStartFiling,
  onOpenTrack,
  onOpenCompare,
  onOpenOfficer,
  onQuickDemo
}) {
  const copy = getUiCopy(language);

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1 text-xs font-bold text-[#EA580C] ring-1 ring-orange-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Voice-First Civic Grievance Infrastructure for India</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-4xl">
              {copy.heroTitle}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {copy.heroSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onStartFiling}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#EA580C] px-6 text-sm font-extrabold text-white shadow-md transition hover:bg-orange-700"
              >
                <Mic className="h-5 w-5" />
                <span>{copy.ctaFile}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenTrack}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 text-sm font-bold text-[#0F172A] transition hover:bg-slate-100"
              >
                <Search className="h-4 w-4 text-[#0F172A]" />
                <span>{copy.ctaTrack}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCompare}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <Scale className="h-4 w-4 text-slate-600" />
                <span>10-Field Form vs JanAwaaz</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-[#EA580C]" />
                Hindi • English • Marathi • Tamil
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#059669]" />
                GPS + Ward Auto-Mapping
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#0F172A]" />
                CPGRAMS &amp; State Portal Bridge
              </span>
            </div>
          </div>

          {/* Right: Live Governance Snapshot Card */}
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Live Civic Impact Snapshot
                </p>
                <h2 className="text-base font-extrabold text-[#0F172A]">
                  Real-Time Grievance Metrics
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenOfficer}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#EA580C]" />
                <span>Officer View</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Complaints Filed</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">{stats?.total ?? 5}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Resolved Cases</p>
                <p className="mt-1 text-2xl font-extrabold text-[#059669]">
                  {stats?.resolved ?? 1}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Critical Queue</p>
                <p className="mt-1 text-2xl font-extrabold text-[#EA580C]">
                  {stats?.critical ?? 1}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Avg Filing Time</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0F172A]">12 sec</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
              <p className="font-bold">Committee Pitch Highlight:</p>
              <p className="mt-0.5 leading-relaxed">
                Zero external API key dependency — runs deterministically offline/on-premise, with
                seamless Bhashini/Gemini upgrade hooks for national scale.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Architecture Strip */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            step: 'Step 01',
            title: 'Speak in Regional Language + GPS',
            desc: 'Citizen taps one button and speaks in Hindi, Hinglish, Marathi, Tamil, or English. Auto-GPS resolves city & state.',
            icon: Mic,
            color: 'text-[#EA580C] bg-orange-50'
          },
          {
            step: 'Step 02',
            title: 'AI Structuring & Authority Router',
            desc: 'Extracts department, urgency, duplicate matches, and routes to CPGRAMS (Central) or State ULB Portals (Aaple Sarkar, PGMS, CM Helpline).',
            icon: Building2,
            color: 'text-[#0F172A] bg-slate-100'
          },
          {
            step: 'Step 03',
            title: 'Live Tracking, Officer Action & SLA',
            desc: 'Generates Tracking ID (JAW-2026-XXXX), spoken readback confirmation, and transparent Filed → Resolved timeline with escalation.',
            icon: CheckCircle2,
            color: 'text-[#059669] bg-emerald-50'
          }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.step}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {card.step}
                  </p>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">{card.title}</h3>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">{card.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Instant Committee Demo Scenarios */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
              Live Pitch Scenarios
            </p>
            <h2 className="text-lg font-extrabold text-[#0F172A]">
              Jump Straight Into a Multilingual Demo
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Clock className="h-3.5 w-3.5" /> 1-Click End-to-End Walkthrough
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Hinglish Multi-Issue',
              badge: 'Gurugram • MCG',
              lang: 'hi-IN',
              transcript:
                'Sector 14 market ke paas teen din se streetlight kharab hai aur kachra jama hai.'
            },
            {
              title: 'Marathi Voice (Pune)',
              badge: 'Maharashtra • Aaple Sarkar',
              lang: 'mr-IN',
              transcript:
                'पुणे शिवाजीनगर मध्ये तीन दिवसांपासून स्ट्रीटलाइट बंद आहे आणि कचरा साचला आहे.'
            },
            {
              title: 'Tamil Voice (Chennai)',
              badge: 'Tamil Nadu • CM Helpline',
              lang: 'ta-IN',
              transcript:
                'சென்னை அண்ணா நகர் அருகே இரண்டு நாட்களாக குடிநீர் குழாய் உடைந்துள்ளது.'
            },
            {
              title: 'National Highway (CPGRAMS)',
              badge: 'Central Govt • DARPG',
              lang: 'en-IN',
              transcript:
                'National Highway NH-48 toll plaza near Manesar has dangerous broken road and no lights for 5 days.'
            }
          ].map((demo) => (
            <button
              key={demo.title}
              type="button"
              onClick={() => onQuickDemo(demo)}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition hover:border-[#EA580C] hover:bg-orange-50/40"
            >
              <div>
                <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-700 ring-1 ring-slate-200">
                  {demo.badge}
                </span>
                <h3 className="mt-2 text-sm font-extrabold text-[#0F172A]">{demo.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{demo.transcript}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#EA580C]">
                Run Demo <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
