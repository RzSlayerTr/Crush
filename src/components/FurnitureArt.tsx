import { useId } from 'react';
import { FURNITURE_ART_SPECS, ISO_SLOPE } from '../game/isoLayout';
import { FurnitureFacing, FurnitureKind, FurnitureStyleOption } from '../game/types';

interface FurnitureArtProps {
  kind: FurnitureKind;
  style: FurnitureStyleOption;
  facing?: FurnitureFacing;
  className?: string;
  preserveAspectRatio?: string;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [180, 160, 140];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function mixColor(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/**
 * Single-source parametric isometric projector aligned strictly to ROOM_VIEWBOX (ISO_SLOPE = 80/178).
 * - +w moves up-right parallel to the left wall.
 * - +d moves down-right perpendicular to the left wall (into the room).
 * - +h moves straight up vertically.
 */
function makeIsoProjector(ox: number, oy: number, scale = 1) {
  const pt = (w: number, d: number, h = 0): [number, number] => [
    ox + (w + d) * scale,
    oy + (d - w) * ISO_SLOPE * scale - h * scale,
  ];
  const pts = (coords: Array<[number, number, number]>): string =>
    coords
      .map(([w, d, h]) => {
        const [x, y] = pt(w, d, h);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  const xy = (w: number, d: number, h = 0): string => {
    const [x, y] = pt(w, d, h);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };
  const box = (w0: number, w1: number, d0: number, d1: number, h0: number, h1: number) => ({
    top: pts([
      [w0, d0, h1],
      [w1, d0, h1],
      [w1, d1, h1],
      [w0, d1, h1],
    ]),
    front: pts([
      [w0, d1, h1],
      [w1, d1, h1],
      [w1, d1, h0],
      [w0, d1, h0],
    ]),
    left: pts([
      [w0, d0, h1],
      [w0, d1, h1],
      [w0, d1, h0],
      [w0, d0, h0],
    ]),
    right: pts([
      [w1, d0, h1],
      [w1, d1, h1],
      [w1, d1, h0],
      [w1, d0, h0],
    ]),
    back: pts([
      [w0, d0, h1],
      [w1, d0, h1],
      [w1, d0, h0],
      [w0, d0, h0],
    ]),
  });
  return { pt, pts, xy, box };
}

function legPolygon(
  iso: ReturnType<typeof makeIsoProjector>,
  top: [number, number, number],
  bot: [number, number, number],
  topHalfW = 3.4,
  botHalfW = 2.1
): string {
  const [tx, ty] = iso.pt(...top);
  const [bx, by] = iso.pt(...bot);
  return `${(tx - topHalfW).toFixed(1)},${ty.toFixed(1)} ${(tx + topHalfW).toFixed(1)},${ty.toFixed(1)} ${(bx + botHalfW).toFixed(1)},${by.toFixed(1)} ${(bx - botHalfW).toFixed(1)},${by.toFixed(1)}`;
}

// Shared warm Scandinavian walnut/oak leg palette so all wood furniture feels like one collection
const WOOD = {
  top: '#8F6642',
  front: '#6E4B2F',
  left: '#4F341F',
  highlight: '#B08358',
} as const;

/**
 * Stylized 3D-lite isometric furniture illustrations derived from a single projection slope (ISO_SLOPE),
 * standardized viewBox metrics (FURNITURE_ART_SPECS), directional front-right window lighting,
 * crevice ambient occlusion, and grounded floor contact shadows.
 */
export function FurnitureArt({
  kind,
  style,
  facing = 'front_left',
  className = 'w-full h-full',
  preserveAspectRatio = 'xMidYMid meet',
}: FurnitureArtProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `${kind}-${style.id}-${reactId}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const spec = FURNITURE_ART_SPECS[kind];
  const vb = `0 0 ${spec.viewBoxWidth} ${spec.viewBoxHeight}`;
  const { primary, secondary, accent } = style;

  // Cohesive 3D material shading tones derived from each variant's palette
  const highlight = mixColor(primary, '#FFFDF7', 0.44);
  const midTone = primary;
  const sideShade = mixColor(primary, secondary, 0.56);
  const deepShade = mixColor(secondary, '#2E2016', 0.34);
  const creviceAO = mixColor(secondary, '#241810', 0.58);
  const edgeLine = mixColor(secondary, '#3E2B1C', 0.34);
  const accentLight = mixColor(accent, '#FFFDF8', 0.36);
  const accentShade = mixColor(accent, '#3A281B', 0.28);

  switch (kind) {
    case 'rug':
    case 'statement_rug': {
      const isStatement = kind === 'statement_rug';
      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`rug-top-${uid}`} x1="0.85" y1="0.15" x2="0.15" y2="0.9">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="50%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>
          {/* Soft perimeter ambient occlusion under woven pile */}
          <polygon points="110,11 212,57 110,104 8,57" fill="rgba(42,28,18,0.14)" />
          <polygon points="110,13 209,57 110,101 11,57" fill="rgba(42,28,18,0.12)" />
          {/* 3D woven pile front-left & front-right thickness rim */}
          <polygon points="14,52 110,95 110,100 14,57" fill={deepShade} />
          <polygon points="206,52 110,95 110,100 206,57" fill={sideShade} />
          {/* Delicate braided fringe tassels along front-left & back-right ends */}
          <g stroke={highlight} strokeWidth="1.6" strokeLinecap="round" opacity="0.72">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const t = (i + 0.5) / 7;
              const x1 = 14 + (110 - 14) * t;
              const y1 = 56 + (99 - 56) * t;
              return <line key={`fl-${i}`} x1={x1.toFixed(1)} y1={y1.toFixed(1)} x2={(x1 - 3.6).toFixed(1)} y2={(y1 + 1.8).toFixed(1)} />;
            })}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const t = (i + 0.5) / 7;
              const x1 = 110 + (206 - 110) * t;
              const y1 = 9 + (52 - 9) * t;
              return <line key={`br-${i}`} x1={x1.toFixed(1)} y1={y1.toFixed(1)} x2={(x1 + 3.4).toFixed(1)} y2={(y1 - 1.6).toFixed(1)} />;
            })}
          </g>
          {/* Main woven rug face aligned cleanly to ISO_SLOPE (80/178) */}
          <polygon
            points="110,9 206,52 110,95 14,52"
            fill={`url(#rug-top-${uid})`}
            stroke={edgeLine}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Subtle woven textile ribs following isometric direction */}
          <g stroke={highlight} strokeWidth="0.9" opacity="0.28">
            <line x1="62" y1="30.5" x2="158" y2="73.5" />
            <line x1="78" y1="23.5" x2="174" y2="66.5" />
            <line x1="94" y1="16.5" x2="190" y2="59.5" />
            <line x1="46" y1="37.5" x2="142" y2="80.5" />
            <line x1="30" y1="45" x2="126" y2="88" />
          </g>
          {/* Recessed border motif */}
          <polygon
            points="110,19 184,52 110,85 36,52"
            fill="none"
            stroke={accent}
            strokeWidth={isStatement ? '2.8' : '2.1'}
            strokeDasharray={isStatement ? 'none' : '7 4'}
            opacity="0.82"
          />
          {isStatement && (
            <>
              <polygon
                points="110,28 164,52 110,76 56,52"
                fill="none"
                stroke={accentLight}
                strokeWidth="1.4"
                opacity="0.72"
              />
              <polygon
                points="110,36 144,52 110,68 76,52"
                fill={accent}
                opacity="0.24"
                stroke={accent}
                strokeWidth="1.4"
              />
            </>
          )}
          <polyline
            points="14,52 110,9 206,52"
            fill="none"
            stroke="rgba(255,252,245,0.48)"
            strokeWidth="1.2"
          />
        </svg>
      );
    }

    case 'sofa': {
      const iso = makeIsoProjector(15, 128, 1);
      const W = 148;
      const D = 62;
      const ARM_W = 14;
      const LEG_H = 13;
      const PLINTH_H = 19;
      const SEAT_H = 31.5;
      const ARM_H = 40;
      const BACK_D = 14;
      const BACK_H = 57;
      const SEAT_D = 62.6;
      const GAP = 0.8;
      const MID_W = W / 2;

      const plinth = iso.box(0, W, 0, D, LEG_H, PLINTH_H);
      const back = iso.box(0, W, 0, BACK_D, PLINTH_H, BACK_H);
      const rightArm = iso.box(W - ARM_W, W, BACK_D, D, PLINTH_H, ARM_H);
      const leftArm = iso.box(0, ARM_W, BACK_D, D, PLINTH_H, ARM_H);
      const rightSeat = iso.box(MID_W + GAP / 2, W - ARM_W, BACK_D, SEAT_D, PLINTH_H, SEAT_H);
      const leftSeat = iso.box(ARM_W, MID_W - GAP / 2, BACK_D, SEAT_D, PLINTH_H, SEAT_H);

      const makePillow = (w0: number, w1: number) => {
        const wMid = (w0 + w1) / 2;
        const hBot = SEAT_H + 0.4;
        const hTop = SEAT_H + 19.5;
        const hMid = (hBot + hTop) / 2;
        const dBot = BACK_D + 9.2;
        const dTop = BACK_D + 2.4;
        const dMid = (dBot + dTop) / 2 + 1.4;
        const backOffset = -3.8;

        const frontPath = [
          `M ${iso.xy(w0 + 2.4, dBot, hBot)}`,
          `Q ${iso.xy(wMid, dBot + 1.8, hBot - 0.8)} ${iso.xy(w1 - 2.4, dBot, hBot)}`,
          `Q ${iso.xy(w1 + 1.2, dMid, hMid)} ${iso.xy(w1 - 1.8, dTop, hTop)}`,
          `Q ${iso.xy(wMid, dTop + 1.2, hTop + 1.4)} ${iso.xy(w0 + 1.8, dTop, hTop)}`,
          `Q ${iso.xy(w0 - 1.2, dMid, hMid)} ${iso.xy(w0 + 2.4, dBot, hBot)} Z`,
        ].join(' ');

        const shellPath = [
          `M ${iso.xy(w0 + 2.2, dBot + backOffset, hBot + 0.4)}`,
          `Q ${iso.xy(wMid, dBot + backOffset + 1.4, hBot - 0.4)} ${iso.xy(w1 - 2.2, dBot + backOffset, hBot + 0.4)}`,
          `Q ${iso.xy(w1 + 0.8, dMid + backOffset, hMid)} ${iso.xy(w1 - 1.6, dTop + backOffset, hTop + 0.6)}`,
          `Q ${iso.xy(wMid, dTop + backOffset + 1, hTop + 2)} ${iso.xy(w0 + 1.6, dTop + backOffset, hTop + 0.6)}`,
          `Q ${iso.xy(w0 - 0.8, dMid + backOffset, hMid)} ${iso.xy(w0 + 2.2, dBot + backOffset, hBot + 0.4)} Z`,
        ].join(' ');

        const shadowPts = iso.pts([
          [w0 + 1, BACK_D + 0.5, SEAT_H + 0.1],
          [w1 + 2.5, BACK_D + 0.5, SEAT_H + 0.1],
          [w1 + 3.2, dBot + 3.8, SEAT_H + 0.1],
          [w0 + 2, dBot + 3.4, SEAT_H + 0.1],
        ]);
        const topSheen = `M ${iso.xy(w0 + 5, dTop + 0.5, hTop - 0.6)} Q ${iso.xy(wMid, dTop + 1.4, hTop + 0.8)} ${iso.xy(w1 - 5, dTop + 0.5, hTop - 0.6)}`;
        return { frontPath, shellPath, shadowPts, topSheen };
      };

      const leftPillow = makePillow(20, 44);
      const rightPillow = makePillow(W - 44, W - 20);

      const legs: Array<{ top: [number, number, number]; bot: [number, number, number] }> = [
        { top: [W - 9, 9, LEG_H + 0.8], bot: [W - 7.2, 7.2, 0] },
        { top: [W - 9, D - 9, LEG_H + 0.8], bot: [W - 7.2, D - 7.2, 0] },
        { top: [9, 9, LEG_H + 0.8], bot: [7.2, 7.2, 0] },
        { top: [9, D - 9, LEG_H + 0.8], bot: [7.2, D - 7.2, 0] },
      ];

      const backLeftTop = iso.pt(0, 0, BACK_H);
      const backRightTop = iso.pt(W, 0, BACK_H);
      const backLeftFrontTop = iso.pt(0, BACK_D, BACK_H);
      const backRightFrontTop = iso.pt(W, BACK_D, BACK_H);
      const backLeftFrontBot = iso.pt(0, BACK_D, PLINTH_H);
      const backRightFrontBot = iso.pt(W, BACK_D, PLINTH_H);
      const backLeftBot = iso.pt(0, 0, PLINTH_H);

      const leftArmFacePath = [
        `M ${iso.xy(0, BACK_D, PLINTH_H)}`,
        `L ${iso.xy(0, BACK_D, ARM_H - 3.5)}`,
        `Q ${iso.xy(0, BACK_D + 1.4, ARM_H)} ${iso.xy(0, BACK_D + 5.5, ARM_H)}`,
        `L ${iso.xy(0, D - 5, ARM_H)}`,
        `Q ${iso.xy(0, D, ARM_H)} ${iso.xy(0, D, ARM_H - 5)}`,
        `L ${iso.xy(0, D, PLINTH_H)} Z`,
      ].join(' ');

      const rightArmInnerPath = [
        `M ${iso.xy(W - ARM_W, BACK_D, PLINTH_H)}`,
        `L ${iso.xy(W - ARM_W, BACK_D, ARM_H - 3.5)}`,
        `Q ${iso.xy(W - ARM_W, BACK_D + 1.4, ARM_H)} ${iso.xy(W - ARM_W, BACK_D + 5.5, ARM_H)}`,
        `L ${iso.xy(W - ARM_W, D - 5, ARM_H)}`,
        `Q ${iso.xy(W - ARM_W, D, ARM_H)} ${iso.xy(W - ARM_W, D, ARM_H - 5)}`,
        `L ${iso.xy(W - ARM_W, D, PLINTH_H)} Z`,
      ].join(' ');

      const rightArmTopPts = iso.pts([
        [W - ARM_W, BACK_D, ARM_H],
        [W, BACK_D, ARM_H],
        [W, D - 2.5, ARM_H],
        [W - ARM_W, D - 2.5, ARM_H],
      ]);
      const leftArmTopPts = iso.pts([
        [0, BACK_D, ARM_H],
        [ARM_W, BACK_D, ARM_H],
        [ARM_W, D - 2.5, ARM_H],
        [0, D - 2.5, ARM_H],
      ]);

      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`sofa-back-f-${uid}`} x1="0.85" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="48%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`sofa-back-t-${uid}`} x1="0.9" y1="0.2" x2="0.1" y2="0.8">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="100%" stopColor={mixColor(midTone, highlight, 0.3)} />
            </linearGradient>
            <linearGradient id={`sofa-seat-t-${uid}`} x1="0.85" y1="0.1" x2="0.1" y2="0.95">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="55%" stopColor={mixColor(midTone, highlight, 0.25)} />
              <stop offset="100%" stopColor={midTone} />
            </linearGradient>
            <linearGradient id={`sofa-seat-f-${uid}`} x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`sofa-arm-l-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={sideShade} />
              <stop offset="100%" stopColor={deepShade} />
            </linearGradient>
            <linearGradient id={`sofa-arm-t-${uid}`} x1="0.9" y1="0.1" x2="0.1" y2="0.9">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="100%" stopColor={mixColor(midTone, highlight, 0.2)} />
            </linearGradient>
          </defs>

          <polygon points={iso.pts([[-4, -1, 0], [W + 4, -1, 0], [W + 2, D + 5, 0], [-6, D + 5, 0]])} fill="rgba(42,28,18,0.13)" />
          <polygon points={iso.pts([[1, 3, 0], [W - 1, 3, 0], [W - 2, D + 1, 0], [0, D + 1, 0]])} fill="rgba(42,28,18,0.12)" />
          {legs.map((leg, i) => {
            const [cx, cy] = iso.pt(...leg.bot);
            return <ellipse key={`leg-ao-${i}`} cx={cx.toFixed(1)} cy={(cy + 0.6).toFixed(1)} rx="6.2" ry="2.8" fill="rgba(34,22,12,0.34)" />;
          })}

          {legs.map((leg, i) => {
            const [tx, ty] = iso.pt(...leg.top);
            const [bx, by] = iso.pt(...leg.bot);
            return (
              <g key={`leg-${i}`}>
                <polygon points={legPolygon(iso, leg.top, leg.bot, 3.6, 2.2)} fill={WOOD.front} />
                <line x1={(tx + 1.2).toFixed(1)} y1={ty.toFixed(1)} x2={(bx + 0.8).toFixed(1)} y2={(by - 0.5).toFixed(1)} stroke={WOOD.highlight} strokeWidth="1.4" strokeLinecap="round" opacity="0.72" />
                <line x1={(tx - 2).toFixed(1)} y1={ty.toFixed(1)} x2={(bx - 1.3).toFixed(1)} y2={(by - 0.4).toFixed(1)} stroke={WOOD.left} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
              </g>
            );
          })}

          <polygon points={plinth.top} fill={WOOD.top} />
          <polygon points={plinth.left} fill={WOOD.left} />
          <polygon points={plinth.front} fill={WOOD.front} />
          <polyline points={`${iso.xy(0, D, PLINTH_H)} ${iso.xy(W, D, PLINTH_H)}`} fill="none" stroke="rgba(36,22,12,0.45)" strokeWidth="1.5" />

          <polygon points={back.left} fill={deepShade} />
          <path
            d={`M ${backLeftBot[0].toFixed(1)},${backLeftBot[1].toFixed(1)} L ${backLeftTop[0].toFixed(1)},${(backLeftTop[1] + 5).toFixed(1)} Q ${backLeftTop[0].toFixed(1)},${backLeftTop[1].toFixed(1)} ${(backLeftTop[0] + 4).toFixed(1)},${(backLeftTop[1] - 1.6).toFixed(1)} L ${(backRightTop[0] - 4).toFixed(1)},${(backRightTop[1] + 1.6).toFixed(1)} Q ${backRightTop[0].toFixed(1)},${(backRightTop[1] + 1).toFixed(1)} ${backRightFrontTop[0].toFixed(1)},${(backRightFrontTop[1] + 5).toFixed(1)} L ${backRightFrontBot[0].toFixed(1)},${backRightFrontBot[1].toFixed(1)} L ${backLeftFrontBot[0].toFixed(1)},${backLeftFrontBot[1].toFixed(1)} Z`}
            fill={deepShade}
          />
          <polygon points={`${(backLeftTop[0] + 2).toFixed(1)},${backLeftTop[1].toFixed(1)} ${(backRightTop[0] - 2).toFixed(1)},${backRightTop[1].toFixed(1)} ${backRightFrontTop[0].toFixed(1)},${(backRightFrontTop[1] + 2).toFixed(1)} ${backLeftFrontTop[0].toFixed(1)},${(backLeftFrontTop[1] + 2).toFixed(1)}`} fill={`url(#sofa-back-t-${uid})`} />
          <polygon points={`${backLeftFrontTop[0].toFixed(1)},${(backLeftFrontTop[1] + 2).toFixed(1)} ${backRightFrontTop[0].toFixed(1)},${(backRightFrontTop[1] + 2).toFixed(1)} ${backRightFrontBot[0].toFixed(1)},${backRightFrontBot[1].toFixed(1)} ${backLeftFrontBot[0].toFixed(1)},${backLeftFrontBot[1].toFixed(1)}`} fill={`url(#sofa-back-f-${uid})`} />
          <line x1={iso.pt(MID_W, BACK_D, BACK_H - 1)[0].toFixed(1)} y1={iso.pt(MID_W, BACK_D, BACK_H - 1)[1].toFixed(1)} x2={iso.pt(MID_W, BACK_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(MID_W, BACK_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.2" opacity="0.32" />
          <line x1={(backLeftTop[0] + 5).toFixed(1)} y1={(backLeftTop[1] - 0.5).toFixed(1)} x2={(backRightTop[0] - 4).toFixed(1)} y2={(backRightTop[1] + 1).toFixed(1)} stroke="rgba(255,252,245,0.52)" strokeWidth="1.8" strokeLinecap="round" />

          <polygon points={rightArm.front} fill={midTone} />
          <path d={rightArmInnerPath} fill={sideShade} />
          <polygon points={rightArmTopPts} fill={`url(#sofa-arm-t-${uid})`} />
          <polyline points={`${iso.xy(W - ARM_W, BACK_D + 2, ARM_H)} ${iso.xy(W, BACK_D + 2, ARM_H)} ${iso.xy(W, D - 2.5, ARM_H)}`} fill="none" stroke="rgba(255,252,245,0.44)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

          <polygon points={rightSeat.front} fill={`url(#sofa-seat-f-${uid})`} />
          <polygon points={rightSeat.top} fill={`url(#sofa-seat-t-${uid})`} stroke={sideShade} strokeWidth="0.9" strokeLinejoin="round" />
          <polygon points={rightPillow.shadowPts} fill="rgba(42,28,18,0.18)" />
          <line x1={iso.pt(MID_W + GAP / 2, BACK_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(MID_W + GAP / 2, BACK_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(W - ARM_W, BACK_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(W - ARM_W, BACK_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="2.2" opacity="0.48" />
          <line x1={iso.pt(W - ARM_W, BACK_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(W - ARM_W, BACK_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(W - ARM_W, SEAT_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(W - ARM_W, SEAT_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.6" opacity="0.45" />
          <line x1={iso.pt(MID_W + GAP / 2, SEAT_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(MID_W + GAP / 2, SEAT_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(W - ARM_W, SEAT_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(W - ARM_W, SEAT_D, SEAT_H)[1].toFixed(1)} stroke="rgba(255,252,245,0.36)" strokeWidth="1.2" />

          <path d={rightPillow.shellPath} fill={accentShade} />
          <path d={rightPillow.frontPath} fill={accent} />
          <path d={rightPillow.topSheen} fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="1.4" strokeLinecap="round" />

          <polygon points={leftSeat.front} fill={`url(#sofa-seat-f-${uid})`} />
          <polygon points={leftSeat.top} fill={`url(#sofa-seat-t-${uid})`} stroke={sideShade} strokeWidth="0.9" strokeLinejoin="round" />
          <polygon points={leftPillow.shadowPts} fill="rgba(42,28,18,0.18)" />
          <line x1={iso.pt(ARM_W, BACK_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(ARM_W, BACK_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(MID_W - GAP / 2, BACK_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(MID_W - GAP / 2, BACK_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="2.2" opacity="0.48" />
          <line x1={iso.pt(MID_W, BACK_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(MID_W, BACK_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(MID_W, SEAT_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(MID_W, SEAT_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.8" opacity="0.62" />
          <line x1={iso.pt(MID_W, SEAT_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(MID_W, SEAT_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(MID_W, SEAT_D, PLINTH_H)[0].toFixed(1)} y2={iso.pt(MID_W, SEAT_D, PLINTH_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.6" opacity="0.58" />
          <line x1={iso.pt(ARM_W, SEAT_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(ARM_W, SEAT_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(MID_W - GAP / 2, SEAT_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(MID_W - GAP / 2, SEAT_D, SEAT_H)[1].toFixed(1)} stroke="rgba(255,252,245,0.4)" strokeWidth="1.2" />

          <path d={leftPillow.shellPath} fill={accentShade} />
          <path d={leftPillow.frontPath} fill={accentLight} />
          <path d={leftPillow.topSheen} fill="none" stroke="rgba(255,255,255,0.56)" strokeWidth="1.5" strokeLinecap="round" />

          <path d={leftArmFacePath} fill={`url(#sofa-arm-l-${uid})`} />
          <polygon points={leftArm.front} fill={midTone} />
          <polygon points={leftArmTopPts} fill={`url(#sofa-arm-t-${uid})`} />
          <polyline points={`${iso.xy(0, BACK_D + 2, ARM_H)} ${iso.xy(ARM_W, BACK_D + 2, ARM_H)} ${iso.xy(ARM_W, D - 2.5, ARM_H)}`} fill="none" stroke="rgba(255,252,245,0.46)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={`${iso.xy(ARM_W, D, ARM_H - 1.5)} ${iso.xy(ARM_W, D, PLINTH_H)}`} fill="none" stroke={creviceAO} strokeWidth="1.1" opacity="0.45" />
          <polyline points={`${iso.xy(0, BACK_D, PLINTH_H)} ${iso.xy(0, D, PLINTH_H)} ${iso.xy(ARM_W, D, PLINTH_H)}`} fill="none" stroke="rgba(36,22,12,0.42)" strokeWidth="1" />
        </svg>
      );
    }

    case 'sectional_sofa': {
      // Single-source parametric L-sectional aligned strictly to ISO_SLOPE (80/178):
      // Main back run w=0..136, d=0..54 + forward-right chaise wing w=74..136, d=54..92
      const iso = makeIsoProjector(16, 128, 0.96);
      const W = 136;
      const MAIN_D = 54;
      const CHAISE_W0 = 74;
      const CHAISE_D = 92;
      const BACK_D = 14;
      const ARM_W = 12;
      const LEG_H = 12;
      const PLINTH_H = 18;
      const SEAT_H = 30.5;
      const ARM_H = 39;
      const BACK_H = 55;
      const GAP = 0.8;

      const mainPlinth = iso.box(0, W, 0, MAIN_D, LEG_H, PLINTH_H);
      const chaisePlinth = iso.box(CHAISE_W0, W, MAIN_D - 0.5, CHAISE_D, LEG_H, PLINTH_H);
      const back = iso.box(0, W, 0, BACK_D, PLINTH_H, BACK_H);
      const rightArm = iso.box(W - ARM_W, W, BACK_D, CHAISE_D * 0.72, PLINTH_H, ARM_H);
      const leftArm = iso.box(0, ARM_W, BACK_D, MAIN_D, PLINTH_H, ARM_H);
      const leftSeat = iso.box(ARM_W, CHAISE_W0 - GAP / 2, BACK_D, MAIN_D + 0.5, PLINTH_H, SEAT_H);
      const chaiseSeat = iso.box(CHAISE_W0 + GAP / 2, W - ARM_W, BACK_D, CHAISE_D + 0.4, PLINTH_H, SEAT_H);

      const legs: Array<{ top: [number, number, number]; bot: [number, number, number] }> = [
        { top: [W - 8, 8, LEG_H + 0.8], bot: [W - 6.5, 6.5, 0] },
        { top: [W - 8, CHAISE_D - 8, LEG_H + 0.8], bot: [W - 6.5, CHAISE_D - 6.5, 0] },
        { top: [CHAISE_W0 + 8, CHAISE_D - 8, LEG_H + 0.8], bot: [CHAISE_W0 + 6.5, CHAISE_D - 6.5, 0] },
        { top: [8, 8, LEG_H + 0.8], bot: [6.5, 6.5, 0] },
        { top: [8, MAIN_D - 8, LEG_H + 0.8], bot: [6.5, MAIN_D - 6.5, 0] },
      ];

      const makeBackPillow = (w0: number, w1: number, tint: 'light' | 'mid' | 'dark') => {
        const wMid = (w0 + w1) / 2;
        const hBot = SEAT_H + 0.3;
        const hTop = SEAT_H + 18;
        const hMid = (hBot + hTop) / 2;
        const dBot = BACK_D + 8.6;
        const dTop = BACK_D + 2.2;
        const dMid = (dBot + dTop) / 2 + 1.3;
        const backOff = -3.4;
        const frontFill = tint === 'light' ? accentLight : tint === 'mid' ? accent : mixColor(accent, highlight, 0.52);

        return {
          frontFill,
          shadowPts: iso.pts([
            [w0 + 1, BACK_D + 0.4, SEAT_H + 0.1],
            [w1 + 2.2, BACK_D + 0.4, SEAT_H + 0.1],
            [w1 + 2.8, dBot + 3.2, SEAT_H + 0.1],
            [w0 + 1.8, dBot + 2.8, SEAT_H + 0.1],
          ]),
          shell: [
            `M ${iso.xy(w0 + 2, dBot + backOff, hBot + 0.3)}`,
            `Q ${iso.xy(wMid, dBot + backOff + 1.2, hBot - 0.3)} ${iso.xy(w1 - 2, dBot + backOff, hBot + 0.3)}`,
            `Q ${iso.xy(w1 + 0.8, dMid + backOff, hMid)} ${iso.xy(w1 - 1.5, dTop + backOff, hTop + 0.4)}`,
            `Q ${iso.xy(wMid, dTop + backOff + 0.9, hTop + 1.6)} ${iso.xy(w0 + 1.5, dTop + backOff, hTop + 0.4)}`,
            `Q ${iso.xy(w0 - 0.8, dMid + backOff, hMid)} ${iso.xy(w0 + 2, dBot + backOff, hBot + 0.3)} Z`,
          ].join(' '),
          front: [
            `M ${iso.xy(w0 + 2.2, dBot, hBot)}`,
            `Q ${iso.xy(wMid, dBot + 1.6, hBot - 0.7)} ${iso.xy(w1 - 2.2, dBot, hBot)}`,
            `Q ${iso.xy(w1 + 1, dMid, hMid)} ${iso.xy(w1 - 1.6, dTop, hTop)}`,
            `Q ${iso.xy(wMid, dTop + 1.1, hTop + 1.3)} ${iso.xy(w0 + 1.6, dTop, hTop)}`,
            `Q ${iso.xy(w0 - 1, dMid, hMid)} ${iso.xy(w0 + 2.2, dBot, hBot)} Z`,
          ].join(' '),
          sheen: `M ${iso.xy(w0 + 4.5, dTop + 0.5, hTop - 0.6)} Q ${iso.xy(wMid, dTop + 1.2, hTop + 0.6)} ${iso.xy(w1 - 4.5, dTop + 0.5, hTop - 0.6)}`,
        };
      };

      const pLeft = makeBackPillow(18, 42, 'light');
      const pMid = makeBackPillow(80, 102, 'mid');
      const pRight = makeBackPillow(99, 118, 'dark');

      // Sculpted folded herringbone throw draped cleanly along chaise top & down its left inner side
      const throwTop = iso.pts([
        [CHAISE_W0 + 0.6, 54, SEAT_H + 0.9],
        [W - ARM_W, 54, SEAT_H + 0.9],
        [W - ARM_W, 74, SEAT_H + 0.9],
        [CHAISE_W0 + 0.6, 74, SEAT_H + 0.9],
      ]);
      const throwDrop = iso.pts([
        [CHAISE_W0 + 0.2, 54, SEAT_H + 0.9],
        [CHAISE_W0 + 0.2, 74, SEAT_H + 0.9],
        [CHAISE_W0 + 0.2, 74, PLINTH_H + 2],
        [CHAISE_W0 + 0.2, 54, PLINTH_H + 2],
      ]);

      const leftArmFace = [
        `M ${iso.xy(0, BACK_D, PLINTH_H)}`,
        `L ${iso.xy(0, BACK_D, ARM_H - 3)}`,
        `Q ${iso.xy(0, BACK_D + 1.2, ARM_H)} ${iso.xy(0, BACK_D + 5, ARM_H)}`,
        `L ${iso.xy(0, MAIN_D - 4.5, ARM_H)}`,
        `Q ${iso.xy(0, MAIN_D, ARM_H)} ${iso.xy(0, MAIN_D, ARM_H - 4.5)}`,
        `L ${iso.xy(0, MAIN_D, PLINTH_H)} Z`,
      ].join(' ');

      const rightArmEndD = CHAISE_D * 0.72;
      const rightArmInner = [
        `M ${iso.xy(W - ARM_W, BACK_D, PLINTH_H)}`,
        `L ${iso.xy(W - ARM_W, BACK_D, ARM_H - 3)}`,
        `Q ${iso.xy(W - ARM_W, BACK_D + 1.2, ARM_H)} ${iso.xy(W - ARM_W, BACK_D + 5, ARM_H)}`,
        `L ${iso.xy(W - ARM_W, rightArmEndD - 4.5, ARM_H)}`,
        `Q ${iso.xy(W - ARM_W, rightArmEndD, ARM_H)} ${iso.xy(W - ARM_W, rightArmEndD, ARM_H - 4.5)}`,
        `L ${iso.xy(W - ARM_W, rightArmEndD, PLINTH_H)} Z`,
      ].join(' ');

      const backLT = iso.pt(0, 0, BACK_H);
      const backRT = iso.pt(W, 0, BACK_H);
      const backLFT = iso.pt(0, BACK_D, BACK_H);
      const backRFT = iso.pt(W, BACK_D, BACK_H);
      const backLFB = iso.pt(0, BACK_D, PLINTH_H);
      const backRFB = iso.pt(W, BACK_D, PLINTH_H);

      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`sec-back-${uid}`} x1="0.85" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="50%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`sec-seat-${uid}`} x1="0.88" y1="0.08" x2="0.12" y2="0.92">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="55%" stopColor={mixColor(midTone, highlight, 0.22)} />
              <stop offset="100%" stopColor={midTone} />
            </linearGradient>
            <linearGradient id={`sec-throw-${uid}`} x1="0.9" y1="0.1" x2="0.1" y2="0.9">
              <stop offset="0%" stopColor={mixColor(accent, sideShade, 0.35)} />
              <stop offset="100%" stopColor={mixColor(deepShade, accentShade, 0.5)} />
            </linearGradient>
          </defs>

          {/* Grounded L-shaped soft floor ambient shadow + 5 leg contact pools */}
          <polygon
            points={iso.pts([
              [-4, -2, 0],
              [W + 4, -2, 0],
              [W + 3, CHAISE_D + 5, 0],
              [CHAISE_W0 - 4, CHAISE_D + 5, 0],
              [CHAISE_W0 - 4, MAIN_D + 4, 0],
              [-5, MAIN_D + 4, 0],
            ])}
            fill="rgba(42,28,18,0.14)"
          />
          {legs.map((leg, i) => {
            const [cx, cy] = iso.pt(...leg.bot);
            return <ellipse key={`s-lao-${i}`} cx={cx.toFixed(1)} cy={(cy + 0.6).toFixed(1)} rx="6" ry="2.7" fill="rgba(34,22,12,0.34)" />;
          })}

          {/* Tapered walnut legs */}
          {legs.map((leg, i) => {
            const [tx, ty] = iso.pt(...leg.top);
            const [bx, by] = iso.pt(...leg.bot);
            return (
              <g key={`s-leg-${i}`}>
                <polygon points={legPolygon(iso, leg.top, leg.bot, 3.4, 2)} fill={WOOD.front} />
                <line x1={(tx + 1.1).toFixed(1)} y1={ty.toFixed(1)} x2={(bx + 0.7).toFixed(1)} y2={(by - 0.5).toFixed(1)} stroke={WOOD.highlight} strokeWidth="1.2" opacity="0.72" />
              </g>
            );
          })}

          {/* Unified oak L-plinth */}
          <polygon points={mainPlinth.left} fill={WOOD.left} />
          <polygon points={mainPlinth.front} fill={WOOD.front} />
          <polygon points={chaisePlinth.left} fill={WOOD.left} />
          <polygon points={chaisePlinth.front} fill={WOOD.front} />
          <polyline points={`${iso.xy(0, MAIN_D, PLINTH_H)} ${iso.xy(CHAISE_W0, MAIN_D, PLINTH_H)} ${iso.xy(CHAISE_W0, CHAISE_D, PLINTH_H)} ${iso.xy(W, CHAISE_D, PLINTH_H)}`} fill="none" stroke="rgba(36,22,12,0.42)" strokeWidth="1.4" />

          {/* Continuous unified backrest */}
          <polygon points={back.left} fill={deepShade} />
          <polygon points={`${backLT[0].toFixed(1)},${backLT[1].toFixed(1)} ${backRT[0].toFixed(1)},${backRT[1].toFixed(1)} ${backRFT[0].toFixed(1)},${backRFT[1].toFixed(1)} ${backLFT[0].toFixed(1)},${backLFT[1].toFixed(1)}`} fill={highlight} />
          <polygon points={`${backLFT[0].toFixed(1)},${backLFT[1].toFixed(1)} ${backRFT[0].toFixed(1)},${backRFT[1].toFixed(1)} ${backRFB[0].toFixed(1)},${backRFB[1].toFixed(1)} ${backLFB[0].toFixed(1)},${backLFB[1].toFixed(1)}`} fill={`url(#sec-back-${uid})`} />
          <line x1={iso.pt(CHAISE_W0, BACK_D, BACK_H - 1)[0].toFixed(1)} y1={iso.pt(CHAISE_W0, BACK_D, BACK_H - 1)[1].toFixed(1)} x2={iso.pt(CHAISE_W0, BACK_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(CHAISE_W0, BACK_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.2" opacity="0.34" />
          <line x1={(backLT[0] + 4).toFixed(1)} y1={backLT[1].toFixed(1)} x2={(backRT[0] - 4).toFixed(1)} y2={backRT[1].toFixed(1)} stroke="rgba(255,252,245,0.52)" strokeWidth="1.7" strokeLinecap="round" />

          {/* Right chaise armrest */}
          <polygon points={rightArm.front} fill={midTone} />
          <path d={rightArmInner} fill={sideShade} />
          <polygon points={rightArm.top} fill={highlight} />
          <polyline points={`${iso.xy(W - ARM_W, BACK_D, ARM_H)} ${iso.xy(W, BACK_D, ARM_H)} ${iso.xy(W, rightArmEndD, ARM_H)}`} fill="none" stroke="rgba(255,252,245,0.45)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />

          {/* Chaise lounge wing cushion (right) */}
          <polygon points={chaiseSeat.left} fill={deepShade} />
          <polygon points={chaiseSeat.front} fill={sideShade} />
          <polygon points={chaiseSeat.top} fill={`url(#sec-seat-${uid})`} stroke={sideShade} strokeWidth="0.9" strokeLinejoin="round" />
          <polygon points={pMid.shadowPts} fill="rgba(42,28,18,0.18)" />
          <line x1={iso.pt(CHAISE_W0 + GAP / 2, BACK_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(CHAISE_W0 + GAP / 2, BACK_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(W - ARM_W, BACK_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(W - ARM_W, BACK_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="2.1" opacity="0.48" />
          <line x1={iso.pt(W - ARM_W, BACK_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(W - ARM_W, BACK_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(W - ARM_W, rightArmEndD, SEAT_H)[0].toFixed(1)} y2={iso.pt(W - ARM_W, rightArmEndD, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.6" opacity="0.44" />

          {/* Folded herringbone throw blanket hugging chaise surface & inner drop */}
          <polygon points={throwDrop} fill={mixColor(deepShade, accentShade, 0.55)} />
          <polygon points={throwTop} fill={`url(#sec-throw-${uid})`} stroke="rgba(255,252,245,0.22)" strokeWidth="0.8" />
          <line x1={iso.pt(CHAISE_W0 + 1, 58, SEAT_H + 1)[0].toFixed(1)} y1={iso.pt(CHAISE_W0 + 1, 58, SEAT_H + 1)[1].toFixed(1)} x2={iso.pt(W - ARM_W - 1, 58, SEAT_H + 1)[0].toFixed(1)} y2={iso.pt(W - ARM_W - 1, 58, SEAT_H + 1)[1].toFixed(1)} stroke="rgba(255,252,245,0.34)" strokeWidth="1.2" />
          <line x1={iso.pt(CHAISE_W0 + 1, 70, SEAT_H + 1)[0].toFixed(1)} y1={iso.pt(CHAISE_W0 + 1, 70, SEAT_H + 1)[1].toFixed(1)} x2={iso.pt(W - ARM_W - 1, 70, SEAT_H + 1)[0].toFixed(1)} y2={iso.pt(W - ARM_W - 1, 70, SEAT_H + 1)[1].toFixed(1)} stroke="rgba(255,252,245,0.24)" strokeWidth="1" />

          {/* Chaise throw pillows */}
          <path d={pMid.shell} fill={accentShade} />
          <path d={pMid.front} fill={pMid.frontFill} />
          <path d={pMid.sheen} fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="1.3" strokeLinecap="round" />
          <path d={pRight.shell} fill={sideShade} />
          <path d={pRight.front} fill={pRight.frontFill} />
          <path d={pRight.sheen} fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="1.2" strokeLinecap="round" />

          {/* Main left seat cushion */}
          <polygon points={leftSeat.front} fill={sideShade} />
          <polygon points={leftSeat.top} fill={`url(#sec-seat-${uid})`} stroke={sideShade} strokeWidth="0.9" strokeLinejoin="round" />
          <polygon points={pLeft.shadowPts} fill="rgba(42,28,18,0.18)" />
          <line x1={iso.pt(ARM_W, BACK_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(ARM_W, BACK_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(CHAISE_W0 - GAP / 2, BACK_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(CHAISE_W0 - GAP / 2, BACK_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="2.1" opacity="0.48" />
          <line x1={iso.pt(CHAISE_W0, BACK_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(CHAISE_W0, BACK_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(CHAISE_W0, MAIN_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(CHAISE_W0, MAIN_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.8" opacity="0.58" />

          <path d={pLeft.shell} fill={accentShade} />
          <path d={pLeft.front} fill={pLeft.frontFill} />
          <path d={pLeft.sheen} fill="none" stroke="rgba(255,255,255,0.52)" strokeWidth="1.4" strokeLinecap="round" />

          {/* Left armrest (closest face) */}
          <path d={leftArmFace} fill={deepShade} />
          <polygon points={leftArm.front} fill={midTone} />
          <polygon points={leftArm.top} fill={highlight} />
          <polyline points={`${iso.xy(0, BACK_D + 2, ARM_H)} ${iso.xy(ARM_W, BACK_D + 2, ARM_H)} ${iso.xy(ARM_W, MAIN_D - 2.5, ARM_H)}`} fill="none" stroke="rgba(255,252,245,0.45)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }

    case 'coffee_table': {
      // Sculpted organic oval oak coffee table with 4 true isometric splayed legs, hardcover book, tray & stoneware mug
      const iso = makeIsoProjector(26, 92, 0.94);
      const W = 82;
      const D = 50;
      const TOP_H = 38;
      const legCoords: Array<{ top: [number, number, number]; bot: [number, number, number] }> = [
        { top: [W - 14, 10, TOP_H - 4], bot: [W - 10, 6, 0] },
        { top: [14, 10, TOP_H - 4], bot: [10, 6, 0] },
        { top: [W - 14, D - 10, TOP_H - 4], bot: [W - 10, D - 6, 0] },
        { top: [14, D - 10, TOP_H - 4], bot: [10, D - 6, 0] },
      ];
      const [tcx, tcy] = iso.pt(W / 2, D / 2, TOP_H);
      const [scx, scy] = iso.pt(W / 2, D / 2, 0);
      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`ct-top-${uid}`} x1="0.86" y1="0.08" x2="0.14" y2="0.94">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="56%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`ct-rim-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={deepShade} />
              <stop offset="52%" stopColor={sideShade} />
              <stop offset="100%" stopColor={deepShade} />
            </linearGradient>
          </defs>

          {/* Soft floor shadow & 4 per-leg contact pools */}
          <ellipse cx={scx.toFixed(1)} cy={(scy + 2).toFixed(1)} rx="58" ry="18" fill="rgba(42,28,18,0.17)" />
          {legCoords.map((leg, i) => {
            const [bx, by] = iso.pt(...leg.bot);
            return <ellipse key={`ct-ao-${i}`} cx={bx.toFixed(1)} cy={(by + 0.6).toFixed(1)} rx="6" ry="2.6" fill="rgba(34,22,12,0.34)" />;
          })}

          {/* 4 splayed tapered oak joinery legs ordered back -> front */}
          {legCoords.map((leg, i) => {
            const [tx, ty] = iso.pt(...leg.top);
            const [bx, by] = iso.pt(...leg.bot);
            return (
              <g key={`ct-leg-${i}`}>
                <polygon points={legPolygon(iso, leg.top, leg.bot, 3.6, 2.2)} fill={deepShade} />
                <line x1={(tx + 1.1).toFixed(1)} y1={ty.toFixed(1)} x2={(bx + 0.8).toFixed(1)} y2={(by - 0.5).toFixed(1)} stroke={sideShade} strokeWidth="1.5" strokeLinecap="round" />
              </g>
            );
          })}

          {/* Subtle under-apron support frame */}
          <polygon points={iso.box(14, W - 14, 10, D - 10, TOP_H - 9, TOP_H - 4).front} fill={deepShade} opacity="0.9" />
          <polygon points={iso.box(14, W - 14, 10, D - 10, TOP_H - 9, TOP_H - 4).left} fill={mixColor(deepShade, '#1E140C', 0.25)} opacity="0.9" />

          {/* Thick beveled oval slab rim & sunlit tabletop */}
          <ellipse cx={tcx.toFixed(1)} cy={(tcy + 6.5).toFixed(1)} rx="62" ry="22.5" fill={`url(#ct-rim-${uid})`} />
          <ellipse cx={tcx.toFixed(1)} cy={tcy.toFixed(1)} rx="62" ry="21.8" fill={`url(#ct-top-${uid})`} stroke="rgba(255,252,245,0.48)" strokeWidth="1.2" />
          <path d={`M${(tcx - 42).toFixed(1)} ${(tcy - 1).toFixed(1)} Q${tcx.toFixed(1)} ${(tcy - 9).toFixed(1)} ${(tcx + 42).toFixed(1)} ${(tcy - 1).toFixed(1)} M${(tcx - 32).toFixed(1)} ${(tcy + 6).toFixed(1)} Q${tcx.toFixed(1)} ${(tcy + 1).toFixed(1)} ${(tcx + 30).toFixed(1)} ${(tcy + 6).toFixed(1)}`} fill="none" stroke={sideShade} strokeWidth="1.05" opacity="0.32" />

          {/* Isometric hardcover art book with cast contact shadow */}
          <polygon points={iso.pts([[18, 22, TOP_H + 0.1], [38, 22, TOP_H + 0.1], [38, 38, TOP_H + 0.1], [18, 38, TOP_H + 0.1]])} fill="rgba(42,28,18,0.2)" />
          <polygon points={iso.box(19, 39, 21, 37, TOP_H, TOP_H + 4.4).left} fill="#B8A791" />
          <polygon points={iso.box(19, 39, 21, 37, TOP_H, TOP_H + 4.4).front} fill="#EFE6D8" />
          <polygon points={iso.box(19, 39, 21, 37, TOP_H, TOP_H + 4.4).top} fill="#FAF5EC" stroke={sideShade} strokeWidth="0.7" />
          <line x1={iso.pt(23, 28, TOP_H + 4.5)[0].toFixed(1)} y1={iso.pt(23, 28, TOP_H + 4.5)[1].toFixed(1)} x2={iso.pt(34, 28, TOP_H + 4.5)[0].toFixed(1)} y2={iso.pt(34, 28, TOP_H + 4.5)[1].toFixed(1)} stroke={accentShade} strokeWidth="1.2" opacity="0.5" />

          {/* Ceramic coaster tray + isometric cylindrical stoneware mug with handle */}
          <ellipse cx={(tcx + 22).toFixed(1)} cy={(tcy + 1.5).toFixed(1)} rx="16.5" ry="6.8" fill="rgba(42,28,18,0.18)" />
          <ellipse cx={(tcx + 23).toFixed(1)} cy={(tcy + 0.5).toFixed(1)} rx="16.5" ry="6.6" fill={accentShade} />
          <ellipse cx={(tcx + 23).toFixed(1)} cy={(tcy - 1).toFixed(1)} rx="15.6" ry="6" fill={accentLight} />
          <ellipse cx={(tcx + 20.5).toFixed(1)} cy={(tcy - 1.2).toFixed(1)} rx="6" ry="2.5" fill="rgba(42,28,18,0.22)" />
          <path d={`M${(tcx + 26.5).toFixed(1)} ${(tcy - 9.5).toFixed(1)} C${(tcx + 31.5).toFixed(1)} ${(tcy - 9.5).toFixed(1)} ${(tcx + 31.5).toFixed(1)} ${(tcy - 3.5).toFixed(1)} ${(tcx + 26.5).toFixed(1)} ${(tcy - 3.5).toFixed(1)}`} fill="none" stroke="#E4DACB" strokeWidth="1.8" />
          <path d={`M${(tcx + 16.5).toFixed(1)} ${(tcy - 11.5).toFixed(1)} L${(tcx + 16.5).toFixed(1)} ${(tcy - 2).toFixed(1)} A5.2,2.1 0 0,0 ${(tcx + 26.9).toFixed(1)} ${(tcy - 2).toFixed(1)} L${(tcx + 26.9).toFixed(1)} ${(tcy - 11.5).toFixed(1)} Z`} fill="#FFFDF8" stroke={sideShade} strokeWidth="0.7" />
          <ellipse cx={(tcx + 21.7).toFixed(1)} cy={(tcy - 11.5).toFixed(1)} rx="5.2" ry="2.1" fill="#F0E8DA" stroke={sideShade} strokeWidth="0.7" />
          <ellipse cx={(tcx + 21.7).toFixed(1)} cy={(tcy - 11.3).toFixed(1)} rx="4" ry="1.4" fill="#6F4A2D" />
        </svg>
      );
    }

    case 'marble_table': {
      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`mt-drum-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={deepShade} />
              <stop offset="30%" stopColor={sideShade} />
              <stop offset="66%" stopColor={midTone} />
              <stop offset="86%" stopColor={mixColor(midTone, highlight, 0.35)} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`mt-top-${uid}`} x1="0.88" y1="0.08" x2="0.12" y2="0.95">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="56%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`mt-vase-${uid}`} x1="0.85" y1="0.1" x2="0.12" y2="0.95">
              <stop offset="0%" stopColor={accentLight} />
              <stop offset="48%" stopColor={accent} />
              <stop offset="100%" stopColor={accentShade} />
            </linearGradient>
          </defs>

          <ellipse cx="81" cy="92.5" rx="57" ry="13.5" fill="rgba(42,28,18,0.19)" />
          <ellipse cx="83" cy="90.5" rx="34" ry="10.8" fill="rgba(36,24,14,0.34)" />

          <path d="M53,51 L53,88 A30,10.2 0 0,0 113,88 L113,51 Z" fill={`url(#mt-drum-${uid})`} />
          <g strokeLinecap="round">
            <line x1="61" y1="57" x2="61" y2="91" stroke={deepShade} strokeWidth="1.4" opacity="0.22" />
            <line x1="68" y1="59" x2="68" y2="93.5" stroke="rgba(255,252,245,0.22)" strokeWidth="1.6" />
            <line x1="76" y1="60" x2="76" y2="95.5" stroke={deepShade} strokeWidth="1.2" opacity="0.16" />
            <line x1="84" y1="60" x2="84" y2="96" stroke="rgba(255,252,245,0.26)" strokeWidth="1.7" />
            <line x1="92" y1="59" x2="92" y2="95" stroke={deepShade} strokeWidth="1.2" opacity="0.16" />
            <line x1="100" y1="58" x2="100" y2="92.5" stroke="rgba(255,252,245,0.28)" strokeWidth="1.6" />
            <line x1="107" y1="55" x2="107" y2="89.5" stroke={deepShade} strokeWidth="1.2" opacity="0.2" />
          </g>
          <ellipse cx="83" cy="56" rx="34" ry="10.2" fill="rgba(36,24,14,0.24)" />

          <ellipse cx="83" cy="46.5" rx="64" ry="21.5" fill={sideShade} />
          <ellipse cx="83" cy="47.2" rx="64" ry="21.2" fill={deepShade} opacity="0.32" />
          <ellipse cx="83" cy="41.2" rx="64" ry="20.8" fill={`url(#mt-top-${uid})`} stroke="rgba(255,252,245,0.58)" strokeWidth="1.15" />
          <path d="M35 42.5 Q64 33.5 94 44 T131 38.5" fill="none" stroke={sideShade} strokeWidth="1.25" opacity="0.34" />
          <path d="M52 49.5 Q88 45.5 119 49" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.1" />
          <path d="M110 27 A56 17 0 0 1 139 39" fill="none" stroke="rgba(255,255,255,0.52)" strokeWidth="2" strokeLinecap="round" />

          <ellipse cx="79.5" cy="42.2" rx="12.5" ry="4.4" fill="rgba(42,28,18,0.18)" />
          <ellipse cx="82.6" cy="41.4" rx="9" ry="3.1" fill="rgba(34,22,12,0.34)" />
          <path d="M75,39.2 C69.8,31.5 71.2,23.2 77.6,19.4 L88.4,19.4 C94.8,23.2 96.2,31.5 91,39.2 A8.5,2.9 0 0,1 75,39.2 Z" fill={`url(#mt-vase-${uid})`} />
          <path d="M86.2,21.4 C90.4,24.8 91.2,30.6 89.2,36.8" stroke="rgba(255,253,246,0.56)" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <ellipse cx="83" cy="19.6" rx="5.8" ry="2.2" fill={accentShade} />
          <ellipse cx="83" cy="19.2" rx="5.2" ry="1.8" fill={accentLight} />
          <ellipse cx="83" cy="19.3" rx="3.9" ry="1.3" fill="#3B2E24" opacity="0.72" />
          <path d="M82.4 19 C80.5 13 76.8 9.8 73.2 8.2" stroke="#4D7149" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M83.2 19 C83.4 12.6 84 9 84.8 5.8" stroke="#4D7149" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M84 19 C87.2 12.5 90.8 9.5 95.2 7.5" stroke="#4D7149" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <ellipse cx="74.2" cy="10.2" rx="4.4" ry="2.9" fill="#648E5E" transform="rotate(-24 74.2 10.2)" />
          <ellipse cx="84.5" cy="7.4" rx="4.3" ry="3.1" fill="#78A372" transform="rotate(10 84.5 7.4)" />
          <ellipse cx="94" cy="9.6" rx="4" ry="2.7" fill="#5A8355" transform="rotate(26 94 9.6)" />
          <ellipse cx="74.8" cy="9.4" rx="1.8" ry="1" fill="#9BC094" opacity="0.55" transform="rotate(-24 74.8 9.4)" />
        </svg>
      );
    }

    case 'floor_lamp': {
      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <radialGradient id={`fl-glow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.56" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`fl-shade-${uid}`} x1="0.85" y1="0.1" x2="0.1" y2="0.9">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="55%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>

          <ellipse cx="45" cy="181" rx="26" ry="8.8" fill="rgba(42,28,18,0.22)" />
          <ellipse cx="48" cy="179" rx="20" ry="6.8" fill="rgba(34,22,12,0.4)" />
          {/* Weighted cylindrical marble/brass plinth base */}
          <path d="M30,172 L30,177 A18,6 0 0,0 66,177 L66,172 Z" fill={deepShade} />
          <ellipse cx="48" cy="172" rx="18" ry="5.8" fill={sideShade} />
          <ellipse cx="51" cy="171" rx="8.5" ry="2.5" fill="rgba(255,252,245,0.36)" />

          {/* Brushed metal column + brass collar joints */}
          <line x1="48" y1="62" x2="48" y2="172" stroke={deepShade} strokeWidth="5.4" strokeLinecap="round" />
          <line x1="49.5" y1="64" x2="49.5" y2="170" stroke={highlight} strokeWidth="1.7" opacity="0.72" />
          <rect x="44" y="128" width="8" height="4" rx="1.2" fill={sideShade} />
          <rect x="44" y="68" width="8" height="5" rx="1.5" fill={sideShade} />

          <ellipse cx="48" cy="70" rx="34" ry="22" fill={`url(#fl-glow-${uid})`} />

          {/* Tapered linen drum shade */}
          <path d="M27,20 L69,20 L78,63 C78,67 18,67 18,63 Z" fill={`url(#fl-shade-${uid})`} stroke={sideShade} strokeWidth="1.25" strokeLinejoin="round" />
          <g stroke={sideShade} strokeWidth="0.85" opacity="0.22">
            <line x1="36" y1="22" x2="31" y2="63" />
            <line x1="48" y1="22" x2="48" y2="65" />
            <line x1="60" y1="22" x2="65" y2="63" />
          </g>
          <ellipse cx="48" cy="63" rx="30" ry="5.5" fill={accent} opacity="0.78" />
          <ellipse cx="48" cy="20" rx="21" ry="4.5" fill={deepShade} opacity="0.4" />
          <ellipse cx="48" cy="20.5" rx="19" ry="3.5" fill={accentLight} opacity="0.92" />
        </svg>
      );
    }

    case 'arch_lamp': {
      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <radialGradient id={`al-glow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.54" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`al-dome-${uid}`} x1="0.85" y1="0.1" x2="0.1" y2="0.9">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="58%" stopColor={midTone} />
              <stop offset="100%" stopColor={deepShade} />
            </linearGradient>
          </defs>

          <ellipse cx="34" cy="183" rx="23" ry="7.8" fill="rgba(42,28,18,0.26)" />
          {/* Heavy turned marble cylinder plinth base */}
          <path d="M16,170 L16,179 A18,6 0 0,0 52,179 L52,170 Z" fill="#C9BEB0" />
          <path d="M16,170 L16,179 A18,6 0 0,0 34,185 L34,176 A18,6 0 0,1 16,170 Z" fill="#9E9182" />
          <ellipse cx="34" cy="170" rx="18" ry="5.8" fill="#EFE8DD" stroke="#AEA293" strokeWidth="0.8" />
          <ellipse cx="34" cy="169" rx="6.5" ry="2.2" fill={deepShade} />

          {/* Sweeping tubular arc stem */}
          <path d="M34 169 L34 84 Q34 17 97 22 L97 45" fill="none" stroke={deepShade} strokeWidth="5.4" strokeLinecap="round" />
          <path d="M35.4 167 L35.4 84 Q35.4 19 97 23.5" fill="none" stroke={highlight} strokeWidth="1.7" strokeLinecap="round" opacity="0.72" />

          <ellipse cx="97" cy="74" rx="29" ry="21" fill={`url(#al-glow-${uid})`} />

          {/* Brass swivel joint + sculpted dome shade */}
          <rect x="92" y="38" width="10" height="7" rx="2.5" fill={sideShade} />
          <path d="M72 64 A25 23 0 0 1 122 64 Z" fill={`url(#al-dome-${uid})`} stroke={deepShade} strokeWidth="1.1" />
          <path d="M84 57 A16 14 0 0 1 104 44" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="97" cy="64" rx="25" ry="6.2" fill={accent} stroke={sideShade} strokeWidth="0.95" />
          <ellipse cx="97" cy="64.5" rx="9" ry="2.6" fill="#FFFDF6" opacity="0.8" />
        </svg>
      );
    }

    case 'pendant_light': {
      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <radialGradient id={`pl-glow-${uid}`} cx="50%" cy="35%" r="58%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.46" />
              <stop offset="65%" stopColor={accentLight} stopOpacity="0.16" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`pl-dome-${uid}`} x1="0.88" y1="0.1" x2="0.12" y2="0.92">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="48%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <radialGradient id={`pl-inner-${uid}`} cx="50%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#FFFDF7" stopOpacity="0.96" />
              <stop offset="42%" stopColor={accentLight} stopOpacity="0.9" />
              <stop offset="100%" stopColor={mixColor(accent, sideShade, 0.3)} stopOpacity="0.95" />
            </radialGradient>
          </defs>

          <ellipse cx="68" cy="7.5" rx="14.5" ry="4.4" fill="rgba(42,28,18,0.18)" />
          <ellipse cx="68" cy="6" rx="13.5" ry="4" fill={deepShade} />
          <ellipse cx="68" cy="4.6" rx="12" ry="3.3" fill={midTone} />
          <line x1="68" y1="6.5" x2="68" y2="49" stroke={deepShade} strokeWidth="2.8" />
          <line x1="68.8" y1="6.5" x2="68.8" y2="48" stroke={highlight} strokeWidth="0.9" opacity="0.5" />
          <rect x="62.5" y="44.5" width="11" height="8" rx="2.6" fill={sideShade} />
          <line x1="63.5" y1="47.2" x2="72.5" y2="47.2" stroke={highlight} strokeWidth="1" opacity="0.45" />

          <ellipse cx="68" cy="96" rx="48" ry="20" fill={`url(#pl-glow-${uid})`} />

          <path d="M23 82 A45 34 0 0 1 113 82 Z" fill={`url(#pl-dome-${uid})`} stroke={deepShade} strokeWidth="0.95" strokeOpacity="0.72" />
          <path d="M78 52 A32 23 0 0 1 102 72" stroke="rgba(255,253,246,0.52)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M36 74 A30 22 0 0 1 61 54" stroke="rgba(255,255,255,0.24)" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <ellipse cx="68" cy="82" rx="44.8" ry="9.2" fill={`url(#pl-inner-${uid})`} stroke={sideShade} strokeWidth="1.1" />
          <ellipse cx="68" cy="82.6" rx="13" ry="3.8" fill="#FFFDF6" opacity="0.78" />
        </svg>
      );
    }

    case 'platform_bed': {
      // Single-source parametric isometric bed aligned flush to left wall (ISO_SLOPE = 80/178):
      // Headboard along d=0..BACK_D (w=0..W), bed body extends along +d into the room (d=0..L)
      const iso = makeIsoProjector(28, 105, 0.92);
      const W = 86;
      const L = 114;
      const BACK_D = 7;
      const LEG_H = 12;
      const FRAME_H = 22;
      const MATT_H = 34;
      const HEAD_H = 60;

      const frame = iso.box(0, W, BACK_D, L, LEG_H, FRAME_H);
      const headboard = iso.box(0, W, 0, BACK_D, LEG_H, HEAD_H);
      const mattress = iso.box(4, W - 4, BACK_D, L - 4, FRAME_H, MATT_H);
      const duvet = iso.box(2.8, W - 2.8, 34, L - 2.5, FRAME_H + 1, MATT_H + 2.8);
      const runner = iso.box(2, W - 2, 74, L - 8, MATT_H + 2.8, MATT_H + 4.4);
      const runnerSideL = iso.pts([
        [2, 74, MATT_H + 2.8],
        [2, L - 8, MATT_H + 2.8],
        [2, L - 8, FRAME_H + 3],
        [2, 74, FRAME_H + 3],
      ]);
      const runnerSideF = iso.pts([
        [2, L - 8, MATT_H + 2.8],
        [W - 2, L - 8, MATT_H + 2.8],
        [W - 2, L - 8, FRAME_H + 3],
        [2, L - 8, FRAME_H + 3],
      ]);

      const legs: Array<{ top: [number, number, number]; bot: [number, number, number] }> = [
        { top: [W - 7, 7, LEG_H + 1], bot: [W - 6, 6, 0] },
        { top: [7, 7, LEG_H + 1], bot: [6, 6, 0] },
        { top: [W - 7, L - 7, LEG_H + 1], bot: [W - 6, L - 6, 0] },
        { top: [7, L - 7, LEG_H + 1], bot: [6, L - 6, 0] },
      ];

      const makeBedPillow = (w0: number, w1: number) => {
        const wMid = (w0 + w1) / 2;
        const dTop = BACK_D + 2.5;
        const dBot = BACK_D + 24;
        const hTop = MATT_H + 12.5;
        const hBot = MATT_H + 1.2;
        return {
          shadow: iso.pts([
            [w0 - 1, BACK_D + 1, MATT_H + 0.1],
            [w1 + 1, BACK_D + 1, MATT_H + 0.1],
            [w1 + 2, dBot + 3.5, MATT_H + 0.1],
            [w0, dBot + 3, MATT_H + 0.1],
          ]),
          base: [
            `M ${iso.xy(w0, dTop, MATT_H + 0.5)}`,
            `Q ${iso.xy(wMid, dTop - 1, hTop + 1)} ${iso.xy(w1, dTop, MATT_H + 0.5)}`,
            `L ${iso.xy(w1, dBot, MATT_H + 0.5)}`,
            `Q ${iso.xy(wMid, dBot + 2, hBot)} ${iso.xy(w0, dBot, MATT_H + 0.5)} Z`,
          ].join(' '),
          top: [
            `M ${iso.xy(w0 + 1, dTop + 1, hTop)}`,
            `Q ${iso.xy(wMid, dTop, hTop + 3.2)} ${iso.xy(w1 - 1, dTop + 1, hTop)}`,
            `Q ${iso.xy(w1 + 0.8, (dTop + dBot) / 2, hTop - 3)} ${iso.xy(w1 - 1.5, dBot - 1, hBot + 3)}`,
            `Q ${iso.xy(wMid, dBot + 1.8, hBot + 1.5)} ${iso.xy(w0 + 1.5, dBot - 1, hBot + 3)}`,
            `Q ${iso.xy(w0 - 0.8, (dTop + dBot) / 2, hTop - 3)} ${iso.xy(w0 + 1, dTop + 1, hTop)} Z`,
          ].join(' '),
          crease: `M ${iso.xy(w0 + 6, dTop + 6, hTop - 1.8)} Q ${iso.xy(wMid, dTop + 5, hTop - 0.4)} ${iso.xy(w1 - 6, dTop + 6, hTop - 1.8)}`,
        };
      };

      const p1 = makeBedPillow(8, 41);
      const p2 = makeBedPillow(45, 78);

      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`bed-duvet-${uid}`} x1="0.86" y1="0.1" x2="0.12" y2="0.92">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="56%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`bed-runner-${uid}`} x1="0.82" y1="0" x2="0.18" y2="1">
              <stop offset="0%" stopColor={sideShade} />
              <stop offset="100%" stopColor={deepShade} />
            </linearGradient>
          </defs>

          <polygon points={iso.pts([[-3, -1, 0], [W + 3, -1, 0], [W + 3, L + 4, 0], [-4, L + 4, 0]])} fill="rgba(42,28,18,0.16)" />
          {legs.map((leg, i) => {
            const [cx, cy] = iso.pt(...leg.bot);
            return <ellipse key={`b-lao-${i}`} cx={cx.toFixed(1)} cy={(cy + 0.6).toFixed(1)} rx="6" ry="2.7" fill="rgba(34,22,12,0.34)" />;
          })}

          {legs.map((leg, i) => {
            const [tx, ty] = iso.pt(...leg.top);
            const [bx, by] = iso.pt(...leg.bot);
            return (
              <g key={`b-leg-${i}`}>
                <polygon points={legPolygon(iso, leg.top, leg.bot, 3.4, 2.2)} fill={WOOD.front} />
                <line x1={(tx + 1).toFixed(1)} y1={ty.toFixed(1)} x2={(bx + 0.7).toFixed(1)} y2={(by - 0.5).toFixed(1)} stroke={WOOD.highlight} strokeWidth="1.2" opacity="0.72" />
              </g>
            );
          })}

          {/* Architectural slatted oak headboard strictly aligned to left wall */}
          <polygon points={headboard.left} fill={WOOD.left} />
          <polygon points={headboard.top} fill={WOOD.highlight} />
          <polygon points={headboard.front} fill={WOOD.top} />
          <g stroke={WOOD.left} strokeWidth="1.25" opacity="0.48">
            {[14, 28, 42, 56, 70].map((w) => (
              <line key={`hb-${w}`} x1={iso.pt(w, BACK_D, HEAD_H - 3)[0].toFixed(1)} y1={iso.pt(w, BACK_D, HEAD_H - 3)[1].toFixed(1)} x2={iso.pt(w, BACK_D, FRAME_H)[0].toFixed(1)} y2={iso.pt(w, BACK_D, FRAME_H)[1].toFixed(1)} />
            ))}
          </g>
          <polyline points={`${iso.xy(0, 0, HEAD_H)} ${iso.xy(W, 0, HEAD_H)}`} fill="none" stroke="rgba(255,244,224,0.48)" strokeWidth="1.4" />

          {/* Mitered oak platform base */}
          <polygon points={frame.top} fill={WOOD.top} />
          <polygon points={frame.left} fill={WOOD.left} />
          <polygon points={frame.front} fill={WOOD.front} />
          <polyline points={`${iso.xy(0, L, FRAME_H)} ${iso.xy(W, L, FRAME_H)}`} fill="none" stroke="rgba(255,244,224,0.34)" strokeWidth="1.2" />

          {/* Crisp linen mattress */}
          <polygon points={mattress.left} fill="#D9CEBF" />
          <polygon points={mattress.front} fill="#E6DDD0" />
          <polygon points={mattress.top} fill={accentLight} />

          {/* Two plump perspective-matched pillows seated squarely on mattress & against headboard */}
          {[p2, p1].map((p, idx) => (
            <g key={`bp-${idx}`}>
              <polygon points={p.shadow} fill="rgba(42,28,18,0.16)" />
              <path d={p.base} fill="#DDD3C5" />
              <path d={p.top} fill="#FFFDF8" stroke="#E0D6C8" strokeWidth="0.7" />
              <path d={p.crease} fill="none" stroke="#EFE6D8" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          ))}

          {/* Soft folded duvet overhang + crisp linen collar */}
          <polygon points={duvet.left} fill={sideShade} />
          <polygon points={duvet.front} fill={deepShade} opacity="0.92" />
          <polygon points={duvet.top} fill={`url(#bed-duvet-${uid})`} stroke={sideShade} strokeWidth="0.8" strokeLinejoin="round" />
          <polyline points={`${iso.xy(2.8, 34, MATT_H + 2.8)} ${iso.xy(W - 2.8, 34, MATT_H + 2.8)}`} fill="none" stroke="rgba(255,252,245,0.62)" strokeWidth="2.4" strokeLinecap="round" />
          <path d={`M ${iso.xy(16, 48, MATT_H + 2.9)} Q ${iso.xy(43, 55, MATT_H + 2.9)} ${iso.xy(72, 46, MATT_H + 2.9)}`} fill="none" stroke={sideShade} strokeWidth="1.4" opacity="0.35" />

          {/* Textured knit bed runner draping smoothly over mattress foot */}
          <polygon points={runnerSideL} fill={creviceAO} opacity="0.62" />
          <polygon points={runnerSideF} fill={deepShade} opacity="0.85" />
          <polygon points={runner.top} fill={`url(#bed-runner-${uid})`} />
          <polyline points={`${iso.xy(2, 74, MATT_H + 4.4)} ${iso.xy(W - 2, 74, MATT_H + 4.4)}`} fill="none" stroke="rgba(255,252,245,0.28)" strokeWidth="1.2" />
        </svg>
      );
    }

    case 'desk': {
      // Single-source parametric isometric writing desk aligned strictly to left wall (ISO_SLOPE = 80/178)
      const iso = makeIsoProjector(20, 116, 0.94);
      const W = 124;
      const D = 56;
      const SLAB_BOT = 44;
      const SLAB_TOP = 50;
      const ped = iso.box(84, W - 4, 4, D - 4, 0, SLAB_BOT);
      const slab = iso.box(0, W, 0, D, SLAB_BOT, SLAB_TOP);

      const legs: Array<{ top: [number, number, number]; bot: [number, number, number] }> = [
        { top: [10, 8, SLAB_BOT + 1], bot: [7, 6, 0] },
        { top: [10, D - 8, SLAB_BOT + 1], bot: [7, D - 6, 0] },
      ];

      // Perspective-true open laptop sharing exact hinge edge (w=48..80, d=14)
      const lapBase = iso.pts([
        [48, 14, SLAB_TOP + 0.3],
        [78, 14, SLAB_TOP + 0.3],
        [78, 34, SLAB_TOP + 0.3],
        [48, 34, SLAB_TOP + 0.3],
      ]);
      const lapShadow = iso.pts([
        [46, 15, SLAB_TOP + 0.1],
        [79, 15, SLAB_TOP + 0.1],
        [79, 36, SLAB_TOP + 0.1],
        [46, 36, SLAB_TOP + 0.1],
      ]);
      const lapScreenBack = iso.pts([
        [48, 14, SLAB_TOP + 0.4],
        [78, 14, SLAB_TOP + 0.4],
        [78, 10, SLAB_TOP + 21],
        [48, 10, SLAB_TOP + 21],
      ]);
      const lapScreenGlass = iso.pts([
        [50, 14.3, SLAB_TOP + 2.4],
        [76, 14.3, SLAB_TOP + 2.4],
        [76, 10.6, SLAB_TOP + 19],
        [50, 10.6, SLAB_TOP + 19],
      ]);

      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`desk-top-${uid}`} x1="0.86" y1="0.08" x2="0.14" y2="0.94">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="58%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>

          {/* Soft floor shadow & grounded contact pools */}
          <polygon points={iso.pts([[-3, -1, 0], [W + 3, -1, 0], [W + 2, D + 5, 0], [-4, D + 5, 0]])} fill="rgba(42,28,18,0.16)" />
          {legs.map((leg, i) => {
            const [cx, cy] = iso.pt(...leg.bot);
            return <ellipse key={`d-lao-${i}`} cx={cx.toFixed(1)} cy={(cy + 0.6).toFixed(1)} rx="6" ry="2.6" fill="rgba(34,22,12,0.34)" />;
          })}

          {/* Tapered angled legs on left side */}
          {legs.map((leg, i) => {
            const [tx, ty] = iso.pt(...leg.top);
            const [bx, by] = iso.pt(...leg.bot);
            return (
              <g key={`d-leg-${i}`}>
                <polygon points={legPolygon(iso, leg.top, leg.bot, 3.6, 2.2)} fill={deepShade} />
                <line x1={(tx + 1.1).toFixed(1)} y1={ty.toFixed(1)} x2={(bx + 0.7).toFixed(1)} y2={(by - 0.5).toFixed(1)} stroke={sideShade} strokeWidth="1.3" opacity="0.8" />
              </g>
            );
          })}

          {/* Recessed right-side 2-drawer cabinet pedestal */}
          <polygon points={ped.left} fill={deepShade} />
          <polygon points={ped.front} fill={sideShade} />
          {/* Two inset drawer fronts with brushed brass pulls */}
          {[
            { h0: 6, h1: 22 },
            { h0: 25, h1: 40 },
          ].map((dr, idx) => (
            <g key={`dr-${idx}`}>
              <polygon
                points={iso.pts([
                  [87, D - 3.8, dr.h1],
                  [W - 7, D - 3.8, dr.h1],
                  [W - 7, D - 3.8, dr.h0],
                  [87, D - 3.8, dr.h0],
                ])}
                fill={midTone}
                stroke={deepShade}
                strokeWidth="0.9"
              />
              <line
                x1={iso.pt(96, D - 3.6, (dr.h0 + dr.h1) / 2)[0].toFixed(1)}
                y1={iso.pt(96, D - 3.6, (dr.h0 + dr.h1) / 2)[1].toFixed(1)}
                x2={iso.pt(110, D - 3.6, (dr.h0 + dr.h1) / 2)[0].toFixed(1)}
                y2={iso.pt(110, D - 3.6, (dr.h0 + dr.h1) / 2)[1].toFixed(1)}
                stroke={accent}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Solid beveled desktop slab */}
          <polygon points={slab.left} fill={deepShade} />
          <polygon points={slab.front} fill={sideShade} />
          <polygon points={slab.top} fill={`url(#desk-top-${uid})`} stroke="rgba(255,252,245,0.45)" strokeWidth="1" />
          <polyline points={`${iso.xy(0, 0, SLAB_TOP)} ${iso.xy(W, 0, SLAB_TOP)}`} fill="none" stroke="rgba(255,252,245,0.5)" strokeWidth="1.3" />

          {/* Perspective-true open laptop sharing exact hinge edge */}
          <polygon points={lapShadow} fill="rgba(42,28,18,0.2)" />
          <polygon points={lapBase} fill="#6F665D" stroke="#4D453E" strokeWidth="0.8" />
          <polygon points={iso.pts([[52, 18, SLAB_TOP + 0.45], [74, 18, SLAB_TOP + 0.45], [74, 28, SLAB_TOP + 0.45], [52, 28, SLAB_TOP + 0.45]])} fill="#4F4740" opacity="0.65" />
          <polygon points={lapScreenBack} fill="#463E38" />
          <polygon points={lapScreenGlass} fill="#E6F1F5" />
          <line x1={iso.pt(53, 12.6, SLAB_TOP + 9)[0].toFixed(1)} y1={iso.pt(53, 12.6, SLAB_TOP + 9)[1].toFixed(1)} x2={iso.pt(68, 12.6, SLAB_TOP + 9)[0].toFixed(1)} y2={iso.pt(68, 12.6, SLAB_TOP + 9)[1].toFixed(1)} stroke="#97B4C4" strokeWidth="1.5" strokeLinecap="round" />

          {/* Sketchbook on right side */}
          <polygon points={iso.pts([[90, 18, SLAB_TOP + 0.2], [112, 18, SLAB_TOP + 0.2], [112, 38, SLAB_TOP + 0.2], [90, 38, SLAB_TOP + 0.2]])} fill="rgba(42,28,18,0.16)" />
          <polygon points={iso.box(91, 111, 17, 36, SLAB_TOP, SLAB_TOP + 2.2).top} fill="#FAF5EC" stroke={sideShade} strokeWidth="0.7" />
          <polygon points={iso.box(91, 111, 17, 36, SLAB_TOP, SLAB_TOP + 2.2).front} fill="#DFD4C4" />

          {/* Brass pencil cup + grounded stoneware mug on left corner */}
          {(() => {
            const [px, py] = iso.pt(26, 22, SLAB_TOP);
            const [mx, my] = iso.pt(24, 39, SLAB_TOP);
            return (
              <>
                <ellipse cx={(px - 1).toFixed(1)} cy={(py + 0.8).toFixed(1)} rx="5.5" ry="2.2" fill="rgba(42,28,18,0.22)" />
                <line x1={(px - 2).toFixed(1)} y1={(py - 9).toFixed(1)} x2={(px - 4.5).toFixed(1)} y2={(py - 16).toFixed(1)} stroke="#C98756" strokeWidth="1.6" strokeLinecap="round" />
                <line x1={(px + 1.5).toFixed(1)} y1={(py - 9).toFixed(1)} x2={(px + 3).toFixed(1)} y2={(py - 17).toFixed(1)} stroke="#5E8068" strokeWidth="1.6" strokeLinecap="round" />
                <path d={`M${(px - 4.5).toFixed(1)} ${(py - 10).toFixed(1)} L${(px - 4.5).toFixed(1)} ${py.toFixed(1)} A4.5,1.8 0 0,0 ${(px + 4.5).toFixed(1)} ${py.toFixed(1)} L${(px + 4.5).toFixed(1)} ${(py - 10).toFixed(1)} Z`} fill="#B99052" />
                <ellipse cx={px.toFixed(1)} cy={(py - 10).toFixed(1)} rx="4.5" ry="1.8" fill="#DFBE86" />

                <ellipse cx={(mx - 1).toFixed(1)} cy={(my + 0.8).toFixed(1)} rx="5.5" ry="2.2" fill="rgba(42,28,18,0.22)" />
                <path d={`M${(mx - 4.6).toFixed(1)} ${(my - 9.2).toFixed(1)} L${(mx - 4.6).toFixed(1)} ${my.toFixed(1)} A4.6,1.8 0 0,0 ${(mx + 4.6).toFixed(1)} ${my.toFixed(1)} L${(mx + 4.6).toFixed(1)} ${(my - 9.2).toFixed(1)} Z`} fill={accent} stroke={deepShade} strokeWidth="0.7" />
                <ellipse cx={mx.toFixed(1)} cy={(my - 9.2).toFixed(1)} rx="4.6" ry="1.8" fill="#FFFDF8" />
                <ellipse cx={mx.toFixed(1)} cy={(my - 9.0).toFixed(1)} rx="3.5" ry="1.2" fill="#704B2D" />
              </>
            );
          })()}
        </svg>
      );
    }

    case 'bookshelf': {
      // Single-source parametric bookcase flush against left wall (ISO_SLOPE = 80/178)
      const iso = makeIsoProjector(18, 176, 0.92);
      const W = 76;
      const D = 28;
      const PLINTH_H = 10;
      const TOP_H = 142;
      const CAP_H = 146;

      const body = iso.box(0, W, 0, D, PLINTH_H, TOP_H);
      const plinth = iso.box(2, W - 2, 2, D - 1, 0, PLINTH_H);
      const cap = iso.box(-1.5, W + 1.5, -0.5, D + 1.5, TOP_H, CAP_H);
      const shelfHeights = [18, 56, 94];

      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`bs-front-${uid}`} x1="0.85" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="100%" stopColor={midTone} />
            </linearGradient>
          </defs>

          {/* Grounded isometric floor shadow flush against baseboard */}
          <polygon points={iso.pts([[-3, -1, 0], [W + 4, -1, 0], [W + 5, D + 7, 0], [-2, D + 7, 0]])} fill="rgba(42,28,18,0.22)" />

          {/* Recessed base plinth */}
          <polygon points={plinth.left} fill={creviceAO} />
          <polygon points={plinth.front} fill={deepShade} />

          {/* Main carcass with crisp silhouette outline so light chalk/birch reads cleanly on cream walls */}
          <polygon points={body.left} fill={deepShade} stroke={edgeLine} strokeWidth="0.9" />
          <polygon points={body.front} fill={`url(#bs-front-${uid})`} stroke={edgeLine} strokeWidth="0.9" />

          {/* Three recessed shadow-lined cubbies */}
          {shelfHeights.map((h0, idx) => {
            const h1 = h0 + 31;
            const dIn = D - 2;
            const backPoly = iso.pts([
              [6, 5, h1],
              [W - 6, 5, h1],
              [W - 6, 5, h0],
              [6, 5, h0],
            ]);
            const floorPoly = iso.pts([
              [6, 5, h0],
              [W - 6, 5, h0],
              [W - 6, dIn, h0],
              [6, dIn, h0],
            ]);
            const innerLeftPoly = iso.pts([
              [6, 5, h1],
              [6, dIn, h1],
              [6, dIn, h0],
              [6, 5, h0],
            ]);
            const shelfLip = iso.pts([
              [5, dIn, h0],
              [W - 5, dIn, h0],
              [W - 5, dIn, h0 - 4.5],
              [5, dIn, h0 - 4.5],
            ]);
            return (
              <g key={`cub-${idx}`}>
                <polygon points={backPoly} fill="#DFD3C3" />
                <polygon points={innerLeftPoly} fill="rgba(54,38,24,0.22)" />
                <polygon points={floorPoly} fill="#ECE2D4" />
                <polygon points={iso.pts([[6, 5, h1], [W - 6, 5, h1], [W - 6, 5, h1 - 6], [6, 5, h1 - 6]])} fill="rgba(54,38,24,0.16)" />
                <polygon points={shelfLip} fill={sideShade} />
              </g>
            );
          })}

          {/* Sculpted 3D props seated strictly on each shelf surface */}
          {/* Top cubby (h=94): upright books + leaning terracotta book + ceramic vase */}
          {[
            { w0: 10, w1: 17, h: 24, col: '#5C8268' },
            { w0: 17.5, w1: 24.5, h: 20, col: '#C47752' },
            { w0: 25, w1: 31, h: 25, col: '#547390' },
          ].map((b, i) => {
            const bk = iso.box(b.w0, b.w1, 10, 25, 94, 94 + b.h);
            return (
              <g key={`tb-${i}`}>
                <polygon points={bk.left} fill={mixColor(b.col, '#241810', 0.25)} />
                <polygon points={bk.front} fill={b.col} />
                <polygon points={bk.top} fill={mixColor(b.col, '#FFFDF8', 0.35)} />
              </g>
            );
          })}
          {(() => {
            const [vx, vy] = iso.pt(56, 17, 94);
            return (
              <>
                <ellipse cx={(vx - 0.8).toFixed(1)} cy={(vy + 0.4).toFixed(1)} rx="6" ry="2.2" fill="rgba(42,28,18,0.22)" />
                <path d={`M${(vx - 4.5).toFixed(1)} ${(vy - 0.2).toFixed(1)} C${(vx - 8.2).toFixed(1)} ${(vy - 7).toFixed(1)} ${(vx - 6.8).toFixed(1)} ${(vy - 13).toFixed(1)} ${(vx - 2.6).toFixed(1)} ${(vy - 15.5).toFixed(1)} L${(vx + 2.6).toFixed(1)} ${(vy - 15.5).toFixed(1)} C${(vx + 6.8).toFixed(1)} ${(vy - 13).toFixed(1)} ${(vx + 8.2).toFixed(1)} ${(vy - 7).toFixed(1)} ${(vx + 4.5).toFixed(1)} ${(vy - 0.2).toFixed(1)} Z`} fill={accent} />
                <ellipse cx={vx.toFixed(1)} cy={(vy - 15.5).toFixed(1)} rx="2.8" ry="1.1" fill={accentLight} />
                <ellipse cx={(vx + 2).toFixed(1)} cy={(vy - 19.5).toFixed(1)} rx="3.2" ry="2" fill="#6E996B" transform={`rotate(24 ${(vx + 2).toFixed(1)} ${(vy - 19.5).toFixed(1)})`} />
              </>
            );
          })()}

          {/* Middle cubby (h=56): stacked books + mini trailing pot + books */}
          {[
            { w0: 45, w1: 52, h: 24, col: '#5C8268' },
            { w0: 52.5, w1: 60, h: 21, col: '#C49552' },
            { w0: 60.5, w1: 66, h: 25, col: accent },
          ].map((b, i) => {
            const bk = iso.box(b.w0, b.w1, 10, 25, 56, 56 + b.h);
            return (
              <g key={`mb-${i}`}>
                <polygon points={bk.left} fill={mixColor(b.col, '#241810', 0.25)} />
                <polygon points={bk.front} fill={b.col} />
                <polygon points={bk.top} fill={mixColor(b.col, '#FFFDF8', 0.35)} />
              </g>
            );
          })}
          {(() => {
            const s1 = iso.box(10, 32, 11, 25, 56, 61);
            const s2 = iso.box(12, 30, 12, 24, 61, 65.5);
            return (
              <>
                <polygon points={s1.front} fill="#547390" />
                <polygon points={s1.top} fill="#FAF5EC" />
                <polygon points={s2.front} fill="#C47752" />
                <polygon points={s2.top} fill="#EFE4D2" />
              </>
            );
          })()}

          {/* Bottom cubby (h=18): books + woven storage basket */}
          {[
            { w0: 10, w1: 18, h: 23, col: '#547390' },
            { w0: 18.5, w1: 26, h: 20, col: '#C47752' },
          ].map((b, i) => {
            const bk = iso.box(b.w0, b.w1, 10, 25, 18, 18 + b.h);
            return (
              <g key={`bb-${i}`}>
                <polygon points={bk.left} fill={mixColor(b.col, '#241810', 0.25)} />
                <polygon points={bk.front} fill={b.col} />
                <polygon points={bk.top} fill={mixColor(b.col, '#FFFDF8', 0.35)} />
              </g>
            );
          })}
          {(() => {
            const bsk = iso.box(38, 66, 9, 25, 18, 36);
            return (
              <>
                <polygon points={bsk.left} fill="#8C6E4D" />
                <polygon points={bsk.front} fill="#C4A47D" />
                <polygon points={bsk.top} fill="#DEC29C" />
                <line x1={iso.pt(48, 25.1, 28)[0].toFixed(1)} y1={iso.pt(48, 25.1, 28)[1].toFixed(1)} x2={iso.pt(56, 25.1, 28)[0].toFixed(1)} y2={iso.pt(56, 25.1, 28)[1].toFixed(1)} stroke="#6B4D30" strokeWidth="2.4" strokeLinecap="round" />
              </>
            );
          })()}

          {/* Beveled crown cap */}
          <polygon points={cap.left} fill={deepShade} />
          <polygon points={cap.front} fill={sideShade} />
          <polygon points={cap.top} fill={highlight} stroke={edgeLine} strokeWidth="0.9" />
          <polyline points={`${iso.xy(-1.5, -0.5, CAP_H)} ${iso.xy(W + 1.5, -0.5, CAP_H)} ${iso.xy(W + 1.5, D + 1.5, CAP_H)}`} fill="none" stroke="rgba(255,252,245,0.5)" strokeWidth="1.2" />
        </svg>
      );
    }

    case 'plant_monstera': {
      // Asymmetrical lush 7-leaf fenestrated monstera in a ribbed matte ceramic planter
      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`mp-pot-${uid}`} x1="0.86" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={accentLight} />
              <stop offset="56%" stopColor={accent} />
              <stop offset="100%" stopColor={accentShade} />
            </linearGradient>
            <linearGradient id={`mp-leaf-${uid}`} x1="0.8" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="65%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>

          <ellipse cx="64" cy="142" rx="35" ry="9" fill="rgba(42,28,18,0.23)" />
          <ellipse cx="64" cy="140" rx="22" ry="6.5" fill="rgba(36,24,14,0.34)" />

          <path d="M38 96 L90 96 L82 140 A18,4.8 0 0,1 46 140 Z" fill={`url(#mp-pot-${uid})`} />
          <path d="M41 112 Q64 117 87 112 M44 126 Q64 130 84 126" fill="none" stroke={accentShade} strokeWidth="1" opacity="0.3" />
          <ellipse cx="64" cy="94" rx="29.5" ry="7.4" fill={accent} stroke={accentShade} strokeWidth="0.9" />
          <ellipse cx="64" cy="92.5" rx="28.5" ry="6.2" fill={accentLight} />
          <ellipse cx="64" cy="93" rx="23" ry="4.4" fill="#463325" />

          {/* Varied asymmetrical curved stems */}
          <g stroke={deepShade} strokeWidth="2.9" fill="none" strokeLinecap="round">
            <path d="M62 92 C52 68 38 56 24 52" />
            <path d="M66 92 C76 66 92 50 103 44" />
            <path d="M64 92 C60 60 58 40 60 22" />
            <path d="M63 92 C48 76 40 68 33 66" />
            <path d="M66 92 C80 76 88 70 96 68" />
            <path d="M65 92 C70 64 74 48 80 34" />
          </g>

          {/* Shaded rear leaves */}
          <path d="M34 62 C18 54 14 71 27 80 C35 84 46 79 48 70 C50 63 42 59 34 62 Z" fill={sideShade} />
          <path d="M96 61 C111 54 114 72 101 80 C93 84 82 79 80 70 C78 63 87 58 96 61 Z" fill={sideShade} />
          <path d="M78 24 C67 24 63 36 70 43 C77 49 90 45 92 36 C94 28 86 24 78 24 Z" fill={sideShade} />

          {/* Sunlit split-leaf Monstera blades */}
          <path d="M30 39 C14 34 7 48 16 58 L24 54 L19 61 C26 68 41 64 45 54 C49 46 41 40 30 39 Z" fill={`url(#mp-leaf-${uid})`} />
          <path d="M40 52 L19 46" stroke={highlight} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />

          <path d="M99 30 C114 25 121 39 112 49 L105 45 L109 53 C103 60 89 56 85 46 C81 38 89 32 99 30 Z" fill={`url(#mp-leaf-${uid})`} />
          <path d="M89 44 L109 38" stroke={highlight} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />

          <path d="M58 12 C42 13 38 28 45 38 L52 34 L48 42 C54 47 66 47 71 41 L67 33 L74 37 C80 27 74 11 58 12 Z" fill={`url(#mp-leaf-${uid})`} />
          <path d="M59 41 L59 18" stroke={highlight} strokeWidth="1.5" strokeLinecap="round" opacity="0.72" />

          {/* Small bright front shoot */}
          <path d="M68 62 C59 61 56 71 63 77 C69 81 78 78 79 71 C80 65 74 62 68 62 Z" fill={mixColor(midTone, highlight, 0.25)} />
          <path d="M67 74 L68 65" stroke={highlight} strokeWidth="1.1" strokeLinecap="round" opacity="0.72" />
        </svg>
      );
    }

    case 'fiddle_tree': {
      // Sculpted botanical specimen tree: ribbed stoneware/woven urn, branching trunk,
      // and 10 layered violin-shaped waxy leaves with midribs (replaces primitive 3-oval tree).
      const leafShape = (cx: number, cy: number, rx: number, ry: number, rot: number, fill: string, rib = true) => (
        <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
          <path
            d={`M0,${ry} C${-rx * 0.9},${ry * 0.5} ${-rx * 0.65},${ry * 0.05} ${-rx * 0.52},${-ry * 0.12} C${-rx * 1.05},${-ry * 0.35} ${-rx * 0.92},${-ry * 0.92} 0,${-ry} C${rx * 0.92},${-ry * 0.92} ${rx * 1.05},${-ry * 0.35} ${rx * 0.52},${-ry * 0.12} C${rx * 0.65},${ry * 0.05} ${rx * 0.9},${ry * 0.5} 0,${ry} Z`}
            fill={fill}
          />
          {rib && (
            <>
              <line x1="0" y1={(ry * 0.8).toFixed(1)} x2="0" y2={(-ry * 0.78).toFixed(1)} stroke={highlight} strokeWidth="1.2" strokeLinecap="round" opacity="0.62" />
              <line x1="0" y1={(ry * 0.15).toFixed(1)} x2={(-rx * 0.52).toFixed(1)} y2={(-ry * 0.15).toFixed(1)} stroke={highlight} strokeWidth="0.8" strokeLinecap="round" opacity="0.4" />
              <line x1="0" y1={(-ry * 0.12).toFixed(1)} x2={(rx * 0.52).toFixed(1)} y2={(-ry * 0.4).toFixed(1)} stroke={highlight} strokeWidth="0.8" strokeLinecap="round" opacity="0.4" />
            </>
          )}
        </g>
      );

      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`ft-pot-${uid}`} x1="0.86" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={accentLight} />
              <stop offset="56%" stopColor={accent} />
              <stop offset="100%" stopColor={accentShade} />
            </linearGradient>
            <linearGradient id={`ft-leaf-${uid}`} x1="0.8" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="60%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>

          <ellipse cx="68" cy="184" rx="34" ry="8.6" fill="rgba(42,28,18,0.23)" />
          <ellipse cx="68" cy="182" rx="21" ry="6" fill="rgba(36,24,14,0.34)" />

          {/* Ribbed stoneware/woven urn planter */}
          <path d="M42 135 L94 135 L85 182 A17,4.5 0 0,1 51 182 Z" fill={`url(#ft-pot-${uid})`} />
          <path d="M45 151 Q68 156 91 151 M48 166 Q68 170 88 166" fill="none" stroke={accentShade} strokeWidth="1.15" opacity="0.32" />
          <ellipse cx="68" cy="133" rx="29.5" ry="7.2" fill={accent} stroke={accentShade} strokeWidth="0.9" />
          <ellipse cx="68" cy="131.5" rx="28.5" ry="6.2" fill={accentLight} />
          <ellipse cx="68" cy="132" rx="22.5" ry="4.2" fill="#463325" />

          {/* Organic branching woody trunk */}
          <path d="M68 132 C65 104 70 76 66 36" stroke="#68472E" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M67 96 C54 84 44 76 34 72" stroke="#68472E" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <path d="M67 86 C80 74 90 66 100 62" stroke="#68472E" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M67 66 C56 56 48 48 42 42" stroke="#68472E" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M67 60 C78 50 86 42 94 36" stroke="#68472E" strokeWidth="2.8" fill="none" strokeLinecap="round" />

          {/* Back shaded foliage tier */}
          {leafShape(42, 92, 13, 21, -54, deepShade, false)}
          {leafShape(94, 86, 13, 21, 52, deepShade, false)}
          {leafShape(64, 62, 14, 22, -14, sideShade, false)}
          {leafShape(82, 54, 13, 20, 26, sideShade, false)}

          {/* Mid sunlit tier */}
          {leafShape(35, 70, 14, 23, -44, sideShade)}
          {leafShape(100, 62, 14, 22, 42, `url(#ft-leaf-${uid})`)}
          {leafShape(46, 44, 13.5, 22, -32, `url(#ft-leaf-${uid})`)}
          {leafShape(90, 38, 13.5, 21, 32, `url(#ft-leaf-${uid})`)}

          {/* Crown sunlit hero leaves */}
          {leafShape(66, 30, 14, 23, -8, `url(#ft-leaf-${uid})`)}
          {leafShape(70, 68, 12.5, 19, 12, mixColor(midTone, highlight, 0.28))}
        </svg>
      );
    }

    case 'wall_art': {
      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`wa-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="100%" stopColor={midTone} />
            </linearGradient>
          </defs>

          {[8, 67, 126].map((x, idx) => (
            <g key={x}>
              <rect x={x - 3} y="15" width="49" height="92" rx="3.2" fill="rgba(42,28,18,0.18)" />
              <rect x={x + 2.2} y="11" width="48" height="91" rx="2.8" fill="#523A26" />
              <rect x={x} y="9" width="48" height="91" rx="2.8" fill={`url(#wa-bg-${uid})`} stroke="#7B5B3F" strokeWidth="4.2" />
              <rect x={x + 5.5} y="14.5" width="37" height="80" rx="1.2" fill="none" stroke="rgba(54,38,24,0.2)" strokeWidth="1.2" />
              {idx === 0 && (
                <>
                  <circle cx={x + 24} cy="45" r="12.5" fill={accent} opacity="0.88" />
                  <path d={`M${x + 11} 84 Q${x + 24} 58 ${x + 37} 84 Z`} fill={sideShade} opacity="0.72" />
                </>
              )}
              {idx === 1 && (
                <>
                  <path d={`M${x + 10} 84 Q${x + 24} 28 ${x + 38} 84 Z`} fill={secondary} opacity="0.82" />
                  <circle cx={x + 24} cy="33" r="6.5" fill={accent} />
                </>
              )}
              {idx === 2 && (
                <>
                  <path d={`M${x + 13} 76 Q${x + 24} 42 ${x + 35} 30`} fill="none" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
                  <ellipse cx={x + 21} cy="44" rx="7" ry="4" fill={accent} opacity="0.85" transform={`rotate(-30 ${x + 21} 44)`} />
                  <ellipse cx={x + 29} cy="56" rx="7.5" ry="4.2" fill={sideShade} opacity="0.8" transform={`rotate(24 ${x + 29} 56)`} />
                  <circle cx={x + 24} cy="69" r="5" fill={accentLight} opacity="0.9" />
                </>
              )}
              <polygon points={`${x + 4},13 ${x + 25},13 ${x + 4},50`} fill="rgba(255,255,255,0.22)" />
            </g>
          ))}
        </svg>
      );
    }

    case 'armchair': {
      const iso = makeIsoProjector(15, 96, 1);
      const W = 58;
      const D = 60;
      const BACK_W = 13;
      const ARM_D = 10.5;
      const LEG_H = 14;
      const PLINTH_H = 19;
      const SEAT_H = 31.5;
      const ARM_H = 38.5;
      const BACK_H = 54;

      const pillowBase = mixColor('#EFE5D5', accent, 0.28);
      const pillowLight = mixColor(pillowBase, '#FFFDF9', 0.44);
      const pillowShade = mixColor(pillowBase, '#4A3525', 0.24);

      const legs: Array<{ top: [number, number, number]; bot: [number, number, number] }> = [
        { top: [W - 8.5, 8.5, LEG_H + 0.8], bot: [W - 6.8, 6.8, 0] },
        { top: [8.5, 8.5, LEG_H + 0.8], bot: [6.8, 6.8, 0] },
        { top: [W - 8.5, D - 8.5, LEG_H + 0.8], bot: [W - 6.8, D - 6.8, 0] },
        { top: [8.5, D - 8.5, LEG_H + 0.8], bot: [6.8, D - 6.8, 0] },
      ];

      const isBackView = facing === 'back_left' || facing === 'back_right';
      const mirrorX = facing === 'front_right' || facing === 'back_right';
      const flipTransform = mirrorX ? `translate(${spec.viewBoxWidth}, 0) scale(-1, 1)` : undefined;

      if (isBackView) {
        // Parametric 3/4 rear view: backrest sits on the near-right edge (d = D-BACK_D..D)
        // and the seat/cushion open cleanly toward -d (up-left), facing a table at smaller u.
        const BACK_D = 12.5;
        const ARM_W = 10.5;
        const plinth = iso.box(0, W, 0, D, LEG_H, PLINTH_H);
        const back = iso.box(0, W, D - BACK_D, D, PLINTH_H, BACK_H);
        const farArm = iso.box(W - ARM_W, W, 0, D - BACK_D, PLINTH_H, ARM_H);
        const nearArm = iso.box(0, ARM_W, 0, D - BACK_D, PLINTH_H, ARM_H);
        const seat = iso.box(ARM_W, W - ARM_W, 0.4, D - BACK_D, PLINTH_H, SEAT_H);

        const pW0 = ARM_W + 5;
        const pW1 = W - ARM_W - 5;
        const pWMid = (pW0 + pW1) / 2;
        const pHBot = SEAT_H + 0.5;
        const pHTop = SEAT_H + 17.5;
        const pHMid = (pHBot + pHTop) / 2;
        const pDBot = D - BACK_D - 8.5;
        const pDTop = D - BACK_D - 2.2;
        const pDMid = (pDBot + pDTop) / 2 - 1;
        const pBackOff = 3.2;

        const backPillowFront = [
          `M ${iso.xy(pW0 + 2, pDBot, pHBot)}`,
          `Q ${iso.xy(pWMid, pDBot - 1.2, pHBot - 0.5)} ${iso.xy(pW1 - 2, pDBot, pHBot)}`,
          `Q ${iso.xy(pW1 + 1, pDMid, pHMid)} ${iso.xy(pW1 - 1.5, pDTop, pHTop)}`,
          `Q ${iso.xy(pWMid, pDTop - 1, pHTop + 1.4)} ${iso.xy(pW0 + 1.5, pDTop, pHTop)}`,
          `Q ${iso.xy(pW0 - 1, pDMid, pHMid)} ${iso.xy(pW0 + 2, pDBot, pHBot)} Z`,
        ].join(' ');

        const backPillowRear = [
          `M ${iso.xy(pW0 + 1.5, pDBot + pBackOff, pHBot + 0.4)}`,
          `Q ${iso.xy(pWMid, pDBot + pBackOff - 1, pHBot)} ${iso.xy(pW1 - 1.5, pDBot + pBackOff, pHBot + 0.4)}`,
          `Q ${iso.xy(pW1 + 0.8, pDMid + pBackOff, pHMid)} ${iso.xy(pW1 - 1.2, pDTop + pBackOff, pHTop + 0.6)}`,
          `Q ${iso.xy(pWMid, pDTop + pBackOff - 0.8, pHTop + 1.8)} ${iso.xy(pW0 + 1.2, pDTop + pBackOff, pHTop + 0.6)}`,
          `Q ${iso.xy(pW0 - 0.8, pDMid + pBackOff, pHMid)} ${iso.xy(pW0 + 1.5, pDBot + pBackOff, pHBot + 0.4)} Z`,
        ].join(' ');

        const nearArmLeftPath = [
          `M ${iso.xy(0, 0, PLINTH_H)}`,
          `L ${iso.xy(0, 0, ARM_H - 3.4)}`,
          `Q ${iso.xy(0, 0, ARM_H)} ${iso.xy(0, 4.5, ARM_H)}`,
          `L ${iso.xy(0, D - BACK_D, ARM_H)}`,
          `L ${iso.xy(0, D - BACK_D, PLINTH_H)} Z`,
        ].join(' ');

        const backOuterTop0 = iso.pt(0, D, BACK_H);
        const backOuterTop1 = iso.pt(W, D, BACK_H);
        const backOuterBot0 = iso.pt(0, D, PLINTH_H);
        const backOuterBot1 = iso.pt(W, D, PLINTH_H);
        const seam1Top = iso.pt(W * 0.34, D, BACK_H - 1.2);
        const seam1Bot = iso.pt(W * 0.34, D, PLINTH_H + 1.2);
        const seam2Top = iso.pt(W * 0.66, D, BACK_H - 1.2);
        const seam2Bot = iso.pt(W * 0.66, D, PLINTH_H + 1.2);

        return (
          <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
            <defs>
              <linearGradient id={`ac-b-outer-${uid}`} x1="0.85" y1="0" x2="0.15" y2="1">
                <stop offset="0%" stopColor={midTone} />
                <stop offset="56%" stopColor={sideShade} />
                <stop offset="100%" stopColor={mixColor(sideShade, deepShade, 0.42)} />
              </linearGradient>
              <linearGradient id={`ac-b-top-${uid}`} x1="0.85" y1="0.15" x2="0.15" y2="0.85">
                <stop offset="0%" stopColor={highlight} />
                <stop offset="100%" stopColor={mixColor(midTone, highlight, 0.24)} />
              </linearGradient>
              <linearGradient id={`ac-b-seat-${uid}`} x1="0.8" y1="0.1" x2="0.2" y2="0.95">
                <stop offset="0%" stopColor={highlight} />
                <stop offset="60%" stopColor={mixColor(midTone, highlight, 0.16)} />
                <stop offset="100%" stopColor={midTone} />
              </linearGradient>
              <linearGradient id={`ac-b-arm-${uid}`} x1="0.15" y1="0" x2="0.85" y2="1">
                <stop offset="0%" stopColor={sideShade} />
                <stop offset="100%" stopColor={deepShade} />
              </linearGradient>
            </defs>

            <g transform={flipTransform}>
              <polygon points={iso.pts([[-4, -3, 0], [W + 3, -3, 0], [W + 2, D + 5, 0], [-5, D + 5, 0]])} fill="rgba(42,28,18,0.14)" />
              <polygon points={iso.pts([[1, 2, 0], [W - 1, 2, 0], [W - 2, D + 1, 0], [0, D + 1, 0]])} fill="rgba(42,28,18,0.12)" />
              {legs.map((leg, i) => {
                const [cx, cy] = iso.pt(...leg.bot);
                return <ellipse key={`acb-leg-ao-${i}`} cx={cx.toFixed(1)} cy={(cy + 0.6).toFixed(1)} rx="6" ry="2.6" fill="rgba(34,22,12,0.34)" />;
              })}

              {legs.map((leg, i) => {
                const [tx, ty] = iso.pt(...leg.top);
                const [bx, by] = iso.pt(...leg.bot);
                return (
                  <g key={`acb-leg-${i}`}>
                    <polygon points={legPolygon(iso, leg.top, leg.bot, 3.3, 2.1)} fill={WOOD.front} />
                    <line x1={(tx + 1.1).toFixed(1)} y1={ty.toFixed(1)} x2={(bx + 0.7).toFixed(1)} y2={(by - 0.5).toFixed(1)} stroke={WOOD.highlight} strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
                    <line x1={(tx - 1.8).toFixed(1)} y1={ty.toFixed(1)} x2={(bx - 1.2).toFixed(1)} y2={(by - 0.4).toFixed(1)} stroke={WOOD.left} strokeWidth="1.1" strokeLinecap="round" opacity="0.68" />
                  </g>
                );
              })}

              <polygon points={plinth.top} fill={WOOD.top} />
              <polygon points={plinth.left} fill={WOOD.left} />
              <polygon points={plinth.front} fill={WOOD.front} />
              <polyline points={`${iso.xy(0, 0, PLINTH_H)} ${iso.xy(0, D, PLINTH_H)} ${iso.xy(W, D, PLINTH_H)}`} fill="none" stroke="rgba(36,22,12,0.44)" strokeWidth="1.4" />

              {/* Far (top-right) arm opening toward the table */}
              <polygon points={farArm.back} fill={sideShade} />
              <polygon points={farArm.right} fill={midTone} />
              <polygon points={farArm.top} fill={`url(#ac-b-top-${uid})`} />

              {/* Seat cushion opening cleanly toward -d (up-left) */}
              <polygon points={seat.back} fill={sideShade} />
              <polygon points={seat.top} fill={`url(#ac-b-seat-${uid})`} stroke={sideShade} strokeWidth="0.9" strokeLinejoin="round" />
              <line x1={iso.pt(ARM_W, 0.4, SEAT_H)[0].toFixed(1)} y1={iso.pt(ARM_W, 0.4, SEAT_H)[1].toFixed(1)} x2={iso.pt(W - ARM_W, 0.4, SEAT_H)[0].toFixed(1)} y2={iso.pt(W - ARM_W, 0.4, SEAT_H)[1].toFixed(1)} stroke="rgba(255,252,245,0.42)" strokeWidth="1.2" />

              {/* Lumbar pillow tucked inside backrest facing toward the table */}
              <path d={backPillowRear} fill={pillowShade} />
              <path d={backPillowFront} fill={pillowLight} />

              {/* Near (front-left) sculpted arm profile */}
              <polygon points={nearArm.back} fill={sideShade} />
              <path d={nearArmLeftPath} fill={`url(#ac-b-arm-${uid})`} />
              <polygon points={nearArm.top} fill={`url(#ac-b-top-${uid})`} />
              <polyline points={`${iso.xy(0, 3, ARM_H)} ${iso.xy(0, D - BACK_D, ARM_H)}`} fill="none" stroke="rgba(255,252,245,0.4)" strokeWidth="1.2" strokeLinecap="round" />

              {/* Backrest on the near-right edge (viewer sees crafted outer back + top crest) */}
              <polygon points={back.left} fill={deepShade} />
              <polygon points={back.right} fill={midTone} />
              <polygon
                points={`${backOuterTop0[0].toFixed(1)},${backOuterTop0[1].toFixed(1)} ${backOuterTop1[0].toFixed(1)},${backOuterTop1[1].toFixed(1)} ${backOuterBot1[0].toFixed(1)},${backOuterBot1[1].toFixed(1)} ${backOuterBot0[0].toFixed(1)},${backOuterBot0[1].toFixed(1)}`}
                fill={`url(#ac-b-outer-${uid})`}
              />
              <polygon points={back.top} fill={`url(#ac-b-top-${uid})`} />
              {/* Subtle vertical upholstery piping seams on outer back */}
              <line x1={seam1Top[0].toFixed(1)} y1={seam1Top[1].toFixed(1)} x2={seam1Bot[0].toFixed(1)} y2={seam1Bot[1].toFixed(1)} stroke={creviceAO} strokeWidth="1" opacity="0.28" />
              <line x1={seam2Top[0].toFixed(1)} y1={seam2Top[1].toFixed(1)} x2={seam2Bot[0].toFixed(1)} y2={seam2Bot[1].toFixed(1)} stroke={creviceAO} strokeWidth="1" opacity="0.28" />
              <polyline points={`${iso.xy(0, D, BACK_H)} ${iso.xy(W, D, BACK_H)}`} fill="none" stroke="rgba(255,252,245,0.5)" strokeWidth="1.8" strokeLinecap="round" />
              <polyline points={`${iso.xy(0, D - BACK_D, BACK_H)} ${iso.xy(W, D - BACK_D, BACK_H)}`} fill="none" stroke="rgba(255,252,245,0.34)" strokeWidth="1.1" strokeLinecap="round" />
              <polyline points={`${iso.xy(0, D, PLINTH_H)} ${iso.xy(W, D, PLINTH_H)}`} fill="none" stroke="rgba(36,22,12,0.42)" strokeWidth="1.1" />
            </g>
          </svg>
        );
      }

      const plinth = iso.box(0, W, 0, D, LEG_H, PLINTH_H);
      const back = iso.box(W - BACK_W, W, 0, D, PLINTH_H, BACK_H);
      const farArm = iso.box(0, W - BACK_W, 0, ARM_D, PLINTH_H, ARM_H);
      const nearArm = iso.box(0, W - BACK_W, D - ARM_D, D, PLINTH_H, ARM_H);
      const seat = iso.box(0.4, W - BACK_W, ARM_D, D - ARM_D, PLINTH_H, SEAT_H);

      const pD0 = ARM_D + 5.5;
      const pD1 = D - ARM_D - 5.5;
      const pDMid = (pD0 + pD1) / 2;
      const pHBot = SEAT_H + 0.2;
      const pHTop = SEAT_H + 17.5;
      const pHMid = (pHBot + pHTop) / 2;
      const pWBot = W - BACK_W - 7.8;
      const pWTop = W - BACK_W - 1.8;
      const pWMid = (pWBot + pWTop) / 2 - 1.1;
      const pBackOff = 3.2;

      const pillowFrontPath = [
        `M ${iso.xy(pWBot, pD0 + 2.2, pHBot)}`,
        `Q ${iso.xy(pWBot - 1.4, pDMid, pHBot - 0.6)} ${iso.xy(pWBot, pD1 - 2.2, pHBot)}`,
        `Q ${iso.xy(pWMid, pD1 + 1.1, pHMid)} ${iso.xy(pWTop, pD1 - 1.6, pHTop)}`,
        `Q ${iso.xy(pWTop - 1.1, pDMid, pHTop + 1.2)} ${iso.xy(pWTop, pD0 + 1.6, pHTop)}`,
        `Q ${iso.xy(pWMid, pD0 - 1.1, pHMid)} ${iso.xy(pWBot, pD0 + 2.2, pHBot)} Z`,
      ].join(' ');

      const pillowShellPath = [
        `M ${iso.xy(pWBot + pBackOff, pD0 + 1.8, pHBot + 0.3)}`,
        `Q ${iso.xy(pWBot + pBackOff - 1.2, pDMid, pHBot - 0.3)} ${iso.xy(pWBot + pBackOff, pD1 - 1.8, pHBot + 0.3)}`,
        `Q ${iso.xy(pWMid + pBackOff, pD1 + 0.8, pHMid)} ${iso.xy(pWTop + pBackOff, pD1 - 1.4, pHTop + 0.5)}`,
        `Q ${iso.xy(pWTop + pBackOff - 0.8, pDMid, pHTop + 1.7)} ${iso.xy(pWTop + pBackOff, pD0 + 1.4, pHTop + 0.5)}`,
        `Q ${iso.xy(pWMid + pBackOff, pD0 - 0.8, pHMid)} ${iso.xy(pWBot + pBackOff, pD0 + 1.8, pHBot + 0.3)} Z`,
      ].join(' ');

      const pillowShadowPts = iso.pts([
        [W - BACK_W - 0.4, pD0 + 0.8, SEAT_H + 0.1],
        [W - BACK_W - 0.4, pD1 + 1.8, SEAT_H + 0.1],
        [pWBot - 3.6, pD1 + 2.4, SEAT_H + 0.1],
        [pWBot - 3.2, pD0 + 1.6, SEAT_H + 0.1],
      ]);
      const pillowSheen = `M ${iso.xy(pWTop - 0.4, pD0 + 4, pHTop - 0.6)} Q ${iso.xy(pWTop - 1.2, pDMid, pHTop + 0.6)} ${iso.xy(pWTop - 0.4, pD1 - 4, pHTop - 0.6)}`;

      const backFrontTop = iso.pt(W - BACK_W, D, BACK_H);
      const backFrontBot = iso.pt(W - BACK_W, D, PLINTH_H);
      const backBackTop = iso.pt(W - BACK_W, 0, BACK_H);
      const backBackBot = iso.pt(W - BACK_W, 0, PLINTH_H);
      const nearArmSidePath = [
        `M ${iso.xy(0, D, PLINTH_H)}`,
        `L ${iso.xy(0, D, ARM_H - 3.4)}`,
        `Q ${iso.xy(0, D, ARM_H)} ${iso.xy(4.5, D, ARM_H)}`,
        `L ${iso.xy(W - BACK_W, D, ARM_H)}`,
        `L ${iso.xy(W - BACK_W, D, PLINTH_H)} Z`,
      ].join(' ');

      return (
        <svg viewBox={vb} className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`ac-back-in-${uid}`} x1="0.8" y1="0" x2="0.15" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="52%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`ac-back-top-${uid}`} x1="0.85" y1="0.15" x2="0.15" y2="0.85">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="100%" stopColor={mixColor(midTone, highlight, 0.28)} />
            </linearGradient>
            <linearGradient id={`ac-seat-top-${uid}`} x1="0.82" y1="0.1" x2="0.18" y2="0.95">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="56%" stopColor={mixColor(midTone, highlight, 0.2)} />
              <stop offset="100%" stopColor={midTone} />
            </linearGradient>
            <linearGradient id={`ac-arm-out-${uid}`} x1="0.85" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`ac-arm-top-${uid}`} x1="0.85" y1="0.1" x2="0.15" y2="0.9">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="100%" stopColor={mixColor(midTone, highlight, 0.18)} />
            </linearGradient>
          </defs>

          <g transform={flipTransform}>
            <polygon points={iso.pts([[-4, -3, 0], [W + 3, -3, 0], [W + 2, D + 5, 0], [-5, D + 5, 0]])} fill="rgba(42,28,18,0.14)" />
            <polygon points={iso.pts([[1, 2, 0], [W - 1, 2, 0], [W - 2, D + 1, 0], [0, D + 1, 0]])} fill="rgba(42,28,18,0.12)" />
            {legs.map((leg, i) => {
              const [cx, cy] = iso.pt(...leg.bot);
              return <ellipse key={`ac-leg-ao-${i}`} cx={cx.toFixed(1)} cy={(cy + 0.6).toFixed(1)} rx="6" ry="2.6" fill="rgba(34,22,12,0.34)" />;
            })}

            {legs.map((leg, i) => {
              const [tx, ty] = iso.pt(...leg.top);
              const [bx, by] = iso.pt(...leg.bot);
              return (
                <g key={`ac-leg-${i}`}>
                  <polygon points={legPolygon(iso, leg.top, leg.bot, 3.3, 2.1)} fill={WOOD.front} />
                  <line x1={(tx + 1.1).toFixed(1)} y1={ty.toFixed(1)} x2={(bx + 0.7).toFixed(1)} y2={(by - 0.5).toFixed(1)} stroke={WOOD.highlight} strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
                  <line x1={(tx - 1.8).toFixed(1)} y1={ty.toFixed(1)} x2={(bx - 1.2).toFixed(1)} y2={(by - 0.4).toFixed(1)} stroke={WOOD.left} strokeWidth="1.1" strokeLinecap="round" opacity="0.68" />
                </g>
              );
            })}

            <polygon points={plinth.top} fill={WOOD.top} />
            <polygon points={plinth.left} fill={WOOD.left} />
            <polygon points={plinth.front} fill={WOOD.front} />
            <polyline points={`${iso.xy(0, 0, PLINTH_H)} ${iso.xy(0, D, PLINTH_H)} ${iso.xy(W, D, PLINTH_H)}`} fill="none" stroke="rgba(36,22,12,0.44)" strokeWidth="1.4" />

            <polygon points={back.front} fill={sideShade} />
            <polygon points={back.top} fill={`url(#ac-back-top-${uid})`} />
            <polygon points={`${backBackTop[0].toFixed(1)},${backBackTop[1].toFixed(1)} ${backFrontTop[0].toFixed(1)},${backFrontTop[1].toFixed(1)} ${backFrontBot[0].toFixed(1)},${backFrontBot[1].toFixed(1)} ${backBackBot[0].toFixed(1)},${backBackBot[1].toFixed(1)}`} fill={`url(#ac-back-in-${uid})`} />
            <polyline points={`${iso.xy(W, 0, BACK_H)} ${iso.xy(W, D, BACK_H)}`} fill="none" stroke="rgba(255,252,245,0.5)" strokeWidth="1.8" strokeLinecap="round" />

            <polygon points={farArm.left} fill={deepShade} />
            <polygon points={farArm.front} fill={sideShade} />
            <polygon points={farArm.top} fill={`url(#ac-arm-top-${uid})`} />
            <polyline points={`${iso.xy(2, 0, ARM_H)} ${iso.xy(W - BACK_W, 0, ARM_H)}`} fill="none" stroke="rgba(255,252,245,0.44)" strokeWidth="1.3" strokeLinecap="round" />

            <polygon points={seat.left} fill={deepShade} />
            <polygon points={seat.top} fill={`url(#ac-seat-top-${uid})`} stroke={sideShade} strokeWidth="0.9" strokeLinejoin="round" />
            <line x1={iso.pt(W - BACK_W, ARM_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(W - BACK_W, ARM_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(W - BACK_W, D - ARM_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(W - BACK_W, D - ARM_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="2.2" opacity="0.48" />
            <line x1={iso.pt(0.4, ARM_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(0.4, ARM_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(W - BACK_W, ARM_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(W - BACK_W, ARM_D, SEAT_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.6" opacity="0.42" />
            <line x1={iso.pt(0.4, ARM_D, SEAT_H)[0].toFixed(1)} y1={iso.pt(0.4, ARM_D, SEAT_H)[1].toFixed(1)} x2={iso.pt(0.4, D - ARM_D, SEAT_H)[0].toFixed(1)} y2={iso.pt(0.4, D - ARM_D, SEAT_H)[1].toFixed(1)} stroke="rgba(255,252,245,0.36)" strokeWidth="1.2" />
            <polygon points={pillowShadowPts} fill="rgba(42,28,18,0.22)" />

            <path d={pillowShellPath} fill={pillowShade} />
            <path d={pillowFrontPath} fill={pillowLight} />
            <path d={pillowSheen} fill="none" stroke="rgba(255,255,255,0.58)" strokeWidth="1.4" strokeLinecap="round" />

            <polygon points={nearArm.left} fill={deepShade} />
            <path d={nearArmSidePath} fill={`url(#ac-arm-out-${uid})`} />
            <polygon points={nearArm.top} fill={`url(#ac-arm-top-${uid})`} />
            <polyline points={`${iso.xy(3, D - ARM_D, ARM_H)} ${iso.xy(W - BACK_W, D - ARM_D, ARM_H)} ${iso.xy(W - BACK_W, D, ARM_H)}`} fill="none" stroke="rgba(255,252,245,0.44)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            <line x1={iso.pt(W - BACK_W, D, ARM_H)[0].toFixed(1)} y1={iso.pt(W - BACK_W, D, ARM_H)[1].toFixed(1)} x2={iso.pt(W - BACK_W, D, PLINTH_H)[0].toFixed(1)} y2={iso.pt(W - BACK_W, D, PLINTH_H)[1].toFixed(1)} stroke={creviceAO} strokeWidth="1.2" opacity="0.46" />
            <polyline points={`${iso.xy(0, D, PLINTH_H)} ${iso.xy(W - BACK_W, D, PLINTH_H)}`} fill="none" stroke="rgba(36,22,12,0.38)" strokeWidth="1" />
          </g>
        </svg>
      );
    }
  }
}
