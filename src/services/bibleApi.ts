import { BibleBookSummary, BibleQuizDraft, BibleVerse, ChapterResponse, CrossReferenceItem } from '../types/oria';
import {
  getInstalledMeta,
  getLocalChapter,
  getLocalCrossReferences,
  saveSingleChapterCache,
  searchLocalTranslation,
} from './offlineBibleDb';

const chapterCache = new Map<string, ChapterResponse>();
const booksCache = new Map<string, BibleBookSummary[]>();

export async function fetchBooks(translationCode: string): Promise<BibleBookSummary[]> {
  const code = translationCode.toUpperCase();
  if (booksCache.has(code)) return booksCache.get(code)!;

  // Offline-first: check IndexedDB metadata
  const localMeta = await getInstalledMeta(code);
  if (localMeta && localMeta.books.length > 0) {
    booksCache.set(code, localMeta.books);
    return localMeta.books;
  }

  const res = await fetch(`/api/bibles/${encodeURIComponent(code)}/books`);
  if (!res.ok) throw new Error(`Failed to load books for ${code}`);
  const data = await res.json();
  booksCache.set(code, data.books);
  return data.books;
}

export async function fetchChapter(
  translationCode: string,
  usfmCode: string,
  chapterNumber: number
): Promise<ChapterResponse> {
  const code = translationCode.toUpperCase();
  const usfm = usfmCode.toUpperCase();
  const key = `${code}_${usfm}_${chapterNumber}`;
  if (chapterCache.has(key)) return chapterCache.get(key)!;

  // Offline-first: instant read from IndexedDB
  const local = await getLocalChapter(code, usfm, chapterNumber);
  if (local) {
    chapterCache.set(key, local);
    return local;
  }

  // Fallback to server API and cache locally for offline reading
  const res = await fetch(
    `/api/bibles/${encodeURIComponent(code)}/${encodeURIComponent(usfm)}/${chapterNumber}`
  );
  if (!res.ok) throw new Error(`Unable to load ${usfm} ${chapterNumber} (${code})`);
  const data: ChapterResponse = await res.json();
  chapterCache.set(key, data);
  saveSingleChapterCache(data).catch(() => undefined);
  return data;
}

export async function fetchVerse(
  translationCode: string,
  usfmCode: string,
  chapterNumber: number,
  verseNumber: number
): Promise<BibleVerse | null> {
  // Check local chapter cache first so VOTD and Memory Verse previews work offline
  const local = await getLocalChapter(translationCode, usfmCode, chapterNumber);
  if (local) {
    return local.verses.find((v) => v.verseNumber === verseNumber) || null;
  }
  try {
    const res = await fetch(
      `/api/bibles/${encodeURIComponent(translationCode)}/verse/${encodeURIComponent(usfmCode)}/${chapterNumber}/${verseNumber}`
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function searchBible(
  translationCode: string,
  query: string,
  options?: { testament?: 'ALL' | 'OT' | 'NT'; book?: string; exact?: boolean; limit?: number }
): Promise<{ results: BibleVerse[]; totalMatches: number }> {
  // Offline-first: full local search across IndexedDB when translation is installed
  const local = await searchLocalTranslation(translationCode, query, options);
  if (local) return local;

  const params = new URLSearchParams({
    q: query,
    testament: options?.testament || 'ALL',
    limit: String(options?.limit || 50),
  });
  if (options?.book) params.set('book', options.book);
  if (options?.exact) params.set('exact', 'true');
  const res = await fetch(`/api/bibles/${encodeURIComponent(translationCode)}/search?${params.toString()}`);
  if (!res.ok) throw new Error('Search failed');
  return await res.json();
}

export async function fetchComparison(
  usfmCode: string,
  chapterNumber: number,
  primaryCode: string,
  secondaryCode: string
): Promise<{ primaryVerses: BibleVerse[]; secondaryVerses: BibleVerse[] }> {
  // Resolve from local IndexedDB whenever available
  const [pLocal, sLocal] = await Promise.all([
    getLocalChapter(primaryCode, usfmCode, chapterNumber),
    getLocalChapter(secondaryCode, usfmCode, chapterNumber),
  ]);
  if (pLocal && sLocal) {
    return { primaryVerses: pLocal.verses, secondaryVerses: sLocal.verses };
  }
  const params = new URLSearchParams({ primary: primaryCode, secondary: secondaryCode });
  const res = await fetch(
    `/api/compare/${encodeURIComponent(usfmCode)}/${chapterNumber}?${params.toString()}`
  );
  if (!res.ok) throw new Error('Comparison failed');
  return await res.json();
}

export async function fetchCrossReferences(
  usfmCode: string,
  chapterNumber: number,
  verseNumber: number,
  translationCode: string
): Promise<CrossReferenceItem[]> {
  const local = await getLocalCrossReferences(usfmCode, chapterNumber, verseNumber, translationCode);
  if (local) return local;

  try {
    const res = await fetch(
      `/api/cross-references/${encodeURIComponent(usfmCode)}/${chapterNumber}/${verseNumber}?translation=${encodeURIComponent(translationCode)}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.references || [];
  } catch {
    return [];
  }
}

// Offline deterministic quiz generator backed directly by canonical chapter text
const STOP_WORDS = new Set([
  'the', 'and', 'that', 'this', 'with', 'from', 'have', 'were', 'they', 'them',
  'their', 'there', 'shall', 'unto', 'upon', 'into', 'when', 'then', 'will',
  'your', 'what', 'which', 'said', 'also', 'been', 'more', 'some', 'such',
  'for', 'but', 'not', 'all', 'are', 'his', 'her', 'him', 'who', 'you', 'our',
]);

function extractKeywords(verses: BibleVerse[], minLen = 4): string[] {
  const set = new Set<string>();
  for (const v of verses) {
    const words = v.text.replace(/[^A-Za-z\s]/g, ' ').split(/\s+/);
    for (const w of words) {
      if (w.length >= minLen && !STOP_WORDS.has(w.toLowerCase())) {
        set.add(w);
      }
    }
  }
  return Array.from(set);
}

export async function generateOfflineChapterQuiz(
  translationCode: string,
  usfmCode: string,
  chapterNumber: number,
  difficulty: string
): Promise<BibleQuizDraft> {
  const chapter = await fetchChapter(translationCode, usfmCode, chapterNumber);
  const eligible = chapter.verses.filter((v) => !v.isOmittedInEdition && v.text.length >= 25);
  const minLen = difficulty === 'Scholar' ? 5 : 4;
  const poolWords = extractKeywords(eligible, minLen);
  const selected = [...eligible].sort(() => Math.random() - 0.5).slice(0, Math.min(5, eligible.length));

  const questions = selected
    .map((verse, idx) => {
      const ref = `${verse.bookName} ${verse.chapterNumber}:${verse.verseNumber}`;
      const kws = extractKeywords([verse], 4);
      const answer = kws.sort((a, b) => b.length - a.length)[0];
      if (!answer) return null;
      const re = new RegExp(`\\b${answer}\\b`, 'i');
      const blanked = verse.text.replace(re, '________');

      if (idx % 3 === 1) {
        const isTrue = idx % 2 === 1;
        const swap = poolWords.find((w) => w.toLowerCase() !== answer.toLowerCase()) || 'silence';
        const statement = isTrue ? verse.text : verse.text.replace(re, swap);
        return {
          type: 'TRUE_FALSE' as const,
          prompt: `True or False (${ref}, ${translationCode}): "${statement}"`,
          options: ['True', 'False'],
          correctAnswer: isTrue ? 'True' : 'False',
          explanation: `Verified from ${ref} (${translationCode}): "${verse.text}"`,
          scriptureReference: ref,
        };
      }

      const distractors = poolWords
        .filter((w) => w.toLowerCase() !== answer.toLowerCase())
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      if (distractors.length < 3) return null;
      const options = [...distractors, answer].sort(() => Math.random() - 0.5);
      return {
        type: 'MULTIPLE_CHOICE' as const,
        prompt: `Complete ${ref} (${translationCode}): "${blanked}"`,
        options,
        correctAnswer: answer,
        explanation: `Verified from ${ref} (${translationCode}): "${verse.text}"`,
        scriptureReference: ref,
      };
    })
    .filter((q): q is NonNullable<typeof q> => q !== null);

  return {
    title: `${chapter.book.englishName} ${chapterNumber} Offline Quiz`,
    scopeLabel: `${chapter.book.englishName} ${chapterNumber} (${translationCode})`,
    difficulty,
    questions,
  };
}
