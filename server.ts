import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import AdmZip from 'adm-zip';
import { GoogleGenAI } from '@google/genai';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '2mb' }));

// Canonical 66-book lookup for server-side USFM parsing
interface BookSpec {
  order: number;
  usfmCode: string;
  englishName: string;
  abbreviation: string;
  testament: 'OT' | 'NT';
  category: string;
  expectedChapters: number;
}

const BOOK_SPECS: BookSpec[] = [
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

const SPEC_BY_USFM = new Map<string, BookSpec>(BOOK_SPECS.map((b) => [b.usfmCode, b]));
const ALLOWED_CODES = new Set(['KJV', 'ASV', 'WEB', 'SNA', 'NDE']);

interface ParsedVerse {
  id: string;
  translationCode: string;
  usfmCode: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  verseLabel: string;
  text: string;
  heading: string | null;
  isParagraphStart: boolean;
  isPoetry: boolean;
  isOmittedInEdition: boolean;
}

interface ParsedBook {
  usfmCode: string;
  name: string;
  englishName: string;
  abbreviation: string;
  order: number;
  testament: 'OT' | 'NT';
  category: string;
  chapterCount: number;
  chapters: Map<number, ParsedVerse[]>;
}

interface CachedTranslation {
  code: string;
  books: ParsedBook[];
  booksByUsfm: Map<string, ParsedBook>;
  allVerses: ParsedVerse[];
  chapterCount: number;
  verseCount: number;
}

const UNWRAP_TAGS = [
  'add', 'wj', 'nd', 'qs', 'bk', 'tl', 'qt', 'it',
  'bd', 'bdit', 'sc', 'no', 'sup', 'em', 'k', 'pn', 'png', 'ord', 'rq', 'xt', 'fv',
];

function cleanUsfmText(raw: string): string {
  let s = raw;
  s = s.replace(/\\f\s[\s\S]*?\\f\*/g, '');
  s = s.replace(/\\x\s[\s\S]*?\\x\*/g, '');
  s = s.replace(/\\fe\s[\s\S]*?\\fe\*/g, '');
  s = s.replace(/\\(?:va|vp)\s[\s\S]*?\\(?:va|vp)\*/g, '');
  s = s.replace(/\\\+?w\s+([^|\\]+)\|[^\\]*\\\+?w\*/g, '$1');
  s = s.replace(/\\\+?w\s+([^\\]+?)\\\+?w\*/g, '$1');
  for (const tag of UNWRAP_TAGS) {
    s = s.replace(new RegExp(`\\\\\\+?${tag}\\s+([\\s\\S]*?)\\\\\\+?${tag}\\*`, 'g'), '$1');
    s = s.replace(new RegExp(`\\\\\\+?${tag}\\*`, 'g'), '');
  }
  s = s.replace(/¶/g, ' ');
  s = s.replace(/\\\+?[a-zA-Z0-9_-]+\*?/g, '');
  return s.replace(/\s+/g, ' ').trim();
}

function parseBookUsfm(translationCode: string, raw: string): ParsedBook | null {
  const text = raw.replace(/^\uFEFF/, '');
  const lines = text.split(/\r?\n/);
  let usfmCode: string | null = null;
  let localizedName: string | null = null;
  const chapters = new Map<number, ParsedVerse[]>();
  let currentChapterNum = 0;
  let currentVerses: ParsedVerse[] = [];
  const seenKeys = new Set<string>();

  let pendingHeading: string | null = null;
  let pendingPara = false;
  let pendingPoetry = false;

  let curVerseLabel: string | null = null;
  let curVerseBuf = '';
  let curVerseHeading: string | null = null;
  let curVersePara = false;
  let curVersePoetry = false;

  const headingRegex = /^\\(?:s|s1|s2|ms|ms1|mr|d)\b/;
  const paraRegex = /^\\(?:p|pi|pi1|m|mi|pc|nb)\b/;
  const poetryRegex = /^\\(?:q|q1|q2|q3|qr|qc|qm|li|li1|li2)\b/;
  const verseRegex = /^\\v\s+([0-9]+(?:-[0-9]+)?[a-zA-Z]?)\s*(.*)$/;
  const chapterRegex = /^\\c\s+(\d+)/;

  const flushVerse = () => {
    if (!curVerseLabel || currentChapterNum <= 0) {
      curVerseLabel = null;
      curVerseBuf = '';
      curVerseHeading = null;
      curVersePara = false;
      curVersePoetry = false;
      return;
    }
    const numMatch = /^(\d+)/.exec(curVerseLabel);
    const numericPart = numMatch ? parseInt(numMatch[1], 10) : 0;
    if (numericPart > 0) {
      const key = `${currentChapterNum}_${curVerseLabel}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        const cleaned = cleanUsfmText(curVerseBuf);
        const code = usfmCode || '';
        const spec = SPEC_BY_USFM.get(code);
        currentVerses.push({
          id: `${translationCode}_${code}_${currentChapterNum}_${curVerseLabel}`,
          translationCode,
          usfmCode: code,
          bookName: localizedName || spec?.englishName || code,
          chapterNumber: currentChapterNum,
          verseNumber: numericPart,
          verseLabel: curVerseLabel,
          text: cleaned,
          heading: curVerseHeading,
          isParagraphStart: curVersePara,
          isPoetry: curVersePoetry,
          isOmittedInEdition: cleaned.length === 0,
        });
      }
    }
    curVerseLabel = null;
    curVerseBuf = '';
    curVerseHeading = null;
    curVersePara = false;
    curVersePoetry = false;
  };

  const flushChapter = () => {
    flushVerse();
    if (currentChapterNum > 0 && currentVerses.length > 0) {
      chapters.set(currentChapterNum, currentVerses);
    }
    currentVerses = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('\\id ')) {
      const token = line.slice(4).trim().split(/\s+/)[0]?.toUpperCase();
      if (token && token.length === 3) usfmCode = token;
    } else if (line.startsWith('\\h ')) {
      const h = cleanUsfmText(line.slice(3).trim());
      if (h) localizedName = h;
    } else if (line.startsWith('\\c ')) {
      const m = chapterRegex.exec(line);
      if (m) {
        flushChapter();
        currentChapterNum = parseInt(m[1], 10);
        pendingHeading = null;
        pendingPara = false;
        pendingPoetry = false;
      }
    } else if (headingRegex.test(line)) {
      flushVerse();
      const hText = cleanUsfmText(line.replace(/^\\[a-z0-9]+\s*/, ''));
      if (hText) {
        pendingHeading = pendingHeading ? `${pendingHeading} — ${hText}` : hText;
      }
    } else if (paraRegex.test(line)) {
      pendingPara = true;
      const rest = line.replace(/^\\[a-z0-9]+\s*/, '').trim();
      if (rest && curVerseLabel) {
        curVerseBuf += (curVerseBuf ? ' ' : '') + rest;
      }
    } else if (poetryRegex.test(line)) {
      pendingPoetry = true;
      const rest = line.replace(/^\\[a-z0-9]+\s*/, '').trim();
      if (rest && curVerseLabel) {
        curVerseBuf += (curVerseBuf ? ' ' : '') + rest;
      }
    } else if (line.startsWith('\\v ')) {
      flushVerse();
      const mv = verseRegex.exec(line);
      if (mv) {
        const rawVerseText = mv[2];
        const startsWithPilcrow = rawVerseText.includes('¶');
        curVerseLabel = mv[1];
        curVerseBuf = rawVerseText;
        curVerseHeading = pendingHeading;
        curVersePara = pendingPara || startsWithPilcrow;
        curVersePoetry = pendingPoetry;
        pendingHeading = null;
        pendingPara = false;
        pendingPoetry = false;
      }
    } else if (line.startsWith('\\')) {
      continue;
    } else if (curVerseLabel) {
      curVerseBuf += (curVerseBuf ? ' ' : '') + line;
    }
  }
  flushChapter();

  if (!usfmCode) return null;
  const spec = SPEC_BY_USFM.get(usfmCode);
  if (!spec) return null;

  // Ensure bookName on every verse uses the finalized localizedName or English name
  const finalName = localizedName || spec.englishName;
  for (const verses of chapters.values()) {
    for (const v of verses) {
      v.bookName = spec.englishName;
    }
  }

  return {
    usfmCode,
    name: finalName,
    englishName: spec.englishName,
    abbreviation: spec.abbreviation,
    order: spec.order,
    testament: spec.testament,
    category: spec.category,
    chapterCount: chapters.size || spec.expectedChapters,
    chapters,
  };
}

const translationCache = new Map<string, CachedTranslation>();

function resolveAssetPath(rel: string): string {
  const candidates = [
    path.join(process.cwd(), 'public', rel),
    path.join(__dirname, 'public', rel),
    path.join(__dirname, '..', 'public', rel),
    path.join(process.cwd(), 'app', 'src', 'main', 'assets', rel),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

function loadTranslation(rawCode: string): CachedTranslation | null {
  const code = rawCode.toUpperCase();
  if (!ALLOWED_CODES.has(code)) return null;
  const existing = translationCache.get(code);
  if (existing) return existing;

  const zipPath = resolveAssetPath(path.join('bibles', `${code}.zip`));
  if (!fs.existsSync(zipPath)) return null;

  const zip = new AdmZip(zipPath);
  const books: ParsedBook[] = [];
  const allVerses: ParsedVerse[] = [];
  let chapterCount = 0;

  for (const entry of zip.getEntries()) {
    if (entry.isDirectory) continue;
    const lower = entry.entryName.toLowerCase();
    if (!lower.endsWith('.usfm') && !lower.endsWith('.sfm')) continue;
    const raw = entry.getData().toString('utf8');
    const book = parseBookUsfm(code, raw);
    if (book) {
      books.push(book);
      chapterCount += book.chapters.size;
      for (const chVerses of book.chapters.values()) {
        for (const v of chVerses) {
          allVerses.push(v);
        }
      }
    }
  }

  books.sort((a, b) => a.order - b.order);
  const booksByUsfm = new Map(books.map((b) => [b.usfmCode, b]));
  const cached: CachedTranslation = {
    code,
    books,
    booksByUsfm,
    allVerses,
    chapterCount,
    verseCount: allVerses.length,
  };
  translationCache.set(code, cached);
  return cached;
}

// Cross-reference cache
let crossRefCache: Map<string, string> | null = null;
function loadCrossRefs(): Map<string, string> {
  if (crossRefCache) return crossRefCache;
  const map = new Map<string, string>();
  try {
    const gzPath = resolveAssetPath(path.join('bibles', 'cross_references.tsv.gz'));
    if (fs.existsSync(gzPath)) {
      const data = zlib.gunzipSync(fs.readFileSync(gzPath)).toString('utf8');
      for (const line of data.split(/\r?\n/)) {
        const tab = line.indexOf('\t');
        if (tab > 0) {
          map.set(line.slice(0, tab), line.slice(tab + 1));
        }
      }
    }
  } catch (err) {
    console.error('Failed to load cross references:', err);
  }
  crossRefCache = map;
  return map;
}

// Pre-warm KJV on startup in background so first load is instantaneous
setImmediate(() => {
  try {
    loadTranslation('KJV');
  } catch (err) {
    console.error('Warm load KJV failed:', err);
  }
});

// Helper for server-side Gemini Interactions API
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function runGeminiText(systemInstruction: string, prompt: string): Promise<{ text: string; error?: string; status?: number }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      text: '',
      error: 'AI Study Companion requires a configured GEMINI_API_KEY in Settings > Secrets. Offline Bible reading, search, and offline quizzes work anytime without a key.',
      status: 503,
    };
  }
  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
    });
    const text = interaction.output_text?.trim() || '';
    if (!text) {
      return { text: '', error: 'No response text was returned by the model.', status: 502 };
    }
    return { text };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to reach Gemini API right now.';
    return { text: '', error: msg, status: 502 };
  }
}

// --- BIBLE API ROUTES ---

app.get('/api/translations/:code/stats', (req, res) => {
  const t = loadTranslation(String(req.params.code));
  if (!t) {
    res.status(404).json({ error: 'Translation not found' });
    return;
  }
  res.json({
    code: t.code,
    bookCount: t.books.length,
    chapterCount: t.chapterCount,
    verseCount: t.verseCount,
  });
});

app.get('/api/bibles/:code/books', (req, res) => {
  const t = loadTranslation(String(req.params.code));
  if (!t) {
    res.status(404).json({ error: 'Translation not found' });
    return;
  }
  res.json({
    translationCode: t.code,
    books: t.books.map((b) => ({
      usfmCode: b.usfmCode,
      name: b.name,
      englishName: b.englishName,
      abbreviation: b.abbreviation,
      order: b.order,
      testament: b.testament,
      category: b.category,
      chapterCount: b.chapterCount,
    })),
  });
});

app.get('/api/bibles/:code/:usfm/:chapter', (req, res) => {
  const t = loadTranslation(String(req.params.code));
  if (!t) {
    res.status(404).json({ error: 'Translation not found' });
    return;
  }
  const usfm = String(req.params.usfm).toUpperCase();
  const chapterNum = parseInt(String(req.params.chapter), 10);
  const book = t.booksByUsfm.get(usfm);
  if (!book) {
    res.status(404).json({ error: `Book ${usfm} not found in ${t.code}` });
    return;
  }
  const verses = book.chapters.get(chapterNum);
  if (!verses) {
    res.status(404).json({ error: `Chapter ${chapterNum} not found in ${book.englishName}` });
    return;
  }
  res.json({
    translationCode: t.code,
    book: {
      usfmCode: book.usfmCode,
      name: book.name,
      englishName: book.englishName,
      abbreviation: book.abbreviation,
      order: book.order,
      testament: book.testament,
      category: book.category,
      chapterCount: book.chapterCount,
    },
    chapterNumber: chapterNum,
    verses,
  });
});

app.get('/api/bibles/:code/verse/:usfm/:chapter/:verse', (req, res) => {
  const t = loadTranslation(String(req.params.code));
  if (!t) {
    res.status(404).json({ error: 'Translation not found' });
    return;
  }
  const usfm = String(req.params.usfm).toUpperCase();
  const ch = parseInt(String(req.params.chapter), 10);
  const vn = parseInt(String(req.params.verse), 10);
  const book = t.booksByUsfm.get(usfm);
  const verses = book?.chapters.get(ch);
  const verse = verses?.find((v) => v.verseNumber === vn);
  if (!verse) {
    res.status(404).json({ error: 'Verse not found' });
    return;
  }
  res.json(verse);
});

app.get('/api/bibles/:code/search', (req, res) => {
  const t = loadTranslation(String(req.params.code));
  if (!t) {
    res.status(404).json({ error: 'Translation not found' });
    return;
  }
  const query = String(req.query.q || '').trim();
  const testament = String(req.query.testament || 'ALL').toUpperCase();
  const bookFilter = String(req.query.book || '').toUpperCase();
  const exactPhrase = String(req.query.exact || 'false') === 'true';
  const limit = Math.min(Math.max(parseInt(String(req.query.limit || '40'), 10) || 40, 1), 150);

  if (!query) {
    res.json({ query, results: [], totalMatches: 0 });
    return;
  }

  const lowerQ = query.toLowerCase();
  const tokens = lowerQ.split(/\s+/).filter((w) => w.length > 0);
  const results: ParsedVerse[] = [];
  let totalMatches = 0;

  for (const v of t.allVerses) {
    if (v.isOmittedInEdition) continue;
    const spec = SPEC_BY_USFM.get(v.usfmCode);
    if (testament === 'OT' && spec?.testament !== 'OT') continue;
    if (testament === 'NT' && spec?.testament !== 'NT') continue;
    if (bookFilter && v.usfmCode !== bookFilter) continue;

    const hay = `${v.bookName} ${v.chapterNumber}:${v.verseNumber} ${v.text}`.toLowerCase();
    const match = exactPhrase
      ? hay.includes(lowerQ)
      : tokens.every((tok) => hay.includes(tok));

    if (match) {
      totalMatches++;
      if (results.length < limit) {
        results.push(v);
      }
    }
  }

  res.json({ query, translationCode: t.code, results, totalMatches });
});

app.get('/api/compare/:usfm/:chapter', (req, res) => {
  const usfm = String(req.params.usfm).toUpperCase();
  const ch = parseInt(String(req.params.chapter), 10);
  const primaryCode = String(req.query.primary || 'KJV').toUpperCase();
  const secondaryCode = String(req.query.secondary || 'WEB').toUpperCase();
  const primary = loadTranslation(primaryCode);
  const secondary = loadTranslation(secondaryCode);

  if (!primary || !secondary) {
    res.status(404).json({ error: 'Translation not found' });
    return;
  }
  const pBook = primary.booksByUsfm.get(usfm);
  const sBook = secondary.booksByUsfm.get(usfm);
  res.json({
    usfmCode: usfm,
    chapterNumber: ch,
    primaryCode: primary.code,
    secondaryCode: secondary.code,
    primaryVerses: pBook?.chapters.get(ch) || [],
    secondaryVerses: sBook?.chapters.get(ch) || [],
  });
});

app.get('/api/cross-references/:usfm/:chapter/:verse', (req, res) => {
  const usfm = String(req.params.usfm).toUpperCase();
  const ch = parseInt(String(req.params.chapter), 10);
  const vn = parseInt(String(req.params.verse), 10);
  const translationCode = String(req.query.translation || 'KJV').toUpperCase();
  const t = loadTranslation(translationCode) || loadTranslation('KJV');

  const map = loadCrossRefs();
  const raw = map.get(`${usfm}.${ch}.${vn}`) || '';
  if (!raw) {
    res.json({ references: [] });
    return;
  }

  const references = raw
    .split(',')
    .map((token) => {
      const rangeSplit = token.split('-');
      const parts = rangeSplit[0].split('.');
      if (parts.length !== 3) return null;
      const targetUsfm = parts[0];
      const spec = SPEC_BY_USFM.get(targetUsfm);
      if (!spec) return null;
      const tCh = parseInt(parts[1], 10);
      const tSv = parseInt(parts[2], 10);
      const tEv = rangeSplit[1] ? parseInt(rangeSplit[1].split('.').pop() || '', 10) : null;
      if (!Number.isFinite(tCh) || !Number.isFinite(tSv)) return null;

      const verseObj = t?.booksByUsfm.get(targetUsfm)?.chapters.get(tCh)?.find((v) => v.verseNumber === tSv);
      const label =
        tEv && Number.isFinite(tEv) && tEv > tSv
          ? `${spec.englishName} ${tCh}:${tSv}-${tEv}`
          : `${spec.englishName} ${tCh}:${tSv}`;

      return {
        usfmCode: targetUsfm,
        bookName: spec.englishName,
        chapterNumber: tCh,
        startVerse: tSv,
        endVerse: tEv && Number.isFinite(tEv) ? tEv : null,
        referenceLabel: label,
        previewText: verseObj?.text || '',
      };
    })
    .filter(Boolean)
    .slice(0, 24);

  res.json({ references });
});

// --- AI STUDY COMPANION ROUTES (Server-side Gemini API) ---

app.post('/api/ai/chat', async (req, res) => {
  const { message, history = [], language = 'en', lens = 'Balanced', passage } = req.body || {};
  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }
  const langRule =
    language === 'sn'
      ? 'Respond in natural, reverent ChiShona (Shona). Quote Scripture faithfully when provided.'
      : 'Respond in warm, clear, scholarly yet accessible English.';

  const contextBlock = passage?.directText
    ? `\n\nAttached Scripture passage (${passage.bookName} ${passage.chapterNumber}:${passage.startVerse}, ${passage.translationCode}):\n"${passage.directText}"`
    : '';

  const systemInstruction = `You are ORIA's Bible Study Companion — a warm, thoughtful, historically informed Scripture guide. Study lens: ${lens}. ${langRule} Never invent Scripture quotes; reference chapter and verse accurately. Distinguish clearly between canonical text, traditional viewpoints, and scholarly discussion. Keep formatting clean with clear headings and concise paragraphs.`;

  const historyText = Array.isArray(history)
    ? history
        .slice(-6)
        .map((m: { role: string; content: string }) => `${m.role === 'user' ? 'User' : 'Companion'}: ${m.content}`)
        .join('\n\n')
    : '';

  const fullPrompt = `${historyText ? `Prior conversation:\n${historyText}\n\n` : ''}User question: ${message}${contextBlock}`;
  const result = await runGeminiText(systemInstruction, fullPrompt);
  if (result.error) {
    res.status(result.status || 500).json({ error: result.error });
    return;
  }
  res.json({ reply: result.text });
});

app.post('/api/ai/study', async (req, res) => {
  const { mode = 'VERSE_STUDY', target = '', language = 'en', passageText = '', compareText = '' } = req.body || {};
  if (!target) {
    res.status(400).json({ error: 'Target passage, book, character, or topic is required.' });
    return;
  }
  const langRule = language === 'sn' ? 'Write in natural, reverent ChiShona.' : 'Write in clear, warm English.';
  const systemInstruction = `You are ORIA's structured Biblical Study Companion. ${langRule} Provide accurate, well-structured sections using clean markdown headings (###) and concise bullet points. Note interpretive traditions gently where Christians differ.`;

  const modeInstructions: Record<string, string> = {
    VERSE_STUDY: `Provide a 10-part contextual analysis of "${target}":\n1. Simple Explanation\n2. Historical Background\n3. Cultural Background\n4. Literary Context\n5. Biblical Context\n6. Important Themes\n7. Key Lessons\n8. Practical Application\n9. Related Scriptures\n10. Reflection Questions`,
    CHAPTER_STUDY: `Provide a structured chapter study for "${target}" covering: Overview, Outline, Key Themes, Turning Points, Christological/Theological Connections, and Personal Application.`,
    BOOK_STUDY: `Provide a concise book study for "${target}" covering: Historical Setting, Authorship Traditions (note debates fairly), Literary Structure, Central Themes, Key Verses, and Lasting Message.`,
    CHARACTER_STUDY: `Provide a biblical character study for "${target}" covering: Story Arc, Key Choices & Turning Points, Strengths & Struggles, Key Relationships, Core Scriptures, and Lasting Lessons.`,
    TOPIC_STUDY: `Provide a cross-canonical topic study on "${target}" tracing Old Testament roots, Gospel fulfillment, Epistolary teaching, Key Verses, and Everyday Practice.`,
    COMPARATIVE_STUDY: `Provide a comparative study examining "${target}". ${compareText ? `Compare these renderings/passages:\n${compareText}` : 'Highlight parallel passages, phrasing nuances, and theological harmony.'}`,
  };

  const prompt = `${modeInstructions[mode] || modeInstructions.VERSE_STUDY}${passageText ? `\n\nVerified Scripture text:\n"${passageText}"` : ''}`;
  const result = await runGeminiText(systemInstruction, prompt);
  if (result.error) {
    res.status(result.status || 500).json({ error: result.error });
    return;
  }
  res.json({ content: result.text });
});

app.post('/api/ai/sermon', async (req, res) => {
  const { reference = '', theme = '', audience = 'Congregation', language = 'en' } = req.body || {};
  if (!reference && !theme) {
    res.status(400).json({ error: 'Passage or sermon theme is required.' });
    return;
  }
  const langRule = language === 'sn' ? 'Write in natural, reverent ChiShona.' : 'Write in clear, warm English.';
  const systemInstruction = `You are a thoughtful sermon preparation assistant for ORIA. ${langRule} Craft a faithful, pastorally warm sermon outline grounded in Scripture.`;
  const prompt = `Prepare a sermon outline on "${reference || theme}"${theme && reference ? ` with theme "${theme}"` : ''} for ${audience}. Include: Title, Main Scripture, Introduction, 3 Main Points (with supporting references), Historical Context, Everyday Illustration, Practical Applications, Conclusion, Discussion Questions, and Prayer Points.`;
  const result = await runGeminiText(systemInstruction, prompt);
  if (result.error) {
    res.status(result.status || 500).json({ error: result.error });
    return;
  }
  res.json({ content: result.text });
});

app.post('/api/ai/lesson', async (req, res) => {
  const { reference = '', lessonType = 'Small-Group Lesson', audience = 'Adults', language = 'en' } = req.body || {};
  if (!reference) {
    res.status(400).json({ error: 'Scripture passage is required.' });
    return;
  }
  const langRule = language === 'sn' ? 'Write in natural, reverent ChiShona.' : 'Write in clear, warm English.';
  const systemInstruction = `You are a Bible curriculum designer for ORIA. ${langRule} Create engaging, age-appropriate lessons grounded directly in Scripture.`;
  const prompt = `Create a ${lessonType} based on "${reference}" tailored for ${audience}. Include: Title, Learning Objective, Opening Hook, Key Teaching Points, Interactive Activity, Discussion Questions, Weekly Application, and Closing Prayer.`;
  const result = await runGeminiText(systemInstruction, prompt);
  if (result.error) {
    res.status(result.status || 500).json({ error: result.error });
    return;
  }
  res.json({ content: result.text });
});

app.post('/api/ai/prayer', async (req, res) => {
  const { topic = 'Guidance & Wisdom', scripture = '', note = '', language = 'en' } = req.body || {};
  const langRule = language === 'sn' ? 'Write in natural, reverent ChiShona.' : 'Write in warm, reverent English.';
  const systemInstruction = `You are a compassionate prayer guide for ORIA. ${langRule} Write heartfelt, humble prayers anchored in Scripture.`;
  const prompt = `Compose a personal prayer on the theme "${topic}"${scripture ? ` anchored in ${scripture}` : ''}${note ? `. Personal reflection context: ${note}` : ''}. Format with a brief Title, the Anchor Scripture Reference, the Prayer itself, and one short Reflection Note.`;
  const result = await runGeminiText(systemInstruction, prompt);
  if (result.error) {
    res.status(result.status || 500).json({ error: result.error });
    return;
  }
  res.json({ content: result.text });
});

app.post('/api/ai/quiz', async (req, res) => {
  const { target = 'Psalms 23', difficulty = 'Beginner', count = 5, language = 'en' } = req.body || {};
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI Quiz generation requires GEMINI_API_KEY in Settings > Secrets. Use "Offline Quiz" to generate instant verified quizzes from any chapter.',
    });
    return;
  }
  try {
    const langRule = language === 'sn' ? 'Write questions and options in ChiShona.' : 'Write in clear English.';
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Create a ${difficulty} Bible quiz with ${Math.min(Math.max(Number(count) || 5, 3), 8)} multiple-choice questions on "${target}". ${langRule}`,
      system_instruction: 'Return accurate Bible quiz questions strictly grounded in canonical Protestant Scripture.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            scopeLabel: { type: 'string' },
            difficulty: { type: 'string' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  prompt: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctAnswer: { type: 'string' },
                  explanation: { type: 'string' },
                  scriptureReference: { type: 'string' },
                },
                required: ['type', 'prompt', 'options', 'correctAnswer', 'explanation', 'scriptureReference'],
              },
            },
          },
          required: ['title', 'scopeLabel', 'difficulty', 'questions'],
        },
      },
    });
    const parsed = JSON.parse(interaction.output_text || '{}');
    res.json({ quiz: parsed });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to generate quiz right now.';
    res.status(502).json({ error: msg });
  }
});

// --- VITE DEV / STATIC SERVING ---

function resolvePublicOrigin(req: express.Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.get('host') || `localhost:${PORT}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

function injectAbsoluteMeta(html: string, origin: string, reqPath: string): string {
  const safeOrigin = origin.replace(/"/g, '&quot;');
  const fullUrl = `${origin}${reqPath === '/' ? '/' : reqPath}`.replace(/"/g, '&quot;');
  const ogImageUrl = `${safeOrigin}/og-preview.jpg`;
  let out = html;
  out = out.replace(/<meta property="og:image" content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${ogImageUrl}" />`);
  out = out.replace(/<meta name="twitter:image" content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${ogImageUrl}" />`);
  const extraTags = `    <link rel="canonical" href="${fullUrl}" />\n    <meta property="og:url" content="${fullUrl}" />\n`;
  if (!/property="og:url"/i.test(out)) {
    out = out.replace(/<\/head>/i, `${extraTags}  </head>`);
  }
  return out;
}

async function startServer() {
  // Fast repeat visits & offline warm-caching for static archives, fonts, and artwork
  const staticOpts = { maxAge: '365d', immutable: true };
  app.use('/bibles', express.static(path.join(process.cwd(), 'public', 'bibles'), staticOpts));
  app.use('/fonts', express.static(path.join(process.cwd(), 'public', 'fonts'), staticOpts));
  app.use('/images', express.static(path.join(process.cwd(), 'public', 'images'), staticOpts));

  // SEO & Social preview assets with absolute URLs
  app.get('/og-preview.jpg', (_req, res) => {
    const file = resolveAssetPath('og-preview.jpg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(file);
  });

  app.get('/robots.txt', (req, res) => {
    const origin = resolvePublicOrigin(req);
    res.type('text/plain');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = resolvePublicOrigin(req);
    const urls = [
      { loc: '/', changefreq: 'daily', priority: '1.0' },
      { loc: '/?tab=bible&amp;ref=PSA.23.1&amp;t=KJV', changefreq: 'weekly', priority: '0.9' },
      { loc: '/?tab=bible&amp;ref=JHN.3.16&amp;t=KJV', changefreq: 'weekly', priority: '0.9' },
      { loc: '/?tab=bible&amp;ref=GEN.1.1&amp;t=KJV', changefreq: 'weekly', priority: '0.8' },
      { loc: '/?tab=study&amp;s=plans', changefreq: 'weekly', priority: '0.8' },
      { loc: '/?tab=study&amp;s=tools', changefreq: 'monthly', priority: '0.7' },
      { loc: '/?tab=study&amp;s=world', changefreq: 'monthly', priority: '0.7' },
      { loc: '/?tab=study&amp;s=memory', changefreq: 'weekly', priority: '0.7' },
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${origin}${u.loc}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>\n`;
    res.type('application/xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    const distIndexPath = path.join(distPath, 'index.html');
    const rawHtml = fs.existsSync(distIndexPath) ? fs.readFileSync(distIndexPath, 'utf8') : '';
    app.use(express.static(distPath, { maxAge: '7d', index: false }));
    app.get(/^(?!\/api).*/, (req, res) => {
      if (rawHtml) {
        const origin = resolvePublicOrigin(req);
        res.type('html').send(injectAbsoluteMeta(rawHtml, origin, req.originalUrl || '/'));
      } else {
        res.sendFile(distIndexPath);
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ORIA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
