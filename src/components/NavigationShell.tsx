import React from 'react';
import {
  BarChart3,
  BookOpen,
  Bookmark,
  Brain,
  CalendarDays,
  CloudOff,
  Globe,
  HardDrive,
  Headphones,
  Highlighter,
  Home,
  Library,
  Moon,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Sun,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { OriaNavTab, StudyTab } from '../types/oria';
import { useOria } from '../services/OriaStore';
import { useOnlineStatus } from '../hooks/usePWA';

const NAV_ITEMS: { id: OriaNavTab; label: string; icon?: React.ReactNode; isAi?: boolean }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-[18px] h-[18px] shrink-0" /> },
  { id: 'bible', label: 'Bible', icon: <BookOpen className="w-[18px] h-[18px] shrink-0" /> },
  { id: 'study', label: 'Study', icon: <Bookmark className="w-[18px] h-[18px] shrink-0" /> },
  { id: 'ai', label: 'AI Bible', isAi: true },
  { id: 'profile', label: 'Profile', icon: <User className="w-[18px] h-[18px] shrink-0" /> },
];

const STUDY_SHORTCUTS: { id: StudyTab; label: string; icon: React.ReactNode }[] = [
  { id: 'search', label: 'Search', icon: <Search className="w-[15px] h-[15px] shrink-0" /> },
  { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark className="w-[15px] h-[15px] shrink-0" /> },
  { id: 'highlights', label: 'Highlights', icon: <Highlighter className="w-[15px] h-[15px] shrink-0" /> },
  { id: 'notes', label: 'Notes', icon: <NotebookPen className="w-[15px] h-[15px] shrink-0" /> },
  { id: 'plans', label: 'Reading Plans', icon: <CalendarDays className="w-[15px] h-[15px] shrink-0" /> },
  { id: 'tools', label: 'Lexicon & Intros', icon: <Library className="w-[15px] h-[15px] shrink-0" /> },
  { id: 'world', label: 'Biblical World', icon: <Globe className="w-[15px] h-[15px] shrink-0" /> },
  { id: 'memory', label: 'Memory Verses', icon: <Brain className="w-[15px] h-[15px] shrink-0" /> },
  { id: 'insights', label: 'Insights', icon: <BarChart3 className="w-[15px] h-[15px] shrink-0" /> },
];

const THEME_LABELS: Record<string, string> = {
  light: 'Ivory',
  sepia: 'Sepia',
  dark: 'Charcoal',
  amoled: 'AMOLED',
};

const NavIcon: React.FC<{ item: (typeof NAV_ITEMS)[number]; selected: boolean; size?: 'sm' | 'md' }> = ({
  item,
  selected,
  size = 'md',
}) => {
  if (item.isAi) {
    const dim = size === 'sm' ? 'h-5 w-5' : 'h-[22px] w-[22px]';
    return (
      <span
        className={`relative flex ${dim} shrink-0 items-center justify-center rounded-full overflow-hidden transition-transform duration-150 ${
          selected ? 'ring-2 ring-[var(--oria-accent)]' : 'ring-1 ring-[var(--oria-divider)] opacity-90'
        }`}
      >
        <img
          src="/images/img_nav_ai_bible_1797669696150.jpg"
          alt="AI Bible"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center justify-center shrink-0 transition-transform duration-150 ${selected ? 'scale-105' : ''}`}>
      {item.icon}
    </span>
  );
};

export interface DesktopSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  installedCount: number;
  totalCount: number;
}

export const NavigationRail: React.FC<DesktopSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  installedCount,
  totalCount,
}) => {
  const {
    activeTab,
    setActiveTab,
    studyInitialTab,
    openStudyTab,
    openBiblePassage,
    settings,
    cycleThemeMode,
    setShowTranslationSheet,
    setShowAudioSheet,
    bookmarks,
    notes,
    memoryVerses,
    readingHistory,
    audioState,
  } = useOria();

  const isOnline = useOnlineStatus();
  const isDark = settings.themeMode === 'dark' || settings.themeMode === 'amoled';

  const lastRead = readingHistory[0] || {
    usfmCode: 'PSA',
    bookName: 'Psalms',
    chapterNumber: 23,
    translationCode: settings.defaultTranslation,
  };

  const countForStudy = (id: StudyTab): number | null => {
    if (id === 'bookmarks') return bookmarks.length || null;
    if (id === 'notes') return notes.length || null;
    if (id === 'memory') return memoryVerses.length || null;
    return null;
  };

  return (
    <aside
      aria-label="Workspace sidebar"
      className={`hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col bg-[var(--oria-surface)] border-r border-[var(--oria-divider)] transition-[width] duration-200 ease-out overflow-hidden ${
        collapsed ? 'w-[76px]' : 'w-[260px]'
      }`}
    >
      {/* Top Brand Header */}
      <div
        className={`flex items-center h-[64px] shrink-0 border-b border-[var(--oria-divider)]/70 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 min-w-0 cursor-pointer group"
          aria-label="ORIA Home"
          title="ORIA Home"
        >
          <img
            src="/images/img_oria_logo.png"
            alt="ORIA"
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-xl object-cover shadow-sm shrink-0"
          />
          {!collapsed && (
            <div className="min-w-0 text-left">
              <p className="font-display text-[20px] font-semibold leading-none tracking-[0.16em] text-[var(--oria-text-primary)] whitespace-nowrap">
                ORIA
              </p>
              <p className="text-[11px] text-[var(--oria-text-tertiary)] truncate mt-0.5">
                Bible Sanctuary
              </p>
            </div>
          )}
        </button>

        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--oria-text-tertiary)] hover:text-[var(--oria-text-primary)] hover:bg-[var(--oria-surface-inset)] transition-colors cursor-pointer shrink-0"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand control when collapsed */}
      {collapsed && (
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--oria-text-tertiary)] hover:text-[var(--oria-accent)] hover:bg-[var(--oria-surface-inset)] transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Scrollable Navigation Content */}
      <div className="flex-1 overflow-y-auto oria-no-scrollbar py-4 px-3 space-y-6">
        {/* Primary Sanctuary Links */}
        <nav aria-label="Primary navigation" className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1.5 text-[11px] font-semibold text-[var(--oria-text-tertiary)]">
              Sanctuary
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const selected = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  collapsed ? 'justify-center h-11 px-0' : 'gap-3 h-10 px-3'
                } ${
                  selected
                    ? 'bg-[var(--oria-accent-soft)] text-[var(--oria-accent)] font-semibold'
                    : 'text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)] hover:bg-[var(--oria-surface-inset)]/70 font-medium'
                }`}
              >
                <NavIcon item={item} selected={selected} size="sm" />
                {!collapsed && <span className="text-[13.5px] truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Study Library Quick Links (Expanded only) */}
        {!collapsed && (
          <div className="space-y-1 pt-2 border-t border-[var(--oria-divider)]/60">
            <p className="px-3 pb-1.5 text-[11px] font-semibold text-[var(--oria-text-tertiary)]">
              Study Library
            </p>
            {STUDY_SHORTCUTS.map((s) => {
              const selected = activeTab === 'study' && studyInitialTab === s.id;
              const badge = countForStudy(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => openStudyTab(s.id)}
                  className={`w-full flex items-center justify-between gap-2 h-9 px-3 rounded-xl text-[13px] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[var(--oria-surface-elevated)] text-[var(--oria-accent)] font-semibold shadow-sm'
                      : 'text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)] hover:bg-[var(--oria-surface-inset)]/60 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className={selected ? 'text-[var(--oria-accent)]' : 'text-[var(--oria-text-tertiary)]'}>
                      {s.icon}
                    </span>
                    <span className="truncate">{s.label}</span>
                  </span>
                  {badge !== null && (
                    <span className="text-[11.5px] tabular-nums text-[var(--oria-text-tertiary)] shrink-0">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Continue Reading Quick Card (Expanded only) */}
        {!collapsed && (
          <div className="pt-2 border-t border-[var(--oria-divider)]/60">
            <button
              type="button"
              onClick={() => openBiblePassage(lastRead.usfmCode, lastRead.chapterNumber)}
              className="w-full rounded-2xl bg-[var(--oria-surface-inset)]/80 hover:bg-[var(--oria-surface-inset)] border border-[var(--oria-divider)]/70 p-3.5 text-left transition-colors cursor-pointer group"
            >
              <p className="text-[11px] font-medium text-[var(--oria-text-tertiary)]">
                Continue Reading
              </p>
              <p className="mt-1 font-display text-[20px] font-semibold leading-tight text-[var(--oria-text-primary)] group-hover:text-[var(--oria-accent)] transition-colors truncate">
                {lastRead.bookName} {lastRead.chapterNumber}
              </p>
              <p className="mt-0.5 text-[11.5px] text-[var(--oria-text-tertiary)] tabular-nums">
                {lastRead.translationCode} · Open chapter
              </p>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Utility Dock */}
      <div className="shrink-0 border-t border-[var(--oria-divider)]/70 p-3 space-y-1 bg-[var(--oria-surface)]">
        <button
          type="button"
          onClick={() => setShowTranslationSheet(true)}
          title="Offline Bible library"
          className={`w-full flex items-center rounded-xl text-[12.5px] font-medium text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)] hover:bg-[var(--oria-surface-inset)]/70 transition-colors cursor-pointer whitespace-nowrap ${
            collapsed ? 'justify-center h-10 px-0' : 'justify-between h-9 px-3'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {isOnline ? (
              <HardDrive className="w-4 h-4 shrink-0 text-[var(--oria-success)]" />
            ) : (
              <CloudOff className="w-4 h-4 shrink-0 text-[var(--oria-warning)]" />
            )}
            {!collapsed && <span className="truncate">{settings.defaultTranslation} Library</span>}
          </span>
          {!collapsed && (
            <span className="text-[11.5px] tabular-nums text-[var(--oria-text-tertiary)] shrink-0">
              {installedCount}/{totalCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowAudioSheet(true)}
          title="Audio Bible controls"
          className={`w-full flex items-center rounded-xl text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            collapsed ? 'justify-center h-10 px-0' : 'justify-between h-9 px-3'
          } ${
            audioState.isSpeaking
              ? 'text-[var(--oria-accent)] bg-[var(--oria-accent-soft)]/60'
              : 'text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)] hover:bg-[var(--oria-surface-inset)]/70'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Headphones className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{audioState.isSpeaking ? 'Audio Playing' : 'Audio Bible'}</span>}
          </span>
          {!collapsed && (
            <span className="text-[11.5px] text-[var(--oria-text-tertiary)] tabular-nums shrink-0">
              {audioState.speechRate.toFixed(1)}×
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={cycleThemeMode}
          title={`Switch theme (current: ${THEME_LABELS[settings.themeMode] || settings.themeMode})`}
          className={`w-full flex items-center rounded-xl text-[12.5px] font-medium text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)] hover:bg-[var(--oria-surface-inset)]/70 transition-colors cursor-pointer whitespace-nowrap ${
            collapsed ? 'justify-center h-10 px-0' : 'justify-between h-9 px-3'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {isDark ? <Moon className="w-4 h-4 shrink-0" /> : <Sun className="w-4 h-4 shrink-0" />}
            {!collapsed && <span className="truncate">Theme</span>}
          </span>
          {!collapsed && (
            <span className="text-[11.5px] text-[var(--oria-text-tertiary)] shrink-0">
              {THEME_LABELS[settings.themeMode] || settings.themeMode}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};

export const BottomPillNav: React.FC<{ hidden?: boolean }> = ({ hidden = false }) => {
  const { activeTab, setActiveTab } = useOria();
  if (hidden) return null;

  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 pointer-events-none px-4 pb-3 pt-4 flex justify-center bg-gradient-to-t from-[var(--oria-bg)]/80 via-[var(--oria-bg)]/35 to-transparent">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto oria-glass-nav w-full max-w-[440px] h-[64px] rounded-full px-1.5 grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const selected = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 h-[52px] rounded-full transition-all cursor-pointer whitespace-nowrap ${
                selected
                  ? 'bg-[var(--oria-accent-soft)] text-[var(--oria-accent)]'
                  : 'text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)]'
              }`}
            >
              <NavIcon item={item} selected={selected} />
              <span className={`text-[10px] leading-none ${selected ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export const MiniAudioPlayer: React.FC<{ hideForFocus?: boolean; sidebarCollapsed?: boolean }> = ({
  hideForFocus = false,
  sidebarCollapsed = false,
}) => {
  const { audioState, pauseAudio, resumeAudio, stopAudio, skipAudioPrev, skipAudioNext, setShowAudioSheet } = useOria();
  if ((!audioState.isSpeaking && !audioState.isPaused) || hideForFocus) return null;

  return (
    <div
      className={`fixed bottom-[82px] lg:bottom-5 left-0 right-0 z-40 px-4 flex justify-center pointer-events-none transition-[padding] duration-200 ${
        sidebarCollapsed ? 'lg:pl-[92px]' : 'lg:pl-[276px]'
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => setShowAudioSheet(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setShowAudioSheet(true);
        }}
        className="pointer-events-auto w-full max-w-[520px] oria-raised-lg rounded-full border border-[var(--oria-accent)]/30 px-4 py-2 flex items-center gap-2.5 cursor-pointer"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--oria-accent-soft)] text-[var(--oria-accent)]">
          <Volume2 className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-[var(--oria-text-primary)] truncate">
            {audioState.activeTitle || 'Audio Bible'}
          </p>
          <p className="text-[11px] font-medium text-[var(--oria-accent)] truncate tabular-nums">
            {audioState.isPaused
              ? 'Paused · Tap for voices & pace'
              : audioState.activeVerseNumber
                ? `Verse ${audioState.activeVerseNumber} · ${audioState.speechRate.toFixed(2)}×`
                : `Reading · ${audioState.speechRate.toFixed(2)}×`}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            aria-label="Previous verse"
            onClick={skipAudioPrev}
            className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--oria-text-secondary)] hover:text-[var(--oria-accent)] cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={audioState.isSpeaking ? 'Pause' : 'Play'}
            onClick={() => (audioState.isSpeaking ? pauseAudio() : resumeAudio())}
            className="h-9 w-9 rounded-full flex items-center justify-center bg-[var(--oria-accent)] text-[var(--oria-on-accent)] cursor-pointer"
          >
            {audioState.isSpeaking ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>
          <button
            type="button"
            aria-label="Next verse"
            onClick={skipAudioNext}
            className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--oria-text-secondary)] hover:text-[var(--oria-accent)] cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Stop audio"
            onClick={stopAudio}
            className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--oria-text-tertiary)] hover:text-[var(--oria-error)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
