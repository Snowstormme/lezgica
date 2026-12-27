"use client";

import { useEffect, useId, useState } from "react";

/**
 * Lezgi Learn — learning-path 3D live dioramas (v4: Nano Banana 3D floating islands + live SVG/CSS FX).
 * Renders an SVG <g> placed at (x, y) inside the course-path <svg>.
 * Supports 44 unique photorealistic 3D Caucasian floating-island dioramas (zero repeats across all 11 units) + Shalbuzdag peak,
 * each animated with multi-layer live SVG/CSS flames, sparks, smoke, flags, waterfalls,
 * rising steam, weaving shuttles, hourglass sand, falling petals, buzzing bees, soaring eagles,
 * musical notes, butterflies, and glowing lanterns across Day & Night modes.
 */
export interface PathDecorItem {
  kind: string;
  x: number;
  y: number;
}

export type TimeOfDay = "day" | "night";

export const DAY_START = 7;
export const NIGHT_START = 19;

export function getTimeOfDay(date: Date = new Date()): TimeOfDay {
  const h = date.getHours();
  return h >= DAY_START && h < NIGHT_START ? "day" : "night";
}

export function useTimeOfDay(): TimeOfDay {
  const [time, setTime] = useState<TimeOfDay>("night");
  useEffect(() => {
    const update = () => setTime(getTimeOfDay());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

type SceneProps = { night: boolean };

const DIORAMA_ASSETS = new Set([
  "campfire",
  "watchtower",
  "bridge",
  "samovar",
  "carpet_loom",
  "cradle_hearth",
  "tandoor_bread",
  "sundial_clock",
  "pomegranate_tree",
  "hot_spring",
  "beehive_apiary",
  "eagle_nest",
  "lezginka_drum",
  "mountain_horse",
  "shepherd_flock",
  "lantern_gazebo",
  "stone_saklya_house",
  "pottery_wheel",
  "watermill",
  "abacus_scroll_desk",
  "four_seasons_tree",
  "wool_dye_cauldrons",
  "spice_fruit_bazaar",
  "crystal_geode_rock",
  "village_gate",
  "mountain_spring_fountain",
  "ancient_fortress_wall",
  "alpine_waterfall_lake",
  "afar_feast_table",
  "copper_ewers_hearth",
  "zurna_kamancheh_stage",
  "ancient_manuscript_lectern",
  "carved_stone_petroglyphs",
  "caravan_pack_mule",
  "wooden_ferry_boat",
  "snowy_pass_cairn",
  "blacksmith_anvil_forge",
  "silversmith_kubachi_bench",
  "woodcarver_workshop",
  "haystack_scythe_meadow",
  "herbal_apothecary_garden",
  "honey_tea_veranda",
  "mineral_salt_cave",
  "dagestan_tur_cliff",
]);

const SPARKLE =
  "M0 -2.6 C0.25 -0.8 0.8 -0.25 2.6 0 C0.8 0.25 0.25 0.8 0 2.6 C-0.25 0.8 -0.8 0.25 -2.6 0 C-0.8 -0.25 -0.25 -0.8 0 -2.6 Z";

const WISP = "M0 0 C-1.6 -2.4 1.6 -4.8 0 -7.2 C-1.6 -9.4 1.2 -11.4 0 -13.2";

function useUid(prefix: string) {
  return prefix + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

function sunRays(cx: number, cy: number, r1: number, rLong: number, rShort: number, count = 12) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const r2 = i % 2 ? rShort : rLong;
    return `M${(cx + Math.cos(a) * r1).toFixed(2)} ${(cy + Math.sin(a) * r1).toFixed(2)} L${(cx + Math.cos(a) * r2).toFixed(2)} ${(cy + Math.sin(a) * r2).toFixed(2)}`;
  }).join(" ");
}

export function StandaloneDiorama({
  kind,
  phase = 0,
  className,
}: {
  kind: string;
  phase?: 0 | 1 | 2 | 3;
  className?: string;
}) {
  const time = useTimeOfDay();
  const night = time === "night";
  const phaseCls = phase > 0 ? ` ld-phase-${phase}` : "";

  if (!DIORAMA_ASSETS.has(kind)) return null;

  return (
    <svg
      viewBox="-56 -58 112 112"
      className={className}
      data-time={night ? "night" : "day"}
      aria-hidden="true"
    >
      <g className="ld-scene" data-time={night ? "night" : "day"}>
        <ellipse
          cx="0"
          cy="42"
          rx="27"
          ry="4.8"
          fill="#020617"
          opacity={night ? 0.45 : 0.18}
          className={`ld-island-shadow${phaseCls}`}
        />
        <g className={`ld-island-float${phaseCls}`}>
          <image
            href={`/images/dioramas/${kind}.webp`}
            x={-46}
            y={-46}
            width={92}
            height={92}
            className={night ? "ld-diorama-img-night" : "ld-diorama-img-day"}
          />
          <DioramaLiveOverlay kind={kind} night={night} />
        </g>
      </g>
    </svg>
  );
}

export function PathDecor({ decor, time }: { decor: PathDecorItem; time?: TimeOfDay }) {
  const auto = useTimeOfDay();
  const night = (time ?? auto) === "night";
  const { kind, x, y } = decor;
  const phase = Math.abs(Math.round(x + y)) % 4;
  const phaseCls = phase > 0 ? ` ld-phase-${phase}` : "";
  const desktopSideCls = x < 168 ? "ld-desktop-left" : "ld-desktop-right";

  if (!DIORAMA_ASSETS.has(kind)) {
    return (
      <g
        transform={`translate(${x}, ${y}) scale(2)`}
        className="ld-scene"
        data-time={night ? "night" : "day"}
        aria-hidden="true"
      >
        <g className={desktopSideCls}>
          <ShalbuzdagVector night={night} />
        </g>
      </g>
    );
  }

  return (
    <g
      transform={`translate(${x}, ${y}) scale(1.5)`}
      className="ld-scene"
      data-time={night ? "night" : "day"}
      aria-hidden="true"
    >
      <g className={desktopSideCls}>
        {/* Ambient ground contact shadow breathing beneath the floating 3D island */}
        <ellipse
          cx="0"
          cy="42"
          rx="27"
          ry="4.8"
          fill="#020617"
          opacity={night ? 0.48 : 0.2}
          className={`ld-island-shadow${phaseCls}`}
        />

        <g className={`ld-island-float${phaseCls}`}>
          <image
            href={`/images/dioramas/${kind}.webp`}
            x={-46}
            y={-46}
            width={92}
            height={92}
            className={night ? "ld-diorama-img-night" : "ld-diorama-img-day"}
          />
          <DioramaLiveOverlay kind={kind} night={night} />
        </g>
      </g>
    </g>
  );
}

/* --------------------------------------------------- shared micro-elements */

function SkyStarsOrBirds({
  night,
  x,
  y,
}: {
  night: boolean;
  x: number;
  y: number;
}) {
  const bird = "M-2.3 0 Q-1.1 -1.4 0 0 Q1.1 -1.4 2.3 0";
  return night ? (
    <g transform={`translate(${x} ${y})`}>
      <g transform="scale(0.58)">
        <path d={SPARKLE} fill="#FFE58A" className="ld-twinkle-1" />
      </g>
      <g transform="translate(11 -4) scale(0.45)">
        <path d={SPARKLE} fill="#F8FAFC" className="ld-twinkle-2" />
      </g>
      <circle cx="6" cy="4" r="0.65" fill="#F8FAFC" className="ld-twinkle-3" />
    </g>
  ) : (
    <g transform={`translate(${x} ${y})`}>
      <g className="ld-birds">
        <path
          d={bird}
          stroke="#475569"
          strokeWidth="0.75"
          strokeLinecap="round"
          fill="none"
          className="ld-bird-1"
        />
        <g transform="translate(5 2.4) scale(0.75)">
          <path
            d={bird}
            stroke="#64748B"
            strokeWidth="0.8"
            strokeLinecap="round"
            fill="none"
            className="ld-bird-2"
          />
        </g>
      </g>
    </g>
  );
}

function SoaringEagle({ x, y, night }: { x: number; y: number; night: boolean }) {
  const wingFill = night ? "#CBD5E1" : "#5C4033";
  const wingTip = night ? "#94A3B8" : "#2F1E16";
  return (
    <g transform={`translate(${x} ${y}) scale(0.85)`}>
      <g className="ld-eagle">
        <g className="ld-wing-l">
          <path
            d="M0 0 C-2 -3 -6 -4 -10.5 -2.4 C-8 -1.9 -6.3 -1 -5.8 0.3 C-4.2 -0.5 -2 0 0 1 Z"
            fill={wingFill}
          />
          <path
            d="M-10.5 -2.4 C-9 -2 -8 -1.6 -7.4 -1 L-9.4 -1.3 Z"
            fill={wingTip}
          />
        </g>
        <g className="ld-wing-r">
          <path
            d="M0 0 C2 -3 6 -4 10.5 -2.4 C8 -1.9 6.3 -1 5.8 0.3 C4.2 -0.5 2 0 0 1 Z"
            fill={wingFill}
          />
          <path
            d="M10.5 -2.4 C9 -2 8 -1.6 7.4 -1 L9.4 -1.3 Z"
            fill={wingTip}
          />
        </g>
        <ellipse cx="0" cy="0.6" rx="1.2" ry="2.2" fill={wingFill} />
        <circle cx="0" cy="-1.6" r="0.95" fill="#FEF3C7" />
      </g>
    </g>
  );
}

function Butterfly({ x, y, delay = false }: { x: number; y: number; delay?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={delay ? "ld-butterfly ld-delay" : "ld-butterfly"}>
        <g className="ld-bwing">
          <path
            d="M0 0 C-1.3 -2.7 -3.7 -2.7 -3.4 -0.6 C-3.1 0.6 -1.4 0.6 0 0 Z"
            fill="#FFC800"
          />
          <path
            d="M0 0 C1.3 -2.7 3.7 -2.7 3.4 -0.6 C3.1 0.6 1.4 0.6 0 0 Z"
            fill="#FFC800"
          />
          <path
            d="M0 0 C-1 1.8 -2.6 2 -2.4 0.8 Z M0 0 C1 1.8 2.6 2 2.4 0.8 Z"
            fill="#F04E37"
          />
        </g>
        <ellipse cx="0" cy="0" rx="0.35" ry="1.3" fill="#1E293B" />
      </g>
    </g>
  );
}

function HoneyBee({
  x,
  y,
  cls,
}: {
  x: number;
  y: number;
  cls: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={cls}>
        <g className="ld-bee-wing">
          <ellipse cx="-0.4" cy="-1.3" rx="1.1" ry="0.7" fill="#F8FAFC" opacity="0.9" />
          <ellipse cx="0.6" cy="-1.2" rx="1.0" ry="0.65" fill="#E2E8F0" opacity="0.85" />
        </g>
        <ellipse cx="0" cy="0" rx="1.45" ry="0.95" fill="#FACC15" stroke="#451A03" strokeWidth="0.35" />
        <line x1="-0.3" y1="-0.85" x2="-0.3" y2="0.85" stroke="#451A03" strokeWidth="0.45" />
        <line x1="0.55" y1="-0.8" x2="0.55" y2="0.8" stroke="#451A03" strokeWidth="0.45" />
      </g>
    </g>
  );
}

/* ------------------------------------------- per-diorama live FX overlays */

function DioramaLiveOverlay({ kind, night }: { kind: string; night: boolean }) {
  const u = useUid("fx");
  const smokeCol = night ? "#94A3B8" : "#F8FAFC";
  const steamCol = night ? "#E2E8F0" : "#FFFFFF";

  switch (kind) {
    /* 1. CAMPFIRE: realistic pulsing firelight glow, rising glowing embers & gentle smoke over 3D fire */
    case "campfire":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-fg`}>
              <stop offset="0" stopColor="#FFE08A" stopOpacity={night ? 0.62 : 0.34} />
              <stop offset="0.45" stopColor="#FF7A1A" stopOpacity={night ? 0.32 : 0.14} />
              <stop offset="1" stopColor="#F04E37" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${u}-core`}>
              <stop offset="0" stopColor="#FFF7D6" stopOpacity={night ? 0.55 : 0.35} />
              <stop offset="0.55" stopColor="#FFA94D" stopOpacity={night ? 0.28 : 0.15} />
              <stop offset="1" stopColor="#FF6B2B" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Warm volumetric firelight aura pulsing organically over the real 3D flames */}
          <circle
            cx="0"
            cy="-11"
            r="22"
            fill={`url(#${u}-fg)`}
            style={{ mixBlendMode: "screen" }}
            className="ld-halo"
          />
          <ellipse
            cx="0"
            cy="-11"
            rx="8.5"
            ry="11"
            fill={`url(#${u}-core)`}
            style={{ mixBlendMode: "screen" }}
            className="ld-flicker"
          />
          {/* Rising glowing embers & sparks */}
          <circle cx="-2.8" cy="-17" r="0.95" fill="#FFE066" className="ld-spark-1" />
          <circle cx="3.1" cy="-18" r="0.8" fill="#FFF9DB" className="ld-spark-2" />
          <circle cx="0.3" cy="-21" r="0.75" fill="#FF922B" className="ld-spark-3" />
          <circle cx="-4.6" cy="-14" r="0.7" fill="#FFD43B" className="ld-spark-4" />
          <circle cx="4.4" cy="-15" r="0.85" fill="#FFA94D" className="ld-spark-5" />
          {/* Subtle campfire smoke wisps */}
          <circle cx="0" cy="-26" r="2.6" fill={smokeCol} opacity="0.28" className="ld-smoke-1" />
          <circle cx="1.6" cy="-27" r="2.2" fill={smokeCol} opacity="0.22" className="ld-smoke-2" />
        </>
      );

    /* 2. WATCHTOWER: waving crimson banner on battlements, chimney smoke, flickering windows */
    case "watchtower":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-wg`}>
              <stop offset="0" stopColor="#FFC800" stopOpacity="0.72" />
              <stop offset="1" stopColor="#FF8A1F" stopOpacity="0" />
            </radialGradient>
          </defs>
          <SkyStarsOrBirds night={night} x={14} y={-34} />
          {/* Flagpole & animated waving red banner on top of tower battlements (-17.4, -33.8) */}
          <line
            x1="-17.4"
            y1="-33.2"
            x2="-17.4"
            y2="-43.8"
            stroke="#CBD5E1"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <circle cx="-17.4" cy="-44.1" r="0.85" fill="#FACC15" />
          <path
            d="M-16.9 -43.6 C-13.8 -44.7 -10.8 -42.5 -7.2 -43.6 V-38.8 C-10.8 -37.7 -13.8 -39.8 -16.9 -38.8 Z"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="0.35"
            className="ld-flag"
          />
          {/* Rising smoke puffs from saklya stone chimney (19.4, -12.5) */}
          <circle cx="19.4" cy="-14.2" r="1.9" fill={smokeCol} className="ld-chimney-1" />
          <circle cx="20.1" cy="-14.6" r="1.7" fill={smokeCol} className="ld-chimney-2" />
          {/* Warm flickering candle light in saklya windows */}
          {night && (
            <>
              <circle cx="12.2" cy="1.4" r="6.5" fill={`url(#${u}-wg)`} className="ld-win-glow" />
              <circle cx="21.5" cy="-0.5" r="5.5" fill={`url(#${u}-wg)`} className="ld-win-glow ld-delay" />
            </>
          )}
        </>
      );

    /* 3. BRIDGE: soft waterfall mist, delicate water-surface specular glints & butterfly/fireflies */
    case "bridge":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-mist`}>
              <stop offset="0" stopColor="#F0F9FF" stopOpacity={night ? 0.34 : 0.52} />
              <stop offset="0.6" stopColor="#BAE6FD" stopOpacity={night ? 0.14 : 0.22} />
              <stop offset="1" stopColor="#BAE6FD" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Soft breathing waterfall mist at cascade base (zero hard stripes) */}
          <ellipse cx="19.5" cy="24.5" rx="9.5" ry="4.5" fill={`url(#${u}-mist)`} className="ld-foam" />
          {/* Delicate sunlight/moonlight shimmer glints on moving water */}
          <ellipse cx="8" cy="7.5" rx="1.5" ry="0.45" fill="#FFFFFF" opacity="0.75" className="ld-glint-1" />
          <ellipse cx="15" cy="14" rx="1.4" ry="0.45" fill="#FFFFFF" opacity="0.7" className="ld-glint-2" />
          <ellipse cx="19.5" cy="21" rx="1.2" ry="0.4" fill="#E0F2FE" opacity="0.7" className="ld-glint-1" />
          {night ? (
            <>
              <circle cx="-6" cy="-16" r="0.95" fill="#FDE047" className="ld-firefly-1" />
              <circle cx="9" cy="-19" r="0.8" fill="#FEF08A" className="ld-firefly-2" />
            </>
          ) : (
            <Butterfly x={7} y={-18} />
          )}
        </>
      );

    /* 4. SAMOVAR: rising aromatic steam from teapot & armudu glass, glowing coal base */
    case "samovar":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-sc`}>
              <stop offset="0" stopColor="#FF922B" stopOpacity={night ? 0.72 : 0.35} />
              <stop offset="1" stopColor="#F04E37" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Warm coal glow at samovar base */}
          <ellipse cx="-7.5" cy="4.5" rx="9" ry="4.5" fill={`url(#${u}-sc)`} className="ld-flicker" />
          {/* Steam rising from porcelain teapot (-8.6, -35.3) & spout (-13.2, -33.5) */}
          <g transform="translate(-13.2 -33.8)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.25" strokeLinecap="round" fill="none" className="ld-steam-1" />
          </g>
          <g transform="translate(-8.6 -36.5)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.05" strokeLinecap="round" fill="none" className="ld-steam-2" />
          </g>
          {/* Steam rising from hot armudu tea glass (6.8, -4.5) */}
          <g transform="translate(6.8 -4.8) scale(0.75)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.3" strokeLinecap="round" fill="none" className="ld-steam-3" />
          </g>
        </>
      );

    /* 5. CARPET LOOM: gliding wooden shuttle & shimmering golden Lezgi sumakh medallion threads */
    case "carpet_loom":
      return (
        <>
          {/* Gliding weaver shuttle across warp threads */}
          <g transform="translate(0.5 -18.5)">
            <g className="ld-shuttle">
              <ellipse cx="0" cy="0" rx="3.4" ry="1.05" fill="#F59E0B" stroke="#78350F" strokeWidth="0.45" />
              <line x1="-2.2" y1="0" x2="2.2" y2="0" stroke="#FEF3C7" strokeWidth="0.45" />
            </g>
          </g>
          {/* Shimmering golden threads on the woven Lezgi carpet medallion (0.9, -11.5) */}
          <g transform="translate(0.9 -11.5) scale(0.62)">
            <path d={SPARKLE} fill="#FDE047" className="ld-twinkle-1" />
          </g>
          <g transform="translate(-4.5 -7.5) scale(0.48)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-2" />
          </g>
          <g transform="translate(6.2 -14.8) scale(0.5)">
            <path d={SPARKLE} fill="#FACC15" className="ld-twinkle-3" />
          </g>
          <circle cx="-16" cy="-12" r="0.7" fill="#FDE68A" className="ld-firefly-1" />
        </>
      );

    /* 6. CRADLE & HEARTH: warm flickering hearth glow, tiny embers, pot steam & lullaby sparkles */
    case "cradle_hearth":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-hg`}>
              <stop offset="0" stopColor="#FFE08A" stopOpacity={night ? 0.68 : 0.36} />
              <stop offset="0.55" stopColor="#FF7A1A" stopOpacity={night ? 0.28 : 0.12} />
              <stop offset="1" stopColor="#F04E37" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Warm flickering stone hearth firelight under cauldron (13.9, -8.1) */}
          <circle
            cx="13.9"
            cy="-7.5"
            r="13.5"
            fill={`url(#${u}-hg)`}
            style={{ mixBlendMode: "screen" }}
            className="ld-flicker"
          />
          <circle cx="12.6" cy="-9.8" r="0.65" fill="#FFD43B" className="ld-spark-1" />
          <circle cx="15.2" cy="-10.2" r="0.6" fill="#FFA94D" className="ld-spark-2" />
          {/* Simmering cauldron steam */}
          <g transform="translate(13.6 -13.5) scale(0.62)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.7" className="ld-steam-1" />
          </g>
          {/* Gentle golden lullaby stars floating above carved cradle кьеб (-9, -3) */}
          <g transform="translate(-10 -8.5) scale(0.5)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-1" />
          </g>
          <g transform="translate(-4.5 -11.5) scale(0.42)">
            <path d={SPARKLE} fill="#FEF3C7" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 7. TANDOOR BREAD OVEN: flickering oven ember glow, dome smoke & warm steam off fresh хьаран фу */
    case "tandoor_bread":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-tg`}>
              <stop offset="0" stopColor="#FFD46B" stopOpacity={night ? 0.65 : 0.36} />
              <stop offset="0.55" stopColor="#FF7A1A" stopOpacity={night ? 0.28 : 0.14} />
              <stop offset="1" stopColor="#E03131" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Soft flickering tandoor arch firelight (0.8, -11.5) */}
          <circle
            cx="0.8"
            cy="-11.5"
            r="11.5"
            fill={`url(#${u}-tg)`}
            style={{ mixBlendMode: "screen" }}
            className="ld-flicker"
          />
          <circle cx="0.2" cy="-13.8" r="0.65" fill="#FFE066" className="ld-spark-1" />
          {/* Wood-oven smoke puffs from top clay vent (-4, -27.5) */}
          <circle cx="-4.2" cy="-27.8" r="2.2" fill={smokeCol} opacity="0.3" className="ld-chimney-1" />
          <circle cx="-3.4" cy="-28.4" r="1.9" fill={smokeCol} opacity="0.25" className="ld-chimney-2" />
          {/* Aromatic steam curling off freshly baked golden flatbreads (-9.6, 8.1) & (19, 4) */}
          <g transform="translate(-9.5 4.5) scale(0.68)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.7" className="ld-steam-1" />
          </g>
          <g transform="translate(-5.5 5.2) scale(0.58)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.65" className="ld-steam-2" />
          </g>
          <g transform="translate(19.5 1.5) scale(0.55)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.65" className="ld-steam-3" />
          </g>
        </>
      );

    /* 8. SUNDIAL & HOURGLASS: rotating golden sun-rays, trickling hourglass sand & time sparkles */
    case "sundial_clock":
      return (
        <>
          {/* Rotating celestial ring / sunbeams above stone sundial gnomon (2.7, -23) */}
          <g transform="translate(3 -24)">
            <g className="ld-rays">
              <path
                d={sunRays(0, 0, 5.5, 8.5, 6.8, 10)}
                stroke={night ? "#93C5FD" : "#FACC15"}
                strokeWidth="0.75"
                strokeLinecap="round"
                opacity={night ? 0.55 : 0.78}
              />
            </g>
          </g>
          {/* Trickling golden sand stream inside the glass hourglass (25.1, -4.7) */}
          <line
            x1="25.1"
            y1="-6.4"
            x2="25.1"
            y2="-1.6"
            stroke="#FDE047"
            strokeWidth="1.05"
            strokeLinecap="round"
            className="ld-sand-stream"
          />
          <g transform="translate(25.1 -4.7) scale(0.45)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-1" />
          </g>
          <g transform="translate(-14 -16) scale(0.52)">
            <path d={SPARKLE} fill="#FDE047" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 9. POMEGRANATE TREE: drifting coral petals, ruby fruit sparkles & mountain birds */
    case "pomegranate_tree":
      return (
        <>
          <SkyStarsOrBirds night={night} x={17} y={-32} />
          {/* Drifting coral-crimson pomegranate blossom petals */}
          <ellipse cx="-14" cy="-18" rx="1.5" ry="0.85" fill="#FB7185" className="ld-petal-1" />
          <ellipse cx="-4" cy="-21" rx="1.4" ry="0.8" fill="#F43F5E" className="ld-petal-2" />
          <ellipse cx="3" cy="-16" rx="1.35" ry="0.75" fill="#FDA4AF" className="ld-petal-3" />
          {/* Ruby jewel glints on ripe tree & basket pomegranates */}
          <g transform="translate(-15 -24) scale(0.5)">
            <path d={SPARKLE} fill="#FFE4E6" className="ld-twinkle-1" />
          </g>
          <g transform="translate(18 -5) scale(0.55)">
            <path d={SPARKLE} fill="#FECDD3" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 10. HOT SPRING: gentle turquoise pool shimmer, soft concentric ripples & warm mineral steam */
    case "hot_spring":
      return (
        <>
          {/* Soft concentric ripples on turquoise thermal pool (0.7, -6.0) */}
          <ellipse
            cx="0.7"
            cy="-5.8"
            rx="12.5"
            ry="5.2"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="0.65"
            opacity="0.55"
            className="ld-pool-ripple-1"
          />
          <ellipse
            cx="-1.5"
            cy="-6.5"
            rx="10"
            ry="4.2"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="0.55"
            opacity="0.5"
            className="ld-pool-ripple-2"
          />
          <ellipse cx="-12.5" cy="-9.5" rx="1.6" ry="0.6" fill="#FFFFFF" opacity="0.65" className="ld-glint-1" />
          <ellipse cx="4" cy="-5" rx="1.4" ry="0.5" fill="#E0F2FE" opacity="0.6" className="ld-glint-2" />
          {/* Warm rising mineral steam wisps */}
          <g transform="translate(-6 -11)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.7" className="ld-steam-1" />
          </g>
          <g transform="translate(3 -9.5)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.65" className="ld-steam-2" />
          </g>
          <g transform="translate(10 -11.5) scale(0.85)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.05" strokeLinecap="round" fill="none" opacity="0.6" className="ld-steam-3" />
          </g>
        </>
      );

    /* 11. BEEHIVE APIARY: 4 buzzing golden honeybees orbiting hives + glistening honey drop */
    case "beehive_apiary":
      return (
        <>
          <HoneyBee x={-16} y={-20} cls="ld-bee-1" />
          <HoneyBee x={8} y={-24} cls="ld-bee-2" />
          <HoneyBee x={-3} y={-10} cls="ld-bee-3" />
          <HoneyBee x={18} y={-12} cls="ld-bee-4" />
          {/* Glistening golden honey drip & sparkle on the clay honey pot (24.2, -0.1) */}
          <circle cx="19.5" cy="-1.2" r="0.85" fill="#FACC15" className="ld-drip" />
          <g transform="translate(24.5 -2.5) scale(0.5)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-1" />
          </g>
        </>
      );

    /* 12. EAGLE NEST: soaring mountain eagle circling overhead + drifting alpine cloud */
    case "eagle_nest":
      return (
        <>
          <SoaringEagle x={-18} y={-33} night={night} />
          <g className="ld-cloud-slow">
            <path
              d="M-34 -18 H-20 A3.2 3.2 0 0 0 -21 -24 A4.2 4.2 0 0 0 -29 -24.5 A3.2 3.2 0 0 0 -34 -18 Z"
              fill={night ? "#475569" : "#F8FAFC"}
              opacity={night ? 0.55 : 0.78}
            />
          </g>
          {night && (
            <g transform="translate(22 -34) scale(0.58)">
              <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-1" />
            </g>
          )}
        </>
      );

    /* 13. LEZGINKA DRUM & CHUNGUR: floating golden folk melody notes & rhythmic pulse */
    case "lezginka_drum":
      return (
        <>
          {/* Rhythmic sound-wave ring above далдам drumhead (-13.2, -18.3) */}
          <ellipse
            cx="-13.2"
            cy="-19"
            rx="8.5"
            ry="3.6"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="0.8"
            className="ld-ripple"
          />
          {/* Floating golden eighth & beamed musical notes */}
          <g transform="translate(-16 -25)" className="ld-note-1">
            <ellipse cx="0" cy="0" rx="1.6" ry="1.15" fill="#FACC15" transform="rotate(-18)" />
            <line x1="1.3" y1="0" x2="1.3" y2="-5.5" stroke="#FACC15" strokeWidth="0.85" />
            <path d="M1.3 -5.5 C3 -4.8 3.6 -3.5 3.1 -2.2" stroke="#FACC15" strokeWidth="0.85" fill="none" />
          </g>
          <g transform="translate(2 -26)" className="ld-note-2">
            <ellipse cx="-2.2" cy="0.6" rx="1.45" ry="1.05" fill="#FB923C" transform="rotate(-18 -2.2 0.6)" />
            <ellipse cx="2.2" cy="-0.4" rx="1.45" ry="1.05" fill="#FACC15" transform="rotate(-18 2.2 -0.4)" />
            <path d="M-0.9 0.5 V-4.8 L3.5 -5.8 V-0.5" stroke="#FACC15" strokeWidth="0.85" fill="none" />
          </g>
          <g transform="translate(-6 -31)" className="ld-note-3">
            <ellipse cx="0" cy="0" rx="1.45" ry="1.05" fill="#FDE047" transform="rotate(-18)" />
            <line x1="1.2" y1="0" x2="1.2" y2="-5" stroke="#FDE047" strokeWidth="0.8" />
          </g>
        </>
      );

    /* 14. MOUNTAIN HORSE: drifting alpine wind seeds, trail birds/stars & saddle brass glint */
    case "mountain_horse":
      return (
        <>
          <SkyStarsOrBirds night={night} x={-18} y={-33} />
          {/* Drifting mountain breeze pollen/seeds */}
          <circle cx="-16" cy="-6" r="0.85" fill="#FEF9C3" className="ld-breeze-1" />
          <circle cx="-8" cy="4" r="0.75" fill="#F8FAFC" className="ld-breeze-2" />
          <circle cx="-12" cy="-14" r="0.7" fill="#FEF08A" className="ld-breeze-3" />
          {/* Warm glint on ornate saddle & trail cairn */}
          <g transform="translate(9 -17) scale(0.46)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-1" />
          </g>
        </>
      );

    /* 15. SHEPHERD FLOCK: fluttering pasture butterflies (or fireflies) & soft alpine cloud */
    case "shepherd_flock":
      return (
        <>
          <g className="ld-cloud-slow">
            <path
              d="M-26 -27 H-12 A3 3 0 0 0 -13 -32.5 A4 4 0 0 0 -20.5 -33 A3 3 0 0 0 -26 -27 Z"
              fill={night ? "#475569" : "#FFFFFF"}
              opacity={night ? 0.55 : 0.82}
            />
          </g>
          {night ? (
            <>
              <circle cx="-8" cy="-14" r="0.9" fill="#FDE047" className="ld-firefly-1" />
              <circle cx="11" cy="-12" r="0.8" fill="#FEF08A" className="ld-firefly-2" />
              <g transform="translate(18 -31) scale(0.55)">
                <path d={SPARKLE} fill="#FFE58A" className="ld-twinkle-1" />
              </g>
            </>
          ) : (
            <>
              <Butterfly x={-6} y={-15} />
              <Butterfly x={13} y={-11} delay />
            </>
          )}
        </>
      );

    /* 16. LANTERN GAZEBO: breathing golden hanging-lantern glow, candle flicker & orbiting fireflies */
    case "lantern_gazebo":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-lg`}>
              <stop offset="0" stopColor="#FFE066" stopOpacity={night ? 0.92 : 0.55} />
              <stop offset="0.45" stopColor="#FF922B" stopOpacity={night ? 0.45 : 0.2} />
              <stop offset="1" stopColor="#FF922B" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Warm breathing lantern light centered on (-4.4, -18.0) */}
          <circle cx="-4.4" cy="-18.0" r="15" fill={`url(#${u}-lg)`} className="ld-lamp-glow" />
          <circle cx="-4.4" cy="-18.0" r="1.9" fill="#FFF9DB" className="ld-lamp" />
          {/* Orbiting moths / golden fireflies */}
          <circle cx="-11" cy="-16" r="0.85" fill="#FDE047" className="ld-firefly-1" />
          <circle cx="3" cy="-19" r="0.75" fill="#FEF08A" className="ld-firefly-2" />
          {night && (
            <g transform="translate(20 -33) scale(0.55)">
              <path d={SPARKLE} fill="#FFE58A" className="ld-twinkle-1" />
            </g>
          )}
        </>
      );

    /* 17. STONE SAKLYA HOUSE: chimney smoke puffs, glowing balcony & stone windows, sky birds/stars */
    case "stone_saklya_house":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-skw`}>
              <stop offset="0" stopColor="#FFD46B" stopOpacity={night ? 0.78 : 0.35} />
              <stop offset="1" stopColor="#FF8A1F" stopOpacity="0" />
            </radialGradient>
          </defs>
          <SkyStarsOrBirds night={night} x={18} y={-33} />
          <circle cx="-15.5" cy="-34.5" r="2.1" fill={smokeCol} opacity="0.34" className="ld-chimney-1" />
          <circle cx="-14.6" cy="-35.2" r="1.8" fill={smokeCol} opacity="0.28" className="ld-chimney-2" />
          <circle cx="-14" cy="-9.5" r="6.5" fill={`url(#${u}-skw)`} className="ld-win-glow" />
          <circle cx="5.5" cy="-10.5" r="6.5" fill={`url(#${u}-skw)`} className="ld-win-glow ld-delay" />
        </>
      );

    /* 18. POTTERY WHEEL: spinning wheel rim shimmer, painted Balkhar jug glints & clay dust motes */
    case "pottery_wheel":
      return (
        <>
          <ellipse
            cx="2"
            cy="-3.5"
            rx="8.5"
            ry="3.6"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="0.65"
            opacity="0.55"
            className="ld-pool-ripple-1"
          />
          <g transform="translate(2 -9) scale(0.5)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-1" />
          </g>
          <g transform="translate(-18 -6) scale(0.46)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-2" />
          </g>
          <g transform="translate(17 -18) scale(0.44)">
            <path d={SPARKLE} fill="#FFFBEB" className="ld-twinkle-3" />
          </g>
          <circle cx="-8" cy="-14" r="0.7" fill="#FEF3C7" className="ld-breeze-1" />
        </>
      );

    /* 19. WATERMILL: cascading stream mist, wheel splash glints & mountain birds/stars */
    case "watermill":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-wm`}>
              <stop offset="0" stopColor="#F0F9FF" stopOpacity={night ? 0.36 : 0.55} />
              <stop offset="1" stopColor="#BAE6FD" stopOpacity="0" />
            </radialGradient>
          </defs>
          <SkyStarsOrBirds night={night} x={17} y={-33} />
          <ellipse cx="-10" cy="6" rx="7.5" ry="4" fill={`url(#${u}-wm)`} className="ld-foam" />
          <ellipse cx="13.5" cy="22" rx="8.5" ry="4.5" fill={`url(#${u}-wm)`} className="ld-foam ld-delay" />
          <ellipse cx="-4" cy="9.5" rx="1.5" ry="0.5" fill="#FFFFFF" opacity="0.75" className="ld-glint-1" />
          <ellipse cx="7" cy="14.5" rx="1.4" ry="0.45" fill="#E0F2FE" opacity="0.72" className="ld-glint-2" />
          <ellipse cx="13.5" cy="25" rx="1.2" ry="0.45" fill="#FFFFFF" opacity="0.7" className="ld-glint-3" />
        </>
      );

    /* 20. ABACUS & SCROLL DESK: warm scholar glow, inkwell/quill & abacus sparkles */
    case "abacus_scroll_desk":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-asd`}>
              <stop offset="0" stopColor="#FDE68A" stopOpacity={night ? 0.5 : 0.24} />
              <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="4" cy="-8" r="15" fill={`url(#${u}-asd)`} className="ld-halo" />
          <g transform="translate(2.5 -23) scale(0.5)">
            <path d={SPARKLE} fill="#FDE047" className="ld-twinkle-1" />
          </g>
          <g transform="translate(13.5 -15) scale(0.48)">
            <path d={SPARKLE} fill="#FEF9C3" className="ld-twinkle-2" />
          </g>
          <g transform="translate(-4 -9) scale(0.44)">
            <path d={SPARKLE} fill="#FACC15" className="ld-twinkle-3" />
          </g>
          <circle cx="-12" cy="-16" r="0.75" fill="#FEF08A" className="ld-firefly-1" />
        </>
      );

    /* 21. FOUR SEASONS TREE: drifting pink spring petals on left & golden autumn leaves on right */
    case "four_seasons_tree":
      return (
        <>
          <SkyStarsOrBirds night={night} x={18} y={-34} />
          <ellipse cx="-15" cy="-16" rx="1.45" ry="0.85" fill="#FDA4AF" className="ld-petal-1" />
          <ellipse cx="-7" cy="-20" rx="1.35" ry="0.78" fill="#F472B6" className="ld-petal-3" />
          <ellipse cx="11" cy="-15" rx="1.6" ry="0.9" fill="#F59E0B" className="ld-petal-2" />
          <ellipse cx="16" cy="-19" rx="1.45" ry="0.82" fill="#FBBF24" className="ld-petal-1" />
          <g transform="translate(-14 -26) scale(0.48)">
            <path d={SPARKLE} fill="#FFE4E6" className="ld-twinkle-1" />
          </g>
          <g transform="translate(13 -25) scale(0.48)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 22. WOOL DYE CAULDRONS: flickering hearth fires under 3 copper vats & rising dye steam */
    case "wool_dye_cauldrons":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-wdc`}>
              <stop offset="0" stopColor="#FFA94D" stopOpacity={night ? 0.68 : 0.35} />
              <stop offset="1" stopColor="#F04E37" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="-18" cy="3" r="8" fill={`url(#${u}-wdc)`} className="ld-flicker" />
          <circle cx="11" cy="7" r="8.5" fill={`url(#${u}-wdc)`} className="ld-flicker ld-delay" />
          <g transform="translate(-18 -7) scale(0.7)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.7" className="ld-steam-1" />
          </g>
          <g transform="translate(-6 -15) scale(0.68)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.65" className="ld-steam-2" />
          </g>
          <g transform="translate(11 -3) scale(0.7)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.7" className="ld-steam-3" />
          </g>
          <g transform="translate(16 -19) scale(0.48)">
            <path d={SPARKLE} fill="#FDE047" className="ld-twinkle-1" />
          </g>
        </>
      );

    /* 23. SPICE & FRUIT BAZAAR: aromatic spice wisps, warm stall glow & saffron/persimmon sparkles */
    case "spice_fruit_bazaar":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-sfb`}>
              <stop offset="0" stopColor="#FDE047" stopOpacity={night ? 0.48 : 0.22} />
              <stop offset="1" stopColor="#FB923C" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="-7" cy="-6" r="14" fill={`url(#${u}-sfb)`} className="ld-halo" />
          <g transform="translate(-7 -2) scale(0.55)">
            <path d={WISP} stroke="#FEF08A" strokeWidth="1.05" strokeLinecap="round" fill="none" opacity="0.55" className="ld-steam-1" />
          </g>
          <g transform="translate(-11 -1) scale(0.46)">
            <path d={SPARKLE} fill="#FACC15" className="ld-twinkle-1" />
          </g>
          <g transform="translate(19 2) scale(0.5)">
            <path d={SPARKLE} fill="#FED7AA" className="ld-twinkle-2" />
          </g>
          {night ? (
            <circle cx="8" cy="-14" r="0.8" fill="#FDE047" className="ld-firefly-1" />
          ) : (
            <HoneyBee x={16} y={-5} cls="ld-bee-2" />
          )}
        </>
      );

    /* 24. CRYSTAL GEODE ROCK: breathing amethyst-violet crystal aura & twinkling facet glints */
    case "crystal_geode_rock":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-cgr`}>
              <stop offset="0" stopColor="#E9D5FF" stopOpacity={night ? 0.65 : 0.36} />
              <stop offset="0.55" stopColor="#A855F7" stopOpacity={night ? 0.32 : 0.16} />
              <stop offset="1" stopColor="#7E22CE" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="-1" cy="-2" r="17" fill={`url(#${u}-cgr)`} style={{ mixBlendMode: "screen" }} className="ld-halo" />
          <g transform="translate(2 -12) scale(0.58)">
            <path d={SPARKLE} fill="#FAF5FF" className="ld-twinkle-1" />
          </g>
          <g transform="translate(-7 3) scale(0.52)">
            <path d={SPARKLE} fill="#E9D5FF" className="ld-twinkle-2" />
          </g>
          <g transform="translate(4 -2) scale(0.62)">
            <path d={SPARKLE} fill="#FFFFFF" className="ld-twinkle-3" />
          </g>
          <circle cx="-10" cy="-7" r="0.75" fill="#F3E8FF" className="ld-firefly-1" />
        </>
      );

    /* 25. VILLAGE GATE: warm brass gate-lantern glow, iron knocker glint & mountain birds/stars */
    case "village_gate":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-vgl`}>
              <stop offset="0" stopColor="#FFE066" stopOpacity={night ? 0.92 : 0.5} />
              <stop offset="0.5" stopColor="#FF922B" stopOpacity={night ? 0.42 : 0.18} />
              <stop offset="1" stopColor="#FF922B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <SkyStarsOrBirds night={night} x={-17} y={-33} />
          <circle cx="10.5" cy="-14.5" r="12" fill={`url(#${u}-vgl)`} className="ld-lamp-glow" />
          <circle cx="10.5" cy="-14.5" r="1.6" fill="#FFF9DB" className="ld-lamp" />
          <g transform="translate(-2 -11) scale(0.44)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-2" />
          </g>
          <circle cx="6" cy="-17" r="0.75" fill="#FEF08A" className="ld-firefly-2" />
        </>
      );

    /* 26. MOUNTAIN SPRING FOUNTAIN (BULAKH): pouring water glints, basin ripples & copper kvar sparkle */
    case "mountain_spring_fountain":
      return (
        <>
          <line
            x1="-1.5"
            y1="-9.5"
            x2="-1.5"
            y2="-2.5"
            stroke="#E0F2FE"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="ld-sand-stream"
          />
          <ellipse
            cx="-1.8"
            cy="-1.5"
            rx="7.5"
            ry="3"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="0.65"
            className="ld-pool-ripple-1"
          />
          <ellipse
            cx="-1.8"
            cy="-1.5"
            rx="5.2"
            ry="2.1"
            fill="none"
            stroke="#F0F9FF"
            strokeWidth="0.55"
            className="ld-pool-ripple-2"
          />
          <g transform="translate(10.5 4.5) scale(0.5)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-1" />
          </g>
          {!night && <Butterfly x={-14} y={-12} />}
        </>
      );

    /* 27. ANCIENT FORTRESS WALL: waving Naryn-Kala citadel banner, birds/stars & night torchlight */
    case "ancient_fortress_wall":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-afw`}>
              <stop offset="0" stopColor="#FFD43B" stopOpacity="0.7" />
              <stop offset="1" stopColor="#FF7A1A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <SkyStarsOrBirds night={night} x={-15} y={-32} />
          <line x1="14.5" y1="-32" x2="14.5" y2="-41.5" stroke="#E2E8F0" strokeWidth="0.95" strokeLinecap="round" />
          <circle cx="14.5" cy="-41.8" r="0.8" fill="#FACC15" />
          <path
            d="M15 -41.3 C17.8 -42.3 20.5 -40.3 23.5 -41.3 V-37 C20.5 -36 17.8 -38 15 -37 Z"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="0.32"
            className="ld-flag"
          />
          {night && (
            <>
              <circle cx="-3" cy="-5" r="7" fill={`url(#${u}-afw)`} className="ld-win-glow" />
              <circle cx="15" cy="-16" r="6" fill={`url(#${u}-afw)`} className="ld-win-glow ld-delay" />
            </>
          )}
        </>
      );

    /* 28. ALPINE WATERFALL LAKE: cascading waterfall mist, emerald tarn ripples & butterfly/fireflies */
    case "alpine_waterfall_lake":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-awl`}>
              <stop offset="0" stopColor="#F0F9FF" stopOpacity={night ? 0.38 : 0.58} />
              <stop offset="1" stopColor="#7DD3FC" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="9.5" cy="-4" rx="7.5" ry="4" fill={`url(#${u}-awl)`} className="ld-foam" />
          <ellipse
            cx="-3"
            cy="2.5"
            rx="10.5"
            ry="4.5"
            fill="none"
            stroke="#A5F3FC"
            strokeWidth="0.65"
            className="ld-pool-ripple-1"
          />
          <ellipse
            cx="-1"
            cy="1.5"
            rx="7.5"
            ry="3.2"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="0.55"
            className="ld-pool-ripple-2"
          />
          <ellipse cx="9.5" cy="-9" rx="1.2" ry="0.45" fill="#FFFFFF" opacity="0.75" className="ld-glint-1" />
          {night ? (
            <circle cx="-11" cy="-10" r="0.85" fill="#FDE047" className="ld-firefly-1" />
          ) : (
            <Butterfly x={-12} y={-12} />
          )}
        </>
      );

    /* 29. AFAR FEAST TABLE: rising hot steam off stacked Lezgi afars & golden hospitality sparkles */
    case "afar_feast_table":
      return (
        <>
          <g transform="translate(-8.5 -12) scale(0.75)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.75" className="ld-steam-1" />
          </g>
          <g transform="translate(-4 -11) scale(0.68)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.7" className="ld-steam-2" />
          </g>
          <g transform="translate(2 -9) scale(0.6)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.65" className="ld-steam-3" />
          </g>
          <g transform="translate(5 -22) scale(0.48)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-1" />
          </g>
          <g transform="translate(-14 3) scale(0.46)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 30. COPPER EWERS & HEARTH: tripod firelight, rising sparks, kettle steam & hammered copper glints */
    case "copper_ewers_hearth":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-ceh`}>
              <stop offset="0" stopColor="#FFE08A" stopOpacity={night ? 0.68 : 0.36} />
              <stop offset="0.55" stopColor="#FF7A1A" stopOpacity={night ? 0.28 : 0.14} />
              <stop offset="1" stopColor="#F04E37" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="-1" cy="-2" r="13" fill={`url(#${u}-ceh)`} style={{ mixBlendMode: "screen" }} className="ld-flicker" />
          <circle cx="-2.5" cy="-5" r="0.75" fill="#FFE066" className="ld-spark-1" />
          <circle cx="1.5" cy="-5.5" r="0.7" fill="#FFA94D" className="ld-spark-2" />
          <g transform="translate(-1 -14) scale(0.72)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.72" className="ld-steam-1" />
          </g>
          <g transform="translate(15 -14) scale(0.5)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-1" />
          </g>
          <g transform="translate(-17 -10) scale(0.48)">
            <path d={SPARKLE} fill="#FEF3C7" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 31. ZURNA & KAMANCHEH STAGE: rhythmic sound ripple & floating golden Caucasian melody notes */
    case "zurna_kamancheh_stage":
      return (
        <>
          <ellipse
            cx="2"
            cy="-7"
            rx="9"
            ry="3.8"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="0.75"
            className="ld-ripple"
          />
          <g transform="translate(-10 -14)" className="ld-note-1">
            <ellipse cx="0" cy="0" rx="1.55" ry="1.1" fill="#FACC15" transform="rotate(-18)" />
            <line x1="1.25" y1="0" x2="1.25" y2="-5.2" stroke="#FACC15" strokeWidth="0.85" />
            <path d="M1.25 -5.2 C2.8 -4.5 3.4 -3.3 2.9 -2" stroke="#FACC15" strokeWidth="0.85" fill="none" />
          </g>
          <g transform="translate(6 -22)" className="ld-note-2">
            <ellipse cx="-2" cy="0.5" rx="1.4" ry="1" fill="#FB923C" transform="rotate(-18 -2 0.5)" />
            <ellipse cx="2" cy="-0.4" rx="1.4" ry="1" fill="#FACC15" transform="rotate(-18 2 -0.4)" />
            <path d="M-0.8 0.4 V-4.6 L3.2 -5.5 V-0.5" stroke="#FACC15" strokeWidth="0.85" fill="none" />
          </g>
          <g transform="translate(-2 -24)" className="ld-note-3">
            <ellipse cx="0" cy="0" rx="1.4" ry="1" fill="#FDE047" transform="rotate(-18)" />
            <line x1="1.15" y1="0" x2="1.15" y2="-4.8" stroke="#FDE047" strokeWidth="0.8" />
          </g>
        </>
      );

    /* 32. ANCIENT MANUSCRIPT LECTERN: breathing brass oil-lamp flame & floating golden wisdom sparkles */
    case "ancient_manuscript_lectern":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-aml`}>
              <stop offset="0" stopColor="#FFE066" stopOpacity={night ? 0.9 : 0.52} />
              <stop offset="0.5" stopColor="#FF922B" stopOpacity={night ? 0.4 : 0.18} />
              <stop offset="1" stopColor="#FF922B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="17" cy="-14" r="13" fill={`url(#${u}-aml)`} className="ld-lamp-glow" />
          <circle cx="17" cy="-14" r="1.7" fill="#FFF9DB" className="ld-lamp" />
          <g transform="translate(-3 -16) scale(0.55)">
            <path d={SPARKLE} fill="#FDE047" className="ld-twinkle-1" />
          </g>
          <g transform="translate(4 -21) scale(0.46)">
            <path d={SPARKLE} fill="#FEF9C3" className="ld-twinkle-2" />
          </g>
          <g transform="translate(-9 -12) scale(0.44)">
            <path d={SPARKLE} fill="#FACC15" className="ld-twinkle-3" />
          </g>
        </>
      );

    /* 33. CARVED STONE PETROGLYPHS: glowing solar-rosette aura, rune sparkles & fireflies */
    case "carved_stone_petroglyphs":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-csp`}>
              <stop offset="0" stopColor="#FDE68A" stopOpacity={night ? 0.48 : 0.22} />
              <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="-6" cy="-16" r="13" fill={`url(#${u}-csp)`} className="ld-halo" />
          <g transform="translate(-6 -18) scale(0.52)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-1" />
          </g>
          <g transform="translate(9 -13) scale(0.46)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-2" />
          </g>
          <circle cx="-14" cy="-6" r="0.8" fill="#FDE047" className="ld-firefly-1" />
          <circle cx="12" cy="-5" r="0.75" fill="#FEF08A" className="ld-firefly-2" />
        </>
      );

    /* 34. CARAVAN TRAIL & SIGNPOST: glowing brass trail lantern, mountain breeze seeds & birds/stars */
    case "caravan_pack_mule":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-cpm`}>
              <stop offset="0" stopColor="#FFE066" stopOpacity={night ? 0.9 : 0.5} />
              <stop offset="1" stopColor="#FF922B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <SkyStarsOrBirds night={night} x={-16} y={-31} />
          <circle cx="10.5" cy="4" r="10.5" fill={`url(#${u}-cpm)`} className="ld-lamp-glow" />
          <circle cx="10.5" cy="4" r="1.4" fill="#FFF9DB" className="ld-lamp" />
          <circle cx="-12" cy="-6" r="0.8" fill="#FEF9C3" className="ld-breeze-1" />
          <circle cx="-2" cy="-12" r="0.7" fill="#F8FAFC" className="ld-breeze-2" />
        </>
      );

    /* 35. WOODEN FERRY BOAT: river ripples around moored rowboat, water glints & butterfly/fireflies */
    case "wooden_ferry_boat":
      return (
        <>
          <ellipse
            cx="-1"
            cy="3.5"
            rx="11"
            ry="4.5"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="0.65"
            className="ld-pool-ripple-1"
          />
          <ellipse
            cx="-3"
            cy="5.5"
            rx="8"
            ry="3.2"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="0.55"
            className="ld-pool-ripple-2"
          />
          <ellipse cx="-12" cy="1" rx="1.5" ry="0.45" fill="#FFFFFF" opacity="0.75" className="ld-glint-1" />
          <ellipse cx="6" cy="9" rx="1.4" ry="0.45" fill="#E0F2FE" opacity="0.7" className="ld-glint-2" />
          {night ? (
            <circle cx="8" cy="-10" r="0.8" fill="#FDE047" className="ld-firefly-1" />
          ) : (
            <Butterfly x={9} y={-11} />
          )}
        </>
      );

    /* 36. SNOWY PASS CAIRN: fluttering red pass ribbon, drifting snow crystals & ice glints */
    case "snowy_pass_cairn":
      return (
        <>
          <path
            d="M-5 -21 C-8 -22 -10.5 -20.5 -13 -21.5 V-19.2 C-10.5 -18.2 -8 -19.8 -5 -18.8 Z"
            fill="#EF4444"
            className="ld-flag"
          />
          <circle cx="-14" cy="-22" r="1.05" fill="#F8FAFC" className="ld-petal-1" />
          <circle cx="4" cy="-25" r="0.95" fill="#E0F2FE" className="ld-petal-2" />
          <circle cx="13" cy="-19" r="0.9" fill="#FFFFFF" className="ld-petal-3" />
          <g transform="translate(-2 -31) scale(0.5)">
            <path d={SPARKLE} fill="#E0F2FE" className="ld-twinkle-1" />
          </g>
          <g transform="translate(11 4) scale(0.46)">
            <path d={SPARKLE} fill="#FFFFFF" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 37. BLACKSMITH ANVIL & FORGE: roaring coal-forge firelight, flying sparks & chimney smoke */
    case "blacksmith_anvil_forge":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-baf`}>
              <stop offset="0" stopColor="#FFE066" stopOpacity={night ? 0.78 : 0.45} />
              <stop offset="0.5" stopColor="#FF6B2B" stopOpacity={night ? 0.36 : 0.18} />
              <stop offset="1" stopColor="#E03131" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="-12.5" cy="-10" r="14" fill={`url(#${u}-baf)`} style={{ mixBlendMode: "screen" }} className="ld-flicker" />
          <circle cx="-13" cy="-12" r="0.85" fill="#FFE066" className="ld-spark-1" />
          <circle cx="-10.5" cy="-11.5" r="0.75" fill="#FFA94D" className="ld-spark-2" />
          <circle cx="5" cy="1" r="0.75" fill="#FFD43B" className="ld-spark-3" />
          <circle cx="7" cy="0.5" r="0.65" fill="#FFF9DB" className="ld-spark-5" />
          <circle cx="-12.5" cy="-31.5" r="2.1" fill={smokeCol} opacity="0.34" className="ld-chimney-1" />
          <circle cx="-11.5" cy="-32.2" r="1.8" fill={smokeCol} opacity="0.26" className="ld-chimney-2" />
        </>
      );

    /* 38. SILVERSMITH KUBACHI BENCH: crisp niello-silver dagger & filigree jewel glints */
    case "silversmith_kubachi_bench":
      return (
        <>
          <g transform="translate(-4 -8) scale(0.58)">
            <path d={SPARKLE} fill="#F8FAFC" className="ld-twinkle-1" />
          </g>
          <g transform="translate(3 -11) scale(0.5)">
            <path d={SPARKLE} fill="#E0F2FE" className="ld-twinkle-2" />
          </g>
          <g transform="translate(7 -5) scale(0.48)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-3" />
          </g>
          <g transform="translate(-9 -4) scale(0.44)">
            <path d={SPARKLE} fill="#FFFFFF" className="ld-twinkle-2" />
          </g>
          {night && <circle cx="0" cy="-16" r="0.75" fill="#FEF08A" className="ld-firefly-1" />}
        </>
      );

    /* 39. WOODCARVER WORKSHOP: drifting golden walnut shavings, chisel glints & sky birds/stars */
    case "woodcarver_workshop":
      return (
        <>
          <SkyStarsOrBirds night={night} x={15} y={-32} />
          <circle cx="-6" cy="-4" r="0.8" fill="#FDE68A" className="ld-breeze-1" />
          <circle cx="6" cy="-2" r="0.75" fill="#FEF3C7" className="ld-breeze-2" />
          <g transform="translate(-10.5 -24) scale(0.48)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-1" />
          </g>
          <g transform="translate(11 -7) scale(0.46)">
            <path d={SPARKLE} fill="#F8FAFC" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 40. HAYSTACK & SCYTHE MEADOW: fluttering pasture butterflies/fireflies, hay pollen & alpine cloud */
    case "haystack_scythe_meadow":
      return (
        <>
          <g className="ld-cloud-slow">
            <path
              d="M-25 -28 H-11 A3 3 0 0 0 -12 -33.5 A4 4 0 0 0 -19.5 -34 A3 3 0 0 0 -25 -28 Z"
              fill={night ? "#475569" : "#FFFFFF"}
              opacity={night ? 0.55 : 0.82}
            />
          </g>
          <circle cx="-12" cy="-6" r="0.75" fill="#FEF08A" className="ld-breeze-1" />
          {night ? (
            <>
              <circle cx="-6" cy="-14" r="0.85" fill="#FDE047" className="ld-firefly-1" />
              <circle cx="12" cy="-8" r="0.8" fill="#FEF08A" className="ld-firefly-2" />
            </>
          ) : (
            <>
              <Butterfly x={-14} y={-14} />
              <Butterfly x={12} y={-10} delay />
            </>
          )}
        </>
      );

    /* 41. HERBAL APOTHECARY GARDEN: buzzing honeybees over wild thyme, butterfly & mortar sparkles */
    case "herbal_apothecary_garden":
      return (
        <>
          <HoneyBee x={-21} y={-8} cls="ld-bee-1" />
          <HoneyBee x={5} y={2} cls="ld-bee-3" />
          <g transform="translate(-12.5 -16) scale(0.48)">
            <path d={SPARKLE} fill="#E9D5FF" className="ld-twinkle-1" />
          </g>
          {night ? (
            <circle cx="10" cy="-14" r="0.8" fill="#FDE047" className="ld-firefly-1" />
          ) : (
            <Butterfly x={-2} y={-18} />
          )}
        </>
      );

    /* 42. HONEY & TEA VERANDA: rising herbal teapot steam, glistening honey drop & visiting bee */
    case "honey_tea_veranda":
      return (
        <>
          <g transform="translate(8.5 -13) scale(0.75)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.75" className="ld-steam-1" />
          </g>
          <g transform="translate(11 -12) scale(0.62)">
            <path d={WISP} stroke={steamCol} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.68" className="ld-steam-2" />
          </g>
          <HoneyBee x={-6} y={-9} cls="ld-bee-2" />
          <g transform="translate(-3 -5) scale(0.5)">
            <path d={SPARKLE} fill="#FEF08A" className="ld-twinkle-1" />
          </g>
        </>
      );

    /* 43. MINERAL SALT CAVE: warm breathing rose-amber salt crystal glow & turquoise pool ripples */
    case "mineral_salt_cave":
      return (
        <>
          <defs>
            <radialGradient id={`${u}-msc`}>
              <stop offset="0" stopColor="#FED7AA" stopOpacity={night ? 0.72 : 0.42} />
              <stop offset="0.55" stopColor="#FB7185" stopOpacity={night ? 0.34 : 0.16} />
              <stop offset="1" stopColor="#E11D48" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="0" cy="-5.5" r="15" fill={`url(#${u}-msc)`} style={{ mixBlendMode: "screen" }} className="ld-halo" />
          <ellipse
            cx="-2.5"
            cy="9.5"
            rx="8"
            ry="3.2"
            fill="none"
            stroke="#A5F3FC"
            strokeWidth="0.6"
            className="ld-pool-ripple-1"
          />
          <g transform="translate(-7 -6) scale(0.48)">
            <path d={SPARKLE} fill="#FFF1F2" className="ld-twinkle-1" />
          </g>
          <g transform="translate(6 -5) scale(0.46)">
            <path d={SPARKLE} fill="#FFEDD5" className="ld-twinkle-2" />
          </g>
        </>
      );

    /* 44. DAGESTAN TUR CLIFF: soaring mountain eagle overhead, alpine cloud & wind motes */
    case "dagestan_tur_cliff":
      return (
        <>
          <SoaringEagle x={-16} y={-32} night={night} />
          <g className="ld-cloud-slow">
            <path
              d="M-32 -18 H-18 A3.2 3.2 0 0 0 -19 -24 A4.2 4.2 0 0 0 -27 -24.5 A3.2 3.2 0 0 0 -32 -18 Z"
              fill={night ? "#475569" : "#F8FAFC"}
              opacity={night ? 0.55 : 0.78}
            />
          </g>
          <circle cx="-6" cy="-8" r="0.75" fill="#FEF9C3" className="ld-breeze-1" />
          <g transform="translate(17 -26) scale(0.46)">
            <path d={SPARKLE} fill="#FDE68A" className="ld-twinkle-1" />
          </g>
        </>
      );

    default:
      return null;
  }
}

/* ------------------------------------------- fallback Shalbuzdag peak scene */

function ShalbuzdagVector({ night }: SceneProps) {
  const u = useUid("mt");
  const rays = sunRays(11, -15, 9, 12.4, 10.8);
  return (
    <>
      <defs>
        <radialGradient id={`${u}-glow`}>
          <stop offset="0" stopColor="#FFD27A" stopOpacity="0.9" />
          <stop offset="0.4" stopColor="#F04E37" stopOpacity="0.35" />
          <stop offset="1" stopColor="#F04E37" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${u}-lit`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#3A4F80" : "#5D7AB8"} />
          <stop offset="1" stopColor={night ? "#1B2849" : "#2C3F6E"} />
        </linearGradient>
        <linearGradient id={`${u}-dark`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#1B2849" : "#2C3F6E"} />
          <stop offset="1" stopColor={night ? "#0B1328" : "#16223F"} />
        </linearGradient>
        <linearGradient id={`${u}-snow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#E6ECF8" : "#FFFFFF"} />
          <stop offset="1" stopColor={night ? "#A8B8D8" : "#DCE4F2"} />
        </linearGradient>
      </defs>

      {!night && (
        <>
          <circle cx="11" cy="-15" r="14" fill={`url(#${u}-glow)`} className="ld-sun-glow" />
          <g className="ld-rays">
            <path d={rays} stroke="#FFD27A" strokeWidth="0.9" strokeLinecap="round" opacity="0.75" />
          </g>
          <circle cx="11" cy="-15" r="6.4" fill="#FFC800" />
        </>
      )}

      <ellipse cx="0" cy="19" rx="30" ry="2.6" fill="#000" opacity="0.28" />
      <polygon points="-29,18 -7,-17 15,18" fill={`url(#${u}-dark)`} stroke="#0E1730" strokeWidth="0.8" strokeLinejoin="round" />
      <polygon points="-7,-17 15,18 -1,18 -3.5,7 -6,-1" fill={`url(#${u}-lit)`} />
      <polygon points="-7,-17 -13.6,-6.5 -10.5,-7.8 -8.5,-4.5 -6,-7.6 -3,-5 -0.7,-7" fill={`url(#${u}-snow)`} />
      <polygon points="2,18 16,-4 30,18" fill={`url(#${u}-dark)`} stroke="#0B132B" strokeWidth="0.8" strokeLinejoin="round" />
      <polygon points="16,-4 30,18 20,18 18,8" fill={`url(#${u}-lit)`} opacity="0.85" />
      <polygon points="16,-4 11.5,3 13.5,2 15,4.5 17,2 18.8,3.6 20.5,3" fill={`url(#${u}-snow)`} />
      <SoaringEagle x={-13} y={-24} night={night} />
    </>
  );
}
