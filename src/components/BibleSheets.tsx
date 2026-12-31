import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Brain,
  Check,
  Columns2,
  Copy,
  Download,
  Heart,
  Image as ImageIcon,
  Link2,
  NotebookPen,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import {
  formatReference,
  HIGHLIGHT_SWATCHES,
  TRANSLATIONS,
} from '../data/catalog';
import { BOOK_INTRO_BY_USFM } from '../data/bookIntroductions';
import { fetchComparison, fetchCrossReferences } from '../services/bibleApi';
import {
  BibleVerse,
  CrossReferenceItem,
  HighlightColorKey,
} from '../types/oria';
import {
  NeumorphicButton,
  NeumorphicSheet,
} from '../components/Neumorphic';
import {
  downloadShareCardPng,
  SHARE_CARD_RATIOS,
  SHARE_CARD_STYLES,
} from '../services/shareCard';

export const VerseActionSheet: React.FC<{
  verse: BibleVerse | null;
  onClose: () => void;
  onListenFromHere: (verse: BibleVerse) => void;
  onOpenCompare: () => void;
  onOpenShareCard: (verse: BibleVerse) => void;
  onNavigateVerse: (usfmCode: string, chapter: number, verse: number) => void;
}> = ({ verse, onClose, onListenFromHere, onOpenCompare, onOpenShareCard, onNavigateVerse }) => {
  const {
    bookmarks,
    bookmarkFolders,
    favourites,
    highlights,
    notes,
    toggleBookmark,
    toggleFavourite,
    setHighlight,
    saveNote,
    addMemoryVerse,
    launchAi,
    notify,
  } = useOria();

  const [tab, setTab] = useState<'actions' | 'note' | 'refs' | 'bookmark'>('actions');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [bmLabel, setBmLabel] = useState('');
  const [bmFolderId, setBmFolderId] = useState<string | null>(null);
  const [crossRefs, setCrossRefs] = useState<CrossReferenceItem[]>([]);
  const [loadingRefs, setLoadingRefs] = useState(false);

  useEffect(() => {
    setTab('actions');
    if (verse) {
      const existingNote = notes.find((n) => n.verseId === verse.id);
      setNoteTitle(existingNote?.title || formatReference(verse.bookName, verse.chapterNumber, verse.verseNumber));
      setNoteBody(existingNote?.body || '');
      const existingBm = bookmarks.find((b) => b.verseId === verse.id);
      setBmLabel(existingBm?.label || '');
      setBmFolderId(existingBm?.folderId || null);
    }
  }, [verse?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (tab !== 'refs' || !verse) return;
    setLoadingRefs(true);
    fetchCrossReferences(verse.usfmCode, verse.chapterNumber, verse.verseNumber, verse.translationCode)
      .then((refs) => setCrossRefs(refs))
      .finally(() => setLoadingRefs(false));
  }, [tab, verse]);

  if (!verse) return null;

  const refLabel = formatReference(verse.bookName, verse.chapterNumber, verse.verseNumber);
  const isBm = bookmarks.some((b) => b.verseId === verse.id);
  const isFav = favourites.some((f) => f.verseId === verse.id);
  const currentHl = highlights.find((h) => h.verseId === verse.id)?.colorKey || null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(`"${verse.text}" — ${refLabel} (${verse.translationCode})`);
    notify(`Copied ${refLabel}`);
    onClose();
  };

  return (
    <NeumorphicSheet
      open={Boolean(verse)}
      onClose={onClose}
      title={refLabel}
      subtitle={`${verse.translationCode} · Verse actions`}
    >
      <p className="oria-inset rounded-2xl p-4 font-scripture-lora text-[15px] leading-relaxed text-[var(--oria-text-primary)] mb-5">
        “{verse.text}”
      </p>

      {/* Sub-navigation */}
      <div className="flex gap-2 overflow-x-auto oria-no-scrollbar pb-3 mb-4 border-b border-[var(--oria-divider)]">
        {[
          { id: 'actions', label: 'Actions' },
          { id: 'bookmark', label: 'Bookmark' },
          { id: 'note', label: 'Note' },
          { id: 'refs', label: 'Cross-Refs' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                : 'oria-raised-sm text-[var(--oria-text-secondary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'actions' && (
        <div className="space-y-5">
          {/* Highlight swatches */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-text-tertiary)] mb-2.5">
              Highlight
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              {HIGHLIGHT_SWATCHES.map((sw) => {
                const active = currentHl === sw.key;
                return (
                  <button
                    key={sw.key}
                    type="button"
                    onClick={() => {
                      setHighlight(verse, active ? null : (sw.key as HighlightColorKey));
                      notify(active ? 'Highlight cleared' : `Highlighted in ${sw.label}`);
                    }}
                    className={`flex flex-col items-center gap-1 cursor-pointer`}
                  >
                    <span
                      className={`h-9 w-9 rounded-full flex items-center justify-center transition-transform ${
                        active ? 'scale-110 ring-2 ring-[var(--oria-text-primary)] ring-offset-2 ring-offset-[var(--oria-surface-elevated)]' : ''
                      }`}
                      style={{ backgroundColor: sw.dot }}
                    >
                      {active && <Check className="w-4 h-4 text-white" />}
                    </span>
                    <span className="text-[11px] text-[var(--oria-text-tertiary)]">{sw.label}</span>
                  </button>
                );
              })}
              {currentHl && (
                <button
                  type="button"
                  onClick={() => {
                    setHighlight(verse, null);
                    notify('Highlight removed');
                  }}
                  className="ml-auto inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--oria-error)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </div>

          {/* Primary actions grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                toggleFavourite(verse);
                notify(isFav ? 'Removed from favourites' : 'Added to favourites');
              }}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'text-[var(--oria-error)]' : 'text-[var(--oria-accent)]'}`} fill={isFav ? 'currentColor' : 'none'} />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">
                {isFav ? 'Favourited' : 'Favourite'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('bookmark')}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <Bookmark className="w-4 h-4 text-[var(--oria-accent)]" fill={isBm ? 'currentColor' : 'none'} />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">
                {isBm ? 'Bookmarked' : 'Bookmark'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('note')}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <NotebookPen className="w-4 h-4 text-[var(--oria-accent)]" />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">Write Note</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCompare();
              }}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <Columns2 className="w-4 h-4 text-[var(--oria-accent)]" />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">Compare</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenShareCard(verse);
              }}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <ImageIcon className="w-4 h-4 text-[var(--oria-accent)]" />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">Share Card</span>
            </button>

            <button
              type="button"
              onClick={() => {
                addMemoryVerse(verse);
                notify(`Added ${refLabel} to Memory Verses`);
                onClose();
              }}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <Brain className="w-4 h-4 text-[var(--oria-accent)]" />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">Memorize</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onListenFromHere(verse);
              }}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <Volume2 className="w-4 h-4 text-[var(--oria-accent)]" />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">Listen Here</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <Copy className="w-4 h-4 text-[var(--oria-accent)]" />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">Copy</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/?tab=bible&ref=${verse.usfmCode}.${verse.chapterNumber}.${verse.verseNumber}&t=${verse.translationCode}`;
                navigator.clipboard?.writeText(url);
                notify(`Copied link to ${refLabel}`);
                onClose();
              }}
              className="oria-raised-sm rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer oria-pressable"
            >
              <Link2 className="w-4 h-4 text-[var(--oria-accent)]" />
              <span className="text-[12px] font-semibold text-[var(--oria-text-primary)]">Copy Link</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                launchAi({
                  tab: 'modes',
                  studyMode: 'VERSE_STUDY',
                  prompt: refLabel,
                  passage: {
                    usfmCode: verse.usfmCode,
                    bookName: verse.bookName,
                    chapterNumber: verse.chapterNumber,
                    startVerse: verse.verseNumber,
                    translationCode: verse.translationCode,
                    directText: verse.text,
                  },
                });
              }}
              className="bg-[var(--oria-accent)] text-[var(--oria-on-accent)] rounded-2xl p-3 flex flex-col items-center gap-1.5 cursor-pointer shadow-sm active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-[12px] font-semibold">Ask AI</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'bookmark' && (
        <div className="space-y-4">
          <div>
            <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">Label (optional)</label>
            <input
              type="text"
              value={bmLabel}
              onChange={(e) => setBmLabel(e.target.value)}
              placeholder="e.g. Comfort in uncertainty"
              className="mt-1.5 w-full oria-inset rounded-xl px-4 py-2.5 text-[14px] text-[var(--oria-text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">Folder</label>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBmFolderId(null)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                  bmFolderId === null ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                }`}
              >
                None
              </button>
              {bookmarkFolders.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBmFolderId(f.id)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                    bmFolderId === f.id ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2.5 pt-2">
            <NeumorphicButton
              variant="primary"
              className="flex-1"
              onClick={() => {
                toggleBookmark(verse, { label: bmLabel, folderId: bmFolderId });
                notify(`Saved bookmark for ${refLabel}`);
                onClose();
              }}
            >
              {isBm ? 'Update Bookmark' : 'Save Bookmark'}
            </NeumorphicButton>
            {isBm && (
              <NeumorphicButton
                variant="danger"
                onClick={() => {
                  toggleBookmark(verse);
                  notify('Bookmark removed');
                  onClose();
                }}
              >
                Remove
              </NeumorphicButton>
            )}
          </div>
        </div>
      )}

      {tab === 'note' && (
        <div className="space-y-4">
          <div>
            <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">Title</label>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              className="mt-1.5 w-full oria-inset rounded-xl px-4 py-2.5 text-[14px] text-[var(--oria-text-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">Reflection</label>
            <textarea
              rows={5}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Write observations, prayers, or study insights..."
              className="mt-1.5 w-full oria-inset rounded-xl px-4 py-3 text-[14px] leading-relaxed text-[var(--oria-text-primary)] focus:outline-none resize-none"
            />
          </div>
          <NeumorphicButton
            variant="primary"
            className="w-full"
            disabled={!noteBody.trim()}
            onClick={() => {
              const existing = notes.find((n) => n.verseId === verse.id);
              saveNote({
                id: existing?.id,
                verseId: verse.id,
                translationCode: verse.translationCode,
                usfmCode: verse.usfmCode,
                bookName: verse.bookName,
                chapterNumber: verse.chapterNumber,
                verseNumber: verse.verseNumber,
                noteType: 'VERSE',
                title: noteTitle.trim() || refLabel,
                body: noteBody.trim(),
                tags: existing?.tags || [verse.bookName],
              });
              notify(`Note saved for ${refLabel}`);
              onClose();
            }}
          >
            Save Note
          </NeumorphicButton>
        </div>
      )}

      {tab === 'refs' && (
        <div className="space-y-2.5">
          {loadingRefs ? (
            <p className="py-6 text-center text-[13.5px] text-[var(--oria-text-tertiary)]">Loading cross-references…</p>
          ) : crossRefs.length === 0 ? (
            <p className="py-6 text-center text-[13.5px] text-[var(--oria-text-tertiary)]">
              No cross-references indexed for {refLabel}.
            </p>
          ) : (
            crossRefs.map((ref, idx) => (
              <button
                key={`${ref.referenceLabel}_${idx}`}
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateVerse(ref.usfmCode, ref.chapterNumber, ref.startVerse);
                }}
                className="oria-raised-sm w-full rounded-2xl p-3.5 text-left oria-pressable cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--oria-accent)]">
                    <Link2 className="w-3.5 h-3.5" />
                    {ref.referenceLabel}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--oria-text-tertiary)]" />
                </div>
                {ref.previewText && (
                  <p className="mt-1.5 font-scripture-lora text-[13.5px] leading-relaxed text-[var(--oria-text-secondary)] line-clamp-2">
                    {ref.previewText}
                  </p>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </NeumorphicSheet>
  );
};

export const ShareCardSheet: React.FC<{
  verse: BibleVerse | null;
  onClose: () => void;
}> = ({ verse, onClose }) => {
  const { notify } = useOria();
  const [styleIdx, setStyleIdx] = useState(0);
  const [ratioIdx, setRatioIdx] = useState(0);

  if (!verse) return null;
  const style = SHARE_CARD_STYLES[styleIdx];
  const ratio = SHARE_CARD_RATIOS[ratioIdx];
  const refLabel = formatReference(verse.bookName, verse.chapterNumber, verse.verseNumber);

  return (
    <NeumorphicSheet
      open={Boolean(verse)}
      onClose={onClose}
      title="Share Verse Card"
      subtitle={`${refLabel} · ${verse.translationCode}`}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5">
        {/* Live Preview */}
        <div className="flex justify-center">
          <div
            className="w-full max-w-[290px] rounded-2xl p-6 flex flex-col items-center justify-between text-center shadow-lg transition-all duration-300 relative overflow-hidden"
            style={{
              aspectRatio: ratio.cssAspect,
              maxHeight: 360,
              background: `linear-gradient(180deg, ${style.bgTop} 0%, ${style.bgBottom} 100%)`,
              color: style.text,
            }}
          >
            <div
              className="absolute inset-3.5 border pointer-events-none"
              style={{ borderColor: `${style.accent}55` }}
            />
            <span
              className="relative z-10 text-[10px] font-semibold tracking-[0.28em]"
              style={{ color: style.accent }}
            >
              ORIA
            </span>
            <p className="relative z-10 font-display text-[19px] leading-[1.35] px-2 line-clamp-6">
              “{verse.text}”
            </p>
            <div className="relative z-10 flex flex-col items-center gap-1.5">
              <span className="h-[2px] w-8" style={{ backgroundColor: style.accent }} />
              <span className="text-[11px] font-semibold" style={{ color: style.subtle }}>
                {refLabel} · {verse.translationCode}
              </span>
            </div>
          </div>
        </div>

        {/* Style picker */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-text-tertiary)] mb-2">
            Card Style
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SHARE_CARD_STYLES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStyleIdx(idx)}
                className={`rounded-xl py-2 px-2.5 text-[12px] font-semibold cursor-pointer border transition-all ${
                  styleIdx === idx
                    ? 'border-[var(--oria-accent)] ring-1 ring-[var(--oria-accent)]'
                    : 'border-transparent'
                }`}
                style={{
                  background: `linear-gradient(135deg, ${st.bgTop}, ${st.bgBottom})`,
                  color: st.text,
                }}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Ratio picker */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-text-tertiary)] mb-2">
            Aspect Ratio
          </p>
          <div className="flex gap-2">
            {SHARE_CARD_RATIOS.map((rt, idx) => (
              <button
                key={rt.id}
                type="button"
                onClick={() => setRatioIdx(idx)}
                className={`flex-1 py-2 rounded-full text-[12px] font-semibold cursor-pointer ${
                  ratioIdx === idx
                    ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                    : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                }`}
              >
                {rt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <NeumorphicButton
            variant="secondary"
            className="flex-1"
            onClick={() => {
              navigator.clipboard?.writeText(`"${verse.text}" — ${refLabel} (${verse.translationCode})`);
              notify('Quote copied');
            }}
          >
            <Copy className="w-4 h-4" />
            Copy Quote
          </NeumorphicButton>
          <NeumorphicButton
            variant="primary"
            className="flex-1"
            onClick={() => {
              downloadShareCardPng(verse.text, refLabel, verse.translationCode, style, ratio);
              notify('Downloaded PNG verse card');
            }}
          >
            <Download className="w-4 h-4" />
            Download PNG
          </NeumorphicButton>
        </div>
      </div>
    </NeumorphicSheet>
  );
};

export const CompareTranslationsSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  highlightVerse?: number | null;
}> = ({ open, onClose, usfmCode, bookName, chapterNumber, highlightVerse }) => {
  const { settings, updateSettings } = useOria();
  const [primaryVerses, setPrimaryVerses] = useState<BibleVerse[]>([]);
  const [secondaryVerses, setSecondaryVerses] = useState<BibleVerse[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetchComparison(usfmCode, chapterNumber, settings.defaultTranslation, settings.compareTranslation)
      .then((res) => {
        setPrimaryVerses(res.primaryVerses);
        setSecondaryVerses(res.secondaryVerses);
      })
      .finally(() => setLoading(false));
  }, [open, usfmCode, chapterNumber, settings.defaultTranslation, settings.compareTranslation]);

  const secMap = new Map(secondaryVerses.map((v) => [v.verseNumber, v.text]));

  return (
    <NeumorphicSheet
      open={open}
      onClose={onClose}
      title={`Compare ${bookName} ${chapterNumber}`}
      subtitle={`${settings.defaultTranslation} alongside ${settings.compareTranslation}`}
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-wrap items-center gap-3 mb-5 pb-3 border-b border-[var(--oria-divider)]">
        <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)] flex items-center gap-2">
          Primary
          <select
            value={settings.defaultTranslation}
            onChange={(e) => updateSettings({ defaultTranslation: e.target.value })}
            className="oria-inset rounded-xl px-3 py-1.5 text-[13px] text-[var(--oria-text-primary)] focus:outline-none"
          >
            {TRANSLATIONS.map((t) => (
              <option key={t.code} value={t.code}>{t.shortName} ({t.code})</option>
            ))}
          </select>
        </label>
        <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)] flex items-center gap-2">
          Compare
          <select
            value={settings.compareTranslation}
            onChange={(e) => updateSettings({ compareTranslation: e.target.value })}
            className="oria-inset rounded-xl px-3 py-1.5 text-[13px] text-[var(--oria-text-primary)] focus:outline-none"
          >
            {TRANSLATIONS.map((t) => (
              <option key={t.code} value={t.code}>{t.shortName} ({t.code})</option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <p className="py-10 text-center text-[14px] text-[var(--oria-text-tertiary)]">Loading parallel editions…</p>
      ) : (
        <div className="space-y-4">
          {primaryVerses.map((v) => {
            const focused = highlightVerse === v.verseNumber;
            return (
              <div
                key={v.id}
                className={`rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 ${
                  focused ? 'oria-inset ring-1 ring-[var(--oria-accent)]/40' : 'oria-raised-sm'
                }`}
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--oria-accent)] mb-1">
                    {settings.defaultTranslation} · v{v.verseNumber}
                  </p>
                  <p className="font-scripture-lora text-[14.5px] leading-relaxed text-[var(--oria-text-primary)]">
                    {v.text}
                  </p>
                </div>
                <div className="md:border-l md:border-[var(--oria-divider)] md:pl-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--oria-secondary)] mb-1">
                    {settings.compareTranslation} · v{v.verseNumber}
                  </p>
                  <p className="font-scripture-lora text-[14.5px] leading-relaxed text-[var(--oria-text-primary)]">
                    {secMap.get(v.verseNumber) || '—'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </NeumorphicSheet>
  );
};

export const BookIntroSheet: React.FC<{
  usfmCode: string | null;
  onClose: () => void;
  onNavigateVerse: (usfmCode: string, chapter: number, verse: number) => void;
}> = ({ usfmCode, onClose, onNavigateVerse }) => {
  const intro = usfmCode ? BOOK_INTRO_BY_USFM[usfmCode.toUpperCase()] : null;
  if (!intro) return null;

  return (
    <NeumorphicSheet
      open={Boolean(intro)}
      onClose={onClose}
      title={intro.bookName}
      subtitle={`${intro.testament === 'OT' ? 'Old Testament' : 'New Testament'} · ${intro.category}`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="oria-inset rounded-2xl p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--oria-text-tertiary)]">Authorship</p>
            <p className="mt-1 text-[13.5px] text-[var(--oria-text-primary)]">{intro.authorship}</p>
          </div>
          <div className="oria-inset rounded-2xl p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--oria-text-tertiary)]">Estimated Date</p>
            <p className="mt-1 text-[13.5px] text-[var(--oria-text-primary)]">{intro.dateRange}</p>
          </div>
        </div>
        <div className="oria-raised-sm rounded-2xl p-4 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--oria-accent)]">Central Theme · {intro.genre}</p>
          <p className="text-[14.5px] leading-relaxed text-[var(--oria-text-primary)]">{intro.theme}</p>
        </div>
        <div className="oria-inset rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--oria-text-tertiary)]">Reflection Question</p>
          <p className="mt-1 font-scripture-lora italic text-[14.5px] text-[var(--oria-text-primary)]">
            {intro.reflectionQuestion}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--oria-text-tertiary)] mb-2">Key Passages</p>
          <div className="flex flex-wrap gap-2">
            {intro.keyRefs.map((ref) => (
              <NeumorphicButton
                key={ref.label}
                variant="secondary"
                size="sm"
                onClick={() => {
                  onClose();
                  onNavigateVerse(ref.usfmCode, ref.chapter, ref.verse);
                }}
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--oria-accent)]" />
                {ref.label}
              </NeumorphicButton>
            ))}
          </div>
        </div>
      </div>
    </NeumorphicSheet>
  );
};
