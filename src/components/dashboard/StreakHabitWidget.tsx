import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PillarId, StudyHabitState } from '../../types';
import {
  Flame,
  Bell,
  BellOff,
  CheckCircle2,
  Circle,
  Clock,
  Shield,
  Sparkles,
  ArrowRight,
  Compass,
  Scale,
  Users,
  Coins,
  CalendarCheck
} from 'lucide-react';

interface StreakHabitWidgetProps {
  onNavigate: (tab: string) => void;
}

export const StreakHabitWidget: React.FC<StreakHabitWidgetProps> = ({ onNavigate }) => {
  const {
    language,
    userProfile,
    habitState,
    checkInDailyStreak,
    toggleHabitItem,
    updateHabitReminder
  } = useApp();

  const [previewBannerVisible, setPreviewBannerVisible] = useState<boolean>(false);

  const completedHabitsCount = habitState.habits.filter((h) => h.completed).length;
  const completedMinutes = habitState.habits
    .filter((h) => h.completed)
    .reduce((sum, h) => sum + h.durationMinutes, 0);

  const goalProgressPercent = Math.min(
    100,
    Math.round((completedMinutes / habitState.dailyGoalMinutes) * 100)
  );

  const getPillarBadge = (pillar: PillarId) => {
    switch (pillar) {
      case 'berdakwah':
        return {
          icon: <Compass className="w-3.5 h-3.5 text-emerald-600" />,
          color: 'text-emerald-700 bg-emerald-50 border-emerald-200'
        };
      case 'bersyariah':
        return {
          icon: <Scale className="w-3.5 h-3.5 text-teal-600" />,
          color: 'text-teal-700 bg-teal-50 border-teal-200'
        };
      case 'berjamaah':
        return {
          icon: <Users className="w-3.5 h-3.5 text-indigo-600" />,
          color: 'text-indigo-700 bg-indigo-50 border-indigo-200'
        };
      case 'bermuamalah':
        return {
          icon: <Coins className="w-3.5 h-3.5 text-amber-600" />,
          color: 'text-amber-700 bg-amber-50 border-amber-200'
        };
    }
  };

  const presets: {
    id: StudyHabitState['reminderPreset'];
    labelEn: string;
    labelId: string;
    time: string;
  }[] = [
    { id: 'fajr', labelEn: 'After Fajr', labelId: 'Ba’da Subuh', time: '05:30' },
    { id: 'dhuhr', labelEn: 'Dhuhr Break', labelId: 'Jeda Dzuhur', time: '12:30' },
    { id: 'maghrib', labelEn: 'After Maghrib', labelId: 'Ba’da Maghrib', time: '18:30' },
    { id: 'evening', labelEn: 'Night Study', labelId: 'Belajar Malam', time: '20:30' }
  ];

  const handleSelectPreset = (preset: typeof presets[number]) => {
    updateHabitReminder({
      reminderPreset: preset.id,
      reminderTime: preset.time,
      reminderEnabled: true
    });
  };

  const handleTestReminder = () => {
    setPreviewBannerVisible(true);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('Global Islamicity 4B Kaffah in IELTS', {
        body:
          language === 'en'
            ? `Daily Istiqamah Reminder (${habitState.reminderTime}): Complete your ${habitState.dailyGoalMinutes}-min 4B & IELTS session to protect your ${userProfile.dailyStreak}-day streak.`
            : `Pengingat Istiqamah Harian (${habitState.reminderTime}): Selesaikan sesi 4B & IELTS ${habitState.dailyGoalMinutes} menit untuk menjaga streak ${userProfile.dailyStreak} hari Anda.`
      });
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left 7 Cols: Daily Streak Tracker & 4B Habit Checklist */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col justify-between space-y-5">
        {/* Top Row: Streak Status & Check-in Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-bold font-mono text-stone-900">
                  {userProfile.dailyStreak} {language === 'en' ? 'Day Streak' : 'Hari Beruntun'}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-stone-100 text-stone-600 border border-stone-200">
                  {language === 'en' ? 'Best:' : 'Terbaik:'} {habitState.longestStreak}d
                </span>
              </div>
              <p className="text-xs text-stone-500 flex items-center gap-2 mt-0.5">
                <span className="flex items-center gap-1 text-emerald-700 font-medium">
                  <Shield className="w-3.5 h-3.5" />
                  {habitState.streakFreezesLeft} {language === 'en' ? 'Grace Shield Active' : 'Pelindung Streak Aktif'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {language === 'en'
                    ? 'Istiqamah builds Band 9 mastery'
                    : 'Istiqamah membangun penguasaan Band 9'}
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={checkInDailyStreak}
            disabled={habitState.checkedInToday}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
              habitState.checkedInToday
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                : 'bg-orange-500 hover:bg-orange-400 text-white shadow-xs'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>
              {habitState.checkedInToday
                ? language === 'en'
                  ? 'Checked In Today'
                  : 'Hadir Hari Ini'
                : language === 'en'
                ? 'Check In Today (+100 XP)'
                : 'Absen Belajar (+100 XP)'}
            </span>
          </button>
        </div>

        {/* 7-Day Consistency Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-stone-500">
              {language === 'en' ? '7-Day Istiqamah Consistency' : 'Konsistensi 7 Hari Terakhir'}
            </span>
            <span className="font-mono text-stone-600">
              {completedMinutes} / {habitState.dailyGoalMinutes} {language === 'en' ? 'mins today' : 'menit hari ini'} ({goalProgressPercent}%)
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {habitState.weeklyActivity.map((day, idx) => {
              const isToday = idx === habitState.weeklyActivity.length - 1;
              return (
                <div
                  key={day.dayEn}
                  className={`p-2 rounded-lg border text-center transition-all ${
                    isToday
                      ? 'border-amber-400 bg-amber-50/70'
                      : day.active
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-stone-200 bg-stone-50'
                  }`}
                >
                  <span className="text-[11px] font-semibold text-stone-600 block mb-1">
                    {language === 'en' ? day.dayEn : day.dayId}
                  </span>
                  <div className="flex justify-center">
                    {day.active ? (
                      <CheckCircle2
                        className={`w-4 h-4 ${isToday ? 'text-amber-600' : 'text-emerald-600'}`}
                      />
                    ) : (
                      <Circle className="w-4 h-4 text-stone-300" />
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-stone-500 block mt-1">
                    {day.completedCount}/4
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily 4B Kaffah & IELTS Micro-Habits */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-stone-500">
              {language === 'en'
                ? 'Today’s 4B Kaffah & IELTS Habit Checklist'
                : 'Daftar Kebiasaan Harian 4B Kaffah & IELTS'}
            </span>
            <span className="font-mono text-emerald-700 font-semibold">
              {completedHabitsCount}/{habitState.habits.length} {language === 'en' ? 'Done' : 'Selesai'}
            </span>
          </div>

          <div className="space-y-2">
            {habitState.habits.map((habit) => {
              const badge = getPillarBadge(habit.pillar);
              return (
                <div
                  key={habit.id}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                    habit.completed
                      ? 'bg-emerald-50/30 border-emerald-200/80'
                      : 'bg-stone-50/60 border-stone-200 hover:border-amber-300'
                  }`}
                >
                  <button
                    onClick={() => toggleHabitItem(habit.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    {habit.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-medium leading-snug ${
                          habit.completed ? 'line-through text-stone-500' : 'text-stone-900'
                        }`}
                      >
                        {language === 'en' ? habit.titleEn : habit.titleId}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[10px]">
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-semibold uppercase ${badge.color}`}
                        >
                          {badge.icon}
                          <span>{habit.pillar}</span>
                        </span>
                        <span className="font-mono text-stone-500">{habit.durationMinutes} min</span>
                        {!habit.completed && (
                          <span className="font-mono text-amber-700 font-semibold">+25 XP</span>
                        )}
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => onNavigate(habit.targetTab)}
                    className="px-2.5 py-1 rounded-md bg-white border border-stone-200 hover:border-amber-400 text-[11px] font-semibold text-stone-700 hover:text-amber-800 flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                  >
                    <span>{language === 'en' ? 'Open' : 'Buka'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right 5 Cols: Study Habit Reminder & Commitment Widget */}
      <div className="lg:col-span-5 bg-stone-900 text-stone-100 rounded-2xl border border-stone-800 p-6 shadow-xs flex flex-col justify-between space-y-5">
        <div className="space-y-5">
          {/* Header & On/Off Switch */}
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-stone-800">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1">
                {habitState.reminderEnabled ? (
                  <Bell className="w-3.5 h-3.5" />
                ) : (
                  <BellOff className="w-3.5 h-3.5 text-stone-500" />
                )}
                <span>
                  {language === 'en' ? 'Study Habit Reminder' : 'Pengingat Kebiasaan Belajar'}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                {language === 'en'
                  ? 'Daily Istiqamah Schedule'
                  : 'Jadwal Pengingat Istiqamah'}
              </h3>
            </div>

            <button
              onClick={() =>
                updateHabitReminder({ reminderEnabled: !habitState.reminderEnabled })
              }
              className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                habitState.reminderEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-stone-800 text-stone-400 border border-stone-700'
              }`}
            >
              {habitState.reminderEnabled
                ? language === 'en'
                  ? 'Active'
                  : 'Aktif'
                : language === 'en'
                ? 'Paused'
                : 'Dijeda'}
            </button>
          </div>

          {/* Prayer-Anchored Study Time Presets */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block">
              {language === 'en'
                ? 'Preferred Time Anchor'
                : 'Waktu Belajar Utama'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset) => {
                const isSelected = habitState.reminderPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400/15 border-amber-400 text-amber-200'
                        : 'bg-stone-850 border-stone-800 text-stone-300 hover:border-stone-700'
                    }`}
                  >
                    <div className="text-xs font-semibold">
                      {language === 'en' ? preset.labelEn : preset.labelId}
                    </div>
                    <div className="text-[11px] font-mono text-stone-400 mt-0.5">
                      {preset.time}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Time Picker */}
            <div className="flex items-center justify-between pt-2">
              <label
                htmlFor="habit-reminder-time"
                className="text-xs text-stone-300 flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'en' ? 'Custom Reminder Time:' : 'Jam Pengingat Khusus:'}</span>
              </label>
              <input
                id="habit-reminder-time"
                type="time"
                value={habitState.reminderTime}
                onChange={(e) =>
                  updateHabitReminder({
                    reminderTime: e.target.value,
                    reminderPreset: 'custom',
                    reminderEnabled: true
                  })
                }
                className="bg-stone-800 border border-stone-700 rounded-md px-2.5 py-1 text-xs font-mono text-amber-300 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Daily Commitment & Focus Skill */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block">
                {language === 'en' ? 'Daily Target' : 'Target Harian'}
              </span>
              <div className="flex items-center gap-1 bg-stone-800 p-1 rounded-lg">
                {[30, 45, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => updateHabitReminder({ dailyGoalMinutes: mins })}
                    className={`flex-1 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                      habitState.dailyGoalMinutes === mins
                        ? 'bg-amber-400 text-stone-950 font-bold'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block">
                {language === 'en' ? 'Focus Anchor' : 'Fokus Utama'}
              </span>
              <select
                value={habitState.focusAnchor}
                onChange={(e) =>
                  updateHabitReminder({
                    focusAnchor: e.target.value as StudyHabitState['focusAnchor']
                  })
                }
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-400"
              >
                <option value="balanced">Balanced 4B + IELTS</option>
                <option value="writing">Writing Task 1 & 2</option>
                <option value="reading">Reading & Maqasid</option>
                <option value="speaking">Speaking Part 2 & 3</option>
              </select>
            </div>
          </div>

          {/* Reminder Preview Banner */}
          {previewBannerVisible && (
            <div className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-700/70 text-xs space-y-1">
              <div className="flex items-center justify-between text-emerald-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {language === 'en' ? 'Scheduled Reminder Preview' : 'Pratinjau Pengingat Terjadwal'}
                </span>
                <button
                  onClick={() => setPreviewBannerVisible(false)}
                  className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
                >
                  {language === 'en' ? 'Dismiss' : 'Tutup'}
                </button>
              </div>
              <p className="text-stone-200 leading-relaxed">
                {language === 'en'
                  ? `“Assalamu’alaikum ${userProfile.name.split(' ')[0]}! It’s ${habitState.reminderTime} — dedicate ${habitState.dailyGoalMinutes} mins to your 4B Kaffah & IELTS (${habitState.focusAnchor}) practice to sustain your ${userProfile.dailyStreak}-day streak.”`
                  : `“Assalamu’alaikum ${userProfile.name.split(' ')[0]}! Saatnya pukul ${habitState.reminderTime} — luangkan ${habitState.dailyGoalMinutes} menit untuk latihan 4B Kaffah & IELTS (${habitState.focusAnchor}) agar streak ${userProfile.dailyStreak} hari tetap terjaga.”`}
              </p>
            </div>
          )}
        </div>

        {/* Footer Button */}
        <div className="pt-2 border-t border-stone-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-stone-400 font-mono">
            {habitState.reminderEnabled
              ? `${language === 'en' ? 'Next cue:' : 'Berikutnya:'} ${habitState.reminderTime}`
              : language === 'en'
              ? 'Reminders paused'
              : 'Pengingat dijeda'}
          </span>
          <button
            onClick={handleTestReminder}
            className="px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-750 border border-stone-700 text-xs font-semibold text-amber-300 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Preview Reminder' : 'Uji Pengingat'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
