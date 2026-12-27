'use client';

import type React from 'react';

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
 * Full-viewport subtle atmospheric backdrop derived from the Nano Banana story painting
 * plus gentle screen-wide thematic particles around the central reading column.
 */
export function StoryAmbientBackdrop({ slug, sceneImage }: StoryAmbientBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Blurred painterly color-temperature wash from the Nano Banana artwork */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={sceneImage}
        alt=""
        className="h-full w-full scale-125 object-cover opacity-[0.12] blur-[68px] dark:opacity-[0.18]"
      />

      {/* Story 1: Warm hearth firelight glow on left + soft glowing embers */}
      {slug === 'guest-at-saklya' && (
        <>
          <div className="story-fire-flicker absolute bottom-12 left-[-8%] h-96 w-96 rounded-full bg-amber-500/20 blur-3xl dark:bg-amber-500/25" />
          {[
            { left: '6%', bottom: '12%', delay: '0s', ex: '18px' },
            { left: '11%', bottom: '18%', delay: '1.1s', ex: '-12px' },
            { left: '89%', bottom: '20%', delay: '0.6s', ex: '-16px' },
            { left: '93%', bottom: '14%', delay: '1.9s', ex: '10px' },
          ].map((e, i) => (
            <span
              key={i}
              className="story-ember-rise absolute h-2.5 w-2.5 rounded-full bg-amber-400/70 shadow-[0_0_12px_rgba(251,191,36,0.85)]"
              style={
                {
                  left: e.left,
                  bottom: e.bottom,
                  animationDelay: e.delay,
                  '--ex': e.ex,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* Story 2 & 5: Golden sunbeam wash + floating warm light motes */}
      {(slug === 'bazaar-morning' || slug === 'master-carpet-secrets') && (
        <>
          <div className="story-sunbeam absolute -top-24 right-[-10%] h-[420px] w-[320px] rounded-full bg-amber-300/20 blur-3xl" />
          {[
            { left: '8%', top: '28%', delay: '0s', mx: '16px', my: '-20px' },
            { left: '14%', top: '62%', delay: '1.4s', mx: '-12px', my: '-18px' },
            { left: '86%', top: '34%', delay: '0.7s', mx: '-14px', my: '-22px' },
            { left: '91%', top: '68%', delay: '2.1s', mx: '12px', my: '-16px' },
          ].map((m, i) => (
            <span
              key={i}
              className="story-mote-float absolute h-2.5 w-2.5 rounded-full bg-amber-300/65 blur-[0.5px] shadow-[0_0_10px_rgba(252,211,77,0.8)]"
              style={
                {
                  left: m.left,
                  top: m.top,
                  animationDelay: m.delay,
                  '--mx': m.mx,
                  '--my': m.my,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* Story 3: Cool turquoise mountain river glow */}
      {slug === 'black-horse-pass' && (
        <div className="story-water-shimmer absolute -bottom-16 right-[-8%] h-80 w-96 rounded-full bg-cyan-400/18 blur-3xl" />
      )}

      {/* Story 4: Multi-depth falling winter snowflakes across the screen */}
      {slug === 'warm-tea-kind-heart' && (
        <div className="absolute inset-0">
          {[
            { left: '5%', delay: '0s', dur: '8.5s', size: 'h-3 w-3 blur-[0.5px]', drift: '28px' },
            { left: '12%', delay: '2.2s', dur: '10s', size: 'h-2 w-2', drift: '18px' },
            { left: '20%', delay: '4.1s', dur: '9.2s', size: 'h-2.5 w-2.5', drift: '24px' },
            { left: '80%', delay: '1.1s', dur: '8.8s', size: 'h-3 w-3 blur-[0.5px]', drift: '-22px' },
            { left: '88%', delay: '3.4s', dur: '10.4s', size: 'h-2 w-2', drift: '-16px' },
            { left: '94%', delay: '0.5s', dur: '9.5s', size: 'h-2.5 w-2.5', drift: '-26px' },
          ].map((flake, idx) => (
            <span
              key={idx}
              className={`story-snow-fall absolute -top-5 rounded-full bg-sky-300/65 shadow-[0_0_8px_rgba(186,230,253,0.8)] dark:bg-white/65 ${flake.size}`}
              style={
                {
                  left: flake.left,
                  animationDelay: flake.delay,
                  animationDuration: flake.dur,
                  '--sx-drift': flake.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Story 6: Rose-gold mountain sunrise glow */}
      {slug === 'eagle-above-mountains' && (
        <div className="story-cloud-glide absolute -top-20 left-1/4 h-80 w-[440px] rounded-full bg-rose-300/18 blur-3xl dark:bg-amber-400/15" />
      )}
    </div>
  );
}

/**
 * Large, pure-visual animated Nano Banana storybook scene window (zero text overlay).
 * Brings each custom gouache/watercolor panorama to life with rich layered animations
 * aligned directly to the painting's landmarks.
 */
export function StorySceneStage({
  slug,
  sceneImage,
  progressRatio,
}: StorySceneStageProps) {
  // Subtle camera pan as the user progresses through the beats (0 -> 1)
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const panY = (clamped * -6).toFixed(1);

  return (
    <div
      aria-hidden="true"
      className="relative mb-5 aspect-[16/7.6] w-full overflow-hidden rounded-3xl border-2 border-border bg-secondary/40 shadow-md select-none"
    >
      {/* Base Nano Banana Gouache/Watercolor Panorama with smooth Ken Burns motion */}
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

      {/* 1. ГОСТЬ В ДОМЕ — живой огонь в каменном очаге, искры и клубы пара над самоваром и чаем */}
      {slug === 'guest-at-saklya' && (
        <>
          {/* Pulsing warm hearth firelight radial glow on left fireplace (x: ~21%, y: ~64%) */}
          <div
            className="story-fire-flicker pointer-events-none absolute rounded-full mix-blend-screen"
            style={{
              left: '8%',
              top: '38%',
              width: '28%',
              height: '52%',
              background:
                'radial-gradient(circle, rgba(255,180,54,0.72) 0%, rgba(249,115,22,0.36) 48%, rgba(249,115,22,0) 76%)',
            }}
          />
          {/* Animated dancing SVG flame tongues inside hearth */}
          <svg
            viewBox="0 0 120 100"
            className="story-fire-flicker pointer-events-none absolute"
            style={{ left: '15.5%', top: '53%', width: '11%', height: '24%' }}
          >
            <path
              d="M60 92 C36 92, 26 68, 42 44 C48 34, 52 22, 58 10 C66 26, 76 34, 80 50 C88 70, 78 92, 60 92 Z"
              fill="rgba(255,166,43,0.55)"
            />
            <path
              d="M58 92 C44 92, 38 74, 48 56 C53 46, 56 38, 60 28 C66 40, 72 48, 74 60 C78 76, 70 92, 58 92 Z"
              fill="rgba(254,240,138,0.65)"
            />
          </svg>
          {/* Rising glowing hearth embers */}
          {[
            { left: '18%', top: '66%', delay: '0s', ex: '10px' },
            { left: '20.5%', top: '68%', delay: '0.6s', ex: '-8px' },
            { left: '22.5%', top: '65%', delay: '1.2s', ex: '14px' },
            { left: '19.5%', top: '64%', delay: '1.8s', ex: '-11px' },
            { left: '21.5%', top: '67%', delay: '2.4s', ex: '7px' },
            { left: '23.5%', top: '66%', delay: '0.9s', ex: '-6px' },
          ].map((e, idx) => (
            <span
              key={idx}
              className="story-ember-rise pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_#F59E0B,0_0_14px_#EA580C]"
              style={
                {
                  left: e.left,
                  top: e.top,
                  animationDelay: e.delay,
                  '--ex': e.ex,
                } as React.CSSProperties
              }
            />
          ))}
          {/* Billowing white-cream steam plumes over brass samovar (x: ~85.5%) & armudu tea glass (x: ~76.8%) */}
          {[
            { left: '84%', top: '20%', size: 'h-9 w-9', delay: '0s', sx: '-10px' },
            { left: '85.5%', top: '18%', size: 'h-11 w-10', delay: '1.3s', sx: '8px' },
            { left: '83.5%', top: '22%', size: 'h-8 w-8', delay: '2.6s', sx: '-6px' },
            { left: '75.5%', top: '46%', size: 'h-7 w-7', delay: '0.5s', sx: '-8px' },
            { left: '76.5%', top: '44%', size: 'h-8 w-8', delay: '2.1s', sx: '6px' },
          ].map((s, idx) => (
            <span
              key={idx}
              className={`story-steam-plume pointer-events-none absolute rounded-full bg-white/55 blur-[5px] ${s.size}`}
              style={
                {
                  left: s.left,
                  top: s.top,
                  animationDelay: s.delay,
                  '--sx': s.sx,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* 2. УТРО НА БАЗАРЕ — золотые утренние лучи солнца, плывущий горный туман и солнечные блики */}
      {slug === 'bazaar-morning' && (
        <>
          {/* Volumetric golden morning sunbeams from top-right mountain sky */}
          {[
            { right: '6%', top: '-22%', width: '18%', rot: '26deg', delay: '0s' },
            { right: '22%', top: '-24%', width: '14%', rot: '29deg', delay: '1.8s' },
            { right: '36%', top: '-20%', width: '12%', rot: '32deg', delay: '3.2s' },
          ].map((b, idx) => (
            <div
              key={idx}
              className="story-sunbeam pointer-events-none absolute h-[150%] origin-top mix-blend-screen"
              style={
                {
                  right: b.right,
                  top: b.top,
                  width: b.width,
                  animationDelay: b.delay,
                  '--beam-rot': b.rot,
                  background:
                    'linear-gradient(180deg, rgba(254,240,138,0.48) 0%, rgba(253,224,71,0.18) 55%, rgba(253,224,71,0) 100%)',
                } as React.CSSProperties
              }
            />
          ))}
          {/* Drifting white-gold valley mist clouds over the Caucasus peaks (right half) */}
          <div
            className="story-cloud-glide pointer-events-none absolute rounded-full bg-white/45 blur-[8px]"
            style={{ left: '56%', top: '34%', width: '28%', height: '13%' }}
          />
          <div
            className="story-cloud-glide pointer-events-none absolute rounded-full bg-amber-50/40 blur-[9px]"
            style={{
              left: '68%',
              top: '44%',
              width: '26%',
              height: '12%',
              animationDelay: '-6s',
            }}
          />
          {/* Floating golden morning sparkles over apples, pears & honey jars */}
          {[
            { left: '26%', top: '62%', delay: '0s', mx: '10px', my: '-14px' },
            { left: '35%', top: '56%', delay: '1.1s', mx: '-8px', my: '-12px' },
            { left: '46%', top: '54%', delay: '2.2s', mx: '12px', my: '-16px' },
            { left: '51%', top: '58%', delay: '0.7s', mx: '-10px', my: '-10px' },
            { left: '39%', top: '68%', delay: '1.7s', mx: '8px', my: '-14px' },
          ].map((m, idx) => (
            <span
              key={idx}
              className="story-mote-float pointer-events-none absolute h-2 w-2 rounded-full bg-amber-200 shadow-[0_0_10px_#FDE047]"
              style={
                {
                  left: m.left,
                  top: m.top,
                  animationDelay: m.delay,
                  '--mx': m.mx,
                  '--my': m.my,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* 3. ГДЕ МОЙ КОНЬ — живое течение бирюзовой горной реки, блики воды и облака над хребтом */}
      {slug === 'black-horse-pass' && (
        <>
          {/* Drifting sunlit mountain clouds */}
          <div
            className="story-cloud-glide pointer-events-none absolute rounded-full bg-white/40 blur-[7px]"
            style={{ left: '44%', top: '10%', width: '32%', height: '14%' }}
          />
          {/* Shimmering river current streaks across the turquoise water (x: 42%..95%, y: 58%..94%) */}
          {[
            { left: '56%', top: '62%', w: '18%', delay: '0s' },
            { left: '48%', top: '71%', w: '24%', delay: '0.9s' },
            { left: '62%', top: '78%', w: '26%', delay: '1.8s' },
            { left: '44%', top: '85%', w: '28%', delay: '2.6s' },
            { left: '68%', top: '89%', w: '22%', delay: '1.3s' },
          ].map((w, idx) => (
            <div
              key={idx}
              className="story-water-shimmer pointer-events-none absolute h-[4px] rounded-full bg-gradient-to-r from-transparent via-white/80 to-transparent blur-[0.5px]"
              style={{
                left: w.left,
                top: w.top,
                width: w.w,
                animationDelay: w.delay,
              }}
            />
          ))}
          {/* Floating sunlit meadow motes near wildflowers and horse */}
          {[
            { left: '14%', top: '72%', delay: '0s', mx: '12px', my: '-14px' },
            { left: '22%', top: '64%', delay: '1.4s', mx: '-10px', my: '-12px' },
            { left: '38%', top: '68%', delay: '2.3s', mx: '10px', my: '-16px' },
            { left: '82%', top: '64%', delay: '0.8s', mx: '-12px', my: '-12px' },
          ].map((m, idx) => (
            <span
              key={idx}
              className="story-mote-float pointer-events-none absolute h-2 w-2 rounded-full bg-amber-100 shadow-[0_0_8px_#FEF08A]"
              style={
                {
                  left: m.left,
                  top: m.top,
                  animationDelay: m.delay,
                  '--mx': m.mx,
                  '--my': m.my,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* 4. ТЁПЛЫЙ ЧАЙ В ЗИМНИЙ ДЕНЬ — густой снегопад за окном, пар над армуду-чаем и тёплый свет фонаря */}
      {slug === 'warm-tea-kind-heart' && (
        <>
          {/* Clipped open-window pane snowstorm (x: 29%..74%, y: 14%..72%) */}
          <div
            className="pointer-events-none absolute overflow-hidden rounded-sm"
            style={{ left: '29%', top: '14%', width: '45%', height: '58%' }}
          >
            {[
              { left: '6%', delay: '0s', dur: '3.8s', size: 'h-2 w-2', wx: '18px' },
              { left: '14%', delay: '1.2s', dur: '4.6s', size: 'h-1.5 w-1.5', wx: '12px' },
              { left: '23%', delay: '0.5s', dur: '3.5s', size: 'h-2.5 w-2.5', wx: '22px' },
              { left: '31%', delay: '2.1s', dur: '4.9s', size: 'h-1.5 w-1.5', wx: '14px' },
              { left: '40%', delay: '0.8s', dur: '4.1s', size: 'h-2 w-2', wx: '20px' },
              { left: '49%', delay: '2.7s', dur: '3.7s', size: 'h-2.5 w-2.5', wx: '16px' },
              { left: '58%', delay: '1.5s', dur: '4.4s', size: 'h-1.5 w-1.5', wx: '18px' },
              { left: '67%', delay: '0.3s', dur: '3.9s', size: 'h-2 w-2', wx: '24px' },
              { left: '76%', delay: '2.4s', dur: '4.7s', size: 'h-1.5 w-1.5', wx: '12px' },
              { left: '85%', delay: '1.0s', dur: '3.6s', size: 'h-2.5 w-2.5', wx: '18px' },
              { left: '92%', delay: '2.9s', dur: '4.3s', size: 'h-2 w-2', wx: '14px' },
              { left: '18%', delay: '3.1s', dur: '4.0s', size: 'h-2 w-2', wx: '16px' },
              { left: '53%', delay: '3.4s', dur: '4.2s', size: 'h-2 w-2', wx: '20px' },
              { left: '79%', delay: '1.8s', dur: '3.8s', size: 'h-2 w-2', wx: '15px' },
            ].map((f, idx) => (
              <span
                key={idx}
                className={`story-window-snow absolute -top-3 rounded-full bg-white shadow-[0_0_6px_#FFFFFF] ${f.size}`}
                style={
                  {
                    left: f.left,
                    animationDelay: f.delay,
                    animationDuration: f.dur,
                    '--wx': f.wx,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Cozy steam plumes rising from the hot amber tea glass on the sill (x: ~62.5%, y: ~54%) */}
          {[
            { left: '60.5%', top: '48%', size: 'h-9 w-8', delay: '0s', sx: '-8px' },
            { left: '62%', top: '46%', size: 'h-10 w-9', delay: '1.3s', sx: '7px' },
            { left: '61%', top: '50%', size: 'h-8 w-8', delay: '2.6s', sx: '-5px' },
          ].map((s, idx) => (
            <span
              key={idx}
              className={`story-steam-plume pointer-events-none absolute rounded-full bg-white/60 blur-[5px] ${s.size}`}
              style={
                {
                  left: s.left,
                  top: s.top,
                  animationDelay: s.delay,
                  '--sx': s.sx,
                } as React.CSSProperties
              }
            />
          ))}

          {/* Warm breathing golden lantern glow (x: ~71%, y: ~64%) */}
          <div
            className="story-fire-flicker pointer-events-none absolute rounded-full mix-blend-screen"
            style={{
              left: '63%',
              top: '46%',
              width: '18%',
              height: '38%',
              background:
                'radial-gradient(circle, rgba(253,224,71,0.62) 0%, rgba(245,158,11,0.28) 52%, rgba(245,158,11,0) 76%)',
            }}
          />
        </>
      )}

      {/* 5. КРАСИВЫЙ КОВЁР — объёмные солнечные лучи из окна мастерской и золотые пылинки над станком */}
      {slug === 'master-carpet-secrets' && (
        <>
          {/* Diagonal golden sunbeam shafts from the left arched window onto the carpet loom */}
          {[
            { left: '12%', top: '8%', width: '18%', rot: '-32deg', delay: '0s' },
            { left: '20%', top: '4%', width: '15%', rot: '-28deg', delay: '2.1s' },
          ].map((b, idx) => (
            <div
              key={idx}
              className="story-sunbeam pointer-events-none absolute h-[130%] origin-top-left mix-blend-screen"
              style={
                {
                  left: b.left,
                  top: b.top,
                  width: b.width,
                  animationDelay: b.delay,
                  '--beam-rot': b.rot,
                  background:
                    'linear-gradient(180deg, rgba(254,243,199,0.52) 0%, rgba(251,191,36,0.22) 55%, rgba(251,191,36,0) 100%)',
                } as React.CSSProperties
              }
            />
          ))}
          {/* Floating luminous golden dust motes dancing inside the sunbeams */}
          {[
            { left: '18%', top: '38%', delay: '0s', mx: '14px', my: '-12px' },
            { left: '24%', top: '48%', delay: '0.9s', mx: '10px', my: '-16px' },
            { left: '30%', top: '58%', delay: '1.8s', mx: '16px', my: '-10px' },
            { left: '38%', top: '46%', delay: '2.7s', mx: '-8px', my: '-14px' },
            { left: '45%', top: '56%', delay: '1.3s', mx: '12px', my: '-14px' },
            { left: '51%', top: '64%', delay: '0.4s', mx: '-10px', my: '-12px' },
            { left: '27%', top: '68%', delay: '2.2s', mx: '12px', my: '-15px' },
          ].map((m, idx) => (
            <span
              key={idx}
              className="story-mote-float pointer-events-none absolute h-2 w-2 rounded-full bg-amber-200 shadow-[0_0_9px_#FCD34D]"
              style={
                {
                  left: m.left,
                  top: m.top,
                  animationDelay: m.delay,
                  '--mx': m.mx,
                  '--my': m.my,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* 6. ОРЁЛ В ГОРАХ — плывущие розово-золотые облака рассвета, лучи над пиками и парящий вдали орёл */}
      {slug === 'eagle-above-mountains' && (
        <>
          {/* Warm sunrise glow behind central Caucasus ridge */}
          <div
            className="story-sunbeam pointer-events-none absolute rounded-full mix-blend-screen"
            style={
              {
                left: '28%',
                top: '22%',
                width: '42%',
                height: '52%',
                '--beam-rot': '0deg',
                background:
                  'radial-gradient(circle, rgba(254,215,170,0.52) 0%, rgba(251,146,60,0.18) 52%, rgba(251,146,60,0) 75%)',
              } as React.CSSProperties
            }
          />
          {/* Drifting rose-gold morning clouds & silver river valley mist */}
          <div
            className="story-cloud-glide pointer-events-none absolute rounded-full bg-rose-100/40 blur-[9px]"
            style={{ left: '52%', top: '14%', width: '36%', height: '16%' }}
          />
          <div
            className="story-cloud-glide pointer-events-none absolute rounded-full bg-white/40 blur-[8px]"
            style={{
              left: '22%',
              top: '76%',
              width: '32%',
              height: '12%',
              animationDelay: '-7s',
            }}
          />
          {/* Distant companion eagle gliding smoothly over the far right ridge */}
          <svg
            viewBox="0 0 80 32"
            className="story-eagle-glide pointer-events-none absolute h-5 w-12 text-amber-950/55"
            style={{ left: '48%', top: '22%' }}
          >
            <path
              d="M2 20 C16 7, 28 9, 40 17 C52 9, 64 7, 78 20 C64 14, 52 15, 40 22 C28 15, 16 14, 2 20 Z"
              fill="currentColor"
            />
          </svg>
        </>
      )}

      {/* Subtle inner vignette border polish */}
      <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
    </div>
  );
}
