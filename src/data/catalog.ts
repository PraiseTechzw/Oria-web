import { CanonicalBookSpec, TranslationManifest, NarratorPersona, HighlightColorKey } from '../types/oria';

export const CANONICAL_BOOKS: CanonicalBookSpec[] = [
  // Old Testament (39 books, 929 chapters)
  { order: 1, usfmCode: 'GEN', englishName: 'Genesis', abbreviation: 'Gen', testament: 'OT', category: 'Pentateuch', expectedChapters: 50 },
  { order: 2, usfmCode: 'EXO', englishName: 'Exodus', abbreviation: 'Exod', testament: 'OT', category: 'Pentateuch', expectedChapters: 40 },
  { order: 3, usfmCode: 'LEV', englishName: 'Leviticus', abbreviation: 'Lev', testament: 'OT', category: 'Pentateuch', expectedChapters: 27 },
  { order: 4, usfmCode: 'NUM', englishName: 'Numbers', abbreviation: 'Num', testament: 'OT', category: 'Pentateuch', expectedChapters: 36 },
  { order: 5, usfmCode: 'DEU', englishName: 'Deuteronomy', abbreviation: 'Deut', testament: 'OT', category: 'Pentateuch', expectedChapters: 34 },
  { order: 6, usfmCode: 'JOS', englishName: 'Joshua', abbreviation: 'Josh', testament: 'OT', category: 'Historical', expectedChapters: 24 },
  { order: 7, usfmCode: 'JDG', englishName: 'Judges', abbreviation: 'Judg', testament: 'OT', category: 'Historical', expectedChapters: 21 },
  { order: 8, usfmCode: 'RUT', englishName: 'Ruth', abbreviation: 'Ruth', testament: 'OT', category: 'Historical', expectedChapters: 4 },
  { order: 9, usfmCode: '1SA', englishName: '1 Samuel', abbreviation: '1 Sam', testament: 'OT', category: 'Historical', expectedChapters: 31 },
  { order: 10, usfmCode: '2SA', englishName: '2 Samuel', abbreviation: '2 Sam', testament: 'OT', category: 'Historical', expectedChapters: 24 },
  { order: 11, usfmCode: '1KI', englishName: '1 Kings', abbreviation: '1 Kgs', testament: 'OT', category: 'Historical', expectedChapters: 22 },
  { order: 12, usfmCode: '2KI', englishName: '2 Kings', abbreviation: '2 Kgs', testament: 'OT', category: 'Historical', expectedChapters: 25 },
  { order: 13, usfmCode: '1CH', englishName: '1 Chronicles', abbreviation: '1 Chr', testament: 'OT', category: 'Historical', expectedChapters: 29 },
  { order: 14, usfmCode: '2CH', englishName: '2 Chronicles', abbreviation: '2 Chr', testament: 'OT', category: 'Historical', expectedChapters: 36 },
  { order: 15, usfmCode: 'EZR', englishName: 'Ezra', abbreviation: 'Ezra', testament: 'OT', category: 'Historical', expectedChapters: 10 },
  { order: 16, usfmCode: 'NEH', englishName: 'Nehemiah', abbreviation: 'Neh', testament: 'OT', category: 'Historical', expectedChapters: 13 },
  { order: 17, usfmCode: 'EST', englishName: 'Esther', abbreviation: 'Esth', testament: 'OT', category: 'Historical', expectedChapters: 10 },
  { order: 18, usfmCode: 'JOB', englishName: 'Job', abbreviation: 'Job', testament: 'OT', category: 'Wisdom & Poetry', expectedChapters: 42 },
  { order: 19, usfmCode: 'PSA', englishName: 'Psalms', abbreviation: 'Ps', testament: 'OT', category: 'Wisdom & Poetry', expectedChapters: 150 },
  { order: 20, usfmCode: 'PRO', englishName: 'Proverbs', abbreviation: 'Prov', testament: 'OT', category: 'Wisdom & Poetry', expectedChapters: 31 },
  { order: 21, usfmCode: 'ECC', englishName: 'Ecclesiastes', abbreviation: 'Eccl', testament: 'OT', category: 'Wisdom & Poetry', expectedChapters: 12 },
  { order: 22, usfmCode: 'SNG', englishName: 'Song of Solomon', abbreviation: 'Song', testament: 'OT', category: 'Wisdom & Poetry', expectedChapters: 8 },
  { order: 23, usfmCode: 'ISA', englishName: 'Isaiah', abbreviation: 'Isa', testament: 'OT', category: 'Major Prophets', expectedChapters: 66 },
  { order: 24, usfmCode: 'JER', englishName: 'Jeremiah', abbreviation: 'Jer', testament: 'OT', category: 'Major Prophets', expectedChapters: 52 },
  { order: 25, usfmCode: 'LAM', englishName: 'Lamentations', abbreviation: 'Lam', testament: 'OT', category: 'Major Prophets', expectedChapters: 5 },
  { order: 26, usfmCode: 'EZK', englishName: 'Ezekiel', abbreviation: 'Ezek', testament: 'OT', category: 'Major Prophets', expectedChapters: 48 },
  { order: 27, usfmCode: 'DAN', englishName: 'Daniel', abbreviation: 'Dan', testament: 'OT', category: 'Major Prophets', expectedChapters: 12 },
  { order: 28, usfmCode: 'HOS', englishName: 'Hosea', abbreviation: 'Hos', testament: 'OT', category: 'Minor Prophets', expectedChapters: 14 },
  { order: 29, usfmCode: 'JOL', englishName: 'Joel', abbreviation: 'Joel', testament: 'OT', category: 'Minor Prophets', expectedChapters: 3 },
  { order: 30, usfmCode: 'AMO', englishName: 'Amos', abbreviation: 'Amos', testament: 'OT', category: 'Minor Prophets', expectedChapters: 9 },
  { order: 31, usfmCode: 'OBA', englishName: 'Obadiah', abbreviation: 'Obad', testament: 'OT', category: 'Minor Prophets', expectedChapters: 1 },
  { order: 32, usfmCode: 'JON', englishName: 'Jonah', abbreviation: 'Jonah', testament: 'OT', category: 'Minor Prophets', expectedChapters: 4 },
  { order: 33, usfmCode: 'MIC', englishName: 'Micah', abbreviation: 'Mic', testament: 'OT', category: 'Minor Prophets', expectedChapters: 7 },
  { order: 34, usfmCode: 'NAM', englishName: 'Nahum', abbreviation: 'Nah', testament: 'OT', category: 'Minor Prophets', expectedChapters: 3 },
  { order: 35, usfmCode: 'HAB', englishName: 'Habakkuk', abbreviation: 'Hab', testament: 'OT', category: 'Minor Prophets', expectedChapters: 3 },
  { order: 36, usfmCode: 'ZEP', englishName: 'Zephaniah', abbreviation: 'Zeph', testament: 'OT', category: 'Minor Prophets', expectedChapters: 3 },
  { order: 37, usfmCode: 'HAG', englishName: 'Haggai', abbreviation: 'Hag', testament: 'OT', category: 'Minor Prophets', expectedChapters: 2 },
  { order: 38, usfmCode: 'ZEC', englishName: 'Zechariah', abbreviation: 'Zech', testament: 'OT', category: 'Minor Prophets', expectedChapters: 14 },
  { order: 39, usfmCode: 'MAL', englishName: 'Malachi', abbreviation: 'Mal', testament: 'OT', category: 'Minor Prophets', expectedChapters: 4 },
  // New Testament (27 books, 260 chapters)
  { order: 40, usfmCode: 'MAT', englishName: 'Matthew', abbreviation: 'Matt', testament: 'NT', category: 'Gospels', expectedChapters: 28 },
  { order: 41, usfmCode: 'MRK', englishName: 'Mark', abbreviation: 'Mark', testament: 'NT', category: 'Gospels', expectedChapters: 16 },
  { order: 42, usfmCode: 'LUK', englishName: 'Luke', abbreviation: 'Luke', testament: 'NT', category: 'Gospels', expectedChapters: 24 },
  { order: 43, usfmCode: 'JHN', englishName: 'John', abbreviation: 'John', testament: 'NT', category: 'Gospels', expectedChapters: 21 },
  { order: 44, usfmCode: 'ACT', englishName: 'Acts', abbreviation: 'Acts', testament: 'NT', category: 'History', expectedChapters: 28 },
  { order: 45, usfmCode: 'ROM', englishName: 'Romans', abbreviation: 'Rom', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 16 },
  { order: 46, usfmCode: '1CO', englishName: '1 Corinthians', abbreviation: '1 Cor', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 16 },
  { order: 47, usfmCode: '2CO', englishName: '2 Corinthians', abbreviation: '2 Cor', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 13 },
  { order: 48, usfmCode: 'GAL', englishName: 'Galatians', abbreviation: 'Gal', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 6 },
  { order: 49, usfmCode: 'EPH', englishName: 'Ephesians', abbreviation: 'Eph', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 6 },
  { order: 50, usfmCode: 'PHP', englishName: 'Philippians', abbreviation: 'Phil', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 4 },
  { order: 51, usfmCode: 'COL', englishName: 'Colossians', abbreviation: 'Col', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 4 },
  { order: 52, usfmCode: '1TH', englishName: '1 Thessalonians', abbreviation: '1 Thess', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 5 },
  { order: 53, usfmCode: '2TH', englishName: '2 Thessalonians', abbreviation: '2 Thess', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 3 },
  { order: 54, usfmCode: '1TI', englishName: '1 Timothy', abbreviation: '1 Tim', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 6 },
  { order: 55, usfmCode: '2TI', englishName: '2 Timothy', abbreviation: '2 Tim', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 4 },
  { order: 56, usfmCode: 'TIT', englishName: 'Titus', abbreviation: 'Titus', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 3 },
  { order: 57, usfmCode: 'PHM', englishName: 'Philemon', abbreviation: 'Phlm', testament: 'NT', category: 'Pauline Epistles', expectedChapters: 1 },
  { order: 58, usfmCode: 'HEB', englishName: 'Hebrews', abbreviation: 'Heb', testament: 'NT', category: 'General Epistles', expectedChapters: 13 },
  { order: 59, usfmCode: 'JAS', englishName: 'James', abbreviation: 'Jas', testament: 'NT', category: 'General Epistles', expectedChapters: 5 },
  { order: 60, usfmCode: '1PE', englishName: '1 Peter', abbreviation: '1 Pet', testament: 'NT', category: 'General Epistles', expectedChapters: 5 },
  { order: 61, usfmCode: '2PE', englishName: '2 Peter', abbreviation: '2 Pet', testament: 'NT', category: 'General Epistles', expectedChapters: 3 },
  { order: 62, usfmCode: '1JN', englishName: '1 John', abbreviation: '1 John', testament: 'NT', category: 'General Epistles', expectedChapters: 5 },
  { order: 63, usfmCode: '2JN', englishName: '2 John', abbreviation: '2 John', testament: 'NT', category: 'General Epistles', expectedChapters: 1 },
  { order: 64, usfmCode: '3JN', englishName: '3 John', abbreviation: '3 John', testament: 'NT', category: 'General Epistles', expectedChapters: 1 },
  { order: 65, usfmCode: 'JUD', englishName: 'Jude', abbreviation: 'Jude', testament: 'NT', category: 'General Epistles', expectedChapters: 1 },
  { order: 66, usfmCode: 'REV', englishName: 'Revelation', abbreviation: 'Rev', testament: 'NT', category: 'Prophecy', expectedChapters: 22 },
];

export const BOOKS_BY_USFM: Record<string, CanonicalBookSpec> = Object.fromEntries(
  CANONICAL_BOOKS.map((b) => [b.usfmCode, b])
);

export const BOOKS_BY_NAME: Record<string, CanonicalBookSpec> = Object.fromEntries(
  CANONICAL_BOOKS.map((b) => [b.englishName.toLowerCase(), b])
);

export const TRANSLATIONS: TranslationManifest[] = [
  {
    code: 'KJV',
    name: 'King James Version (1769)',
    shortName: 'KJV',
    language: 'English',
    languageCode: 'en',
    description: 'The classic Authorized Version of the 66-book Protestant Bible in its standardized 1769 text.',
    publisher: 'Crosswire Bible Society / eBible.org',
    licenseName: 'Public Domain',
    licenseUrl: 'https://ebible.org/details.php?id=eng-kjv2006',
    attributionText: 'Public Domain outside the United Kingdom (courtesy of Crosswire Bible Society & eBible.org). Standardized 1769 text, protocanon only.',
    versionLabel: '1769 · eBible 2026-11',
    sourceUrl: 'https://ebible.org/Scriptures/eng-kjv2006_usfm.zip',
    sourceFormat: 'USFM 3.0',
    downloadSizeBytes: 1_347_778,
    isDefault: true,
  },
  {
    code: 'ASV',
    name: 'American Standard Version (1901)',
    shortName: 'ASV',
    language: 'English',
    languageCode: 'en',
    description: 'Celebrated scholarly English translation first published in 1901 for precise literal fidelity.',
    publisher: 'eBible.org',
    licenseName: 'Public Domain',
    licenseUrl: 'https://ebible.org/details.php?id=eng-asv',
    attributionText: 'Public Domain. The American Standard Version of the Holy Bible (1901), provided courtesy of eBible.org.',
    versionLabel: '1901 · eBible 2026-12',
    sourceUrl: 'https://ebible.org/Scriptures/eng-asv_usfm.zip',
    sourceFormat: 'USFM 3.0',
    downloadSizeBytes: 1_342_890,
  },
  {
    code: 'WEB',
    name: 'World English Bible',
    shortName: 'WEB',
    language: 'English',
    languageCode: 'en',
    description: "Clear, modern public-domain English translation using 'Yahweh' for God's covenant name in the OT.",
    publisher: 'eBible.org',
    licenseName: 'Public Domain',
    licenseUrl: 'https://ebible.org/details.php?id=engwebp',
    attributionText: "Public Domain. 'World English Bible' is a trademark of eBible.org.",
    versionLabel: '2026-12-07',
    sourceUrl: 'https://ebible.org/Scriptures/engwebp_usfm.zip',
    sourceFormat: 'USFM 3.0',
    downloadSizeBytes: 1_334_992,
  },
  {
    code: 'SNA',
    name: 'Biblica® Open Shona Contemporary Bible™',
    shortName: 'Shona',
    language: 'chiShona',
    languageCode: 'sn',
    description: 'Bhaibheri Dzvene Rakasununguka MuChiShona Chanhasi 2017 — Contemporary Shona translation for Zimbabwe and Southern Africa.',
    publisher: 'Biblica, Inc.',
    licenseName: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    attributionText: 'Biblica® Bhaibheri Dzvene Rakasununguka MuChiShona Chanhasi™. Copyright © 2005, 2018 by Biblica, Inc. Licensed under CC BY-SA 4.0.',
    versionLabel: '2017 · sna2017eb',
    sourceUrl: 'https://ebible.org/Scriptures/sna_usfm.zip',
    sourceFormat: 'USFM 3.0',
    downloadSizeBytes: 1_357_543,
  },
  {
    code: 'NDE',
    name: 'Biblica® Open Ndebele Contemporary Bible™',
    shortName: 'Ndebele',
    language: 'isiNdebele',
    languageCode: 'nd',
    description: 'IBhayibhili Elingcwele LesiNdebele Elifinyelelekayo™ — Contemporary Zimbabwean isiNdebele translation.',
    publisher: 'Biblica, Inc.',
    licenseName: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    attributionText: 'Biblica® IBhayibhili Elingcwele LesiNdebele Elifinyelelekayo™. Copyright © 2003, 2006, 2022 by Biblica, Inc. Licensed under CC BY-SA 4.0.',
    versionLabel: '2022 · nde2022eb',
    sourceUrl: 'https://ebible.org/Scriptures/nde_usfm.zip',
    sourceFormat: 'USFM 3.0',
    downloadSizeBytes: 1_422_610,
  },
];

export const HIGHLIGHT_SWATCHES: { key: HighlightColorKey; label: string; dot: string; cssVar: string }[] = [
  { key: 'amber', label: 'Gold', dot: '#e5b84b', cssVar: 'var(--oria-hl-amber)' },
  { key: 'sage', label: 'Sage', dot: '#6fa07b', cssVar: 'var(--oria-hl-sage)' },
  { key: 'sky', label: 'Mist', dot: '#6696b4', cssVar: 'var(--oria-hl-sky)' },
  { key: 'rose', label: 'Clay', dot: '#c47982', cssVar: 'var(--oria-hl-rose)' },
  { key: 'lavender', label: 'Iris', dot: '#8d7fb8', cssVar: 'var(--oria-hl-lavender)' },
];

export const NARRATOR_PERSONAS: NarratorPersona[] = [
  {
    id: 'warm_storyteller',
    name: 'Warm Storyteller',
    tagline: 'Intimate ebook narration',
    description: 'Gentle lower warmth and unhurried rhythm for daily Scripture reading.',
    pitch: 0.94,
    speechRate: 0.94,
    pauseMultiplier: 1.15,
    previewLine: 'The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures.',
  },
  {
    id: 'calm_meditative',
    name: 'Calm Meditative',
    tagline: 'Evening reflection & sleep',
    description: 'Deep resonant tone with slow pacing designed for quiet prayer and rest.',
    pitch: 0.86,
    speechRate: 0.82,
    pauseMultiplier: 1.45,
    previewLine: 'Be still, and know that I am God. Peace I leave with you, my peace I give unto you.',
  },
  {
    id: 'classic_scholar',
    name: 'Classic Scholar',
    tagline: 'Balanced clear diction',
    description: 'Crisp, neutral cadence suited for careful verse-by-verse exegesis.',
    pitch: 0.99,
    speechRate: 1.0,
    pauseMultiplier: 1.0,
    previewLine: 'In the beginning was the Word, and the Word was with God, and the Word was God.',
  },
  {
    id: 'crisp_study',
    name: 'Crisp Study',
    tagline: 'Focused chapter overview',
    description: 'Clear lifted delivery at a brisker pace to review whole chapters quickly.',
    pitch: 1.04,
    speechRate: 1.16,
    pauseMultiplier: 0.85,
    previewLine: 'All scripture is given by inspiration of God, and is profitable for doctrine and instruction.',
  },
  {
    id: 'bright_devotional',
    name: 'Bright Devotional',
    tagline: 'Warm uplifting morning read',
    description: 'Lighter expressive timbre that brings energy to Psalms and epistles.',
    pitch: 1.1,
    speechRate: 0.97,
    pauseMultiplier: 1.1,
    previewLine: 'This is the day which the Lord hath made; we will rejoice and be glad in it.',
  },
];

export const SPEED_PRESETS = [
  { label: 'Contemplative', rate: 0.85 },
  { label: 'Clear', rate: 0.95 },
  { label: 'Normal', rate: 1.0 },
  { label: 'Study', rate: 1.15 },
  { label: 'Brisk', rate: 1.35 },
];

export const CURATED_VOTD_REFS: { usfmCode: string; chapter: number; verse: number }[] = [
  { usfmCode: 'PSA', chapter: 23, verse: 1 },
  { usfmCode: 'PSA', chapter: 46, verse: 10 },
  { usfmCode: 'PRO', chapter: 3, verse: 5 },
  { usfmCode: 'ISA', chapter: 40, verse: 31 },
  { usfmCode: 'JHN', chapter: 1, verse: 5 },
  { usfmCode: 'JHN', chapter: 14, verse: 27 },
  { usfmCode: 'PHP', chapter: 4, verse: 7 },
  { usfmCode: 'ROM', chapter: 8, verse: 28 },
  { usfmCode: '1CO', chapter: 13, verse: 13 },
  { usfmCode: 'PSA', chapter: 121, verse: 1 },
  { usfmCode: 'MAT', chapter: 5, verse: 16 },
  { usfmCode: 'PSA', chapter: 1, verse: 3 },
  { usfmCode: 'JHN', chapter: 3, verse: 16 },
  { usfmCode: 'PHP', chapter: 4, verse: 13 },
  { usfmCode: 'ROM', chapter: 12, verse: 2 },
  { usfmCode: 'HEB', chapter: 11, verse: 1 },
];

export function formatReference(bookName: string, chapterNumber: number, verseNumber?: number | null): string {
  const displayBook = bookName === 'Psalms' && verseNumber != null ? 'Psalm' : bookName;
  return verseNumber != null ? `${displayBook} ${chapterNumber}:${verseNumber}` : `${bookName} ${chapterNumber}`;
}

export function getGreetingForHour(hourOfDay: number): string {
  if (hourOfDay >= 5 && hourOfDay <= 11) return 'Good morning';
  if (hourOfDay >= 12 && hourOfDay <= 16) return 'Good afternoon';
  if (hourOfDay >= 17 && hourOfDay <= 20) return 'Good evening';
  return 'Good night';
}

export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / 86_400_000);
}

export function resolveBookByInput(raw: string): CanonicalBookSpec | null {
  const clean = raw.trim().toLowerCase();
  if (!clean) return null;
  if (BOOKS_BY_USFM[clean.toUpperCase()]) return BOOKS_BY_USFM[clean.toUpperCase()];
  if (BOOKS_BY_NAME[clean]) return BOOKS_BY_NAME[clean];
  return (
    CANONICAL_BOOKS.find(
      (b) =>
        b.englishName.toLowerCase() === clean ||
        b.abbreviation.toLowerCase().replace('.', '') === clean.replace('.', '') ||
        b.englishName.toLowerCase().startsWith(clean) ||
        b.abbreviation.toLowerCase().replace('.', '').startsWith(clean.replace('.', ''))
    ) || null
  );
}

export function parseReferenceInput(raw: string): { usfmCode: string; chapterNumber: number; verseNumber?: number } | null {
  const trimmed = raw.trim();
  const match = /^([1-3]?\s*[A-Za-z][A-Za-z\s.]*?)\s+(\d+)(?::(\d+))?$/.exec(trimmed);
  if (!match) return null;
  const book = resolveBookByInput(match[1]);
  if (!book) return null;
  const chapter = parseInt(match[2], 10);
  const verse = match[3] ? parseInt(match[3], 10) : undefined;
  if (!Number.isFinite(chapter) || chapter < 1 || chapter > book.expectedChapters) return null;
  return { usfmCode: book.usfmCode, chapterNumber: chapter, verseNumber: verse };
}
