import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2
} from 'lucide-react';
import { getUiCopy } from '../utils/i18n.js';

export const VOICE_SAMPLES = [
  {
    id: 'hinglish-multi',
    label: 'Streetlight + Kachra (Hinglish)',
    lang: 'hi-IN',
    transcript:
      'Sector 14 market ke paas teen din se streetlight kharab hai aur kachra jama hai.'
  },
  {
    id: 'hindi-water',
    label: 'Paani pipeline leak (Hindi)',
    lang: 'hi-IN',
    transcript:
      'वार्ड 12 नेहरू नगर में कल रात से पानी की पाइपलाइन फटी है और पूरा सड़क पर पानी भरा है।'
  },
  {
    id: 'marathi-pune',
    label: 'Pune Streetlight (Marathi)',
    lang: 'mr-IN',
    transcript:
      'पुणे शिवाजीनगर मध्ये तीन दिवसांपासून स्ट्रीटलाइट बंद आहे आणि कचरा साचला आहे.'
  },
  {
    id: 'tamil-chennai',
    label: 'Chennai Water Pipe (Tamil)',
    lang: 'ta-IN',
    transcript:
      'சென்னை அண்ணா நகர் அருகே இரண்டு நாட்களாக குடிநீர் குழாய் உடைந்துள்ளது.'
  },
  {
    id: 'cpgrams-nh',
    label: 'NH-48 Highway (CPGRAMS)',
    lang: 'en-IN',
    transcript:
      'National Highway NH-48 toll plaza near Manesar has dangerous broken road and no lights for 5 days.'
  },
  {
    id: 'missing-location',
    label: 'Naali jaam (Missing Location)',
    lang: 'hi-IN',
    transcript: 'Char din se naali jaam hai aur bahut badbu aa rahi hai.'
  }
];

const CITY_PRESETS = [
  { label: 'Auto-Detect from Voice / GPS', city: '', state: '' },
  { label: 'New Delhi, Delhi', city: 'New Delhi', state: 'Delhi' },
  { label: 'Gurugram, Haryana', city: 'Gurugram', state: 'Haryana' },
  { label: 'Pune, Maharashtra', city: 'Pune', state: 'Maharashtra' },
  { label: 'Mumbai, Maharashtra', city: 'Mumbai', state: 'Maharashtra' },
  { label: 'Chennai, Tamil Nadu', city: 'Chennai', state: 'Tamil Nadu' },
  { label: 'Bengaluru, Karnataka', city: 'Bengaluru', state: 'Karnataka' },
  { label: 'Lucknow, Uttar Pradesh', city: 'Lucknow', state: 'Uttar Pradesh' },
  { label: 'Jaipur, Rajasthan', city: 'Jaipur', state: 'Rajasthan' },
  { label: 'Hyderabad, Telangana', city: 'Hyderabad', state: 'Telangana' }
];

const STEPS = [
  { key: 'speak', label: '1. Speak' },
  { key: 'understand', label: '2. Route' },
  { key: 'confirm', label: '3. Confirm' },
  { key: 'filed', label: '4. Filed' }
];

function getActiveStepIndex(flowState) {
  switch (flowState) {
    case 'LISTENING':
      return 0;
    case 'PARSING':
      return 1;
    case 'REVIEW_AND_CONFIRM':
      return 2;
    case 'SUBMITTED':
      return 3;
    default:
      return 0;
  }
}

export default function VoiceRecorder({
  flowState,
  language,
  transcript,
  onTranscriptChange,
  onStartVoice,
  onStopVoice,
  onAnalyze,
  onSelectSample,
  onReset,
  city,
  stateName,
  geo,
  onCityStateChange,
  onGeoCaptured,
  isListening,
  listenMode,
  isSpeaking,
  interimTranscript,
  speechSupported,
  voiceError
}) {
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');
  const copy = getUiCopy(language);

  const activeStep = getActiveStepIndex(flowState);
  const isConfirmListening = isListening && listenMode === 'confirmation';
  const isDictationListening = isListening && listenMode !== 'confirmation';

  const handleMicClick = () => {
    if (isListening) {
      onStopVoice();
    } else {
      onStartVoice();
    }
  };

  const handleDetectGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('Geolocation unavailable in this browser. Pick your City/State below.');
      return;
    }

    setDetectingGps(true);
    setGpsStatus('Requesting GPS coordinates...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        let detectedCity = city;
        let detectedState = stateName;
        let label = `${lat}, ${lng}`;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14`
          );
          if (res.ok) {
            const addr = (await res.json())?.address || {};
            detectedCity = addr.city || addr.town || addr.state_district || detectedCity || '';
            detectedState = addr.state || detectedState || '';
            const area = addr.suburb || addr.neighbourhood || addr.road || '';
            label = [area, detectedCity, detectedState].filter(Boolean).join(', ') || label;
          }
        } catch {
          // Offline / CORS fallback keeps coordinates
        }

        onGeoCaptured({ lat, lng, label, source: 'browser-gps' });
        if (detectedCity || detectedState) {
          onCityStateChange(detectedCity, detectedState);
        }
        setGpsStatus(`GPS Locked: ${label}`);
        setDetectingGps(false);
      },
      () => {
        setDetectingGps(false);
        setGpsStatus('Location permission skipped. Select City/State manually for routing.');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const selectedCityKey = city && stateName ? `${city}, ${stateName}` : '';

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {/* Compact 4-step workflow bar */}
      <div className="grid grid-cols-4 gap-2" aria-label="Voice filing progress">
        {STEPS.map((step, idx) => {
          const isCompleted = flowState === 'SUBMITTED' ? true : idx < activeStep;
          const isCurrent =
            flowState !== 'SUBMITTED' && idx === activeStep && flowState !== 'IDLE';
          return (
            <div
              key={step.key}
              className={`rounded-xl px-2 py-2 text-center text-xs font-bold transition ${
                isCompleted
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                  : isCurrent
                    ? 'bg-orange-50 text-[#EA580C] ring-1 ring-orange-300'
                    : 'bg-slate-100 text-slate-500'
              }`}
            >
              {step.label}
            </div>
          );
        })}
      </div>

      {/* Auto-GPS & City Jurisdiction Bar */}
      <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
            <span>GPS &amp; Jurisdiction Context</span>
          </span>
          <button
            type="button"
            onClick={handleDetectGps}
            disabled={detectingGps}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-white px-2.5 text-[11px] font-bold text-[#0F172A] ring-1 ring-slate-300 transition hover:bg-slate-100 disabled:opacity-60"
          >
            {detectingGps ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Compass className="h-3.5 w-3.5 text-[#EA580C]" />
            )}
            <span>{detectingGps ? 'Detecting...' : 'Detect My GPS'}</span>
          </button>
        </div>

        <div className="mt-2">
          <select
            aria-label="City and State jurisdiction"
            value={
              CITY_PRESETS.some((p) => p.label === selectedCityKey) ? selectedCityKey : ''
            }
            onChange={(e) => {
              const preset = CITY_PRESETS.find((p) => p.label === e.target.value);
              if (preset) {
                onCityStateChange(preset.city, preset.state);
              }
            }}
            className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-[#EA580C] focus:outline-none"
          >
            {CITY_PRESETS.map((preset) => (
              <option key={preset.label} value={preset.city ? preset.label : ''}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        {(gpsStatus || geo) && (
          <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
            {gpsStatus || `GPS Coordinates: ${geo.lat}, ${geo.lng}`}
          </p>
        )}
      </div>

      {/* Browser STT notice */}
      {!speechSupported && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Live mic capture uses Chrome/Edge Web Speech API. Use any{' '}
            <strong>Quick Voice Demo</strong> chip or type below.
          </span>
        </div>
      )}

      {/* Giant central microphone stage */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-[#F8FAFC] px-4 py-6 text-center">
        <div className="relative flex items-center justify-center">
          {isListening && (
            <>
              <span
                className={`mic-pulse-ring absolute h-32 w-32 rounded-full ${
                  isConfirmListening ? 'bg-emerald-400/35' : 'bg-orange-400/35'
                }`}
              />
              <span
                className={`mic-pulse-ring-delay absolute h-32 w-32 rounded-full ${
                  isConfirmListening ? 'bg-emerald-400/25' : 'bg-orange-400/25'
                }`}
              />
            </>
          )}

          <button
            type="button"
            onClick={handleMicClick}
            disabled={flowState === 'PARSING'}
            aria-label={isListening ? 'Stop listening' : 'Tap and speak your civic complaint'}
            className={`relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full text-white shadow-lg transition active:scale-95 disabled:opacity-60 ${
              isConfirmListening
                ? 'bg-[#059669] hover:bg-emerald-700'
                : isDictationListening
                  ? 'bg-red-600 hover:bg-red-700'
                  : flowState === 'SUBMITTED'
                    ? 'bg-[#059669] hover:bg-emerald-700'
                    : 'bg-[#EA580C] hover:bg-orange-700'
            }`}
          >
            {flowState === 'PARSING' ? (
              <Loader2 className="h-10 w-10 animate-spin" />
            ) : flowState === 'SUBMITTED' && !isListening ? (
              <CheckCircle2 className="h-11 w-11" />
            ) : isListening ? (
              <MicOff className="h-10 w-10" />
            ) : (
              <Mic className="h-11 w-11" />
            )}
            <span className="mt-1.5 text-xs font-bold uppercase tracking-wider">
              {flowState === 'PARSING'
                ? 'Parsing...'
                : isConfirmListening
                  ? 'Listening Confirm'
                  : isDictationListening
                    ? 'Tap to Stop'
                    : flowState === 'SUBMITTED'
                      ? 'Filed!'
                      : 'Tap & Speak'}
            </span>
          </button>
        </div>

        <div className="mt-4 min-h-[42px] w-full max-w-md">
          {isListening ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-6 items-center gap-1" aria-hidden="true">
                {[0, 120, 240, 80, 180, 60, 200].map((delay, idx) => (
                  <span
                    key={idx}
                    style={{ animationDelay: `${delay}ms` }}
                    className={`wave-bar h-5 w-1 rounded-full ${
                      isConfirmListening ? 'bg-[#059669]' : 'bg-[#EA580C]'
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {interimTranscript
                  ? `"${interimTranscript}"`
                  : isConfirmListening
                    ? copy.confirmHint
                    : copy.speakPrompt}
              </p>
            </div>
          ) : isSpeaking ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
              <Volume2 className="h-4 w-4 animate-pulse" />
              <span>Reading ticket summary aloud...</span>
            </div>
          ) : flowState === 'REVIEW_AND_CONFIRM' ? (
            <p className="text-sm font-semibold text-[#059669]">{copy.confirmHint}</p>
          ) : (
            <p className="text-xs font-medium text-slate-600 sm:text-sm">{copy.speakPrompt}</p>
          )}
        </div>

        {voiceError && (
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700 ring-1 ring-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{voiceError}</span>
          </div>
        )}
      </div>

      {/* Quick Voice Demo Chips */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-[#EA580C]" />
            Quick Voice Demo (4 Languages + CPGRAMS)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {VOICE_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample)}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-800 transition hover:border-[#EA580C] hover:bg-orange-50/60"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Editable Transcript Box */}
      <div>
        <label
          htmlFor="voice-transcript-input"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
        >
          Live Voice Transcript (Editable)
        </label>
        <textarea
          id="voice-transcript-input"
          rows={3}
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          placeholder="Speak or type in Hindi, Hinglish, Marathi, Tamil, or English..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-200"
        />

        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onAnalyze()}
            disabled={!transcript.trim() || flowState === 'PARSING'}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {flowState === 'PARSING' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <span>Analyze &amp; Route Complaint</span>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear</span>
          </button>
        </div>
      </div>
    </section>
  );
}
