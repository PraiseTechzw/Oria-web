import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AiConversationItem,
  AiLanguage,
  AiLaunchRequest,
  AiMessageItem,
  AudioState,
  BibleVerse,
  BookmarkFolder,
  BookmarkItem,
  FavouriteItem,
  HighlightColorKey,
  HighlightItem,
  MemoryVerseItem,
  NoteItem,
  OriaNavTab,
  OriaSettings,
  QuizAttempt,
  ReadingHistoryItem,
  ReadingPlan,
  ReadingPlanDay,
  ReviewRating,
  SavedLesson,
  SavedPrayer,
  SavedSermon,
  SearchHistoryItem,
  StudyTab,
} from '../types/oria';
import { BOOKS_BY_USFM, NARRATOR_PERSONAS } from '../data/catalog';
import { SEED_PLAN_DAYS, SEED_PLANS } from '../data/seedPlans';
import { createStarterMemoryVerses, scheduleSm2Review } from './memoryEngine';

const STORAGE_KEY = 'oria_sanctuary_state_v1';

interface PersistedState {
  settings: OriaSettings;
  bookmarks: BookmarkItem[];
  bookmarkFolders: BookmarkFolder[];
  favourites: FavouriteItem[];
  highlights: HighlightItem[];
  notes: NoteItem[];
  readingHistory: ReadingHistoryItem[];
  searchHistory: SearchHistoryItem[];
  plans: ReadingPlan[];
  planDays: ReadingPlanDay[];
  completedPlanDays: Record<string, number[]>;
  memoryVerses: MemoryVerseItem[];
  aiConversations: AiConversationItem[];
  savedSermons: SavedSermon[];
  savedLessons: SavedLesson[];
  savedPrayers: SavedPrayer[];
  quizAttempts: QuizAttempt[];
}

const DEFAULT_SETTINGS: OriaSettings = {
  themeMode: 'light',
  readerFont: 'lora',
  fontScale: 1.0,
  lineSpacing: 1.68,
  paragraphSpacing: 14,
  horizontalMargin: 20,
  fullScreenReading: false,
  showVerseNumbers: true,
  showSectionHeadings: true,
  defaultTranslation: 'KJV',
  compareTranslation: 'WEB',
  userDisplayName: '',
  audioSpeed: 0.94,
  audioPitch: 0.94,
  audioPersonaId: 'warm_storyteller',
  audioVoiceName: '',
  audioAutoAdvance: true,
  audioVerseByVerse: true,
  aiLanguage: 'en',
  appLockEnabled: false,
  appLockPin: '1234',
  installedTranslations: ['KJV', 'ASV', 'WEB', 'SNA', 'NDE'],
};

function createDefaultState(): PersistedState {
  return {
    settings: DEFAULT_SETTINGS,
    bookmarks: [],
    bookmarkFolders: [
      { id: 'folder_promises', name: 'Promises', description: 'Verses of assurance and hope', createdAt: Date.now() },
      { id: 'folder_prayer', name: 'Prayer', description: 'Passages for quiet prayer', createdAt: Date.now() },
    ],
    favourites: [],
    highlights: [],
    notes: [],
    readingHistory: [],
    searchHistory: [],
    plans: SEED_PLANS,
    planDays: SEED_PLAN_DAYS,
    completedPlanDays: {},
    memoryVerses: createStarterMemoryVerses(),
    aiConversations: [],
    savedSermons: [],
    savedLessons: [],
    savedPrayers: [],
    quizAttempts: [],
  };
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return createDefaultState();
  }
}

interface AudioQueueEntry {
  label: string;
  text: string;
  verseNumber: number | null;
  usfmCode?: string;
  chapter?: number;
}

interface OriaContextValue {
  // Navigation
  activeTab: OriaNavTab;
  setActiveTab: (tab: OriaNavTab) => void;
  studyInitialTab: StudyTab;
  setStudyInitialTab: (tab: StudyTab) => void;
  readerTarget: { usfmCode: string; chapterNumber: number; verseNumber?: number | null; nonce: number };
  openBiblePassage: (usfmCode: string, chapterNumber: number, verseNumber?: number | null) => void;
  openStudyTab: (tab: StudyTab) => void;
  pendingAiLaunch: AiLaunchRequest | null;
  launchAi: (req: AiLaunchRequest) => void;
  consumePendingAiLaunch: () => void;

  // Global overlays
  showAudioSheet: boolean;
  setShowAudioSheet: (v: boolean) => void;
  showVoiceSelector: boolean;
  setShowVoiceSelector: (v: boolean) => void;
  showTranslationSheet: boolean;
  setShowTranslationSheet: (v: boolean) => void;

  // Toast notifications
  toastMessage: string | null;
  notify: (msg: string) => void;

  // State & Settings
  settings: OriaSettings;
  updateSettings: (patch: Partial<OriaSettings>) => void;
  cycleThemeMode: () => void;

  // Personal study collections
  bookmarks: BookmarkItem[];
  bookmarkFolders: BookmarkFolder[];
  favourites: FavouriteItem[];
  highlights: HighlightItem[];
  notes: NoteItem[];
  readingHistory: ReadingHistoryItem[];
  searchHistory: SearchHistoryItem[];
  plans: ReadingPlan[];
  planDays: ReadingPlanDay[];
  completedPlanDays: Record<string, number[]>;
  memoryVerses: MemoryVerseItem[];
  aiConversations: AiConversationItem[];
  savedSermons: SavedSermon[];
  savedLessons: SavedLesson[];
  savedPrayers: SavedPrayer[];
  quizAttempts: QuizAttempt[];

  // Actions
  toggleBookmark: (verse: BibleVerse, options?: { label?: string; description?: string; folderId?: string | null; endVerseNumber?: number | null }) => void;
  removeBookmark: (id: string) => void;
  addBookmarkFolder: (name: string, description?: string) => void;
  removeBookmarkFolder: (id: string) => void;
  toggleFavourite: (verse: BibleVerse) => void;
  setHighlight: (verse: BibleVerse, colorKey: HighlightColorKey | null) => void;
  saveNote: (note: Omit<NoteItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  deleteNote: (id: string) => void;
  recordReading: (usfmCode: string, bookName: string, chapterNumber: number, translationCode: string) => void;
  recordSearch: (query: string, resultCount: number) => void;
  removeSearchHistoryItem: (id: string) => void;
  clearSearchHistory: () => void;
  clearReadingHistory: () => void;

  // Plans
  activatePlan: (planId: string) => void;
  togglePlanDay: (planId: string, dayNumber: number) => void;
  createCustomPlan: (title: string, category: string, days: { title: string; usfmCode: string; chapterNumber: number; reflection: string }[]) => void;

  // Memory Verses
  addMemoryVerse: (verse: BibleVerse, collectionLabel?: string) => void;
  reviewMemoryVerse: (id: string, rating: ReviewRating, accuracy?: number) => void;
  removeMemoryVerse: (id: string) => void;

  // AI data CRUD
  upsertAiConversation: (conv: AiConversationItem) => void;
  deleteAiConversation: (id: string) => void;
  clearAllAiHistory: () => void;
  saveSermon: (sermon: Omit<SavedSermon, 'id' | 'createdAt'>) => void;
  deleteSermon: (id: string) => void;
  saveLesson: (lesson: Omit<SavedLesson, 'id' | 'createdAt'>) => void;
  deleteLesson: (id: string) => void;
  savePrayer: (prayer: Omit<SavedPrayer, 'id' | 'createdAt'>) => void;
  deletePrayer: (id: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'completedAt'>) => void;

  // Backup / Reset
  exportBackupJson: () => string;
  importBackupJson: (jsonStr: string) => boolean;
  clearAllPersonalData: () => void;

  // Audio Bible
  audioState: AudioState;
  speakQueue: (title: string, items: AudioQueueEntry[], startIndex?: number, onFinished?: () => void) => void;
  speakSingle: (label: string, title: string, text: string) => void;
  pauseAudio: () => void;
  resumeAudio: () => void;
  stopAudio: () => void;
  skipAudioPrev: () => void;
  skipAudioNext: () => void;
  setAudioRate: (rate: number) => void;
  setAudioPitch: (pitch: number) => void;
  applyPersona: (personaId: string) => void;
  selectAudioVoice: (voiceName: string) => void;
  previewVoice: (voiceName?: string, text?: string) => void;
  setAudioVerseByVerse: (v: boolean) => void;
  setAudioAutoAdvance: (v: boolean) => void;
  setSleepTimer: (minutes: number) => void;
  playLocalAudioFile: (file: File) => void;
  uniqueChaptersRead: number;
}

const OriaContext = createContext<OriaContextValue | null>(null);

const VALID_TABS = new Set<OriaNavTab>(['home', 'bible', 'study', 'ai', 'profile']);
const VALID_STUDY_TABS = new Set<StudyTab>([
  'search', 'bookmarks', 'highlights', 'notes', 'plans', 'tools', 'world', 'memory', 'insights',
]);
const VALID_TRANSLATIONS = new Set(['KJV', 'ASV', 'WEB', 'SNA', 'NDE']);

function readInitialDeepLink(): {
  tab: OriaNavTab;
  studyTab: StudyTab;
  usfmCode: string;
  chapterNumber: number;
  verseNumber: number | null;
  translationCode: string | null;
} {
  const defaults = {
    tab: 'home' as OriaNavTab,
    studyTab: 'search' as StudyTab,
    usfmCode: 'PSA',
    chapterNumber: 23,
    verseNumber: null as number | null,
    translationCode: null as string | null,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const params = new URLSearchParams(window.location.search);
    const rawTab = (params.get('tab') || '').toLowerCase() as OriaNavTab;
    if (VALID_TABS.has(rawTab)) defaults.tab = rawTab;

    const rawStudy = (params.get('s') || '').toLowerCase() as StudyTab;
    if (VALID_STUDY_TABS.has(rawStudy)) {
      defaults.studyTab = rawStudy;
      if (!rawTab) defaults.tab = 'study';
    }

    const rawT = (params.get('t') || '').toUpperCase();
    if (VALID_TRANSLATIONS.has(rawT)) defaults.translationCode = rawT;

    const rawRef = (params.get('ref') || '').toUpperCase().trim();
    if (rawRef) {
      const m = /^([1-3]?[A-Z]{2,3})\.(\d+)(?:\.(\d+))?$/.exec(rawRef);
      if (m && BOOKS_BY_USFM[m[1]]) {
        defaults.usfmCode = m[1];
        defaults.chapterNumber = Math.max(1, parseInt(m[2], 10) || 1);
        defaults.verseNumber = m[3] ? Math.max(1, parseInt(m[3], 10) || 1) : null;
        if (!rawTab) defaults.tab = 'bible';
      }
    }
  } catch {
    // Ignore malformed query string
  }
  return defaults;
}

export const OriaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialLink = useMemo(() => readInitialDeepLink(), []);
  const [state, setState] = useState<PersistedState>(() => {
    const loaded = loadPersistedState();
    if (initialLink.translationCode) {
      return {
        ...loaded,
        settings: { ...loaded.settings, defaultTranslation: initialLink.translationCode },
      };
    }
    return loaded;
  });
  const [activeTab, setActiveTab] = useState<OriaNavTab>(initialLink.tab);
  const [studyInitialTab, setStudyInitialTab] = useState<StudyTab>(initialLink.studyTab);
  const [readerTarget, setReaderTarget] = useState<{ usfmCode: string; chapterNumber: number; verseNumber?: number | null; nonce: number }>({
    usfmCode: initialLink.usfmCode,
    chapterNumber: initialLink.chapterNumber,
    verseNumber: initialLink.verseNumber,
    nonce: 0,
  });
  const [pendingAiLaunch, setPendingAiLaunch] = useState<AiLaunchRequest | null>(null);
  const [showAudioSheet, setShowAudioSheet] = useState(false);
  const [showVoiceSelector, setShowVoiceSelector] = useState(false);
  const [showTranslationSheet, setShowTranslationSheet] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Apply theme attribute, Tailwind dark class, and PWA theme-color on <html>
  useEffect(() => {
    const mode = state.settings.themeMode;
    document.documentElement.setAttribute('data-theme', mode);
    if (mode === 'dark' || mode === 'amoled') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const themeColors: Record<string, string> = {
      light: '#ede8df',
      sepia: '#ede0c8',
      dark: '#1f2227',
      amoled: '#000000',
    };
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', themeColors[mode] || '#ede8df');
  }, [state.settings.themeMode]);

  // Keep document title, canonical link, and shareable URL synced with navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const baseTitle = 'ORIA — Offline Bible Sanctuary & Study App';
    let nextTitle = baseTitle;
    let nextSearch = '';

    if (activeTab === 'bible') {
      const bookName = BOOKS_BY_USFM[readerTarget.usfmCode]?.englishName || readerTarget.usfmCode;
      const vPart = readerTarget.verseNumber ? `:${readerTarget.verseNumber}` : '';
      nextTitle = `${bookName} ${readerTarget.chapterNumber}${vPart} (${state.settings.defaultTranslation}) — ORIA`;
      const refStr = `${readerTarget.usfmCode}.${readerTarget.chapterNumber}${readerTarget.verseNumber ? `.${readerTarget.verseNumber}` : ''}`;
      nextSearch = `?tab=bible&ref=${refStr}&t=${state.settings.defaultTranslation}`;
    } else if (activeTab === 'study') {
      nextTitle = `Bible Study & Reference — ORIA`;
      nextSearch = `?tab=study&s=${studyInitialTab}`;
    } else if (activeTab === 'ai') {
      nextTitle = `AI Bible Studio — ORIA`;
      nextSearch = `?tab=ai`;
    } else if (activeTab === 'profile') {
      nextTitle = `Settings & Offline Library — ORIA`;
      nextSearch = `?tab=profile`;
    }

    document.title = nextTitle;
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}${nextUrl}`;
  }, [activeTab, studyInitialTab, readerTarget.usfmCode, readerTarget.chapterNumber, readerTarget.verseNumber, state.settings.defaultTranslation]);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2800);
  }, []);

  const updateSettings = useCallback((patch: Partial<OriaSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const cycleThemeMode = useCallback(() => {
    const order: OriaSettings['themeMode'][] = ['light', 'sepia', 'dark', 'amoled'];
    setState((prev) => {
      const idx = order.indexOf(prev.settings.themeMode);
      const next = order[(idx + 1) % order.length];
      return { ...prev, settings: { ...prev.settings, themeMode: next } };
    });
  }, []);

  const openBiblePassage = useCallback((usfmCode: string, chapterNumber: number, verseNumber?: number | null) => {
    setReaderTarget({ usfmCode: usfmCode.toUpperCase(), chapterNumber, verseNumber: verseNumber ?? null, nonce: Date.now() });
    setActiveTab('bible');
  }, []);

  const openStudyTab = useCallback((tab: StudyTab) => {
    setStudyInitialTab(tab);
    setActiveTab('study');
  }, []);

  const launchAi = useCallback((req: AiLaunchRequest) => {
    setPendingAiLaunch(req);
    setActiveTab('ai');
  }, []);

  const consumePendingAiLaunch = useCallback(() => {
    setPendingAiLaunch(null);
  }, []);

  // --- CRUD Actions ---
  const toggleBookmark = useCallback(
    (verse: BibleVerse, options?: { label?: string; description?: string; folderId?: string | null; endVerseNumber?: number | null }) => {
      setState((prev) => {
        const exists = prev.bookmarks.find((b) => b.verseId === verse.id);
        if (exists && !options) {
          return { ...prev, bookmarks: prev.bookmarks.filter((b) => b.verseId !== verse.id) };
        }
        const newBm: BookmarkItem = {
          id: exists?.id || `bm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          verseId: verse.id,
          translationCode: verse.translationCode,
          usfmCode: verse.usfmCode,
          bookName: verse.bookName,
          chapterNumber: verse.chapterNumber,
          verseNumber: verse.verseNumber,
          endVerseNumber: options?.endVerseNumber ?? null,
          bookmarkType: options?.endVerseNumber ? 'RANGE' : 'VERSE',
          verseText: verse.text,
          label: options?.label ?? exists?.label ?? '',
          description: options?.description ?? exists?.description ?? '',
          folderId: options?.folderId !== undefined ? options.folderId : exists?.folderId ?? null,
          createdAt: Date.now(),
        };
        const rest = prev.bookmarks.filter((b) => b.verseId !== verse.id);
        return { ...prev, bookmarks: [newBm, ...rest] };
      });
    },
    []
  );

  const removeBookmark = useCallback((id: string) => {
    setState((prev) => ({ ...prev, bookmarks: prev.bookmarks.filter((b) => b.id !== id) }));
  }, []);

  const addBookmarkFolder = useCallback((name: string, description = '') => {
    const clean = name.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      bookmarkFolders: [
        ...prev.bookmarkFolders,
        { id: `folder_${Date.now()}`, name: clean, description: description.trim(), createdAt: Date.now() },
      ],
    }));
  }, []);

  const removeBookmarkFolder = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bookmarkFolders: prev.bookmarkFolders.filter((f) => f.id !== id),
      bookmarks: prev.bookmarks.map((b) => (b.folderId === id ? { ...b, folderId: null } : b)),
    }));
  }, []);

  const toggleFavourite = useCallback((verse: BibleVerse) => {
    setState((prev) => {
      const exists = prev.favourites.some((f) => f.verseId === verse.id);
      if (exists) {
        return { ...prev, favourites: prev.favourites.filter((f) => f.verseId !== verse.id) };
      }
      const item: FavouriteItem = {
        id: `fav_${Date.now()}`,
        verseId: verse.id,
        translationCode: verse.translationCode,
        usfmCode: verse.usfmCode,
        bookName: verse.bookName,
        chapterNumber: verse.chapterNumber,
        verseNumber: verse.verseNumber,
        verseText: verse.text,
        createdAt: Date.now(),
      };
      return { ...prev, favourites: [item, ...prev.favourites] };
    });
  }, []);

  const setHighlight = useCallback((verse: BibleVerse, colorKey: HighlightColorKey | null) => {
    setState((prev) => {
      const filtered = prev.highlights.filter((h) => h.verseId !== verse.id);
      if (!colorKey) return { ...prev, highlights: filtered };
      const item: HighlightItem = {
        id: `hl_${Date.now()}`,
        verseId: verse.id,
        translationCode: verse.translationCode,
        usfmCode: verse.usfmCode,
        bookName: verse.bookName,
        chapterNumber: verse.chapterNumber,
        verseNumber: verse.verseNumber,
        verseText: verse.text,
        colorKey,
        createdAt: Date.now(),
      };
      return { ...prev, highlights: [item, ...filtered] };
    });
  }, []);

  const saveNote = useCallback((note: Omit<NoteItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const now = Date.now();
    setState((prev) => {
      if (note.id) {
        return {
          ...prev,
          notes: prev.notes.map((n) => (n.id === note.id ? { ...n, ...note, updatedAt: now } : n)),
        };
      }
      const created: NoteItem = {
        ...note,
        id: `note_${now}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      return { ...prev, notes: [created, ...prev.notes] };
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  }, []);

  const recordReading = useCallback((usfmCode: string, bookName: string, chapterNumber: number, translationCode: string) => {
    setState((prev) => {
      const top = prev.readingHistory[0];
      if (top && top.usfmCode === usfmCode && top.chapterNumber === chapterNumber && top.translationCode === translationCode) {
        return prev;
      }
      const item: ReadingHistoryItem = {
        id: `rh_${Date.now()}`,
        usfmCode,
        bookName,
        chapterNumber,
        verseNumber: 1,
        translationCode,
        visitedAt: Date.now(),
      };
      return { ...prev, readingHistory: [item, ...prev.readingHistory].slice(0, 100) };
    });
  }, []);

  const recordSearch = useCallback((query: string, resultCount: number) => {
    const clean = query.trim();
    if (!clean) return;
    setState((prev) => {
      const rest = prev.searchHistory.filter((s) => s.query.toLowerCase() !== clean.toLowerCase());
      return {
        ...prev,
        searchHistory: [{ id: `sh_${Date.now()}`, query: clean, resultCount, searchedAt: Date.now() }, ...rest].slice(0, 16),
      };
    });
  }, []);

  const removeSearchHistoryItem = useCallback((id: string) => {
    setState((prev) => ({ ...prev, searchHistory: prev.searchHistory.filter((s) => s.id !== id) }));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setState((prev) => ({ ...prev, searchHistory: [] }));
  }, []);

  const clearReadingHistory = useCallback(() => {
    setState((prev) => ({ ...prev, readingHistory: [] }));
  }, []);

  // Plans
  const activatePlan = useCallback((planId: string) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => ({ ...p, isActive: p.id === planId })),
    }));
  }, []);

  const togglePlanDay = useCallback((planId: string, dayNumber: number) => {
    setState((prev) => {
      const list = prev.completedPlanDays[planId] || [];
      const exists = list.includes(dayNumber);
      const next = exists ? list.filter((d) => d !== dayNumber) : [...list, dayNumber].sort((a, b) => a - b);
      return { ...prev, completedPlanDays: { ...prev.completedPlanDays, [planId]: next } };
    });
  }, []);

  const createCustomPlan = useCallback(
    (title: string, category: string, days: { title: string; usfmCode: string; chapterNumber: number; reflection: string }[]) => {
      const id = `plan_custom_${Date.now()}`;
      const plan: ReadingPlan = {
        id,
        title: title.trim() || 'Custom Reading Plan',
        subtitle: 'Personal Scripture rhythm',
        category: category || 'Personal',
        totalDays: days.length,
        description: `Custom ${days.length}-day reading journey created in ORIA.`,
        isActive: true,
        isCustom: true,
      };
      const newDays: ReadingPlanDay[] = days.map((d, i) => {
        const bookName = BOOKS_BY_USFM[d.usfmCode]?.englishName || d.usfmCode;
        return {
          id: `${id}_${i + 1}`,
          planId: id,
          dayNumber: i + 1,
          title: d.title || `Day ${i + 1}`,
          bookName,
          usfmCode: d.usfmCode,
          chapterNumber: d.chapterNumber,
          passageLabel: `${bookName} ${d.chapterNumber}`,
          reflection: d.reflection || 'Pause and listen carefully as you read.',
        };
      });
      setState((prev) => ({
        ...prev,
        plans: [plan, ...prev.plans.map((p) => ({ ...p, isActive: false }))],
        planDays: [...prev.planDays, ...newDays],
      }));
    },
    []
  );

  // Memory
  const addMemoryVerse = useCallback((verse: BibleVerse, collectionLabel = 'Saved Verses') => {
    setState((prev) => {
      const key = `${verse.translationCode}_${verse.usfmCode}_${verse.chapterNumber}_${verse.verseNumber}`;
      if (prev.memoryVerses.some((m) => m.key === key)) return prev;
      const now = Date.now();
      const item: MemoryVerseItem = {
        id: `mem_${now}`,
        key,
        translationCode: verse.translationCode,
        usfmCode: verse.usfmCode,
        bookName: verse.bookName,
        chapterNumber: verse.chapterNumber,
        verseNumber: verse.verseNumber,
        verseText: verse.text,
        collectionLabel,
        easeFactor: 2.5,
        intervalDays: 0,
        repetitions: 0,
        nextReviewAt: now - 1000,
        lastReviewedAt: null,
        lastAccuracy: 0,
        masteryLevel: 'LEARNING',
        totalReviews: 0,
        updatedAt: now,
      };
      return { ...prev, memoryVerses: [item, ...prev.memoryVerses] };
    });
  }, []);

  const reviewMemoryVerse = useCallback((id: string, rating: ReviewRating, accuracy?: number) => {
    setState((prev) => ({
      ...prev,
      memoryVerses: prev.memoryVerses.map((m) => (m.id === id ? scheduleSm2Review(m, rating, accuracy) : m)),
    }));
  }, []);

  const removeMemoryVerse = useCallback((id: string) => {
    setState((prev) => ({ ...prev, memoryVerses: prev.memoryVerses.filter((m) => m.id !== id) }));
  }, []);

  // AI CRUD
  const upsertAiConversation = useCallback((conv: AiConversationItem) => {
    setState((prev) => {
      const rest = prev.aiConversations.filter((c) => c.id !== conv.id);
      return { ...prev, aiConversations: [conv, ...rest].slice(0, 30) };
    });
  }, []);

  const deleteAiConversation = useCallback((id: string) => {
    setState((prev) => ({ ...prev, aiConversations: prev.aiConversations.filter((c) => c.id !== id) }));
  }, []);

  const clearAllAiHistory = useCallback(() => {
    setState((prev) => ({ ...prev, aiConversations: [] }));
  }, []);

  const saveSermon = useCallback((sermon: Omit<SavedSermon, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      savedSermons: [{ ...sermon, id: `sermon_${Date.now()}`, createdAt: Date.now() }, ...prev.savedSermons],
    }));
  }, []);

  const deleteSermon = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedSermons: prev.savedSermons.filter((s) => s.id !== id) }));
  }, []);

  const saveLesson = useCallback((lesson: Omit<SavedLesson, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      savedLessons: [{ ...lesson, id: `lesson_${Date.now()}`, createdAt: Date.now() }, ...prev.savedLessons],
    }));
  }, []);

  const deleteLesson = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedLessons: prev.savedLessons.filter((l) => l.id !== id) }));
  }, []);

  const savePrayer = useCallback((prayer: Omit<SavedPrayer, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      savedPrayers: [{ ...prayer, id: `prayer_${Date.now()}`, createdAt: Date.now() }, ...prev.savedPrayers],
    }));
  }, []);

  const deletePrayer = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedPrayers: prev.savedPrayers.filter((p) => p.id !== id) }));
  }, []);

  const recordQuizAttempt = useCallback((attempt: Omit<QuizAttempt, 'id' | 'completedAt'>) => {
    setState((prev) => ({
      ...prev,
      quizAttempts: [{ ...attempt, id: `quiz_${Date.now()}`, completedAt: Date.now() }, ...prev.quizAttempts].slice(0, 40),
    }));
  }, []);

  // Backup / Reset
  const exportBackupJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importBackupJson = useCallback((jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr) as Partial<PersistedState>;
      const defaults = createDefaultState();
      setState({
        ...defaults,
        ...parsed,
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const clearAllPersonalData = useCallback(() => {
    const keptSettings = state.settings;
    setState({ ...createDefaultState(), settings: keptSettings });
  }, [state.settings]);

  // --- AUDIO BIBLE (Web Speech API + Local Audio File) ---
  const [audioState, setAudioState] = useState<AudioState>(() => ({
    isSpeaking: false,
    isPaused: false,
    activeLabel: null,
    activeTitle: '',
    activeVerseNumber: null,
    activeBookUsfm: null,
    activeChapter: null,
    queueIndex: 0,
    queueSize: 0,
    speechRate: state.settings.audioSpeed,
    pitch: state.settings.audioPitch,
    activePersonaId: state.settings.audioPersonaId,
    selectedVoiceName: state.settings.audioVoiceName,
    availableVoices: [],
    verseByVerseMode: state.settings.audioVerseByVerse,
    autoAdvanceChapter: state.settings.audioAutoAdvance,
    sleepTimerMinutes: 0,
    sleepRemainingSeconds: 0,
    isLocalFilePlayback: false,
    localAudioUrl: null,
    spokenCharIndex: -1,
    spokenCharLength: 0,
  }));

  const queueRef = useRef<AudioQueueEntry[]>([]);
  const cursorRef = useRef<number>(0);
  const onFinishedRef = useRef<(() => void) | null>(null);
  const localAudioRef = useRef<HTMLAudioElement | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const audioConfigRef = useRef({
    rate: state.settings.audioSpeed,
    pitch: state.settings.audioPitch,
    voiceName: state.settings.audioVoiceName,
    autoAdvance: state.settings.audioAutoAdvance,
  });

  useEffect(() => {
    audioConfigRef.current = {
      rate: audioState.speechRate,
      pitch: audioState.pitch,
      voiceName: audioState.selectedVoiceName,
      autoAdvance: audioState.autoAdvanceChapter,
    };
  }, [audioState.speechRate, audioState.pitch, audioState.selectedVoiceName, audioState.autoAdvanceChapter]);

  // Load browser speech voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setAudioState((prev) => ({
          ...prev,
          availableVoices: voices,
          selectedVoiceName: prev.selectedVoiceName || voices.find((v) => v.lang.startsWith('en'))?.name || voices[0].name,
        }));
      }
    };
    refresh();
    window.speechSynthesis.onvoiceschanged = refresh;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const stopAudio = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (localAudioRef.current) {
      localAudioRef.current.pause();
      localAudioRef.current = null;
    }
    if (sleepTimerRef.current) {
      window.clearInterval(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    queueRef.current = [];
    cursorRef.current = 0;
    onFinishedRef.current = null;
    setAudioState((prev) => ({
      ...prev,
      isSpeaking: false,
      isPaused: false,
      activeLabel: null,
      activeTitle: '',
      activeVerseNumber: null,
      activeBookUsfm: null,
      activeChapter: null,
      queueIndex: 0,
      queueSize: 0,
      isLocalFilePlayback: false,
      localAudioUrl: null,
      spokenCharIndex: -1,
      spokenCharLength: 0,
      sleepTimerMinutes: 0,
      sleepRemainingSeconds: 0,
    }));
  }, []);

  const speakCurrentItem = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      notify('Speech synthesis is not supported in this browser.');
      return;
    }
    const item = queueRef.current[cursorRef.current];
    if (!item) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(item.text);
    const { rate, pitch, voiceName } = audioConfigRef.current;
    utter.rate = rate;
    utter.pitch = pitch;
    const voices = window.speechSynthesis.getVoices();
    const selected = voices.find((v) => v.name === voiceName);
    if (selected) utter.voice = selected;

    setAudioState((prev) => ({
      ...prev,
      isSpeaking: true,
      isPaused: false,
      activeLabel: item.label,
      activeVerseNumber: item.verseNumber,
      activeBookUsfm: item.usfmCode || prev.activeBookUsfm,
      activeChapter: item.chapter ?? prev.activeChapter,
      queueIndex: cursorRef.current,
      queueSize: queueRef.current.length,
      spokenCharIndex: -1,
      spokenCharLength: 0,
    }));

    utter.onboundary = (event) => {
      if (event.name === 'word') {
        setAudioState((prev) => ({
          ...prev,
          spokenCharIndex: event.charIndex,
          spokenCharLength: event.charLength || 6,
        }));
      }
    };

    utter.onend = () => {
      if (cursorRef.current + 1 < queueRef.current.length) {
        cursorRef.current += 1;
        speakCurrentItem();
      } else {
        const cb = onFinishedRef.current;
        const shouldAdvance = audioConfigRef.current.autoAdvance && Boolean(cb);
        setAudioState((prev) => ({
          ...prev,
          isSpeaking: false,
          isPaused: false,
          activeLabel: null,
          activeVerseNumber: null,
          spokenCharIndex: -1,
          spokenCharLength: 0,
        }));
        if (shouldAdvance && cb) cb();
      }
    };

    utter.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      setAudioState((prev) => ({ ...prev, isSpeaking: false, isPaused: false }));
    };

    window.speechSynthesis.speak(utter);
  }, [notify]);

  const speakQueue = useCallback(
    (title: string, items: AudioQueueEntry[], startIndex = 0, onFinished?: () => void) => {
      if (items.length === 0) return;
      if (localAudioRef.current) {
        localAudioRef.current.pause();
        localAudioRef.current = null;
      }
      queueRef.current = items;
      cursorRef.current = Math.max(0, Math.min(startIndex, items.length - 1));
      onFinishedRef.current = onFinished || null;
      setAudioState((prev) => ({
        ...prev,
        activeTitle: title,
        isLocalFilePlayback: false,
        queueSize: items.length,
        queueIndex: cursorRef.current,
      }));
      speakCurrentItem();
    },
    [speakCurrentItem]
  );

  const speakSingle = useCallback(
    (label: string, title: string, text: string) => {
      speakQueue(title, [{ label, text, verseNumber: null }], 0);
    },
    [speakQueue]
  );

  const pauseAudio = useCallback(() => {
    if (localAudioRef.current) {
      localAudioRef.current.pause();
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioState((prev) => ({ ...prev, isSpeaking: false, isPaused: true, spokenCharIndex: -1, spokenCharLength: 0 }));
  }, []);

  const resumeAudio = useCallback(() => {
    if (localAudioRef.current) {
      localAudioRef.current.play();
      setAudioState((prev) => ({ ...prev, isSpeaking: true, isPaused: false }));
      return;
    }
    if (queueRef.current.length > 0) speakCurrentItem();
  }, [speakCurrentItem]);

  const skipAudioPrev = useCallback(() => {
    if (queueRef.current.length === 0) return;
    if (cursorRef.current > 0) {
      cursorRef.current -= 1;
      speakCurrentItem();
    }
  }, [speakCurrentItem]);

  const skipAudioNext = useCallback(() => {
    if (queueRef.current.length === 0) return;
    if (cursorRef.current + 1 < queueRef.current.length) {
      cursorRef.current += 1;
      speakCurrentItem();
    }
  }, [speakCurrentItem]);

  const setAudioRate = useCallback((rate: number) => {
    const clamped = Math.min(1.8, Math.max(0.6, Number(rate.toFixed(2))));
    if (localAudioRef.current) localAudioRef.current.playbackRate = clamped;
    setAudioState((prev) => ({ ...prev, speechRate: clamped, activePersonaId: 'custom' }));
    updateSettings({ audioSpeed: clamped, audioPersonaId: 'custom' });
  }, [updateSettings]);

  const setAudioPitch = useCallback((pitch: number) => {
    const clamped = Math.min(1.35, Math.max(0.7, Number(pitch.toFixed(2))));
    setAudioState((prev) => ({ ...prev, pitch: clamped, activePersonaId: 'custom' }));
    updateSettings({ audioPitch: clamped, audioPersonaId: 'custom' });
  }, [updateSettings]);

  const applyPersona = useCallback(
    (personaId: string) => {
      const p = NARRATOR_PERSONAS.find((x) => x.id === personaId);
      if (!p) return;
      setAudioState((prev) => ({ ...prev, pitch: p.pitch, speechRate: p.speechRate, activePersonaId: p.id }));
      updateSettings({ audioPitch: p.pitch, audioSpeed: p.speechRate, audioPersonaId: p.id });
    },
    [updateSettings]
  );

  const selectAudioVoice = useCallback(
    (voiceName: string) => {
      setAudioState((prev) => ({ ...prev, selectedVoiceName: voiceName }));
      updateSettings({ audioVoiceName: voiceName });
    },
    [updateSettings]
  );

  const previewVoice = useCallback(
    (voiceName?: string, customText?: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const persona = NARRATOR_PERSONAS.find((p) => p.id === audioState.activePersonaId);
      const utter = new SpeechSynthesisUtterance(
        customText || persona?.previewLine || 'The Lord is my shepherd; I shall not want.'
      );
      utter.rate = audioState.speechRate;
      utter.pitch = audioState.pitch;
      const targetName = voiceName || audioState.selectedVoiceName;
      const voice = window.speechSynthesis.getVoices().find((v) => v.name === targetName);
      if (voice) utter.voice = voice;
      window.speechSynthesis.speak(utter);
    },
    [audioState.activePersonaId, audioState.pitch, audioState.selectedVoiceName, audioState.speechRate]
  );

  const setAudioVerseByVerse = useCallback((v: boolean) => {
    setAudioState((prev) => ({ ...prev, verseByVerseMode: v }));
    updateSettings({ audioVerseByVerse: v });
  }, [updateSettings]);

  const setAudioAutoAdvance = useCallback((v: boolean) => {
    setAudioState((prev) => ({ ...prev, autoAdvanceChapter: v }));
    updateSettings({ audioAutoAdvance: v });
  }, [updateSettings]);

  const setSleepTimer = useCallback((minutes: number) => {
    if (sleepTimerRef.current) {
      window.clearInterval(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    if (minutes <= 0) {
      setAudioState((prev) => ({ ...prev, sleepTimerMinutes: 0, sleepRemainingSeconds: 0 }));
      return;
    }
    let remaining = minutes * 60;
    setAudioState((prev) => ({ ...prev, sleepTimerMinutes: minutes, sleepRemainingSeconds: remaining }));
    sleepTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        stopAudio();
        notify('Sleep timer finished — audio stopped.');
      } else {
        setAudioState((prev) => ({ ...prev, sleepRemainingSeconds: remaining }));
      }
    }, 1000);
  }, [notify, stopAudio]);

  const playLocalAudioFile = useCallback((file: File) => {
    stopAudio();
    const url = URL.createObjectURL(file);
    const el = new Audio(url);
    el.playbackRate = audioConfigRef.current.rate;
    el.onended = () => stopAudio();
    localAudioRef.current = el;
    el.play().catch(() => notify('Could not play that audio file.'));
    setAudioState((prev) => ({
      ...prev,
      isSpeaking: true,
      isPaused: false,
      isLocalFilePlayback: true,
      localAudioUrl: url,
      activeTitle: file.name.replace(/\.[^.]+$/, ''),
      activeLabel: `LOCAL_${file.name}`,
      activeVerseNumber: null,
      queueIndex: 0,
      queueSize: 1,
    }));
  }, [notify, stopAudio]);

  const uniqueChaptersRead = useMemo(() => {
    const set = new Set(state.readingHistory.map((h) => `${h.usfmCode}_${h.chapterNumber}`));
    return set.size;
  }, [state.readingHistory]);

  const value: OriaContextValue = {
    activeTab,
    setActiveTab,
    studyInitialTab,
    setStudyInitialTab,
    readerTarget,
    openBiblePassage,
    openStudyTab,
    pendingAiLaunch,
    launchAi,
    consumePendingAiLaunch,
    showAudioSheet,
    setShowAudioSheet,
    showVoiceSelector,
    setShowVoiceSelector,
    showTranslationSheet,
    setShowTranslationSheet,
    toastMessage,
    notify,
    settings: state.settings,
    updateSettings,
    cycleThemeMode,
    bookmarks: state.bookmarks,
    bookmarkFolders: state.bookmarkFolders,
    favourites: state.favourites,
    highlights: state.highlights,
    notes: state.notes,
    readingHistory: state.readingHistory,
    searchHistory: state.searchHistory,
    plans: state.plans,
    planDays: state.planDays,
    completedPlanDays: state.completedPlanDays,
    memoryVerses: state.memoryVerses,
    aiConversations: state.aiConversations,
    savedSermons: state.savedSermons,
    savedLessons: state.savedLessons,
    savedPrayers: state.savedPrayers,
    quizAttempts: state.quizAttempts,
    toggleBookmark,
    removeBookmark,
    addBookmarkFolder,
    removeBookmarkFolder,
    toggleFavourite,
    setHighlight,
    saveNote,
    deleteNote,
    recordReading,
    recordSearch,
    removeSearchHistoryItem,
    clearSearchHistory,
    clearReadingHistory,
    activatePlan,
    togglePlanDay,
    createCustomPlan,
    addMemoryVerse,
    reviewMemoryVerse,
    removeMemoryVerse,
    upsertAiConversation,
    deleteAiConversation,
    clearAllAiHistory,
    saveSermon,
    deleteSermon,
    saveLesson,
    deleteLesson,
    savePrayer,
    deletePrayer,
    recordQuizAttempt,
    exportBackupJson,
    importBackupJson,
    clearAllPersonalData,
    audioState,
    speakQueue,
    speakSingle,
    pauseAudio,
    resumeAudio,
    stopAudio,
    skipAudioPrev,
    skipAudioNext,
    setAudioRate,
    setAudioPitch,
    applyPersona,
    selectAudioVoice,
    previewVoice,
    setAudioVerseByVerse,
    setAudioAutoAdvance,
    setSleepTimer,
    playLocalAudioFile,
    uniqueChaptersRead,
  };

  return <OriaContext.Provider value={value}>{children}</OriaContext.Provider>;
};

export function useOria() {
  const ctx = useContext(OriaContext);
  if (!ctx) throw new Error('useOria must be used within OriaProvider');
  return ctx;
}

export type { AiMessageItem };
