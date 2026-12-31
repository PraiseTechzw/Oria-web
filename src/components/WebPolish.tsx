import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CloudOff,
  Download,
  HardDrive,
  Home,
  Moon,
  Search,
  Share,
  Sparkles,
  Sun,
  User,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import { CANONICAL_BOOKS, parseReferenceInput, TRANSLATIONS } from '../data/catalog';
import { NeumorphicButton, NeumorphicIconButton, NeumorphicSheet } from './Neumorphic';

export const PWAInstallButton: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <NeumorphicButton
        variant="primary"
        size="sm"
        onClick={install}
        className={className}
      >
        <Download className="w-3.5 h-3.5" />
        {compact ? 'Install' : 'Install App'}
      </NeumorphicButton>
    );
  }

  if (isIOS) {
    return (
      <>
        <NeumorphicButton
          variant="secondary"
          size="sm"
          onClick={() => setShowIOSGuide(true)}
          className={className}
        >
          <Share className="w-3.5 h-3.5" />
          {compact ? 'Install' : 'Add to Home'}
        </NeumorphicButton>
        <NeumorphicSheet
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="Install ORIA on iPhone / iPad"
          subtitle="Use ORIA fullscreen & offline anytime"
          maxWidthClass="max-w-sm"
        >
          <div className="space-y-4 text-[14px] leading-relaxed text-[var(--oria-text-secondary)]">
            <p>
              1. Tap the <strong className="text-[var(--oria-text-primary)]">Share</strong> button in your Safari toolbar.
            </p>
            <p>
              2. Scroll down and tap{' '}
              <strong className="text-[var(--oria-text-primary)]">Add to Home Screen</strong>.
            </p>
            <p>
              3. Open ORIA from your home screen for a fast, distraction-free offline sanctuary.
            </p>
            <NeumorphicButton variant="primary" className="w-full" onClick={() => setShowIOSGuide(false)}>
              Got it
            </NeumorphicButton>
          </div>
        </NeumorphicSheet>
      </>
    );
  }

  return null;
};

export const OfflineStatusBanner: React.FC<{ installedCount: number }> = ({ installedCount }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 px-4 max-w-md w-full flex justify-center pointer-events-none">
      <div className="animate-oria-fade oria-raised-lg rounded-full border border-[var(--oria-warning)]/45 px-4 py-2 flex items-center gap-2 text-[12.5px] font-semibold text-[var(--oria-text-primary)]">
        <WifiOff className="w-3.5 h-3.5 text-[var(--oria-warning)] shrink-0" />
        <span className="truncate">
          Offline Mode · {installedCount > 0 ? `${installedCount} Bible${installedCount > 1 ? 's' : ''} ready` : 'Cached chapters active'}
        </span>
      </div>
    </div>
  );
};

const TAB_TITLES: Record<string, string> = {
  home: 'Home Sanctuary',
  bible: 'Bible Reader',
  study: 'Study Studio',
  ai: 'AI Bible Studio',
  profile: 'Profile & Settings',
};

const STUDY_LABELS: Record<string, string> = {
  search: 'Search',
  bookmarks: 'Bookmarks',
  highlights: 'Highlights',
  notes: 'Notes',
  plans: 'Reading Plans',
  tools: 'Reference',
  world: 'Biblical World',
  memory: 'Memory Verses',
  insights: 'Insights',
};

export const DesktopTopBar: React.FC<{
  onOpenCommandPalette: () => void;
  installedCount: number;
  totalCount: number;
}> = ({ onOpenCommandPalette, installedCount, totalCount }) => {
  const { settings, cycleThemeMode, setShowTranslationSheet, activeTab, studyInitialTab, readerTarget } = useOria();
  const isOnline = useOnlineStatus();
  const isDark = settings.themeMode === 'dark' || settings.themeMode === 'amoled';

  if (activeTab === 'bible' && settings.fullScreenReading) return null;

  const sectionTitle = TAB_TITLES[activeTab] || 'Sanctuary';
  const currentBook =
    activeTab === 'bible'
      ? CANONICAL_BOOKS.find((b) => b.usfmCode === readerTarget.usfmCode)?.englishName || readerTarget.usfmCode
      : null;

  return (
    <header className="hidden lg:flex sticky top-0 z-20 h-[64px] items-center px-6 lg:px-10 bg-[var(--oria-bg)]/88 backdrop-blur-md border-b border-[var(--oria-divider)]/70">
      <div className="mx-auto w-full max-w-6xl flex items-center justify-between gap-6">
        {/* Zone 1: Contextual Breadcrumb */}
        <div className="flex items-center gap-2 text-[13.5px] min-w-0 shrink-0 whitespace-nowrap">
          <span className="font-semibold text-[var(--oria-text-primary)]">{sectionTitle}</span>
          {activeTab === 'bible' && currentBook && (
            <>
              <span className="text-[var(--oria-text-tertiary)]" aria-hidden="true">/</span>
              <span className="text-[var(--oria-text-secondary)] truncate max-w-[180px]">
                {currentBook} {readerTarget.chapterNumber}
              </span>
            </>
          )}
          {activeTab === 'study' && (
            <>
              <span className="text-[var(--oria-text-tertiary)]" aria-hidden="true">/</span>
              <span className="text-[var(--oria-text-secondary)]">
                {STUDY_LABELS[studyInitialTab] || studyInitialTab}
              </span>
            </>
          )}
        </div>

        {/* Zone 2: Quick Jump Command Bar */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="oria-inset flex items-center justify-between gap-3 rounded-full px-4 h-9.5 min-w-[260px] max-w-md flex-1 text-left cursor-pointer hover:ring-1 hover:ring-[var(--oria-accent)]/35 transition-all"
        >
          <span className="inline-flex items-center gap-2.5 text-[13px] text-[var(--oria-text-tertiary)] truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Jump to verse, book, or action…</span>
          </span>
          <kbd className="shrink-0 rounded-md bg-[var(--oria-surface-elevated)] px-1.5 py-0.5 text-[10.5px] font-semibold text-[var(--oria-text-tertiary)] border border-[var(--oria-divider)]">
            Ctrl K
          </kbd>
        </button>

        {/* Zone 3: Single Clean Utility Cluster */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowTranslationSheet(true)}
            title={`Active Bible: ${settings.defaultTranslation} (${installedCount}/${totalCount} saved offline)`}
            className="oria-raised-sm h-9.5 rounded-full px-3.5 inline-flex items-center gap-2 text-[12px] font-semibold text-[var(--oria-text-primary)] hover:text-[var(--oria-accent)] cursor-pointer oria-pressable whitespace-nowrap"
          >
            {isOnline ? (
              <HardDrive className="w-3.5 h-3.5 text-[var(--oria-success)] shrink-0" />
            ) : (
              <CloudOff className="w-3.5 h-3.5 text-[var(--oria-warning)] shrink-0" />
            )}
            <span className="font-bold text-[var(--oria-accent)]">{settings.defaultTranslation}</span>
            <span className="text-[var(--oria-text-tertiary)] tabular-nums hidden xl:inline">
              {installedCount}/{totalCount}
            </span>
          </button>

          <PWAInstallButton compact />

          <NeumorphicIconButton
            size="sm"
            label={`Switch theme (${settings.themeMode})`}
            icon={isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            onClick={cycleThemeMode}
          />
        </div>
      </div>
    </header>
  );
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const {
    openBiblePassage,
    setActiveTab,
    openStudyTab,
    updateSettings,
    cycleThemeMode,
    setShowTranslationSheet,
    setShowAudioSheet,
    settings,
    notify,
  } = useOria();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const parsedJump = useMemo(() => parseReferenceInput(query), [query]);

  const matchingBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || parsedJump) return [];
    return CANONICAL_BOOKS.filter(
      (b) => b.englishName.toLowerCase().includes(q) || b.abbreviation.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [parsedJump, query]);

  const actions = useMemo(
    () => [
      { id: 'home', label: 'Go to Home Sanctuary', icon: <Home className="w-4 h-4" />, run: () => setActiveTab('home') },
      { id: 'bible', label: 'Open Bible Reader', icon: <BookOpen className="w-4 h-4" />, run: () => setActiveTab('bible') },
      { id: 'search', label: 'Advanced Scripture Search', icon: <Search className="w-4 h-4" />, run: () => openStudyTab('search') },
      { id: 'bookmarks', label: 'Bookmarks & Folders', icon: <Bookmark className="w-4 h-4" />, run: () => openStudyTab('bookmarks') },
      { id: 'ai', label: 'Open AI Bible Studio', icon: <Sparkles className="w-4 h-4" />, run: () => setActiveTab('ai') },
      { id: 'audio', label: 'Audio Bible Controls', icon: <Volume2 className="w-4 h-4" />, run: () => setShowAudioSheet(true) },
      { id: 'translations', label: 'Offline Translations Library', icon: <Download className="w-4 h-4" />, run: () => setShowTranslationSheet(true) },
      { id: 'theme', label: `Cycle Theme (current: ${settings.themeMode})`, icon: <Sun className="w-4 h-4" />, run: () => cycleThemeMode() },
      { id: 'profile', label: 'Profile & Settings', icon: <User className="w-4 h-4" />, run: () => setActiveTab('profile') },
      ...TRANSLATIONS.map((t) => ({
        id: `tr_${t.code}`,
        label: `Switch Bible to ${t.shortName} (${t.code})`,
        icon: settings.defaultTranslation === t.code ? <Check className="w-4 h-4 text-[var(--oria-success)]" /> : <Wifi className="w-4 h-4" />,
        run: () => {
          updateSettings({ defaultTranslation: t.code });
          notify(`Active translation: ${t.code}`);
        },
      })),
    ],
    [cycleThemeMode, notify, openStudyTab, setActiveTab, setShowAudioSheet, setShowTranslationSheet, settings.defaultTranslation, settings.themeMode, updateSettings]
  );

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 8);
    return actions.filter((a) => a.label.toLowerCase().includes(q)).slice(0, 8);
  }, [actions, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
      style={{ backgroundColor: 'var(--oria-scrim)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Command Palette"
        onClick={(e) => e.stopPropagation()}
        className="animate-oria-fade oria-raised-lg w-full max-w-lg rounded-[28px] border border-[var(--oria-border-subtle)] overflow-hidden"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (parsedJump) {
              openBiblePassage(parsedJump.usfmCode, parsedJump.chapterNumber, parsedJump.verseNumber);
              onClose();
            } else if (matchingBooks[0]) {
              openBiblePassage(matchingBooks[0].usfmCode, 1);
              onClose();
            } else if (filteredActions[0]) {
              filteredActions[0].run();
              onClose();
            }
          }}
          className="flex items-center gap-3 px-5 py-4 border-b border-[var(--oria-divider)]"
        >
          <Search className="w-4 h-4 text-[var(--oria-accent)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a verse (John 3:16), book, or command…"
            className="w-full bg-transparent text-[15px] text-[var(--oria-text-primary)] placeholder:text-[var(--oria-text-tertiary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-semibold text-[var(--oria-text-tertiary)] px-2 py-1 rounded-md oria-inset-sm cursor-pointer"
          >
            Esc
          </button>
        </form>

        <div className="max-h-[55vh] overflow-y-auto p-3 space-y-1.5">
          {parsedJump && (
            <button
              type="button"
              onClick={() => {
                openBiblePassage(parsedJump.usfmCode, parsedJump.chapterNumber, parsedJump.verseNumber);
                onClose();
              }}
              className="w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 bg-[var(--oria-accent-soft)] text-[var(--oria-text-primary)] font-semibold text-[14px] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-[var(--oria-accent)]" />
                Open {query.trim()} ({settings.defaultTranslation})
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--oria-accent)]" />
            </button>
          )}

          {matchingBooks.map((b) => (
            <button
              key={b.usfmCode}
              type="button"
              onClick={() => {
                openBiblePassage(b.usfmCode, 1);
                onClose();
              }}
              className="w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 hover:bg-[var(--oria-accent-soft)]/50 text-left text-[13.5px] text-[var(--oria-text-primary)] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-[var(--oria-accent)]" />
                <span className="font-medium">{b.englishName}</span>
                <span className="text-[11.5px] text-[var(--oria-text-tertiary)]">{b.expectedChapters} ch</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--oria-text-tertiary)]" />
            </button>
          ))}

          {filteredActions.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                a.run();
                onClose();
              }}
              className="w-full flex items-center gap-3 rounded-2xl px-4 py-2.5 hover:bg-[var(--oria-accent-soft)]/50 text-left text-[13.5px] font-medium text-[var(--oria-text-primary)] cursor-pointer"
            >
              <span className="text-[var(--oria-accent)]">{a.icon}</span>
              <span className="truncate">{a.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
