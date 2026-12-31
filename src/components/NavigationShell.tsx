import React from 'react';
import {
  Home,
  BookOpen,
  Bookmark,
  User,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  X,
  Volume2,
} from 'lucide-react';
import { OriaNavTab } from '../types/oria';
import { useOria } from '../services/OriaStore';

const NAV_ITEMS: { id: OriaNavTab; label: string; icon?: React.ReactNode; isAi?: boolean }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-[20px] h-[20px]" /> },
  { id: 'bible', label: 'Bible', icon: <BookOpen className="w-[20px] h-[20px]" /> },
  { id: 'study', label: 'Study', icon: <Bookmark className="w-[20px] h-[20px]" /> },
  { id: 'ai', label: 'AI Bible', isAi: true },
  { id: 'profile', label: 'Profile', icon: <User className="w-[20px] h-[20px]" /> },
];

const NavIcon: React.FC<{ item: (typeof NAV_ITEMS)[number]; selected: boolean }> = ({ item, selected }) => {
  if (item.isAi) {
    return (
      <span
        className={`relative flex h-6 w-6 items-center justify-center rounded-full overflow-hidden transition-transform duration-150 ${
          selected ? 'scale-110 ring-2 ring-[var(--oria-accent)]' : 'ring-1 ring-[var(--oria-divider)] opacity-85'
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
    <span className={`transition-transform duration-150 ${selected ? 'scale-110' : ''}`}>
      {item.icon}
    </span>
  );
};

export const NavigationRail: React.FC = () => {
  const { activeTab, setActiveTab } = useOria();

  return (
    <aside className="hidden lg:flex fixed left-4 top-4 bottom-4 z-30 w-[86px] flex-col items-center py-6 px-2 rounded-[32px] oria-glass-nav">
      <button
        type="button"
        onClick={() => setActiveTab('home')}
        className="flex flex-col items-center gap-1.5 mb-6 cursor-pointer"
        aria-label="ORIA Home"
      >
        <img
          src="/images/img_oria_logo.png"
          alt="ORIA"
          referrerPolicy="no-referrer"
          className="h-9 w-9 rounded-xl object-cover shadow-sm"
        />
        <span className="font-display text-[12px] font-semibold tracking-[0.22em] text-[var(--oria-accent)]">
          ORIA
        </span>
      </button>

      <nav className="flex flex-col gap-2 w-full flex-1 justify-center">
        {NAV_ITEMS.map((item) => {
          const selected = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[58px] rounded-2xl px-1 py-2 transition-all cursor-pointer whitespace-nowrap ${
                selected
                  ? 'bg-[var(--oria-accent-soft)] text-[var(--oria-accent)]'
                  : 'text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)] hover:bg-[var(--oria-surface-inset)]/60'
              }`}
            >
              <NavIcon item={item} selected={selected} />
              <span className={`text-[10.5px] leading-none ${selected ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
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

export const MiniAudioPlayer: React.FC<{ hideForFocus?: boolean }> = ({ hideForFocus = false }) => {
  const { audioState, pauseAudio, resumeAudio, stopAudio, skipAudioPrev, skipAudioNext, setShowAudioSheet } = useOria();
  if ((!audioState.isSpeaking && !audioState.isPaused) || hideForFocus) return null;

  return (
    <div className="fixed bottom-[82px] lg:bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 w-full max-w-[540px] lg:pl-[92px]">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setShowAudioSheet(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setShowAudioSheet(true);
        }}
        className="oria-raised-lg rounded-full border border-[var(--oria-accent)]/30 px-4 py-2 flex items-center gap-2.5 cursor-pointer"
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
