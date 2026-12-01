import React, { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import LandingPage from './components/LandingPage.jsx';
import VoiceRecorder from './components/VoiceRecorder.jsx';
import TicketPreview from './components/TicketPreview.jsx';
import TrackTicket from './components/TrackTicket.jsx';
import CivicBoard from './components/CivicBoard.jsx';
import OfficerPortal from './components/OfficerPortal.jsx';
import CompareModal from './components/CompareModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import { detectVoiceIntent, useVoiceEngine } from './hooks/useVoiceEngine.js';
import {
  fetchComplaints,
  fetchHealth,
  parseTranscript,
  submitComplaint,
  upvoteComplaint
} from './utils/api.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home'); // home | file | track | board | officer
  const [language, setLanguage] = useState('hi-IN');
  const [flowState, setFlowState] = useState('IDLE'); // IDLE | LISTENING | PARSING | REVIEW_AND_CONFIRM | SUBMITTED
  const [transcript, setTranscript] = useState('');
  const [ticket, setTicket] = useState(null);
  const [potentialDuplicates, setPotentialDuplicates] = useState([]);
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [geo, setGeo] = useState(null);

  const [aiNotice, setAiNotice] = useState('Local Voice Engine Active (AI API key not set)');
  const [engineStatus, setEngineStatus] = useState({
    aiConfigured: false,
    engine: 'local-hinglish-v1',
    notice: 'Local Voice Engine Active (AI API key not set)'
  });

  const [citizenUser, setCitizenUser] = useState(() => {
    try {
      const saved = localStorage.getItem('janawaaz_citizen_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authOpen, setAuthOpen] = useState(false);

  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [trackTargetId, setTrackTargetId] = useState('');
  const [highlightedId, setHighlightedId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [compareOpen, setCompareOpen] = useState(false);

  // Civic board state
  const [complaints, setComplaints] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [departmentCounts, setDepartmentCounts] = useState({});
  const [stats, setStats] = useState({});
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [boardLoading, setBoardLoading] = useState(true);

  const voice = useVoiceEngine();
  const ticketRef = useRef(null);
  const transcriptRef = useRef('');
  const languageRef = useRef(language);
  const cityRef = useRef(city);
  const stateRef = useRef(stateName);
  const geoRef = useRef(geo);
  const photoRef = useRef(photoDataUrl);
  const citizenRef = useRef(citizenUser);

  useEffect(() => {
    ticketRef.current = ticket;
  }, [ticket]);
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);
  useEffect(() => {
    languageRef.current = language;
  }, [language]);
  useEffect(() => {
    cityRef.current = city;
  }, [city]);
  useEffect(() => {
    stateRef.current = stateName;
  }, [stateName]);
  useEffect(() => {
    geoRef.current = geo;
  }, [geo]);
  useEffect(() => {
    photoRef.current = photoDataUrl;
  }, [photoDataUrl]);
  useEffect(() => {
    citizenRef.current = citizenUser;
  }, [citizenUser]);

  const loadComplaints = useCallback(async () => {
    try {
      const data = await fetchComplaints({
        department: selectedDepartment,
        status: selectedStatus,
        search: searchQuery
      });
      setComplaints(data.complaints || []);
      setTotalCount(data.total ?? 0);
      setDepartmentCounts(data.departmentCounts || {});
      setStats(data.stats || {});
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    } finally {
      setBoardLoading(false);
    }
  }, [selectedDepartment, selectedStatus, searchQuery]);

  useEffect(() => {
    fetchHealth()
      .then((health) => {
        setEngineStatus(health);
        if (health.notice) setAiNotice(health.notice);
      })
      .catch(() => {
        // Keep default local status
      });
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const handleLoginSuccess = useCallback((user) => {
    setCitizenUser(user);
    try {
      localStorage.setItem('janawaaz_citizen_user', JSON.stringify(user));
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleLogoutCitizen = useCallback(() => {
    setCitizenUser(null);
    try {
      localStorage.removeItem('janawaaz_citizen_user');
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleConfirmSubmit = useCallback(
    async (overrideTicket) => {
      const activeTicket = overrideTicket || ticketRef.current;
      if (!activeTicket || !activeTicket.location?.trim() || !activeTicket.formalTitle?.trim()) {
        return;
      }

      voice.stopListening();
      voice.stopSpeaking();
      setIsSubmitting(true);
      setSubmitError('');

      try {
        const created = await submitComplaint({
          department: activeTicket.department,
          secondaryDepartments: activeTicket.secondaryDepartments || [],
          location: activeTicket.location.trim(),
          city: cityRef.current || activeTicket.city || '',
          state: stateRef.current || activeTicket.state || '',
          geo: geoRef.current,
          duration: activeTicket.duration || 'Recently reported',
          urgency: activeTicket.urgency,
          urgencyReason: activeTicket.urgencyReason,
          formalTitle: activeTicket.formalTitle.trim(),
          formalDescription: activeTicket.formalDescription.trim(),
          transcript: transcriptRef.current,
          language: languageRef.current,
          routing: activeTicket.routing,
          reporterName: citizenRef.current?.name || 'Citizen (Guest)',
          reporterPhone: citizenRef.current?.phone || '',
          photoDataUrl: photoRef.current || ''
        });

        setSubmittedComplaint(created);
        setHighlightedId(created.id);
        setFlowState('SUBMITTED');
        await loadComplaints();

        const confirmSpeech =
          languageRef.current === 'en-IN'
            ? `Your complaint has been filed and routed. Your tracking ID is ${created.id}.`
            : languageRef.current === 'mr-IN'
              ? `तुमची तक्रार नोंदवली गेली आहे. तुमचा ट्रॅकिंग आयडी आहे ${created.id}.`
              : languageRef.current === 'ta-IN'
                ? `உங்கள் புகார் பதிவு செய்யப்பட்டது. உங்கள் கண்காணிப்பு எண் ${created.id}.`
                : `Aapki shikayat darj ho gayi hai. Aapka tracking ID hai ${created.id}.`;

        voice.speak(confirmSpeech, { lang: languageRef.current });
      } catch (err) {
        setSubmitError(err.message || 'Could not file complaint. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadComplaints, voice]
  );

  const startConfirmationListener = useCallback(() => {
    if (!voice.speechSupported) return;
    voice.startListening('confirmation', {
      lang: languageRef.current,
      onFinalResult: (spoken) => {
        const intent = detectVoiceIntent(spoken);
        if (intent === 'confirm') {
          handleConfirmSubmit();
        } else if (intent === 'cancel') {
          setFlowState('IDLE');
          setTicket(null);
          voice.setVoiceError('');
        }
      }
    });
  }, [handleConfirmSubmit, voice]);

  const analyzeText = useCallback(
    async (
      textToParse,
      langOverride,
      { autoSpeak = true, cityOverride, stateOverride } = {}
    ) => {
      const cleanText = String(textToParse ?? transcriptRef.current).trim();
      if (!cleanText) return;

      const activeLang = langOverride || languageRef.current;
      const activeCity = cityOverride !== undefined ? cityOverride : cityRef.current;
      const activeState = stateOverride !== undefined ? stateOverride : stateRef.current;

      setFlowState('PARSING');
      setSubmitError('');
      setSubmittedComplaint(null);

      try {
        const result = await parseTranscript(cleanText, activeLang, {
          city: activeCity,
          state: activeState
        });
        setTicket(result.parsed);
        setPotentialDuplicates(result.potentialDuplicates || []);
        setAiNotice(result.aiNotice);
        if (result.parsed?.city && !activeCity) setCity(result.parsed.city);
        if (result.parsed?.state && !activeState) setStateName(result.parsed.state);
        setFlowState('REVIEW_AND_CONFIRM');

        if (autoSpeak && result.parsed?.readbackText) {
          voice.speak(result.parsed.readbackText, { lang: activeLang });
        }
      } catch (err) {
        setSubmitError(err.message || 'Failed to parse complaint.');
        setFlowState('IDLE');
      }
    },
    [voice]
  );

  const handleStartVoice = useCallback(() => {
    voice.stopSpeaking();
    setSubmittedComplaint(null);
    setFlowState('LISTENING');
    voice.startListening('dictation', {
      lang: language,
      onFinalResult: (spoken) => {
        setTranscript(spoken);
        analyzeText(spoken, language, { autoSpeak: true });
      },
      onError: () => {
        setFlowState(ticketRef.current ? 'REVIEW_AND_CONFIRM' : 'IDLE');
      }
    });
  }, [analyzeText, language, voice]);

  const handleStopVoice = useCallback(() => {
    voice.stopListening();
    setFlowState(ticketRef.current ? 'REVIEW_AND_CONFIRM' : 'IDLE');
  }, [voice]);

  const handleSpeakLocation = useCallback(() => {
    voice.stopSpeaking();
    voice.startListening('location', {
      lang: language,
      onFinalResult: (spokenLocation) => {
        const base = transcriptRef.current.trim();
        const combined = base ? `${base} near ${spokenLocation}` : spokenLocation;
        setTranscript(combined);
        analyzeText(combined, language, { autoSpeak: true });
      }
    });
  }, [analyzeText, language, voice]);

  const handleSelectSample = useCallback(
    (sample) => {
      voice.stopListening();
      voice.stopSpeaking();
      setLanguage(sample.lang);
      setCity('');
      setStateName('');
      setTranscript(sample.transcript);
      analyzeText(sample.transcript, sample.lang, {
        autoSpeak: false,
        cityOverride: '',
        stateOverride: ''
      });
    },
    [analyzeText, voice]
  );

  const handleQuickDemoFromLanding = useCallback(
    (demo) => {
      setActiveTab('file');
      handleSelectSample(demo);
    },
    [handleSelectSample]
  );

  const handleReset = useCallback(() => {
    voice.stopListening();
    voice.stopSpeaking();
    voice.setVoiceError('');
    setTranscript('');
    setTicket(null);
    setPotentialDuplicates([]);
    setPhotoDataUrl('');
    setSubmittedComplaint(null);
    setSubmitError('');
    setFlowState('IDLE');
  }, [voice]);

  const handleLanguageChange = useCallback(
    (nextLang) => {
      setLanguage(nextLang);
      if (transcriptRef.current.trim() && ticketRef.current && flowState === 'REVIEW_AND_CONFIRM') {
        analyzeText(transcriptRef.current, nextLang, { autoSpeak: false });
      }
    },
    [analyzeText, flowState]
  );

  const handleCityStateChange = useCallback(
    (nextCity, nextState) => {
      setCity(nextCity);
      setStateName(nextState);
      if (transcriptRef.current.trim() && ticketRef.current && flowState === 'REVIEW_AND_CONFIRM') {
        analyzeText(transcriptRef.current, languageRef.current, {
          autoSpeak: false,
          cityOverride: nextCity,
          stateOverride: nextState
        });
      }
    },
    [analyzeText, flowState]
  );

  const handleReadBack = useCallback(() => {
    if (!ticket?.readbackText) return;
    voice.speak(ticket.readbackText, {
      lang: language,
      onEnd: () => {
        if (!ticket.missingFields?.length) {
          startConfirmationListener();
        }
      }
    });
  }, [language, startConfirmationListener, ticket, voice]);

  const handleUpvote = useCallback(async (id) => {
    const updated = await upvoteComplaint(id);
    setComplaints((prev) => prev.map((item) => (item.id === id ? updated : item)));
  }, []);

  const handleSupportExisting = useCallback(
    async (existingId) => {
      await handleUpvote(existingId);
      setTrackTargetId(existingId);
      setActiveTab('track');
    },
    [handleUpvote]
  );

  const openTrackView = useCallback((id = '') => {
    if (id) setTrackTargetId(id);
    setActiveTab('track');
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
        onLanguageChange={handleLanguageChange}
        engineStatus={engineStatus}
        citizenUser={citizenUser}
        onOpenAuth={() => setAuthOpen(true)}
        onLogoutCitizen={handleLogoutCitizen}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'home' && (
          <LandingPage
            language={language}
            stats={stats}
            onStartFiling={() => setActiveTab('file')}
            onOpenTrack={() => openTrackView('')}
            onOpenCompare={() => setCompareOpen(true)}
            onOpenOfficer={() => setActiveTab('officer')}
            onQuickDemo={handleQuickDemoFromLanding}
          />
        )}

        {activeTab === 'file' && (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <VoiceRecorder
                  flowState={flowState}
                  language={language}
                  transcript={transcript}
                  onTranscriptChange={setTranscript}
                  onStartVoice={handleStartVoice}
                  onStopVoice={handleStopVoice}
                  onAnalyze={() => analyzeText(transcript, language, { autoSpeak: false })}
                  onSelectSample={handleSelectSample}
                  onReset={handleReset}
                  city={city}
                  stateName={stateName}
                  geo={geo}
                  onCityStateChange={handleCityStateChange}
                  onGeoCaptured={setGeo}
                  isListening={voice.isListening}
                  listenMode={voice.listenMode}
                  isSpeaking={voice.isSpeaking}
                  interimTranscript={voice.interimTranscript}
                  speechSupported={voice.speechSupported}
                  voiceError={voice.voiceError}
                />
              </div>

              <div className="lg:col-span-7">
                <TicketPreview
                  flowState={flowState}
                  ticket={ticket}
                  onTicketChange={setTicket}
                  aiNotice={aiNotice}
                  potentialDuplicates={potentialDuplicates}
                  photoDataUrl={photoDataUrl}
                  onPhotoChange={setPhotoDataUrl}
                  citizenUser={citizenUser}
                  onOpenAuth={() => setAuthOpen(true)}
                  onSupportExisting={handleSupportExisting}
                  submittedComplaint={submittedComplaint}
                  isSpeaking={voice.isSpeaking}
                  isSubmitting={isSubmitting}
                  isListening={voice.isListening}
                  listenMode={voice.listenMode}
                  onReadBack={handleReadBack}
                  onStopSpeaking={voice.stopSpeaking}
                  onSpeakLocation={handleSpeakLocation}
                  onListenConfirmation={startConfirmationListener}
                  onConfirmSubmit={() => handleConfirmSubmit()}
                  onReRecord={handleReset}
                  onTrackSubmitted={openTrackView}
                  onViewBoard={() => setActiveTab('board')}
                  submitError={submitError}
                />
              </div>
            </div>

            <CivicBoard
              complaints={complaints}
              totalCount={totalCount}
              departmentCounts={departmentCounts}
              selectedDepartment={selectedDepartment}
              onSelectDepartment={setSelectedDepartment}
              selectedStatus={selectedStatus}
              onSelectStatus={setSelectedStatus}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onUpvote={handleUpvote}
              onTrackTicket={openTrackView}
              highlightedId={highlightedId}
              loading={boardLoading}
            />
          </>
        )}

        {activeTab === 'track' && (
          <TrackTicket
            initialTrackingId={trackTargetId}
            recentComplaints={complaints}
            citizenUser={citizenUser}
            onOpenAuth={() => setAuthOpen(true)}
            onComplaintUpdated={loadComplaints}
          />
        )}

        {activeTab === 'board' && (
          <CivicBoard
            complaints={complaints}
            totalCount={totalCount}
            departmentCounts={departmentCounts}
            selectedDepartment={selectedDepartment}
            onSelectDepartment={setSelectedDepartment}
            selectedStatus={selectedStatus}
            onSelectStatus={setSelectedStatus}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onUpvote={handleUpvote}
            onTrackTicket={openTrackView}
            highlightedId={highlightedId}
            loading={boardLoading}
          />
        )}

        {activeTab === 'officer' && (
          <OfficerPortal
            complaints={complaints}
            stats={stats}
            onStatusUpdated={loadComplaints}
            onTrackTicket={openTrackView}
          />
        )}
      </main>

      <CompareModal open={compareOpen} onClose={() => setCompareOpen(false)} />
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
