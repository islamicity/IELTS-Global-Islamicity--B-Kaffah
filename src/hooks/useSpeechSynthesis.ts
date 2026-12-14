import { useState, useEffect, useCallback, useRef } from 'react';

export type SpeechLang = 'en-GB' | 'en-US' | 'ar-SA';

export interface SpeechSequenceItem {
  text: string;
  lang: SpeechLang;
  fallbackText?: string;
}

export function useSpeechSynthesis() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState<number>(0.95);
  const [englishAccent, setEnglishAccent] = useState<'en-GB' | 'en-US'>('en-GB');
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const sequenceCancelRef = useRef<boolean>(false);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      sequenceCancelRef.current = true;
      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const arabicVoiceAvailable = voices.some((v) => v.lang.toLowerCase().startsWith('ar'));

  const pickVoice = useCallback(
    (lang: SpeechLang): SpeechSynthesisVoice | undefined => {
      if (voices.length === 0) return undefined;

      if (lang.startsWith('ar')) {
        return (
          voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
          voices.find((v) => v.lang.toLowerCase().startsWith('ar'))
        );
      }

      if (lang === 'en-GB') {
        return (
          voices.find((v) => v.lang.toLowerCase() === 'en-gb') ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en'))
        );
      }

      return (
        voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'))
      );
    },
    [voices]
  );

  const stopSpeech = useCallback(() => {
    sequenceCancelRef.current = true;
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveAudioId(null);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, lang: SpeechLang, audioId?: string, fallbackText?: string) => {
      if (!isSupported) {
        setAudioNotice('SpeechSynthesis API is not supported in this browser.');
        return;
      }

      sequenceCancelRef.current = true;
      window.speechSynthesis.cancel();
      setAudioNotice(null);

      // If clicking the currently playing button, toggle off
      if (audioId && activeAudioId === audioId && isSpeaking) {
        setIsSpeaking(false);
        setActiveAudioId(null);
        return;
      }

      const targetVoice = pickVoice(lang);
      const isArabic = lang.startsWith('ar');

      // If browser has no Arabic voice installed and a transliteration fallback is provided
      const shouldUseTranslitFallback = isArabic && voices.length > 0 && !targetVoice && fallbackText;

      const utterance = new SpeechSynthesisUtterance(
        shouldUseTranslitFallback ? fallbackText : text
      );

      if (shouldUseTranslitFallback) {
        utterance.lang = 'en-GB';
        const enVoice = pickVoice('en-GB');
        if (enVoice) utterance.voice = enVoice;
        utterance.rate = Math.max(0.75, speechRate - 0.1);
        setAudioNotice('No native Arabic TTS voice detected on OS; playing phonetic transliteration.');
      } else {
        utterance.lang = targetVoice?.lang || lang;
        if (targetVoice) utterance.voice = targetVoice;
        utterance.rate = isArabic ? Math.max(0.7, speechRate - 0.1) : speechRate;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setActiveAudioId(audioId || text);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setActiveAudioId(null);
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        setActiveAudioId(null);
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, activeAudioId, isSpeaking, pickVoice, voices.length, speechRate]
  );

  const speakSequence = useCallback(
    (items: SpeechSequenceItem[], audioId: string) => {
      if (!isSupported || items.length === 0) return;

      if (activeAudioId === audioId && isSpeaking) {
        stopSpeech();
        return;
      }

      window.speechSynthesis.cancel();
      sequenceCancelRef.current = false;
      setAudioNotice(null);

      const playNext = (index: number) => {
        if (sequenceCancelRef.current || index >= items.length) {
          setIsSpeaking(false);
          setActiveAudioId(null);
          return;
        }

        const item = items[index];
        const targetVoice = pickVoice(item.lang);
        const isArabic = item.lang.startsWith('ar');
        const useFallback = isArabic && voices.length > 0 && !targetVoice && item.fallbackText;

        const utterance = new SpeechSynthesisUtterance(
          useFallback && item.fallbackText ? item.fallbackText : item.text
        );

        if (useFallback) {
          utterance.lang = 'en-GB';
          const enVoice = pickVoice('en-GB');
          if (enVoice) utterance.voice = enVoice;
          utterance.rate = Math.max(0.75, speechRate - 0.1);
        } else {
          utterance.lang = targetVoice?.lang || item.lang;
          if (targetVoice) utterance.voice = targetVoice;
          utterance.rate = isArabic ? Math.max(0.7, speechRate - 0.1) : speechRate;
        }

        utterance.onstart = () => {
          setIsSpeaking(true);
          setActiveAudioId(audioId);
        };

        utterance.onend = () => {
          if (!sequenceCancelRef.current) {
            playNext(index + 1);
          }
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
          setActiveAudioId(null);
        };

        window.speechSynthesis.speak(utterance);
      };

      playNext(0);
    },
    [isSupported, activeAudioId, isSpeaking, stopSpeech, pickVoice, voices.length, speechRate]
  );

  return {
    isSupported,
    isSpeaking,
    activeAudioId,
    speechRate,
    setSpeechRate,
    englishAccent,
    setEnglishAccent,
    arabicVoiceAvailable,
    audioNotice,
    setAudioNotice,
    speak,
    speakSequence,
    stopSpeech
  };
}
