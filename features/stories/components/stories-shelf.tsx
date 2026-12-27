'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/lib/i18n/routing';
import { Check, ChevronRight, Clock } from 'lucide-react';
import type { StorySeed } from '@/content/stories/schema';
import { cn } from '@/lib/utils';

export const COMPLETED_STORIES_STORAGE_KEY = 'lezgica_completed_stories_v1';

export function readCompletedStorySlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPLETED_STORIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export function markStoryCompletedInStorage(slug: string): void {
  if (typeof window === 'undefined') return;
  try {
    const prev = new Set(readCompletedStorySlugs());
    prev.add(slug);
    window.localStorage.setItem(
      COMPLETED_STORIES_STORAGE_KEY,
      JSON.stringify(Array.from(prev))
    );
  } catch {
    // Ignore storage quota errors
  }
}

type LevelFilter = 'all' | 'A0' | 'A1' | 'A1+';

export function StoriesShelf({ stories }: { stories: StorySeed[] }) {
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');

  useEffect(() => {
    setCompleted(new Set(readCompletedStorySlugs()));
  }, []);

  const completedCount = stories.filter((s) => completed.has(s.slug)).length;

  const filtered = useMemo(() => {
    if (levelFilter === 'all') return stories;
    return stories.filter((s) => s.level === levelFilter);
  }, [stories, levelFilter]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Clean Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/80 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Истории
          </h1>
          <p className="text-sm text-muted-foreground">
            Короткие диалоги с подсказками к каждому слову и вопросами по сюжету.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold tabular-nums text-muted-foreground">
            Прочитано {completedCount} из {stories.length}
          </span>
        </div>
      </div>

      {/* Minimalist Underline Level Filter */}
      <div className="flex flex-wrap items-center gap-5 px-0.5">
        {(
          [
            { id: 'all', label: 'Все' },
            { id: 'A0', label: 'A0 · Первые слова' },
            { id: 'A1', label: 'A1 · Простые фразы' },
            { id: 'A1+', label: 'A1+ · Короткие истории' },
          ] as const
        ).map((tab) => {
          const isActive = levelFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLevelFilter(tab.id)}
              className={cn(
                'relative pb-2 text-xs font-bold transition-colors sm:text-sm',
                isActive
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>

      {/* Illustrated Storybook Shelf Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {filtered.map((story) => {
          const isDone = completed.has(story.slug);
          return (
            <Link
              key={story.slug}
              href={`/stories/${story.slug}`}
              className={cn(
                'group flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-b-4 bg-card transition-all duration-150 hover:-translate-y-0.5 active:translate-y-[2px] active:border-b-2',
                isDone
                  ? 'border-emerald-500/45 hover:border-emerald-500/70'
                  : 'border-border hover:border-primary/55'
              )}
            >
              <div>
                {/* Panoramic Nano Banana Story Scene Banner */}
                <div className="relative aspect-[16/7.6] w-full overflow-hidden border-b border-border/60 bg-secondary/50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={story.scene_image}
                    alt={story.title_ru}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />

                  {/* Character Avatar Pair Preview */}
                  <div className="absolute bottom-2.5 left-3 flex items-center -space-x-2">
                    {story.characters.slice(0, 2).map((ch) =>
                      ch.avatar_path ? (
                        <div
                          key={ch.id}
                          className="h-9 w-9 overflow-hidden rounded-full border-2 border-card bg-[#F8F6F2] shadow-sm"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={ch.avatar_path}
                            alt={ch.name_ru}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : null
                    )}
                  </div>

                  {/* Status / XP Pill */}
                  <div className="absolute right-2.5 top-2.5">
                    {isDone ? (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="rounded-full border border-border/70 bg-card/90 px-2.5 py-0.5 text-[11px] font-extrabold text-primary shadow-sm backdrop-blur-sm">
                        +{story.xp_reward} XP
                      </span>
                    )}
                  </div>
                </div>

                {/* Story Title & Description */}
                <div className="p-4 pb-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {story.level} · {story.theme_ru}
                  </span>
                  <h2 className="mt-1 text-base font-black leading-snug text-foreground">
                    {story.title_ru}
                  </h2>
                  <p className="truncate text-xs font-bold text-primary/90">
                    {story.title_lez}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {story.subtitle_ru}
                  </p>
                </div>
              </div>

              <div className="m-4 mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-bold text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{story.estimated_minutes} мин</span>
                </span>
                <span className="inline-flex items-center gap-1 font-extrabold text-foreground group-hover:text-primary">
                  <span>{isDone ? 'Перечитать' : 'Читать'}</span>
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
