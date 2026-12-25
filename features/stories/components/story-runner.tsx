'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@/lib/i18n/routing';
import { CheckCircle2, Eye, Sparkles, Trophy, X } from 'lucide-react';
import type { StoryCharacter, StorySeed, StoryToken } from '@/content/stories/schema';
import { AudioPlayerButton } from '@/features/shared/components/audio-player-button';
import { markStoryCompletedInStorage } from './stories-shelf';
import { cn } from '@/lib/utils';

const ACCENT_AVATAR: Record<StoryCharacter['accent'], string> = {
  amber: 'border-amber-400/50 bg-amber-500/20 text-amber-200',
  emerald: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
  sky: 'border-sky-400/50 bg-sky-500/20 text-sky-200',
  rose: 'border-rose-400/50 bg-rose-500/20 text-rose-200',
  violet: 'border-violet-400/50 bg-violet-500/20 text-violet-200',
};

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
                'rounded-lg border-b-2 border-dotted px-1 py-0.5 text-[16px] font-bold transition-colors',
                isOpen
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : 'border-slate-400/50 text-foreground hover:border-primary hover:bg-primary/10'
              )}
            >
              {tok.lez}
            </button>
            {isOpen && (
              <span
                role="tooltip"
                className="absolute bottom-full left-1/2 z-30 mb-2 w-max max-w-[230px] -translate-x-1/2 rounded-xl border border-white/20 bg-[#0F1B33] px-3 py-2 text-left text-xs text-white shadow-[0_12px_28px_rgba(0,0,0,0.55)]"
              >
                <span className="block font-extrabold text-amber-300">
                  {tok.ru}
                </span>
                {tok.tr && (
                  <span className="mt-0.5 block text-[11px] text-slate-300">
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

  // Deterministic shuffled right-hand column for match_pairs beats
  const shuffledRuByBeat = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const b of story.beats) {
      if (b.kind === 'match_pairs') {
        const items = b.pairs.map((p) => p.ru);
        // Deterministic rotation/interleave so SSR & CSR match identically
        map[b.id] = items.map((_, i) => items[(i * 3 + 1) % items.length]!);
        // Fallback if length is multiple of 3: simple reverse-swap
        if (new Set(map[b.id]).size !== items.length) {
          map[b.id] = [...items].reverse();
        }
      }
    }
    return map;
  }, [story.beats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [visibleCount, isFinished]);

  const currentBeat = story.beats[visibleCount - 1];

  const isCurrentBeatResolved = (() => {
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
    if (visibleCount < story.beats.length) {
      setVisibleCount((c) => c + 1);
    } else {
      markStoryCompletedInStorage(story.slug);
      setIsFinished(true);
    }
  }

  const progressPct = isFinished
    ? 100
    : Math.round((visibleCount / story.beats.length) * 100);

  return (
    <div className="flex min-h-[calc(100dvh-2rem)] flex-col justify-between pb-6">
      {/* Top Progress Header */}
      <header className="sticky top-0 z-20 -mx-4 mb-5 border-b border-border/70 bg-background/90 px-4 py-3 backdrop-blur-md">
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
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="shrink-0 text-xs font-extrabold text-muted-foreground">
            {visibleCount}/{story.beats.length}
          </span>
        </div>
      </header>

      {/* Story Title Card */}
      <div className="space-y-4">
        <div className="flex items-center gap-3.5 rounded-3xl border border-border bg-card/85 p-4 shadow-sm">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#12203B] p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={story.cover_diorama}
              alt={story.title_ru}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-primary">{story.title_lez}</p>
            <h1 className="text-lg font-black leading-tight text-foreground">
              {story.title_ru}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Нажимайте на слова с пунктиром, чтобы увидеть перевод и произношение.
            </p>
          </div>
        </div>

        {/* Progressive Story Beats */}
        <div className="space-y-4">
          {story.beats.slice(0, visibleCount).map((beat) => {
            if (beat.kind === 'narration') {
              const showRu = Boolean(revealedTranslations[beat.id]);
              return (
                <div
                  key={beat.id}
                  className="rounded-2xl border border-border/80 bg-secondary/35 px-4 py-3.5"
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
                    <p className="mt-2 border-t border-border/60 pt-2 text-xs font-medium text-muted-foreground">
                      {beat.ru}
                    </p>
                  )}
                </div>
              );
            }

            if (beat.kind === 'dialogue') {
              const speaker = charById.get(beat.speaker_id);
              const showRu = Boolean(revealedTranslations[beat.id]);
              const initials = (speaker?.name_ru ?? 'Г')
                .split(' ')
                .map((w) => w[0])
                .join('')
                .slice(0, 2);

              return (
                <div key={beat.id} className="flex items-start gap-3">
                  <div
                    className={cn(
                      'mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border text-xs font-black',
                      speaker ? ACCENT_AVATAR[speaker.accent] : ACCENT_AVATAR.amber
                    )}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 shadow-sm">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-foreground/90">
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
                      <p className="mt-2 border-t border-border/50 pt-2 text-xs font-medium text-muted-foreground">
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
                  className="space-y-3 rounded-2xl border-2 border-amber-500/35 bg-amber-500/5 p-4"
                >
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-500">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Проверка понимания</span>
                  </div>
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
                            'w-full rounded-xl border-2 px-3.5 py-2.5 text-left text-xs font-bold transition-all',
                            solved && isRight
                              ? 'border-emerald-500 bg-emerald-500/15 text-foreground'
                              : isPicked && !isRight
                                ? 'border-rose-500 bg-rose-500/15 text-foreground'
                                : 'border-border bg-card hover:border-primary/50'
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
              const speaker = beat.speaker_id ? charById.get(beat.speaker_id) : null;
              return (
                <div
                  key={beat.id}
                  className="space-y-3 rounded-2xl border-2 border-primary/35 bg-primary/5 p-4"
                >
                  <p className="text-xs font-extrabold text-primary">
                    {speaker ? `${speaker.name_ru} отвечает:` : 'Дополните фразу'}
                  </p>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {beat.prompt_ru}
                  </p>
                  <div className="rounded-xl border border-border bg-card px-3.5 py-3 text-[15px] font-bold text-foreground">
                    {beat.before_lez}{' '}
                    <span
                      className={cn(
                        'inline-block min-w-[78px] rounded-lg border-2 px-2.5 py-0.5 text-center',
                        solved
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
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
                      const isRight = idx === beat.correct_index;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={solved}
                          onClick={() =>
                            setBlankSelected((prev) => ({ ...prev, [beat.id]: idx }))
                          }
                          className={cn(
                            'rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-extrabold transition-all',
                            solved && isRight
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-500'
                              : isPicked && !isRight
                                ? 'border-rose-500 bg-rose-500/15 text-rose-500'
                                : 'border-border bg-card hover:border-primary/60'
                          )}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {solved && (
                    <p className="text-xs font-semibold text-emerald-500">
                      Верно! «{beat.translation_ru}»
                    </p>
                  )}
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
                  className="space-y-3 rounded-2xl border-2 border-emerald-500/35 bg-emerald-500/5 p-4"
                >
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-500">
                    Словарь истории
                  </p>
                  <p className="text-sm font-extrabold text-foreground">{beat.prompt_ru}</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-2">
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
                              'w-full rounded-xl border-2 px-3 py-2.5 text-center text-sm font-extrabold transition-all',
                              isDone
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500 opacity-70'
                                : isPicked
                                  ? 'border-amber-400 bg-amber-400/20 text-foreground'
                                  : 'border-border bg-card hover:border-primary/50'
                            )}
                          >
                            {p.lez}
                          </button>
                        );
                      })}
                    </div>
                    <div className="space-y-2">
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
                              'w-full rounded-xl border-2 px-3 py-2.5 text-center text-xs font-bold transition-all',
                              isDone
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500 opacity-70'
                                : isWrong
                                  ? 'border-rose-500 bg-rose-500/20 text-rose-500'
                                  : 'border-border bg-card hover:border-primary/50'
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
        </div>

        {/* Completion Card */}
        {isFinished && (
          <div className="rounded-3xl border-2 border-amber-400/50 bg-gradient-to-br from-[#13223F] to-[#1D2847] p-6 text-center text-white shadow-xl">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
              <Trophy className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-black">История прочитана!</h2>
            <p className="mt-1 text-xs text-slate-300">
              Вы прошли историю «{story.title_ru}» и заработали +{story.xp_reward} XP.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/stories"
                className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border-2 border-b-4 border-amber-600 bg-amber-400 px-6 py-2.5 text-xs font-black uppercase tracking-wider text-slate-950 transition-all hover:brightness-105"
              >
                К списку историй
              </Link>
              <Link
                href="/learn"
                className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition-all hover:bg-white/15"
              >
                Вернуться к курсу
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sticky Continue Button */}
      {!isFinished && (
        <div className="sticky bottom-3 z-20 mt-6 pt-2">
          <button
            type="button"
            disabled={!isCurrentBeatResolved}
            onClick={handleAdvance}
            className={cn(
              'flex min-h-[52px] w-full items-center justify-center rounded-2xl border-2 border-b-4 px-6 py-3 text-sm font-black uppercase tracking-wider transition-all',
              isCurrentBeatResolved
                ? 'border-[#B92B1C] bg-primary text-white shadow-[0_10px_24px_rgba(240,78,55,0.35)] hover:brightness-105 active:translate-y-[2px] active:border-b-2'
                : 'cursor-not-allowed border-border bg-secondary text-muted-foreground opacity-70'
            )}
          >
            {visibleCount < story.beats.length ? 'Дальше' : 'Завершить историю'}
          </button>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
