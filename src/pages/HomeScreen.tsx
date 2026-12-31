import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Heart,
  Library,
  Pause,
  Search,
  Sparkles,
  Sun,
  Moon,
  Volume2,
  X,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import {
  CURATED_VOTD_REFS,
  formatReference,
  getDayOfYear,
  getGreetingForHour,
  parseReferenceInput,
} from '../data/catalog';
import { DEVOTIONALS } from '../data/seedPlans';
import { fetchVerse, searchBible } from '../services/bibleApi';
import { BibleVerse } from '../types/oria';
import { NeumorphicButton, NeumorphicIconButton, NeumorphicProgressRing, SectionHeader } from '../components/Neumorphic';
import { PWAInstallButton } from '../components/WebPolish';

const TOTAL_BIBLE_CHAPTERS = 1189;

export const HomeScreen: React.FC = () => {
  const {
    settings,
    cycleThemeMode,
    bookmarks,
    favourites,
    readingHistory,
    searchHistory,
    recordSearch,
    removeSearchHistoryItem,
    plans,
    planDays,
    completedPlanDays,
    togglePlanDay,
    openBiblePassage,
    openStudyTab,
    launchAi,
    toggleBookmark,
    audioState,
    speakSingle,
    pauseAudio,
    notify,
    uniqueChaptersRead,
  } = useOria();

  const now = useMemo(() => new Date(), []);
  const dayOfYear = useMemo(() => getDayOfYear(now), [now]);
  const greetingBase = getGreetingForHour(now.getHours());
  const greeting = settings.userDisplayName.trim()
    ? `${greetingBase}, ${settings.userDisplayName.trim().split(/\s+/)[0]}`
    : greetingBase;
  const formattedDate = useMemo(
    () =>
      now.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    [now]
  );

  // Verse of the Day
  const votdRef = CURATED_VOTD_REFS[dayOfYear % CURATED_VOTD_REFS.length];
  const [votdVerse, setVotdVerse] = useState<BibleVerse | null>(null);
  const [votdLoading, setVotdLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setVotdLoading(true);
    fetchVerse(settings.defaultTranslation, votdRef.usfmCode, votdRef.chapter, votdRef.verse)
      .then((v) => {
        if (alive) setVotdVerse(v);
      })
      .finally(() => {
        if (alive) setVotdLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [settings.defaultTranslation, votdRef.chapter, votdRef.usfmCode, votdRef.verse]);

  const votdBookmarked = votdVerse ? bookmarks.some((b) => b.verseId === votdVerse.id) : false;
  const votdAudioLabel = votdVerse ? `VOTD_${votdVerse.id}` : '';
  const isVotdSpeaking = audioState.isSpeaking && audioState.activeLabel === votdAudioLabel;

  // Quick search
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<BibleVerse[] | null>(null);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searching, setSearching] = useState(false);

  const parsedJump = useMemo(() => parseReferenceInput(query), [query]);

  const runQuickSearch = async (raw: string) => {
    const clean = raw.trim();
    if (!clean) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const res = await searchBible(settings.defaultTranslation, clean, { limit: 12 });
      setSearchResults(res.results);
      setSearchTotal(res.totalMatches);
      recordSearch(clean, res.totalMatches);
    } catch {
      notify('Unable to search Scripture right now.');
    } finally {
      setSearching(false);
    }
  };

  // Continue reading
  const lastRead = readingHistory[0] || {
    id: 'default',
    usfmCode: 'PSA',
    bookName: 'Psalms',
    chapterNumber: 23,
    verseNumber: 1,
    translationCode: settings.defaultTranslation,
    visitedAt: Date.now(),
  };

  // Active plan
  const activePlan = plans.find((p) => p.isActive) || plans[0];
  const activePlanDays = useMemo(
    () => planDays.filter((d) => d.planId === activePlan?.id).sort((a, b) => a.dayNumber - b.dayNumber),
    [activePlan?.id, planDays]
  );
  const completedSet = useMemo(
    () => new Set(activePlan ? completedPlanDays[activePlan.id] || [] : []),
    [activePlan, completedPlanDays]
  );
  const completedCount = activePlanDays.filter((d) => completedSet.has(d.dayNumber)).length;
  const planProgress = activePlanDays.length > 0 ? completedCount / activePlanDays.length : 0;
  const nextPlanDay = activePlanDays.find((d) => !completedSet.has(d.dayNumber)) || activePlanDays[0];

  // Devotional
  const devotional = DEVOTIONALS[dayOfYear % DEVOTIONALS.length];
  const [devotionalExpanded, setDevotionalExpanded] = useState(false);

  const recentChapters = useMemo(() => {
    const seen = new Set<string>();
    return readingHistory.filter((item) => {
      const key = `${item.usfmCode}_${item.chapterNumber}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 8);
  }, [readingHistory]);

  const themeIcon =
    settings.themeMode === 'dark' || settings.themeMode === 'amoled' ? (
      <Moon className="w-[18px] h-[18px]" />
    ) : (
      <Sun className="w-[18px] h-[18px]" />
    );

  const handleCopyVotd = () => {
    if (!votdVerse) return;
    const ref = formatReference(votdVerse.bookName, votdVerse.chapterNumber, votdVerse.verseNumber);
    navigator.clipboard?.writeText(`"${votdVerse.text}" — ${ref} (${votdVerse.translationCode})`);
    notify(`Copied ${ref}`);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10 pt-6 lg:pt-8 pb-28 lg:pb-14 space-y-7 animate-oria-fade">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 mb-2">
            <img
              src="/images/img_oria_logo.png"
              alt="ORIA"
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-lg object-cover shadow-sm"
            />
            <span className="font-display text-[13px] font-semibold tracking-[0.26em] text-[var(--oria-accent)]">
              ORIA
            </span>
          </div>
          <h1 className="font-display text-[36px] sm:text-[42px] font-semibold leading-[1.06] text-[var(--oria-text-primary)]">
            {greeting}
          </h1>
          <p className="mt-1 text-[13px] text-[var(--oria-text-tertiary)]">
            {formattedDate} · {settings.defaultTranslation} Sanctuary
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton compact className="lg:hidden" />
          <NeumorphicIconButton
            icon={themeIcon}
            label={`Switch theme (current: ${settings.themeMode})`}
            onClick={cycleThemeMode}
            title={`Theme: ${settings.themeMode}`}
          />
        </div>
      </header>

      {/* Quick Search */}
      <section className="space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (parsedJump && query.trim().length <= 24) {
              openBiblePassage(parsedJump.usfmCode, parsedJump.chapterNumber, parsedJump.verseNumber);
              return;
            }
            runQuickSearch(query);
          }}
          className="oria-inset flex items-center gap-3 rounded-full px-4 py-2 min-h-[54px]"
        >
          <Search className="w-[18px] h-[18px] shrink-0 text-[var(--oria-text-tertiary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value.trim()) setSearchResults(null);
            }}
            placeholder="Search words, themes, or jump (e.g. Psalm 23)"
            className="w-full bg-transparent text-[14.5px] text-[var(--oria-text-primary)] placeholder:text-[var(--oria-text-tertiary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                setSearchResults(null);
              }}
              className="p-1.5 rounded-full text-[var(--oria-text-tertiary)] hover:text-[var(--oria-text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <NeumorphicButton
            type="submit"
            variant="primary"
            size="sm"
            disabled={!query.trim() || searching}
          >
            {parsedJump ? 'Open' : searching ? 'Finding…' : 'Search'}
          </NeumorphicButton>
        </form>

        {/* Jump shortcut */}
        {parsedJump && (
          <button
            type="button"
            onClick={() => openBiblePassage(parsedJump.usfmCode, parsedJump.chapterNumber, parsedJump.verseNumber)}
            className="oria-raised-sm w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left cursor-pointer oria-pressable"
          >
            <span className="text-[13.5px] font-medium text-[var(--oria-text-primary)]">
              Jump directly to <strong className="text-[var(--oria-accent)]">{query.trim()}</strong>
            </span>
            <ArrowRight className="w-4 h-4 text-[var(--oria-accent)] shrink-0" />
          </button>
        )}

        {/* Recent Search Chips */}
        {!searchResults && searchHistory.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto oria-no-scrollbar pb-1">
            {searchHistory.slice(0, 7).map((item) => (
              <div
                key={item.id}
                className="oria-raised-sm inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-1.5 py-1.5 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => {
                    setQuery(item.query);
                    runQuickSearch(item.query);
                  }}
                  className="text-[12.5px] font-medium text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)] cursor-pointer whitespace-nowrap"
                >
                  {item.query}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${item.query}`}
                  onClick={() => removeSearchHistoryItem(item.id)}
                  className="p-1 rounded-full text-[var(--oria-text-tertiary)] hover:text-[var(--oria-error)] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Inline search results */}
        {searchResults && (
          <div className="oria-raised rounded-[24px] p-4 sm:p-5 space-y-3 animate-oria-fade">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">
                {searchTotal} {searchTotal === 1 ? 'match' : 'matches'} in {settings.defaultTranslation}
              </p>
              <button
                type="button"
                onClick={() => openStudyTab('search')}
                className="text-[12.5px] font-semibold text-[var(--oria-accent)] hover:opacity-80 cursor-pointer whitespace-nowrap"
              >
                Advanced search
              </button>
            </div>
            {searchResults.length === 0 ? (
              <p className="py-4 text-[13.5px] text-[var(--oria-text-tertiary)]">
                No verses found for “{query}”. Try another word or translation.
              </p>
            ) : (
              <div className="divide-y divide-[var(--oria-divider)]">
                {searchResults.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => openBiblePassage(v.usfmCode, v.chapterNumber, v.verseNumber)}
                    className="w-full py-3 text-left group cursor-pointer"
                  >
                    <p className="text-[12.5px] font-semibold text-[var(--oria-accent)] group-hover:underline">
                      {formatReference(v.bookName, v.chapterNumber, v.verseNumber)}
                    </p>
                    <p className="mt-1 font-scripture-lora text-[14.5px] leading-relaxed text-[var(--oria-text-primary)] line-clamp-2">
                      {v.text}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Main Bento Grid: Verse of the Day + Continue Reading */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Verse of the Day */}
        <article className="lg:col-span-7 relative overflow-hidden rounded-[28px] oria-raised-lg border border-[var(--oria-border-subtle)] flex flex-col justify-between min-h-[290px]">
          <img
            src="/images/img_verse_day_bg.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
            style={{ opacity: 'var(--oria-artwork-opacity)' }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in srgb, var(--oria-surface-elevated) 72%, transparent) 0%, color-mix(in srgb, var(--oria-surface-elevated) 92%, transparent) 100%)',
            }}
          />

          <div className="relative z-10 p-6 sm:p-8 flex flex-col flex-1 justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oria-accent)]">
                Verse of the Day · {settings.defaultTranslation}
              </p>
              {votdLoading ? (
                <div className="mt-5 space-y-2.5 animate-pulse">
                  <div className="h-5 w-full rounded bg-[var(--oria-divider)]" />
                  <div className="h-5 w-5/6 rounded bg-[var(--oria-divider)]" />
                  <div className="h-4 w-32 rounded bg-[var(--oria-divider)] mt-4" />
                </div>
              ) : votdVerse ? (
                <>
                  <blockquote className="mt-4 font-display text-[26px] sm:text-[31px] font-medium leading-[1.28] text-[var(--oria-text-primary)]">
                    “{votdVerse.text}”
                  </blockquote>
                  <button
                    type="button"
                    onClick={() => openBiblePassage(votdVerse.usfmCode, votdVerse.chapterNumber, votdVerse.verseNumber)}
                    className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--oria-accent)] hover:opacity-80 cursor-pointer"
                  >
                    <span>{formatReference(votdVerse.bookName, votdVerse.chapterNumber, votdVerse.verseNumber)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <p className="mt-4 text-[14px] text-[var(--oria-text-secondary)]">
                  Unable to load today&apos;s verse. Open the Bible reader to browse Scripture offline.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--oria-divider)]">
              <div className="flex items-center gap-2">
                <NeumorphicIconButton
                  size="sm"
                  active={votdBookmarked}
                  label={votdBookmarked ? 'Remove bookmark' : 'Bookmark verse'}
                  icon={<Bookmark className="w-4 h-4" fill={votdBookmarked ? 'currentColor' : 'none'} />}
                  onClick={() => {
                    if (!votdVerse) return;
                    toggleBookmark(votdVerse);
                    notify(votdBookmarked ? 'Bookmark removed' : 'Verse bookmarked');
                  }}
                />
                <NeumorphicIconButton
                  size="sm"
                  active={isVotdSpeaking}
                  label={isVotdSpeaking ? 'Pause audio' : 'Listen to verse'}
                  icon={isVotdSpeaking ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  onClick={() => {
                    if (!votdVerse) return;
                    if (isVotdSpeaking) {
                      pauseAudio();
                    } else {
                      const ref = formatReference(votdVerse.bookName, votdVerse.chapterNumber, votdVerse.verseNumber);
                      speakSingle(votdAudioLabel, ref, `${ref}. ${votdVerse.text}`);
                    }
                  }}
                />
                <NeumorphicIconButton
                  size="sm"
                  label="Copy verse"
                  icon={<Copy className="w-4 h-4" />}
                  onClick={handleCopyVotd}
                />
              </div>

              <NeumorphicButton
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!votdVerse) return;
                  launchAi({
                    tab: 'chat',
                    prompt: `Help me reflect on ${formatReference(votdVerse.bookName, votdVerse.chapterNumber, votdVerse.verseNumber)}.`,
                    passage: {
                      usfmCode: votdVerse.usfmCode,
                      bookName: votdVerse.bookName,
                      chapterNumber: votdVerse.chapterNumber,
                      startVerse: votdVerse.verseNumber,
                      translationCode: votdVerse.translationCode,
                      directText: votdVerse.text,
                    },
                  });
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Reflect
              </NeumorphicButton>
            </div>
          </div>
        </article>

        {/* Right column: Continue Reading + Metrics */}
        <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
          <div className="oria-raised rounded-[26px] p-6 flex flex-col justify-between gap-5 flex-1">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--oria-text-tertiary)]">
                Continue Reading
              </p>
              <h2 className="mt-2 font-display text-[32px] font-semibold leading-tight text-[var(--oria-text-primary)]">
                {lastRead.bookName} {lastRead.chapterNumber}
              </h2>
              <p className="mt-1 text-[13px] text-[var(--oria-text-secondary)]">
                {lastRead.translationCode} · Pick up right where you paused
              </p>
            </div>
            <div className="flex items-center gap-3">
              <NeumorphicButton
                variant="primary"
                onClick={() => openBiblePassage(lastRead.usfmCode, lastRead.chapterNumber)}
                className="flex-1"
              >
                <BookOpen className="w-4 h-4" />
                Open Chapter
              </NeumorphicButton>
              <NeumorphicButton variant="secondary" onClick={() => openStudyTab('notes')}>
                Notes
              </NeumorphicButton>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => openStudyTab('insights')}
              className="oria-raised rounded-[24px] p-5 text-left oria-pressable cursor-pointer"
            >
              <div className="flex items-center justify-between text-[var(--oria-accent)]">
                <Library className="w-4 h-4" />
                <span className="text-[11px] font-medium text-[var(--oria-text-tertiary)]">5/5 Bibles</span>
              </div>
              <p className="mt-3 text-[26px] font-bold tabular-nums leading-none text-[var(--oria-text-primary)]">
                {uniqueChaptersRead}
              </p>
              <p className="mt-1 text-[12px] text-[var(--oria-text-tertiary)]">
                of {TOTAL_BIBLE_CHAPTERS.toLocaleString()} chapters
              </p>
            </button>

            <button
              type="button"
              onClick={() => openStudyTab('bookmarks')}
              className="oria-raised rounded-[24px] p-5 text-left oria-pressable cursor-pointer"
            >
              <div className="flex items-center justify-between text-[var(--oria-accent)]">
                <Heart className="w-4 h-4" />
                <span className="text-[11px] font-medium text-[var(--oria-text-tertiary)]">
                  {bookmarks.length} saved
                </span>
              </div>
              <p className="mt-3 text-[26px] font-bold tabular-nums leading-none text-[var(--oria-text-primary)]">
                {favourites.length}
              </p>
              <p className="mt-1 text-[12px] text-[var(--oria-text-tertiary)]">
                Favourite verses
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Daily Rhythms Row: Active Reading Plan + Daily Devotional side-by-side on Desktop */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {activePlan && (
          <div className="xl:col-span-7 flex flex-col gap-4">
            <SectionHeader
              title="Daily Reading Plan"
              subtitle={`${activePlan.category} · ${activePlan.totalDays} days`}
              actionLabel="All Plans"
              onAction={() => openStudyTab('plans')}
            />
            <div className="oria-raised rounded-[28px] p-6 flex flex-col sm:flex-row sm:items-center gap-6 flex-1">
              <NeumorphicProgressRing
                progress={planProgress}
                centerLabel={`${completedCount}/${activePlanDays.length}`}
                centerSublabel="Days"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)] leading-tight">
                  {activePlan.title}
                </h3>
                {nextPlanDay && (
                  <>
                    <p className="mt-1 text-[13.5px] font-medium text-[var(--oria-accent)]">
                      Day {nextPlanDay.dayNumber} · {nextPlanDay.passageLabel} — {nextPlanDay.title}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--oria-text-secondary)]">
                      {nextPlanDay.reflection}
                    </p>
                  </>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {nextPlanDay && (
                    <>
                      <NeumorphicButton
                        variant="primary"
                        size="sm"
                        onClick={() => openBiblePassage(nextPlanDay.usfmCode, nextPlanDay.chapterNumber)}
                      >
                        Read {nextPlanDay.passageLabel}
                      </NeumorphicButton>
                      <NeumorphicButton
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          const isDone = completedSet.has(nextPlanDay.dayNumber);
                          togglePlanDay(activePlan.id, nextPlanDay.dayNumber);
                          notify(isDone ? `Unmarked Day ${nextPlanDay.dayNumber}` : `Marked Day ${nextPlanDay.dayNumber} complete`);
                        }}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {completedSet.has(nextPlanDay.dayNumber) ? 'Completed' : 'Mark Done'}
                      </NeumorphicButton>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Daily Devotional */}
        <div className={`${activePlan ? 'xl:col-span-5' : 'xl:col-span-12'} flex flex-col gap-4`}>
          <SectionHeader
            title="Daily Devotional"
            subtitle={`${devotional.theme} · ${devotional.readMinutes} min read`}
          />
          <article className="oria-raised rounded-[28px] overflow-hidden flex flex-col flex-1">
          <div className="relative h-36 sm:h-44 overflow-hidden">
            <img
              src="/images/img_devotional_dawn.jpg"
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6 text-white">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200">
                {devotional.verseReference}
              </p>
              <h3 className="font-display text-[28px] sm:text-[32px] font-semibold leading-tight">
                {devotional.title}
              </h3>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="font-scripture-lora italic text-[16px] leading-relaxed text-[var(--oria-text-primary)]">
              “{devotional.openingQuote}”
            </p>
            {devotionalExpanded && (
              <div className="space-y-4 pt-2 border-t border-[var(--oria-divider)] animate-oria-fade">
                <p className="text-[14.5px] leading-[1.72] text-[var(--oria-text-secondary)]">
                  {devotional.reflection}
                </p>
                <div className="oria-inset rounded-2xl p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-accent)]">
                    Prayer Prompt
                  </p>
                  <p className="mt-1.5 font-scripture-lora text-[14.5px] leading-relaxed text-[var(--oria-text-primary)]">
                    {devotional.prayerPrompt}
                  </p>
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <NeumorphicButton
                variant="secondary"
                size="sm"
                onClick={() => setDevotionalExpanded((v) => !v)}
              >
                {devotionalExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {devotionalExpanded ? 'Hide Reflection' : 'Read Reflection'}
              </NeumorphicButton>
              <NeumorphicButton
                variant="ghost"
                size="sm"
                onClick={() => openBiblePassage(devotional.usfmCode, devotional.chapterNumber)}
              >
                Open Chapter <ArrowRight className="w-3.5 h-3.5" />
              </NeumorphicButton>
            </div>
            </div>
          </article>
        </div>
      </section>

      {/* Recently Read Carousel */}
      {recentChapters.length > 0 && (
        <section className="space-y-3">
          <SectionHeader title="Recently Read" />
          <div className="flex gap-3 overflow-x-auto oria-no-scrollbar pb-2">
            {recentChapters.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openBiblePassage(item.usfmCode, item.chapterNumber)}
                className="oria-raised-sm shrink-0 rounded-2xl px-4 py-3 text-left oria-pressable cursor-pointer min-w-[144px]"
              >
                <p className="font-display text-[20px] font-semibold text-[var(--oria-text-primary)] leading-tight">
                  {item.bookName} {item.chapterNumber}
                </p>
                <p className="mt-1 text-[11.5px] text-[var(--oria-text-tertiary)]">{item.translationCode}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Favourite Verses Preview */}
      {favourites.length > 0 && (
        <section className="space-y-3">
          <SectionHeader
            title="Favourite Verses"
            actionLabel="All Saved"
            onAction={() => openStudyTab('bookmarks')}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favourites.slice(0, 4).map((fav) => (
              <button
                key={fav.id}
                type="button"
                onClick={() => openBiblePassage(fav.usfmCode, fav.chapterNumber, fav.verseNumber)}
                className="oria-raised rounded-[22px] p-5 text-left oria-pressable cursor-pointer"
              >
                <p className="text-[12px] font-semibold text-[var(--oria-accent)]">
                  {formatReference(fav.bookName, fav.chapterNumber, fav.verseNumber)} · {fav.translationCode}
                </p>
                <p className="mt-2 font-scripture-lora text-[14.5px] leading-relaxed text-[var(--oria-text-primary)] line-clamp-3">
                  “{fav.verseText}”
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
