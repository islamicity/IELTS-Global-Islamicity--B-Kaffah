import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import {
  Globe2,
  Award,
  BarChart3,
  Radar as RadarIcon,
  Compass,
  Scale,
  Users,
  Coins,
  Sparkles,
  TrendingUp
} from 'lucide-react';

interface SdgContributionPoint {
  sdgId: string;
  sdgLabel: string;
  fullTitleEn: string;
  fullTitleId: string;
  berdakwah: number;
  bersyariah: number;
  berjamaah: number;
  bermuamalah: number;
  totalImpact: number;
  benchmark: number;
  maqasidTag: string;
  isReviewed: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SdgContributionPoint }>;
  language?: 'en' | 'id';
}

const SdgImpactTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  language = 'en'
}) => {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;

  return (
    <div className="bg-stone-900 text-stone-100 p-4 rounded-xl border border-stone-700 shadow-xl text-xs max-w-xs space-y-2.5">
      <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-2">
        <span className="font-bold text-amber-300 font-display">
          {language === 'en' ? data.fullTitleEn : data.fullTitleId}
        </span>
        <span className="font-mono text-emerald-400 font-semibold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60 shrink-0">
          {data.totalImpact}%
        </span>
      </div>

      <div className="space-y-1 text-[11px] font-mono">
        <div className="flex justify-between items-center text-emerald-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            Berdakwah:
          </span>
          <span>+{data.berdakwah}%</span>
        </div>
        <div className="flex justify-between items-center text-teal-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-teal-500 inline-block" />
            Bersyariah:
          </span>
          <span>+{data.bersyariah}%</span>
        </div>
        <div className="flex justify-between items-center text-indigo-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
            Berjamaah:
          </span>
          <span>+{data.berjamaah}%</span>
        </div>
        <div className="flex justify-between items-center text-amber-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
            Bermuamalah:
          </span>
          <span>+{data.bermuamalah}%</span>
        </div>
      </div>

      <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-[11px] text-stone-400">
        <span className="italic truncate">{data.maqasidTag}</span>
        <span className="font-mono text-stone-300 shrink-0">
          Target {data.benchmark}%
        </span>
      </div>
    </div>
  );
};

export const SdgsImpactChart: React.FC = () => {
  const { language, userProfile, completedLessons } = useApp();
  const [chartView, setChartView] = useState<'stacked' | 'radar'>('stacked');

  const { pillarProgress, achievements } = userProfile;

  // Compute milestone bonus per pillar from unlocked achievements & completed lessons
  const earned4bAchievements = achievements.filter(
    (a) => a.earned && (a.category === '4b_kaffah' || a.category === 'holistic_kaffah')
  );

  const sdgImpactData: SdgContributionPoint[] = useMemo(() => {
    const bd = pillarProgress.berdakwah || 0;
    const bs = pillarProgress.bersyariah || 0;
    const bj = pillarProgress.berjamaah || 0;
    const bm = pillarProgress.bermuamalah || 0;

    const specs = [
      {
        sdgId: 'sdg-1',
        sdgLabel: 'SDG 1 · Poverty',
        fullTitleEn: 'SDG 1: No Poverty (Zakat & Waqf)',
        fullTitleId: 'SDG 1: Tanpa Kemiskinan (Zakat & Wakaf)',
        weights: { bd: 0.12, bs: 0.23, bj: 0.25, bm: 0.40 },
        benchmark: 85,
        maqasidTag: 'Hifz al-Mal & Distributive Equity'
      },
      {
        sdgId: 'sdg-4',
        sdgLabel: 'SDG 4 · Education',
        fullTitleEn: 'SDG 4: Quality Education & Literacy',
        fullTitleId: 'SDG 4: Pendidikan Berkualitas & Literasi',
        weights: { bd: 0.42, bs: 0.24, bj: 0.20, bm: 0.14 },
        benchmark: 85,
        maqasidTag: 'Hifz al-Aql & Epistemic Access'
      },
      {
        sdgId: 'sdg-8',
        sdgLabel: 'SDG 8 · Growth',
        fullTitleEn: 'SDG 8: Decent Work & Ethical Growth',
        fullTitleId: 'SDG 8: Pekerjaan Layak & Ekonomi Etis',
        weights: { bd: 0.10, bs: 0.22, bj: 0.18, bm: 0.50 },
        benchmark: 85,
        maqasidTag: 'Risk-Sharing & Fair Labor'
      },
      {
        sdgId: 'sdg-10',
        sdgLabel: 'SDG 10 · Equality',
        fullTitleEn: 'SDG 10: Reduced Inequalities',
        fullTitleId: 'SDG 10: Pengurangan Kesenjangan Sosial',
        weights: { bd: 0.22, bs: 0.20, bj: 0.43, bm: 0.15 },
        benchmark: 85,
        maqasidTag: 'Al-Ukhuwwah & Civic Inclusion'
      },
      {
        sdgId: 'sdg-13',
        sdgLabel: 'SDG 13 · Climate',
        fullTitleEn: 'SDG 13: Climate & Green Sukuk',
        fullTitleId: 'SDG 13: Aksi Iklim & Sukuk Hijau',
        weights: { bd: 0.16, bs: 0.36, bj: 0.14, bm: 0.34 },
        benchmark: 85,
        maqasidTag: 'Hifz al-Bi’ah & Khalifah'
      },
      {
        sdgId: 'sdg-16',
        sdgLabel: 'SDG 16 · Justice',
        fullTitleEn: 'SDG 16: Peace, Justice & Institutions',
        fullTitleId: 'SDG 16: Perdamaian, Keadilan & Institusi',
        weights: { bd: 0.20, bs: 0.46, bj: 0.22, bm: 0.12 },
        benchmark: 85,
        maqasidTag: 'Al-Adl & Fiduciary Amanah'
      },
      {
        sdgId: 'sdg-17',
        sdgLabel: 'SDG 17 · Partners',
        fullTitleEn: 'SDG 17: Global Partnerships',
        fullTitleId: 'SDG 17: Kemitraan & Dialog Global',
        weights: { bd: 0.44, bs: 0.16, bj: 0.26, bm: 0.14 },
        benchmark: 85,
        maqasidTag: 'Ta’aruf & Global Ta’awun'
      }
    ];

    return specs.map((spec) => {
      const isReviewed = completedLessons.includes(`sdg-${spec.sdgId}`);
      const reviewBoost = isReviewed ? 1.07 : 1.0;

      const cBd = Math.min(48, Math.round(bd * spec.weights.bd * reviewBoost));
      const cBs = Math.min(48, Math.round(bs * spec.weights.bs * reviewBoost));
      const cBj = Math.min(48, Math.round(bj * spec.weights.bj * reviewBoost));
      const cBm = Math.min(48, Math.round(bm * spec.weights.bm * reviewBoost));
      const total = Math.min(100, cBd + cBs + cBj + cBm);

      return {
        sdgId: spec.sdgId,
        sdgLabel: spec.sdgLabel,
        fullTitleEn: spec.fullTitleEn,
        fullTitleId: spec.fullTitleId,
        berdakwah: cBd,
        bersyariah: cBs,
        berjamaah: cBj,
        bermuamalah: cBm,
        totalImpact: total,
        benchmark: spec.benchmark,
        maqasidTag: spec.maqasidTag,
        isReviewed
      };
    });
  }, [pillarProgress, completedLessons]);

  const compositeSdgIndex = Math.round(
    sdgImpactData.reduce((sum, d) => sum + d.totalImpact, 0) / sdgImpactData.length
  );
  const indicatorsOnTrack = sdgImpactData.filter((d) => d.totalImpact >= 80).length;

  const pillarRankings = [
    { name: 'Bersyariah', value: pillarProgress.bersyariah, icon: Scale, color: 'text-teal-700' },
    { name: 'Berdakwah', value: pillarProgress.berdakwah, icon: Compass, color: 'text-emerald-700' },
    { name: 'Bermuamalah', value: pillarProgress.bermuamalah, icon: Coins, color: 'text-amber-700' },
    { name: 'Berjamaah', value: pillarProgress.berjamaah, icon: Users, color: 'text-indigo-700' }
  ].sort((a, b) => b.value - a.value);

  const topPillar = pillarRankings[0];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-6 shadow-xs">
      {/* Header & Chart Type Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
            <Globe2 className="w-4 h-4 text-emerald-600" />
            <span>
              {language === 'en'
                ? '4B Kaffah × Global SDG Impact Analytics'
                : 'Analitik Kontribusi Milestone 4B Kaffah terhadap SDGs'}
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900">
            {language === 'en'
              ? '4B Milestones Contribution to Global Sustainable Development Indicators'
              : 'Kontribusi Pencapaian 4B Kaffah pada Indikator Pembangunan Berkelanjutan (SDGs)'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-3xl">
            {language === 'en'
              ? 'Quantifies how your mastery in Berdakwah, Bersyariah, Berjamaah, and Bermuamalah translates into measurable readiness across 7 UN SDG policy indicators.'
              : 'Memetakan bagaimana milestone Anda di pilar Berdakwah, Bersyariah, Berjamaah, dan Bermuamalah berkontribusi langsung pada 7 indikator strategis SDGs global.'}
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center bg-stone-100 p-1 rounded-lg text-xs self-start lg:self-auto">
          <button
            onClick={() => setChartView('stacked')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer font-medium flex items-center gap-1.5 whitespace-nowrap ${
              chartView === 'stacked'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Stacked Contribution' : 'Kontribusi 4B (Bar)'}</span>
          </button>
          <button
            onClick={() => setChartView('radar')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer font-medium flex items-center gap-1.5 whitespace-nowrap ${
              chartView === 'radar'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <RadarIcon className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'SDG Radar Profile' : 'Profil Radar SDGs'}</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 mb-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
            <span>{language === 'en' ? 'Composite SDG Index' : 'Indeks Dampak SDGs'}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-950">
            {compositeSdgIndex}%
          </div>
          <span className="text-[11px] text-emerald-800">
            {language === 'en' ? 'Weighted 4B alignment' : 'Rata-rata tertimbang 4B'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-amber-600" />
            <span>{language === 'en' ? '4B Milestones Earned' : 'Milestone 4B Diraih'}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-stone-900">
            {earned4bAchievements.length} <span className="text-xs font-normal text-stone-500">/ 5 Badges</span>
          </div>
          <span className="text-[11px] text-stone-500">
            {language === 'en' ? 'Verified Kaffah tokens' : 'Lencana Kaffah terverifikasi'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1 flex items-center gap-1">
            <topPillar.icon className={`w-3.5 h-3.5 ${topPillar.color}`} />
            <span>{language === 'en' ? 'Lead Driver Pillar' : 'Pilar Kontributor Utama'}</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display text-stone-900 truncate">
            {topPillar.name}
          </div>
          <span className="text-[11px] font-mono text-stone-500">
            {topPillar.value}% {language === 'en' ? 'Mastery Score' : 'Penguasaan'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 mb-1 flex items-center gap-1">
            <Globe2 className="w-3.5 h-3.5 text-amber-700" />
            <span>{language === 'en' ? 'SDGs On-Track (≥80%)' : 'Indikator ≥80%'}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-amber-950">
            {indicatorsOnTrack} <span className="text-xs font-normal text-amber-800">/ 7 SDGs</span>
          </div>
          <span className="text-[11px] text-amber-800">
            {language === 'en' ? 'Global Scholar Standard' : 'Standar Cendekiawan Global'}
          </span>
        </div>
      </div>

      {/* Recharts Canvas */}
      <div className="pt-2">
        <div className="h-[360px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartView === 'stacked' ? (
              <BarChart
                data={sdgImpactData}
                margin={{ top: 20, right: 20, bottom: 20, left: 0 }}
              >
                <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="sdgLabel"
                  tick={{ fill: '#44403c', fontSize: 11, fontWeight: 500 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 85, 100]}
                  unit="%"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <Tooltip content={<SdgImpactTooltip language={language} />} />
                <Legend wrapperStyle={{ paddingTop: '14px', fontSize: '11px' }} iconType="circle" />

                <ReferenceLine
                  y={85}
                  stroke="#b45309"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: language === 'en' ? '85% Global SDG Scholar Benchmark' : 'Target Standar 85%',
                    position: 'insideTopRight',
                    fill: '#b45309',
                    fontSize: 10,
                    fontWeight: 600
                  }}
                />

                <Bar
                  dataKey="berdakwah"
                  stackId="sdg"
                  name="Berdakwah (Dialogue & Literacy)"
                  fill="#059669"
                />
                <Bar
                  dataKey="bersyariah"
                  stackId="sdg"
                  name="Bersyariah (Justice & Ecology)"
                  fill="#0d9488"
                />
                <Bar
                  dataKey="berjamaah"
                  stackId="sdg"
                  name="Berjamaah (Communal Inclusion)"
                  fill="#4f46e5"
                />
                <Bar
                  dataKey="bermuamalah"
                  stackId="sdg"
                  name="Bermuamalah (Ethical Economy)"
                  fill="#d97706"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            ) : (
              <RadarChart cx="50%" cy="50%" outerRadius="76%" data={sdgImpactData}>
                <PolarGrid stroke="#e7e5e4" />
                <PolarAngleAxis
                  dataKey="sdgLabel"
                  tick={{ fill: '#44403c', fontSize: 11, fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: '#78716c', fontSize: 10 }}
                />
                <Tooltip content={<SdgImpactTooltip language={language} />} />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }} />
                <Radar
                  name={language === 'en' ? 'Your 4B SDG Impact (%)' : 'Kontribusi 4B Anda (%)'}
                  dataKey="totalImpact"
                  stroke="#059669"
                  fill="#10b981"
                  fillOpacity={0.38}
                  strokeWidth={2.5}
                />
                <Radar
                  name={language === 'en' ? 'Global Scholar Benchmark (85%)' : 'Standar Global (85%)'}
                  dataKey="benchmark"
                  stroke="#d97706"
                  fill="#f59e0b"
                  fillOpacity={0.1}
                  strokeDasharray="4 4"
                  strokeWidth={2}
                />
              </RadarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Live Insight Footer */}
      <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {language === 'en'
              ? 'Live Milestone Coupling: Completing SDG reviews in the matrix above or advancing your 4B pillar modules dynamically elevates each corresponding SDG indicator score.'
              : 'Integrasi Langsung: Menyelesaikan kajian SDGs di atas atau meningkatkan penguasaan modul pilar 4B akan langsung menaikkan skor kontribusi pada grafik ini.'}
          </span>
        </div>
        <span className="font-mono text-[11px] text-emerald-800 whitespace-nowrap bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
          Maqasid × UN 2030
        </span>
      </div>
    </div>
  );
};
