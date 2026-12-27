'use client';

import { useTheme } from '@/components/theme/theme-provider';

interface StoryAmbientBackdropProps {
  slug: string;
  sceneImage: string;
}

interface StorySceneStageProps {
  slug: string;
  sceneImage: string;
  progressRatio: number;
}

/**
 * Clean, realistic full-viewport Caucasus mountain backdrop matching the site's `/learn`
 * screen (`learn-dawn-light.jpg` in light mode, `learn-night-dark.jpg` in dark mode) —
 * zero artificial CSS dots, snow circles, or floating corner islands.
 */
export function StoryAmbientBackdrop(_props: StoryAmbientBackdropProps) {
  const { theme } = useTheme();
  const isNight = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background select-none"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/backdrops/learn-dawn-light.jpg"
        alt=""
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
          isNight ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/backdrops/learn-night-dark.jpg"
        alt=""
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
          isNight ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

/**
 * Clean panoramic Nano Banana storybook scene window (zero text overlay,
 * zero artificial CSS dots/circles/rectangles drawn on top of the artwork).
 */
export function StorySceneStage({
  sceneImage,
  progressRatio,
}: StorySceneStageProps) {
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const panY = (clamped * -4).toFixed(1);

  return (
    <div
      aria-hidden="true"
      className="relative mb-5 aspect-[16/7.6] w-full overflow-hidden rounded-3xl border-2 border-border bg-card shadow-md select-none"
    >
      <div
        className="h-full w-full transition-transform duration-700 ease-out"
        style={{ transform: `translate3d(0, ${panY}px, 0)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sceneImage}
          alt=""
          className="story-scene-kenburns h-full w-full object-cover"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
    </div>
  );
}
