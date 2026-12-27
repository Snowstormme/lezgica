'use client';

interface StoryAmbientBackdropProps {
  slug: string;
}

export function StoryAmbientBackdrop({ slug }: StoryAmbientBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 1. Гость в горной сакле — тёплый очаг и пар чая */}
      {slug === 'guest-at-saklya' && (
        <>
          <div className="story-ambient-glow absolute -bottom-24 right-[-10%] h-72 w-72 rounded-full bg-amber-500/10 blur-3xl dark:bg-amber-400/10" />
          <svg
            viewBox="0 0 240 240"
            className="absolute bottom-20 right-4 h-44 w-44 text-amber-500/20 dark:text-amber-300/15"
            fill="none"
          >
            <path
              d="M92 175c0-18 14-24 14-42s-14-24-14-42"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              className="story-steam-line"
            />
            <path
              d="M124 180c0-20 14-26 14-46s-14-26-14-46"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              className="story-steam-line"
              style={{ animationDelay: '700ms' }}
            />
            <path
              d="M156 172c0-16 12-22 12-38s-12-22-12-38"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="story-steam-line"
              style={{ animationDelay: '1400ms' }}
            />
          </svg>
        </>
      )}

      {/* 2. Утро на горном базаре — утреннее солнце и плывущие облака */}
      {slug === 'bazaar-morning' && (
        <>
          <div className="story-ambient-glow absolute -top-20 right-6 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
          <svg
            viewBox="0 0 320 120"
            className="story-cloud-drift absolute top-20 left-[-40px] h-24 w-64 text-primary/10 dark:text-amber-200/10"
            fill="currentColor"
          >
            <path d="M56 84h128c16 0 28-11 28-25 0-13-10-23-23-25-5-16-20-28-39-28-17 0-32 10-38 25-4-2-9-3-14-3-18 0-32 14-32 31 0 1 0 2 .2 3C55 64 46 72 46 82c0 1 .4 2 10 2z" />
          </svg>
        </>
      )}

      {/* 3. Вороной конь у реки — рябь горной воды и лёгкие облака */}
      {slug === 'black-horse-pass' && (
        <>
          <div className="story-ambient-glow absolute bottom-16 left-[-10%] h-64 w-80 rounded-full bg-sky-500/10 blur-3xl" />
          <svg
            viewBox="0 0 400 90"
            className="story-wave-slide absolute bottom-20 left-0 h-20 w-full text-sky-500/15 dark:text-sky-400/15"
            fill="none"
          >
            <path
              d="M0 40 Q 50 22, 100 40 T 200 40 T 300 40 T 400 40"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M0 64 Q 50 48, 100 64 T 200 64 T 300 64 T 400 64"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </>
      )}

      {/* 4. Тёплый чай и доброе сердце — падающие зимние снежинки */}
      {slug === 'warm-tea-kind-heart' && (
        <div className="absolute inset-0">
          {[
            { left: '12%', delay: '0s', dur: '7s', size: 'h-2 w-2' },
            { left: '28%', delay: '1.8s', dur: '8.5s', size: 'h-1.5 w-1.5' },
            { left: '46%', delay: '0.6s', dur: '6.8s', size: 'h-2.5 w-2.5' },
            { left: '64%', delay: '2.4s', dur: '8s', size: 'h-1.5 w-1.5' },
            { left: '80%', delay: '1.1s', dur: '7.4s', size: 'h-2 w-2' },
            { left: '91%', delay: '3.1s', dur: '9s', size: 'h-1.5 w-1.5' },
          ].map((flake, idx) => (
            <span
              key={idx}
              className={`story-snow-fall absolute -top-4 rounded-full bg-sky-400/35 dark:bg-sky-200/25 ${flake.size}`}
              style={{
                left: flake.left,
                animationDelay: flake.delay,
                animationDuration: flake.dur,
              }}
            />
          ))}
        </div>
      )}

      {/* 5. Узоры старого ковра — мерцание золотых узоров */}
      {slug === 'master-carpet-secrets' && (
        <>
          <div className="story-ambient-glow absolute top-24 right-[-5%] h-64 w-64 rounded-full bg-rose-500/10 blur-3xl" />
          <svg
            viewBox="0 0 180 180"
            className="story-ambient-glow absolute bottom-24 left-4 h-36 w-36 text-amber-500/15 dark:text-amber-300/15"
            fill="none"
          >
            <polygon
              points="90,18 162,90 90,162 18,90"
              stroke="currentColor"
              strokeWidth="3"
            />
            <polygon
              points="90,44 136,90 90,136 44,90"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </svg>
        </>
      )}

      {/* 6. Орёл над вершиной — парящий орёл в небе над горами */}
      {slug === 'eagle-above-mountains' && (
        <>
          <div className="story-ambient-glow absolute top-16 left-1/3 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" />
          <svg
            viewBox="0 0 140 60"
            className="story-eagle-soar absolute top-24 left-[-80px] h-14 w-32 text-foreground/15 dark:text-amber-200/20"
            fill="none"
          >
            <path
              d="M8 38 C28 14, 52 16, 70 30 C88 16, 112 14, 132 38 C110 28, 90 30, 70 40 C50 30, 30 28, 8 38 Z"
              fill="currentColor"
            />
          </svg>
        </>
      )}
    </div>
  );
}
