import { useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentType, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Compass,
  Copy,
  Heart,
  Landmark,
  MapPin,
  Minus,
  MoonStar,
  Mountain,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Umbrella,
  Users,
  Wand2,
} from 'lucide-react';
import { getApiErrorMessage, post } from '../api/api';
import type { AiChatRequest, AiChatResponse } from '../api/types';
import { AiMessageText } from '../components/ai/AiMessageText';
import './AiChatPage.css';

interface VibeCard {
  id: string;
  label: string;
  tagline: string;
  queryPhrase: string;
  accentClass: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

interface StudioTurn {
  id: string;
  query: string;
  response: string;
  timestamp: string;
  isError?: boolean;
}

interface StudioSession {
  id: string;
  threadId: string | null;
  title: string;
  vibes: string[];
  travelers: number;
  destinationHint: string;
  durationHint: string;
  turns: StudioTurn[];
}

const VIBE_CARDS: VibeCard[] = [
  {
    id: 'stargazing',
    label: 'Desert & Stargazing',
    tagline: 'Camp nights, dunes & quiet skies',
    queryPhrase: 'stargazing, camping, and desert experiences',
    accentClass: 'vibe--amber',
    icon: MoonStar,
  },
  {
    id: 'romantic',
    label: 'Romantic Escape',
    tagline: 'Scenic sunsets & boutique stays',
    queryPhrase: 'romantic holiday for couples',
    accentClass: 'vibe--rose',
    icon: Heart,
  },
  {
    id: 'nature',
    label: 'Mountain Nature',
    tagline: 'Valleys, trails & crisp fresh air',
    queryPhrase: 'nature, mountains, and scenic hiking',
    accentClass: 'vibe--emerald',
    icon: Mountain,
  },
  {
    id: 'culture',
    label: 'City & Culture',
    tagline: 'Heritage, markets & local life',
    queryPhrase: 'cultural sightseeing, landmarks, and local markets',
    accentClass: 'vibe--indigo',
    icon: Landmark,
  },
  {
    id: 'relaxation',
    label: 'Coast & Slow Days',
    tagline: 'Beaches, sunshine & calm pace',
    queryPhrase: 'relaxation, beaches, and calm coastal views',
    accentClass: 'vibe--teal',
    icon: Umbrella,
  },
  {
    id: 'adventure',
    label: 'Active Adventure',
    tagline: 'Exploration, road trips & thrills',
    queryPhrase: 'adventure activities and active exploration',
    accentClass: 'vibe--violet',
    icon: Compass,
  },
];

const DURATION_OPTIONS = ['Any length', '3–4 days', '5–7 days', '1 week+'];

const THINKING_STEPS = [
  'Matching your trip vibe semantically...',
  'Scanning 5,000+ travel packages...',
  'Checking live departure dates & AED prices...',
  'Reading actual day-by-day itineraries...',
];

const SMART_FOLLOW_UPS = [
  'Show the full day-by-day itinerary for the best match',
  'Check cheaper upcoming departures for these packages',
  'Show options with the most available seats',
  'Suggest similar trips with a different destination',
];

const MAX_MESSAGE_LENGTH = 4000;

function nowTimeLabel(): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date());
}

function extractMentionedPackageIds(text: string): string[] {
  const found = new Set<string>();
  const regex = /\bpackage(?:\s+id)?\s*[:#]?\s*(\d{1,5})\b/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    found.add(match[1]);
  }
  return Array.from(found).slice(0, 6);
}

export function AiChatPage() {
  const [sessions, setSessions] = useState<StudioSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // Composer / Vibe DNA state
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [travelers, setTravelers] = useState(2);
  const [destinationHint, setDestinationHint] = useState('');
  const [durationHint, setDurationHint] = useState('Any length');
  const [promptInput, setPromptInput] = useState('');
  const [followUpInput, setFollowUpInput] = useState('');

  // Runtime state
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null);

  const idCounterRef = useRef(0);
  const resultsEndRef = useRef<HTMLDivElement | null>(null);

  const nextId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId],
  );

  // Animate thinking pipeline steps while AI searches tools
  useEffect(() => {
    if (!isLoading) return;
    const interval = window.setInterval(() => {
      setThinkingStep((prev) => (prev + 1) % THINKING_STEPS.length);
    }, 1800);
    return () => window.clearInterval(interval);
  }, [isLoading]);

  useEffect(() => {
    if (activeSession) {
      resultsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeSession, isLoading]);

  const toggleVibe = (vibeId: string) => {
    setSelectedVibes((prev) =>
      prev.includes(vibeId)
        ? prev.filter((id) => id !== vibeId)
        : [...prev, vibeId],
    );
  };

  const buildStudioPrompt = (): string => {
    const customText = promptInput.trim();
    const parts: string[] = [];

    if (customText) {
      parts.push(customText);
    }

    const vibeLabels = selectedVibes
      .map((id) => VIBE_CARDS.find((v) => v.id === id)?.queryPhrase)
      .filter((p): p is string => Boolean(p));

    if (vibeLabels.length > 0) {
      parts.push(`I am looking for ${vibeLabels.join(' and ')}`);
    }

    if (destinationHint.trim()) {
      parts.push(`around ${destinationHint.trim()}`);
    }

    if (durationHint !== 'Any length') {
      parts.push(`for roughly ${durationHint}`);
    }

    parts.push(
      `for ${travelers} ${travelers === 1 ? 'traveler' : 'travelers'}. Please find matching packages, upcoming departures with prices in AED, and highlight included itinerary activities.`,
    );

    return parts.join('. ').replace(/\.\./g, '.').slice(0, MAX_MESSAGE_LENGTH);
  };

  const executeQuery = async (
    queryText: string,
    options?: { startFresh?: boolean },
  ) => {
    const trimmed = queryText.trim();
    if (!trimmed || isLoading) return;

    const startFresh = options?.startFresh ?? false;
    const targetSession = !startFresh ? activeSession : null;
    const sessionId = targetSession?.id ?? nextId('studio');
    const existingThreadId = targetSession?.threadId ?? null;
    const turnId = nextId('turn');

    const newTurn: StudioTurn = {
      id: turnId,
      query: trimmed,
      response: '',
      timestamp: nowTimeLabel(),
    };

    if (!targetSession) {
      const titleBase =
        destinationHint.trim() ||
        selectedVibes
          .map((id) => VIBE_CARDS.find((v) => v.id === id)?.label)
          .filter(Boolean)
          .slice(0, 2)
          .join(' + ') ||
        trimmed;
      const title =
        titleBase.length > 34 ? `${titleBase.slice(0, 34)}...` : titleBase;

      const freshSession: StudioSession = {
        id: sessionId,
        threadId: null,
        title,
        vibes: [...selectedVibes],
        travelers,
        destinationHint: destinationHint.trim(),
        durationHint,
        turns: [newTurn],
      };

      setSessions((prev) => [freshSession, ...prev]);
      setActiveSessionId(sessionId);
    } else {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId ? { ...s, turns: [...s.turns, newTurn] } : s,
        ),
      );
    }

    setFollowUpInput('');
    setThinkingStep(0);
    setIsLoading(true);

    try {
      const payload: AiChatRequest = {
        message: trimmed,
        ...(existingThreadId ? { thread_id: existingThreadId } : {}),
      };
      const result = await post<AiChatResponse, AiChatRequest>(
        '/ai-planner/',
        payload,
        { timeout: 60000 },
      );

      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                threadId: result.thread_id || s.threadId,
                turns: s.turns.map((t) =>
                  t.id === turnId ? { ...t, response: result.message } : t,
                ),
              }
            : s,
        ),
      );
    } catch (err) {
      const errText = getApiErrorMessage(
        err,
        'Could not reach the AI Trip Studio. Please try again.',
      );
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                turns: s.turns.map((t) =>
                  t.id === turnId
                    ? { ...t, response: errText, isError: true }
                    : t,
                ),
              }
            : s,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLaunchDiscovery = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!promptInput.trim() && selectedVibes.length === 0 && !destinationHint.trim()) {
      return;
    }
    void executeQuery(buildStudioPrompt(), { startFresh: true });
  };

  const handleFollowUpSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void executeQuery(followUpInput);
  };

  const handleCopy = async (turnId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTurnId(turnId);
      window.setTimeout(() => setCopiedTurnId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  const handleResetToCanvas = () => {
    setActiveSessionId(null);
    setFollowUpInput('');
  };

  const canLaunch =
    !isLoading &&
    (promptInput.trim().length > 0 ||
      selectedVibes.length > 0 ||
      destinationHint.trim().length > 0);

  // Canvas mode: Vibe-Driven Discovery Studio
  if (!activeSession) {
    return (
      <section className="studio-page">
        <div className="studio-hero">
          <div className="studio-hero__glow studio-hero__glow--one" aria-hidden="true" />
          <div className="studio-hero__glow studio-hero__glow--two" aria-hidden="true" />

          <div className="studio-hero__inner">
            <span className="studio-eyebrow">
              <Sparkles size={13} />
              <span>Semantic Travel Studio</span>
            </span>

            <h1 className="studio-hero__title">
              Describe the trip you feel.
              <br />
              We&apos;ll match it live.
            </h1>

            <p className="studio-hero__subtitle">
              Pick moods below or type freely — Asfur searches real packages,
              vector-matched itineraries, departure dates, and AED pricing.
            </p>

            <form className="studio-command" onSubmit={handleLaunchDiscovery}>
              <div className="studio-command__input-row">
                <Wand2 size={19} className="studio-command__icon" />
                <input
                  type="text"
                  maxLength={MAX_MESSAGE_LENGTH}
                  className="studio-command__input"
                  placeholder="e.g. Peaceful mountain getaway with cozy stays and scenic walks..."
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  aria-label="Describe your dream trip"
                />
                <button
                  type="submit"
                  className="studio-command__btn"
                  disabled={!canLaunch}
                >
                  <span>Discover</span>
                  <ArrowRight size={16} />
                </button>
              </div>

              {/* Controls strip */}
              <div className="studio-controls">
                <div className="studio-control-pill">
                  <MapPin size={14} />
                  <input
                    type="text"
                    className="studio-control-pill__input"
                    placeholder="City or country (optional)"
                    value={destinationHint}
                    onChange={(e) => setDestinationHint(e.target.value)}
                    aria-label="Destination hint"
                  />
                </div>

                <div className="studio-control-pill studio-control-pill--stepper">
                  <Users size={14} />
                  <button
                    type="button"
                    className="studio-mini-btn"
                    onClick={() => setTravelers((p) => Math.max(1, p - 1))}
                    aria-label="Decrease travelers"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="studio-control-pill__value">
                    {travelers} {travelers === 1 ? 'traveler' : 'travelers'}
                  </span>
                  <button
                    type="button"
                    className="studio-mini-btn"
                    onClick={() => setTravelers((p) => Math.min(12, p + 1))}
                    aria-label="Increase travelers"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <div className="studio-control-pill">
                  <CalendarDays size={14} />
                  <select
                    className="studio-control-pill__select"
                    value={durationHint}
                    onChange={(e) => setDurationHint(e.target.value)}
                    aria-label="Trip duration"
                  >
                    {DURATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Vibe Moodboard Grid */}
        <div className="studio-vibes-section">
          <div className="studio-section-head">
            <div>
              <h2 className="studio-section-title">Choose your trip vibes</h2>
              <p className="studio-section-sub">
                Combine one or more moods for semantic similarity matching.
              </p>
            </div>
            {selectedVibes.length > 0 && (
              <button
                type="button"
                className="studio-clear-vibes"
                onClick={() => setSelectedVibes([])}
              >
                Clear ({selectedVibes.length})
              </button>
            )}
          </div>

          <div className="studio-vibe-grid">
            {VIBE_CARDS.map((vibe) => {
              const Icon = vibe.icon;
              const isSelected = selectedVibes.includes(vibe.id);
              return (
                <button
                  key={vibe.id}
                  type="button"
                  className={`studio-vibe-card ${vibe.accentClass} ${
                    isSelected ? 'studio-vibe-card--active' : ''
                  }`}
                  onClick={() => toggleVibe(vibe.id)}
                  aria-pressed={isSelected}
                >
                  <span className="studio-vibe-card__icon">
                    <Icon size={21} strokeWidth={2} />
                  </span>
                  <span className="studio-vibe-card__text">
                    <strong>{vibe.label}</strong>
                    <span>{vibe.tagline}</span>
                  </span>
                  {isSelected && (
                    <span className="studio-vibe-card__check" aria-hidden="true">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Previous sessions strip */}
        {sessions.length > 0 && (
          <div className="studio-recent">
            <h2 className="studio-section-title">Recent discoveries</h2>
            <div className="studio-recent__grid">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  type="button"
                  className="studio-recent-card"
                  onClick={() => setActiveSessionId(session.id)}
                >
                  <Sparkles size={15} />
                  <span className="studio-recent-card__title">
                    {session.title}
                  </span>
                  <span className="studio-recent-card__meta">
                    {session.turns.length}{' '}
                    {session.turns.length === 1 ? 'result' : 'results'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  // Results Studio Mode
  return (
    <section className="studio-page studio-page--results">
      <header className="studio-topbar">
        <div className="studio-topbar__left">
          <button
            type="button"
            className="studio-topbar__back"
            onClick={handleResetToCanvas}
          >
            <RotateCcw size={15} />
            <span>New Vibe Search</span>
          </button>
          <div className="studio-topbar__info">
            <h1 className="studio-topbar__title">{activeSession.title}</h1>
            <span className="studio-topbar__meta">
              {activeSession.travelers}{' '}
              {activeSession.travelers === 1 ? 'traveler' : 'travelers'}
              {activeSession.destinationHint
                ? ` · ${activeSession.destinationHint}`
                : ''}
              {activeSession.durationHint !== 'Any length'
                ? ` · ${activeSession.durationHint}`
                : ''}
            </span>
          </div>
        </div>

        <span className="studio-live-badge">
          <Sparkles size={12} />
          <span>Semantic Match</span>
        </span>
      </header>

      <div className="studio-workspace">
        {/* Main Editorial Brief Stream */}
        <div className="studio-feed">
          {activeSession.turns.map((turn, index) => {
            const mentionedIds =
              !turn.isError && turn.response
                ? extractMentionedPackageIds(turn.response)
                : [];
            const isCopied = copiedTurnId === turn.id;

            return (
              <div key={turn.id} className="studio-turn">
                {/* Compact Query Strip */}
                <div className="studio-query-strip">
                  <span className="studio-query-strip__tag">
                    {index === 0 ? 'Trip Brief' : 'Refinement'}
                  </span>
                  <p className="studio-query-strip__text">{turn.query}</p>
                </div>

                {/* Editorial AI Brief Card */}
                {turn.response ? (
                  <article
                    className={`studio-brief-card ${
                      turn.isError ? 'studio-brief-card--error' : ''
                    }`}
                  >
                    <header className="studio-brief-card__head">
                      <span className="studio-brief-card__brand">
                        <span className="studio-brief-card__spark">
                          <Sparkles size={14} />
                        </span>
                        <strong>Asfur Concierge</strong>
                        <span className="studio-brief-card__time">
                          {turn.timestamp}
                        </span>
                      </span>

                      {!turn.isError && (
                        <button
                          type="button"
                          className="studio-copy-btn"
                          onClick={() => void handleCopy(turn.id, turn.response)}
                          aria-label="Copy response"
                        >
                          {isCopied ? <Check size={14} /> : <Copy size={14} />}
                          <span>{isCopied ? 'Copied' : 'Copy'}</span>
                        </button>
                      )}
                    </header>

                    <div className="studio-brief-card__body">
                      {turn.isError ? (
                        <p className="studio-brief-card__err">{turn.response}</p>
                      ) : (
                        <AiMessageText text={turn.response} />
                      )}
                    </div>

                    {mentionedIds.length > 0 && (
                      <footer className="studio-brief-card__pkgs">
                        <span className="studio-brief-card__pkgs-label">
                          Jump to package:
                        </span>
                        <div className="studio-brief-card__pkg-pills">
                          {mentionedIds.map((pkgId) => (
                            <Link
                              key={pkgId}
                              to={`/packages/${pkgId}`}
                              className="studio-pkg-pill"
                            >
                              <span>Package #{pkgId}</span>
                              <ArrowRight size={12} />
                            </Link>
                          ))}
                        </div>
                      </footer>
                    )}
                  </article>
                ) : null}
              </div>
            );
          })}

          {/* Animated Tool Thinking Pipeline */}
          {isLoading && (
            <div className="studio-thinking" role="status">
              <div className="studio-thinking__head">
                <Sparkles size={16} className="studio-pulse" />
                <strong>Asfur is curating your trip...</strong>
              </div>
              <div className="studio-thinking__steps">
                {THINKING_STEPS.map((label, idx) => {
                  const state =
                    idx < thinkingStep
                      ? 'done'
                      : idx === thinkingStep
                        ? 'active'
                        : 'pending';
                  return (
                    <div
                      key={label}
                      className={`studio-thinking-step studio-thinking-step--${state}`}
                    >
                      <span className="studio-thinking-step__dot" />
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Smart follow-up actions */}
          {!isLoading && (
            <div className="studio-followups">
              <span className="studio-followups__label">Refine this plan</span>
              <div className="studio-followups__list">
                {SMART_FOLLOW_UPS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="studio-followup-pill"
                    onClick={() => void executeQuery(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={resultsEndRef} />

          {/* Floating Refinement Bar */}
          <form className="studio-refine-bar" onSubmit={handleFollowUpSubmit}>
            <Sparkles size={17} className="studio-refine-bar__icon" />
            <input
              type="text"
              maxLength={MAX_MESSAGE_LENGTH}
              className="studio-refine-bar__input"
              placeholder="Ask to compare departures, inspect itinerary days, or tweak vibes..."
              value={followUpInput}
              onChange={(e) => setFollowUpInput(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="submit"
              className="studio-refine-bar__send"
              disabled={!followUpInput.trim() || isLoading}
              aria-label="Send refinement"
            >
              <Send size={16} />
            </button>
          </form>
        </div>

        {/* Right Rail: Trip DNA + Saved Sessions */}
        <aside className="studio-rail">
          <div className="studio-dna-card">
            <h2 className="studio-dna-card__title">Trip DNA</h2>

            <div className="studio-dna-card__row">
              <span>Travelers</span>
              <strong>{activeSession.travelers}</strong>
            </div>

            {activeSession.destinationHint && (
              <div className="studio-dna-card__row">
                <span>Region</span>
                <strong>{activeSession.destinationHint}</strong>
              </div>
            )}

            <div className="studio-dna-card__row">
              <span>Duration</span>
              <strong>{activeSession.durationHint}</strong>
            </div>

            {activeSession.vibes.length > 0 && (
              <div className="studio-dna-card__vibes">
                {activeSession.vibes.map((id) => {
                  const vibe = VIBE_CARDS.find((v) => v.id === id);
                  if (!vibe) return null;
                  return (
                    <span key={id} className="studio-dna-chip">
                      {vibe.label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div className="studio-dna-card">
            <div className="studio-rail-head">
              <h2 className="studio-dna-card__title">Saved Sessions</h2>
              <button
                type="button"
                className="studio-rail-new"
                onClick={handleResetToCanvas}
              >
                + New
              </button>
            </div>

            <ul className="studio-session-list">
              {sessions.map((session) => (
                <li key={session.id} className="studio-session-item">
                  <button
                    type="button"
                    className={`studio-session-btn ${
                      session.id === activeSession.id
                        ? 'studio-session-btn--active'
                        : ''
                    }`}
                    onClick={() => setActiveSessionId(session.id)}
                  >
                    <span>{session.title}</span>
                  </button>
                  <button
                    type="button"
                    className="studio-session-del"
                    onClick={() => handleDeleteSession(session.id)}
                    aria-label={`Delete ${session.title}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
