import { ArrowRight, Globe, Home, Map, Settings, Sparkles, Star } from 'lucide-react';
import { HERO_BACKDROP_IMAGE } from '../game/catalog';
import { formatStr, getT } from '../game/i18n';
import { Language } from '../game/types';

interface TitleScreenProps {
  lang: Language;
  hasProgress: boolean;
  totalStars: number;
  maxStars: number;
  currentHouseName: string;
  currentRoomName: string;
  currentHouseFurnished: number;
  currentHouseTotal: number;
  currentLevelNumber: number;
  onToggleLanguage: () => void;
  onPlay: () => void;
  onOpenMap: () => void;
  onOpenHome: () => void;
  onOpenSettings: () => void;
}

const SPARKLES = [
  { left: '16%', top: '28%', size: 5, dur: '7.2s', delay: '0s' },
  { left: '34%', top: '42%', size: 4, dur: '8.6s', delay: '1.1s' },
  { left: '24%', top: '62%', size: 6, dur: '6.8s', delay: '2.3s' },
  { left: '52%', top: '34%', size: 4, dur: '9.1s', delay: '0.6s' },
  { left: '69%', top: '48%', size: 5, dur: '7.9s', delay: '1.8s' },
  { left: '82%', top: '31%', size: 4, dur: '8.4s', delay: '2.9s' },
  { left: '44%', top: '57%', size: 5, dur: '7.4s', delay: '3.4s' },
];

/**
 * Commercial casual hero landing screen: full-bleed warm illustrated living room with
 * gentle breathing motion, drifting sunlight rays, floating dust sparkles, bold glossy
 * CasaMatch emblem, live house/room progress pill, and uncluttered tactile CTAs.
 */
export function TitleScreen({
  lang,
  hasProgress,
  totalStars,
  maxStars,
  currentHouseName,
  currentRoomName,
  currentHouseFurnished,
  currentHouseTotal,
  currentLevelNumber,
  onToggleLanguage,
  onPlay,
  onOpenMap,
  onOpenHome,
  onOpenSettings,
}: TitleScreenProps) {
  const t = getT(lang);
  const housePct = Math.round((currentHouseFurnished / Math.max(1, currentHouseTotal)) * 100);

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #EFE6D8 0%, #DFCEB7 55%, #B99C7C 100%)',
      }}
    >
      {/* Full-bleed illustrated sunlit living room with gentle breathing motion */}
      <img
        src={HERO_BACKDROP_IMAGE}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none anim-hero-breathe"
      />

      {/* Warm drifting sunlight rays from the arched window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-16 w-[240px] h-[560px] anim-sun-beam"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,249,224,0.58) 0%, rgba(255,240,196,0.22) 55%, rgba(255,240,196,0) 100%)',
        }}
      />

      {/* Delicate floating golden dust motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SPARKLES.map((s, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#FFFDF2] anim-dust-float"
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              opacity: 0.78,
              ['--dur' as string]: s.dur,
              ['--delay' as string]: s.delay,
            }}
          />
        ))}
      </div>

      {/* Tasteful top & bottom daylight scrims for effortless logo and button legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(251,245,235,0.62) 0%, rgba(251,245,235,0.14) 35%, rgba(42,30,20,0.06) 58%, rgba(34,24,16,0.72) 100%)',
        }}
      />

      {/* Top utility edge: stars + TR/EN toggle + settings */}
      <div className="relative z-10 w-full flex items-center justify-between px-4 pt-4">
        <div className="inline-flex items-center gap-1.5 h-10 px-3 rounded-full bg-[#FFFDF8]/92 border-[2px] border-[#5C4939] shadow-[0_3px_0_rgba(68,51,37,0.34)]">
          <Star className="w-4 h-4 fill-[#E2A53B] text-[#7F5414]" />
          <span className="font-display text-xs font-extrabold text-[#3A2F26] tabular-nums">
            {totalStars}/{maxStars}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="lang-toggle-btn"
            aria-label={t.language}
            onClick={onToggleLanguage}
            className="h-10 px-3 rounded-full bg-[#FFFDF8]/92 hover:bg-[#FFFDF8] border-[2px] border-[#5C4939] shadow-[0_3px_0_rgba(68,51,37,0.34)] flex items-center gap-1.5 cursor-pointer active:translate-y-[1px] font-display text-xs font-extrabold text-[#3A2F26]"
          >
            <Globe className="w-3.5 h-3.5 text-[#3D7A55]" />
            <span>{lang === 'tr' ? 'TR' : 'EN'}</span>
          </button>
          <button
            type="button"
            aria-label={t.settings}
            onClick={onOpenSettings}
            className="w-10 h-10 rounded-full bg-[#FFFDF8]/92 hover:bg-[#FFFDF8] border-[2px] border-[#5C4939] shadow-[0_3px_0_rgba(68,51,37,0.34)] flex items-center justify-center cursor-pointer active:translate-y-[1px]"
          >
            <Settings className="w-4 h-4 text-[#3A2F26]" />
          </button>
        </div>
      </div>

      {/* Upper-center glossy emblem floating cleanly with soft daylight halo */}
      <div className="relative z-10 w-full flex flex-col items-center px-5 pt-2 pb-4 text-center">
        <div className="inline-flex items-center justify-center px-2 py-1">
          <svg viewBox="0 0 304 76" className="w-[282px] h-auto" role="img" aria-label="CasaMatch">
            <defs>
              <linearGradient id="casaTileEmblem" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#7CC294" />
                <stop offset="52%" stopColor="#458A5E" />
                <stop offset="100%" stopColor="#28583B" />
              </linearGradient>
              <linearGradient id="casaRoofAccent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F2B17E" />
                <stop offset="100%" stopColor="#BD6339" />
              </linearGradient>
              <linearGradient id="casaWordSage" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5AA374" />
                <stop offset="100%" stopColor="#2D6242" />
              </linearGradient>
              <linearGradient id="casaGloss" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g transform="translate(8, 10)">
              <path
                d="M28 2 L54 22 L47 54 L9 54 L2 22 Z"
                fill="url(#casaTileEmblem)"
                stroke="#FFFDF8"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d="M28 2 L54 22 L47 54 L9 54 L2 22 Z"
                fill="none"
                stroke="#22442F"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M6 21 L28 4 L50 21"
                fill="none"
                stroke="url(#casaRoofAccent)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M12 22 L28 9 L44 22 L38 25 L28 17 L18 25 Z" fill="url(#casaGloss)" />
              <polygon points="28,17 40,29 28,41 16,29" fill="#FFFDF8" />
              <circle cx="28" cy="29" r="4" fill="#D8A045" />
            </g>
            {/* White outer sticker stroke for maximum clarity over sunlit backdrop */}
            <text
              x="73"
              y="52"
              fontFamily="Outfit, system-ui, sans-serif"
              fontWeight="900"
              fontSize="45"
              letterSpacing="-1.4"
              fill="#FFFDF8"
              stroke="#FFFDF8"
              strokeWidth="9"
              strokeLinejoin="round"
            >
              CasaMatch
            </text>
            <text
              x="73"
              y="52"
              fontFamily="Outfit, system-ui, sans-serif"
              fontWeight="900"
              fontSize="45"
              letterSpacing="-1.4"
              fill="#35281F"
            >
              Casa<tspan fill="url(#casaWordSage)">Match</tspan>
            </text>
          </svg>
        </div>

        <p className="mt-0.5 text-[13px] font-bold text-[#493A2E] drop-shadow-[0_1px_5px_rgba(255,250,240,0.95)]">
          {t.tagline}
        </p>

        {/* Live House + Room completion pill */}
        <div
          data-testid="hero-house-pill"
          className="mt-2.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFDF8]/88 backdrop-blur-sm border-[1.8px] border-[#6C5644]/85 shadow-[0_4px_14px_rgba(56,38,22,0.14)]"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#C58C35] shrink-0" />
          <span className="text-[11px] font-display font-extrabold text-[#3A2F26] whitespace-nowrap">
            {currentHouseName}
          </span>
          <span className="text-[#BDA992]">·</span>
          <span className="text-[11px] font-bold text-[#6E5947] whitespace-nowrap">
            {currentRoomName}
          </span>
          <div className="w-10 h-1.5 rounded-full bg-[#E3D6C3] overflow-hidden shrink-0">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6BAE82] to-[#3D7A55]"
              style={{ width: `${housePct}%` }}
            />
          </div>
          <span className="text-[10px] font-display font-extrabold text-[#3D7A55] tabular-nums">
            {currentHouseFurnished}/{currentHouseTotal}
          </span>
        </div>
      </div>

      {/* Bottom warm tactile action deck */}
      <div className="relative z-10 w-full flex flex-col items-center px-6 pb-7 pt-4 gap-2.5 mt-auto">
        <button
          type="button"
          data-start="true"
          data-testid="hero-play-btn"
          onClick={onPlay}
          className="w-full max-w-[324px] h-[56px] px-6 rounded-[22px] text-[#FFFDF8] font-display text-lg font-extrabold flex items-center justify-center gap-2.5 cursor-pointer casa-btn-sage"
        >
          <span>{hasProgress ? t.continuePlaying : t.play}</span>
          <span className="px-2 py-0.5 rounded-full bg-[#244A32]/55 text-[11px] font-extrabold tabular-nums">
            {formatStr(t.levelLabel, { lvl: currentLevelNumber })}
          </span>
          <ArrowRight className="w-5 h-5 stroke-[2.8]" />
        </button>

        <div className="w-full max-w-[324px] grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="menu-levels-btn"
            onClick={onOpenMap}
            className="h-12 px-2.5 rounded-[18px] text-[#493012] font-display text-[13px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer casa-btn-honey whitespace-nowrap shrink-0"
          >
            <Map className="w-4 h-4 stroke-[2.6] shrink-0" />
            <span>{t.levelsMap}</span>
          </button>
          <button
            type="button"
            data-testid="menu-home-btn"
            onClick={onOpenHome}
            className="h-12 px-2.5 rounded-[18px] text-[#3A2F26] font-display text-[13px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer casa-btn-cream whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4 stroke-[2.6] text-[#3D7A55] shrink-0" />
            <span>{t.myHome}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
