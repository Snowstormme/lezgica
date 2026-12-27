'use client';

import type React from 'react';
import { StandaloneDiorama } from '@/components/course/PathDecor';

interface StoryAmbientBackdropProps {
  slug: string;
  sceneImage: string;
}

interface StorySceneStageProps {
  slug: string;
  sceneImage: string;
  progressRatio: number;
}

const STORY_SIDE_DIORAMAS: Record<string, { left: string; right: string }> = {
  'guest-at-saklya': {
    left: 'campfire',
    right: 'samovar',
  },
  'bazaar-morning': {
    left: 'spice_fruit_bazaar',
    right: 'beehive_apiary',
  },
  'black-horse-pass': {
    left: 'mountain_horse',
    right: 'bridge',
  },
  'warm-tea-kind-heart': {
    left: 'snowy_pass_cairn',
    right: 'honey_tea_veranda',
  },
  'master-carpet-secrets': {
    left: 'carpet_loom',
    right: 'wool_dye_cauldrons',
  },
  'eagle-above-mountains': {
    left: 'eagle_nest',
    right: 'dagestan_tur_cliff',
  },
};

/**
 * Full-viewport atmospheric backdrop using the site's signature 3D floating-island
 * live dioramas (`StandaloneDiorama` from `/learn`) in the bottom-left and bottom-right
 * open screen margins, plus subtle painterly color temperature wash.
 */
export function StoryAmbientBackdrop({ slug, sceneImage }: StoryAmbientBackdropProps) {
  const pair = STORY_SIDE_DIORAMAS[slug] ?? {
    left: 'campfire',
    right: 'samovar',
  };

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
        className="h-full w-full scale-125 object-cover opacity-[0.10] blur-[72px] dark:opacity-[0.16]"
      />

      {/* Signature 3D animated site dioramas in bottom-left & bottom-right margins */}
      <div className="hidden lg:block">
        <div className="absolute bottom-20 left-4 xl:left-10 2xl:left-16">
          <StandaloneDiorama
            kind={pair.left}
            phase={0}
            className="h-40 w-40 xl:h-48 xl:w-48 drop-shadow-md"
          />
        </div>
        <div className="absolute bottom-20 right-4 xl:right-10 2xl:right-16">
          <StandaloneDiorama
            kind={pair.right}
            phase={2}
            className="h-40 w-40 xl:h-48 xl:w-48 drop-shadow-md"
          />
        </div>
      </div>

      {/* Story 4: Gentle multi-depth falling winter snowflakes in outer margins */}
      {slug === 'warm-tea-kind-heart' && (
        <div className="absolute inset-0">
          {[
            { left: '5%', delay: '0s', dur: '8.5s', size: 'h-2.5 w-2.5 blur-[0.5px]', drift: '28px' },
            { left: '13%', delay: '2.2s', dur: '10s', size: 'h-2 w-2', drift: '18px' },
            { left: '86%', delay: '1.1s', dur: '8.8s', size: 'h-2.5 w-2.5 blur-[0.5px]', drift: '-22px' },
            { left: '93%', delay: '3.4s', dur: '10.4s', size: 'h-2 w-2', drift: '-16px' },
          ].map((flake, idx) => (
            <span
              key={idx}
              className={`story-snow-fall absolute -top-5 rounded-full bg-sky-300/60 shadow-[0_0_8px_rgba(186,230,253,0.75)] dark:bg-white/65 ${flake.size}`}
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
    </div>
  );
}

/**
 * Large, pure-visual animated Nano Banana storybook scene window (zero text overlay).
 * Uses natural volumetric light blending (`mix-blend-screen`) and fine micro-particles
 * over the real painted artwork — no flat cartoon flame shapes.
 */
export function StorySceneStage({
  slug,
  sceneImage,
  progressRatio,
}: StorySceneStageProps) {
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

      {/* 1. ГОСТЬ В ДОМЕ — естественное объёмное свечение живого огня в очаге, тонкие искры и пар самовара */}
      {slug === 'guest-at-saklya' && (
        <>
          {/* Natural volumetric firelight aura over the real painted flames (no flat cartoon paths) */}
          <div
            className="story-fire-flicker pointer-events-none absolute rounded-full mix-blend-screen"
            style={{
              left: '10%',
              top: '42%',
              width: '23%',
              height: '46%',
              background:
                'radial-gradient(circle, rgba(255,214,120,0.58) 0%, rgba(255,122,26,0.28) 46%, rgba(249,115,22,0) 74%)',
            }}
          />
          {/* Fine micro-sparks rising naturally inside the stone chimney */}
          {[
            { left: '19.5%', top: '66%', delay: '0s', ex: '8px' },
            { left: '21%', top: '67%', delay: '0.7s', ex: '-6px' },
            { left: '22.2%', top: '65%', delay: '1.4s', ex: '10px' },
            { left: '20.2%', top: '64%', delay: '2.1s', ex: '-8px' },
          ].map((e, idx) => (
            <span
              key={idx}
              className="story-ember-rise pointer-events-none absolute h-1 w-1 rounded-full bg-amber-100 shadow-[0_0_6px_#F59E0B]"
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
          {/* Billowing white-cream steam plumes over brass samovar & armudu tea glass */}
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

      {/* 2. УТРО НА БАЗАРЕ — золотые утренние лучи солнца и плывущий горный туман */}
      {slug === 'bazaar-morning' && (
        <>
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
                    'linear-gradient(180deg, rgba(254,240,138,0.46) 0%, rgba(253,224,71,0.16) 55%, rgba(253,224,71,0) 100%)',
                } as React.CSSProperties
              }
            />
          ))}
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
        </>
      )}

      {/* 3. ГДЕ МОЙ КОНЬ — живое течение бирюзовой горной реки и облака над хребтом */}
      {slug === 'black-horse-pass' && (
        <>
          <div
            className="story-cloud-glide pointer-events-none absolute rounded-full bg-white/40 blur-[7px]"
            style={{ left: '44%', top: '10%', width: '32%', height: '14%' }}
          />
          {[
            { left: '56%', top: '62%', w: '18%', delay: '0s' },
            { left: '48%', top: '71%', w: '24%', delay: '0.9s' },
            { left: '62%', top: '78%', w: '26%', delay: '1.8s' },
            { left: '44%', top: '85%', w: '28%', delay: '2.6s' },
            { left: '68%', top: '89%', w: '22%', delay: '1.3s' },
          ].map((w, idx) => (
            <div
              key={idx}
              className="story-water-shimmer pointer-events-none absolute h-[3.5px] rounded-full bg-gradient-to-r from-transparent via-white/75 to-transparent blur-[0.5px]"
              style={{
                left: w.left,
                top: w.top,
                width: w.w,
                animationDelay: w.delay,
              }}
            />
          ))}
        </>
      )}

      {/* 4. ТЁПЛЫЙ ЧАЙ В ЗИМНИЙ ДЕНЬ — густой снегопад за окном, пар над чаем и свет фонаря */}
      {slug === 'warm-tea-kind-heart' && (
        <>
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

          <div
            className="story-fire-flicker pointer-events-none absolute rounded-full mix-blend-screen"
            style={{
              left: '63%',
              top: '46%',
              width: '18%',
              height: '38%',
              background:
                'radial-gradient(circle, rgba(253,224,71,0.56) 0%, rgba(245,158,11,0.24) 52%, rgba(245,158,11,0) 76%)',
            }}
          />
        </>
      )}

      {/* 5. КРАСИВЫЙ КОВЁР — объёмные солнечные лучи из окна мастерской и мелкие пылинки */}
      {slug === 'master-carpet-secrets' && (
        <>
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
                    'linear-gradient(180deg, rgba(254,243,199,0.48) 0%, rgba(251,191,36,0.20) 55%, rgba(251,191,36,0) 100%)',
                } as React.CSSProperties
              }
            />
          ))}
          {[
            { left: '18%', top: '38%', delay: '0s', mx: '14px', my: '-12px' },
            { left: '24%', top: '48%', delay: '0.9s', mx: '10px', my: '-16px' },
            { left: '30%', top: '58%', delay: '1.8s', mx: '16px', my: '-10px' },
            { left: '38%', top: '46%', delay: '2.7s', mx: '-8px', my: '-14px' },
            { left: '45%', top: '56%', delay: '1.3s', mx: '12px', my: '-14px' },
          ].map((m, idx) => (
            <span
              key={idx}
              className="story-mote-float pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-amber-100/90 shadow-[0_0_6px_#FCD34D]"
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

      {/* 6. ОРЁЛ В ГОРАХ — плывущие розово-золотые облака рассвета и туман в долине */}
      {slug === 'eagle-above-mountains' && (
        <>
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
                  'radial-gradient(circle, rgba(254,215,170,0.48) 0%, rgba(251,146,60,0.16) 52%, rgba(251,146,60,0) 75%)',
              } as React.CSSProperties
            }
          />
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
        </>
      )}

      {/* Subtle inner vignette border polish */}
      <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
    </div>
  );
}
