import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SDGS_KAFFAH_DATA, SdgAlignmentItem } from '../../data/sdgsData';
import { PillarId } from '../../types';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import {
  Globe2,
  Compass,
  Scale,
  Users,
  Coins,
  ArrowRight,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Target,
  Layers,
  Volume2
} from 'lucide-react';

interface SdgsKaffahMatrixProps {
  onNavigate: (tab: string) => void;
}

export const SdgsKaffahMatrix: React.FC<SdgsKaffahMatrixProps> = ({ onNavigate }) => {
  const { language, completedLessons, markLessonComplete } = useApp();
  const [selectedPillar, setSelectedPillar] = useState<PillarId | 'all'>('all');
  const [selectedSdgId, setSelectedSdgId] = useState<string>(SDGS_KAFFAH_DATA[0].id);
  const { isSpeaking, activeAudioId, speak } = useSpeechSynthesis();

  const filteredItems =
    selectedPillar === 'all'
      ? SDGS_KAFFAH_DATA
      : SDGS_KAFFAH_DATA.filter((item) => item.pillar === selectedPillar);

  const activeItem: SdgAlignmentItem =
    filteredItems.find((item) => item.id === selectedSdgId) || filteredItems[0];

  const isMastered = completedLessons.includes(`sdg-${activeItem.id}`);

  const getPillarIcon = (pillar: PillarId) => {
    switch (pillar) {
      case 'berdakwah':
        return <Compass className="w-3.5 h-3.5 text-emerald-600" />;
      case 'bersyariah':
        return <Scale className="w-3.5 h-3.5 text-teal-600" />;
      case 'berjamaah':
        return <Users className="w-3.5 h-3.5 text-indigo-600" />;
      case 'bermuamalah':
        return <Coins className="w-3.5 h-3.5 text-amber-600" />;
    }
  };

  const getPillarLabel = (pillar: PillarId) => {
    switch (pillar) {
      case 'berdakwah':
        return 'Berdakwah';
      case 'bersyariah':
        return 'Bersyariah';
      case 'berjamaah':
        return 'Berjamaah';
      case 'bermuamalah':
        return 'Bermuamalah';
    }
  };

  const getLocalized = (en: string, id: string, _ar?: string) => {
    return language === 'id' ? id : en;
  };

  const masteredCount = SDGS_KAFFAH_DATA.filter((item) =>
    completedLessons.includes(`sdg-${item.id}`)
  ).length;

  return (
    <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6">
      {/* Header & Pillar Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
            <Globe2 className="w-4 h-4 text-emerald-600" />
            <span>
              {getLocalized(
                'UN SDGs × Maqasid al-Shariah Alignment',
                'Sinergi SDGs PBB × 4B Kaffah dalam IELTS',
                'أهداف التنمية المستدامة × مقاصد الشريعة في الآيلتس'
              )}
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900">
            {getLocalized(
              'Role of SDGs in Global Islamicity 4B Kaffah & IELTS',
              'Peranan SDGs dalam Pengembangan Global Islamicity 4B Kaffah in IELTS',
              'دور أهداف التنمية المستدامة في تطوير منظومة الكافة والآيلتس'
            )}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-3xl">
            {getLocalized(
              'The UN Sustainable Development Goals act as a universal academic lexicon bridging 4B Kaffah Islamic values with high-frequency IELTS Academic essays, reading passages, and policy discussions.',
              'Tujuan Pembangunan Berkelanjutan (SDGs) berperan sebagai jembatan kurikulum global yang menerjemahkan nilai Berdakwah, Bersyariah, Berjamaah, dan Bermuamalah ke dalam topik inti IELTS Band 8.0+.',
              'تعمل أهداف التنمية المستدامة كجسر معرفي عالمي يربط قيم الكافة الأربع بالموضوعات الأساسية في اختبارات الآيلتس الأكاديمية.'
            )}
          </p>
        </div>

        {/* Pillar Filter Controls */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-stone-100 rounded-lg text-xs">
          <button
            onClick={() => {
              setSelectedPillar('all');
              setSelectedSdgId(SDGS_KAFFAH_DATA[0].id);
            }}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              selectedPillar === 'all'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {getLocalized('All SDGs', 'Semua SDGs', 'الكل')} ({SDGS_KAFFAH_DATA.length})
          </button>
          {(['berdakwah', 'bersyariah', 'berjamaah', 'bermuamalah'] as PillarId[]).map((pillar) => (
            <button
              key={pillar}
              onClick={() => {
                setSelectedPillar(pillar);
                const firstMatch = SDGS_KAFFAH_DATA.find((i) => i.pillar === pillar);
                if (firstMatch) setSelectedSdgId(firstMatch.id);
              }}
              className={`px-2.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                selectedPillar === pillar
                  ? 'bg-white text-stone-900 shadow-xs font-semibold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {getPillarIcon(pillar)}
              <span>{getPillarLabel(pillar)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4 Strategic Roles Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
            1. {getLocalized('Global Curriculum Bridge', 'Jembatan Kurikulum Global', 'جسر المنهج العالمي')}
          </span>
          <p className="text-xs text-stone-600 leading-relaxed">
            {getLocalized(
              'Connects Maqasid al-Shariah directly to universal UN development benchmarks tested across IELTS Academic.',
              'Menghubungkan Maqasid Syariah dengan indikator pembangunan global yang diujikan dalam IELTS.',
              'يربط مقاصد الشريعة بمعايير التنمية الأممية المختبرة في الآيلتس.'
            )}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 block">
            2. {getLocalized('High-Frequency IELTS Corpus', 'Korpus Topik IELTS Utama', 'موضوعات الآيلتس المتكررة')}
          </span>
          <p className="text-xs text-stone-600 leading-relaxed">
            {getLocalized(
              'Supplies authentic case studies on climate (SDG 13), poverty (SDG 1), and justice (SDG 16) for Task 2 & Reading.',
              'Menyediakan studi kasus iklim (SDG 13), kemiskinan (SDG 1), dan keadilan (SDG 16) untuk esai & bacaan.',
              'يوفر دراسات حالة حول المناخ والفقر والعدالة لمهام الكتابة والقراءة.'
            )}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 block">
            3. {getLocalized('Ethical Leadership Lexicon', 'Leksikon Kepemimpinan Etis', 'معجم القيادة الأخلاقية')}
          </span>
          <p className="text-xs text-stone-600 leading-relaxed">
            {getLocalized(
              'Builds Band 8.5+ academic collocations combining Islamic ethics with global policy terminology.',
              'Membentuk kolokasi akademis Band 8.5+ yang memadukan etika Islam dan terminologi kebijakan publik.',
              'يبني متلازمات لغوية للدرجة 8.5+ تجمع بين الأخلاق الإسلامية والسياسات العامة.'
            )}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
            4. {getLocalized('Cross-Cultural Diplomacy', 'Diplomasi Lintas Peradaban', 'الدبلوماسية الحضارية')}
          </span>
          <p className="text-xs text-stone-600 leading-relaxed">
            {getLocalized(
              'Equips Muslim scholars to contribute constructive, evidence-based solutions in global multilingual forums.',
              'Memampukan cendekiawan menyumbangkan solusi konstruktif berbasis dalil di forum global.',
              'يمكّن الباحثين من تقديم حلول بناءة في المنتديات الدولية متعددة اللغات.'
            )}
          </p>
        </div>
      </div>

      {/* Main Split Explorer: SDG Selector List + Detailed Synthesis Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List (5 cols) */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-stone-500 px-1 mb-1">
            <span className="font-semibold uppercase tracking-wider">
              {getLocalized('Select SDG Alignment', 'Pilih Sasaran SDGs', 'اختر هدف التنمية')}
            </span>
            <span className="font-mono">
              {masteredCount}/{SDGS_KAFFAH_DATA.length} {getLocalized('Reviewed', 'Selesai', 'مكتمل')}
            </span>
          </div>

          {filteredItems.map((item) => {
            const isSelected = activeItem.id === item.id;
            const reviewed = completedLessons.includes(`sdg-${item.id}`);
            return (
              <button
                key={item.id}
                onClick={() => setSelectedSdgId(item.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                  isSelected
                    ? `${item.colorClass} ring-1 ring-amber-400 shadow-xs`
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 ${item.badgeBgClass}`}
                >
                  {item.sdgNumber}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-0.5">
                    <span className="font-semibold text-stone-500 uppercase tracking-wider truncate">
                      {item.sdgCode}
                    </span>
                    <span className="flex items-center gap-1 text-stone-600 shrink-0 font-medium">
                      {getPillarIcon(item.pillar)}
                      <span>{getPillarLabel(item.pillar)}</span>
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-stone-900 leading-snug line-clamp-2">
                    {getLocalized(item.titleEn, item.titleId, item.titleAr)}
                  </h3>
                </div>

                {reviewed && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />}
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-stone-50/50 p-5 sm:p-6 space-y-5">
          {/* Selected SDG Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-200/80">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <span className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${activeItem.badgeBgClass}`}>
                  {activeItem.sdgCode}
                </span>
                <span className="flex items-center gap-1 font-semibold text-stone-700 bg-white px-2 py-0.5 rounded border border-stone-200">
                  {getPillarIcon(activeItem.pillar)}
                  <span>{getPillarLabel(activeItem.pillar)}</span>
                </span>
                <span className="text-stone-500 font-mono uppercase text-[11px]">
                  IELTS {activeItem.ieltsTargetSkill}
                </span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-stone-900 pt-1">
                {getLocalized(activeItem.titleEn, activeItem.titleId, activeItem.titleAr)}
              </h3>
              <p className="text-xs font-medium text-emerald-800">
                {getLocalized(activeItem.maqasidLinkEn, activeItem.maqasidLinkId, activeItem.maqasidLinkAr)}
              </p>
            </div>
          </div>

          {/* Role in Developing 4B Kaffah in IELTS */}
          <div className="p-4 rounded-xl bg-white border border-stone-200 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
              <Layers className="w-3.5 h-3.5" />
              <span>
                {getLocalized(
                  'Strategic Role in Global Islamicity 4B Kaffah & IELTS',
                  'Peranan Strategis dalam Pengembangan 4B Kaffah & IELTS',
                  'الدور الاستراتيجي في تطوير منظومة الكافة والآيلتس'
                )}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              {getLocalized(
                activeItem.roleInPlatformEn,
                activeItem.roleInPlatformId,
                activeItem.roleInPlatformAr
              )}
            </p>
          </div>

          {/* Authentic Islamic Anchor */}
          <div className="p-4 rounded-xl bg-emerald-950 text-stone-100 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-300 font-mono">
              <span>{getLocalized('Authentic Islamic Foundation', 'Landasan Autentik Islam', 'المرجعية الشرعية الأصيلة')}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => speak(activeItem.arabicAnchor, 'ar-SA', `sdg-ar-${activeItem.id}`, activeItem.anchorReference)}
                  className={`px-2 py-0.5 rounded border text-[10px] font-mono flex items-center gap-1 cursor-pointer transition-colors ${
                    activeAudioId === `sdg-ar-${activeItem.id}` && isSpeaking
                      ? 'bg-amber-400 text-stone-950 border-amber-400 font-bold'
                      : 'bg-emerald-900/80 hover:bg-emerald-800 text-amber-200 border-emerald-700'
                  }`}
                >
                  <Volume2 className="w-3 h-3" />
                  <span>{activeAudioId === `sdg-ar-${activeItem.id}` && isSpeaking ? 'Playing...' : 'Listen AR'}</span>
                </button>
                <span>{activeItem.anchorReference}</span>
              </div>
            </div>
            <p className="font-arabic text-lg sm:text-xl text-amber-200 text-right leading-loose">
              {activeItem.arabicAnchor}
            </p>
          </div>

          {/* IELTS Practical Prompt & Band 9 Strategy */}
          <div className="p-4 rounded-xl bg-white border border-stone-200 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-800">
              <Target className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {getLocalized('Applied IELTS Examination Prompt', 'Aplikasi Soal Ujian IELTS', 'التطبيق العملي في اختبار الآيلتس')}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-stone-900 italic leading-relaxed bg-amber-50/60 p-3 rounded-lg border border-amber-200/70">
              “{getLocalized(activeItem.ieltsPromptEn, activeItem.ieltsPromptId, activeItem.ieltsPromptAr)}”
            </p>

            <div className="text-xs text-stone-600 space-y-1">
              <span className="font-bold text-stone-800 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                {getLocalized('Band 9.0 Synthesis Strategy:', 'Strategi Pencapaian Band 9.0:', 'استراتيجية الدرجة 9.0:')}
              </span>
              <p className="leading-relaxed">
                {getLocalized(activeItem.band9StrategyEn, activeItem.band9StrategyId, activeItem.band9StrategyAr)}
              </p>
            </div>

            {/* Key Academic Collocations */}
            <div className="pt-2 border-t border-stone-100">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-2">
                {getLocalized('Band 8.5+ Academic Collocations', 'Kolokasi Akademis Band 8.5+', 'متلازمات أكاديمية متقدمة')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeItem.keyCollocations.map((col, idx) => (
                  <button
                    key={idx}
                    onClick={() => speak(col, 'en-GB', `sdg-col-${activeItem.id}-${idx}`)}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-mono flex items-center gap-1.5 cursor-pointer transition-colors ${
                      activeAudioId === `sdg-col-${activeItem.id}-${idx}` && isSpeaking
                        ? 'bg-amber-400 text-stone-950 border-amber-400 font-bold'
                        : 'bg-stone-100 hover:bg-amber-50 border-stone-200 text-stone-800'
                    }`}
                    title="Pronounce IELTS academic collocation"
                  >
                    <Volume2 className="w-3 h-3 text-amber-700" />
                    <span>{col}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              onClick={() => {
                if (!isMastered) {
                  markLessonComplete(`sdg-${activeItem.id}`, 75);
                }
              }}
              disabled={isMastered}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isMastered
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                  : 'bg-stone-900 hover:bg-stone-800 text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {isMastered
                  ? getLocalized('SDG Synthesis Mastered (+75 XP)', 'Sintesis SDG Dikuasai (+75 XP)', 'تم إتقان الهدف (+75 XP)')
                  : getLocalized('Mark SDG Study Complete (+75 XP)', 'Tandai Kajian SDG Selesai (+75 XP)', 'إتمام دراسة الهدف (+75 XP)')}
              </span>
            </button>

            <button
              onClick={() => onNavigate(activeItem.targetTab)}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {getLocalized(
                  `Practice in ${activeItem.targetTab.charAt(0).toUpperCase() + activeItem.targetTab.slice(1)}`,
                  `Latihan di Modul ${activeItem.targetTab.charAt(0).toUpperCase() + activeItem.targetTab.slice(1)}`,
                  'تطبيق عملي في المختبر'
                )}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
