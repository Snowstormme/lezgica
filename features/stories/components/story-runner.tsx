'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@/lib/i18n/routing';
import { CheckCircle2, Eye, Trophy, X } from 'lucide-react';
import type { StoryCharacter, StorySeed, StoryToken } from '@/content/stories/schema';
import { AudioPlayerButton } from '@/features/shared/components/audio-player-button';
import { StoryAmbientBackdrop, StorySceneStage } from './story-ambient-backdrop';
import { markStoryCompletedInStorage } from './stories-shelf';
import { cn } from '@/lib/utils';

const ACCENT_AVATAR: Record<StoryCharacter['accent'], string> = {
  amber: 'border-amber-400/50 bg-amber-500/20 text-amber-700 dark:text-amber-200',
  emerald: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200',
  sky: 'border-sky-400/50 bg-sky-500/20 text-sky-700 dark:text-sky-200',
  rose: 'border-rose-400/50 bg-rose-500/20 text-rose-700 dark:text-rose-200',
  violet: 'border-violet-400/50 bg-violet-500/20 text-violet-700 dark:text-violet-200',
};

function CharacterAvatar({
  speaker,
  isHappy = false,
}: {
  speaker?: StoryCharacter;
  isHappy?: boolean;
}) {
  if (speaker?.avatar_path) {
    return (
      <div
        className={cn(
          'relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-border bg-[#F8F6F2] shadow-sm transition-transform',
          isHappy ? 'animate-story-avatar ring-2 ring-emerald-500/60' : 'animate-story-avatar'
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={speaker.avatar_path}
          alt={speaker.name_ru}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const initials = (speaker?.name_ru ?? 'Г')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);

  return (
    <div
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-xs font-black',
        speaker ? ACCENT_AVATAR[speaker.accent] : ACCENT_AVATAR.amber
      )}
    >
      {initials}
    </div>
  );
}

function TokenLine({
  tokens,
  activeTokenKey,
  onToggleToken,
  beatId,
}: {
  tokens: StoryToken[];
  activeTokenKey: string | null;
  onToggleToken: (key: string | null) => void;
  beatId: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-2 leading-relaxed">
      {tokens.map((tok, idx) => {
        const key = `${beatId}-t${idx}`;
        const isOpen = activeTokenKey === key;
        return (
          <span key={key} className="relative inline-block">
            <button
              type="button"
              onClick={() => onToggleToken(isOpen ? null : key)}
              className={cn(
                'rounded-md px-0.5 py-0.5 text-[16px] font-bold underline decoration-dotted decoration-2 underline-offset-[5px] transition-colors',
                isOpen
                  ? 'bg-primary/15 text-primary decoration-primary'
                  : 'text-foreground decoration-muted-foreground/50 hover:bg-primary/10 hover:decoration-primary'
              )}
            >
              {tok.lez}
            </button>
            {isOpen && (
              <span
                role="tooltip"
                className="animate-story-tooltip absolute bottom-full left-1/2 z-30 mb-2 w-max max-w-[230px] rounded-xl border border-border bg-foreground px-3 py-2 text-left text-xs text-background shadow-lg"
              >
                <span className="block font-extrabold">{tok.ru}</span>
                {tok.tr && (
                  <span className="mt-0.5 block text-[11px] opacity-80">
                    [{tok.tr}]
                  </span>
                )}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

export function StoryRunner({ story }: { story: StorySeed }) {
  const [visibleCount, setVisibleCount] = useState(1);
  const [typingSpeakerId, setTypingSpeakerId] = useState<string | null>(null);
  const [activeTokenKey, setActiveTokenKey] = useState<string | null>(null);
  const [revealedTranslations, setRevealedTranslations] = useState<Record<string, boolean>>({});
  const [mcSelected, setMcSelected] = useState<Record<string, number>>({});
  const [blankSelected, setBlankSelected] = useState<Record<string, number>>({});
  const [matchedLez, setMatchedLez] = useState<Record<string, string[]>>({});
  const [pickedLez, setPickedLez] = useState<string | null>(null);
  const [wrongPairFlash, setWrongPairFlash] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const charById = useMemo(() => {
    const map = new Map<string, StoryCharacter>();
    for (const c of story.characters) map.set(c.id, c);
    return map;
  }, [story.characters]);

  // Determine left vs right side per character (default alternating by character index)
  const sideByCharId = useMemo(() => {
    const map = new Map<string, 'left' | 'right'>();
    story.characters.forEach((c, idx) => {
      map.set(c.id, c.side ?? (idx % 2 === 0 ? 'left' : 'right'));
    });
    return map;
  }, [story.characters]);

  const shuffledRuByBeat = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const b of story.beats) {
      if (b.kind === 'match_pairs') {
        const items = b.pairs.map((p) => p.ru);
        map[b.id] = items.map((_, i) => items[(i * 3 + 1) % items.length]!);
        if (new Set(map[b.id]).size !== items.length) {
          map[b.id] = [...items].reverse();
        }
      }
    }
    return map;
  }, [story.beats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [visibleCount, typingSpeakerId, isFinished]);

  const currentBeat = story.beats[visibleCount - 1];

  const isCurrentBeatResolved = (() => {
    if (typingSpeakerId) return false;
    if (!currentBeat) return true;
    if (currentBeat.kind === 'narration' || currentBeat.kind === 'dialogue') {
      return true;
    }
    if (currentBeat.kind === 'question_mc') {
      return mcSelected[currentBeat.id] === currentBeat.correct_index;
    }
    if (currentBeat.kind === 'fill_blank') {
      return blankSelected[currentBeat.id] === currentBeat.correct_index;
    }
    if (currentBeat.kind === 'match_pairs') {
      return (matchedLez[currentBeat.id]?.length ?? 0) === currentBeat.pairs.length;
    }
    return true;
  })();

  function handleAdvance() {
    setActiveTokenKey(null);
    if (typingSpeakerId) return;

    if (visibleCount < story.beats.length) {
      const nextBeat = story.beats[visibleCount];
      if (nextBeat?.kind === 'dialogue') {
        setTypingSpeakerId(nextBeat.speaker_id);
        window.setTimeout(() => {
          setTypingSpeakerId(null);
          setVisibleCount((c) => c + 1);
        }, 280);
      } else {
        setVisibleCount((c) => c + 1);
      }
    } else {
      markStoryCompletedInStorage(story.slug);
      setIsFinished(true);
    }
  }

  const progressPct = isFinished
    ? 100
    : Math.round((visibleCount / story.beats.length) * 100);

  return (
    <div className="relative flex min-h-[calc(100dvh-2rem)] flex-col pb-24">
      <StoryAmbientBackdrop slug={story.slug} sceneImage={story.scene_image} />

      {/* Top Progress Header */}
      <header className="sticky top-0 z-20 -mx-4 mb-4 border-b border-border/70 bg-background/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link
            href="/stories"
            aria-label="Закрыть историю"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Link>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="shrink-0 text-xs font-extrabold text-muted-foreground">
            {visibleCount}/{story.beats.length}
          </span>
        </div>
      </header>

      {/* Story Scene & Beats (pure living visual scene, zero redundant titles/instructions) */}
      <div className="relative z-10 flex-1 space-y-4">
        <StorySceneStage
          slug={story.slug}
          sceneImage={story.scene_image}
          progressRatio={visibleCount / story.beats.length}
        />
        <div className="space-y-4">
          {story.beats.slice(0, visibleCount).map((beat) => {
            if (beat.kind === 'narration') {
              const showRu = Boolean(revealedTranslations[beat.id]);
              return (
                <div
                  key={beat.id}
                  className="animate-story-left rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3.5"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                      Сцена
                    </span>
                    <div className="flex items-center gap-1.5">
                      <AudioPlayerButton textLez={beat.lez} />
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedTranslations((prev) => ({
                            ...prev,
                            [beat.id]: !prev[beat.id],
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-1 text-[11px] font-bold text-muted-foreground hover:text-foreground"
                      >
                        <Eye className="h-3 w-3" />
                        <span>{showRu ? 'Скрыть' : 'Перевод'}</span>
                      </button>
                    </div>
                  </div>
                  <TokenLine
                    tokens={beat.tokens}
                    activeTokenKey={activeTokenKey}
                    onToggleToken={setActiveTokenKey}
                    beatId={beat.id}
                  />
                  {showRu && (
                    <p className="animate-story-reveal mt-2 border-t border-border/60 pt-2 text-xs font-medium text-muted-foreground">
                      {beat.ru}
                    </p>
                  )}
                </div>
              );
            }

            if (beat.kind === 'dialogue') {
              const speaker = charById.get(beat.speaker_id);
              const side = sideByCharId.get(beat.speaker_id) ?? 'left';
              const isRight = side === 'right';
              const showRu = Boolean(revealedTranslations[beat.id]);

              return (
                <div
                  key={beat.id}
                  className={cn(
                    'flex items-end gap-2.5',
                    isRight ? 'flex-row-reverse animate-story-right' : 'animate-story-left'
                  )}
                >
                  <CharacterAvatar speaker={speaker} />

                  <div
                    className={cn(
                      'min-w-0 max-w-[82%] flex-1 rounded-2xl border-2 px-4 py-3 shadow-sm',
                      isRight
                        ? 'rounded-br-sm border-primary/35 bg-primary/10 dark:bg-primary/15'
                        : 'rounded-bl-sm border-border bg-card'
                    )}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'text-xs font-extrabold',
                          isRight ? 'text-primary' : 'text-foreground/85'
                        )}
                      >
                        {speaker?.name_ru ?? beat.speaker_id}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <AudioPlayerButton textLez={beat.lez} />
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedTranslations((prev) => ({
                              ...prev,
                              [beat.id]: !prev[beat.id],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                          <Eye className="h-3 w-3" />
                          <span>{showRu ? 'Скрыть' : 'Перевод'}</span>
                        </button>
                      </div>
                    </div>
                    <TokenLine
                      tokens={beat.tokens}
                      activeTokenKey={activeTokenKey}
                      onToggleToken={setActiveTokenKey}
                      beatId={beat.id}
                    />
                    {showRu && (
                      <p className="animate-story-reveal mt-2 border-t border-border/50 pt-2 text-xs font-medium text-muted-foreground">
                        {beat.ru}
                      </p>
                    )}
                  </div>
                </div>
              );
            }

            if (beat.kind === 'question_mc') {
              const chosen = mcSelected[beat.id];
              const solved = chosen === beat.correct_index;
              return (
                <div
                  key={beat.id}
                  className="animate-story-left space-y-3 rounded-2xl border-2 border-border bg-card p-4"
                >
                  <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                    Проверка понимания
                  </p>
                  <p className="text-sm font-extrabold text-foreground">{beat.prompt_ru}</p>
                  <div className="space-y-2">
                    {beat.options_ru.map((opt, idx) => {
                      const isPicked = chosen === idx;
                      const isRight = idx === beat.correct_index;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={solved}
                          onClick={() =>
                            setMcSelected((prev) => ({ ...prev, [beat.id]: idx }))
                          }
                          className={cn(
                            'w-full rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-left text-xs font-bold transition-all active:translate-y-[1px]',
                            solved && isRight
                              ? 'animate-story-success border-emerald-500 bg-emerald-500/15 text-foreground'
                              : isPicked && !isRight
                                ? 'animate-story-shake border-rose-500 bg-rose-500/15 text-foreground'
                                : 'border-border bg-background hover:border-primary/50'
                          )}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {chosen !== undefined && !solved && (
                    <p className="text-xs font-bold text-rose-500">
                      Попробуйте ещё раз — перечитайте реплику выше.
                    </p>
                  )}
                  {solved && (
                    <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{beat.explanation_ru}</span>
                    </p>
                  )}
                </div>
              );
            }

            if (beat.kind === 'fill_blank') {
              const chosen = blankSelected[beat.id];
              const solved = chosen === beat.correct_index;
              const speaker = beat.speaker_id ? charById.get(beat.speaker_id) : undefined;
              const side = beat.speaker_id ? (sideByCharId.get(beat.speaker_id) ?? 'left') : 'left';
              const isRight = side === 'right';

              return (
                <div
                  key={beat.id}
                  className={cn(
                    'flex items-end gap-2.5',
                    isRight ? 'flex-row-reverse animate-story-right' : 'animate-story-left'
                  )}
                >
                  {speaker && <CharacterAvatar speaker={speaker} isHappy={solved} />}

                  <div className="min-w-0 flex-1 space-y-3 rounded-2xl border-2 border-primary/35 bg-card p-4 shadow-sm">
                    <p className="text-xs font-extrabold text-primary">
                      {speaker ? `${speaker.name_ru} отвечает:` : 'Дополните фразу'}
                    </p>
                    <p className="text-xs font-semibold text-muted-foreground">
                      {beat.prompt_ru}
                    </p>
                    <div className="rounded-xl border border-border bg-secondary/40 px-3.5 py-3 text-[15px] font-bold text-foreground">
                      {beat.before_lez}{' '}
                      <span
                        className={cn(
                          'inline-block min-w-[78px] rounded-lg border-2 px-2.5 py-0.5 text-center transition-colors',
                          solved
                            ? 'animate-story-word-snap border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'border-dashed border-primary/60 text-primary'
                        )}
                      >
                        {solved ? beat.options_lez[beat.correct_index] : '___'}
                      </span>{' '}
                      {beat.after_lez}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {beat.options_lez.map((opt, idx) => {
                        const isPicked = chosen === idx;
                        const isOptRight = idx === beat.correct_index;
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={solved}
                            onClick={() =>
                              setBlankSelected((prev) => ({ ...prev, [beat.id]: idx }))
                            }
                            className={cn(
                              'rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-extrabold transition-all active:translate-y-[1px]',
                              solved && isOptRight
                                ? 'animate-story-success border-emerald-500 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                                : isPicked && !isOptRight
                                  ? 'animate-story-shake border-rose-500 bg-rose-500/15 text-rose-500'
                                  : 'border-border bg-background hover:border-primary/60'
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {solved && (
                      <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        Верно! «{beat.translation_ru}»
                      </p>
                    )}
                  </div>
                </div>
              );
            }

            if (beat.kind === 'match_pairs') {
              const doneSet = new Set(matchedLez[beat.id] ?? []);
              const ruItems = shuffledRuByBeat[beat.id] ?? beat.pairs.map((p) => p.ru);
              const pairMap = new Map(beat.pairs.map((p) => [p.lez, p.ru]));
              const matchedRuSet = new Set(
                Array.from(doneSet).map((l) => pairMap.get(l) ?? '')
              );

              return (
                <div
                  key={beat.id}
                  className="animate-story-left space-y-3 rounded-2xl border-2 border-border bg-card p-4"
                >
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Словарь истории
                  </p>
                  <p className="text-sm font-extrabold text-foreground">{beat.prompt_ru}</p>
                  <div className="grid grid-cols-2 items-stretch gap-2.5">
                    <div className="grid auto-rows-fr gap-2">
                      {beat.pairs.map((p) => {
                        const isDone = doneSet.has(p.lez);
                        const isPicked = pickedLez === p.lez;
                        return (
                          <button
                            key={p.lez}
                            type="button"
                            disabled={isDone}
                            onClick={() => setPickedLez(isPicked ? null : p.lez)}
                            className={cn(
                              'flex min-h-[52px] w-full items-center justify-center rounded-xl border-2 border-b-4 px-3 py-2 text-center text-sm font-extrabold leading-tight transition-all',
                              isDone
                                ? 'animate-story-success border-emerald-500/40 bg-emerald-500/15 text-emerald-600 opacity-75 dark:text-emerald-400'
                                : isPicked
                                  ? 'scale-[1.02] border-primary bg-primary/15 text-foreground shadow-sm'
                                  : 'border-border bg-background hover:border-primary/50'
                            )}
                          >
                            {p.lez}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid auto-rows-fr gap-2">
                      {ruItems.map((ru) => {
                        const isDone = matchedRuSet.has(ru);
                        const isWrong = wrongPairFlash === `${beat.id}:${ru}`;
                        return (
                          <button
                            key={ru}
                            type="button"
                            disabled={isDone || !pickedLez}
                            onClick={() => {
                              if (!pickedLez) return;
                              if (pairMap.get(pickedLez) === ru) {
                                setMatchedLez((prev) => ({
                                  ...prev,
                                  [beat.id]: [...(prev[beat.id] ?? []), pickedLez],
                                }));
                                setPickedLez(null);
                              } else {
                                setWrongPairFlash(`${beat.id}:${ru}`);
                                window.setTimeout(() => setWrongPairFlash(null), 450);
                              }
                            }}
                            className={cn(
                              'flex min-h-[52px] w-full items-center justify-center rounded-xl border-2 border-b-4 px-3 py-2 text-center text-xs font-bold leading-tight transition-all',
                              isDone
                                ? 'animate-story-success border-emerald-500/40 bg-emerald-500/15 text-emerald-600 opacity-75 dark:text-emerald-400'
                                : isWrong
                                  ? 'animate-story-shake border-rose-500 bg-rose-500/20 text-rose-500'
                                  : 'border-border bg-background hover:border-primary/50'
                            )}
                          >
                            {ru}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            return null;
          })}

          {/* Animated Typing Indicator Bubble (Style B) */}
          {typingSpeakerId && (() => {
            const sp = charById.get(typingSpeakerId);
            const isRight = (sideByCharId.get(typingSpeakerId) ?? 'left') === 'right';
            return (
              <div
                className={cn(
                  'flex items-end gap-2.5',
                  isRight ? 'flex-row-reverse animate-story-right' : 'animate-story-left'
                )}
              >
                <CharacterAvatar speaker={sp} />
                <div
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-2xl border-2 px-4 py-3',
                    isRight
                      ? 'rounded-br-sm border-primary/30 bg-primary/10'
                      : 'rounded-bl-sm border-border bg-card'
                  )}
                >
                  <span className="story-typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
                  <span
                    className="story-typing-dot h-2 w-2 rounded-full bg-muted-foreground"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="story-typing-dot h-2 w-2 rounded-full bg-muted-foreground"
                    style={{ animationDelay: '300ms' }}
                  />
                </div>
              </div>
            );
          })()}
        </div>

        {/* High-craft Celebration Card */}
        {isFinished && (
          <div className="animate-story-celebrate relative overflow-hidden rounded-3xl border-2 border-b-4 border-border bg-card p-6 text-center shadow-sm">
            <div className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center">
              {/* Confetti burst */}
              {[
                { tx: '-58px', ty: '-44px', rot: '-120deg', color: 'bg-amber-400' },
                { tx: '58px', ty: '-48px', rot: '130deg', color: 'bg-primary' },
                { tx: '-68px', ty: '12px', rot: '-190deg', color: 'bg-emerald-400' },
                { tx: '68px', ty: '16px', rot: '175deg', color: 'bg-sky-400' },
                { tx: '-34px', ty: '-66px', rot: '-85deg', color: 'bg-primary' },
                { tx: '36px', ty: '-64px', rot: '95deg', color: 'bg-amber-400' },
                { tx: '-42px', ty: '48px', rot: '140deg', color: 'bg-amber-300' },
                { tx: '44px', ty: '46px', rot: '-150deg', color: 'bg-emerald-400' },
              ].map((c, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className={cn(
                    'story-confetti-piece pointer-events-none absolute h-2.5 w-2.5 rounded-sm',
                    c.color
                  )}
                  style={
                    {
                      '--tx': c.tx,
                      '--ty': c.ty,
                      '--rot': c.rot,
                    } as React.CSSProperties
                  }
                />
              ))}
              <div className="animate-story-trophy relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-400/45 bg-amber-400/15 text-amber-500 shadow-[0_10px_24px_-6px_rgba(245,158,11,0.4)]">
                <Trophy className="h-8 w-8" />
              </div>
            </div>

            <div className="animate-story-xp inline-flex items-center rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-black text-amber-600 dark:text-amber-300">
              +{story.xp_reward} XP
            </div>
            <h2 className="mt-2.5 text-xl font-black text-foreground">История прочитана!</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Отличная работа — вы прошли диалог «{story.title_ru}».
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/stories"
                className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border-2 border-b-4 border-[#B92B1C] bg-primary px-6 py-2.5 text-xs font-black uppercase tracking-wider text-[#F8FAFC] transition-all hover:brightness-105 active:translate-y-[2px] active:border-b-2"
              >
                К списку историй
              </Link>
              <Link
                href="/learn"
                className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border-2 border-b-4 border-border bg-secondary px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-foreground transition-all hover:bg-secondary/80 active:translate-y-[2px] active:border-b-2"
              >
                Вернуться к курсу
              </Link>
            </div>
          </div>
        )}
        <div ref={bottomRef} className="h-2" />
      </div>

      {/* Fixed Bottom Action Bar — always pinned at the exact same position */}
      {!isFinished && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/95 py-3 backdrop-blur-md">
          <div className="mx-auto w-full max-w-md px-4 md:max-w-2xl md:px-6">
            <button
              type="button"
              disabled={!isCurrentBeatResolved}
              onClick={handleAdvance}
              className={cn(
                'flex h-[52px] w-full items-center justify-center rounded-2xl border-2 border-b-4 px-6 text-sm font-black uppercase tracking-wider transition-colors',
                isCurrentBeatResolved
                  ? 'border-[#B92B1C] bg-primary text-white shadow-[0_8px_20px_rgba(240,78,55,0.28)] hover:brightness-105 active:brightness-95'
                  : 'cursor-not-allowed border-border bg-secondary text-muted-foreground opacity-70'
              )}
            >
              {visibleCount < story.beats.length ? 'Дальше' : 'Завершить историю'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
