import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  Heart,
  Info,
  Link2,
  Maximize2,
  Minimize2,
  NotebookPen,
  Pause,
  Search,
  Sparkles,
  Type,
  Volume2,
  X,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import { fetchBooks, fetchChapter } from '../services/bibleApi';
import { CANONICAL_BOOKS, formatReference, HIGHLIGHT_SWATCHES } from '../data/catalog';
import { BibleBookSummary, BibleVerse, HighlightColorKey, OriaReaderFont } from '../types/oria';
import { NeumorphicButton, NeumorphicIconButton, NeumorphicSheet, NeumorphicToggle } from '../components/Neumorphic';
import { BookIntroSheet, CompareTranslationsSheet, ShareCardSheet, VerseActionSheet } from '../components/BibleSheets';

const FONT_OPTIONS: { id: OriaReaderFont; label: string; className: string }[] = [
  { id: 'lora', label: 'Lora', className: 'font-scripture-lora' },
  { id: 'literata', label: 'Literata', className: 'font-scripture-literata' },
  { id: 'source_serif', label: 'Source Serif', className: 'font-scripture-source' },
  { id: 'cormorant', label: 'Cormorant', className: 'font-scripture-cormorant' },
  { id: 'plus_jakarta', label: 'Sans', className: 'font-scripture-sans' },
];

export const BibleScreen: React.FC = () => {
  const {
    settings,
    updateSettings,
    readerTarget,
    recordReading,
    bookmarks,
    favourites,
    highlights,
    notes,
    toggleBookmark,
    setHighlight,
    setShowTranslationSheet,
    audioState,
    speakQueue,
    pauseAudio,
    launchAi,
    notify,
  } = useOria();

  const [books, setBooks] = useState<BibleBookSummary[]>([]);
  const [usfmCode, setUsfmCode] = useState(readerTarget.usfmCode || 'PSA');
  const [chapterNum, setChapterNum] = useState(readerTarget.chapterNumber || 23);
  const [focusVerse, setFocusVerse] = useState<number | null>(readerTarget.verseNumber || null);
  const [verses, setVerses] = useState<BibleVerse[]>([]);
  const [bookInfo, setBookInfo] = useState<BibleBookSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Overlays
  const [showPicker, setShowPicker] = useState(false);
  const [pickerTestament, setPickerTestament] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerBook, setPickerBook] = useState<string | null>(null);
  const [showTypography, setShowTypography] = useState(false);
  const [actionVerse, setActionVerse] = useState<BibleVerse | null>(null);
  const [shareVerse, setShareVerse] = useState<BibleVerse | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [showBookIntro, setShowBookIntro] = useState(false);

  // Multi-select verses
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Reading progress & Scroll-to-Top (great for long chapters like Psalm 119)
  const [readProgress, setReadProgress] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setReadProgress(pct);
      setShowScrollTop(scrollTop > 520);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [usfmCode, chapterNum, loading]);

  // Keep document title, canonical link, and shareable URL synced when changing chapters inside reader
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const displayName = bookInfo?.englishName || usfmCode;
    const vPart = focusVerse ? `:${focusVerse}` : '';
    document.title = `${displayName} ${chapterNum}${vPart} (${settings.defaultTranslation}) — ORIA`;
    const refStr = `${usfmCode}.${chapterNum}${focusVerse ? `.${focusVerse}` : ''}`;
    const nextUrl = `${window.location.pathname}?tab=bible&ref=${refStr}&t=${settings.defaultTranslation}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `${window.location.origin}${nextUrl}`;
  }, [bookInfo?.englishName, usfmCode, chapterNum, focusVerse, settings.defaultTranslation]);

  // Sync external navigation targets
  useEffect(() => {
    setUsfmCode(readerTarget.usfmCode);
    setChapterNum(readerTarget.chapterNumber);
    setFocusVerse(readerTarget.verseNumber ?? null);
    setSelectedIds([]);
  }, [readerTarget]);

  // Load books list for translation
  useEffect(() => {
    fetchBooks(settings.defaultTranslation)
      .then((list) => setBooks(list))
      .catch(() => setBooks([]));
  }, [settings.defaultTranslation]);

  // Load chapter
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    setSelectedIds([]);
    fetchChapter(settings.defaultTranslation, usfmCode, chapterNum)
      .then((res) => {
        if (!alive) return;
        setVerses(res.verses);
        setBookInfo(res.book);
        recordReading(res.book.usfmCode, res.book.englishName, res.chapterNumber, res.translationCode);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : 'Unable to load chapter');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [settings.defaultTranslation, usfmCode, chapterNum, recordReading]);

  // Scroll to target verse once loaded
  useEffect(() => {
    if (!focusVerse || loading || verses.length === 0) return;
    const t = window.setTimeout(() => {
      const el = verseRefs.current[focusVerse];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
    return () => window.clearTimeout(t);
  }, [focusVerse, loading, verses]);

  // Auto-scroll active audio verse
  const isChapterSpeaking =
    audioState.isSpeaking &&
    audioState.activeBookUsfm === usfmCode &&
    audioState.activeChapter === chapterNum;

  useEffect(() => {
    if (isChapterSpeaking && audioState.activeVerseNumber) {
      const el = verseRefs.current[audioState.activeVerseNumber];
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isChapterSpeaking, audioState.activeVerseNumber]);

  const navigateChapter = useCallback(
    (delta: number) => {
      const catalogList = books.length > 0 ? books : CANONICAL_BOOKS.map((b) => ({
        usfmCode: b.usfmCode,
        name: b.englishName,
        englishName: b.englishName,
        abbreviation: b.abbreviation,
        order: b.order,
        testament: b.testament,
        category: b.category,
        chapterCount: b.expectedChapters,
      }));
      const idx = catalogList.findIndex((b) => b.usfmCode === usfmCode);
      if (idx < 0) return;
      const current = catalogList[idx];
      const nextCh = chapterNum + delta;
      if (nextCh >= 1 && nextCh <= current.chapterCount) {
        setChapterNum(nextCh);
        setFocusVerse(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (delta > 0 && idx + 1 < catalogList.length) {
        setUsfmCode(catalogList[idx + 1].usfmCode);
        setChapterNum(1);
        setFocusVerse(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (delta < 0 && idx > 0) {
        const prevBook = catalogList[idx - 1];
        setUsfmCode(prevBook.usfmCode);
        setChapterNum(prevBook.chapterCount);
        setFocusVerse(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [books, chapterNum, usfmCode]
  );

  // Web keyboard chapter navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (showPicker || showTypography || actionVerse || shareVerse || showCompare || showBookIntro) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateChapter(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateChapter(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actionVerse, navigateChapter, shareVerse, showBookIntro, showCompare, showPicker, showTypography]);

  const startChapterAudio = useCallback(
    (startVerseNumber?: number) => {
      const speakable = verses.filter((v) => !v.isOmittedInEdition && v.text.trim().length > 0);
      if (speakable.length === 0) return;
      const displayName = bookInfo?.englishName || usfmCode;
      const startIndex = startVerseNumber
        ? Math.max(0, speakable.findIndex((v) => v.verseNumber === startVerseNumber))
        : 0;
      const items = speakable.map((v) => ({
        label: `CH_${usfmCode}_${chapterNum}_${v.verseNumber}`,
        text: v.text,
        verseNumber: v.verseNumber,
        usfmCode,
        chapter: chapterNum,
      }));
      speakQueue(`${displayName} ${chapterNum}`, items, startIndex, () => {
        navigateChapter(1);
      });
    },
    [bookInfo?.englishName, chapterNum, navigateChapter, speakQueue, usfmCode, verses]
  );

  const highlightMap = useMemo(() => new Map(highlights.map((h) => [h.verseId, h.colorKey])), [highlights]);
  const bookmarkSet = useMemo(() => new Set(bookmarks.map((b) => b.verseId)), [bookmarks]);
  const favouriteSet = useMemo(() => new Set(favourites.map((f) => f.verseId)), [favourites]);
  const noteSet = useMemo(() => new Set(notes.map((n) => n.verseId).filter(Boolean)), [notes]);

  const fontClass = FONT_OPTIONS.find((f) => f.id === settings.readerFont)?.className || 'font-scripture-lora';
  const swatchMap = useMemo(() => Object.fromEntries(HIGHLIGHT_SWATCHES.map((s) => [s.key, s.cssVar])), []);

  const filteredPickerBooks = useMemo(() => {
    const source = books.length > 0 ? books : CANONICAL_BOOKS.map((b) => ({
      usfmCode: b.usfmCode,
      name: b.englishName,
      englishName: b.englishName,
      abbreviation: b.abbreviation,
      order: b.order,
      testament: b.testament,
      category: b.category,
      chapterCount: b.expectedChapters,
    }));
    const q = pickerSearch.trim().toLowerCase();
    return source.filter((b) => {
      if (pickerTestament !== 'ALL' && b.testament !== pickerTestament) return false;
      if (!q) return true;
      return b.name.toLowerCase().includes(q) || b.englishName.toLowerCase().includes(q) || b.abbreviation.toLowerCase().includes(q);
    });
  }, [books, pickerSearch, pickerTestament]);

  const toggleVerseSelect = (verseNumber: number) => {
    setSelectedIds((prev) =>
      prev.includes(verseNumber) ? prev.filter((x) => x !== verseNumber) : [...prev, verseNumber].sort((a, b) => a - b)
    );
  };

  const selectedVerses = useMemo(
    () => verses.filter((v) => selectedIds.includes(v.verseNumber)),
    [selectedIds, verses]
  );

  const renderSpokenText = (text: string, isSpeakingThis: boolean) => {
    if (!isSpeakingThis || audioState.spokenCharIndex < 0) return text;
    const start = audioState.spokenCharIndex;
    const end = Math.min(text.length, start + (audioState.spokenCharLength || 6));
    return (
      <>
        {text.slice(0, start)}
        <mark className="rounded px-0.5 bg-[var(--oria-accent-soft)] text-[var(--oria-text-primary)] underline decoration-[var(--oria-accent)] underline-offset-4">
          {text.slice(start, end)}
        </mark>
        {text.slice(end)}
      </>
    );
  };

  const chapterTitle = bookInfo ? `${bookInfo.name} ${chapterNum}` : `${usfmCode} ${chapterNum}`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Top Reader Bar */}
      <header
        className={`sticky z-20 px-3 sm:px-6 lg:px-10 pt-3 pb-2.5 bg-[var(--oria-bg)]/92 backdrop-blur-md border-b border-[var(--oria-divider)]/60 ${
          settings.fullScreenReading ? 'top-0' : 'top-0 lg:top-[64px]'
        }`}
      >
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setPickerBook(null);
                setShowPicker(true);
              }}
              className="oria-raised-sm h-10 rounded-full px-3.5 sm:px-4 inline-flex items-center gap-1.5 text-[13.5px] sm:text-[14px] font-semibold text-[var(--oria-text-primary)] truncate cursor-pointer oria-pressable"
            >
              <span className="truncate">{chapterTitle}</span>
              <ChevronDown className="w-4 h-4 text-[var(--oria-accent)] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setShowTranslationSheet(true)}
              className="oria-raised-sm h-10 rounded-full px-3 inline-flex items-center text-[12px] font-bold tracking-wide text-[var(--oria-accent)] shrink-0 whitespace-nowrap cursor-pointer oria-pressable"
            >
              {settings.defaultTranslation}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <NeumorphicIconButton
              size="sm"
              active={isChapterSpeaking}
              label={isChapterSpeaking ? 'Pause chapter audio' : 'Listen to chapter'}
              icon={isChapterSpeaking ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              onClick={() => (isChapterSpeaking ? pauseAudio() : startChapterAudio())}
            />
            <NeumorphicIconButton
              size="sm"
              label="Compare translations"
              icon={<Columns2 className="w-4 h-4" />}
              onClick={() => setShowCompare(true)}
            />
            <NeumorphicIconButton
              size="sm"
              label="Copy link to chapter"
              icon={<Link2 className="w-4 h-4" />}
              onClick={() => {
                const url = `${window.location.origin}/?tab=bible&ref=${usfmCode}.${chapterNum}&t=${settings.defaultTranslation}`;
                navigator.clipboard?.writeText(url);
                notify(`Copied link to ${chapterTitle}`);
              }}
              className="hidden sm:inline-flex"
            />
            <NeumorphicIconButton
              size="sm"
              label="Book introduction"
              icon={<Info className="w-4 h-4" />}
              onClick={() => setShowBookIntro(true)}
              className="hidden sm:inline-flex"
            />
            <NeumorphicIconButton
              size="sm"
              label="Reader typography"
              icon={<Type className="w-4 h-4" />}
              onClick={() => setShowTypography(true)}
            />
            <NeumorphicIconButton
              size="sm"
              active={settings.fullScreenReading}
              label="Toggle focus reading"
              icon={settings.fullScreenReading ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              onClick={() => updateSettings({ fullScreenReading: !settings.fullScreenReading })}
            />
          </div>
        </div>
        {/* Subtle reading progress bar */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[var(--oria-accent)] transition-[width] duration-150 ease-out"
            style={{ width: `${readProgress}%` }}
          />
        </div>
      </header>

      {/* Scripture Reading Surface */}
      <main
        className="mx-auto w-full max-w-[780px] flex-1 pt-8 pb-36 lg:pb-20 animate-oria-fade"
        style={{
          paddingLeft: `${settings.horizontalMargin}px`,
          paddingRight: `${settings.horizontalMargin}px`,
        }}
      >
        {/* Editorial Chapter Title */}
        <div className="text-center mb-10 pb-6 border-b border-[var(--oria-divider)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--oria-accent)]">
            {bookInfo?.category || 'Scripture'} · {settings.defaultTranslation}
          </p>
          <h1 className="mt-2 font-display text-[40px] sm:text-[52px] font-semibold leading-none text-[var(--oria-text-primary)]">
            {bookInfo?.name || usfmCode}
          </h1>
          <p className="mt-2 font-display text-[22px] text-[var(--oria-text-tertiary)]">
            Chapter {chapterNum}
          </p>
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse py-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-full rounded bg-[var(--oria-divider)]" />
                <div className="h-4 w-11/12 rounded bg-[var(--oria-divider)]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="oria-raised rounded-3xl p-8 text-center">
            <p className="text-[15px] font-semibold text-[var(--oria-error)]">{error}</p>
            <div className="mt-4">
              <NeumorphicButton variant="primary" size="sm" onClick={() => setChapterNum(1)}>
                Go to Chapter 1
              </NeumorphicButton>
            </div>
          </div>
        ) : (
          <article
            className={`${fontClass} text-[var(--oria-text-primary)]`}
            style={{
              fontSize: `${18 * settings.fontScale}px`,
              lineHeight: settings.lineSpacing,
            }}
          >
            {verses.map((v) => {
              const hlKey = highlightMap.get(v.id);
              const isBm = bookmarkSet.has(v.id);
              const isFav = favouriteSet.has(v.id);
              const hasNote = noteSet.has(v.id);
              const isSelected = selectedIds.includes(v.verseNumber);
              const isFocused = focusVerse === v.verseNumber;
              const isSpeakingThis = isChapterSpeaking && audioState.activeVerseNumber === v.verseNumber;
              const dimForAudio = isChapterSpeaking && !isSpeakingThis;

              return (
                <div
                  key={v.id}
                  ref={(el) => {
                    verseRefs.current[v.verseNumber] = el;
                  }}
                  style={{
                    marginTop: v.isParagraphStart ? `${settings.paragraphSpacing}px` : '4px',
                  }}
                >
                  {settings.showSectionHeadings && v.heading && (
                    <h3 className="font-display text-[22px] sm:text-[24px] font-semibold text-[var(--oria-accent)] mt-7 mb-2.5 leading-snug">
                      {v.heading}
                    </h3>
                  )}

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (selectedIds.length > 0) {
                        toggleVerseSelect(v.verseNumber);
                      } else {
                        setActionVerse(v);
                      }
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      toggleVerseSelect(v.verseNumber);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setActionVerse(v);
                    }}
                    style={{
                      backgroundColor: hlKey ? swatchMap[hlKey] : undefined,
                      paddingLeft: v.isPoetry ? '1.35rem' : '0.5rem',
                    }}
                    className={`group relative rounded-xl py-1.5 pr-2.5 transition-all cursor-pointer select-text ${
                      isSelected
                        ? 'ring-2 ring-[var(--oria-accent)] bg-[var(--oria-accent-soft)]'
                        : isSpeakingThis
                          ? 'bg-[var(--oria-accent-soft)] ring-1 ring-[var(--oria-accent)]/40'
                          : isFocused
                            ? 'ring-1 ring-[var(--oria-accent)]/50 bg-[var(--oria-accent-soft)]/60'
                            : 'hover:bg-[var(--oria-accent-soft)]/45'
                    } ${dimForAudio ? 'opacity-55' : 'opacity-100'}`}
                  >
                    {isSpeakingThis && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-[var(--oria-accent)] animate-oria-bar" />
                    )}

                    {settings.showVerseNumbers && (
                      <sup className="mr-1.5 font-sans text-[11px] font-bold tabular-nums text-[var(--oria-accent)] select-none">
                        {v.verseLabel}
                      </sup>
                    )}

                    <span className={v.isOmittedInEdition ? 'italic text-[var(--oria-text-tertiary)]' : ''}>
                      {v.isOmittedInEdition
                        ? '[Verse omitted or combined in this edition]'
                        : renderSpokenText(v.text, isSpeakingThis)}
                    </span>

                    {(isBm || isFav || hasNote) && (
                      <span className="inline-flex items-center gap-1 ml-2 align-middle text-[var(--oria-accent)]">
                        {isBm && <Bookmark className="w-3 h-3" fill="currentColor" />}
                        {isFav && <Heart className="w-3 h-3 text-[var(--oria-error)]" fill="currentColor" />}
                        {hasNote && <NotebookPen className="w-3 h-3" />}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </article>
        )}

        {/* Chapter Footer Nav */}
        <footer className="mt-12 pt-6 border-t border-[var(--oria-divider)] flex items-center justify-between gap-4">
          <NeumorphicButton variant="secondary" onClick={() => navigateChapter(-1)}>
            <ChevronLeft className="w-4 h-4" />
            Previous
          </NeumorphicButton>
          <span className="text-[12px] text-[var(--oria-text-tertiary)] hidden sm:inline">
            Tap any verse for actions · ← / → chapters · Ctrl+K jump
          </span>
          <NeumorphicButton variant="primary" onClick={() => navigateChapter(1)}>
            Next Chapter
            <ChevronRight className="w-4 h-4" />
          </NeumorphicButton>
        </footer>
      </main>

      {/* Multi-verse Selection Floating Bar */}
      {selectedVerses.length > 0 && (
        <div className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-40 px-4 w-full max-w-lg">
          <div className="oria-raised-lg rounded-full border border-[var(--oria-accent)]/35 px-4 py-2 flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-bold text-[var(--oria-accent)] pl-2 whitespace-nowrap">
              {selectedVerses.length} selected
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="Copy verses"
                onClick={() => {
                  const text = selectedVerses
                    .map((v) => `${v.verseNumber} ${v.text}`)
                    .join(' ');
                  const ref = `${bookInfo?.englishName || usfmCode} ${chapterNum}:${selectedVerses[0].verseNumber}-${selectedVerses[selectedVerses.length - 1].verseNumber}`;
                  navigator.clipboard?.writeText(`"${text}" — ${ref} (${settings.defaultTranslation})`);
                  notify(`Copied ${ref}`);
                  setSelectedIds([]);
                }}
                className="p-2 rounded-full text-[var(--oria-text-secondary)] hover:text-[var(--oria-accent)] cursor-pointer"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Highlight Gold"
                onClick={() => {
                  selectedVerses.forEach((v) => setHighlight(v, 'amber' as HighlightColorKey));
                  notify(`Highlighted ${selectedVerses.length} verses`);
                  setSelectedIds([]);
                }}
                className="p-2 rounded-full cursor-pointer"
              >
                <span className="block w-4 h-4 rounded-full bg-[#e5b84b]" />
              </button>
              <button
                type="button"
                title="Bookmark range"
                onClick={() => {
                  const first = selectedVerses[0];
                  const last = selectedVerses[selectedVerses.length - 1];
                  toggleBookmark(first, {
                    endVerseNumber: last.verseNumber > first.verseNumber ? last.verseNumber : null,
                    label: `${selectedVerses.length} verse selection`,
                  });
                  notify('Bookmarked selection');
                  setSelectedIds([]);
                }}
                className="p-2 rounded-full text-[var(--oria-text-secondary)] hover:text-[var(--oria-accent)] cursor-pointer"
              >
                <Bookmark className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Ask AI Companion"
                onClick={() => {
                  const first = selectedVerses[0];
                  const combined = selectedVerses.map((v) => `${v.verseNumber}. ${v.text}`).join(' ');
                  const ref = formatReference(first.bookName, first.chapterNumber, first.verseNumber);
                  launchAi({
                    tab: 'chat',
                    prompt: `Explain these verses starting at ${ref}.`,
                    passage: {
                      usfmCode: first.usfmCode,
                      bookName: first.bookName,
                      chapterNumber: first.chapterNumber,
                      startVerse: first.verseNumber,
                      endVerse: selectedVerses[selectedVerses.length - 1].verseNumber,
                      translationCode: first.translationCode,
                      directText: combined,
                    },
                  });
                  setSelectedIds([]);
                }}
                className="p-2 rounded-full text-[var(--oria-accent)] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Cancel selection"
                onClick={() => setSelectedIds([])}
                className="p-2 rounded-full text-[var(--oria-text-tertiary)] hover:text-[var(--oria-error)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Book / Chapter Picker Modal */}
      <NeumorphicSheet
        open={showPicker}
        onClose={() => setShowPicker(false)}
        title={pickerBook ? (filteredPickerBooks.find((b) => b.usfmCode === pickerBook)?.name || pickerBook) : 'Select Book'}
        subtitle={pickerBook ? 'Choose a chapter' : `${settings.defaultTranslation} · 66 canonical books`}
        maxWidthClass="max-w-2xl"
      >
        {!pickerBook ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="oria-inset flex-1 min-w-[180px] flex items-center gap-2 rounded-full px-3.5 py-2">
                <Search className="w-4 h-4 text-[var(--oria-text-tertiary)]" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Filter books..."
                  className="w-full bg-transparent text-[13.5px] text-[var(--oria-text-primary)] focus:outline-none"
                />
              </div>
              {(['ALL', 'OT', 'NT'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPickerTestament(t)}
                  className={`px-3.5 py-2 rounded-full text-[12px] font-semibold cursor-pointer ${
                    pickerTestament === t
                      ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                      : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                  }`}
                >
                  {t === 'ALL' ? 'All' : t === 'OT' ? 'Old' : 'New'}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {filteredPickerBooks.map((b) => (
                <button
                  key={b.usfmCode}
                  type="button"
                  onClick={() => setPickerBook(b.usfmCode)}
                  className={`rounded-2xl p-3 text-left oria-pressable cursor-pointer ${
                    b.usfmCode === usfmCode
                      ? 'oria-inset ring-1 ring-[var(--oria-accent)]/45'
                      : 'oria-raised-sm'
                  }`}
                >
                  <p className="text-[13.5px] font-semibold text-[var(--oria-text-primary)] truncate">{b.name}</p>
                  <p className="text-[11px] text-[var(--oria-text-tertiary)]">{b.chapterCount} ch · {b.testament}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setPickerBook(null)}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--oria-accent)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> All books
            </button>
            <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
              {Array.from(
                {
                  length:
                    (books.find((b) => b.usfmCode === pickerBook)?.chapterCount ||
                      CANONICAL_BOOKS.find((b) => b.usfmCode === pickerBook)?.expectedChapters ||
                      1),
                },
                (_, i) => i + 1
              ).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    setUsfmCode(pickerBook);
                    setChapterNum(ch);
                    setFocusVerse(null);
                    setShowPicker(false);
                    setPickerBook(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`h-11 rounded-xl text-[14px] font-semibold tabular-nums cursor-pointer oria-pressable ${
                    pickerBook === usfmCode && ch === chapterNum
                      ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                      : 'oria-raised-sm text-[var(--oria-text-primary)]'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        )}
      </NeumorphicSheet>

      {/* Reader Appearance Sheet */}
      <NeumorphicSheet
        open={showTypography}
        onClose={() => setShowTypography(false)}
        title="Reader Appearance"
        subtitle="Customize font, spacing & layout"
      >
        <div className="space-y-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-text-tertiary)] mb-2.5">
              Typeface
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FONT_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => updateSettings({ readerFont: f.id })}
                  className={`rounded-2xl py-2.5 px-3 text-[14px] cursor-pointer ${f.className} ${
                    settings.readerFont === f.id
                      ? 'oria-inset ring-1 ring-[var(--oria-accent)] text-[var(--oria-accent)] font-semibold'
                      : 'oria-raised-sm text-[var(--oria-text-primary)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[12.5px] font-semibold text-[var(--oria-text-secondary)] mb-2">
              <span>Font Size</span>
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

          <div>
            <div className="flex justify-between text-[12.5px] font-semibold text-[var(--oria-text-secondary)] mb-2">
              <span>Line Spacing</span>
              <span className="tabular-nums text-[var(--oria-accent)]">{settings.lineSpacing.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={1.35}
              max={2.1}
              step={0.05}
              value={settings.lineSpacing}
              onChange={(e) => updateSettings({ lineSpacing: Number(e.target.value) })}
              className="w-full accent-[var(--oria-accent)]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[12.5px] font-semibold text-[var(--oria-text-secondary)] mb-2">
              <span>Paragraph Spacing</span>
              <span className="tabular-nums text-[var(--oria-accent)]">{settings.paragraphSpacing}px</span>
            </div>
            <input
              type="range"
              min={4}
              max={28}
              step={2}
              value={settings.paragraphSpacing}
              onChange={(e) => updateSettings({ paragraphSpacing: Number(e.target.value) })}
              className="w-full accent-[var(--oria-accent)]"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-[var(--oria-divider)]">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-medium text-[var(--oria-text-primary)]">Show verse numbers</span>
              <NeumorphicToggle
                checked={settings.showVerseNumbers}
                onChange={(v) => updateSettings({ showVerseNumbers: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-medium text-[var(--oria-text-primary)]">Show section headings</span>
              <NeumorphicToggle
                checked={settings.showSectionHeadings}
                onChange={(v) => updateSettings({ showSectionHeadings: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-medium text-[var(--oria-text-primary)]">Focus / full-screen mode</span>
              <NeumorphicToggle
                checked={settings.fullScreenReading}
                onChange={(v) => updateSettings({ fullScreenReading: v })}
              />
            </div>
          </div>
        </div>
      </NeumorphicSheet>

      {/* Verse Action, Share Card, Compare & Book Info Sheets */}
      <VerseActionSheet
        verse={actionVerse}
        onClose={() => setActionVerse(null)}
        onListenFromHere={(v) => startChapterAudio(v.verseNumber)}
        onOpenCompare={() => setShowCompare(true)}
        onOpenShareCard={(v) => setShareVerse(v)}
        onNavigateVerse={(u, ch, vn) => {
          setUsfmCode(u);
          setChapterNum(ch);
          setFocusVerse(vn);
        }}
      />

      <ShareCardSheet verse={shareVerse} onClose={() => setShareVerse(null)} />

      <CompareTranslationsSheet
        open={showCompare}
        onClose={() => setShowCompare(false)}
        usfmCode={usfmCode}
        bookName={bookInfo?.englishName || usfmCode}
        chapterNumber={chapterNum}
        highlightVerse={focusVerse}
      />

      <BookIntroSheet
        usfmCode={showBookIntro ? usfmCode : null}
        onClose={() => setShowBookIntro(false)}
        onNavigateVerse={(u, ch, vn) => {
          setUsfmCode(u);
          setChapterNum(ch);
          setFocusVerse(vn);
        }}
      />

      {/* Floating Scroll to Top button for long chapters */}
      {showScrollTop && selectedVerses.length === 0 && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          title="Back to top"
          className="fixed right-4 sm:right-6 lg:right-8 bottom-24 lg:bottom-8 z-30 h-11 w-11 rounded-full oria-raised-lg flex items-center justify-center text-[var(--oria-accent)] cursor-pointer oria-pressable animate-oria-fade"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
