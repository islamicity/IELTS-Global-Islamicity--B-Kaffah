import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { VOCAB_QUIZ_BANK } from '../../data/vocabQuizData';
import { PillarId, VocabQuizQuestion, VocabQuizStats } from '../../types';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { ConfettiBurst } from './ConfettiBurst';
import {
  Timer,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Volume2,
  ArrowRight,
  Award,
  Flame,
  Trophy,
  Compass,
  Scale,
  Users,
  Coins,
  BookOpen,
  Sparkles
} from 'lucide-react';

interface PreparedQuizQuestion extends Omit<VocabQuizQuestion, 'options' | 'correctIndex'> {
  options: string[];
  correctIndex: number;
}

interface QuizAnswerRecord {
  question: PreparedQuizQuestion;
  selectedIndex: number | null;
  isCorrect: boolean;
  timedOut: boolean;
  timeSpentSec: number;
  pointsEarned: number;
}

const STATS_STORAGE_KEY = 'islamicity_vocab_quiz_stats';

const DEFAULT_STATS: VocabQuizStats = {
  quizzesCompleted: 0,
  bestAccuracyPct: 0,
  highestScore: 0,
  bestStreak: 0,
  totalCorrect: 0,
  totalAnswered: 0
};

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestion(q: VocabQuizQuestion): PreparedQuizQuestion {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
  const shuffled = shuffleArray(indexed);
  return {
    ...q,
    options: shuffled.map((o) => o.text),
    correctIndex: shuffled.findIndex((o) => o.isCorrect)
  };
}

export const VocabQuiz: React.FC = () => {
  const { language, recordQuizResult } = useApp();
  const { speak, stopSpeech, isSpeaking, activeAudioId, englishAccent } = useSpeechSynthesis();

  // Setup configuration
  const [pillarFilter, setPillarFilter] = useState<PillarId | 'all'>('all');
  const [secondsPerQuestion, setSecondsPerQuestion] = useState<number>(25);
  const [questionLimit, setQuestionLimit] = useState<number>(8);

  // Quiz session lifecycle
  const [stage, setStage] = useState<'setup' | 'active' | 'summary'>('setup');
  const [questions, setQuestions] = useState<PreparedQuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [remainingMs, setRemainingMs] = useState<number>(25000);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreakInRound, setMaxStreakInRound] = useState<number>(0);
  const [records, setRecords] = useState<QuizAnswerRecord[]>([]);
  const [roundXpAwarded, setRoundXpAwarded] = useState<number>(0);
  const [celebrationKey, setCelebrationKey] = useState<number>(0);

  // Persisted personal bests
  const [stats, setStats] = useState<VocabQuizStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as VocabQuizStats;
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_STATS;
  });

  const deadlineRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const lockedRef = useRef<boolean>(false);

  const availablePool = useMemo(() => {
    return pillarFilter === 'all'
      ? VOCAB_QUIZ_BANK
      : VOCAB_QUIZ_BANK.filter((q) => q.pillar === pillarFilter);
  }, [pillarFilter]);

  const clearQuizTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const persistStats = useCallback((nextStats: VocabQuizStats) => {
    setStats(nextStats);
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(nextStats));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const currentQuestion = questions[currentIndex];

  const lockQuestionResult = useCallback(
    (chosenIdx: number | null, isTimeout: boolean) => {
      if (lockedRef.current || !currentQuestion) return;
      lockedRef.current = true;
      clearQuizTimer();

      const totalMs = secondsPerQuestion * 1000;
      const elapsedSec = isTimeout
        ? secondsPerQuestion
        : Math.max(1, Math.round((totalMs - remainingMs) / 1000));

      const isCorrect = !isTimeout && chosenIdx === currentQuestion.correctIndex;
      const nextStreak = isCorrect ? streak + 1 : 0;
      const speedBonus = isCorrect ? Math.round((remainingMs / 1000) * 4) : 0;
      const streakBonus = isCorrect && nextStreak > 1 ? Math.min(60, (nextStreak - 1) * 15) : 0;
      const pointsEarned = isCorrect ? 100 + speedBonus + streakBonus : 0;

      setSelectedIndex(chosenIdx);
      setTimedOut(isTimeout);
      setStreak(nextStreak);
      setMaxStreakInRound((prev) => Math.max(prev, nextStreak));
      setScore((prev) => prev + pointsEarned);

      setRecords((prev) => [
        ...prev,
        {
          question: currentQuestion,
          selectedIndex: chosenIdx,
          isCorrect,
          timedOut: isTimeout,
          timeSpentSec: elapsedSec,
          pointsEarned
        }
      ]);
    },
    [clearQuizTimer, currentQuestion, remainingMs, secondsPerQuestion, streak]
  );

  // Start / reset countdown whenever currentIndex changes in active stage
  useEffect(() => {
    if (stage !== 'active' || !currentQuestion) {
      clearQuizTimer();
      return;
    }

    lockedRef.current = false;
    setSelectedIndex(null);
    setTimedOut(false);
    const totalMs = secondsPerQuestion * 1000;
    setRemainingMs(totalMs);
    deadlineRef.current = Date.now() + totalMs;

    timerRef.current = window.setInterval(() => {
      const left = deadlineRef.current - Date.now();
      if (left <= 0) {
        setRemainingMs(0);
        clearQuizTimer();
        lockQuestionResult(null, true);
      } else {
        setRemainingMs(left);
      }
    }, 100);

    return () => clearQuizTimer();
  }, [stage, currentIndex, currentQuestion, secondsPerQuestion, clearQuizTimer, lockQuestionResult]);

  useEffect(() => {
    return () => {
      clearQuizTimer();
      stopSpeech();
    };
  }, [clearQuizTimer, stopSpeech]);

  const startQuizRound = (customQuestions?: PreparedQuizQuestion[]) => {
    stopSpeech();
    clearQuizTimer();

    let deck: PreparedQuizQuestion[];
    if (customQuestions && customQuestions.length > 0) {
      deck = shuffleArray(customQuestions).map((q) => ({
        ...q,
        ...prepareQuestion({
          ...q,
          options: q.options,
          correctIndex: q.correctIndex
        })
      }));
    } else {
      const pool = shuffleArray(availablePool);
      const count = Math.min(questionLimit, pool.length);
      deck = pool.slice(0, count).map(prepareQuestion);
    }

    setQuestions(deck);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreakInRound(0);
    setRecords([]);
    setSelectedIndex(null);
    setTimedOut(false);
    setRoundXpAwarded(0);
    setStage('active');
  };

  const handleAdvance = useCallback(() => {
    stopSpeech();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    // Complete round & persist stats
    const correctCount = records.filter((r) => r.isCorrect).length;
    const totalCount = records.length || questions.length;
    const accuracyPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const xpGain = Math.max(25, correctCount * 15 + (accuracyPct >= 80 ? 40 : 0));

    setRoundXpAwarded(xpGain);
    if (totalCount > 0 && correctCount === totalCount) {
      setCelebrationKey((prev) => prev + 1);
    }
    recordQuizResult(
      pillarFilter === 'all' ? 'Mixed 4B Kaffah' : pillarFilter.toUpperCase(),
      xpGain,
      accuracyPct
    );

    persistStats({
      quizzesCompleted: stats.quizzesCompleted + 1,
      bestAccuracyPct: Math.max(stats.bestAccuracyPct, accuracyPct),
      highestScore: Math.max(stats.highestScore, score),
      bestStreak: Math.max(stats.bestStreak, maxStreakInRound),
      totalCorrect: stats.totalCorrect + correctCount,
      totalAnswered: stats.totalAnswered + totalCount
    });

    setStage('summary');
  }, [
    currentIndex,
    maxStreakInRound,
    persistStats,
    pillarFilter,
    questions.length,
    recordQuizResult,
    records,
    score,
    stats,
    stopSpeech
  ]);

  // Keyboard shortcuts (1-4 / A-D to answer, Enter/Space to advance)
  useEffect(() => {
    if (stage !== 'active') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const answered = selectedIndex !== null || timedOut;
      if (!answered && currentQuestion) {
        const key = e.key.toLowerCase();
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3
        };
        if (key in keyMap && keyMap[key] < currentQuestion.options.length) {
          e.preventDefault();
          lockQuestionResult(keyMap[key], false);
        }
      } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleAdvance();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, selectedIndex, timedOut, currentQuestion, lockQuestionResult, handleAdvance]);

  const formatTypeLabel = (t: VocabQuizQuestion['questionType']) => {
    switch (t) {
      case 'arabic_to_ielts':
        return language === 'en' ? 'Arabic Jurisprudence -> IELTS' : 'Istilah Arab -> IELTS';
      case 'collocation_cloze':
        return language === 'en' ? 'Academic Collocation Cloze' : 'Kolokasi Akademis';
      case 'ethical_context':
        return language === 'en' ? 'Ethical Context' : 'Konteks Etika';
      case 'definition_match':
      default:
        return language === 'en' ? 'Lexical Precision Match' : 'Ketepatan Makna';
    }
  };

  const renderPillarIcon = (pillar: PillarId) => {
    switch (pillar) {
      case 'berdakwah':
        return <Compass className="w-3.5 h-3.5 text-emerald-700" />;
      case 'bersyariah':
        return <Scale className="w-3.5 h-3.5 text-teal-700" />;
      case 'berjamaah':
        return <Users className="w-3.5 h-3.5 text-indigo-700" />;
      case 'bermuamalah':
        return <Coins className="w-3.5 h-3.5 text-amber-700" />;
    }
  };

  const secondsLeft = Math.ceil(remainingMs / 1000);
  const timeFraction = Math.max(0, Math.min(1, remainingMs / (secondsPerQuestion * 1000)));
  const isAnswered = selectedIndex !== null || timedOut;

  // STAGE 1: SETUP & CONFIGURATION
  if (stage === 'setup') {
    return (
      <div className="space-y-6">
        {/* Personal Bests KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-1">
            <span className="text-xs text-stone-500 block">
              {language === 'en' ? 'Quizzes Completed' : 'Kuis Selesai'}
            </span>
            <span className="font-mono tabular-nums text-2xl font-bold text-stone-900 block">
              {stats.quizzesCompleted}
            </span>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-1">
            <span className="text-xs text-stone-500 block">
              {language === 'en' ? 'Best Accuracy' : 'Akurasi Terbaik'}
            </span>
            <span className="font-mono tabular-nums text-2xl font-bold text-emerald-700 block">
              {stats.bestAccuracyPct}%
            </span>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-1">
            <span className="text-xs text-stone-500 block">
              {language === 'en' ? 'High Score' : 'Skor Tertinggi'}
            </span>
            <span className="font-mono tabular-nums text-2xl font-bold text-amber-700 block">
              {stats.highestScore.toLocaleString()}
            </span>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-1">
            <span className="text-xs text-stone-500 block">
              {language === 'en' ? 'Best Answer Streak' : 'Rekor Beruntun'}
            </span>
            <span className="font-mono tabular-nums text-2xl font-bold text-stone-900 block">
              {stats.bestStreak}
            </span>
          </div>
        </div>

        {/* Quiz Builder Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-white rounded-xl border border-stone-200 p-6 sm:p-8 space-y-6">
            <div className="space-y-1 pb-4 border-b border-stone-100">
              <div className="flex items-center gap-2 text-xs text-amber-800 font-semibold">
                <Timer className="w-4 h-4 text-amber-600" />
                <span>
                  {language === 'en'
                    ? 'Timed Multiple-Choice Assessment'
                    : 'Evaluasi Pilihan Ganda Berwaktu'}
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900 text-balance">
                {language === 'en'
                  ? 'IELTS & 4B Kaffah Lexical Precision Quiz'
                  : 'Kuis Ketepatan Kosakata IELTS & 4B Kaffah'}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {language === 'en'
                  ? 'Test rapid recall across Band 8.5+ academic collocations, Maqasid jurisprudence terms, and ethical finance vocabulary under realistic exam pacing.'
                  : 'Uji kecepatan penguasaan kolokasi akademis Band 8.5+, istilah yurisprudensi Maqasid, dan terminologi ekonomi syariah dalam batas waktu.'}
              </p>
            </div>

            {/* Pillar Selection */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-stone-700 block">
                {language === 'en' ? '01. Select 4B Kaffah Focus Track' : '01. Pilih Pilar Fokus 4B Kaffah'}
              </label>
              <div className="flex flex-wrap gap-1.5 p-1.5 bg-stone-100 rounded-lg">
                <button
                  onClick={() => setPillarFilter('all')}
                  className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    pillarFilter === 'all'
                      ? 'bg-white text-stone-900 shadow-xs font-semibold'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {language === 'en' ? 'All Pillars (Mixed)' : 'Semua Pilar'}
                </button>
                {(['berdakwah', 'bersyariah', 'berjamaah', 'bermuamalah'] as PillarId[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPillarFilter(p)}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 capitalize flex items-center gap-1.5 ${
                      pillarFilter === p
                        ? 'bg-white text-stone-900 shadow-xs font-semibold'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {renderPillarIcon(p)}
                    <span>{p}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Timer Preset & Question Count */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-700 block">
                  {language === 'en' ? '02. Seconds Per Question' : '02. Batas Waktu Per Soal'}
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-100 rounded-lg">
                  {[
                    { secs: 15, label: '15s Blitz' },
                    { secs: 25, label: '25s Standard' },
                    { secs: 40, label: '40s Deep' }
                  ].map((preset) => (
                    <button
                      key={preset.secs}
                      onClick={() => setSecondsPerQuestion(preset.secs)}
                      className={`py-2 px-2 text-xs font-mono tabular-nums rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        secondsPerQuestion === preset.secs
                          ? 'bg-white text-stone-900 shadow-xs font-bold'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-700 block">
                  {language === 'en' ? '03. Session Length' : '03. Jumlah Soal'}
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-100 rounded-lg">
                  {[4, 8, 16].map((cnt) => {
                    const effective = Math.min(cnt, availablePool.length);
                    return (
                      <button
                        key={cnt}
                        onClick={() => setQuestionLimit(cnt)}
                        className={`py-2 px-2 text-xs font-mono tabular-nums rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          questionLimit === cnt
                            ? 'bg-white text-stone-900 shadow-xs font-bold'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        {effective} Qs
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-stone-500 flex items-center gap-2">
                <span className="font-mono tabular-nums">
                  {Math.min(questionLimit, availablePool.length)} questions
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{secondsPerQuestion}s/question</span>
                <span aria-hidden="true">·</span>
                <span>Keys 1–4 supported</span>
              </div>

              <button
                onClick={() => startQuizRound()}
                className="px-6 py-3 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-300 font-semibold text-sm flex items-center gap-2 cursor-pointer transition-colors shadow-xs whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-amber-300" />
                <span>{language === 'en' ? 'Start Timed Quiz' : 'Mulai Kuis Berwaktu'}</span>
              </button>
            </div>
          </div>

          {/* Scoring Rules Sidebar */}
          <div className="lg:col-span-4 bg-stone-900 text-stone-100 rounded-xl border border-stone-800 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                <Trophy className="w-4 h-4" />
                <span>{language === 'en' ? 'Scoring & Band Calibration' : 'Sistem Penilaian & Skor Band'}</span>
              </div>

              <div className="space-y-3 text-xs text-stone-300 leading-relaxed">
                <div className="pb-2.5 border-b border-stone-800 flex items-center justify-between">
                  <span>Base Correct Answer</span>
                  <span className="font-mono tabular-nums text-amber-300 font-bold">+100 pts</span>
                </div>
                <div className="pb-2.5 border-b border-stone-800 flex items-center justify-between">
                  <span>Speed Bonus</span>
                  <span className="font-mono tabular-nums text-emerald-300 font-bold">+4 pts / sec left</span>
                </div>
                <div className="pb-2.5 border-b border-stone-800 flex items-center justify-between">
                  <span>Consecutive Streak Bonus</span>
                  <span className="font-mono tabular-nums text-amber-300 font-bold">Up to +60 pts</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Accuracy &ge; 80% Reward</span>
                  <span className="font-mono tabular-nums text-emerald-300 font-bold">+40 Bonus XP</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-800 text-xs text-stone-400 leading-relaxed">
              {language === 'en'
                ? 'Includes academic collocation cloze items, Arabic Maqasid jurisprudence matching, and native RP pronunciation playback.'
                : 'Mencakup soal kolokasi akademis, padanan istilah Maqasid berbahasa Arab, dan pemutar pelafalan standar RP.'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STAGE 2: ACTIVE TIMED QUIZ ARENA
  if (stage === 'active' && currentQuestion) {
    const isLowTime = secondsLeft <= 5 && !isAnswered;

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Top Live Telemetry Strip */}
        <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-stone-600">
              <span className="font-mono tabular-nums font-bold text-stone-900">
                Question {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="capitalize font-medium text-stone-800 flex items-center gap-1">
                {renderPillarIcon(currentQuestion.pillar)}
                <span>{currentQuestion.pillar}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-stone-500">{formatTypeLabel(currentQuestion.questionType)}</span>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
              <span className="text-stone-600 flex items-center gap-1">
                <Flame className={`w-3.5 h-3.5 ${streak > 0 ? 'text-amber-600' : 'text-stone-400'}`} />
                <span>Streak {streak}</span>
              </span>
              <span className="font-bold text-stone-900">{score} pts</span>
              <span
                className={`font-bold flex items-center gap-1 ${
                  isLowTime
                    ? 'text-rose-700'
                    : isAnswered
                    ? 'text-stone-500'
                    : 'text-emerald-800'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{isLowTime ? `${secondsLeft}s Low Time` : `${secondsLeft}s`}</span>
              </span>
            </div>
          </div>

          {/* Smooth Countdown Track */}
          <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
            <div
              className={`h-full origin-left transition-colors duration-150 ${
                isLowTime ? 'bg-rose-600' : isAnswered ? 'bg-stone-400' : 'bg-amber-500'
              }`}
              style={{ transform: `scaleX(${timeFraction})` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-xl border border-stone-200 p-6 sm:p-8 space-y-6 shadow-xs">
          {/* Term & Arabic Prompt Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-stone-100">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-stone-500 font-mono">
                <span>{currentQuestion.bandLevel}</span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.phonetic}</span>
              </div>

              {currentQuestion.arabicTerm && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="font-arabic text-2xl text-emerald-950">
                    {currentQuestion.arabicTerm}
                  </span>
                  {currentQuestion.arabicTransliteration && (
                    <span className="text-xs font-mono text-emerald-800">
                      ({currentQuestion.arabicTransliteration})
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  speak(
                    currentQuestion.term,
                    englishAccent,
                    `quiz-en-${currentQuestion.id}`
                  )
                }
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  activeAudioId === `quiz-en-${currentQuestion.id}` && isSpeaking
                    ? 'bg-stone-900 text-amber-300 border-stone-900'
                    : 'bg-stone-50 hover:bg-stone-100 text-stone-800 border-stone-200'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                <span>Hear Term</span>
              </button>

              {currentQuestion.arabicTerm && (
                <button
                  type="button"
                  onClick={() =>
                    speak(
                      currentQuestion.arabicTerm!,
                      'ar-SA',
                      `quiz-ar-${currentQuestion.id}`,
                      currentQuestion.arabicTransliteration
                    )
                  }
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    activeAudioId === `quiz-ar-${currentQuestion.id}` && isSpeaking
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>AR</span>
                </button>
              )}
            </div>
          </div>

          {/* Prompt Question */}
          <h3 className="font-display text-lg sm:text-xl font-bold text-stone-900 leading-snug text-balance">
            {language === 'en' ? currentQuestion.promptEn : currentQuestion.promptId}
          </h3>

          {/* 4 Multiple Choice Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isThisSelected = selectedIndex === idx;
              const isThisCorrect = idx === currentQuestion.correctIndex;

              let cardClasses =
                'bg-stone-50 hover:bg-amber-50/60 border-stone-200 hover:border-amber-300 text-stone-900';
              let badgeClasses = 'bg-white border-stone-200 text-stone-700';

              if (isAnswered) {
                if (isThisCorrect) {
                  cardClasses = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                  badgeClasses = 'bg-emerald-700 border-emerald-700 text-white';
                } else if (isThisSelected && !isThisCorrect) {
                  cardClasses = 'bg-rose-50 border-rose-400 text-rose-950';
                  badgeClasses = 'bg-rose-600 border-rose-600 text-white';
                } else {
                  cardClasses = 'bg-stone-50/50 border-stone-200 text-stone-400';
                  badgeClasses = 'bg-stone-100 border-stone-200 text-stone-400';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => lockQuestionResult(idx, false)}
                  className={`w-full p-4 rounded-xl border text-left transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${cardClasses}`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`w-7 h-7 rounded-md border font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${badgeClasses}`}
                    >
                      {letter}
                    </span>
                    <span className="text-xs sm:text-sm font-medium leading-relaxed pt-0.5">
                      {opt}
                    </span>
                  </div>

                  {isAnswered && isThisCorrect && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0 mt-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span className="hidden sm:inline">Correct</span>
                    </span>
                  )}

                  {isAnswered && isThisSelected && !isThisCorrect && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-rose-800 shrink-0 mt-1">
                      <XCircle className="w-4 h-4 text-rose-600" />
                      <span className="hidden sm:inline">Incorrect</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Answer Rationale & Next Button */}
          {isAnswered && (
            <div className="pt-4 border-t border-stone-100 space-y-4">
              <div
                className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                  timedOut
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : selectedIndex === currentQuestion.correctIndex
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50/70 border-rose-200 text-rose-950'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5">
                    {timedOut ? (
                      <>
                        <Clock className="w-4 h-4 text-amber-700" />
                        <span>
                          {language === 'en' ? 'Time Expired (0 pts)' : 'Waktu Habis (0 poin)'}
                        </span>
                      </>
                    ) : selectedIndex === currentQuestion.correctIndex ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>
                          {language === 'en'
                            ? `Correct — ${currentQuestion.term}`
                            : `Benar — ${currentQuestion.term}`}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-700" />
                        <span>
                          {language === 'en'
                            ? `Incorrect — Target Term: ${currentQuestion.term}`
                            : `Kurang Tepat — Istilah Target: ${currentQuestion.term}`}
                        </span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] opacity-80">
                    {currentQuestion.sourceReference}
                  </span>
                </div>

                <p className="leading-relaxed text-stone-800">
                  {language === 'en' ? currentQuestion.explanationEn : currentQuestion.explanationId}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    clearQuizTimer();
                    stopSpeech();
                    setStage('setup');
                  }}
                  className="text-xs font-medium text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  {language === 'en' ? 'Quit Round' : 'Akhiri Sesi'}
                </button>

                <button
                  type="button"
                  onClick={handleAdvance}
                  className="px-5 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-300 font-semibold text-xs flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <span>
                    {currentIndex + 1 < questions.length
                      ? language === 'en'
                        ? 'Next Question'
                        : 'Soal Berikutnya'
                      : language === 'en'
                      ? 'Finish & View Scorecard'
                      : 'Lihat Hasil Akhir'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // STAGE 3: SUMMARY & DIAGNOSTIC REVIEW
  const correctCount = records.filter((r) => r.isCorrect).length;
  const totalCount = records.length || 1;
  const accuracyPct = Math.round((correctCount / totalCount) * 100);
  const avgSec = +(
    records.reduce((acc, r) => acc + r.timeSpentSec, 0) / totalCount
  ).toFixed(1);
  const missedQuestions = records.filter((r) => !r.isCorrect).map((r) => r.question);

  const lexicalTier =
    accuracyPct >= 88
      ? 'Band 8.5 - 9.0 Lexical Mastery'
      : accuracyPct >= 70
      ? 'Band 7.5 - 8.0 Strong Command'
      : 'Band 6.5 - 7.0 Developing Fluency';

  const isPerfectScore = records.length > 0 && correctCount === totalCount;

  return (
    <div className="space-y-6">
      <ConfettiBurst triggerKey={celebrationKey} />

      {/* Top Scorecard Banner */}
      <div
        className={`rounded-xl border p-6 sm:p-8 space-y-6 ${
          isPerfectScore
            ? 'bg-emerald-50/40 border-emerald-300'
            : 'bg-white border-stone-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200/80">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              {isPerfectScore ? (
                <Sparkles className="w-4 h-4 text-amber-600" />
              ) : (
                <Award className="w-4 h-4" />
              )}
              <span>
                {isPerfectScore
                  ? language === 'en'
                    ? `Perfect Score (100%) · ${lexicalTier}`
                    : `Skor Sempurna (100%) · ${lexicalTier}`
                  : lexicalTier}
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold text-stone-900">
              {isPerfectScore
                ? language === 'en'
                  ? 'Flawless Lexical Precision!'
                  : 'Penguasaan Kosakata Sempurna!'
                : language === 'en'
                ? 'Timed Vocabulary Quiz Summary'
                : 'Ringkasan Kuis Kosakata Berwaktu'}
            </h2>
            <p className="text-xs text-stone-600">
              +{roundXpAwarded} Knowledge XP added to your scholar profile
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isPerfectScore && (
              <button
                type="button"
                onClick={() => setCelebrationKey((prev) => prev + 1)}
                className="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{language === 'en' ? 'Celebrate Again' : 'Rayakan Lagi'}</span>
              </button>
            )}
            {missedQuestions.length > 0 && (
              <button
                onClick={() => startQuizRound(missedQuestions)}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry {missedQuestions.length} Missed</span>
              </button>
            )}
            <button
              onClick={() => startQuizRound()}
              className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-amber-300" />
              <span>New Timed Round</span>
            </button>
            <button
              onClick={() => setStage('setup')}
              className="px-4 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-medium text-xs cursor-pointer whitespace-nowrap"
            >
              Change Settings
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
            <span className="text-xs text-stone-500 block">Accuracy</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-emerald-700">
              {correctCount}/{totalCount} ({accuracyPct}%)
            </span>
          </div>
          <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
            <span className="text-xs text-stone-500 block">Total Score</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-stone-900">
              {score.toLocaleString()} pts
            </span>
          </div>
          <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
            <span className="text-xs text-stone-500 block">Avg Response Time</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-stone-900">
              {avgSec}s
            </span>
          </div>
          <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
            <span className="text-xs text-stone-500 block">Best Streak</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-amber-700">
              {maxStreakInRound}
            </span>
          </div>
        </div>
      </div>

      {/* Item-by-Item Review */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-700" />
            <h3 className="font-display font-bold text-stone-900 text-base">
              {language === 'en' ? 'Answer Breakdown & Term Audio' : 'Pembahasan Soal & Audio Istilah'}
            </h3>
          </div>
        </div>

        <div className="space-y-3">
          {records.map((rec, idx) => (
            <div
              key={`${rec.question.id}-${idx}`}
              className={`p-4 rounded-xl border space-y-2 ${
                rec.isCorrect
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : 'bg-rose-50/40 border-rose-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  {rec.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span className="font-bold text-stone-900">{rec.question.term}</span>
                  {rec.question.arabicTerm && (
                    <span className="font-arabic text-base text-emerald-900">
                      {rec.question.arabicTerm}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                  <span className="text-stone-500">{rec.timeSpentSec}s</span>
                  <span className={rec.isCorrect ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                    {rec.isCorrect
                      ? `+${rec.pointsEarned} pts`
                      : rec.timedOut
                      ? 'Timed Out'
                      : 'Incorrect'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speak(rec.question.term, englishAccent, `review-en-${rec.question.id}`)
                    }
                    className="p-1.5 rounded-md bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 cursor-pointer"
                    title="Pronounce term"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-700" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-stone-700">
                <span className="font-semibold text-stone-900">Correct Answer: </span>
                {rec.question.options[rec.question.correctIndex]}
              </p>

              {!rec.isCorrect && rec.selectedIndex !== null && (
                <p className="text-xs text-rose-800">
                  <span className="font-semibold">Your Selection: </span>
                  {rec.question.options[rec.selectedIndex]}
                </p>
              )}

              <p className="text-xs text-stone-600 leading-relaxed">
                {language === 'en' ? rec.question.explanationEn : rec.question.explanationId}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
