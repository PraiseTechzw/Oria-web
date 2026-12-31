import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Download,
  Edit3,
  Headphones,
  Info,
  Library,
  Lock,
  Palette,
  Settings,
  Shield,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import { TRANSLATIONS } from '../data/catalog';
import { OriaReaderFont, OriaThemeMode } from '../types/oria';
import { NeumorphicButton, NeumorphicSheet, NeumorphicToggle } from '../components/Neumorphic';
import { PWAInstallButton } from '../components/WebPolish';

const THEMES: { id: OriaThemeMode; name: string; bg: string; surface: string; accent: string; ink: string }[] = [
  { id: 'light', name: 'Ivory', bg: '#ede8df', surface: '#f5f2ec', accent: '#9c7638', ink: '#23201c' },
  { id: 'sepia', name: 'Sepia', bg: '#ede0c8', surface: '#f7eeda', accent: '#8c5b27', ink: '#33261a' },
  { id: 'dark', name: 'Charcoal', bg: '#1f2227', surface: '#282d34', accent: '#cfa75e', ink: '#ece7df' },
  { id: 'amoled', name: 'AMOLED', bg: '#000000', surface: '#111215', accent: '#d6b069', ink: '#f1ece4' },
];

const READER_FONTS: { id: OriaReaderFont; label: string }[] = [
  { id: 'lora', label: 'Lora' },
  { id: 'literata', label: 'Literata' },
  { id: 'source_serif', label: 'Source Serif 4' },
  { id: 'cormorant', label: 'Cormorant Garamond' },
  { id: 'plus_jakarta', label: 'Plus Jakarta Sans' },
];

export const ProfileScreen: React.FC = () => {
  const {
    settings,
    updateSettings,
    bookmarks,
    favourites,
    highlights,
    notes,
    uniqueChaptersRead,
    setShowTranslationSheet,
    setShowVoiceSelector,
    exportBackupJson,
    importBackupJson,
    clearSearchHistory,
    clearReadingHistory,
    clearAllAiHistory,
    clearAllPersonalData,
    notify,
  } = useOria();

  const [view, setView] = useState<'profile' | 'settings'>('profile');
  const [showEditName, setShowEditName] = useState(false);
  const [draftName, setDraftName] = useState(settings.userDisplayName);
  const [showLegal, setShowLegal] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [pinDraft, setPinDraft] = useState(settings.appLockPin || '1234');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oria-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup JSON exported');
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importBackupJson(String(reader.result || ''));
      notify(ok ? 'Backup restored successfully' : 'Invalid backup file');
    };
    reader.readAsText(file);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-10 pt-6 lg:pt-8 pb-28 lg:pb-14 space-y-6 animate-oria-fade">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {view === 'settings' && (
            <button
              type="button"
              aria-label="Back to profile"
              onClick={() => setView('profile')}
              className="oria-raised-sm h-10 w-10 rounded-full flex items-center justify-center text-[var(--oria-text-primary)] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oria-accent)]">
              {view === 'profile' ? 'Sanctuary Profile' : 'Preferences'}
            </p>
            <h1 className="font-display text-[38px] sm:text-[42px] font-semibold leading-none text-[var(--oria-text-primary)]">
              {view === 'profile' ? 'Profile' : 'Settings'}
            </h1>
          </div>
        </div>
        {view === 'profile' && (
          <div className="flex items-center gap-2">
            <PWAInstallButton compact />
            <NeumorphicButton variant="secondary" size="sm" onClick={() => setView('settings')}>
              <Settings className="w-4 h-4" />
              Settings
            </NeumorphicButton>
          </div>
        )}
      </header>

      {view === 'profile' ? (
        <>
          {/* Identity Card */}
          <div className="oria-raised rounded-[28px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="oria-inset h-16 w-16 rounded-full flex items-center justify-center text-[var(--oria-accent)] shrink-0">
                <User className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-display text-[30px] font-semibold text-[var(--oria-text-primary)] leading-tight">
                  {settings.userDisplayName.trim() || 'ORIA Reader'}
                </h2>
                <p className="text-[13px] text-[var(--oria-text-tertiary)]">
                  Default: {settings.defaultTranslation} · Theme: {settings.themeMode} · Local Sanctuary
                </p>
              </div>
            </div>
            <NeumorphicButton
              variant="secondary"
              size="sm"
              onClick={() => {
                setDraftName(settings.userDisplayName);
                setShowEditName(true);
              }}
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Name
            </NeumorphicButton>
          </div>

          {/* Library Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Bibles', value: '5' },
              { label: 'Chapters', value: String(uniqueChaptersRead) },
              { label: 'Bookmarks', value: String(bookmarks.length) },
              { label: 'Favourites', value: String(favourites.length) },
              { label: 'Notes', value: String(notes.length + highlights.length) },
            ].map((s) => (
              <div key={s.label} className="oria-raised rounded-2xl p-4 text-center">
                <p className="text-[24px] font-bold tabular-nums text-[var(--oria-text-primary)]">{s.value}</p>
                <p className="text-[11.5px] text-[var(--oria-text-tertiary)]">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Quick Theme Row */}
          <div className="oria-raised rounded-[26px] p-5 space-y-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-text-tertiary)]">
              Quick Theme
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {THEMES.map((t) => {
                const selected = settings.themeMode === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateSettings({ themeMode: t.id })}
                    className={`rounded-2xl p-3 text-left transition-all cursor-pointer border-2 ${
                      selected ? 'border-[var(--oria-accent)]' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: t.bg, color: t.ink }}
                  >
                    <div className="h-7 rounded-lg mb-2 flex items-center px-2" style={{ backgroundColor: t.surface }}>
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.accent }} />
                    </div>
                    <p className="text-[13px] font-bold">{t.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Rows */}
          <div className="oria-raised rounded-[26px] divide-y divide-[var(--oria-divider)] overflow-hidden">
            {[
              { icon: <Palette className="w-4 h-4" />, title: 'Appearance & Typography', sub: 'Themes, Scripture font & spacing', onClick: () => setView('settings') },
              { icon: <Library className="w-4 h-4" />, title: 'Bible Translations', sub: 'KJV, ASV, WEB, Shona & Ndebele', onClick: () => setShowTranslationSheet(true) },
              { icon: <Headphones className="w-4 h-4" />, title: 'Audio Bible Voice Studio', sub: 'Narrator personas, pace & voices', onClick: () => setShowVoiceSelector(true) },
              { icon: <Shield className="w-4 h-4" />, title: 'Privacy, Lock & Backup', sub: 'Optional PIN lock & JSON backup', onClick: () => setShowPrivacy(true) },
              { icon: <Info className="w-4 h-4" />, title: 'About & Scripture Licensing', sub: 'Attribution, CC BY-SA 4.0 & contact', onClick: () => setShowLegal(true) },
            ].map((row) => (
              <button
                key={row.title}
                type="button"
                onClick={row.onClick}
                className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-[var(--oria-accent-soft)]/50 transition-colors cursor-pointer"
              >
                <span className="h-10 w-10 rounded-full oria-inset-sm flex items-center justify-center text-[var(--oria-accent)] shrink-0">
                  {row.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[14.5px] font-semibold text-[var(--oria-text-primary)]">{row.title}</p>
                  <p className="text-[12.5px] text-[var(--oria-text-tertiary)] truncate">{row.sub}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--oria-text-tertiary)] shrink-0" />
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {/* Theme */}
          <section className="oria-raised rounded-[26px] p-6 space-y-4">
            <h2 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">Theme Palette</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateSettings({ themeMode: t.id })}
                  className={`rounded-2xl p-3.5 text-left cursor-pointer border-2 ${
                    settings.themeMode === t.id ? 'border-[var(--oria-accent)]' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: t.bg, color: t.ink }}
                >
                  <div className="h-8 rounded-lg mb-2 flex items-center px-2" style={{ backgroundColor: t.surface }}>
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.accent }} />
                  </div>
                  <p className="text-[13px] font-bold">{t.name}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Typography */}
          <section className="oria-raised rounded-[26px] p-6 space-y-4">
            <h2 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">Reader Typography</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">
                Scripture Font
                <select
                  value={settings.readerFont}
                  onChange={(e) => updateSettings({ readerFont: e.target.value as OriaReaderFont })}
                  className="mt-1.5 w-full oria-inset rounded-xl px-3.5 py-2.5 text-[13.5px] text-[var(--oria-text-primary)]"
                >
                  {READER_FONTS.map((f) => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
              </label>
              <label className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">
                Default Translation
                <select
                  value={settings.defaultTranslation}
                  onChange={(e) => updateSettings({ defaultTranslation: e.target.value })}
                  className="mt-1.5 w-full oria-inset rounded-xl px-3.5 py-2.5 text-[13.5px] text-[var(--oria-text-primary)]"
                >
                  {TRANSLATIONS.map((t) => (
                    <option key={t.code} value={t.code}>{t.name}</option>
                  ))}
                </select>
              </label>
            </div>
            <div>
              <div className="flex justify-between text-[12.5px] font-semibold text-[var(--oria-text-secondary)] mb-1.5">
                <span>Font Scale</span>
                <span className="tabular-nums text-[var(--oria-accent)]">{Math.round(settings.fontScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.85}
                max={1.55}
                step={0.05}
                value={settings.fontScale}
                onChange={(e) => updateSettings({ fontScale: Number(e.target.value) })}
                className="w-full accent-[var(--oria-accent)]"
              />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-[13.5px] text-[var(--oria-text-primary)]">Show verse numbers</span>
              <NeumorphicToggle checked={settings.showVerseNumbers} onChange={(v) => updateSettings({ showVerseNumbers: v })} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] text-[var(--oria-text-primary)]">Show section headings</span>
              <NeumorphicToggle checked={settings.showSectionHeadings} onChange={(v) => updateSettings({ showSectionHeadings: v })} />
            </div>
          </section>

          {/* Backup & Data */}
          <section className="oria-raised rounded-[26px] p-6 space-y-4">
            <h2 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">Backup & Data</h2>
            <p className="text-[13px] text-[var(--oria-text-secondary)]">
              All bookmarks, notes, highlights, plans, and memory verses are stored locally in your browser. Export a JSON snapshot anytime.
            </p>
            <div className="flex flex-wrap gap-3">
              <NeumorphicButton variant="primary" size="sm" onClick={handleExport}>
                <Download className="w-4 h-4" /> Export Backup
              </NeumorphicButton>
              <NeumorphicButton variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                <Upload className="w-4 h-4" /> Restore Backup
              </NeumorphicButton>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImport(f);
                  e.target.value = '';
                }}
              />
            </div>

            <div className="pt-3 border-t border-[var(--oria-divider)] flex flex-wrap gap-2">
              <NeumorphicButton variant="ghost" size="sm" onClick={() => { clearSearchHistory(); notify('Search history cleared'); }}>
                Clear Search History
              </NeumorphicButton>
              <NeumorphicButton variant="ghost" size="sm" onClick={() => { clearReadingHistory(); notify('Reading history cleared'); }}>
                Clear Reading History
              </NeumorphicButton>
              <NeumorphicButton variant="ghost" size="sm" onClick={() => { clearAllAiHistory(); notify('AI conversations cleared'); }}>
                Clear AI History
              </NeumorphicButton>
              <NeumorphicButton variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
                <Trash2 className="w-3.5 h-3.5" /> Reset All Data
              </NeumorphicButton>
            </div>
          </section>
        </div>
      )}

      {/* Edit Display Name */}
      <NeumorphicSheet open={showEditName} onClose={() => setShowEditName(false)} title="Edit Reader Name">
        <div className="space-y-4">
          <input
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="Your first name or reader name"
            className="w-full oria-inset rounded-xl px-4 py-2.5 text-[14px] text-[var(--oria-text-primary)] focus:outline-none"
          />
          <NeumorphicButton
            variant="primary"
            className="w-full"
            onClick={() => {
              updateSettings({ userDisplayName: draftName.trim() });
              setShowEditName(false);
              notify('Name updated');
            }}
          >
            Save Name
          </NeumorphicButton>
        </div>
      </NeumorphicSheet>

      {/* Privacy & PIN Lock */}
      <NeumorphicSheet open={showPrivacy} onClose={() => setShowPrivacy(false)} title="Privacy & Security">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[14.5px] font-semibold text-[var(--oria-text-primary)] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[var(--oria-accent)]" /> Sanctuary PIN Lock
              </p>
              <p className="text-[12.5px] text-[var(--oria-text-tertiary)]">Require a 4-digit PIN when opening ORIA</p>
            </div>
            <NeumorphicToggle
              checked={settings.appLockEnabled}
              onChange={(v) => {
                updateSettings({ appLockEnabled: v });
                notify(v ? 'PIN lock enabled' : 'PIN lock disabled');
              }}
            />
          </div>

          <div>
            <label className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">4-Digit PIN</label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="password"
                maxLength={4}
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="flex-1 oria-inset rounded-xl px-4 py-2.5 text-[16px] tracking-[0.4em] text-center focus:outline-none"
              />
              <NeumorphicButton
                variant="primary"
                size="sm"
                disabled={pinDraft.length !== 4}
                onClick={() => {
                  updateSettings({ appLockPin: pinDraft });
                  notify('PIN updated');
                }}
              >
                Save PIN
              </NeumorphicButton>
            </div>
          </div>

          <div className="flex gap-2.5 pt-2 border-t border-[var(--oria-divider)]">
            <NeumorphicButton variant="secondary" size="sm" onClick={handleExport} className="flex-1">
              <Download className="w-4 h-4" /> Export JSON
            </NeumorphicButton>
            <NeumorphicButton variant="secondary" size="sm" onClick={() => fileRef.current?.click()} className="flex-1">
              <Upload className="w-4 h-4" /> Restore JSON
            </NeumorphicButton>
          </div>
        </div>
      </NeumorphicSheet>

      {/* Legal & Attribution */}
      <NeumorphicSheet open={showLegal} onClose={() => setShowLegal(false)} title="About & Attribution">
        <div className="space-y-4 text-[13.5px] leading-relaxed text-[var(--oria-text-secondary)]">
          <p>
            <strong className="text-[var(--oria-text-primary)]">ORIA — Offline Bible Sanctuary</strong> is a serene, ad-free Scripture reading and study app created by Praise Masunga.
          </p>
          <div className="space-y-2.5">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-accent)]">
              Bundled Scripture Licenses
            </p>
            {TRANSLATIONS.map((t) => (
              <div key={t.code} className="oria-inset rounded-2xl p-3.5">
                <p className="font-semibold text-[var(--oria-text-primary)]">{t.name} ({t.licenseName})</p>
                <p className="text-[12px] mt-0.5">{t.attributionText}</p>
              </div>
            ))}
          </div>
        </div>
      </NeumorphicSheet>

      {/* Confirm Reset */}
      <NeumorphicSheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset Personal Data?">
        <div className="space-y-4">
          <p className="text-[13.5px] text-[var(--oria-text-secondary)]">
            This clears all local bookmarks, favourites, highlights, notes, reading history, and saved AI items. Your bundled Bibles remain intact.
          </p>
          <div className="flex gap-2.5">
            <NeumorphicButton variant="secondary" className="flex-1" onClick={() => setConfirmReset(false)}>
              Cancel
            </NeumorphicButton>
            <NeumorphicButton
              variant="danger"
              className="flex-1"
              onClick={() => {
                clearAllPersonalData();
                setConfirmReset(false);
                notify('All personal study data reset');
              }}
            >
              Confirm Reset
            </NeumorphicButton>
          </div>
        </div>
      </NeumorphicSheet>
    </div>
  );
};
