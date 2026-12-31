export type OriaThemeMode = 'light' | 'sepia' | 'dark' | 'amoled';

export type OriaReaderFont =
  | 'lora'
  | 'literata'
  | 'source_serif'
  | 'cormorant'
  | 'plus_jakarta';

export type OriaNavTab = 'home' | 'bible' | 'study' | 'ai' | 'profile';

export type StudyTab =
  | 'search'
  | 'bookmarks'
  | 'highlights'
  | 'notes'
  | 'plans'
  | 'tools'
  | 'world'
  | 'memory'
  | 'insights';

export type AiWorkspaceTab =
  | 'chat'
  | 'modes'
  | 'sermons'
  | 'lessons'
  | 'prayer'
  | 'quizzes';

export type AiLanguage = 'en' | 'sn';

export type AiStudyMode =
  | 'VERSE_STUDY'
  | 'CHAPTER_STUDY'
  | 'BOOK_STUDY'
  | 'CHARACTER_STUDY'
  | 'TOPIC_STUDY'
  | 'COMPARATIVE_STUDY';

export type HighlightColorKey = 'amber' | 'sage' | 'sky' | 'rose' | 'lavender';

export interface CanonicalBookSpec {
  order: number;
  usfmCode: string;
  englishName: string;
  abbreviation: string;
  testament: 'OT' | 'NT';
  category: string;
  expectedChapters: number;
}

export interface TranslationManifest {
  code: string;
  name: string;
  shortName: string;
  language: string;
  languageCode: string;
  description: string;
  publisher: string;
  licenseName: string;
  licenseUrl: string;
  attributionText: string;
  versionLabel: string;
  sourceUrl: string;
  sourceFormat: string;
  downloadSizeBytes: number;
  isDefault?: boolean;
}

export interface BibleBookSummary {
  usfmCode: string;
  name: string;
  englishName: string;
  abbreviation: string;
  order: number;
  testament: 'OT' | 'NT';
  category: string;
  chapterCount: number;
}

export interface BibleVerse {
  id: string;
  translationCode: string;
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  verseLabel: string;
  text: string;
  heading?: string | null;
  isParagraphStart?: boolean;
  isPoetry?: boolean;
  isOmittedInEdition?: boolean;
}

export interface ChapterResponse {
  translationCode: string;
  book: BibleBookSummary;
  chapterNumber: number;
  verses: BibleVerse[];
}

export interface CrossReferenceItem {
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  startVerse: number;
  endVerse?: number | null;
  referenceLabel: string;
  previewText?: string;
}

export interface BookmarkFolder {
  id: string;
  name: string;
  description: string;
  createdAt: number;
}

export interface BookmarkItem {
  id: string;
  verseId: string;
  translationCode: string;
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  endVerseNumber?: number | null;
  bookmarkType: 'VERSE' | 'RANGE' | 'CHAPTER' | 'PASSAGE';
  verseText: string;
  label: string;
  description: string;
  folderId: string | null;
  createdAt: number;
}

export interface FavouriteItem {
  id: string;
  verseId: string;
  translationCode: string;
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  verseText: string;
  createdAt: number;
}

export interface HighlightItem {
  id: string;
  verseId: string;
  translationCode: string;
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  verseText: string;
  colorKey: HighlightColorKey;
  createdAt: number;
}

export interface NoteItem {
  id: string;
  verseId?: string | null;
  translationCode?: string | null;
  usfmCode?: string | null;
  bookName?: string | null;
  chapterNumber?: number | null;
  verseNumber?: number | null;
  noteType: 'VERSE' | 'CHAPTER' | 'GENERAL';
  title: string;
  body: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ReadingHistoryItem {
  id: string;
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  translationCode: string;
  visitedAt: number;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  resultCount: number;
  searchedAt: number;
}

export interface ReadingPlan {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  totalDays: number;
  description: string;
  isActive: boolean;
  isCustom?: boolean;
}

export interface ReadingPlanDay {
  id: string;
  planId: string;
  dayNumber: number;
  title: string;
  bookName: string;
  usfmCode: string;
  chapterNumber: number;
  passageLabel: string;
  reflection: string;
}

export interface DevotionalEntry {
  id: string;
  title: string;
  theme: string;
  bookName: string;
  usfmCode: string;
  chapterNumber: number;
  verseReference: string;
  openingQuote: string;
  reflection: string;
  prayerPrompt: string;
  readMinutes: number;
}

export type MemoryPracticeMode =
  | 'FLASHCARD'
  | 'FIRST_LETTER'
  | 'FILL_BLANK'
  | 'WORD_SCRAMBLE'
  | 'TYPED_RECALL';

export type ReviewRating = 'AGAIN' | 'HARD' | 'GOOD' | 'EASY';

export interface MemoryVerseItem {
  id: string;
  key: string;
  translationCode: string;
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  verseText: string;
  collectionLabel: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
  lastReviewedAt?: number | null;
  lastAccuracy: number;
  masteryLevel: 'LEARNING' | 'REVIEWING' | 'MASTERED';
  totalReviews: number;
  updatedAt: number;
}

export interface OriaSettings {
  themeMode: OriaThemeMode;
  readerFont: OriaReaderFont;
  fontScale: number;
  lineSpacing: number;
  paragraphSpacing: number;
  horizontalMargin: number;
  fullScreenReading: boolean;
  showVerseNumbers: boolean;
  showSectionHeadings: boolean;
  defaultTranslation: string;
  compareTranslation: string;
  userDisplayName: string;
  audioSpeed: number;
  audioPitch: number;
  audioPersonaId: string;
  audioVoiceName: string;
  audioAutoAdvance: boolean;
  audioVerseByVerse: boolean;
  aiLanguage: AiLanguage;
  appLockEnabled: boolean;
  appLockPin: string;
  installedTranslations: string[];
}

export interface AiContextPassage {
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  startVerse: number;
  endVerse?: number | null;
  translationCode: string;
  directText: string;
}

export interface AiMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  passageRef?: string;
  createdAt: number;
}

export interface AiConversationItem {
  id: string;
  title: string;
  language: AiLanguage;
  messages: AiMessageItem[];
  updatedAt: number;
}

export interface SavedSermon {
  id: string;
  title: string;
  mainReference: string;
  content: string;
  createdAt: number;
}

export interface SavedLesson {
  id: string;
  title: string;
  lessonType: string;
  passageRef: string;
  content: string;
  createdAt: number;
}

export interface SavedPrayer {
  id: string;
  title: string;
  topic: string;
  scriptureReference: string;
  prayerBody: string;
  reflectionNote: string;
  createdAt: number;
}

export interface QuizQuestionItem {
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_BLANK';
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  scriptureReference: string;
}

export interface BibleQuizDraft {
  title: string;
  scopeLabel: string;
  difficulty: string;
  questions: QuizQuestionItem[];
}

export interface QuizAttempt {
  id: string;
  title: string;
  score: number;
  total: number;
  difficulty: string;
  completedAt: number;
}

export interface AiLaunchRequest {
  tab: AiWorkspaceTab;
  studyMode?: AiStudyMode;
  prompt?: string;
  passage?: AiContextPassage;
}

export interface NarratorPersona {
  id: string;
  name: string;
  tagline: string;
  description: string;
  pitch: number;
  speechRate: number;
  pauseMultiplier: number;
  previewLine: string;
}

export interface AudioState {
  isSpeaking: boolean;
  isPaused: boolean;
  activeLabel: string | null;
  activeTitle: string;
  activeVerseNumber: number | null;
  activeBookUsfm: string | null;
  activeChapter: number | null;
  queueIndex: number;
  queueSize: number;
  speechRate: number;
  pitch: number;
  activePersonaId: string;
  selectedVoiceName: string;
  availableVoices: SpeechSynthesisVoice[];
  verseByVerseMode: boolean;
  autoAdvanceChapter: boolean;
  sleepTimerMinutes: number;
  sleepRemainingSeconds: number;
  isLocalFilePlayback: boolean;
  localAudioUrl: string | null;
  spokenCharIndex: number;
  spokenCharLength: number;
}
