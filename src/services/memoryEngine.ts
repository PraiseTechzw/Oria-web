import { MemoryVerseItem, ReviewRating } from '../types/oria';

const ONE_DAY_MS = 86_400_000;

export const STARTER_MEMORY_REFS = [
  { usfmCode: 'JHN', chapterNumber: 3, verseNumber: 16, collectionLabel: 'Gospel Foundations', bookName: 'John', text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.' },
  { usfmCode: 'PSA', chapterNumber: 23, verseNumber: 1, collectionLabel: 'Comfort & Trust', bookName: 'Psalms', text: 'The LORD is my shepherd; I shall not want.' },
  { usfmCode: 'PRO', chapterNumber: 3, verseNumber: 5, collectionLabel: 'Wisdom & Guidance', bookName: 'Proverbs', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.' },
  { usfmCode: 'ROM', chapterNumber: 8, verseNumber: 28, collectionLabel: 'Hope & Promise', bookName: 'Romans', text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.' },
  { usfmCode: 'PHP', chapterNumber: 4, verseNumber: 6, collectionLabel: 'Peace in Prayer', bookName: 'Philippians', text: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.' },
  { usfmCode: 'ISA', chapterNumber: 40, verseNumber: 31, collectionLabel: 'Comfort & Trust', bookName: 'Isaiah', text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.' },
];

export function buildMemoryKey(translationCode: string, usfmCode: string, chapter: number, verse: number): string {
  return `${translationCode.toUpperCase()}_${usfmCode.toUpperCase()}_${chapter}_${verse}`;
}

export function createStarterMemoryVerses(): MemoryVerseItem[] {
  const now = Date.now();
  return STARTER_MEMORY_REFS.map((ref, idx) => ({
    id: `mem_starter_${idx}`,
    key: buildMemoryKey('KJV', ref.usfmCode, ref.chapterNumber, ref.verseNumber),
    translationCode: 'KJV',
    usfmCode: ref.usfmCode,
    bookName: ref.bookName,
    chapterNumber: ref.chapterNumber,
    verseNumber: ref.verseNumber,
    verseText: ref.text,
    collectionLabel: ref.collectionLabel,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: now - 1000,
    lastReviewedAt: null,
    lastAccuracy: 0,
    masteryLevel: 'LEARNING',
    totalReviews: 0,
    updatedAt: now,
  }));
}

export function scheduleSm2Review(
  card: MemoryVerseItem,
  rating: ReviewRating,
  accuracy?: number,
  nowMs: number = Date.now()
): MemoryVerseItem {
  const qualityMap: Record<ReviewRating, number> = {
    AGAIN: 1,
    HARD: 3,
    GOOD: 4,
    EASY: 5,
  };
  const q = qualityMap[rating];
  let newEase = card.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (newEase < 1.3) newEase = 1.3;

  let newReps = 0;
  let newIntervalDays = 1;
  if (q >= 3) {
    newReps = card.repetitions + 1;
    let interval = 1;
    if (newReps === 1) interval = 1;
    else if (newReps === 2) interval = 6;
    else interval = Math.max(1, Math.round(card.intervalDays * newEase));

    if (rating === 'HARD') interval = Math.max(1, Math.round(interval * 0.8));
    if (rating === 'EASY') interval = Math.max(2, Math.round(interval * 1.3));
    newIntervalDays = interval;
  }

  const masteryLevel: MemoryVerseItem['masteryLevel'] =
    newReps === 0
      ? 'LEARNING'
      : newIntervalDays >= 21 && newReps >= 3
        ? 'MASTERED'
        : newReps >= 2
          ? 'REVIEWING'
          : 'LEARNING';

  return {
    ...card,
    easeFactor: Number(newEase.toFixed(2)),
    intervalDays: newIntervalDays,
    repetitions: newReps,
    nextReviewAt: nowMs + newIntervalDays * ONE_DAY_MS,
    lastReviewedAt: nowMs,
    lastAccuracy: accuracy != null ? Math.min(1, Math.max(0, accuracy)) : q >= 3 ? 1 : 0.3,
    masteryLevel,
    totalReviews: card.totalReviews + 1,
    updatedAt: nowMs,
  };
}

export function generateFirstLetterClue(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .map((token) => {
      const idx = token.search(/[A-Za-z0-9]/);
      if (idx < 0) return token;
      return token
        .split('')
        .map((ch, i) => (i === idx || !/[A-Za-z0-9]/.test(ch) ? ch : '_'))
        .join('');
    })
    .join(' ');
}

export function generateFillBlanks(text: string): { prompt: string; answers: string[] } {
  const words = text.trim().split(/\s+/);
  const answers: string[] = [];
  const promptWords = words.map((w, idx) => {
    const clean = w.replace(/[^A-Za-z']/g, '');
    if (clean.length >= 4 && idx % 3 === 1 && answers.length < 6) {
      answers.push(clean);
      return w.replace(clean, '____');
    }
    return w;
  });
  return { prompt: promptWords.join(' '), answers };
}

export function generateScrambleChunks(text: string): string[] {
  const words = text.trim().split(/\s+/);
  const chunks: string[] = [];
  const size = words.length > 16 ? 3 : 2;
  for (let i = 0; i < words.length; i += size) {
    chunks.push(words.slice(i, i + size).join(' '));
  }
  return chunks
    .map((value, index) => ({ value, sort: Math.sin((index + 1) * 9301 + text.length) }))
    .sort((a, b) => a.sort - b.sort)
    .map((x) => x.value);
}

export function scoreTypedRecall(expected: string, typed: string): number {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  const eWords = norm(expected);
  const tWords = norm(typed);
  if (eWords.length === 0 || tWords.length === 0) return 0;
  let matches = 0;
  const remaining = [...tWords];
  for (const w of eWords) {
    const idx = remaining.indexOf(w);
    if (idx >= 0) {
      matches++;
      remaining.splice(idx, 1);
    }
  }
  return matches / eWords.length;
}
