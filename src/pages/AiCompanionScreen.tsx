import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Copy,
  History,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Trophy,
  WifiOff,
  X,
  XCircle,
} from 'lucide-react';
import { useOria } from '../services/OriaStore';
import { useOnlineStatus } from '../hooks/usePWA';
import { AI_CURATED_LISTS } from '../data/referenceData';
import { CANONICAL_BOOKS, formatReference } from '../data/catalog';
import { generateOfflineChapterQuiz } from '../services/bibleApi';
import {
  AiContextPassage,
  AiConversationItem,
  AiMessageItem,
  AiStudyMode,
  AiWorkspaceTab,
  BibleQuizDraft,
} from '../types/oria';
import { EmptyState, NeumorphicButton, NeumorphicIconButton, NeumorphicSheet } from '../components/Neumorphic';

const AI_TABS: { id: AiWorkspaceTab; label: string }[] = [
  { id: 'chat', label: 'Chat' },
  { id: 'modes', label: 'Study Modes' },
  { id: 'sermons', label: 'Sermons' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'prayer', label: 'Prayer' },
  { id: 'quizzes', label: 'Quizzes' },
];

const STUDY_MODES: { id: AiStudyMode; label: string; hint: string }[] = [
  { id: 'VERSE_STUDY', label: 'Verse Study', hint: '10-part historical & practical breakdown' },
  { id: 'CHAPTER_STUDY', label: 'Chapter Study', hint: 'Outline, themes & connections' },
  { id: 'BOOK_STUDY', label: 'Book Study', hint: 'Authorship, structure & message' },
  { id: 'CHARACTER_STUDY', label: 'Character Study', hint: 'Story arc, choices & lessons' },
  { id: 'TOPIC_STUDY', label: 'Topic Study', hint: 'Trace a theme across OT & NT' },
  { id: 'COMPARATIVE_STUDY', label: 'Comparative', hint: 'Parallel passages & nuances' },
];

const LENSES = ['Balanced', 'Historical', 'Devotional', 'Scholarly'];

// Safe plain React markdown renderer (no raw HTML injection)
const FormattedAiText: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split('\n');

  const renderInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((p, idx) => {
      if (p.startsWith('**') && p.endsWith('**')) {
        return <strong key={idx} className="font-semibold text-[var(--oria-text-primary)]">{p.slice(2, -2)}</strong>;
      }
      return <React.Fragment key={idx}>{p}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2 text-[14px] leading-[1.7] text-[var(--oria-text-secondary)]">
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="h-1" />;
        if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
          return (
            <h4 key={i} className="font-display text-[21px] font-semibold text-[var(--oria-text-primary)] pt-2">
              {line.replace(/^#+\s*/, '')}
            </h4>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s/.test(line)) {
          return (
            <p key={i} className="pl-4 relative">
              <span className="absolute left-0 text-[var(--oria-accent)]">•</span>
              {renderInline(line.replace(/^([-*]|\d+\.)\s+/, ''))}
            </p>
          );
        }
        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
};

export const AiCompanionScreen: React.FC = () => {
  const {
    settings,
    updateSettings,
    pendingAiLaunch,
    consumePendingAiLaunch,
    aiConversations,
    upsertAiConversation,
    deleteAiConversation,
    savedSermons,
    saveSermon,
    deleteSermon,
    savedLessons,
    saveLesson,
    deleteLesson,
    savedPrayers,
    savePrayer,
    deletePrayer,
    quizAttempts,
    recordQuizAttempt,
    notify,
  } = useOria();

  const isOnline = useOnlineStatus();
  const [tab, setTab] = useState<AiWorkspaceTab>('chat');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  // Chat state
  const [lens, setLens] = useState('Balanced');
  const [activeConvId, setActiveConvId] = useState<string>(`conv_${Date.now()}`);
  const [messages, setMessages] = useState<AiMessageItem[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [attachedPassage, setAttachedPassage] = useState<AiContextPassage | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

  // Study Modes state
  const [studyMode, setStudyMode] = useState<AiStudyMode>('VERSE_STUDY');
  const [studyTarget, setStudyTarget] = useState('Psalm 23:1');
  const [studyOutput, setStudyOutput] = useState('');
  const [studyLoading, setStudyLoading] = useState(false);

  // Sermons state
  const [sermonRef, setSermonRef] = useState('John 15:1-8');
  const [sermonTheme, setSermonTheme] = useState('Abiding in Christ');
  const [sermonAudience, setSermonAudience] = useState('Sunday Congregation');
  const [sermonOutput, setSermonOutput] = useState('');
  const [sermonLoading, setSermonLoading] = useState(false);

  // Lessons state
  const [lessonRef, setLessonRef] = useState('Matthew 5:1-12');
  const [lessonType, setLessonType] = useState(AI_CURATED_LISTS.lessonTypes[2].label);
  const [lessonOutput, setLessonOutput] = useState('');
  const [lessonLoading, setLessonLoading] = useState(false);

  // Prayer state
  const [prayerTopic, setPrayerTopic] = useState(AI_CURATED_LISTS.prayerTopics[0]);
  const [prayerScripture, setPrayerScripture] = useState('Psalm 107:1');
  const [prayerNote, setPrayerNote] = useState('');
  const [prayerOutput, setPrayerOutput] = useState('');
  const [prayerLoading, setPrayerLoading] = useState(false);

  // Quiz state
  const [quizTargetBook, setQuizTargetBook] = useState('PSA');
  const [quizTargetChapter, setQuizTargetChapter] = useState('23');
  const [quizAiTopic, setQuizAiTopic] = useState('Psalms 23');
  const [quizDifficulty, setQuizDifficulty] = useState('Beginner');
  const [quizDraft, setQuizDraft] = useState<BibleQuizDraft | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);

  // Consume deep launch request from Home/Bible screens
  useEffect(() => {
    if (!pendingAiLaunch) return;
    setTab(pendingAiLaunch.tab);
    if (pendingAiLaunch.studyMode) setStudyMode(pendingAiLaunch.studyMode);
    if (pendingAiLaunch.passage) {
      setAttachedPassage(pendingAiLaunch.passage);
      if (pendingAiLaunch.tab === 'modes') {
        setStudyTarget(
          formatReference(
            pendingAiLaunch.passage.bookName,
            pendingAiLaunch.passage.chapterNumber,
            pendingAiLaunch.passage.startVerse
          )
        );
      }
    }
    if (pendingAiLaunch.prompt && pendingAiLaunch.tab === 'chat') {
      setChatInput(pendingAiLaunch.prompt);
    }
    consumePendingAiLaunch();
  }, [pendingAiLaunch, consumePendingAiLaunch]);

  const starterPrompts =
    settings.aiLanguage === 'sn' ? AI_CURATED_LISTS.starterPromptsSn : AI_CURATED_LISTS.starterPromptsEn;

  const startNewChat = () => {
    setActiveConvId(`conv_${Date.now()}`);
    setMessages([]);
    setAttachedPassage(null);
    setErrorMsg(null);
  };

  const sendChat = async (textToSend = chatInput) => {
    const clean = textToSend.trim();
    if (!clean || chatLoading) return;
    if (!isOnline) {
      setErrorMsg('You are currently offline. Online AI Chat is paused until you reconnect.');
      return;
    }
    setErrorMsg(null);
    const userMsg: AiMessageItem = {
      id: `m_${Date.now()}`,
      role: 'user',
      content: clean,
      passageRef: attachedPassage
        ? formatReference(attachedPassage.bookName, attachedPassage.chapterNumber, attachedPassage.startVerse)
        : undefined,
      createdAt: Date.now(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setChatInput('');
    setChatLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextMessages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          language: settings.aiLanguage,
          lens,
          passage: attachedPassage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'AI service returned an error.');
        return;
      }
      const assistantMsg: AiMessageItem = {
        id: `m_${Date.now() + 1}`,
        role: 'assistant',
        content: data.reply,
        createdAt: Date.now(),
      };
      const updated = [...nextMessages, assistantMsg];
      setMessages(updated);
      const conv: AiConversationItem = {
        id: activeConvId,
        title: clean.slice(0, 48),
        language: settings.aiLanguage,
        messages: updated,
        updatedAt: Date.now(),
      };
      upsertAiConversation(conv);
    } catch {
      setErrorMsg('Unable to reach the AI companion server right now.');
    } finally {
      setChatLoading(false);
    }
  };

  const runStudyMode = async () => {
    if (!studyTarget.trim()) return;
    if (!isOnline) {
      setErrorMsg('You are currently offline. AI Study Guides require an internet connection.');
      return;
    }
    setErrorMsg(null);
    setStudyLoading(true);
    setStudyOutput('');
    try {
      const res = await fetch('/api/ai/study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: studyMode,
          target: studyTarget.trim(),
          language: settings.aiLanguage,
          passageText: attachedPassage?.directText || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to generate study guide.');
      } else {
        setStudyOutput(data.content);
      }
    } catch {
      setErrorMsg('Unable to connect to the server.');
    } finally {
      setStudyLoading(false);
    }
  };

  const runSermon = async () => {
    if (!isOnline) {
      setErrorMsg('You are currently offline. Sermon outline generation requires an internet connection.');
      return;
    }
    setErrorMsg(null);
    setSermonLoading(true);
    setSermonOutput('');
    try {
      const res = await fetch('/api/ai/sermon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: sermonRef,
          theme: sermonTheme,
          audience: sermonAudience,
          language: settings.aiLanguage,
        }),
      });
      const data = await res.json();
      if (!res.ok) setErrorMsg(data.error || 'Unable to generate sermon outline.');
      else setSermonOutput(data.content);
    } catch {
      setErrorMsg('Unable to connect to the server.');
    } finally {
      setSermonLoading(false);
    }
  };

  const runLesson = async () => {
    if (!isOnline) {
      setErrorMsg('You are currently offline. Lesson creation requires an internet connection.');
      return;
    }
    setErrorMsg(null);
    setLessonLoading(true);
    setLessonOutput('');
    try {
      const res = await fetch('/api/ai/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: lessonRef,
          lessonType,
          audience: AI_CURATED_LISTS.lessonTypes.find((l) => l.label === lessonType)?.audience || 'Adults',
          language: settings.aiLanguage,
        }),
      });
      const data = await res.json();
      if (!res.ok) setErrorMsg(data.error || 'Unable to generate lesson.');
      else setLessonOutput(data.content);
    } catch {
      setErrorMsg('Unable to connect to the server.');
    } finally {
      setLessonLoading(false);
    }
  };

  const runPrayer = async () => {
    if (!isOnline) {
      setErrorMsg('You are currently offline. Online prayer composition requires an internet connection.');
      return;
    }
    setErrorMsg(null);
    setPrayerLoading(true);
    setPrayerOutput('');
    try {
      const res = await fetch('/api/ai/prayer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: prayerTopic,
          scripture: prayerScripture,
          note: prayerNote,
          language: settings.aiLanguage,
        }),
      });
      const data = await res.json();
      if (!res.ok) setErrorMsg(data.error || 'Unable to compose prayer.');
      else setPrayerOutput(data.content);
    } catch {
      setErrorMsg('Unable to connect to the server.');
    } finally {
      setPrayerLoading(false);
    }
  };

  const startOfflineQuiz = async () => {
    setErrorMsg(null);
    setQuizLoading(true);
    setQuizAnswers({});
    setQuizSubmitted(false);
    try {
      const ch = Math.max(1, parseInt(quizTargetChapter, 10) || 1);
      const draft = await generateOfflineChapterQuiz(settings.defaultTranslation, quizTargetBook, ch, quizDifficulty);
      if (draft.questions.length === 0) {
        setErrorMsg('This chapter did not have enough verses for a quiz. Try another chapter.');
      } else {
        setQuizDraft(draft);
      }
    } catch {
      setErrorMsg('Unable to load that chapter for an offline quiz.');
    } finally {
      setQuizLoading(false);
    }
  };

  const startAiQuiz = async () => {
    if (!isOnline) {
      setErrorMsg('You are currently offline. Use "Start Offline Quiz" on the left to test yourself from any Bible chapter.');
      return;
    }
    setErrorMsg(null);
    setQuizLoading(true);
    setQuizAnswers({});
    setQuizSubmitted(false);
    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: quizAiTopic,
          difficulty: quizDifficulty,
          count: 5,
          language: settings.aiLanguage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to generate AI quiz.');
      } else {
        setQuizDraft(data.quiz);
      }
    } catch {
      setErrorMsg('Unable to connect to the server.');
    } finally {
      setQuizLoading(false);
    }
  };

  const quizScore = quizDraft
    ? quizDraft.questions.filter((q, idx) => quizAnswers[idx] === q.correctAnswer).length
    : 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10 pt-6 lg:pt-8 pb-28 lg:pb-14 space-y-6 animate-oria-fade">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src="/images/img_ai_emblem.jpg"
            alt="ORIA AI Study Companion"
            referrerPolicy="no-referrer"
            className="h-12 w-12 rounded-2xl object-cover shadow-md border border-[var(--oria-accent)]/30"
          />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--oria-accent)]">
              Scripture Companion
            </p>
            <h1 className="font-display text-[34px] sm:text-[38px] font-semibold leading-none text-[var(--oria-text-primary)]">
              AI Bible Studio
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateSettings({ aiLanguage: settings.aiLanguage === 'en' ? 'sn' : 'en' })}
            className="oria-raised-sm h-10 rounded-full px-3.5 text-[12px] font-bold text-[var(--oria-accent)] cursor-pointer whitespace-nowrap"
          >
            {settings.aiLanguage === 'en' ? 'English' : 'chiShona'}
          </button>
          <NeumorphicIconButton size="sm" label="New chat" icon={<Plus className="w-4 h-4" />} onClick={startNewChat} />
          <NeumorphicIconButton size="sm" label="Conversation history" icon={<History className="w-4 h-4" />} onClick={() => setShowHistory(true)} />
        </div>
      </header>

      {/* Sub-tabs */}
      <nav className="flex gap-2 overflow-x-auto oria-no-scrollbar pb-1" aria-label="AI Studio modes">
        {AI_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setErrorMsg(null);
            }}
            className={`px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              tab === t.id
                ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)] shadow-sm'
                : 'oria-raised-sm text-[var(--oria-text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Offline Disabled Notice */}
      {!isOnline && (
        <div className="oria-raised-sm rounded-2xl border border-[var(--oria-accent)]/35 p-4 flex items-start gap-3">
          <div className="oria-inset h-9 w-9 rounded-full flex items-center justify-center text-[var(--oria-accent)] shrink-0">
            <WifiOff className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13.5px] font-semibold text-[var(--oria-text-primary)]">
              You&apos;re offline — Online AI tools are disabled
            </p>
            <p className="text-[12.5px] leading-relaxed text-[var(--oria-text-secondary)] mt-0.5">
              Chat, Study Guides, Sermons, Lessons, Prayers, and AI Quizzes require an internet connection. Your saved outlines, Prayer Journal, conversation history, and <strong className="text-[var(--oria-text-primary)]">Offline Chapter Quizzes</strong> remain fully available.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTab('quizzes')}
            className="text-[12px] font-bold text-[var(--oria-accent)] whitespace-nowrap shrink-0 cursor-pointer hover:underline self-center"
          >
            Offline Quiz →
          </button>
        </div>
      )}

      {/* Honest API Error Banner */}
      {errorMsg && (
        <div className="rounded-2xl bg-[var(--oria-error-soft)] border border-[var(--oria-error)]/30 p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[var(--oria-error)] shrink-0 mt-0.5" />
          <p className="text-[13.5px] leading-relaxed text-[var(--oria-error)] flex-1">{errorMsg}</p>
          <button type="button" onClick={() => setErrorMsg(null)} className="text-[var(--oria-error)] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* CHAT */}
      {tab === 'chat' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[var(--oria-text-tertiary)] mr-1">
              Lens
            </span>
            {LENSES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLens(l)}
                className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                  lens === l ? 'bg-[var(--oria-secondary)] text-white' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {attachedPassage && (
            <div className="oria-inset rounded-2xl p-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-[var(--oria-accent)]">
                  Attached: {formatReference(attachedPassage.bookName, attachedPassage.chapterNumber, attachedPassage.startVerse)} ({attachedPassage.translationCode})
                </p>
                <p className="text-[12.5px] text-[var(--oria-text-secondary)] line-clamp-2 mt-0.5">
                  “{attachedPassage.directText}”
                </p>
              </div>
              <button type="button" onClick={() => setAttachedPassage(null)} className="p-1 text-[var(--oria-text-tertiary)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="oria-raised rounded-[28px] p-5 sm:p-6 min-h-[380px] lg:min-h-[460px] flex flex-col justify-between gap-5">
            {messages.length === 0 ? (
              <div className="py-6 space-y-5 text-center">
                <div className="oria-inset mx-auto h-12 w-12 rounded-full flex items-center justify-center text-[var(--oria-accent)]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-[28px] font-semibold text-[var(--oria-text-primary)]">
                    Ask a Scripture Question
                  </h2>
                  <p className="text-[13.5px] text-[var(--oria-text-secondary)] mt-1 max-w-md mx-auto">
                    Explore historical context, word meanings, cross-references, and everyday application in {settings.aiLanguage === 'sn' ? 'chiShona' : 'English'}.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {starterPrompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      disabled={!isOnline}
                      onClick={() => sendChat(p)}
                      className={`oria-raised-sm rounded-full px-4 py-2 text-[12.5px] font-medium text-[var(--oria-text-primary)] ${
                        isOnline ? 'hover:text-[var(--oria-accent)] cursor-pointer' : 'opacity-50 cursor-not-allowed'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-h-[52vh] overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-2xl p-4 ${
                      m.role === 'user'
                        ? 'oria-inset ml-auto max-w-[85%]'
                        : 'oria-raised-sm mr-auto max-w-[95%]'
                    }`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--oria-accent)] mb-1">
                      {m.role === 'user' ? `You${m.passageRef ? ` · ${m.passageRef}` : ''}` : 'ORIA Companion'}
                    </p>
                    {m.role === 'assistant' ? (
                      <FormattedAiText text={m.content} />
                    ) : (
                      <p className="text-[14px] leading-relaxed text-[var(--oria-text-primary)]">{m.content}</p>
                    )}
                  </div>
                ))}
                {chatLoading && (
                  <p className="text-[13px] italic text-[var(--oria-text-tertiary)] animate-pulse">
                    Reflecting on Scripture…
                  </p>
                )}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendChat();
              }}
              className="oria-inset rounded-full px-4 py-2 flex items-center gap-2"
            >
              <input
                type="text"
                disabled={!isOnline}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  !isOnline
                    ? 'Offline — AI chat disabled until reconnected'
                    : settings.aiLanguage === 'sn'
                      ? 'Bvunza nezve Bhaibheri...'
                      : 'Ask about a verse, theme, or historical setting...'
                }
                className="flex-1 bg-transparent text-[14px] text-[var(--oria-text-primary)] focus:outline-none disabled:opacity-55 disabled:cursor-not-allowed"
              />
              <NeumorphicButton type="submit" variant="primary" size="sm" disabled={!isOnline || !chatInput.trim() || chatLoading}>
                {isOnline ? <Send className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {isOnline ? 'Send' : 'Offline — Disabled'}
              </NeumorphicButton>
            </form>
          </div>
        </div>
      )}

      {/* STUDY MODES */}
      {tab === 'modes' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {STUDY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setStudyMode(m.id)}
                className={`rounded-2xl p-3.5 text-left oria-pressable cursor-pointer ${
                  studyMode === m.id ? 'oria-inset ring-1 ring-[var(--oria-accent)]' : 'oria-raised-sm'
                }`}
              >
                <p className="text-[13px] font-bold text-[var(--oria-text-primary)]">{m.label}</p>
                <p className="text-[11.5px] text-[var(--oria-text-tertiary)] mt-0.5">{m.hint}</p>
              </button>
            ))}
          </div>

          <div className="oria-raised rounded-[26px] p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {(studyMode === 'CHARACTER_STUDY'
                ? AI_CURATED_LISTS.notableCharacters
                : studyMode === 'TOPIC_STUDY'
                  ? AI_CURATED_LISTS.studyTopics
                  : ['Psalm 23:1', 'John 3:16', 'Romans 8', 'Ephesians']
              ).map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setStudyTarget(chip)}
                  className="oria-raised-sm rounded-full px-3 py-1 text-[12px] text-[var(--oria-text-secondary)] cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={studyTarget}
                onChange={(e) => setStudyTarget(e.target.value)}
                placeholder="Enter a verse, chapter, book, character, or topic..."
                className="flex-1 oria-inset rounded-full px-4 py-2.5 text-[14px] text-[var(--oria-text-primary)] focus:outline-none"
              />
              <NeumorphicButton variant="primary" onClick={runStudyMode} disabled={!isOnline || studyLoading || !studyTarget.trim()}>
                {isOnline ? <Sparkles className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                {!isOnline ? 'Offline — Disabled' : studyLoading ? 'Generating…' : 'Generate Guide'}
              </NeumorphicButton>
            </div>
          </div>

          {studyOutput && (
            <div className="oria-raised rounded-[26px] p-6 space-y-4">
              <div className="flex justify-between items-center gap-2 pb-2 border-b border-[var(--oria-divider)]">
                <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">{studyTarget}</h3>
                <NeumorphicButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(studyOutput);
                    notify('Study guide copied');
                  }}
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </NeumorphicButton>
              </div>
              <FormattedAiText text={studyOutput} />
            </div>
          )}
        </div>
      )}

      {/* SERMONS */}
      {tab === 'sermons' && (
        <div className="space-y-5">
          <div className="oria-raised rounded-[26px] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={sermonRef}
                onChange={(e) => setSermonRef(e.target.value)}
                placeholder="Passage (e.g. John 15:1-8)"
                className="oria-inset rounded-xl px-4 py-2.5 text-[13.5px] focus:outline-none"
              />
              <input
                type="text"
                value={sermonTheme}
                onChange={(e) => setSermonTheme(e.target.value)}
                placeholder="Theme"
                className="oria-inset rounded-xl px-4 py-2.5 text-[13.5px] focus:outline-none"
              />
              <input
                type="text"
                value={sermonAudience}
                onChange={(e) => setSermonAudience(e.target.value)}
                placeholder="Audience"
                className="oria-inset rounded-xl px-4 py-2.5 text-[13.5px] focus:outline-none"
              />
            </div>
            <NeumorphicButton variant="primary" onClick={runSermon} disabled={!isOnline || sermonLoading}>
              {isOnline ? <Sparkles className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              {!isOnline ? 'Offline — Disabled' : sermonLoading ? 'Drafting Outline…' : 'Generate Sermon Outline'}
            </NeumorphicButton>
          </div>

          {sermonOutput && (
            <div className="oria-raised rounded-[26px] p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-[var(--oria-divider)]">
                <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">{sermonTheme || sermonRef}</h3>
                <div className="flex gap-2">
                  <NeumorphicButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      saveSermon({ title: sermonTheme || sermonRef, mainReference: sermonRef, content: sermonOutput });
                      notify('Sermon saved to library');
                    }}
                  >
                    Save
                  </NeumorphicButton>
                  <NeumorphicButton
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard?.writeText(sermonOutput);
                      notify('Copied outline');
                    }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </NeumorphicButton>
                </div>
              </div>
              <FormattedAiText text={sermonOutput} />
            </div>
          )}

          {savedSermons.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">Saved Outlines</h3>
              {savedSermons.map((s) => (
                <div key={s.id} className="oria-raised-sm rounded-2xl p-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSermonOutput(s.content)}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <p className="font-semibold text-[14px] text-[var(--oria-text-primary)] truncate">{s.title}</p>
                    <p className="text-[12px] text-[var(--oria-accent)]">{s.mainReference}</p>
                  </button>
                  <button type="button" onClick={() => deleteSermon(s.id)} className="p-2 text-[var(--oria-error)] cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* LESSONS */}
      {tab === 'lessons' && (
        <div className="space-y-5">
          <div className="oria-raised rounded-[26px] p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {AI_CURATED_LISTS.lessonTypes.map((lt) => (
                <button
                  key={lt.id}
                  type="button"
                  onClick={() => setLessonType(lt.label)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                    lessonType === lt.label ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                  }`}
                >
                  {lt.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={lessonRef}
                onChange={(e) => setLessonRef(e.target.value)}
                placeholder="Scripture passage (e.g. Matthew 5:1-12)"
                className="flex-1 oria-inset rounded-full px-4 py-2.5 text-[14px] focus:outline-none"
              />
              <NeumorphicButton variant="primary" onClick={runLesson} disabled={!isOnline || lessonLoading || !lessonRef.trim()}>
                {isOnline ? <Sparkles className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                {!isOnline ? 'Offline — Disabled' : lessonLoading ? 'Building…' : 'Create Lesson'}
              </NeumorphicButton>
            </div>
          </div>

          {lessonOutput && (
            <div className="oria-raised rounded-[26px] p-6 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-[var(--oria-divider)]">
                <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">{lessonType} · {lessonRef}</h3>
                <NeumorphicButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    saveLesson({ title: `${lessonType}: ${lessonRef}`, lessonType, passageRef: lessonRef, content: lessonOutput });
                    notify('Lesson saved');
                  }}
                >
                  Save
                </NeumorphicButton>
              </div>
              <FormattedAiText text={lessonOutput} />
            </div>
          )}

          {savedLessons.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">Saved Lessons</h3>
              {savedLessons.map((l) => (
                <div key={l.id} className="oria-raised-sm rounded-2xl p-4 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => setLessonOutput(l.content)} className="text-left flex-1 min-w-0 cursor-pointer">
                    <p className="font-semibold text-[14px] text-[var(--oria-text-primary)] truncate">{l.title}</p>
                    <p className="text-[12px] text-[var(--oria-text-tertiary)]">{l.lessonType}</p>
                  </button>
                  <button type="button" onClick={() => deleteLesson(l.id)} className="p-2 text-[var(--oria-error)] cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PRAYER */}
      {tab === 'prayer' && (
        <div className="space-y-5">
          <div className="oria-raised rounded-[26px] p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {AI_CURATED_LISTS.prayerTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setPrayerTopic(topic)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                    prayerTopic === topic ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]' : 'oria-raised-sm text-[var(--oria-text-secondary)]'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={prayerScripture}
                onChange={(e) => setPrayerScripture(e.target.value)}
                placeholder="Anchor Scripture (optional)"
                className="oria-inset rounded-xl px-4 py-2.5 text-[13.5px] focus:outline-none"
              />
              <input
                type="text"
                value={prayerNote}
                onChange={(e) => setPrayerNote(e.target.value)}
                placeholder="Personal intention (optional)"
                className="oria-inset rounded-xl px-4 py-2.5 text-[13.5px] focus:outline-none"
              />
            </div>
            <NeumorphicButton variant="primary" onClick={runPrayer} disabled={!isOnline || prayerLoading}>
              {isOnline ? <Sparkles className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              {!isOnline ? 'Offline — Disabled' : prayerLoading ? 'Composing…' : 'Compose Prayer'}
            </NeumorphicButton>
          </div>

          {prayerOutput && (
            <div className="oria-raised rounded-[26px] p-6 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-[var(--oria-divider)]">
                <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">{prayerTopic}</h3>
                <NeumorphicButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    savePrayer({
                      title: prayerTopic,
                      topic: prayerTopic,
                      scriptureReference: prayerScripture,
                      prayerBody: prayerOutput,
                      reflectionNote: prayerNote,
                    });
                    notify('Saved to Prayer Journal');
                  }}
                >
                  Save to Journal
                </NeumorphicButton>
              </div>
              <FormattedAiText text={prayerOutput} />
            </div>
          )}

          {savedPrayers.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">Prayer Journal</h3>
              {savedPrayers.map((p) => (
                <div key={p.id} className="oria-raised-sm rounded-2xl p-4 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => setPrayerOutput(p.prayerBody)} className="text-left flex-1 min-w-0 cursor-pointer">
                    <p className="font-semibold text-[14px] text-[var(--oria-text-primary)] truncate">{p.title}</p>
                    <p className="text-[12px] text-[var(--oria-accent)]">{p.scriptureReference || 'Personal prayer'}</p>
                  </button>
                  <button type="button" onClick={() => deletePrayer(p.id)} className="p-2 text-[var(--oria-error)] cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* QUIZZES (Offline Instant + AI) */}
      {tab === 'quizzes' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Offline Verified Quiz */}
            <div className="oria-raised rounded-[26px] p-5 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-success)]">
                Instant · Works Offline
              </p>
              <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">
                Chapter Quiz ({settings.defaultTranslation})
              </h3>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={quizTargetBook}
                  onChange={(e) => setQuizTargetBook(e.target.value)}
                  className="col-span-2 oria-inset rounded-xl px-3 py-2 text-[13px]"
                >
                  {CANONICAL_BOOKS.map((b) => (
                    <option key={b.usfmCode} value={b.usfmCode}>{b.englishName}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={quizTargetChapter}
                  onChange={(e) => setQuizTargetChapter(e.target.value)}
                  className="oria-inset rounded-xl px-3 py-2 text-[13px]"
                />
              </div>
              <NeumorphicButton variant="primary" size="sm" onClick={startOfflineQuiz} disabled={quizLoading} className="w-full">
                <BookOpen className="w-4 h-4" /> Start Offline Quiz
              </NeumorphicButton>
            </div>

            {/* AI Quiz */}
            <div className="oria-raised rounded-[26px] p-5 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--oria-accent)]">
                Gemini AI · Requires Key
              </p>
              <h3 className="font-display text-[24px] font-semibold text-[var(--oria-text-primary)]">
                Topic or Book Quiz
              </h3>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={quizAiTopic}
                  onChange={(e) => setQuizAiTopic(e.target.value)}
                  placeholder="Topic or passage..."
                  className="col-span-2 oria-inset rounded-xl px-3 py-2 text-[13px]"
                />
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value)}
                  className="oria-inset rounded-xl px-2 py-2 text-[12.5px]"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Standard">Standard</option>
                  <option value="Scholar">Scholar</option>
                </select>
              </div>
              <NeumorphicButton variant="secondary" size="sm" onClick={startAiQuiz} disabled={!isOnline || quizLoading} className="w-full">
                {isOnline ? <Sparkles className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                {!isOnline ? 'Offline — Disabled' : 'Generate AI Quiz'}
              </NeumorphicButton>
            </div>
          </div>

          {quizDraft && (
            <div className="oria-raised rounded-[28px] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--oria-divider)]">
                <div>
                  <h3 className="font-display text-[26px] font-semibold text-[var(--oria-text-primary)]">{quizDraft.title}</h3>
                  <p className="text-[12.5px] text-[var(--oria-text-tertiary)]">{quizDraft.scopeLabel} · {quizDraft.difficulty}</p>
                </div>
                {quizSubmitted && (
                  <div className="inline-flex items-center gap-2 text-[16px] font-bold text-[var(--oria-accent)]">
                    <Trophy className="w-5 h-5" />
                    {quizScore} / {quizDraft.questions.length}
                  </div>
                )}
              </div>

              <div className="space-y-5">
                {quizDraft.questions.map((q, qIdx) => {
                  const chosen = quizAnswers[qIdx];
                  return (
                    <div key={qIdx} className="space-y-2.5">
                      <p className="text-[14.5px] font-semibold text-[var(--oria-text-primary)]">
                        {qIdx + 1}. {q.prompt}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt) => {
                          const isChosen = chosen === opt;
                          const isCorrect = opt === q.correctAnswer;
                          let cls = 'oria-raised-sm text-[var(--oria-text-primary)]';
                          if (quizSubmitted) {
                            if (isCorrect) cls = 'bg-[var(--oria-success)]/20 ring-1 ring-[var(--oria-success)] text-[var(--oria-text-primary)]';
                            else if (isChosen && !isCorrect) cls = 'bg-[var(--oria-error-soft)] ring-1 ring-[var(--oria-error)] text-[var(--oria-error)]';
                          } else if (isChosen) {
                            cls = 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)]';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => setQuizAnswers((p) => ({ ...p, [qIdx]: opt }))}
                              className={`rounded-xl px-4 py-2.5 text-left text-[13.5px] font-medium flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-[var(--oria-success)] shrink-0" />}
                              {quizSubmitted && isChosen && !isCorrect && <XCircle className="w-4 h-4 text-[var(--oria-error)] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <p className="oria-inset rounded-xl p-3 text-[12.5px] text-[var(--oria-text-secondary)]">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted && (
                <NeumorphicButton
                  variant="primary"
                  onClick={() => {
                    setQuizSubmitted(true);
                    recordQuizAttempt({
                      title: quizDraft.title,
                      score: quizScore,
                      total: quizDraft.questions.length,
                      difficulty: quizDraft.difficulty,
                    });
                    notify(`Quiz complete: ${quizScore}/${quizDraft.questions.length}`);
                  }}
                >
                  Check Answers
                </NeumorphicButton>
              )}
            </div>
          )}

          {quizAttempts.length > 0 && !quizDraft && (
            <div className="oria-raised rounded-[24px] p-5 space-y-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--oria-text-tertiary)]">
                Recent Attempts
              </p>
              {quizAttempts.slice(0, 5).map((a) => (
                <div key={a.id} className="flex justify-between py-2 border-b last:border-0 border-[var(--oria-divider)] text-[13.5px]">
                  <span className="text-[var(--oria-text-primary)]">{a.title}</span>
                  <span className="font-bold text-[var(--oria-accent)] tabular-nums">{a.score}/{a.total}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* History Modal */}
      <NeumorphicSheet open={showHistory} onClose={() => setShowHistory(false)} title="AI Conversations">
        {aiConversations.length === 0 ? (
          <EmptyState
            icon={<MessageSquare className="w-5 h-5" />}
            title="No conversations yet"
            message="Questions you ask the AI Bible Companion are saved locally here."
          />
        ) : (
          <div className="space-y-2.5">
            {aiConversations.map((c) => (
              <div key={c.id} className="oria-raised-sm rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveConvId(c.id);
                    setMessages(c.messages);
                    setTab('chat');
                    setShowHistory(false);
                  }}
                  className="text-left flex-1 min-w-0 cursor-pointer"
                >
                  <p className="text-[13.5px] font-semibold text-[var(--oria-text-primary)] truncate">{c.title}</p>
                  <p className="text-[11.5px] text-[var(--oria-text-tertiary)]">{c.messages.length} messages · {c.language.toUpperCase()}</p>
                </button>
                <button type="button" onClick={() => deleteAiConversation(c.id)} className="p-2 text-[var(--oria-error)] cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </NeumorphicSheet>
    </div>
  );
};
