import { PillarId, IeltsSkill } from '../types';

export interface SdgAlignmentItem {
  id: string;
  sdgNumber: number;
  sdgCode: string;
  titleEn: string;
  titleId: string;
  titleAr: string;
  colorClass: string;
  badgeBgClass: string;
  pillar: PillarId;
  maqasidLinkEn: string;
  maqasidLinkId: string;
  maqasidLinkAr: string;
  roleInPlatformEn: string;
  roleInPlatformId: string;
  roleInPlatformAr: string;
  arabicAnchor: string;
  anchorReference: string;
  ieltsTargetSkill: IeltsSkill;
  ieltsPromptEn: string;
  ieltsPromptId: string;
  ieltsPromptAr: string;
  band9StrategyEn: string;
  band9StrategyId: string;
  band9StrategyAr: string;
  keyCollocations: string[];
  targetTab: 'writing' | 'speaking' | 'tests' | 'modules' | 'forum';
}

export const SDGS_KAFFAH_DATA: SdgAlignmentItem[] = [
  {
    id: 'sdg-1',
    sdgNumber: 1,
    sdgCode: 'SDG 1 · No Poverty',
    titleEn: 'Eradicating Poverty via Zakat, Waqf & Distributive Justice',
    titleId: 'Pengentasan Kemiskinan melalui Zakat, Wakaf & Keadilan Distributif',
    titleAr: 'القضاء على الفقر عبر الزكاة والوقف والعدالة التوزيعية',
    colorClass: 'border-rose-300 bg-rose-50/40',
    badgeBgClass: 'bg-rose-600 text-white',
    pillar: 'bermuamalah',
    maqasidLinkEn: 'Hifz al-Mal (Preservation of Wealth & Dignity)',
    maqasidLinkId: 'Hifz al-Mal (Penjagaan Harta & Martabat Kemanusiaan)',
    maqasidLinkAr: 'حفظ المال وصون الكرامة الإنسانية',
    roleInPlatformEn:
      'Transforms Bermuamalah principles from theoretical jurisprudence into internationally recognized socioeconomic policy frameworks for IELTS Task 2 essays and Task 1 macroeconomic reports.',
    roleInPlatformId:
      'Mengubah prinsip Bermuamalah dari kajian fikih teoretis menjadi kerangka kebijakan sosio-ekonomi global yang relevan untuk esai IELTS Writing Task 2 dan laporan data Task 1.',
    roleInPlatformAr:
      'يحوّل مبادئ المعاملات من أطر فقهية نظرية إلى سياسات اقتصادية دولية معترف بها لمقالات وتقارير الآيلتس.',
    arabicAnchor: 'كَيْ لَا يَكُونَ دُولَةً بَيْنَ الْأَغْنِيَاءِ مِنكُمْ',
    anchorReference: 'Surah Al-Hashr (59:7) — Circulation of Wealth',
    ieltsTargetSkill: 'writing',
    ieltsPromptEn:
      'Task 2: Some economists argue that institutional philanthropy and social wealth redistribution are more effective than pure market deregulation in alleviating poverty. Discuss both views and give your opinion.',
    ieltsPromptId:
      'Task 2: Sebagian ekonom berpendapat filantropi kelembagaan dan redistribusi kekayaan lebih efektif daripada deregulasi pasar murni dalam mengentaskan kemiskinan. Diskusikan kedua pandangan dan berikan opini Anda.',
    ieltsPromptAr:
      'المهمة 2: يرى بعض الاقتصاديين أن العمل الخيري المؤسسي وإعادة توزيع الثروة أكثر فعالية من تحرير السوق المجرد للقضاء على الفقر. ناقش الرأيين.',
    band9StrategyEn:
      'Contrast neoclassical trickle-down theory with Islamic distributive instruments (Zakat/Waqf) using formal academic lexis such as "structural poverty", "wealth circulation", and "fiduciary stewardship".',
    band9StrategyId:
      'Bandingkan teori ekonomi konvensional dengan instrumen distribusi Islam (Zakat/Wakaf) menggunakan kosakata akademis seperti "structural poverty" dan "fiduciary stewardship".',
    band9StrategyAr:
      'قارن بين النظريات الاقتصادية التقليدية وأدوات التوزيع الإسلامية (الزكاة والوقف) باستخدام متلازمات لغوية رفيعة.',
    keyCollocations: [
      'distributive equity',
      'structural deprivation',
      'social safety net',
      'fiduciary endowment'
    ],
    targetTab: 'writing'
  },
  {
    id: 'sdg-4',
    sdgNumber: 4,
    sdgCode: 'SDG 4 · Quality Education',
    titleEn: 'Inclusive Lifelong Learning & Cross-Cultural Literacy',
    titleId: 'Pendidikan Berkualitas, Literasi Global & Dialog Lintas Budaya',
    titleAr: 'التعليم الجيد مدى الحياة ومحو الأمية الثقافية العالمية',
    colorClass: 'border-red-300 bg-red-50/40',
    badgeBgClass: 'bg-red-700 text-white',
    pillar: 'berdakwah',
    maqasidLinkEn: 'Hifz al-Aql (Preservation & Empowerment of Intellect)',
    maqasidLinkId: 'Hifz al-Aql (Penjagaan & Pemberdayaan Akal Budi)',
    maqasidLinkAr: 'حفظ العقل وتمكين المعرفة العلمية',
    roleInPlatformEn:
      'Grounds Berdakwah in universal epistemic access—equipping scholars to articulate Islamic civilization contributions in Band 9 Academic English across global universities.',
    roleInPlatformId:
      'Menempatkan Berdakwah pada akses pendidikan universal—membekali cendekiawan agar mampu menyuarakan kontribusi peradaban Islam dalam bahasa Inggris akademis Band 9 di kancah universitas dunia.',
    roleInPlatformAr:
      'يربط الدعوة بالوصول المعرفي الشامل، مما يؤهل الباحثين للتعبير عن إسهامات الحضارة الإسلامية بلغة أكاديمية متقنة في الجامعات العالمية.',
    arabicAnchor: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ۝ عَلَّمَ الْإِنسَانَ مَا لَمْ يَعْلَمْ',
    anchorReference: 'Surah Al-Alaq (96:1–5) — Epistemic Imperative',
    ieltsTargetSkill: 'reading',
    ieltsPromptEn:
      'Academic Reading & Speaking Part 3: How can multilingual academic exchange programs bridge epistemological divides between developing and developed nations?',
    ieltsPromptId:
      'Academic Reading & Speaking Part 3: Bagaimana program pertukaran akademis multibahasa dapat menjembatani kesenjangan epistemologis antara negara berkembang dan negara maju?',
    ieltsPromptAr:
      'القراءة والتحدث القسم 3: كيف يمكن لبرامج التبادل الأكاديمي متعدد اللغات سد الفجوات المعرفية بين الدول؟',
    band9StrategyEn:
      'Anchor arguments in historical precedents (House of Wisdom, medieval Waqf colleges) and modern cross-cultural literacy using nuanced concession clauses.',
    band9StrategyId:
      'Dukung argumen dengan preseden sejarah (Baitul Hikmah, perguruan tinggi wakaf) serta literasi lintas budaya modern dengan klausa konsesi yang halus.',
    band9StrategyAr:
      'ادعم حججك بشواهد تاريخية كبيت الحكمة وأوقاف التعليم باستخدام تراكيب نحوية معقدة.',
    keyCollocations: [
      'epistemic democratization',
      'pedagogical inclusivity',
      'intellectual mobility',
      'cross-cultural literacy'
    ],
    targetTab: 'modules'
  },
  {
    id: 'sdg-8',
    sdgNumber: 8,
    sdgCode: 'SDG 8 · Decent Work & Growth',
    titleEn: 'Ethical Labor, Risk-Sharing Enterprise & Real-Sector Growth',
    titleId: 'Pekerjaan Layak, Ekonomi Bagi Hasil & Pertumbuhan Sektor Riil',
    titleAr: 'العمل اللائق والنمو الاقتصادي القائم على الأصول الحقيقية',
    colorClass: 'border-amber-300 bg-amber-50/40',
    badgeBgClass: 'bg-amber-700 text-white',
    pillar: 'bermuamalah',
    maqasidLinkEn: 'Hifz al-Mal & Al-Adl (Fair Compensation & Contractual Integrity)',
    maqasidLinkId: 'Hifz al-Mal & Al-Adl (Upah Adil & Integritas Akad Kerja)',
    maqasidLinkAr: 'حفظ المال والعدل في الأجور وسلامة العقود',
    roleInPlatformEn:
      'Provides empirical data and policy vocabulary for IELTS Academic Writing Task 1 charts (Green Sukuk vs ESG bonds, SME microfinance trends) and Task 2 employment debates.',
    roleInPlatformId:
      'Menyediakan data empiris dan kosakata kebijakan untuk grafik IELTS Academic Writing Task 1 (tren Green Sukuk vs obligasi ESG, pembiayaan UMKM) serta debat ketenagakerjaan Task 2.',
    roleInPlatformAr:
      'يوفر بيانات تجريبية ومفردات اقتصادية لوصف الرسوم البيانية في المهمة الأولى ومناقشة قضايا العمل في المهمة الثانية.',
    arabicAnchor: 'أَعْطُوا الْأَجِيرَ أَجْرَهُ قَبْلَ أَنْ يَجِفَّ عَرَقُهُ',
    anchorReference: 'Sunan Ibn Majah 2443 — Dignity of Labor',
    ieltsTargetSkill: 'writing',
    ieltsPromptEn:
      'Task 1 & 2: Analyze the trajectory of asset-backed ethical finance compared to speculative credit markets, and evaluate its impact on sustainable youth employment.',
    ieltsPromptId:
      'Task 1 & 2: Analisis tren keuangan etis berbasis aset riil dibandingkan pasar kredit spekulatif, serta evaluasi dampaknya terhadap lapangan kerja berkelanjutan.',
    ieltsPromptAr:
      'المهمة 1 و2: حلل مسار التمويل الأخلاقي المدعوم بأصول مقارنة بأسواق الائتمان، وقيم أثره على التوظيف المستدام.',
    band9StrategyEn:
      'Describe quantitative trends accurately ("surged exponentially", "plateaued marginally") before synthesizing socio-economic causation.',
    band9StrategyId:
      'Deskripsikan tren kuantitatif secara presisi ("surged exponentially", "plateaued marginally") sebelum menyintesis hubungan sebab-akibat ekonomi.',
    band9StrategyAr:
      'صف الاتجاهات الكمية بدقة متناهية ثم اربطها بالتحليل السببي للاقتصاد الحقيقي.',
    keyCollocations: [
      'asset-backed financing',
      'equitable remuneration',
      'macroeconomic resilience',
      'speculative volatility'
    ],
    targetTab: 'writing'
  },
  {
    id: 'sdg-10',
    sdgNumber: 10,
    sdgCode: 'SDG 10 · Reduced Inequalities',
    titleEn: 'Communal Solidarity (Berjamaah) & Social Inclusion',
    titleId: 'Solidaritas Berjamaah, Inklusi Sosial & Pengurangan Kesenjangan',
    titleAr: 'التضامن الجماعي والاندماج الاجتماعي وتقليص أوجه عدم المساواة',
    colorClass: 'border-indigo-300 bg-indigo-50/40',
    badgeBgClass: 'bg-indigo-600 text-white',
    pillar: 'berjamaah',
    maqasidLinkEn: 'Al-Ukhuwwah & Al-Musawah (Egalitarian Solidarity)',
    maqasidLinkId: 'Al-Ukhuwwah & Al-Musawah (Persaudaraan & Kesetaraan Sosial)',
    maqasidLinkAr: 'الأخوة والمساواة الإنسانية والشمول الاجتماعي',
    roleInPlatformEn:
      'Connects Berjamaah values—civic cohesion, egalitarianism, and migrant/minority inclusion—directly to IELTS General Training & Speaking Part 2/3 social community themes.',
    roleInPlatformId:
      'Menghubungkan nilai Berjamaah—kohesi sipil, egalitarianisme, serta inklusi masyarakat—langsung ke tema komunitas sosial IELTS General Training dan Speaking Part 2/3.',
    roleInPlatformAr:
      'يربط قيم الجماعة والتماسك المدني مباشرة بموضوعات الاندماج المجتمعي في اختبار الآيلتس العام وقسم التحدث.',
    arabicAnchor: 'يَا أَيُّهَا النَّاسُ إِنَّا خَلَقْنَاكُم مِّن ذَكَرٍ وَأُنثَىٰ وَجَعَلْنَاكُمْ شُعُوبًا وَقَبَائِلَ لِتَعَارَفُوا',
    anchorReference: 'Surah Al-Hujurat (49:13) — Universal Recognition',
    ieltsTargetSkill: 'speaking',
    ieltsPromptEn:
      'Speaking Part 3: Why do urban societies often struggle with social fragmentation, and how can grassroots community institutions foster deeper civic belonging?',
    ieltsPromptId:
      'Speaking Part 3: Mengapa masyarakat perkotaan kerap mengalami fragmentasi sosial, dan bagaimana lembaga komunitas akar rumput dapat menumbuhkan rasa memiliki?',
    ieltsPromptAr:
      'التحدث القسم 3: لماذا تعاني المجتمعات الحضرية من التفكك الاجتماعي، وكيف تعزز المؤسسات الأهلية الانتماء المدني؟',
    band9StrategyEn:
      'Use vivid sociolinguistic metaphors ("organic social fabric", "reciprocal empathy") and structured 3-step analytical answers (Point -> Reason -> Concrete Civic Example).',
    band9StrategyId:
      'Gunakan metafora sosiolinguistik yang hidup ("organic social fabric", "reciprocal empathy") dan pola jawaban 3 tahap (Poin -> Alasan -> Contoh Sipil Konkret).',
    band9StrategyAr:
      'استخدم تشبيهات اجتماعية بليغة وهيكلة تحليلية ثلاثية واضحة أثناء الإجابة الشفهية.',
    keyCollocations: [
      'social cohesion',
      'grassroots mobilization',
      'egalitarian ethos',
      'mitigate marginalization'
    ],
    targetTab: 'speaking'
  },
  {
    id: 'sdg-13',
    sdgNumber: 13,
    sdgCode: 'SDG 13 · Climate Action',
    titleEn: 'Environmental Stewardship (Khalifah) & Green Sukuk Innovation',
    titleId: 'Amanah Ekologis (Khalifah fil Ard) & Inovasi Sukuk Hijau',
    titleAr: 'الاستخلاف البيئي ومكافحة التغير المناخي عبر الصكوك الخضراء',
    colorClass: 'border-emerald-300 bg-emerald-50/40',
    badgeBgClass: 'bg-emerald-700 text-white',
    pillar: 'bersyariah',
    maqasidLinkEn: 'Hifz al-Bi’ah & Hifz al-Nafs (Ecological Preservation)',
    maqasidLinkId: 'Hifz al-Bi’ah & Hifz al-Nafs (Pelestarian Lingkungan & Jiwa)',
    maqasidLinkAr: 'حفظ البيئة وحفظ النفس ومقاصد العمران',
    roleInPlatformEn:
      'Frames environmental sustainability—the single highest-frequency IELTS Academic Reading & Listening topic—through the Islamic legal mandate against ecological corruption (Fasad).',
    roleInPlatformId:
      'Membingkai isu keberlanjutan iklim—topik paling sering muncul di IELTS Reading & Listening—melalui mandat hukum Islam dalam menjaga keseimbangan ekosistem (Mizan) dan mencegah kerusakan (Fasad).',
    roleInPlatformAr:
      'يصوغ قضايا الاستدامة المناخية—وهي الأكثر وروداً في قراءة واستماع الآيلتس—عبر المنظور الشرعي لمنع الفساد في الأرض.',
    arabicAnchor: 'وَلَا تُفْسِدُوا فِي الْأَرْضِ بَعْدَ إِصْلَاحِهَا',
    anchorReference: 'Surah Al-A’raf (7:56) — Prohibition of Ecological Harm',
    ieltsTargetSkill: 'listening',
    ieltsPromptEn:
      'Listening & Reading Synthesis: How are sovereign Green Sukuk and Waqf-funded solar cooperatives accelerating clean energy transitions in emerging economies?',
    ieltsPromptId:
      'Sintesis Listening & Reading: Bagaimana Green Sukuk negara dan koperasi surya berbasis wakaf mempercepat transisi energi bersih di negara berkembang?',
    ieltsPromptAr:
      'القراءة والاستماع: كيف تسهم الصكوك الخضراء وأوقاف الطاقة الشمسية في تسريع التحول نحو الطاقة النظيفة؟',
    band9StrategyEn:
      'Master environmental policy discourse markers and quantitative causal language ("decarbonization trajectory", "intergenerational stewardship", "anthropogenic impact").',
    band9StrategyId:
      'Kuasai penanda wacana kebijakan iklim serta istilah kausalitas ilmiah ("decarbonization trajectory", "intergenerational stewardship").',
    band9StrategyAr:
      'أتقن المصطلحات البيئية الدقيقة ولغة السببية العلمية المرتبطة بتحول الطاقة.',
    keyCollocations: [
      'intergenerational stewardship',
      'decarbonization imperative',
      'ecological equilibrium',
      'anthropogenic degradation'
    ],
    targetTab: 'tests'
  },
  {
    id: 'sdg-16',
    sdgNumber: 16,
    sdgCode: 'SDG 16 · Peace, Justice & Institutions',
    titleEn: 'Maqasid Governance, Rule of Law & Ethical Institutions',
    titleId: 'Tata Kelola Maqasid, Supremasi Hukum & Institusi Berintegritas',
    titleAr: 'الحوكمة المقاصدية وسيادة القانون وبناء المؤسسات العادلة',
    colorClass: 'border-teal-300 bg-teal-50/40',
    badgeBgClass: 'bg-teal-700 text-white',
    pillar: 'bersyariah',
    maqasidLinkEn: 'Al-Adl & Amanah (Accountable Governance & Civil Justice)',
    maqasidLinkId: 'Al-Adl & Amanah (Keadilan Publik & Akuntabilitas Kelembagaan)',
    maqasidLinkAr: 'العدل والأمانة والحوكمة الرشيدة',
    roleInPlatformEn:
      'Demonstrates how classical Islamic institutional heritage (such as transparent Waqf governance and anti-corruption ethics) enriches modern IELTS legal & civic passages.',
    roleInPlatformId:
      'Menunjukkan bagaimana warisan kelembagaan Islam klasik (seperti tata kelola wakaf transparan dan etika anti-korupsi) memperkaya pemahaman teks hukum & sipil dalam IELTS.',
    roleInPlatformAr:
      'يبرز كيف يثري التراث المؤسسي الإسلامي (كحوكمة الأوقاف الشفافة) النصوص القانونية والمدنية في اختبار الآيلتس.',
    arabicAnchor: 'إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا وَإِذَا حَكَمْتُم بَيْنَ النَّاسِ أَن تَحْكُمُوا بِالْعَدْلِ',
    anchorReference: 'Surah An-Nisa (4:58) — Institutional Trust & Justice',
    ieltsTargetSkill: 'reading',
    ieltsPromptEn:
      'Academic Reading Passage 1 Focus: How have historical trust and endowment laws across civilizations shaped modern fiduciary accountability and non-profit governance?',
    ieltsPromptId:
      'Fokus Academic Reading Passage 1: Bagaimana hukum perwalian dan wakaf historis lintas peradaban membentuk akuntabilitas fidusia dan tata kelola nirlaba modern?',
    ieltsPromptAr:
      'القراءة الأكاديمية 1: كيف أسهمت قوانين الأوقاف والائتمان التاريخية في تشكيل المساءلة المؤسسية الحديثة؟',
    band9StrategyEn:
      'Identify subtle institutional paraphrases in True/False/Not Given questions—distinguishing "irrevocable fiduciary trust" from "revocable private ownership".',
    band9StrategyId:
      'Identifikasi parafrase hukum kelembagaan pada soal True/False/Not Given—bedakan secara cermat antara "irrevocable trust" dan kepemilikan pribadi.',
    band9StrategyAr:
      'التقط إعادة الصياغة الدقيقة للمفاهيم القانونية في أسئلة الصواب والخطأ وغير المذكور.',
    keyCollocations: [
      'fiduciary accountability',
      'institutional integrity',
      'transparent disbursement',
      'rule of law'
    ],
    targetTab: 'tests'
  },
  {
    id: 'sdg-17',
    sdgNumber: 17,
    sdgCode: 'SDG 17 · Partnerships for the Goals',
    titleEn: 'Global Scholarly Dialogue & Inter-Civilizational Cooperation',
    titleId: 'Kemitraan Global, Diplomasi Hikmah & Kolaborasi Lintas Negara',
    titleAr: 'الشراكات العالمية والحوار الحضاري والتعاون الأكاديمي الدولي',
    colorClass: 'border-sky-300 bg-sky-50/40',
    badgeBgClass: 'bg-sky-700 text-white',
    pillar: 'berdakwah',
    maqasidLinkEn: 'Ta’aruf & Ta’awun (Constructive Global Cooperation)',
    maqasidLinkId: 'Ta’aruf & Ta’awun (Saling Mengenal & Sinergi Kebaikan Global)',
    maqasidLinkAr: 'التعارف والتعاون على البر والتقوى عالمياً',
    roleInPlatformEn:
      'Powers the platform’s cross-cultural dialogue mission: connecting English, Indonesian, and Arabic scholars via E2EE forums and verified peer review to co-create global solutions.',
    roleInPlatformId:
      'Menggerakkan misi dialog lintas budaya platform: menghubungkan cendekiawan berbahasa Inggris, Indonesia, dan Arab melalui forum terenkripsi E2EE dan peer review terverifikasi.',
    roleInPlatformAr:
      'يدفع رسالة المنصة في الحوار الحضاري، عبر ربط الباحثين باللغات الإنجليزية والإندونيسية والعربية في منتدى آمن مشفر.',
    arabicAnchor: 'وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ ۖ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ',
    anchorReference: 'Surah Al-Ma’idah (5:2) — Ethical Global Partnership',
    ieltsTargetSkill: 'speaking',
    ieltsPromptEn:
      'Speaking Part 3 & Task 2: What role do international academic networks and cross-cultural translation play in solving transnational crises?',
    ieltsPromptId:
      'Speaking Part 3 & Task 2: Apa peran jejaring akademis internasional dan penerjemahan lintas budaya dalam menyelesaikan krisis lintas negara?',
    ieltsPromptAr:
      'التحدث والمقال: ما دور الشبكات الأكاديمية الدولية والترجمة الثقافية في معالجة الأزمات العابرة للحدود؟',
    band9StrategyEn:
      'Synthesize global governance perspectives with constructive diplomacy ("multilateral synergy", "reciprocal knowledge transfer", "transnational consensus").',
    band9StrategyId:
      'Sintesis perspektif tata kelola global dengan diplomasi konstruktif ("multilateral synergy", "reciprocal knowledge transfer").',
    band9StrategyAr:
      'اجمع بين الرؤية العالمية والدبلوماسية البناءة مستخدماً مصطلحات التعاون متعدد الأطراف.',
    keyCollocations: [
      'multilateral synergy',
      'reciprocal knowledge transfer',
      'transnational consensus',
      'diplomatic reciprocity'
    ],
    targetTab: 'forum'
  }
];
