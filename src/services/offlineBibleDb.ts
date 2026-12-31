import { gunzipSync, strFromU8, unzipSync } from 'fflate';
import { BOOKS_BY_USFM } from '../data/catalog';
import { BibleBookSummary, BibleVerse, ChapterResponse, CrossReferenceItem } from '../types/oria';

const DB_NAME = 'oria_offline_scripture_v1';
const DB_VERSION = 1;
const STORE_CHAPTERS = 'chapters';
const STORE_META = 'meta';
const STORE_CROSS_REFS = 'cross_refs';

export interface StoredTranslationMeta {
  code: string;
  books: BibleBookSummary[];
  chapterCount: number;
  verseCount: number;
  sizeBytes: number;
  installedAt: number;
}

const HEADING_RE = /^\\(s|s1|s2|s3|ms|ms1|mr|d|sp)\b/;
const PARA_RE = /^\\(p|m|pi|pi1|pi2|pc|pm|pmo|pmc|pmr|nb)\b/;
const POETRY_RE = /^\\(q|q1|q2|q3|qr|qc|qm)\b/;
const CHAPTER_RE = /^\\c\s+(\d+)/;
const VERSE_RE = /^\\v\s+([0-9]+[a-z]?(?:[-–][0-9]+[a-z]?)?)\s*(.*)$/;

function cleanUsfmText(raw: string): string {
  return raw
    .replace(/\\(f|fe|x)\s+.*?\\\1\*/gs, ' ')
    .replace(/\\fig\s+.*?\\fig\*/gs, ' ')
    .replace(/\\rq\s+.*?\\rq\*/gs, ' ')
    .replace(/\\[a-z0-9]+\*|\|[a-zA-Z0-9="':.,;\-\s]+/g, ' ')
    .replace(/\\(add|wj|nd|qt|tl|it|bd|bdit|sc|sup|no|k|bk|pn|png|qs|qac)\*?/g, ' ')
    .replace(/\\(p|m|q[0-9]?|pi[0-9]?|pc|nb|b|li[0-9]?)\b/g, ' ')
    .replace(/\\[a-zA-Z0-9]+\s*/g, ' ')
    .replace(/¶/g, '')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

interface ParsedBookResult {
  summary: BibleBookSummary;
  chapters: { chapterNumber: number; verses: BibleVerse[] }[];
  verseCount: number;
}

function parseBookUsfm(translationCode: string, content: string): ParsedBookResult | null {
  const lines = content.split(/\r?\n/);
  let usfmCode: string | null = null;
  let localizedName: string | null = null;
  let currentChapterNum = 0;
  let currentVerses: BibleVerse[] = [];
  const chapters: { chapterNumber: number; verses: BibleVerse[] }[] = [];
  let totalVerses = 0;

  let pendingHeading: string | null = null;
  let pendingPara = false;
  let pendingPoetry = false;

  let curVerseLabel: string | null = null;
  let curVerseBuf = '';
  let curVerseHeading: string | null = null;
  let curVersePara = false;
  let curVersePoetry = false;

  const flushVerse = () => {
    if (curVerseLabel && currentChapterNum > 0) {
      const code = (usfmCode || '').toUpperCase();
      const spec = BOOKS_BY_USFM[code];
      const cleaned = cleanUsfmText(curVerseBuf);
      const numMatch = /^(\d+)/.exec(curVerseLabel);
      const numericPart = numMatch ? parseInt(numMatch[1], 10) : 0;
      if (numericPart > 0) {
        currentVerses.push({
          id: `${translationCode}_${code}_${currentChapterNum}_${curVerseLabel}`,
          translationCode,
          usfmCode: code,
          bookName: spec?.englishName || code,
          chapterNumber: currentChapterNum,
          verseNumber: numericPart,
          verseLabel: curVerseLabel,
          text: cleaned,
          heading: curVerseHeading,
          isParagraphStart: curVersePara,
          isPoetry: curVersePoetry,
          isOmittedInEdition: cleaned.length === 0,
        });
        totalVerses++;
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
      chapters.push({ chapterNumber: currentChapterNum, verses: currentVerses });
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
      const m = CHAPTER_RE.exec(line);
      if (m) {
        flushChapter();
        currentChapterNum = parseInt(m[1], 10);
        pendingHeading = null;
        pendingPara = false;
        pendingPoetry = false;
      }
    } else if (HEADING_RE.test(line)) {
      flushVerse();
      const hText = cleanUsfmText(line.replace(/^\\[a-z0-9]+\s*/, ''));
      if (hText) pendingHeading = pendingHeading ? `${pendingHeading} — ${hText}` : hText;
    } else if (PARA_RE.test(line)) {
      pendingPara = true;
      const rest = line.replace(/^\\[a-z0-9]+\s*/, '').trim();
      if (rest && curVerseLabel) curVerseBuf += (curVerseBuf ? ' ' : '') + rest;
    } else if (POETRY_RE.test(line)) {
      pendingPoetry = true;
      const rest = line.replace(/^\\[a-z0-9]+\s*/, '').trim();
      if (rest && curVerseLabel) curVerseBuf += (curVerseBuf ? ' ' : '') + rest;
    } else if (line.startsWith('\\v ')) {
      flushVerse();
      const mv = VERSE_RE.exec(line);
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
  const spec = BOOKS_BY_USFM[usfmCode];
  if (!spec) return null;

  return {
    summary: {
      usfmCode,
      name: localizedName || spec.englishName,
      englishName: spec.englishName,
      abbreviation: spec.abbreviation,
      order: spec.order,
      testament: spec.testament,
      category: spec.category,
      chapterCount: chapters.length || spec.expectedChapters,
    },
    chapters,
    verseCount: totalVerses,
  };
}

// --- IndexedDB helpers ---
let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_CHAPTERS)) {
        const store = db.createObjectStore(STORE_CHAPTERS, { keyPath: 'key' });
        store.createIndex('translation', 'translationCode', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'code' });
      }
      if (!db.objectStoreNames.contains(STORE_CROSS_REFS)) {
        db.createObjectStore(STORE_CROSS_REFS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
  return dbPromise;
}

function chapterKey(code: string, usfm: string, chapter: number): string {
  return `${code.toUpperCase()}_${usfm.toUpperCase()}_${chapter}`;
}

export async function getInstalledMeta(code: string): Promise<StoredTranslationMeta | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get(code.toUpperCase());
      req.onsuccess = () => resolve((req.result as StoredTranslationMeta) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function listInstalledMetas(): Promise<StoredTranslationMeta[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).getAll();
      req.onsuccess = () => resolve((req.result as StoredTranslationMeta[]) || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function getLocalChapter(
  code: string,
  usfm: string,
  chapterNumber: number
): Promise<ChapterResponse | null> {
  try {
    const db = await openDb();
    const record = await new Promise<{ verses: BibleVerse[]; book: BibleBookSummary } | undefined>((resolve) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readonly');
      const req = tx.objectStore(STORE_CHAPTERS).get(chapterKey(code, usfm, chapterNumber));
      req.onsuccess = () => resolve(req.result as { verses: BibleVerse[]; book: BibleBookSummary } | undefined);
      req.onerror = () => resolve(undefined);
    });
    if (!record) return null;
    return {
      translationCode: code.toUpperCase(),
      book: record.book,
      chapterNumber,
      verses: record.verses,
    };
  } catch {
    return null;
  }
}

export async function saveSingleChapterCache(data: ChapterResponse): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readwrite');
      tx.objectStore(STORE_CHAPTERS).put({
        key: chapterKey(data.translationCode, data.book.usfmCode, data.chapterNumber),
        translationCode: data.translationCode.toUpperCase(),
        usfmCode: data.book.usfmCode.toUpperCase(),
        chapterNumber: data.chapterNumber,
        book: data.book,
        verses: data.verses,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore storage issues gracefully
  }
}

export async function searchLocalTranslation(
  code: string,
  query: string,
  options?: { testament?: 'ALL' | 'OT' | 'NT'; book?: string; exact?: boolean; limit?: number }
): Promise<{ results: BibleVerse[]; totalMatches: number } | null> {
  const meta = await getInstalledMeta(code);
  if (!meta) return null;

  const qClean = query.trim().toLowerCase();
  if (!qClean) return { results: [], totalMatches: 0 };

  const testament = options?.testament || 'ALL';
  const bookFilter = options?.book ? options.book.toUpperCase() : '';
  const exact = Boolean(options?.exact);
  const limit = Math.min(Math.max(options?.limit || 50, 1), 150);
  const tokens = exact ? [qClean] : qClean.split(/\s+/).filter(Boolean);

  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const results: BibleVerse[] = [];
      let totalMatches = 0;
      const tx = db.transaction(STORE_CHAPTERS, 'readonly');
      const index = tx.objectStore(STORE_CHAPTERS).index('translation');
      const req = index.openCursor(IDBKeyRange.only(code.toUpperCase()));

      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve({ results, totalMatches });
          return;
        }
        const entry = cursor.value as { book: BibleBookSummary; verses: BibleVerse[] };
        const okTestament = testament === 'ALL' || entry.book.testament === testament;
        const okBook = !bookFilter || entry.book.usfmCode === bookFilter;
        if (okTestament && okBook) {
          for (const v of entry.verses) {
            if (!v.text) continue;
            const lower = v.text.toLowerCase();
            const match = exact ? lower.includes(qClean) : tokens.every((tk) => lower.includes(tk));
            if (match) {
              totalMatches++;
              if (results.length < limit) results.push(v);
            }
          }
        }
        cursor.continue();
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

// Track active downloads so UI never double-triggers
const inflightDownloads = new Map<string, Promise<StoredTranslationMeta>>();

export async function downloadTranslationOffline(
  rawCode: string,
  onProgress?: (pct: number, stage: string) => void
): Promise<StoredTranslationMeta> {
  const code = rawCode.toUpperCase();
  const existing = inflightDownloads.get(code);
  if (existing) return existing;

  const task = (async () => {
    onProgress?.(10, `Fetching ${code} archive…`);
    const res = await fetch(`/bibles/${encodeURIComponent(code)}.zip`);
    if (!res.ok) throw new Error(`Failed to fetch ${code}.zip`);
    const buf = new Uint8Array(await res.arrayBuffer());

    onProgress?.(35, `Unpacking ${code} Scripture…`);
    const files = unzipSync(buf);
    const books: BibleBookSummary[] = [];
    const parsedAll: ParsedBookResult[] = [];
    let totalChapters = 0;
    let totalVerses = 0;

    for (const [name, content] of Object.entries(files)) {
      const lower = name.toLowerCase();
      if (!lower.endsWith('.usfm') && !lower.endsWith('.sfm')) continue;
      const parsed = parseBookUsfm(code, strFromU8(content));
      if (parsed) {
        parsedAll.push(parsed);
        books.push(parsed.summary);
        totalChapters += parsed.chapters.length;
        totalVerses += parsed.verseCount;
      }
    }

    books.sort((a, b) => a.order - b.order);

    onProgress?.(65, `Indexing ${totalChapters} chapters offline…`);
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_CHAPTERS, STORE_META], 'readwrite');
      const chStore = tx.objectStore(STORE_CHAPTERS);
      for (const parsed of parsedAll) {
        for (const ch of parsed.chapters) {
          chStore.put({
            key: chapterKey(code, parsed.summary.usfmCode, ch.chapterNumber),
            translationCode: code,
            usfmCode: parsed.summary.usfmCode,
            chapterNumber: ch.chapterNumber,
            book: parsed.summary,
            verses: ch.verses,
          });
        }
      }
      const meta: StoredTranslationMeta = {
        code,
        books,
        chapterCount: totalChapters,
        verseCount: totalVerses,
        sizeBytes: buf.byteLength,
        installedAt: Date.now(),
      };
      tx.objectStore(STORE_META).put(meta);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
    });

    onProgress?.(100, `${code} ready offline`);
    return {
      code,
      books,
      chapterCount: totalChapters,
      verseCount: totalVerses,
      sizeBytes: buf.byteLength,
      installedAt: Date.now(),
    };
  })().finally(() => {
    inflightDownloads.delete(code);
  });

  inflightDownloads.set(code, task);
  return task;
}

export async function removeTranslationOffline(rawCode: string): Promise<void> {
  const code = rawCode.toUpperCase();
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_CHAPTERS, STORE_META], 'readwrite');
    tx.objectStore(STORE_META).delete(code);
    const index = tx.objectStore(STORE_CHAPTERS).index('translation');
    const req = index.openKeyCursor(IDBKeyRange.only(code));
    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor) return;
      tx.objectStore(STORE_CHAPTERS).delete(cursor.primaryKey);
      cursor.continue();
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// --- Cross-references offline cache ---
let crossRefMemoryMap: Map<string, string> | null = null;

export async function ensureCrossRefsOffline(): Promise<boolean> {
  if (crossRefMemoryMap) return true;
  try {
    const db = await openDb();
    const cached = await new Promise<string | null>((resolve) => {
      const tx = db.transaction(STORE_CROSS_REFS, 'readonly');
      const req = tx.objectStore(STORE_CROSS_REFS).get('tsv');
      req.onsuccess = () => resolve((req.result as { text: string } | undefined)?.text || null);
      req.onerror = () => resolve(null);
    });
    let text = cached;
    if (!text) {
      const res = await fetch('/bibles/cross_references.tsv.gz');
      if (!res.ok) return false;
      const bytes = new Uint8Array(await res.arrayBuffer());
      text = strFromU8(gunzipSync(bytes));
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_CROSS_REFS, 'readwrite');
        tx.objectStore(STORE_CROSS_REFS).put({ id: 'tsv', text });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
    const map = new Map<string, string>();
    for (const line of text.split(/\r?\n/)) {
      const tab = line.indexOf('\t');
      if (tab > 0) map.set(line.slice(0, tab), line.slice(tab + 1));
    }
    crossRefMemoryMap = map;
    return true;
  } catch {
    return false;
  }
}

export async function isCrossRefsInstalled(): Promise<boolean> {
  if (crossRefMemoryMap) return true;
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_CROSS_REFS, 'readonly');
      const req = tx.objectStore(STORE_CROSS_REFS).getKey('tsv');
      req.onsuccess = () => resolve(Boolean(req.result));
      req.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function getLocalCrossReferences(
  usfmCode: string,
  chapterNumber: number,
  verseNumber: number,
  translationCode: string
): Promise<CrossReferenceItem[] | null> {
  if (!crossRefMemoryMap) {
    const ok = await isCrossRefsInstalled();
    if (!ok) return null;
    await ensureCrossRefsOffline();
  }
  const map = crossRefMemoryMap;
  if (!map) return null;

  const raw = map.get(`${usfmCode.toUpperCase()}.${chapterNumber}.${verseNumber}`) || '';
  if (!raw) return [];

  const tokens = raw.split(',').slice(0, 24);
  const refs: CrossReferenceItem[] = [];
  for (const token of tokens) {
    const rangeSplit = token.split('-');
    const parts = rangeSplit[0].split('.');
    if (parts.length !== 3) continue;
    const targetUsfm = parts[0].toUpperCase();
    const spec = BOOKS_BY_USFM[targetUsfm];
    if (!spec) continue;
    const tCh = parseInt(parts[1], 10);
    const tSv = parseInt(parts[2], 10);
    const tEv = rangeSplit[1] ? parseInt(rangeSplit[1].split('.').pop() || '', 10) : null;
    if (!Number.isFinite(tCh) || !Number.isFinite(tSv)) continue;
    const label =
      tEv && Number.isFinite(tEv) && tEv > tSv
        ? `${spec.englishName} ${tCh}:${tSv}-${tEv}`
        : `${spec.englishName} ${tCh}:${tSv}`;

    const chData = await getLocalChapter(translationCode, targetUsfm, tCh);
    const vObj = chData?.verses.find((v) => v.verseNumber === tSv);
    refs.push({
      usfmCode: targetUsfm,
      bookName: spec.englishName,
      chapterNumber: tCh,
      startVerse: tSv,
      endVerse: tEv && Number.isFinite(tEv) ? tEv : null,
      referenceLabel: label,
      previewText: vObj?.text || '',
    });
  }
  return refs;
}
