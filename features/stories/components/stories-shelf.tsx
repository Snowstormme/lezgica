'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/lib/i18n/routing';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import type { StorySeed } from '@/content/stories/schema';
import { cn } from '@/lib/utils';

export const COMPLETED_STORIES_STORAGE_KEY = 'lezgica_completed_stories_v1';

export function readCompletedStorySlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPLETED_STORIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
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

const LEVEL_STYLES: Record<StorySeed['level'], string> = {
  A1: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  'A1+': 'border-sky-400/35 bg-sky-500/15 text-sky-200',
  A2: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
};

export function StoriesShelf({ stories }: { stories: StorySeed[] }) {
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  useEffect(() => {
    setCompleted(new Set(readCompletedStorySlugs()));
  }, []);

  const completedCount = stories.filter((s) => completed.has(s.slug)).length;

  return (
    <div className="mx-auto w-full max-w-xl space-y-6 md:max-w-[680px]">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#12203B]/95 via-[#18294B]/90 to-[#231C3A]/95 p-5 text-white shadow-[0_18px_40px_rgba(4,9,24,0.5)] backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
              <Sparkles className="h-3 w-3" />
              <span>Живые диалоги гор</span>
            </div>
            <h1 className="text-xl font-black tracking-tight sm:text-2xl">
              Истории Lezgica
            </h1>
            <p className="max-w-md text-xs leading-relaxed text-slate-200/80 sm:text-[13px]">
              Читайте короткие сценки на лезгинском языке: нажимайте на любое слово для подсказки и отвечайте на вопросы по ходу сюжета.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-center backdrop-blur-md">
            <div className="text-lg font-black text-amber-300">
              {completedCount} / {stories.length}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-200/75">
              прочитано
            </div>
          </div>
        </div>
      </div>

      {/* Stories Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {stories.map((story) => {
          const isDone = completed.has(story.slug);
          return (
            <Link
              key={story.slug}
              href={`/stories/${story.slug}`}
              className={cn(
                'group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-4 transition-all duration-200 hover:-translate-y-0.5',
                isDone
                  ? 'border-emerald-400/40 bg-[#11223B]/90 shadow-[0_12px_30px_rgba(16,185,129,0.12)]'
                  : 'border-white/15 bg-[#101C35]/90 shadow-[0_12px_30px_rgba(4,9,24,0.4)] hover:border-amber-300/40'
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'rounded-lg border px-2 py-0.5 text-[11px] font-extrabold',
                      LEVEL_STYLES[story.level]
                    )}
                  >
                    {story.level}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-300/75">
                    {story.theme_ru}
                  </span>
                </div>

                {isDone ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Готово
                  </span>
                ) : (
                  <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200">
                    +{story.xp_reward} XP
                  </span>
                )}
              </div>

              <div className="my-4 flex items-center gap-3.5">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#0B1428] p-1.5 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={story.cover_diorama}
                    alt={story.title_ru}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-xs font-extrabold tracking-wide text-amber-300/95">
                    {story.title_lez}
                  </p>
                  <h2 className="text-base font-black leading-snug text-white">
                    {story.title_ru}
                  </h2>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-300/80">
                    {story.subtitle_ru}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[11px] font-bold text-slate-300/80">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {story.estimated_minutes} мин · {story.beats.length} шагов
                </span>
                <span className="font-extrabold text-amber-300 group-hover:translate-x-0.5 transition-transform">
                  {isDone ? 'Перечитать →' : 'Читать →'}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
