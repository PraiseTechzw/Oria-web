import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  FolderPlus,
  Globe,
  Highlighter,
  Library,
  NotebookPen,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import { CANONICAL_BOOKS, formatReference, HIGHLIGHT_SWATCHES, parseReferenceInput } from '../data/catalog';
import { BOOK_INTRODUCTIONS } from '../data/bookIntroductions';
import { STRONGS_ENTRIES } from '../data/referenceData';
import { searchBible } from '../services/bibleApi';
import { BibleVerse, HighlightColorKey, StudyTab } from '../types/oria';
import { EmptyState, NeumorphicButton, NeumorphicProgressRing, NeumorphicSheet } from '../components/Neumorphic';
import { MemoryVersesPanel, WorldExplorerPanel } from '../components/StudyWorldAndMemory';

const STUDY_TABS: { id: StudyTab; label: string; icon: React.ReactNode }[] = [
  { id: 'search', label: 'Search', icon: <Search className="w-3.5 h-3.5" /> },
  { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark className="w-3.5 h-3.5" /> },
  { id: 'highlights', label: 'Highlights', icon: <Highlighter className="w-3.5 h-3.5" /> },
  { id: 'notes', label: 'Notes', icon: <NotebookPen className="w-3.5 h-3.5" /> },
  { id: 'plans', label: 'Plans', icon: <CalendarDays className="w-3.5 h-3.5" /> },
  { id: 'tools', label: 'Reference', icon: <Library className="w-3.5 h-3.5" /> },
  { id: 'world', label: 'World', icon: <Globe className="w-3.5 h-3.5" /> },
  { id: 'memory', label: 'Memory', icon: <Brain className="w-3.5 h-3.5" /> },
  { id: 'insights', label: 'Insights', icon: <BarChart3 className="w-3.5 h-3.5" /> },
];

export const StudyScreen: React.FC = () => {
  const {
    studyInitialTab,
    settings,
    bookmarks,
    bookmarkFolders,
    addBookmarkFolder,
    removeBookmarkFolder,
    removeBookmark,
    highlights,
    notes,
    saveNote,
    deleteNote,
    plans,
    planDays,
    completedPlanDays,
    activatePlan,
    togglePlanDay,
    createCustomPlan,
    readingHistory,
    searchHistory,
    recordSearch,
    quizAttempts,
    openBiblePassage,
    openStudyTab,
    notify,
    uniqueChaptersRead,
    favourites,
  } = useOria();

  const [tab, setTab] = useState<StudyTab>(studyInitialTab);

  useEffect(() => {
    setTab(studyInitialTab);
  }, [studyInitialTab]);

  // --- SEARCH STATE ---
  const [searchQ, setSearchQ] = useState('');
  const [searchTestament, setSearchTestament] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [searchBook, setSearchBook] = useState('');
  const [searchExact, setSearchExact] = useState(false);
  const [searchResults, setSearchResults] = useState<BibleVerse[]>([]);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);

  const runSearch = async (q = searchQ) => {
    const clean = q.trim();
    if (!clean) return;
    setSearching(true);
    setSearched(true);
    try {
      const res = await searchBible(settings.defaultTranslation, clean, {
        testament: searchTestament,
        book: searchBook || undefined,
        exact: searchExact,
        limit: 60,
      });
      setSearchResults(res.results);
      setSearchTotal(res.totalMatches);
      recordSearch(clean, res.totalMatches);
    } catch {
      notify('Unable to complete Scripture search.');
    } finally {
      setSearching(false);
    }
  };

  // --- BOOKMARKS STATE ---
  const [selectedFolder, setSelectedFolder] = useState<string>('ALL');
  const [newFolderName, setNewFolderName] = useState('');

  // --- HIGHLIGHTS STATE ---
  const [hlFilter, setHlFilter] = useState<HighlightColorKey | 'ALL'>('ALL');

  // --- NOTES STATE ---
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteTags, setNoteTags] = useState('');

  // --- PLANS STATE ---
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(plans.find((p) => p.isActive)?.id || null);
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [newPlanTitle, setNewPlanTitle] = useState('');
  const [newPlanBook, setNewPlanBook] = useState('PSA');
  const [newPlanStartCh, setNewPlanStartCh] = useState('1');
  const [newPlanDaysCount, setNewPlanDaysCount] = useState('5');

  // --- REFERENCE TOOLS STATE ---
  const [toolMode, setToolMode] = useState<'strongs' | 'intros'>('strongs');
  const [strongsLang, setStrongsLang] = useState<'ALL' | 'HEBREW' | 'GREEK'>('ALL');
  const [toolQuery, setToolQuery] = useState('');
  const [introTestament, setIntroTestament] = useState<'ALL' | 'OT' | 'NT'>('ALL');

  const otChaptersRead = useMemo(() => {
    const set = new Set<string>();
    readingHistory.forEach((h) => {
      const book = CANONICAL_BOOKS.find((b) => b.usfmCode === h.usfmCode);
      if (book?.testament === 'OT') set.add(`${h.usfmCode}_${h.chapterNumber}`);
    });
    return set.size;
  }, [readingHistory]);

  const ntChaptersRead = Math.max(0, uniqueChaptersRead - otChaptersRead);
  const swatchMap = useMemo(() => Object.fromEntries(HIGHLIGHT_SWATCHES.map((s) => [s.key, s])), []);

  const filteredStrongs = useMemo(() => {
    const q = toolQuery.trim().toLowerCase();
    return STRONGS_ENTRIES.filter((e) => {
      if (strongsLang !== 'ALL' && e.language !== strongsLang) return false;
      if (!q) return true;
      return (
        e.strongsNumber.toLowerCase().includes(q) ||
        e.transliteration.toLowerCase().includes(q) ||
        e.gloss.toLowerCase().includes(q) ||
        e.definition.toLowerCase().includes(q)
      );
    });
  }, [strongsLang, toolQuery]);

  const filteredIntros = useMemo(() => {
    const q = toolQuery.trim().toLowerCase();
    return BOOK_INTRODUCTIONS.filter((b) => {
      if (introTestament !== 'ALL' && b.testament !== introTestament) return false;
      if (!q) return true;
      return (
        b.bookName.toLowerCase().includes(q) ||
        b.theme.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    });
  }, [introTestament, toolQuery]);

  const openNoteEditor = (existing?: (typeof notes)[number]) => {
    if (existing) {
      setEditingNoteId(existing.id);
      setNoteTitle(existing.title);
      setNoteBody(existing.body);
      setNoteTags(existing.tags.join(', '));
    } else {
      setEditingNoteId(null);
      setNoteTitle('');
      setNoteBody('');
      setNoteTags('');
    }
    setShowNoteModal(true);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10 pt-6 lg:pt-8 pb-28 lg:pb-14 space-y-6 animate-oria-fade">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oria-accent)]">
          Personal Library
        </p>
        <h1 className="mt-1 font-display text-[38px] sm:text-[44px] font-semibold leading-none text-[var(--oria-text-primary)]">
          Study Studio
        </h1>
      </header>

      {/* Scrollable Horizontal Sub-tab Bar */}
      <nav className="flex gap-2 overflow-x-auto oria-no-scrollbar pb-1" aria-label="Study sections">
        {STUDY_TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                openStudyTab(t.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active
                  ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)] shadow-sm'
                  : 'oria-raised-sm text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* SEARCH */}
      {tab === 'search' && (
        <div className="space-y-5">
          <div className="oria-raised rounded-[26px] p-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const jump = parseReferenceInput(searchQ);
                if (jump) {
                  openBiblePassage(jump.usfmCode, jump.chapterNumber, jump.verseNumber);
                  return;
                }
                runSearch();
              }}
              className="oria-inset flex items-center gap-3 rounded-full px-4 py-2"
            >
              <Search className="w-4 h-4 text-[var(--oria-text-tertiary)] shrink-0" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search Scripture or jump to a verse..."
                className="w-full bg-transparent text-[14.5px] text-[var(--oria-text-primary)] focus:outline-none"
              />
              {searchQ && (
                <button type="button" onClick={() => setSearchQ('')} className="p-1 text-[var(--oria-text-tertiary)] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
              <NeumorphicButton type="submit" variant="primary" size="sm" disabled={!searchQ.trim() || searching}>
                {searching ? 'Searching…' : 'Search'}
              </NeumorphicButton>
            </form>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex gap-1.5">
                {(['ALL', 'OT', 'NT'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSearchTestament(t)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                      searchTestament === t
                        ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                        : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                    }`}
                  >
                    {t === 'ALL' ? 'All' : t === 'OT' ? 'Old Testament' : 'New Testament'}
                  </button>
                ))}
              </div>
              <select
                value={searchBook}
                onChange={(e) => setSearchBook(e.target.value)}
                className="oria-inset rounded-xl px-3 py-1.5 text-[12.5px] text-[var(--oria-text-primary)]"
              >
                <option value="">All Books</option>
                {CANONICAL_BOOKS.filter((b) => searchTestament === 'ALL' || b.testament === searchTestament).map((b) => (
                  <option key={b.usfmCode} value={b.usfmCode}>{b.englishName}</option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--oria-text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={searchExact}
                  onChange={(e) => setSearchExact(e.target.checked)}
                  className="accent-[var(--oria-accent)]"
                />
                Exact phrase
              </label>
            </div>
          </div>

          {!searched && searchHistory.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setSearchQ(h.query);
                    runSearch(h.query);
                  }}
                  className="oria-raised-sm rounded-full px-3.5 py-1.5 text-[12.5px] text-[var(--oria-text-secondary)] cursor-pointer"
                >
                  {h.query}
                </button>
              ))}
            </div>
          )}

          {searched && (
            <div className="oria-raised rounded-[26px] p-5 space-y-3">
              <p className="text-[12.5px] font-semibold text-[var(--oria-text-secondary)]">
                {searchTotal} {searchTotal === 1 ? 'result' : 'results'} in {settings.defaultTranslation}
              </p>
              {searchResults.length === 0 ? (
                <EmptyState
                  icon={<Search className="w-5 h-5" />}
                  title="No matching verses"
                  message="Try loosening your book filter or disabling exact phrase matching."
                />
              ) : (
                <div className="divide-y divide-[var(--oria-divider)]">
                  {searchResults.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => openBiblePassage(v.usfmCode, v.chapterNumber, v.verseNumber)}
                      className="w-full py-3.5 text-left group cursor-pointer"
                    >
                      <p className="text-[12.5px] font-semibold text-[var(--oria-accent)] group-hover:underline">
                        {formatReference(v.bookName, v.chapterNumber, v.verseNumber)}
                      </p>
                      <p className="mt-1 font-scripture-lora text-[14.5px] leading-relaxed text-[var(--oria-text-primary)]">
                        {v.text}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* BOOKMARKS */}
      {tab === 'bookmarks' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedFolder('ALL')}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                selectedFolder === 'ALL'
                  ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                  : 'oria-raised-sm text-[var(--oria-text-secondary)]'
              }`}
            >
              All ({bookmarks.length})
            </button>
            {bookmarkFolders.map((f) => (
              <div key={f.id} className="inline-flex items-center gap-1 oria-raised-sm rounded-full pl-3.5 pr-1.5 py-1">
                <button
                  type="button"
                  onClick={() => setSelectedFolder(f.id)}
                  className={`text-[12px] font-semibold cursor-pointer ${
                    selectedFolder === f.id ? 'text-[var(--oria-accent)]' : 'text-[var(--oria-text-secondary)]'
                  }`}
                >
                  {f.name}
                </button>
                <button
                  type="button"
                  aria-label={`Delete folder ${f.name}`}
                  onClick={() => {
                    removeBookmarkFolder(f.id);
                    if (selectedFolder === f.id) setSelectedFolder('ALL');
                  }}
                  className="p-1 text-[var(--oria-text-tertiary)] hover:text-[var(--oria-error)] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newFolderName.trim()) return;
              addBookmarkFolder(newFolderName);
              setNewFolderName('');
              notify('Folder created');
            }}
            className="flex gap-2 max-w-sm"
          >
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="New folder name..."
              className="flex-1 oria-inset rounded-full px-4 py-2 text-[13px] text-[var(--oria-text-primary)] focus:outline-none"
            />
            <NeumorphicButton type="submit" variant="secondary" size="sm" disabled={!newFolderName.trim()}>
              <FolderPlus className="w-4 h-4" /> Add
            </NeumorphicButton>
          </form>

          {(() => {
            const items = selectedFolder === 'ALL' ? bookmarks : bookmarks.filter((b) => b.folderId === selectedFolder);
            if (items.length === 0) {
              return (
                <EmptyState
                  icon={<Bookmark className="w-5 h-5" />}
                  title="No bookmarks yet"
                  message="Tap any verse inside the Bible reader to save bookmarks with labels and folders."
                  actionLabel="Open Bible"
                  onAction={() => openBiblePassage('PSA', 23)}
                />
              );
            }
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {items.map((bm) => (
                  <div key={bm.id} className="oria-raised rounded-[24px] p-5 flex flex-col justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openBiblePassage(bm.usfmCode, bm.chapterNumber, bm.verseNumber)}
                      className="text-left cursor-pointer"
                    >
                      <p className="text-[12.5px] font-bold text-[var(--oria-accent)]">
                        {formatReference(bm.bookName, bm.chapterNumber, bm.verseNumber)}
                        {bm.endVerseNumber ? `–${bm.endVerseNumber}` : ''} · {bm.translationCode}
                      </p>
                      {bm.label && <p className="text-[13px] font-semibold text-[var(--oria-text-primary)] mt-1">{bm.label}</p>}
                      <p className="mt-2 font-scripture-lora text-[14px] leading-relaxed text-[var(--oria-text-secondary)] line-clamp-3">
                        “{bm.verseText}”
                      </p>
                    </button>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeBookmark(bm.id)}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--oria-error)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* HIGHLIGHTS */}
      {tab === 'highlights' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setHlFilter('ALL')}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                hlFilter === 'ALL' ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
              }`}
            >
              All ({highlights.length})
            </button>
            {HIGHLIGHT_SWATCHES.map((sw) => (
              <button
                key={sw.key}
                type="button"
                onClick={() => setHlFilter(sw.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                  hlFilter === sw.key ? 'oria-inset ring-1 ring-[var(--oria-accent)]' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                }`}
              >
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: sw.dot }} />
                {sw.label}
              </button>
            ))}
          </div>

          {(() => {
            const list = hlFilter === 'ALL' ? highlights : highlights.filter((h) => h.colorKey === hlFilter);
            if (list.length === 0) {
              return (
                <EmptyState
                  icon={<Highlighter className="w-5 h-5" />}
                  title="No highlights yet"
                  message="Highlight meaningful verses in five soft editorial tones while reading."
                />
              );
            }
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {list.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => openBiblePassage(h.usfmCode, h.chapterNumber, h.verseNumber)}
                    className="oria-raised rounded-[24px] p-5 text-left oria-pressable cursor-pointer"
                  >
                    <p className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[var(--oria-accent)]">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: swatchMap[h.colorKey]?.dot || 'var(--oria-accent)' }}
                        aria-hidden="true"
                      />
                      <span>{formatReference(h.bookName, h.chapterNumber, h.verseNumber)} · {h.translationCode}</span>
                    </p>
                    <p className="mt-2 font-scripture-lora text-[14.5px] leading-relaxed text-[var(--oria-text-primary)] line-clamp-3">
                      “{h.verseText}”
                    </p>
                  </button>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* NOTES */}
      {tab === 'notes' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <NeumorphicButton variant="primary" size="sm" onClick={() => openNoteEditor()}>
              <Plus className="w-4 h-4" /> New Note
            </NeumorphicButton>
          </div>
          {notes.length === 0 ? (
            <EmptyState
              icon={<NotebookPen className="w-5 h-5" />}
              title="Your notebook is open"
              message="Capture reflections, sermon notes, or questions tied to any passage."
              actionLabel="Write First Note"
              onAction={() => openNoteEditor()}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {notes.map((n) => (
                <div key={n.id} className="oria-raised rounded-[24px] p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)] leading-tight">
                        {n.title}
                      </h3>
                      {n.usfmCode && n.chapterNumber && (
                        <button
                          type="button"
                          onClick={() => openBiblePassage(n.usfmCode!, n.chapterNumber!, n.verseNumber)}
                          className="text-[11.5px] font-semibold text-[var(--oria-accent)] shrink-0 cursor-pointer"
                        >
                          {formatReference(n.bookName || n.usfmCode, n.chapterNumber, n.verseNumber)}
                        </button>
                      )}
                    </div>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--oria-text-secondary)] whitespace-pre-line line-clamp-4">
                      {n.body}
                    </p>
                    {n.tags.length > 0 && (
                      <p className="mt-2 text-[11.5px] text-[var(--oria-text-tertiary)]">{n.tags.join(' · ')}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-[var(--oria-divider)]">
                    <button
                      type="button"
                      onClick={() => openNoteEditor(n)}
                      className="text-[12.5px] font-semibold text-[var(--oria-accent)] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(n.id)}
                      className="text-[12.5px] font-semibold text-[var(--oria-error)] cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <NeumorphicSheet
            open={showNoteModal}
            onClose={() => setShowNoteModal(false)}
            title={editingNoteId ? 'Edit Note' : 'New Study Note'}
          >
            <div className="space-y-4">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title..."
                className="w-full oria-inset rounded-xl px-4 py-2.5 text-[14px] text-[var(--oria-text-primary)] focus:outline-none"
              />
              <textarea
                rows={6}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Write your thoughts, observations, or prayer..."
                className="w-full oria-inset rounded-xl px-4 py-3 text-[14px] leading-relaxed text-[var(--oria-text-primary)] focus:outline-none resize-none"
              />
              <input
                type="text"
                value={noteTags}
                onChange={(e) => setNoteTags(e.target.value)}
                placeholder="Tags (comma separated, e.g. Grace, Prayer)"
                className="w-full oria-inset rounded-xl px-4 py-2.5 text-[13px] text-[var(--oria-text-primary)] focus:outline-none"
              />
              <NeumorphicButton
                variant="primary"
                className="w-full"
                disabled={!noteTitle.trim() || !noteBody.trim()}
                onClick={() => {
                  const existing = notes.find((x) => x.id === editingNoteId);
                  saveNote({
                    id: editingNoteId || undefined,
                    verseId: existing?.verseId,
                    translationCode: existing?.translationCode,
                    usfmCode: existing?.usfmCode,
                    bookName: existing?.bookName,
                    chapterNumber: existing?.chapterNumber,
                    verseNumber: existing?.verseNumber,
                    noteType: existing?.noteType || 'GENERAL',
                    title: noteTitle.trim(),
                    body: noteBody.trim(),
                    tags: noteTags.split(',').map((s) => s.trim()).filter(Boolean),
                  });
                  setShowNoteModal(false);
                  notify('Note saved');
                }}
              >
                Save Note
              </NeumorphicButton>
            </div>
          </NeumorphicSheet>
        </div>
      )}

      {/* PLANS */}
      {tab === 'plans' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <NeumorphicButton variant="primary" size="sm" onClick={() => setShowNewPlan(true)}>
              <Plus className="w-4 h-4" /> Custom Plan
            </NeumorphicButton>
          </div>
          <div className="space-y-4">
            {plans.map((p) => {
              const days = planDays.filter((d) => d.planId === p.id).sort((a, b) => a.dayNumber - b.dayNumber);
              const done = new Set(completedPlanDays[p.id] || []);
              const prog = days.length > 0 ? done.size / days.length : 0;
              const expanded = expandedPlanId === p.id;
              return (
                <div key={p.id} className="oria-raised rounded-[26px] p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <NeumorphicProgressRing progress={prog} centerLabel={`${done.size}/${days.length}`} centerSublabel="Days" size={82} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-accent)]">
                        {p.category} {p.isActive ? '· Active' : ''}
                      </p>
                      <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">{p.title}</h3>
                      <p className="text-[13px] text-[var(--oria-text-secondary)] mt-0.5">{p.description}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {!p.isActive && (
                        <NeumorphicButton variant="primary" size="sm" onClick={() => { activatePlan(p.id); notify(`Activated ${p.title}`); }}>
                          Start
                        </NeumorphicButton>
                      )}
                      <NeumorphicButton variant="secondary" size="sm" onClick={() => setExpandedPlanId(expanded ? null : p.id)}>
                        {expanded ? 'Hide Days' : 'View Days'}
                      </NeumorphicButton>
                    </div>
                  </div>
                  {expanded && (
                    <div className="divide-y divide-[var(--oria-divider)] pt-2 border-t border-[var(--oria-divider)]">
                      {days.map((d) => {
                        const isDone = done.has(d.dayNumber);
                        return (
                          <div key={d.id} className="py-3 flex items-center gap-3">
                            <button
                              type="button"
                              aria-label={`Toggle Day ${d.dayNumber}`}
                              onClick={() => togglePlanDay(p.id, d.dayNumber)}
                              className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                                isDone ? 'bg-[var(--oria-success)] text-white' : 'oria-inset-sm text-transparent'
                              }`}
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <div className="flex-1 min-w-0">
                              <p className={`text-[13.5px] font-semibold ${isDone ? 'line-through opacity-60' : 'text-[var(--oria-text-primary)]'}`}>
                                Day {d.dayNumber}: {d.title}
                              </p>
                              <p className="text-[12px] text-[var(--oria-text-tertiary)] truncate">{d.passageLabel} · {d.reflection}</p>
                            </div>
                            <NeumorphicButton
                              variant="ghost"
                              size="sm"
                              onClick={() => openBiblePassage(d.usfmCode, d.chapterNumber)}
                            >
                              Read <ArrowRight className="w-3.5 h-3.5" />
                            </NeumorphicButton>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <NeumorphicSheet open={showNewPlan} onClose={() => setShowNewPlan(false)} title="Create Custom Plan">
            <div className="space-y-4">
              <input
                type="text"
                value={newPlanTitle}
                onChange={(e) => setNewPlanTitle(e.target.value)}
                placeholder="Plan title (e.g. Morning Psalms)"
                className="w-full oria-inset rounded-xl px-4 py-2.5 text-[14px] text-[var(--oria-text-primary)] focus:outline-none"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">
                  Book
                  <select
                    value={newPlanBook}
                    onChange={(e) => setNewPlanBook(e.target.value)}
                    className="mt-1.5 w-full oria-inset rounded-xl px-3 py-2 text-[13px]"
                  >
                    {CANONICAL_BOOKS.map((b) => (
                      <option key={b.usfmCode} value={b.usfmCode}>{b.englishName}</option>
                    ))}
                  </select>
                </label>
                <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">
                  Start Chapter
                  <input
                    type="number"
                    min={1}
                    value={newPlanStartCh}
                    onChange={(e) => setNewPlanStartCh(e.target.value)}
                    className="mt-1.5 w-full oria-inset rounded-xl px-3 py-2 text-[13px]"
                  />
                </label>
                <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">
                  Days (1–30)
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={newPlanDaysCount}
                    onChange={(e) => setNewPlanDaysCount(e.target.value)}
                    className="mt-1.5 w-full oria-inset rounded-xl px-3 py-2 text-[13px]"
                  />
                </label>
              </div>
              <NeumorphicButton
                variant="primary"
                className="w-full"
                onClick={() => {
                  const book = CANONICAL_BOOKS.find((b) => b.usfmCode === newPlanBook) || CANONICAL_BOOKS[18];
                  const start = Math.max(1, parseInt(newPlanStartCh, 10) || 1);
                  const count = Math.min(30, Math.max(1, parseInt(newPlanDaysCount, 10) || 5));
                  const days = Array.from({ length: count }, (_, i) => {
                    const ch = Math.min(book.expectedChapters, start + i);
                    return {
                      title: `${book.englishName} ${ch}`,
                      usfmCode: book.usfmCode,
                      chapterNumber: ch,
                      reflection: `Read ${book.englishName} ${ch} slowly and note one key insight.`,
                    };
                  });
                  createCustomPlan(newPlanTitle || `${book.englishName} Reading Plan`, 'Personal', days);
                  setShowNewPlan(false);
                  setNewPlanTitle('');
                  notify('Created and activated custom plan');
                }}
              >
                Create & Start Plan
              </NeumorphicButton>
            </div>
          </NeumorphicSheet>
        </div>
      )}

      {/* REFERENCE TOOLS */}
      {tab === 'tools' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setToolMode('strongs')}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold cursor-pointer ${
                toolMode === 'strongs' ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
              }`}
            >
              Strong&apos;s Lexicon
            </button>
            <button
              type="button"
              onClick={() => setToolMode('intros')}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold cursor-pointer ${
                toolMode === 'intros' ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
              }`}
            >
              66 Book Introductions
            </button>
            <div className="oria-inset flex-1 min-w-[180px] flex items-center gap-2 rounded-full px-3.5 py-2">
              <Search className="w-4 h-4 text-[var(--oria-text-tertiary)]" />
              <input
                type="text"
                value={toolQuery}
                onChange={(e) => setToolQuery(e.target.value)}
                placeholder={toolMode === 'strongs' ? 'Search H2617, agape, peace...' : 'Filter books or themes...'}
                className="w-full bg-transparent text-[13px] text-[var(--oria-text-primary)] focus:outline-none"
              />
            </div>
          </div>

          {toolMode === 'strongs' ? (
            <div className="space-y-4">
              <div className="flex gap-2">
                {(['ALL', 'HEBREW', 'GREEK'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setStrongsLang(l)}
                    className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                      strongsLang === l ? 'bg-[var(--oria-secondary)] text-white' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                    }`}
                  >
                    {l === 'ALL' ? 'All' : l === 'HEBREW' ? 'Hebrew' : 'Greek'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredStrongs.map((entry) => (
                  <div key={entry.strongsNumber} className="oria-raised rounded-[24px] p-5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--oria-accent)]">
                          {entry.strongsNumber} · {entry.language}
                        </p>
                        <h3 className="font-display text-[28px] font-semibold text-[var(--oria-text-primary)] leading-tight">
                          {entry.transliteration}
                        </h3>
                        <p className="text-[12px] text-[var(--oria-text-tertiary)]">
                          {entry.pronunciation} · {entry.partOfSpeech}
                        </p>
                      </div>
                      <span className="text-[28px] text-[var(--oria-secondary)] shrink-0">{entry.originalScript}</span>
                    </div>
                    <p className="text-[13.5px] font-semibold text-[var(--oria-text-primary)]">{entry.gloss}</p>
                    <p className="text-[13px] leading-relaxed text-[var(--oria-text-secondary)]">{entry.definition}</p>
                    <p className="oria-inset rounded-xl p-3 text-[12.5px] text-[var(--oria-text-secondary)]">
                      {entry.theologicalNote}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {entry.citations.map((c) => (
                        <button
                          key={c.label}
                          type="button"
                          onClick={() => openBiblePassage(c.usfmCode, c.chapter, c.verse)}
                          className="text-[12px] font-semibold text-[var(--oria-accent)] hover:underline cursor-pointer"
                        >
                          {c.label} →
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-2">
                {(['ALL', 'OT', 'NT'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setIntroTestament(t)}
                    className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                      introTestament === t ? 'bg-[var(--oria-secondary)] text-white' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                    }`}
                  >
                    {t === 'ALL' ? 'All 66' : t === 'OT' ? 'Old Testament' : 'New Testament'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredIntros.map((b) => (
                  <div key={b.usfmCode} className="oria-raised rounded-[24px] p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">{b.bookName}</h3>
                      <span className="text-[11px] font-semibold text-[var(--oria-accent)]">{b.category} · {b.testament}</span>
                    </div>
                    <p className="text-[12px] text-[var(--oria-text-tertiary)]">{b.dateRange} · {b.genre}</p>
                    <p className="text-[13px] text-[var(--oria-text-primary)] font-medium">{b.theme}</p>
                    <p className="text-[12.5px] text-[var(--oria-text-secondary)]">{b.authorship}</p>
                    <p className="text-[12.5px] italic text-[var(--oria-text-tertiary)] pt-1">{b.reflectionQuestion}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {b.keyRefs.map((ref) => (
                        <button
                          key={ref.label}
                          type="button"
                          onClick={() => openBiblePassage(ref.usfmCode, ref.chapter, ref.verse)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--oria-accent)] hover:underline cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3" /> {ref.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* WORLD EXPLORER */}
      {tab === 'world' && <WorldExplorerPanel />}

      {/* MEMORY VERSES */}
      {tab === 'memory' && <MemoryVersesPanel />}

      {/* INSIGHTS */}
      {tab === 'insights' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Chapters Read', value: `${uniqueChaptersRead}`, sub: 'of 1,189' },
              { label: 'Bookmarks', value: `${bookmarks.length}`, sub: `${favourites.length} favourited` },
              { label: 'Highlights', value: `${highlights.length}`, sub: 'across 5 tones' },
              { label: 'Notes Saved', value: `${notes.length}`, sub: `${quizAttempts.length} quizzes` },
            ].map((stat) => (
              <div key={stat.label} className="oria-raised rounded-[24px] p-5">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[var(--oria-text-tertiary)]">
                  {stat.label}
                </p>
                <p className="mt-2 text-[30px] font-bold tabular-nums leading-none text-[var(--oria-text-primary)]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[12px] text-[var(--oria-text-secondary)]">{stat.sub}</p>
              </div>
            ))}
          </div>

          <div className="oria-raised rounded-[26px] p-6 space-y-4">
            <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">
              Testament Progress
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[13px] font-medium mb-1.5">
                  <span className="text-[var(--oria-text-primary)]">Old Testament</span>
                  <span className="tabular-nums text-[var(--oria-accent)]">{otChaptersRead} / 929 chapters</span>
                </div>
                <div className="oria-inset h-3 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--oria-accent)] transition-all duration-500"
                    style={{ width: `${Math.min(100, (otChaptersRead / 929) * 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[13px] font-medium mb-1.5">
                  <span className="text-[var(--oria-text-primary)]">New Testament</span>
                  <span className="tabular-nums text-[var(--oria-secondary)]">{ntChaptersRead} / 260 chapters</span>
                </div>
                <div className="oria-inset h-3 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--oria-secondary)] transition-all duration-500"
                    style={{ width: `${Math.min(100, (ntChaptersRead / 260) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {quizAttempts.length > 0 && (
            <div className="oria-raised rounded-[26px] p-6 space-y-3">
              <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">
                Recent Quiz Scores
              </h3>
              <div className="divide-y divide-[var(--oria-divider)]">
                {quizAttempts.slice(0, 6).map((q) => (
                  <div key={q.id} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[13.5px] font-semibold text-[var(--oria-text-primary)]">{q.title}</p>
                      <p className="text-[11.5px] text-[var(--oria-text-tertiary)]">{q.difficulty}</p>
                    </div>
                    <span className="text-[15px] font-bold tabular-nums text-[var(--oria-accent)]">
                      {q.score}/{q.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
