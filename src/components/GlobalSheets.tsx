import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Mic,
  Upload,
  Check,
  Volume2,
  Moon,
  Download,
  Trash2,
  HardDrive,
  Loader2,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import { NARRATOR_PERSONAS, SPEED_PRESETS, TRANSLATIONS } from '../data/catalog';
import { StoredTranslationMeta } from '../services/offlineBibleDb';
import { NeumorphicButton, NeumorphicSheet, NeumorphicToggle } from './Neumorphic';

export const AudioPlayerSheet: React.FC = () => {
  const {
    showAudioSheet,
    setShowAudioSheet,
    setShowVoiceSelector,
    audioState,
    pauseAudio,
    resumeAudio,
    stopAudio,
    skipAudioPrev,
    skipAudioNext,
    setAudioRate,
    setAudioVerseByVerse,
    setAudioAutoAdvance,
    setSleepTimer,
    playLocalAudioFile,
    notify,
  } = useOria();
  const fileRef = useRef<HTMLInputElement>(null);

  const sleepOptions = [0, 5, 15, 30, 60];
  const progressPct =
    audioState.queueSize > 0 ? Math.round(((audioState.queueIndex + 1) / audioState.queueSize) * 100) : 0;
  const activePersona = NARRATOR_PERSONAS.find((p) => p.id === audioState.activePersonaId);

  return (
    <NeumorphicSheet
      open={showAudioSheet}
      onClose={() => setShowAudioSheet(false)}
      title="Audio Bible"
      subtitle="Generated speech synthesis · Local file playback"
    >
      <div className="space-y-5">
        <div className="oria-inset rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-[var(--oria-text-primary)] truncate">
              {audioState.activeTitle || 'Select a chapter to listen'}
            </span>
            <span className="text-[var(--oria-accent)] font-semibold tabular-nums shrink-0 ml-2">
              {audioState.queueSize > 0 ? `${audioState.queueIndex + 1} / ${audioState.queueSize}` : 'Ready'}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--oria-divider)] overflow-hidden">
            <div
              className="h-full bg-[var(--oria-accent)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {audioState.sleepRemainingSeconds > 0 && (
            <p className="text-[11.5px] text-[var(--oria-text-tertiary)] flex items-center gap-1.5 tabular-nums">
              <Moon className="w-3.5 h-3.5" />
              Sleep timer: {Math.floor(audioState.sleepRemainingSeconds / 60)}:
              {String(audioState.sleepRemainingSeconds % 60).padStart(2, '0')} remaining
            </p>
          )}
        </div>

        {/* Transport Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={skipAudioPrev}
            aria-label="Previous"
            className="oria-raised-sm h-11 w-11 rounded-full flex items-center justify-center text-[var(--oria-text-primary)] cursor-pointer oria-pressable"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => (audioState.isSpeaking ? pauseAudio() : resumeAudio())}
            aria-label={audioState.isSpeaking ? 'Pause' : 'Play'}
            className="h-14 w-14 rounded-full flex items-center justify-center bg-[var(--oria-accent)] text-[var(--oria-on-accent)] shadow-lg cursor-pointer active:scale-95 transition-transform"
          >
            {audioState.isSpeaking ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={skipAudioNext}
            aria-label="Next"
            className="oria-raised-sm h-11 w-11 rounded-full flex items-center justify-center text-[var(--oria-text-primary)] cursor-pointer oria-pressable"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={stopAudio}
            aria-label="Stop"
            className="oria-raised-sm h-11 w-11 rounded-full flex items-center justify-center text-[var(--oria-error)] cursor-pointer oria-pressable"
          >
            <Square className="w-4 h-4" />
          </button>
        </div>

        {/* Voice Studio Trigger */}
        <button
          type="button"
          onClick={() => {
            setShowAudioSheet(false);
            setShowVoiceSelector(true);
          }}
          className="w-full oria-raised-sm rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer text-left hover:brightness-[1.02]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-full bg-[var(--oria-accent-soft)] text-[var(--oria-accent)] flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-[var(--oria-text-primary)] truncate">
                {activePersona ? activePersona.name : 'Custom Narrator'}
              </p>
              <p className="text-[12px] text-[var(--oria-text-tertiary)] truncate tabular-nums">
                Pitch {audioState.pitch.toFixed(2)}× · Pace {audioState.speechRate.toFixed(2)}×
              </p>
            </div>
          </div>
          <span className="text-[12.5px] font-semibold text-[var(--oria-accent)] shrink-0">Change Voice</span>
        </button>

        {/* Speed Presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">Reading Pace</span>
            <span className="text-[12.5px] font-semibold tabular-nums text-[var(--oria-accent)]">
              {audioState.speechRate.toFixed(2)}×
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SPEED_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setAudioRate(p.rate)}
                className={`px-3.5 py-2 rounded-full text-[12px] font-semibold cursor-pointer transition-all ${
                  Math.abs(audioState.speechRate - p.rate) < 0.03
                    ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                    : 'oria-inset-sm text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sleep Timer */}
        <div className="space-y-2">
          <span className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">Sleep Timer</span>
          <div className="flex flex-wrap gap-2">
            {sleepOptions.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => {
                  setSleepTimer(mins);
                  notify(mins === 0 ? 'Sleep timer turned off' : `Sleep timer set for ${mins} minutes`);
                }}
                className={`px-3.5 py-2 rounded-full text-[12px] font-semibold cursor-pointer tabular-nums ${
                  audioState.sleepTimerMinutes === mins
                    ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                    : 'oria-inset-sm text-[var(--oria-text-secondary)]'
                }`}
              >
                {mins === 0 ? 'Off' : `${mins} min`}
              </button>
            ))}
          </div>
        </div>

        {/* Preferences */}
        <div className="space-y-3 pt-1 border-t border-[var(--oria-divider)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[13.5px] font-medium text-[var(--oria-text-primary)]">Verse-by-verse tracking</p>
              <p className="text-[12px] text-[var(--oria-text-tertiary)]">Highlight each verse as it is read aloud</p>
            </div>
            <NeumorphicToggle checked={audioState.verseByVerseMode} onChange={setAudioVerseByVerse} label="Verse-by-verse" />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[13.5px] font-medium text-[var(--oria-text-primary)]">Auto-advance chapter</p>
              <p className="text-[12px] text-[var(--oria-text-tertiary)]">Continue to the next chapter automatically</p>
            </div>
            <NeumorphicToggle checked={audioState.autoAdvanceChapter} onChange={setAudioAutoAdvance} label="Auto-advance" />
          </div>
        </div>

        {/* Import Local Audio File */}
        <div className="pt-2 border-t border-[var(--oria-divider)]">
          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                playLocalAudioFile(file);
                notify(`Playing ${file.name}`);
              }
            }}
          />
          <NeumorphicButton
            variant="secondary"
            className="w-full"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="w-4 h-4" />
            Import Local Audio (MP3 / M4A / OGG)
          </NeumorphicButton>
        </div>
      </div>
    </NeumorphicSheet>
  );
};

export const VoiceSelectorModal: React.FC = () => {
  const {
    showVoiceSelector,
    setShowVoiceSelector,
    audioState,
    applyPersona,
    setAudioPitch,
    selectAudioVoice,
    previewVoice,
  } = useOria();
  const [voiceFilter, setVoiceFilter] = useState('');

  const filteredVoices = audioState.availableVoices.filter((v) =>
    `${v.name} ${v.lang}`.toLowerCase().includes(voiceFilter.toLowerCase())
  );

  return (
    <NeumorphicSheet
      open={showVoiceSelector}
      onClose={() => setShowVoiceSelector(false)}
      title="Narrator Voice Studio"
      subtitle="Personas, pitch tuning, and device speech voices"
    >
      <div className="space-y-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">Narrator Personas</span>
            <NeumorphicButton size="sm" variant="primary" onClick={() => previewVoice()}>
              <Volume2 className="w-3.5 h-3.5" />
              Preview
            </NeumorphicButton>
          </div>
          <div className="grid gap-2.5">
            {NARRATOR_PERSONAS.map((persona) => {
              const active = audioState.activePersonaId === persona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => applyPersona(persona.id)}
                  className={`w-full text-left rounded-2xl p-3.5 transition-all cursor-pointer ${
                    active
                      ? 'oria-inset border border-[var(--oria-accent)]/40'
                      : 'oria-raised-sm hover:brightness-[1.02]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-[var(--oria-text-primary)]">{persona.name}</span>
                    <span className="text-[11px] font-medium tabular-nums text-[var(--oria-accent)]">
                      {persona.pitch.toFixed(2)}× pitch · {persona.speechRate.toFixed(2)}× pace
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-[var(--oria-text-secondary)]">{persona.tagline} — {persona.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fine Pitch Slider */}
        <div className="oria-inset rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-[var(--oria-text-primary)]">Voice Pitch</span>
            <span className="font-semibold tabular-nums text-[var(--oria-accent)]">
              {audioState.pitch.toFixed(2)}×
            </span>
          </div>
          <input
            type="range"
            min={0.7}
            max={1.35}
            step={0.02}
            value={audioState.pitch}
            onChange={(e) => setAudioPitch(parseFloat(e.target.value))}
            className="w-full accent-[var(--oria-accent)] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[var(--oria-text-tertiary)]">
            <span>Deep (0.70×)</span>
            <span>Natural (1.00×)</span>
            <span>Bright (1.35×)</span>
          </div>
        </div>

        {/* Device Voices */}
        <div className="space-y-2.5">
          <span className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">
            Browser Voices ({filteredVoices.length})
          </span>
          <input
            type="text"
            placeholder="Filter voices by name or language..."
            value={voiceFilter}
            onChange={(e) => setVoiceFilter(e.target.value)}
            className="w-full oria-inset-sm rounded-full px-4 py-2.5 text-[13px] text-[var(--oria-text-primary)] placeholder:text-[var(--oria-text-tertiary)] outline-none"
          />
          <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
            {filteredVoices.length === 0 ? (
              <p className="text-[12.5px] text-[var(--oria-text-tertiary)] py-3 text-center">
                Default system voice will be used.
              </p>
            ) : (
              filteredVoices.slice(0, 30).map((voice) => {
                const selected = audioState.selectedVoiceName === voice.name;
                return (
                  <button
                    key={voice.name}
                    type="button"
                    onClick={() => {
                      selectAudioVoice(voice.name);
                      previewVoice(voice.name);
                    }}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left cursor-pointer ${
                      selected
                        ? 'bg-[var(--oria-accent-soft)] text-[var(--oria-accent)]'
                        : 'hover:bg-[var(--oria-surface-inset)] text-[var(--oria-text-primary)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium truncate">{voice.name}</p>
                      <p className="text-[11px] text-[var(--oria-text-tertiary)]">{voice.lang}</p>
                    </div>
                    {selected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </NeumorphicSheet>
  );
};

export interface OfflineLibraryProp {
  installed: Record<string, StoredTranslationMeta>;
  installedCount: number;
  totalCount: number;
  totalBytes: number;
  crossRefsReady: boolean;
  busyCode: string | null;
  progress: Record<string, { pct: number; stage: string }>;
  downloadOne: (code: string) => Promise<boolean>;
  downloadAll: () => Promise<void>;
  downloadCrossRefs: () => Promise<boolean>;
  removeOne: (code: string) => Promise<void>;
}

export const TranslationLibrarySheet: React.FC<{ offline?: OfflineLibraryProp }> = ({ offline }) => {
  const { showTranslationSheet, setShowTranslationSheet, settings, updateSettings, notify } = useOria();

  const totalMb = offline ? (offline.totalBytes / (1024 * 1024)).toFixed(1) : '0.0';
  const allInstalled = offline ? offline.installedCount >= offline.totalCount && offline.crossRefsReady : false;

  return (
    <NeumorphicSheet
      open={showTranslationSheet}
      onClose={() => setShowTranslationSheet(false)}
      title="Bible Translations"
      subtitle={
        offline
          ? `${offline.installedCount}/${offline.totalCount} saved locally (${totalMb} MB) · Works with no data`
          : '5 complete 66-book editions bundled offline'
      }
    >
      <div className="space-y-4">
        {/* Offline Storage Summary Card */}
        {offline && (
          <div className="oria-inset rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[var(--oria-text-primary)] flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[var(--oria-success)] shrink-0" />
                {allInstalled ? 'Full library ready offline' : 'Save Bibles for offline reading'}
              </p>
              <p className="mt-0.5 text-[12px] text-[var(--oria-text-tertiary)]">
                {offline.crossRefsReady ? 'Cross-references cached' : 'Cross-references ready to cache'} · Stored inside your browser
              </p>
            </div>
            {!allInstalled && (
              <NeumorphicButton
                size="sm"
                variant="primary"
                disabled={Boolean(offline.busyCode)}
                onClick={async () => {
                  await offline.downloadAll();
                  notify('All 5 Bibles & cross-references saved offline');
                }}
              >
                {offline.busyCode ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" /> Save All (~7 MB)
                  </>
                )}
              </NeumorphicButton>
            )}
          </div>
        )}

        <div className="space-y-3">
          {TRANSLATIONS.map((t) => {
            const isActive = settings.defaultTranslation === t.code;
            const meta = offline?.installed[t.code];
            const isBusy = offline?.busyCode === t.code;
            const prog = offline?.progress[t.code];
            const sizeMb = (t.downloadSizeBytes / (1024 * 1024)).toFixed(1);

            return (
              <div
                key={t.code}
                className={`rounded-2xl p-4 transition-all ${
                  isActive ? 'oria-inset border border-[var(--oria-accent)]/40' : 'oria-raised-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[var(--oria-accent)] font-semibold">
                      <span>{t.code}</span>
                      <span aria-hidden="true" className="text-[var(--oria-text-tertiary)]">·</span>
                      <span className="text-[var(--oria-text-tertiary)] font-medium">{t.language}</span>
                      <span aria-hidden="true" className="text-[var(--oria-text-tertiary)]">·</span>
                      <span className={meta ? 'text-[var(--oria-success)] font-semibold' : 'text-[var(--oria-text-tertiary)] font-medium'}>
                        {meta ? 'Offline Ready' : `${sizeMb} MB`}
                      </span>
                    </div>
                    <h4 className="mt-1 text-[15px] font-semibold text-[var(--oria-text-primary)]">{t.name}</h4>
                    <p className="mt-1 text-[12.5px] text-[var(--oria-text-secondary)]">{t.description}</p>
                    <p className="mt-2 text-[11px] text-[var(--oria-text-tertiary)]">
                      66 books · 1,189 chapters · {t.licenseName}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <NeumorphicButton
                      size="sm"
                      variant={isActive ? 'primary' : 'secondary'}
                      onClick={() => {
                        updateSettings({ defaultTranslation: t.code });
                        notify(`Active translation set to ${t.code}`);
                        setShowTranslationSheet(false);
                      }}
                    >
                      {isActive ? 'Active' : 'Use'}
                    </NeumorphicButton>

                    {offline && !meta && (
                      <button
                        type="button"
                        disabled={Boolean(offline.busyCode)}
                        onClick={async () => {
                          const ok = await offline.downloadOne(t.code);
                          notify(ok ? `${t.code} saved for offline use` : `Could not cache ${t.code}`);
                        }}
                        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--oria-accent)] hover:opacity-80 disabled:opacity-45 cursor-pointer"
                      >
                        <Download className="w-3 h-3" /> {isBusy ? 'Saving…' : 'Save Offline'}
                      </button>
                    )}

                    {offline && meta && !isActive && (
                      <button
                        type="button"
                        onClick={async () => {
                          await offline.removeOne(t.code);
                          notify(`Removed ${t.code} offline cache`);
                        }}
                        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--oria-text-tertiary)] hover:text-[var(--oria-error)] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    )}
                  </div>
                </div>

                {prog && (
                  <div className="mt-3 space-y-1">
                    <div className="h-1.5 rounded-full bg-[var(--oria-divider)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--oria-accent)] transition-all duration-300"
                        style={{ width: `${prog.pct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[var(--oria-text-tertiary)]">{prog.stage}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </NeumorphicSheet>
  );
};
