import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SPEAKING_EXAM_TOPICS } from '../../data/ieltsTestData';
import { IMAGES } from '../../assets/images';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { PronunciationAnalysisResult, WaveformMarker, PronunciationWordFeedback } from '../../types';
import {
  Mic,
  MicOff,
  Volume2,
  Play,
  Pause,
  Square,
  Clock,
  Sparkles,
  Award,
  Activity,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  FileAudio,
  Waves,
  Gauge,
  MessageSquareText
} from 'lucide-react';

const TARGET_KEYWORDS_BY_PART: Record<'part1' | 'part2' | 'part3', string[]> = {
  part1: ['Berjamaah', 'Bermuamalah', 'communal', 'solidarity', 'speculative', 'sustainable', 'perspective'],
  part2: ['intercultural', 'Berjamaah', 'Bermuamalah', 'Waqf', 'Zakat', 'Hikmah', 'socioeconomic', 'equilibrium'],
  part3: ['multilateralism', 'polarization', 'oversimplification', 'diplomacy', 'Maqasid', 'persuasion', 'synthesis']
};

const QUICK_SAMPLE_SCRIPTS: Record<'part1' | 'part2' | 'part3', string> = {
  part1:
    'Certainly. In my neighborhood, I frequently engage in Berjamaah initiatives such as community food drives. Furthermore, practicing Bermuamalah guides my daily financial decisions away from speculative consumption toward sustainable solidarity.',
  part2:
    'Two years ago at an international symposium, I discussed how 4B Kaffah principles like Berjamaah and Bermuamalah address socioeconomic inequality through Waqf and Zakat. Through Hikmah and empathetic dialogue, we recognized shared aspirations for human dignity and intergenerational equity.',
  part3:
    'While digital platforms can amplify cultural polarization, it would be an oversimplification to overlook their capacity for reasoned multilateralism. Combining cultural diplomacy with ethical Maqasid frameworks fosters durable mutual respect.'
};

const BAR_COUNT = 68;

function resampleWaveform(samples: number[], targetLength: number): number[] {
  if (samples.length === 0) {
    return Array.from({ length: targetLength }, () => 0.08);
  }
  const result: number[] = [];
  for (let i = 0; i < targetLength; i++) {
    const startIdx = Math.floor((i / targetLength) * samples.length);
    const endIdx = Math.max(startIdx + 1, Math.floor(((i + 1) / targetLength) * samples.length));
    let sum = 0;
    let count = 0;
    for (let j = startIdx; j < endIdx && j < samples.length; j++) {
      sum += samples[j];
      count++;
    }
    const avg = count > 0 ? sum / count : 0.08;
    result.push(Math.min(1, Math.max(0.06, avg)));
  }
  return result;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to encode audio recording.'));
    reader.readAsDataURL(blob);
  });
}

export const SpeakingLab: React.FC = () => {
  const { language, recordSpeakingAnalysis } = useApp();
  const {
    speak,
    stopSpeech,
    isSpeaking,
    activeAudioId
  } = useSpeechSynthesis();

  const [activePart, setActivePart] = useState<'part1' | 'part2' | 'part3'>('part2');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const [prepSeconds, setPrepSeconds] = useState<number>(60);
  const [isPrepRunning, setIsPrepRunning] = useState<boolean>(false);
  const [showModelAnswer, setShowModelAnswer] = useState<boolean>(false);

  // Real audio & waveform state
  const [micPermissionError, setMicPermissionError] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioMimeType, setAudioMimeType] = useState<string>('audio/webm');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [capturedSamples, setCapturedSamples] = useState<number[]>([]);
  const [waveformMetrics, setWaveformMetrics] = useState<{
    peakDb: number;
    pauseRatio: number;
    articulationBursts: number;
  } | null>(null);
  const [spokenDraft, setSpokenDraft] = useState<string>('');
  const [showTranscriptFallback, setShowTranscriptFallback] = useState<boolean>(false);

  // Playback & scrubbing state
  const [isPlayingBack, setIsPlayingBack] = useState<boolean>(false);
  const [playbackPct, setPlaybackPct] = useState<number>(0);
  const [selectedMarker, setSelectedMarker] = useState<WaveformMarker | null>(null);
  const [selectedWord, setSelectedWord] = useState<PronunciationWordFeedback | null>(null);

  // AI analysis state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<PronunciationAnalysisResult | null>(null);
  const [recordedAudioLogs, setRecordedAudioLogs] = useState<string[]>([]);

  // Refs for audio graph & timers
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const liveSamplesRef = useRef<number[]>([]);
  const lastSampleTsRef = useRef<number>(0);
  const recordSecondsRef = useRef<number>(0);

  const currentCueTopic = useMemo(() => {
    if (activePart === 'part1') {
      return SPEAKING_EXAM_TOPICS.part1.questions.join(' | ');
    }
    if (activePart === 'part2') {
      return SPEAKING_EXAM_TOPICS.part2.cueCardTopic;
    }
    return SPEAKING_EXAM_TOPICS.part3.questions.map((q) => q.question).join(' | ');
  }, [activePart]);

  // Prep timer
  useEffect(() => {
    if (!isPrepRunning || prepSeconds <= 0) {
      if (prepSeconds === 0) setIsPrepRunning(false);
      return;
    }
    const interval = setInterval(() => {
      setPrepSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPrepRunning, prepSeconds]);

  // Recording timer
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setRecordSeconds((prev) => {
        const next = prev + 1;
        recordSecondsRef.current = next;
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  // Cleanup URLs and audio hardware on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const drawLiveCanvas = () => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const timeData = new Uint8Array(analyser.fftSize);
    const freqData = new Uint8Array(analyser.frequencyBinCount);

    const renderFrame = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteTimeDomainData(timeData);
      analyserRef.current.getByteFrequencyData(freqData);

      // Compute RMS amplitude from time-domain waveform
      let sumSquares = 0;
      for (let i = 0; i < timeData.length; i++) {
        const norm = (timeData[i] - 128) / 128;
        sumSquares += norm * norm;
      }
      const rms = Math.sqrt(sumSquares / timeData.length);
      const amplified = Math.min(1, Math.max(0.05, rms * 3.4));

      const now = performance.now();
      if (now - lastSampleTsRef.current >= 75) {
        liveSamplesRef.current.push(amplified);
        lastSampleTsRef.current = now;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background subtle center guide line
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Draw scrolling frequency + time-domain mirror bars
      const bars = 56;
      const barWidth = Math.max(2, (w - (bars - 1) * 3) / bars);
      const recent = liveSamplesRef.current.slice(-bars);
      const offset = bars - recent.length;

      for (let i = 0; i < bars; i++) {
        const sampleIdx = i - offset;
        const val = sampleIdx >= 0 ? recent[sampleIdx] : 0.06;
        const binIndex = Math.min(freqData.length - 1, Math.floor((i / bars) * (freqData.length * 0.65)));
        const freqBoost = freqData[binIndex] / 255;
        const heightNorm = Math.min(0.92, Math.max(0.08, val * 0.72 + freqBoost * 0.28));
        const barH = heightNorm * (h - 14);
        const x = i * (barWidth + 3);
        const y = (h - barH) / 2;

        const isActiveSpeech = val > 0.22;
        ctx.fillStyle = isActiveSpeech ? '#fbbf24' : '#57534e';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, 2);
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(renderFrame);
    };

    rafRef.current = requestAnimationFrame(renderFrame);
  };

  const resetRecordingState = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setIsPlayingBack(false);
    setPlaybackPct(0);
    setAudioBlob(null);
    setAudioUrl(null);
    setCapturedSamples([]);
    setWaveformMetrics(null);
    setAnalysisResult(null);
    setAnalysisError(null);
    setSelectedMarker(null);
    setSelectedWord(null);
  };

  const startRecording = async () => {
    setMicPermissionError(null);
    setAnalysisError(null);
    stopSpeech();
    resetRecordingState();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicPermissionError(
        language === 'en'
          ? 'Microphone capture is unavailable in this browser context. Use Guided Transcript Practice below to evaluate cue card phonology.'
          : 'Mikrofon tidak tersedia di peramban ini. Gunakan Mode Latihan Transkrip di bawah untuk evaluasi fonologi.'
      );
      setShowTranscriptFallback(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyserRef.current = analyser;

      const candidateTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4'
      ];
      const chosenMime =
        typeof MediaRecorder !== 'undefined'
          ? candidateTypes.find((t) => MediaRecorder.isTypeSupported(t)) || ''
          : '';

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      liveSamplesRef.current = [];
      lastSampleTsRef.current = 0;
      recordSecondsRef.current = 0;
      setRecordSeconds(0);
      setAudioMimeType(recorder.mimeType || chosenMime || 'audio/webm');

      recorder.ondataavailable = (evt) => {
        if (evt.data && evt.data.size > 0) {
          chunksRef.current.push(evt.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || chosenMime || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioMimeType(finalMime);
        setAudioUrl(url);

        const samples = liveSamplesRef.current.length > 0 ? [...liveSamplesRef.current] : [0.15];
        setCapturedSamples(samples);

        const peak = Math.max(...samples, 0.05);
        const peakDb = Math.round(20 * Math.log10(peak));
        const pauses = samples.filter((s) => s < 0.14).length;
        const pauseRatio = +(pauses / samples.length).toFixed(2);
        let bursts = 0;
        for (let i = 1; i < samples.length; i++) {
          if (samples[i] >= 0.25 && samples[i - 1] < 0.25) bursts++;
        }
        setWaveformMetrics({ peakDb, pauseRatio, articulationBursts: Math.max(1, bursts) });

        setRecordedAudioLogs((prev) => [
          `${activePart.toUpperCase()} Recording (${Math.max(1, recordSecondsRef.current)}s · ${Math.round(blob.size / 1024)} KB) — Ready for AI Phonetic Scan`,
          ...prev.slice(0, 3)
        ]);

        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }
        analyserRef.current = null;
      };

      mediaRecorderRef.current = recorder;
      recorder.start(200);
      setIsRecording(true);
      requestAnimationFrame(() => drawLiveCanvas());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Microphone access denied.';
      setMicPermissionError(
        language === 'en'
          ? `Microphone access unavailable (${msg}). You can still test phonetic & cue-card feedback using Guided Transcript Practice below.`
          : `Akses mikrofon tidak tersedia (${msg}). Anda tetap dapat menggunakan Mode Latihan Transkrip di bawah.`
      );
      setShowTranscriptFallback(true);
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const togglePlayback = () => {
    const audio = audioElRef.current;
    if (!audio || !audioUrl) return;

    if (isPlayingBack) {
      audio.pause();
      setIsPlayingBack(false);
    } else {
      audio.play().then(() => setIsPlayingBack(true)).catch(() => setIsPlayingBack(false));
    }
  };

  const seekWaveformTo = (pct: number) => {
    const clamped = Math.min(100, Math.max(0, pct));
    setPlaybackPct(clamped);
    const audio = audioElRef.current;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (clamped / 100) * audio.duration;
    }
  };

  const runPronunciationAnalysis = async () => {
    setAnalysisError(null);
    if (!audioBlob && !spokenDraft.trim()) {
      setAnalysisError(
        language === 'en'
          ? 'Record your voice response first or enter a practice script to analyze.'
          : 'Rekam suara Anda terlebih dahulu atau masukkan naskah latihan.'
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      let audioBase64: string | undefined;
      if (audioBlob) {
        audioBase64 = await blobToBase64(audioBlob);
      }

      const response = await fetch('/api/speaking/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType: audioMimeType,
          spokenText: spokenDraft.trim() || undefined,
          part: activePart,
          cueTopic: currentCueTopic,
          targetKeywords: TARGET_KEYWORDS_BY_PART[activePart],
          durationSeconds: Math.max(1, recordSeconds),
          waveformMetrics,
          language
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Analysis failed with status ${response.status}`);
      }

      const result = data as PronunciationAnalysisResult;
      setAnalysisResult(result);
      if (result.waveformMarkers?.length > 0) {
        setSelectedMarker(result.waveformMarkers[0]);
      }
      if (result.wordAnalysis?.length > 0) {
        setSelectedWord(result.wordAnalysis[0]);
      }
      recordSpeakingAnalysis(activePart, result.overallPronunciationBand);
    } catch (err) {
      setAnalysisError(
        err instanceof Error
          ? err.message
          : 'Unable to complete pronunciation analysis. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const displayBars = useMemo(
    () => resampleWaveform(capturedSamples, BAR_COUNT),
    [capturedSamples]
  );

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const switchPart = (part: 'part1' | 'part2' | 'part3') => {
    if (isRecording) stopRecording();
    stopSpeech();
    setActivePart(part);
    setShowModelAnswer(false);
    resetRecordingState();
    setSpokenDraft('');
  };

  const markerStyle = (type: WaveformMarker['type']) => {
    switch (type) {
      case 'strong_stress':
        return { dot: 'bg-emerald-400 border-emerald-200', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'hesitation_pause':
        return { dot: 'bg-amber-400 border-amber-200', badge: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'phoneme_drift':
        return { dot: 'bg-rose-400 border-rose-200', badge: 'bg-rose-50 text-rose-800 border-rose-200' };
      case 'smooth_linking':
      default:
        return { dot: 'bg-sky-400 border-sky-200', badge: 'bg-sky-50 text-sky-800 border-sky-200' };
    }
  };

  const wordStatusStyle = (status: PronunciationWordFeedback['status']) => {
    if (status === 'accurate') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
    if (status === 'minor_shift') {
      return 'bg-amber-50 text-amber-800 border-amber-200';
    }
    return 'bg-rose-50 text-rose-800 border-rose-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 block mb-1">
            {language === 'en' ? 'Oral Competency & Phonetics Suite' : 'Kecakapan Lisan & Analisis Fonetik AI'}
          </span>
          <h1 className="font-display text-2xl font-bold text-stone-900">
            {language === 'en'
              ? 'IELTS Speaking Simulator & AI Waveform Lab'
              : 'Simulator Speaking IELTS & Analisis Gelombang AI'}
          </h1>
          <p className="text-xs text-stone-600 mt-0.5">
            {language === 'en'
              ? 'Real-time microphone waveform capture, IPA phoneme scoring, stress diagnostics & 4B Kaffah terminology coaching'
              : 'Perekaman gelombang suara langsung, penilaian fonem IPA, penekanan kata & istilah 4B Kaffah'}
          </p>
        </div>

        {/* Part Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-lg">
          {(['part1', 'part2', 'part3'] as const).map((part) => (
            <button
              key={part}
              onClick={() => switchPart(part)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activePart === part
                  ? 'bg-white text-stone-900 shadow-xs font-semibold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {part === 'part1'
                ? 'Part 1: Everyday'
                : part === 'part2'
                ? 'Part 2: Cue Card'
                : 'Part 3: Discussion'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Examiner Interview Prompt & Phonetic Targets (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-stone-900 text-amber-300 font-display font-bold flex items-center justify-center text-sm">
                  MV
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900 text-sm">Dr. Margaret Vance</h3>
                  <span className="text-[11px] text-stone-500">
                    Certified Senior IELTS Examiner (British Council)
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  const text =
                    activePart === 'part1'
                      ? SPEAKING_EXAM_TOPICS.part1.examinerIntroduction
                      : activePart === 'part2'
                      ? SPEAKING_EXAM_TOPICS.part2.cueCardTopic
                      : SPEAKING_EXAM_TOPICS.part3.examinerIntroduction;
                  speak(text, 'en-GB', `examiner-${activePart}`);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-amber-700" />
                <span>
                  {isSpeaking && activeAudioId === `examiner-${activePart}`
                    ? 'Stop Voice'
                    : 'Play Examiner Voice'}
                </span>
              </button>
            </div>

            {activePart === 'part1' && (
              <div className="space-y-4">
                <p className="text-xs text-stone-600 italic">
                  “{SPEAKING_EXAM_TOPICS.part1.examinerIntroduction}”
                </p>
                <div className="space-y-2.5 pt-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                    Examiner Questions:
                  </span>
                  {SPEAKING_EXAM_TOPICS.part1.questions.map((q, i) => (
                    <div
                      key={i}
                      className="p-3 bg-stone-50 rounded-lg border border-stone-200 text-xs sm:text-sm font-medium text-stone-900 flex items-start gap-2"
                    >
                      <span className="font-mono text-amber-800">Q{i + 1}.</span>
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePart === 'part2' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-900">
                      Candidate Task Card (Topic)
                    </span>
                    <span className="text-[11px] text-amber-800">1 to 2 minutes talk</span>
                  </div>

                  <h3 className="font-display text-base font-bold text-stone-950">
                    {SPEAKING_EXAM_TOPICS.part2.cueCardTopic}
                  </h3>

                  <p className="text-xs text-stone-700 font-medium">You should say:</p>
                  <ul className="space-y-1.5 text-xs text-stone-700 pl-4 list-disc">
                    {SPEAKING_EXAM_TOPICS.part2.bulletPoints.map((bp, i) => (
                      <li key={i}>{bp}</li>
                    ))}
                  </ul>
                </div>

                {/* 1-Minute Prep Countdown Timer */}
                <div className="p-4 rounded-lg bg-stone-900 text-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-amber-400" />
                    <div>
                      <span className="text-xs text-stone-400 block">
                        Preparation Time (Take Notes)
                      </span>
                      <span className="text-xl font-bold font-mono text-amber-300">
                        {formatTime(prepSeconds)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPrepSeconds(60)}
                      className="p-1.5 rounded-md bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 cursor-pointer"
                      title="Reset 60s timer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setIsPrepRunning(!isPrepRunning)}
                      className="px-3.5 py-1.5 rounded-md bg-stone-800 hover:bg-stone-700 border border-stone-700 text-xs font-medium cursor-pointer"
                    >
                      {isPrepRunning ? 'Pause Prep' : 'Start 1m Prep'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activePart === 'part3' && (
              <div className="space-y-4">
                <p className="text-xs text-stone-600 italic">
                  “{SPEAKING_EXAM_TOPICS.part3.examinerIntroduction}”
                </p>

                <div className="space-y-3 pt-1">
                  {SPEAKING_EXAM_TOPICS.part3.questions.map((qItem, i) => (
                    <div
                      key={i}
                      className="p-4 bg-stone-50 rounded-lg border border-stone-200 space-y-2"
                    >
                      <div className="text-xs sm:text-sm font-semibold text-stone-900">
                        {qItem.question}
                      </div>
                      <div className="text-[11px] text-stone-500 italic">
                        Examiner Focus: {qItem.examinerNotes}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Target Phonetic & 4B Kaffah Keywords Strip */}
            <div className="pt-3 border-t border-stone-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  {language === 'en'
                    ? 'High-Band Phonetic Targets (Click to Hear Model RP)'
                    : 'Target Fonetik Band Tinggi (Klik untuk Dengarkan RP)'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TARGET_KEYWORDS_BY_PART[activePart].map((kw) => {
                  const isPlayingThis = isSpeaking && activeAudioId === `kw-${kw}`;
                  return (
                    <button
                      key={kw}
                      onClick={() => speak(kw, 'en-GB', `kw-${kw}`)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isPlayingThis
                          ? 'bg-emerald-900 text-white border-emerald-900'
                          : 'bg-stone-50 hover:bg-amber-50 text-stone-800 border-stone-200'
                      }`}
                    >
                      <Volume2 className="w-3 h-3 text-amber-600" />
                      <span>{kw}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Model Band 9 Answer Toggle */}
          <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600" />
                <h4 className="font-display font-bold text-stone-900 text-sm">
                  Model Band 9.0 Benchmark
                </h4>
              </div>
              <button
                onClick={() => setShowModelAnswer(!showModelAnswer)}
                className="text-xs text-amber-700 font-semibold hover:underline cursor-pointer"
              >
                {showModelAnswer ? 'Hide Script' : 'Reveal Model Script & Audio'}
              </button>
            </div>

            {showModelAnswer ? (
              <div className="space-y-3 pt-2 border-t border-stone-100">
                <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 text-xs sm:text-sm text-stone-700 leading-relaxed font-serif max-h-60 overflow-y-auto whitespace-pre-line">
                  {activePart === 'part2'
                    ? SPEAKING_EXAM_TOPICS.part2.modelResponse
                    : SPEAKING_EXAM_TOPICS.part1.sampleBand9Answers.join('\n\n')}
                </div>

                <button
                  onClick={() =>
                    speak(
                      activePart === 'part2'
                        ? SPEAKING_EXAM_TOPICS.part2.modelResponse
                        : SPEAKING_EXAM_TOPICS.part1.sampleBand9Answers[0],
                      'en-GB',
                      `model-${activePart}`
                    )
                  }
                  className="w-full py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {isSpeaking && activeAudioId === `model-${activePart}`
                      ? 'Stop Model Delivery'
                      : 'Listen to Model Native Delivery'}
                  </span>
                </button>
              </div>
            ) : (
              <p className="text-xs text-stone-500 leading-relaxed">
                {language === 'en'
                  ? 'Study how Band 9 candidates link clauses smoothly with nuclear stress on key 4B Kaffah concepts.'
                  : 'Pelajari bagaimana kandidat Band 9 merangkai klausa dengan penekanan intonasi yang natural.'}
              </p>
            )}
          </div>

          {/* Cross-Cultural Atmosphere Showcase Card */}
          <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-900 text-white relative">
            <img
              src={IMAGES.dialogue}
              alt="International cross-cultural dialogue"
              className="w-full h-36 object-cover opacity-35"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 p-5 flex flex-col justify-end bg-gradient-to-t from-stone-950 via-stone-950/70 to-transparent">
              <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider block mb-1">
                Authentic Discourse Dynamics
              </span>
              <p className="text-xs text-stone-200 leading-relaxed">
                IELTS examiners award Band 8.5–9.0 when prosody remains effortless even while articulating specialized ethical terms such as Berjamaah, Maqasid, and Waqf.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Waveform Studio & AI Phonetic Analyzer (6 cols) */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Waves className="w-4 h-4 text-amber-700" />
                <h4 className="font-display font-bold text-stone-900 text-sm">
                  {language === 'en'
                    ? 'Phonetic Waveform Capture & Analyzer'
                    : 'Perekam Gelombang & Analisis Fonetik AI'}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                {isRecording && (
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
                    <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                    REC
                  </span>
                )}
                <span className="font-mono text-xs font-semibold text-stone-700">
                  {formatTime(recordSeconds)}
                </span>
              </div>
            </div>

            {micPermissionError && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <MicOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{micPermissionError}</span>
              </div>
            )}

            {/* Waveform Display Surface */}
            <div className="rounded-xl bg-stone-950 border border-stone-800 p-4 space-y-3">
              {isRecording ? (
                <canvas
                  ref={canvasRef}
                  width={560}
                  height={96}
                  className="w-full h-24 rounded-md"
                />
              ) : capturedSamples.length > 0 ? (
                <div className="space-y-2.5">
                  {/* Interactive Scrubbable Waveform Strip */}
                  <div
                    className="relative h-24 flex items-center gap-[3px] px-1 cursor-pointer select-none"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const clickPct = ((e.clientX - rect.left) / rect.width) * 100;
                      seekWaveformTo(clickPct);
                    }}
                    title="Click anywhere along waveform to scrub playback"
                  >
                    {displayBars.map((amp, idx) => {
                      const barPct = ((idx + 0.5) / displayBars.length) * 100;
                      const isPassed = barPct <= playbackPct;
                      const nearIssue = analysisResult?.waveformMarkers?.find(
                        (m) => Math.abs(m.positionPct - barPct) < 2.5
                      );
                      let barColor = isPassed ? 'bg-amber-400' : 'bg-stone-600 hover:bg-stone-500';
                      if (nearIssue?.type === 'phoneme_drift') {
                        barColor = isPassed ? 'bg-rose-400' : 'bg-rose-500/75';
                      } else if (nearIssue?.type === 'strong_stress') {
                        barColor = isPassed ? 'bg-emerald-400' : 'bg-emerald-500/75';
                      } else if (nearIssue?.type === 'hesitation_pause') {
                        barColor = isPassed ? 'bg-amber-300' : 'bg-amber-500/65';
                      }

                      return (
                        <div
                          key={idx}
                          className={`flex-1 rounded-full transition-colors ${barColor}`}
                          style={{ height: `${Math.max(10, Math.round(amp * 92))}%` }}
                        />
                      );
                    })}

                    {/* Playhead */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-white/90 pointer-events-none shadow-xs"
                      style={{ left: `${playbackPct}%` }}
                    />

                    {/* AI Marker Pins */}
                    {analysisResult?.waveformMarkers?.map((marker, idx) => {
                      const style = markerStyle(marker.type);
                      const isActive = selectedMarker?.label === marker.label && selectedMarker?.positionPct === marker.positionPct;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMarker(marker);
                            seekWaveformTo(marker.positionPct);
                          }}
                          style={{ left: `${marker.positionPct}%` }}
                          className={`absolute -top-1 -translate-x-1/2 w-3 h-3 rounded-full border-2 cursor-pointer transition-transform ${
                            style.dot
                          } ${isActive ? 'scale-125 ring-2 ring-white/70' : 'hover:scale-110'}`}
                          title={`${marker.label}: ${marker.detail}`}
                        />
                      );
                    })}
                  </div>

                  {/* Playback & Telemetry Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-800/80 text-[11px] text-stone-300">
                    <div className="flex items-center gap-2">
                      {audioUrl && (
                        <>
                          <audio
                            ref={audioElRef}
                            src={audioUrl}
                            onTimeUpdate={(e) => {
                              const el = e.currentTarget;
                              if (el.duration > 0) {
                                setPlaybackPct((el.currentTime / el.duration) * 100);
                              }
                            }}
                            onEnded={() => {
                              setIsPlayingBack(false);
                              setPlaybackPct(100);
                            }}
                          />
                          <button
                            onClick={togglePlayback}
                            className="px-2.5 py-1 rounded bg-stone-800 hover:bg-stone-700 text-amber-300 font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            {isPlayingBack ? (
                              <Pause className="w-3 h-3" />
                            ) : (
                              <Play className="w-3 h-3" />
                            )}
                            <span>{isPlayingBack ? 'Pause' : 'Play Take'}</span>
                          </button>
                        </>
                      )}
                      {waveformMetrics && (
                        <span className="font-mono text-stone-400">
                          Peak {waveformMetrics.peakDb} dB · Pause{' '}
                          {Math.round(waveformMetrics.pauseRatio * 100)}% · Bursts{' '}
                          {waveformMetrics.articulationBursts}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={resetRecordingState}
                      className="text-stone-400 hover:text-stone-200 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-24 flex flex-col items-center justify-center text-center gap-1.5 text-stone-400">
                  <Activity className="w-5 h-5 text-amber-400/80" />
                  <p className="text-xs">
                    {language === 'en'
                      ? 'Press Record below to capture live microphone waveform & acoustic energy'
                      : 'Tekan Rekam di bawah untuk menangkap gelombang suara & energi akustik langsung'}
                  </p>
                </div>
              )}
            </div>

            {/* Selected Waveform Marker Detail Banner */}
            {selectedMarker && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-start justify-between gap-3 ${
                  markerStyle(selectedMarker.type).badge
                }`}
              >
                <div>
                  <span className="font-bold uppercase tracking-wide text-[10px] block mb-0.5">
                    @{selectedMarker.positionPct}% · {selectedMarker.label}
                  </span>
                  <p>{selectedMarker.detail}</p>
                </div>
              </div>
            )}

            {/* Primary Record / Analyze Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {isRecording ? (
                <button
                  onClick={stopRecording}
                  className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md transition-colors"
                >
                  <Square className="w-3.5 h-3.5 fill-white" />
                  <span>Stop Capture ({formatTime(recordSeconds)})</span>
                </button>
              ) : (
                <button
                  onClick={startRecording}
                  className="px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md transition-colors"
                >
                  <Mic className="w-4 h-4" />
                  <span>{audioBlob ? 'Re-Record Response' : 'Record Voice Response'}</span>
                </button>
              )}

              {!isRecording && (audioBlob || spokenDraft.trim().length > 0) && (
                <button
                  onClick={runPronunciationAnalysis}
                  disabled={isAnalyzing}
                  className="px-5 py-2.5 rounded-full bg-emerald-800 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>
                    {isAnalyzing
                      ? language === 'en'
                        ? 'Analyzing Phonetics...'
                        : 'Menganalisis Fonetik...'
                      : language === 'en'
                      ? 'Analyze Pronunciation with AI'
                      : 'Analisis Pelafalan dengan AI'}
                  </span>
                </button>
              )}
            </div>

            {/* Optional / Fallback Spoken Transcript Drawer */}
            <div className="pt-2 border-t border-stone-100 space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowTranscriptFallback(!showTranscriptFallback)}
                  className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquareText className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    {showTranscriptFallback
                      ? 'Hide Spoken Notes / Transcript Input'
                      : 'Add Spoken Notes or Guided Read-Aloud Script (Optional)'}
                  </span>
                </button>
                {showTranscriptFallback && (
                  <button
                    type="button"
                    onClick={() => setSpokenDraft(QUICK_SAMPLE_SCRIPTS[activePart])}
                    className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Load Cue Card Draft
                  </button>
                )}
              </div>

              {showTranscriptFallback && (
                <textarea
                  value={spokenDraft}
                  onChange={(e) => setSpokenDraft(e.target.value)}
                  rows={3}
                  placeholder={
                    language === 'en'
                      ? 'Optional: paste or type what you spoke (or plan to read aloud) for IPA syllable & stress scoring...'
                      : 'Opsional: ketik kalimat yang Anda ucapkan untuk analisis IPA & penekanan kata...'
                  }
                  className="w-full p-3 rounded-lg border border-stone-200 bg-stone-50 text-xs text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-amber-500/40"
                />
              )}
            </div>

            {analysisError && (
              <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{analysisError}</span>
              </div>
            )}

            {/* Recent Recorded Practice Log */}
            {recordedAudioLogs.length > 0 && !analysisResult && (
              <div className="pt-2 border-t border-stone-100 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                  Session Captures:
                </span>
                {recordedAudioLogs.map((log, i) => (
                  <div
                    key={i}
                    className="p-2 rounded bg-stone-50 border border-stone-200 text-[11px] text-stone-700 font-mono flex items-center gap-2"
                  >
                    <FileAudio className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>{log}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Granular AI Phonetic Scorecard */}
          {analysisResult && (
            <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-5 shadow-xs">
              {/* Top Band & Telemetry Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-100">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl bg-emerald-900 text-white flex flex-col items-center justify-center shadow-xs">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-200">
                      Band
                    </span>
                    <span className="font-display text-xl font-bold leading-none">
                      {analysisResult.overallPronunciationBand.toFixed(1)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
                      {analysisResult.analysisMode === 'audio_multimodal'
                        ? 'Multimodal Acoustic & Phonetic Scan'
                        : 'Transcript-Assisted Phonological Scan'}
                    </span>
                    <h4 className="font-display text-base font-bold text-stone-900">
                      {analysisResult.pauseFluencyLabel}
                    </h4>
                    <div className="flex items-center gap-3 text-[11px] text-stone-500 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Gauge className="w-3.5 h-3.5 text-amber-600" />
                        {analysisResult.estimatedWpm} WPM
                      </span>
                      <span>·</span>
                      <span>+60 XP Logged</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Diagnostic Summary */}
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                {analysisResult.summary}
              </p>

              {/* 5 Phonetic Dimension Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  { label: 'Phonemic Clarity', val: analysisResult.subScores.phonemicClarity },
                  { label: 'Word & Syllable Stress', val: analysisResult.subScores.wordStress },
                  { label: 'Intonation & Prosody', val: analysisResult.subScores.intonationProsody },
                  { label: 'Connected Speech', val: analysisResult.subScores.connectedSpeech },
                  {
                    label: '4B Kaffah & Arabic Terms',
                    val: analysisResult.subScores.islamicTerminologyArticulation
                  }
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="p-3 rounded-lg bg-stone-50 border border-stone-200/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-stone-700">{metric.label}</span>
                      <span className="font-mono font-bold text-stone-900">{metric.val}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          metric.val >= 82
                            ? 'bg-emerald-600'
                            : metric.val >= 68
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, metric.val))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Word & IPA Phoneme Breakdown */}
              <div className="space-y-3 pt-2 border-t border-stone-100">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                  Granular IPA & Word Stress Breakdown
                </span>

                <div className="flex flex-wrap gap-2">
                  {analysisResult.wordAnalysis.map((item, idx) => {
                    const isSelected = selectedWord?.word === item.word && idx === analysisResult.wordAnalysis.indexOf(selectedWord);
                    return (
                      <button
                        key={`${item.word}-${idx}`}
                        onClick={() => {
                          setSelectedWord(item);
                          seekWaveformTo(item.timelinePositionPct);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg border text-left cursor-pointer transition-all ${wordStatusStyle(
                          item.status
                        )} ${isSelected ? 'ring-2 ring-stone-900/20 shadow-xs' : 'opacity-90 hover:opacity-100'}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold">{item.word}</span>
                          <span className="font-mono text-[10px] opacity-80">
                            {item.accuracyScore}%
                          </span>
                        </div>
                        <span className="font-mono text-[10px] block opacity-85">
                          {item.targetIpa}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedWord && (
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-display font-bold text-sm text-stone-900 mr-2">
                          {selectedWord.word}
                        </span>
                        <span className="font-mono text-xs text-amber-800">
                          {selectedWord.targetIpa}
                        </span>
                      </div>
                      <button
                        onClick={() =>
                          speak(selectedWord.word, 'en-GB', `word-model-${selectedWord.word}`)
                        }
                        className="px-2.5 py-1 rounded-md bg-stone-900 hover:bg-stone-800 text-white text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3 text-amber-400" />
                        <span>Hear Target RP</span>
                      </button>
                    </div>
                    <p className="text-xs text-stone-700">
                      <span className="font-semibold text-stone-900">Observation: </span>
                      {selectedWord.detectedIssue}
                    </p>
                    <p className="text-xs text-emerald-900 bg-emerald-50/70 border border-emerald-200/80 rounded-md p-2">
                      <span className="font-semibold">Articulatory Drill: </span>
                      {selectedWord.drillTip}
                    </p>
                  </div>
                )}
              </div>

              {/* Transcript & Prosody Coaching */}
              <div className="space-y-3 pt-2 border-t border-stone-100">
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                    Detected Utterance Transcript
                  </span>
                  <p className="text-xs text-stone-700 italic leading-relaxed">
                    “{analysisResult.transcript}”
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                    Prosody & Intonation Coaching
                  </span>
                  <p className="text-xs text-stone-800 leading-relaxed">
                    {analysisResult.prosodyCoaching}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                    Priority Band 9.0 Drills
                  </span>
                  {analysisResult.priorityDrills.map((drill, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs text-stone-700 p-2 rounded-md bg-stone-50 border border-stone-200/60"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{drill}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
