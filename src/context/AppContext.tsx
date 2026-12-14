import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserProfile, 
  TestType, 
  DeliveryMode, 
  Language, 
  SyncQueueItem, 
  ForumPost,
  PillarId,
  StudyHabitState
} from '../types';
import { INITIAL_FORUM_POSTS } from '../data/forumData';
import { INITIAL_ACHIEVEMENTS } from '../data/achievementsData';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  testType: TestType;
  setTestType: (type: TestType) => void;
  deliveryMode: DeliveryMode;
  setDeliveryMode: (mode: DeliveryMode) => void;
  offlineMode: boolean;
  setOfflineMode: (offline: boolean) => void;
  syncQueue: SyncQueueItem[];
  triggerSmartSync: () => void;
  isSyncing: boolean;
  e2eeEnabled: boolean;
  setE2eeEnabled: (enabled: boolean) => void;
  mfaEnabled: boolean;
  setMfaEnabled: (enabled: boolean) => void;
  userProfile: UserProfile;
  updateTargetBand: (band: number) => void;
  forumPosts: ForumPost[];
  addForumPost: (post: { 
    title: string; 
    content: string; 
    pillar: PillarId | 'general'; 
    tags: string[]; 
    isPeerReview?: boolean;
    isExpertQuestion?: boolean;
    expertCategory?: 'fiqh' | 'ielts_strategy';
    targetMentorName?: string;
  }) => void;
  addCommentToPost: (postId: string, text: string, parentId?: string) => void;
  upvoteComment: (postId: string, commentId: string) => void;
  likePost: (postId: string) => void;
  completedLessons: string[];
  markLessonComplete: (lessonId: string, xpGain: number) => void;
  recordSpeakingAnalysis: (part: string, band: number) => void;
  recordQuizResult: (label: string, xpGain: number, accuracyPct: number) => void;
  readingScore: { score: number; total: number; band: number } | null;
  setReadingScore: (score: { score: number; total: number; band: number }) => void;
  listeningScore: { score: number; total: number; band: number } | null;
  setListeningScore: (score: { score: number; total: number; band: number }) => void;
  savedEssayDraft: string;
  setSavedEssayDraft: (essay: string) => void;
  securityModalOpen: boolean;
  setSecurityModalOpen: (open: boolean) => void;
  syncModalOpen: boolean;
  setSyncModalOpen: (open: boolean) => void;
  habitState: StudyHabitState;
  checkInDailyStreak: () => void;
  toggleHabitItem: (habitId: string) => void;
  updateHabitReminder: (updates: Partial<Pick<StudyHabitState, 'reminderEnabled' | 'reminderTime' | 'reminderPreset' | 'dailyGoalMinutes' | 'focusAnchor'>>) => void;
}

const INITIAL_PROFILE: UserProfile = {
  name: "Dr. Zaid Al-Faruqi",
  email: "tamankuliner.islamicity@gmail.com",
  targetBand: 8.5,
  currentProjectedBand: 7.5,
  testType: "academic",
  preferredMode: "computer",
  isVerified: true,
  verificationBadge: "Verified Student Scholar (Kaffah Tier II)",
  mfaEnabled: true,
  e2eeActive: true,
  dailyStreak: 12,
  xpPoints: 3450,
  levelTitle: "Al-Mutamayyiz (Advanced Scholar)",
  skillScores: {
    listening: 8.0,
    reading: 8.5,
    writing: 7.0,
    speaking: 7.5
  },
  pillarProgress: {
    berdakwah: 85,
    bersyariah: 90,
    berjamaah: 75,
    bermuamalah: 80
  },
  achievements: INITIAL_ACHIEVEMENTS
};

const INITIAL_SYNC_QUEUE: SyncQueueItem[] = [
  {
    id: 'sq-1',
    type: 'draft_essay',
    title: 'Task 2: Civilizational Coexistence Draft v2',
    timestamp: '10 mins ago',
    status: 'synced',
    payloadSummary: '348 words auto-saved and encrypted'
  },
  {
    id: 'sq-2',
    type: 'progress_update',
    title: 'Reading Module: Waqf & Civil Law Assessment',
    timestamp: '1 hour ago',
    status: 'synced',
    payloadSummary: 'Completed 5/5 questions (Band 8.5)'
  }
];

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [testType, setTestType] = useState<TestType>('academic');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('computer');
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>(INITIAL_SYNC_QUEUE);
  const [e2eeEnabled, setE2eeEnabled] = useState<boolean>(true);
  const [mfaEnabled, setMfaEnabled] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>(INITIAL_FORUM_POSTS);
  const [completedLessons, setCompletedLessons] = useState<string[]>(['mod-1', 'mod-2']);
  const [readingScore, setReadingScore] = useState<{ score: number; total: number; band: number } | null>(null);
  const [listeningScore, setListeningScore] = useState<{ score: number; total: number; band: number } | null>(null);
  const [savedEssayDraft, setSavedEssayDraft] = useState<string>('');
  const [securityModalOpen, setSecurityModalOpen] = useState<boolean>(false);
  const [syncModalOpen, setSyncModalOpen] = useState<boolean>(false);

  const DEFAULT_HABIT_STATE: StudyHabitState = {
    checkedInToday: false,
    longestStreak: 18,
    streakFreezesLeft: 1,
    weeklyActivity: [
      { dayEn: 'Mon', dayId: 'Sen', completedCount: 4, active: true },
      { dayEn: 'Tue', dayId: 'Sel', completedCount: 3, active: true },
      { dayEn: 'Wed', dayId: 'Rab', completedCount: 4, active: true },
      { dayEn: 'Thu', dayId: 'Kam', completedCount: 3, active: true },
      { dayEn: 'Fri', dayId: 'Jum', completedCount: 4, active: true },
      { dayEn: 'Sat', dayId: 'Sab', completedCount: 3, active: true },
      { dayEn: 'Sun', dayId: 'Min', completedCount: 2, active: false }
    ],
    dailyGoalMinutes: 60,
    reminderEnabled: true,
    reminderTime: '18:30',
    reminderPreset: 'maghrib',
    focusAnchor: 'balanced',
    habits: [
      {
        id: 'hab-berdakwah',
        pillar: 'berdakwah',
        titleEn: "Berdakwah: Study 1 cross-cultural dialogue passage or forum prompt",
        titleId: "Berdakwah: Pelajari 1 wacana dialog lintas budaya atau diskusi forum",
        durationMinutes: 15,
        completed: true,
        targetTab: 'modules'
      },
      {
        id: 'hab-bersyariah',
        pillar: 'bersyariah',
        titleEn: "Bersyariah: Complete 1 Maqasid Reading diagnostic set",
        titleId: "Bersyariah: Selesaikan 1 set latihan Academic Reading bertema Maqasid",
        durationMinutes: 20,
        completed: true,
        targetTab: 'tests'
      },
      {
        id: 'hab-berjamaah',
        pillar: 'berjamaah',
        titleEn: "Berjamaah: Record 1 IELTS Speaking Cue Card on community unity",
        titleId: "Berjamaah: Rekam 1 latihan IELTS Speaking tentang solidaritas komunal",
        durationMinutes: 15,
        completed: false,
        targetTab: 'speaking'
      },
      {
        id: 'hab-bermuamalah',
        pillar: 'bermuamalah',
        titleEn: "Bermuamalah: Review 10 Vocab SRS cards or Green Sukuk Task 1",
        titleId: "Bermuamalah: Tinjau 10 kartu Vocab SRS atau laporan Green Sukuk Task 1",
        durationMinutes: 15,
        completed: false,
        targetTab: 'vocab'
      }
    ]
  };

  const [habitState, setHabitState] = useState<StudyHabitState>(() => {
    try {
      const saved = localStorage.getItem('islamicity_habit_state');
      if (saved) {
        return JSON.parse(saved) as StudyHabitState;
      }
    } catch {
      // Fallback to default if storage unavailable
    }
    return DEFAULT_HABIT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem('islamicity_habit_state', JSON.stringify(habitState));
    } catch {
      // Ignore storage quota errors
    }
  }, [habitState]);

  // Monitor network status
  useEffect(() => {
    const handleOnline = () => {
      setOfflineMode(false);
      triggerSmartSync();
    };
    const handleOffline = () => {
      setOfflineMode(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const triggerSmartSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setSyncQueue(prev =>
        prev.map(item => ({
          ...item,
          status: 'synced',
          timestamp: 'Just now'
        }))
      );
      setIsSyncing(false);
    }, 1200);
  };

  const updateTargetBand = (band: number) => {
    setUserProfile(prev => ({ ...prev, targetBand: band }));
  };

  const markLessonComplete = (lessonId: string, xpGain: number) => {
    if (!completedLessons.includes(lessonId)) {
      setCompletedLessons(prev => [...prev, lessonId]);
      setUserProfile(prev => ({
        ...prev,
        xpPoints: prev.xpPoints + xpGain,
        currentProjectedBand: Math.min(9.0, +(prev.currentProjectedBand + 0.1).toFixed(1))
      }));

      // Add to sync queue
      const newItem: SyncQueueItem = {
        id: `sq-${Date.now()}`,
        type: 'progress_update',
        title: `Completed Module: ${lessonId}`,
        timestamp: 'Just now',
        status: offlineMode ? 'pending_sync' : 'synced',
        payloadSummary: `Earned +${xpGain} XP`
      };
      setSyncQueue(prev => [newItem, ...prev]);
    }
  };

  const recordSpeakingAnalysis = (part: string, band: number) => {
    const roundedBand = Math.min(9.0, Math.max(4.0, Math.round(band * 2) / 2));
    setUserProfile(prev => {
      const updatedSkills = {
        ...prev.skillScores,
        speaking: roundedBand
      };
      const avgBand =
        (updatedSkills.listening +
          updatedSkills.reading +
          updatedSkills.writing +
          updatedSkills.speaking) /
        4;
      const projected = Math.round(avgBand * 2) / 2;
      return {
        ...prev,
        xpPoints: prev.xpPoints + 60,
        skillScores: updatedSkills,
        currentProjectedBand: projected
      };
    });

    const newItem: SyncQueueItem = {
      id: `sq-${Date.now()}`,
      type: 'progress_update',
      title: `Speaking Lab (${part.toUpperCase()}): Phonetic Band ${roundedBand.toFixed(1)}`,
      timestamp: 'Just now',
      status: offlineMode ? 'pending_sync' : 'synced',
      payloadSummary: 'AI Pronunciation Waveform Analysis (+60 XP)'
    };
    setSyncQueue(prev => [newItem, ...prev]);
  };

  const recordQuizResult = (label: string, xpGain: number, accuracyPct: number) => {
    setUserProfile(prev => ({
      ...prev,
      xpPoints: prev.xpPoints + xpGain,
      currentProjectedBand:
        accuracyPct >= 80
          ? Math.min(9.0, +(prev.currentProjectedBand + 0.1).toFixed(1))
          : prev.currentProjectedBand
    }));

    const newItem: SyncQueueItem = {
      id: `sq-${Date.now()}`,
      type: 'test_submission',
      title: `Timed Vocab Quiz: ${label}`,
      timestamp: 'Just now',
      status: offlineMode ? 'pending_sync' : 'synced',
      payloadSummary: `${accuracyPct}% accuracy (+${xpGain} XP)`
    };
    setSyncQueue(prev => [newItem, ...prev]);
  };

  const checkInDailyStreak = () => {
    if (habitState.checkedInToday) return;
    const newStreak = userProfile.dailyStreak + 1;
    setUserProfile(prev => ({
      ...prev,
      dailyStreak: newStreak,
      xpPoints: prev.xpPoints + 100
    }));
    setHabitState(prev => {
      const updatedWeek = prev.weeklyActivity.map((day, idx) =>
        idx === prev.weeklyActivity.length - 1
          ? { ...day, active: true, completedCount: Math.max(day.completedCount, prev.habits.filter(h => h.completed).length) }
          : day
      );
      return {
        ...prev,
        checkedInToday: true,
        longestStreak: Math.max(prev.longestStreak, newStreak),
        weeklyActivity: updatedWeek
      };
    });
    const syncItem: SyncQueueItem = {
      id: `sq-${Date.now()}`,
      type: 'progress_update',
      title: `Daily Streak Check-In (Day ${newStreak})`,
      timestamp: 'Just now',
      status: offlineMode ? 'pending_sync' : 'synced',
      payloadSummary: 'Earned +100 Daily Consistency XP'
    };
    setSyncQueue(prev => [syncItem, ...prev]);
  };

  const toggleHabitItem = (habitId: string) => {
    let gainedXp = 0;
    setHabitState(prev => {
      const updatedHabits = prev.habits.map(h => {
        if (h.id === habitId) {
          if (!h.completed) gainedXp = 25;
          return { ...h, completed: !h.completed };
        }
        return h;
      });
      const completedTodayCount = updatedHabits.filter(h => h.completed).length;
      const updatedWeek = prev.weeklyActivity.map((day, idx) =>
        idx === prev.weeklyActivity.length - 1
          ? { ...day, completedCount: completedTodayCount, active: completedTodayCount > 0 || prev.checkedInToday }
          : day
      );
      return {
        ...prev,
        habits: updatedHabits,
        weeklyActivity: updatedWeek
      };
    });
    if (gainedXp > 0) {
      setUserProfile(prev => ({
        ...prev,
        xpPoints: prev.xpPoints + gainedXp
      }));
    }
  };

  const updateHabitReminder = (
    updates: Partial<Pick<StudyHabitState, 'reminderEnabled' | 'reminderTime' | 'reminderPreset' | 'dailyGoalMinutes' | 'focusAnchor'>>
  ) => {
    setHabitState(prev => ({ ...prev, ...updates }));
    const syncItem: SyncQueueItem = {
      id: `sq-${Date.now()}`,
      type: 'progress_update',
      title: 'Updated Study Habit Reminder Schedule',
      timestamp: 'Just now',
      status: offlineMode ? 'pending_sync' : 'synced',
      payloadSummary: updates.reminderTime
        ? `Reminder set for ${updates.reminderTime}`
        : 'Study commitment updated'
    };
    setSyncQueue(prev => [syncItem, ...prev]);
  };

  const addForumPost = (post: { 
    title: string; 
    content: string; 
    pillar: PillarId | 'general'; 
    tags: string[]; 
    isPeerReview?: boolean;
    isExpertQuestion?: boolean;
    expertCategory?: 'fiqh' | 'ielts_strategy';
    targetMentorName?: string;
  }) => {
    const randomHash = '0x' + Math.random().toString(16).substring(2, 8) + '...' + Math.random().toString(16).substring(2, 6) + ' (E2EE Signed)';
    const newPost: ForumPost = {
      id: `post-${Date.now()}`,
      authorName: userProfile.name,
      authorRole: 'Student Scholar',
      authorBadgeColor: 'emerald',
      authorAvatar: 'ZA',
      title: post.title,
      content: post.content,
      timestamp: 'Just now',
      pillar: post.pillar,
      tags: post.tags,
      likes: 1,
      likedByMe: true,
      repliesCount: 0,
      isEncrypted: e2eeEnabled,
      e2eeHash: randomHash,
      isPeerReview: post.isPeerReview,
      isExpertQuestion: post.isExpertQuestion,
      expertCategory: post.expertCategory,
      targetMentorName: post.targetMentorName,
      isResolved: false,
      comments: []
    };

    setForumPosts(prev => [newPost, ...prev]);

    // Add to sync queue
    const syncItem: SyncQueueItem = {
      id: `sq-${Date.now()}`,
      type: 'forum_post',
      title: `${post.isExpertQuestion ? 'Expert Question' : 'Forum'}: ${post.title.substring(0, 30)}...`,
      timestamp: 'Just now',
      status: offlineMode ? 'pending_sync' : 'synced',
      payloadSummary: e2eeEnabled ? 'End-to-End Encrypted Payload' : 'Plaintext Post'
    };
    setSyncQueue(prev => [syncItem, ...prev]);
  };

  const addCommentToPost = (postId: string, text: string, parentId?: string) => {
    setForumPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          const newComment = {
            id: `c-${Date.now()}`,
            author: userProfile.name,
            role: 'Student Scholar',
            badgeColor: 'emerald',
            text,
            timestamp: 'Just now',
            upvotes: 0,
            parentId
          };
          return {
            ...p,
            repliesCount: p.repliesCount + 1,
            comments: [...p.comments, newComment]
          };
        }
        return p;
      })
    );
  };

  const upvoteComment = (postId: string, commentId: string) => {
    setForumPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            comments: p.comments.map(c => {
              if (c.id === commentId) {
                const upvoted = c.upvotedByMe;
                return {
                  ...c,
                  upvotes: upvoted ? Math.max(0, c.upvotes - 1) : c.upvotes + 1,
                  upvotedByMe: !upvoted
                };
              }
              return c;
            })
          };
        }
        return p;
      })
    );
  };

  const likePost = (postId: string) => {
    setForumPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          const liked = p.likedByMe;
          return {
            ...p,
            likes: liked ? p.likes - 1 : p.likes + 1,
            likedByMe: !liked
          };
        }
        return p;
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        testType,
        setTestType,
        deliveryMode,
        setDeliveryMode,
        offlineMode,
        setOfflineMode,
        syncQueue,
        triggerSmartSync,
        isSyncing,
        e2eeEnabled,
        setE2eeEnabled,
        mfaEnabled,
        setMfaEnabled,
        userProfile,
        updateTargetBand,
        forumPosts,
        addForumPost,
        addCommentToPost,
        upvoteComment,
        likePost,
        completedLessons,
        markLessonComplete,
        recordSpeakingAnalysis,
        recordQuizResult,
        readingScore,
        setReadingScore,
        listeningScore,
        setListeningScore,
        savedEssayDraft,
        setSavedEssayDraft,
        securityModalOpen,
        setSecurityModalOpen,
        syncModalOpen,
        setSyncModalOpen,
        habitState,
        checkInDailyStreak,
        toggleHabitItem,
        updateHabitReminder
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
