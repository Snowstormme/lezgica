'use client';

import { Link, usePathname } from '@/lib/i18n/routing';
import { BookOpen, Compass } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LearnModeTabsProps {
  storiesCount?: number;
  unitsCount?: number;
}

export function LearnModeTabs({
  storiesCount = 6,
  unitsCount = 15,
}: LearnModeTabsProps) {
  const pathname = usePathname();
  const isStories = pathname === '/stories' || pathname.startsWith('/stories/');

  return (
    <div className="mx-auto mb-5 flex w-full max-w-xl justify-center px-1 md:max-w-[560px]">
      <div
        role="tablist"
        aria-label="Режим обучения"
        className="inline-grid w-full max-w-[360px] grid-cols-2 rounded-2xl border border-white/15 bg-[#0E1830]/85 p-1 shadow-[0_10px_28px_rgba(4,9,24,0.45)] backdrop-blur-xl"
      >
        <Link
          href="/learn"
          role="tab"
          aria-selected={!isStories}
          className={cn(
            'flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold tracking-wide transition-all',
            !isStories
              ? 'bg-gradient-to-b from-primary to-[#C93B2B] text-white shadow-[0_4px_14px_rgba(240,78,55,0.4)]'
              : 'text-slate-300/80 hover:text-white'
          )}
        >
          <Compass className="h-3.5 w-3.5" />
          <span>Курс ({unitsCount})</span>
        </Link>
        <Link
          href="/stories"
          role="tab"
          aria-selected={isStories}
          className={cn(
            'flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold tracking-wide transition-all',
            isStories
              ? 'bg-gradient-to-b from-amber-500 to-amber-600 text-slate-950 shadow-[0_4px_14px_rgba(245,158,11,0.4)]'
              : 'text-slate-300/80 hover:text-white'
          )}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Истории ({storiesCount})</span>
        </Link>
      </div>
    </div>
  );
}
