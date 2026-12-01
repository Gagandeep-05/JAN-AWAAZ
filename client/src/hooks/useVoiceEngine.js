import { useCallback, useEffect, useRef, useState } from 'react';

const CONFIRM_REGEX =
  /\b(haan|han|ha|submit|confirm|yes|bhejo|karo|darj|theek\s*hai|thik\s*hai|okay|ok|done|file\s*karo)\b|हाँ|हां|सबमिट|भेजो|करो|ठीक\s*है|होय|सबमिट\s*करा|ஆம்|சமர்ப்பி|சரி/i;

const CANCEL_REGEX =
  /\b(nahi|nahin|cancel|badlo|change|ruko|stop|dobara|edit|no)\b|नहीं|बदलो|रुको|दोबारा|नको|रद्द\s*करा|வேண்டாம்|நிறுத்து/i;

export function detectVoiceIntent(transcript) {
  const text = String(transcript || '').trim();
  if (!text) return 'unknown';
  if (CANCEL_REGEX.test(text)) return 'cancel';
  if (CONFIRM_REGEX.test(text)) return 'confirm';
  return 'unknown';
}

export function useVoiceEngine() {
  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const speechSupported = Boolean(SpeechRecognitionCtor);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [isListening, setIsListening] = useState(false);
  const [listenMode, setListenMode] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState('');

  const recognitionRef = useRef(null);
  const ttsTimerRef = useRef(null);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setListenMode(null);
    setInterimTranscript('');
  }, []);

  const stopSpeaking = useCallback(() => {
    if (ttsTimerRef.current) {
      clearTimeout(ttsTimerRef.current);
      ttsTimerRef.current = null;
    }
    if (ttsSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
    setIsSpeaking(false);
  }, [ttsSupported]);

  const startListening = useCallback(
    (mode = 'dictation', { lang = 'hi-IN', onFinalResult, onError } = {}) => {
      if (!SpeechRecognitionCtor) {
        const msg =
          'Live microphone speech recognition is unavailable in this browser. Use the Quick Voice Demo chips or type below.';
        setVoiceError(msg);
        if (onError) onError(msg);
        return;
      }

      stopSpeaking();
      stopListening();
      setVoiceError('');
      setInterimTranscript('');

      const recognition = new SpeechRecognitionCtor();
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      let finalBuffer = '';

      recognition.onstart = () => {
        setIsListening(true);
        setListenMode(mode);
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalBuffer += `${piece} `;
          } else {
            interim += piece;
          }
        }
        setInterimTranscript((finalBuffer + interim).trim());
      };

      recognition.onerror = (event) => {
        const code = event?.error || 'unknown';
        if (code === 'aborted') {
          return;
        }
        const friendly =
          code === 'not-allowed' || code === 'service-not-allowed'
            ? 'Microphone permission was denied. Allow mic access or use the Quick Voice Demo chips.'
            : code === 'no-speech'
              ? 'No speech detected. Tap the mic and speak clearly, or use a sample chip.'
              : `Voice capture error (${code}). You can also edit text or use a sample chip.`;
        setVoiceError(friendly);
        if (onError) onError(friendly);
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setIsListening(false);
        setListenMode(null);
        const captured = finalBuffer.trim();
        setInterimTranscript('');
        if (captured && onFinalResult) {
          onFinalResult(captured);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        setVoiceError('Could not start microphone. Please try again or use a sample chip.');
        setIsListening(false);
        setListenMode(null);
      }
    },
    [SpeechRecognitionCtor, stopListening, stopSpeaking]
  );

  const speak = useCallback(
    (text, { lang = 'hi-IN', onEnd } = {}) => {
      if (!ttsSupported || !text) {
        if (onEnd) onEnd();
        return;
      }

      stopListening();
      stopSpeaking();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.98;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const preferred =
          voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())) ||
          voices.find((v) => v.lang.toLowerCase().includes('in'));
        if (preferred) {
          utterance.voice = preferred;
        }
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onerror = () => {
        setIsSpeaking(false);
        if (onEnd) {
          ttsTimerRef.current = setTimeout(onEnd, 250);
        }
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        if (onEnd) {
          ttsTimerRef.current = setTimeout(onEnd, 250);
        }
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      }
    },
    [stopListening, stopSpeaking, ttsSupported]
  );

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return {
    speechSupported,
    ttsSupported,
    isListening,
    listenMode,
    isSpeaking,
    interimTranscript,
    voiceError,
    setVoiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking
  };
}
