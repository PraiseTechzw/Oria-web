import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Compass,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import {
  BIBLICAL_JOURNEYS,
  BIBLICAL_PLACES,
  CANON_DIVISIONS,
  COVENANT_NODES,
  CROSS_REF_ARCS,
  TABERNACLE_STATIONS,
} from '../data/referenceData';
import {
  generateFillBlanks,
  generateFirstLetterClue,
  generateScrambleChunks,
  scoreTypedRecall,
} from '../services/memoryEngine';
import { CANONICAL_BOOKS, formatReference } from '../data/catalog';
import { fetchVerse } from '../services/bibleApi';
import { MemoryPracticeMode, MemoryVerseItem, ReviewRating } from '../types/oria';
import { EmptyState, NeumorphicButton, NeumorphicSheet } from './Neumorphic';

// Simple equirectangular-style projection covering Mediterranean -> Mesopotamia
const LON_MIN = 10;
const LON_MAX = 49;
const LAT_MIN = 26;
const LAT_MAX = 44;

function project(lat: number, lon: number) {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * 640;
  const y = (1 - (lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * 340;
  return { x, y };
}

export const WorldExplorerPanel: React.FC = () => {
  const { openBiblePassage } = useOria();
  const [subMode, setSubMode] = useState<'map' | 'diagrams'>('map');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('jerusalem');
  const [activeJourneyId, setActiveJourneyId] = useState<string | null>('paul');
  const [activeStationIdx, setActiveStationIdx] = useState<number>(0);

  const selectedPlace = BIBLICAL_PLACES.find((p) => p.id === selectedPlaceId) || BIBLICAL_PLACES[0];
  const activeJourney = BIBLICAL_JOURNEYS.find((j) => j.id === activeJourneyId) || null;
  const placeMap = useMemo(() => new Map(BIBLICAL_PLACES.map((p) => [p.id, p])), []);

  const journeyPath = useMemo(() => {
    if (!activeJourney) return '';
    return activeJourney.stops
      .map((id) => placeMap.get(id))
      .filter(Boolean)
      .map((p, i) => {
        const pt = project(p!.lat, p!.lon);
        return `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(' ');
  }, [activeJourney, placeMap]);

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSubMode('map')}
          className={`px-4 py-2 rounded-full text-[13px] font-semibold cursor-pointer ${
            subMode === 'map'
              ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
              : 'oria-raised-sm text-[var(--oria-text-secondary)]'
          }`}
        >
          Interactive Biblical Map
        </button>
        <button
          type="button"
          onClick={() => setSubMode('diagrams')}
          className={`px-4 py-2 rounded-full text-[13px] font-semibold cursor-pointer ${
            subMode === 'diagrams'
              ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
              : 'oria-raised-sm text-[var(--oria-text-secondary)]'
          }`}
        >
          Bible Diagrams
        </button>
      </div>

      {subMode === 'map' ? (
        <div className="space-y-5">
          {/* Journey Selector */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveJourneyId(null)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                activeJourneyId === null
                  ? 'bg-[var(--oria-secondary)] text-white'
                  : 'oria-raised-sm text-[var(--oria-text-secondary)]'
              }`}
            >
              All Sites
            </button>
            {BIBLICAL_JOURNEYS.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => setActiveJourneyId(j.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                  activeJourneyId === j.id
                    ? 'text-white'
                    : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                }`}
                style={activeJourneyId === j.id ? { backgroundColor: j.color } : undefined}
              >
                {j.name}
              </button>
            ))}
          </div>

          {/* SVG Map Canvas */}
          <div className="oria-raised rounded-[26px] p-3 sm:p-4 overflow-hidden">
            <div className="oria-inset rounded-2xl overflow-hidden">
              <svg viewBox="0 0 640 340" className="w-full h-auto block" role="img" aria-label="Biblical World Map">
                <defs>
                  <linearGradient id="oriaSea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--oria-secondary)" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="var(--oria-secondary)" stopOpacity="0.06" />
                  </linearGradient>
                </defs>
                {/* Sea backdrop */}
                <rect x="0" y="0" width="640" height="340" fill="url(#oriaSea)" />

                {/* Subtle lat/lon grid */}
                {[1, 2, 3, 4].map((i) => (
                  <line
                    key={`h${i}`}
                    x1="0"
                    y1={i * 68}
                    x2="640"
                    y2={i * 68}
                    stroke="var(--oria-divider)"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                ))}
                {[1, 2, 3, 4, 5].map((i) => (
                  <line
                    key={`v${i}`}
                    x1={i * 106}
                    y1="0"
                    x2={i * 106}
                    y2="340"
                    stroke="var(--oria-divider)"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                ))}

                {/* Stylized Landmasses (Italy, Greece/Asia Minor, Levant/Mesopotamia, Egypt/Sinai) */}
                <path
                  d="M 10,0 L 140,0 L 125,85 L 70,130 L 10,120 Z"
                  fill="var(--oria-surface-elevated)"
                  stroke="var(--oria-divider)"
                  strokeWidth="1.2"
                />
                <path
                  d="M 160,0 L 420,0 L 425,115 L 350,125 L 250,115 L 200,150 L 175,110 Z"
                  fill="var(--oria-surface-elevated)"
                  stroke="var(--oria-divider)"
                  strokeWidth="1.2"
                />
                <path
                  d="M 380,105 L 640,85 L 640,340 L 445,340 L 420,255 L 395,215 L 385,175 Z"
                  fill="var(--oria-surface-elevated)"
                  stroke="var(--oria-divider)"
                  strokeWidth="1.2"
                />
                <path
                  d="M 0,210 L 355,215 L 392,268 L 430,340 L 0,340 Z"
                  fill="var(--oria-surface-elevated)"
                  stroke="var(--oria-divider)"
                  strokeWidth="1.2"
                />

                {/* Region Watermark Labels */}
                <text x="195" y="192" fontSize="11" fill="var(--oria-text-tertiary)" opacity="0.7" letterSpacing="3">
                  MEDITERRANEAN SEA
                </text>
                <text x="485" y="175" fontSize="10" fill="var(--oria-text-tertiary)" opacity="0.65" letterSpacing="2">
                  MESOPOTAMIA
                </text>
                <text x="275" y="295" fontSize="10" fill="var(--oria-text-tertiary)" opacity="0.65" letterSpacing="2">
                  EGYPT
                </text>

                {/* Active journey path */}
                {journeyPath && (
                  <path
                    d={journeyPath}
                    fill="none"
                    stroke={activeJourney?.color || 'var(--oria-accent)'}
                    strokeWidth="2.8"
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />
                )}

                {/* Site pins */}
                {BIBLICAL_PLACES.map((place) => {
                  const pt = project(place.lat, place.lon);
                  const isSelected = place.id === selectedPlaceId;
                  const onJourney = activeJourney?.stops.includes(place.id);
                  return (
                    <g
                      key={place.id}
                      onClick={() => setSelectedPlaceId(place.id)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="13"
                          fill="var(--oria-accent)"
                          opacity="0.24"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 7 : onJourney ? 6 : 4.5}
                        fill={
                          isSelected
                            ? 'var(--oria-accent)'
                            : onJourney
                              ? activeJourney?.color || 'var(--oria-accent)'
                              : 'var(--oria-text-secondary)'
                        }
                        stroke="var(--oria-surface-elevated)"
                        strokeWidth="1.5"
                      />
                      {(isSelected || onJourney || ['jerusalem', 'rome', 'babylon', 'egypt', 'antioch'].includes(place.id)) && (
                        <text
                          x={pt.x}
                          y={pt.y - 10}
                          textAnchor="middle"
                          fontSize={isSelected ? '11' : '9.5'}
                          fontWeight={isSelected ? '700' : '600'}
                          fill="var(--oria-text-primary)"
                        >
                          {place.name}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
            {activeJourney && (
              <p className="mt-3 px-2 text-[12.5px] text-[var(--oria-text-secondary)]">
                <strong className="text-[var(--oria-text-primary)]">{activeJourney.name}</strong> ({activeJourney.era}) — {activeJourney.desc}
              </p>
            )}
          </div>

          {/* Selected Place Detail Card */}
          <div className="oria-raised rounded-[26px] p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-accent)]">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedPlace.region} · {selectedPlace.period}
                </p>
                <h3 className="mt-1 font-display text-[30px] font-semibold text-[var(--oria-text-primary)] leading-tight">
                  {selectedPlace.name}
                </h3>
                <p className="text-[12px] text-[var(--oria-text-tertiary)]">
                  Modern location: {selectedPlace.modernName} ({selectedPlace.lat.toFixed(2)}°, {selectedPlace.lon.toFixed(2)}°)
                </p>
              </div>
            </div>
            <p className="text-[14px] leading-relaxed text-[var(--oria-text-secondary)]">{selectedPlace.summary}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {selectedPlace.citations.map((c) => (
                <NeumorphicButton
                  key={c.label}
                  variant="secondary"
                  size="sm"
                  onClick={() => openBiblePassage(c.usfmCode, c.chapter, c.verse)}
                >
                  <BookOpen className="w-3.5 h-3.5 text-[var(--oria-accent)]" />
                  {c.label}
                </NeumorphicButton>
              ))}
            </div>
          </div>

          {/* Place index grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {BIBLICAL_PLACES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPlaceId(p.id)}
                className={`rounded-2xl p-3 text-left oria-pressable cursor-pointer ${
                  p.id === selectedPlaceId ? 'oria-inset ring-1 ring-[var(--oria-accent)]/50' : 'oria-raised-sm'
                }`}
              >
                <p className="text-[13px] font-semibold text-[var(--oria-text-primary)] truncate">{p.name}</p>
                <p className="text-[11px] text-[var(--oria-text-tertiary)] truncate">{p.region}</p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Canon Structure */}
          <div className="oria-raised rounded-[26px] p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">
                Structure of the 66-Book Canon
              </h3>
              <p className="text-[12.5px] text-[var(--oria-text-tertiary)]">
                39 Old Testament · 27 New Testament · 1,189 chapters
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CANON_DIVISIONS.map((d) => (
                <div key={d.name} className="oria-inset rounded-2xl p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[var(--oria-text-primary)]">{d.name}</span>
                    <span className="text-[11.5px] font-bold text-[var(--oria-accent)] tabular-nums">
                      {d.count} {d.count === 1 ? 'book' : 'books'}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[var(--oria-secondary)] mt-0.5">{d.range} · {d.testament}</p>
                  <p className="text-[12.5px] text-[var(--oria-text-secondary)] mt-1 leading-relaxed">{d.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Cross-Reference Arcs SVG */}
          <div className="oria-raised rounded-[26px] p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">
              Thematic Cross-Reference Arcs
            </h3>
            <div className="oria-inset rounded-2xl p-3 overflow-hidden">
              <svg viewBox="0 0 600 170" className="w-full h-auto block">
                <line x1="28" y1="138" x2="572" y2="138" stroke="var(--oria-divider)" strokeWidth="2" />
                {CROSS_REF_ARCS.map((arc, i) => {
                  const x1 = 48 + i * 32;
                  const x2 = 552 - (CROSS_REF_ARCS.length - 1 - i) * 44;
                  const mid = (x1 + x2) / 2;
                  const height = 112 - i * 18;
                  return (
                    <g key={arc.theme}>
                      <path
                        d={`M ${x1} 138 Q ${mid} ${138 - height * 2} ${x2} 138`}
                        fill="none"
                        stroke={i % 2 === 0 ? 'var(--oria-accent)' : 'var(--oria-secondary)'}
                        strokeWidth="2"
                        opacity="0.72"
                      />
                      <circle cx={x1} cy="138" r="4" fill="var(--oria-accent)" />
                      <circle cx={x2} cy="138" r="4" fill="var(--oria-secondary)" />
                    </g>
                  );
                })}
                <text x="28" y="158" fontSize="10" fill="var(--oria-text-tertiary)">Genesis (OT)</text>
                <text x="572" y="158" textAnchor="end" fontSize="10" fill="var(--oria-text-tertiary)">Revelation (NT)</text>
              </svg>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CROSS_REF_ARCS.map((arc) => (
                <div key={arc.theme} className="oria-raised-sm rounded-2xl p-3.5">
                  <p className="text-[12px] font-bold text-[var(--oria-accent)]">{arc.theme}</p>
                  <p className="text-[12.5px] font-semibold text-[var(--oria-text-primary)] mt-0.5">
                    {arc.fromLabel} → {arc.toLabel}
                  </p>
                  <p className="text-[12.5px] text-[var(--oria-text-secondary)] mt-1">{arc.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Covenant Progression */}
          <div className="oria-raised rounded-[26px] p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">
              Biblical Covenant Progression
            </h3>
            <div className="space-y-3">
              {COVENANT_NODES.map((node) => (
                <button
                  key={node.order}
                  type="button"
                  onClick={() => openBiblePassage(node.usfmCode, node.chapter, node.verse)}
                  className="oria-raised-sm w-full rounded-2xl p-4 flex items-start gap-4 text-left oria-pressable cursor-pointer"
                >
                  <span className="h-9 w-9 rounded-full bg-[var(--oria-accent-soft)] text-[var(--oria-accent)] flex items-center justify-center font-bold text-[14px] shrink-0">
                    {node.order}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[14.5px] font-semibold text-[var(--oria-text-primary)]">{node.title}</p>
                      <span className="text-[12px] font-semibold text-[var(--oria-accent)]">{node.ref}</span>
                    </div>
                    <p className="text-[12px] text-[var(--oria-text-tertiary)] mt-0.5">
                      {node.figure} · Sign: {node.sign}
                    </p>
                    <p className="text-[13px] text-[var(--oria-text-secondary)] mt-1">{node.promise}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Tabernacle Floorplan */}
          <div className="oria-raised rounded-[26px] p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">
              Tabernacle Floorplan
            </h3>
            <div className="oria-inset rounded-2xl p-3">
              <svg viewBox="0 0 100 60" className="w-full h-auto block">
                <rect x="4" y="6" width="92" height="48" rx="3" fill="none" stroke="var(--oria-accent)" strokeWidth="0.7" strokeDasharray="2 1" />
                <text x="24" y="13" fontSize="3.4" fill="var(--oria-text-tertiary)" textAnchor="middle">OUTER COURT</text>
                <rect x="49" y="15" width="44" height="30" rx="1.5" fill="var(--oria-surface-elevated)" stroke="var(--oria-accent)" strokeWidth="0.8" />
                <line x1="78" y1="15" x2="78" y2="45" stroke="var(--oria-accent)" strokeWidth="0.7" strokeDasharray="1.5 1" />
                <text x="63" y="20" fontSize="2.7" fill="var(--oria-text-tertiary)" textAnchor="middle">HOLY PLACE</text>
                <text x="85.5" y="20" fontSize="2.3" fill="var(--oria-text-tertiary)" textAnchor="middle">MOST HOLY</text>
                {TABERNACLE_STATIONS.map((s, idx) => {
                  const selected = activeStationIdx === idx;
                  const cy = (s.y / 100) * 60;
                  return (
                    <g key={s.name} onClick={() => setActiveStationIdx(idx)} className="cursor-pointer">
                      <circle
                        cx={s.x}
                        cy={cy}
                        r={selected ? 3.8 : 2.8}
                        fill={selected ? 'var(--oria-accent)' : 'var(--oria-secondary)'}
                        stroke="var(--oria-surface-elevated)"
                        strokeWidth="0.6"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
            {TABERNACLE_STATIONS[activeStationIdx] && (() => {
              const st = TABERNACLE_STATIONS[activeStationIdx];
              return (
                <div className="oria-raised-sm rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--oria-accent)]">{st.zone}</p>
                    <p className="text-[15px] font-semibold text-[var(--oria-text-primary)]">{st.name}</p>
                    <p className="text-[13px] text-[var(--oria-text-secondary)] mt-0.5">{st.symbolism}</p>
                  </div>
                  <NeumorphicButton
                    variant="secondary"
                    size="sm"
                    onClick={() => openBiblePassage(st.usfmCode, st.chapter, st.verse)}
                  >
                    {st.ref} <ArrowRight className="w-3.5 h-3.5" />
                  </NeumorphicButton>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

const PRACTICE_MODES: { id: MemoryPracticeMode; label: string }[] = [
  { id: 'FLASHCARD', label: 'Flashcard' },
  { id: 'FIRST_LETTER', label: 'First Letters' },
  { id: 'FILL_BLANK', label: 'Fill Blanks' },
  { id: 'WORD_SCRAMBLE', label: 'Scramble' },
  { id: 'TYPED_RECALL', label: 'Type Recall' },
];

export const MemoryVersesPanel: React.FC = () => {
  const {
    memoryVerses,
    addMemoryVerse,
    reviewMemoryVerse,
    removeMemoryVerse,
    settings,
    notify,
  } = useOria();

  const [filter, setFilter] = useState<'ALL' | 'DUE' | 'MASTERED'>('ALL');
  const [practiceCard, setPracticeCard] = useState<MemoryVerseItem | null>(null);
  const [mode, setMode] = useState<MemoryPracticeMode>('FLASHCARD');
  const [revealed, setRevealed] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [scramblePick, setScramblePick] = useState<string[]>([]);
  const [blankInputs, setBlankInputs] = useState<Record<number, string>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [addUsfm, setAddUsfm] = useState('PSA');
  const [addChapter, setAddChapter] = useState('23');
  const [addVerse, setAddVerse] = useState('1');
  const [adding, setAdding] = useState(false);

  const now = Date.now();
  const dueCount = memoryVerses.filter((m) => m.nextReviewAt <= now).length;
  const masteredCount = memoryVerses.filter((m) => m.masteryLevel === 'MASTERED').length;

  const visibleCards = memoryVerses.filter((m) => {
    if (filter === 'DUE') return m.nextReviewAt <= now;
    if (filter === 'MASTERED') return m.masteryLevel === 'MASTERED';
    return true;
  });

  const fillData = useMemo(
    () => (practiceCard ? generateFillBlanks(practiceCard.verseText) : { prompt: '', answers: [] }),
    [practiceCard]
  );
  const scrambleChunks = useMemo(
    () => (practiceCard ? generateScrambleChunks(practiceCard.verseText) : []),
    [practiceCard]
  );
  const typedScore = useMemo(
    () => (practiceCard && typedInput.trim() ? scoreTypedRecall(practiceCard.verseText, typedInput) : 0),
    [practiceCard, typedInput]
  );

  const startPractice = (card: MemoryVerseItem) => {
    setPracticeCard(card);
    setRevealed(false);
    setTypedInput('');
    setScramblePick([]);
    setBlankInputs({});
  };

  const handleRate = (rating: ReviewRating) => {
    if (!practiceCard) return;
    const acc = mode === 'TYPED_RECALL' ? typedScore : undefined;
    reviewMemoryVerse(practiceCard.id, rating, acc);
    notify(`Scheduled next review (${rating.toLowerCase()})`);
    setPracticeCard(null);
  };

  const handleAddCustom = async () => {
    const ch = parseInt(addChapter, 10);
    const vn = parseInt(addVerse, 10);
    if (!Number.isFinite(ch) || !Number.isFinite(vn)) return;
    setAdding(true);
    try {
      const verse = await fetchVerse(settings.defaultTranslation, addUsfm, ch, vn);
      if (!verse) {
        notify('Could not find that verse reference.');
      } else {
        addMemoryVerse(verse, 'Personal Collection');
        notify(`Added ${formatReference(verse.bookName, ch, vn)}`);
        setShowAdd(false);
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="oria-raised-sm rounded-2xl p-4 text-center">
          <p className="text-[22px] font-bold tabular-nums text-[var(--oria-accent)]">{dueCount}</p>
          <p className="text-[11.5px] text-[var(--oria-text-tertiary)]">Due Today</p>
        </div>
        <div className="oria-raised-sm rounded-2xl p-4 text-center">
          <p className="text-[22px] font-bold tabular-nums text-[var(--oria-text-primary)]">{memoryVerses.length}</p>
          <p className="text-[11.5px] text-[var(--oria-text-tertiary)]">Total Cards</p>
        </div>
        <div className="oria-raised-sm rounded-2xl p-4 text-center">
          <p className="text-[22px] font-bold tabular-nums text-[var(--oria-success)]">{masteredCount}</p>
          <p className="text-[11.5px] text-[var(--oria-text-tertiary)]">Mastered</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {(['ALL', 'DUE', 'MASTERED'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                filter === f
                  ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                  : 'oria-raised-sm text-[var(--oria-text-secondary)]'
              }`}
            >
              {f === 'ALL' ? 'All' : f === 'DUE' ? 'Due' : 'Mastered'}
            </button>
          ))}
        </div>
        <NeumorphicButton variant="primary" size="sm" onClick={() => setShowAdd(true)}>
          <Plus className="w-4 h-4" /> Add Verse
        </NeumorphicButton>
      </div>

      {visibleCards.length === 0 ? (
        <EmptyState
          icon={<Brain className="w-5 h-5" />}
          title="No verses in this view"
          message="Add a verse from the Bible reader or use Add Verse above to grow your SM-2 deck."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleCards.map((card) => {
            const isDue = card.nextReviewAt <= now;
            return (
              <div key={card.id} className="oria-raised rounded-[24px] p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-bold text-[var(--oria-accent)]">
                        {formatReference(card.bookName, card.chapterNumber, card.verseNumber)} · {card.translationCode}
                      </p>
                      <p className="text-[11px] text-[var(--oria-text-tertiary)]">
                        {card.collectionLabel} · {card.masteryLevel} · {isDue ? 'Due now' : `In ${card.intervalDays}d`}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove memory verse"
                      onClick={() => removeMemoryVerse(card.id)}
                      className="p-1.5 rounded-full text-[var(--oria-text-tertiary)] hover:text-[var(--oria-error)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="mt-2.5 font-scripture-lora text-[14.5px] leading-relaxed text-[var(--oria-text-primary)] line-clamp-3">
                    “{card.verseText}”
                  </p>
                </div>
                <NeumorphicButton variant="primary" size="sm" onClick={() => startPractice(card)}>
                  <Compass className="w-3.5 h-3.5" /> Practice
                </NeumorphicButton>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Verse Sheet */}
      <NeumorphicSheet open={showAdd} onClose={() => setShowAdd(false)} title="Add Memory Verse" subtitle={`From ${settings.defaultTranslation}`}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="sm:col-span-1 text-[12px] font-semibold text-[var(--oria-text-secondary)]">
              Book
              <select
                value={addUsfm}
                onChange={(e) => setAddUsfm(e.target.value)}
                className="mt-1.5 w-full oria-inset rounded-xl px-3 py-2.5 text-[13.5px] text-[var(--oria-text-primary)]"
              >
                {CANONICAL_BOOKS.map((b) => (
                  <option key={b.usfmCode} value={b.usfmCode}>{b.englishName}</option>
                ))}
              </select>
            </label>
            <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">
              Chapter
              <input
                type="number"
                min={1}
                value={addChapter}
                onChange={(e) => setAddChapter(e.target.value)}
                className="mt-1.5 w-full oria-inset rounded-xl px-3 py-2.5 text-[13.5px] text-[var(--oria-text-primary)]"
              />
            </label>
            <label className="text-[12px] font-semibold text-[var(--oria-text-secondary)]">
              Verse
              <input
                type="number"
                min={1}
                value={addVerse}
                onChange={(e) => setAddVerse(e.target.value)}
                className="mt-1.5 w-full oria-inset rounded-xl px-3 py-2.5 text-[13.5px] text-[var(--oria-text-primary)]"
              />
            </label>
          </div>
          <NeumorphicButton variant="primary" className="w-full" disabled={adding} onClick={handleAddCustom}>
            {adding ? 'Adding…' : 'Save to Deck'}
          </NeumorphicButton>
        </div>
      </NeumorphicSheet>

      {/* Practice Modal */}
      <NeumorphicSheet
        open={Boolean(practiceCard)}
        onClose={() => setPracticeCard(null)}
        title={practiceCard ? formatReference(practiceCard.bookName, practiceCard.chapterNumber, practiceCard.verseNumber) : 'Practice'}
        subtitle="SM-2 Spaced Repetition Studio"
        maxWidthClass="max-w-xl"
      >
        {practiceCard && (
          <div className="space-y-5">
            <div className="flex gap-2 overflow-x-auto oria-no-scrollbar pb-1">
              {PRACTICE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    setRevealed(false);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === m.id
                      ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                      : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode === 'FLASHCARD' && (
              <div className="oria-inset rounded-2xl p-6 text-center min-h-[140px] flex flex-col items-center justify-center">
                {revealed ? (
                  <p className="font-scripture-lora text-[16px] leading-relaxed text-[var(--oria-text-primary)]">
                    “{practiceCard.verseText}”
                  </p>
                ) : (
                  <>
                    <p className="text-[13px] text-[var(--oria-text-tertiary)] mb-3">
                      Recite this verse aloud or silently, then reveal to check.
                    </p>
                    <NeumorphicButton variant="primary" size="sm" onClick={() => setRevealed(true)}>
                      Reveal Verse
                    </NeumorphicButton>
                  </>
                )}
              </div>
            )}

            {mode === 'FIRST_LETTER' && (
              <div className="oria-inset rounded-2xl p-5 space-y-3">
                <p className="font-mono text-[14.5px] leading-loose text-[var(--oria-text-primary)] tracking-wide">
                  {revealed ? practiceCard.verseText : generateFirstLetterClue(practiceCard.verseText)}
                </p>
                <NeumorphicButton variant="secondary" size="sm" onClick={() => setRevealed((v) => !v)}>
                  {revealed ? 'Show Clues' : 'Reveal Full Text'}
                </NeumorphicButton>
              </div>
            )}

            {mode === 'FILL_BLANK' && (
              <div className="space-y-3">
                <p className="oria-inset rounded-2xl p-4 font-scripture-lora text-[15px] leading-relaxed text-[var(--oria-text-primary)]">
                  {fillData.prompt}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {fillData.answers.map((ans, idx) => {
                    const typed = blankInputs[idx] || '';
                    const correct = typed.trim().toLowerCase() === ans.toLowerCase();
                    return (
                      <div key={`${ans}_${idx}`} className="relative">
                        <input
                          type="text"
                          value={typed}
                          onChange={(e) => setBlankInputs((p) => ({ ...p, [idx]: e.target.value }))}
                          placeholder={`Blank ${idx + 1}`}
                          className={`w-full oria-inset rounded-xl px-3 py-2 text-[13px] focus:outline-none ${
                            correct ? 'ring-1 ring-[var(--oria-success)]' : ''
                          }`}
                        />
                        {correct && <Check className="w-3.5 h-3.5 text-[var(--oria-success)] absolute right-3 top-3" />}
                      </div>
                    );
                  })}
                </div>
                <NeumorphicButton variant="ghost" size="sm" onClick={() => setRevealed((v) => !v)}>
                  {revealed ? 'Hide Answer' : 'Show Full Verse'}
                </NeumorphicButton>
                {revealed && (
                  <p className="text-[13px] italic text-[var(--oria-text-secondary)]">“{practiceCard.verseText}”</p>
                )}
              </div>
            )}

            {mode === 'WORD_SCRAMBLE' && (
              <div className="space-y-3">
                <div className="oria-inset rounded-2xl p-4 min-h-[70px] font-scripture-lora text-[14.5px] text-[var(--oria-text-primary)]">
                  {scramblePick.length > 0 ? scramblePick.join(' ') : 'Tap phrases below in order...'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {scrambleChunks.map((chunk, i) => {
                    const used = scramblePick.includes(chunk);
                    return (
                      <button
                        key={`${chunk}_${i}`}
                        type="button"
                        disabled={used}
                        onClick={() => setScramblePick((p) => [...p, chunk])}
                        className="oria-raised-sm rounded-xl px-3 py-2 text-[13px] font-medium text-[var(--oria-text-primary)] disabled:opacity-35 cursor-pointer"
                      >
                        {chunk}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <NeumorphicButton variant="secondary" size="sm" onClick={() => setScramblePick([])}>
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </NeumorphicButton>
                  <NeumorphicButton variant="ghost" size="sm" onClick={() => setRevealed((v) => !v)}>
                    {revealed ? 'Hide' : 'Check Verse'}
                  </NeumorphicButton>
                </div>
                {revealed && (
                  <p className="text-[13px] italic text-[var(--oria-text-secondary)]">“{practiceCard.verseText}”</p>
                )}
              </div>
            )}

            {mode === 'TYPED_RECALL' && (
              <div className="space-y-3">
                <textarea
                  rows={4}
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder="Type the verse from memory..."
                  className="w-full oria-inset rounded-2xl p-4 font-scripture-lora text-[14.5px] text-[var(--oria-text-primary)] focus:outline-none resize-none"
                />
                {typedInput.trim() && (
                  <p className="text-[13px] font-semibold text-[var(--oria-accent)] tabular-nums">
                    Word match accuracy: {Math.round(typedScore * 100)}%
                  </p>
                )}
                <NeumorphicButton variant="ghost" size="sm" onClick={() => setRevealed((v) => !v)}>
                  {revealed ? 'Hide Verse' : 'Compare with Original'}
                </NeumorphicButton>
                {revealed && (
                  <p className="oria-inset rounded-xl p-3 text-[13px] text-[var(--oria-text-secondary)]">
                    {practiceCard.verseText}
                  </p>
                )}
              </div>
            )}

            {/* SM-2 Rating Row */}
            <div className="pt-3 border-t border-[var(--oria-divider)] space-y-2">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[var(--oria-text-tertiary)] text-center">
                How well did you recall it?
              </p>
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { r: 'AGAIN', label: 'Again', sub: '1d' },
                    { r: 'HARD', label: 'Hard', sub: 'Short' },
                    { r: 'GOOD', label: 'Good', sub: 'Normal' },
                    { r: 'EASY', label: 'Easy', sub: 'Long' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.r}
                    type="button"
                    onClick={() => handleRate(btn.r)}
                    className={`rounded-2xl py-2.5 px-2 text-center oria-pressable cursor-pointer ${
                      btn.r === 'GOOD'
                        ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]'
                        : btn.r === 'AGAIN'
                          ? 'bg-[var(--oria-error-soft)] text-[var(--oria-error)]'
                          : 'oria-raised-sm text-[var(--oria-text-primary)]'
                    }`}
                  >
                    <p className="text-[13px] font-bold">{btn.label}</p>
                    <p className="text-[10.5px] opacity-80">{btn.sub}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </NeumorphicSheet>
    </div>
  );
};
