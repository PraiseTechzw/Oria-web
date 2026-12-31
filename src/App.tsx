import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { OriaProvider, useOria } from './services/OriaStore';
import { BottomPillNav, MiniAudioPlayer, NavigationRail } from './components/NavigationShell';
import { AudioPlayerSheet, TranslationLibrarySheet, VoiceSelectorModal } from './components/GlobalSheets';
import { DesktopTopBar, OfflineStatusBanner } from './components/WebPolish';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageSkeleton } from './components/LoadingSkeletons';
import { NeumorphicButton, ToastBanner } from './components/Neumorphic';
import { useOfflineLibrary } from './hooks/usePWA';

const HomeScreen = lazy(() => import('./pages/HomeScreen').then((m) => ({ default: m.HomeScreen })));
const BibleScreen = lazy(() => import('./pages/BibleScreen').then((m) => ({ default: m.BibleScreen })));
const StudyScreen = lazy(() => import('./pages/StudyScreen').then((m) => ({ default: m.StudyScreen })));
const AiCompanionScreen = lazy(() => import('./pages/AiCompanionScreen').then((m) => ({ default: m.AiCompanionScreen })));
const ProfileScreen = lazy(() => import('./pages/ProfileScreen').then((m) => ({ default: m.ProfileScreen })));
const CommandPalette = lazy(() => import('./components/WebPolish').then((m) => ({ default: m.CommandPalette })));

const SIDEBAR_STORAGE_KEY = 'oria_sidebar_collapsed';

const OriaShell: React.FC = () => {
  const { activeTab, settings, toastMessage } = useOria();
  const offline = useOfflineLibrary(settings.defaultTranslation);
  const [unlocked, setUnlocked] = useState(!settings.appLockEnabled);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const hideBottomChrome = activeTab === 'bible' && settings.fullScreenReading;

  // Global keyboard shortcuts: Cmd/Ctrl+K opens Command Palette, Escape closes it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === 'Escape' && paletteOpen) {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen]);

  if (settings.appLockEnabled && !unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--oria-bg)]">
        <div className="oria-raised-lg rounded-[32px] p-8 max-w-sm w-full text-center space-y-5">
          <div className="oria-inset h-14 w-14 rounded-full mx-auto flex items-center justify-center text-[var(--oria-accent)]">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-[32px] font-semibold text-[var(--oria-text-primary)]">ORIA Sanctuary</h1>
            <p className="text-[13px] text-[var(--oria-text-secondary)] mt-1">Enter your 4-digit PIN to continue</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput === (settings.appLockPin || '1234')) {
                setUnlocked(true);
                setPinError(false);
              } else {
                setPinError(true);
                setPinInput('');
              }
            }}
            className="space-y-4"
          >
            <input
              type="password"
              autoFocus
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinError(false);
              }}
              placeholder="••••"
              className="w-full oria-inset rounded-2xl px-4 py-3 text-center text-[22px] tracking-[0.5em] text-[var(--oria-text-primary)] focus:outline-none"
            />
            {pinError && <p className="text-[12.5px] font-medium text-[var(--oria-error)]">Incorrect PIN. Try again.</p>}
            <NeumorphicButton type="submit" variant="primary" className="w-full" disabled={pinInput.length !== 4}>
              Unlock Sanctuary
            </NeumorphicButton>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--oria-bg)] text-[var(--oria-text-primary)] transition-colors duration-200">
      <NavigationRail
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        installedCount={offline.installedCount}
        totalCount={offline.totalCount}
      />
      <OfflineStatusBanner installedCount={offline.installedCount} />

      <div
        className={`min-h-screen flex flex-col transition-[padding] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[260px]'
        }`}
      >
        <DesktopTopBar
          onOpenCommandPalette={() => setPaletteOpen(true)}
          installedCount={offline.installedCount}
          totalCount={offline.totalCount}
        />

        <div className="flex-1">
          <Suspense fallback={<PageSkeleton />}>
            {activeTab === 'home' && <HomeScreen />}
            {activeTab === 'bible' && <BibleScreen />}
            {activeTab === 'study' && <StudyScreen />}
            {activeTab === 'ai' && <AiCompanionScreen />}
            {activeTab === 'profile' && <ProfileScreen />}
          </Suspense>
        </div>
      </div>

      <MiniAudioPlayer hideForFocus={hideBottomChrome} sidebarCollapsed={sidebarCollapsed} />
      <BottomPillNav hidden={hideBottomChrome} />

      {paletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
        </Suspense>
      )}
      <AudioPlayerSheet />
      <VoiceSelectorModal />
      <TranslationLibrarySheet offline={offline} />
      <ToastBanner message={toastMessage} />
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <OriaProvider>
        <OriaShell />
      </OriaProvider>
    </ErrorBoundary>
  );
}

export default App;
