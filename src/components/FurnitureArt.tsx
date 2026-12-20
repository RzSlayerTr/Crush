import { useId } from 'react';
import { FurnitureKind, FurnitureStyleOption } from '../game/types';

interface FurnitureArtProps {
  kind: FurnitureKind;
  style: FurnitureStyleOption;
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

// Exact slope ratio of ROOM_VIEWBOX floor diamond (dy / dx = 80 / 178)
const ISO_SLOPE = 80 / 178;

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
  });
  return { pt, pts, xy, box };
}

/**
 * Stylized 3D isometric furniture illustrations with smooth bevels, directional window lighting
 * (from front-right), crevice ambient occlusion, and grounded contact shadows aligned to isoLayout.ts.
 */
export function FurnitureArt({
  kind,
  style,
  className = 'w-full h-full',
  preserveAspectRatio = 'xMidYMid meet',
}: FurnitureArtProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `${kind}-${style.id}-${reactId}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const { primary, secondary, accent } = style;

  // Cohesive 3D material shading tones derived from each variant's palette
  const highlight = mixColor(primary, '#FFFDF7', 0.44);
  const midTone = primary;
  const sideShade = mixColor(primary, secondary, 0.58);
  const deepShade = mixColor(secondary, '#2E2016', 0.34);
  const creviceAO = mixColor(secondary, '#241810', 0.58);
  const accentLight = mixColor(accent, '#FFFDF8', 0.36);
  const accentShade = mixColor(accent, '#3A281B', 0.28);

  switch (kind) {
    case 'rug':
    case 'statement_rug': {
      const isStatement = kind === 'statement_rug';
      return (
        <svg viewBox="0 0 220 112" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`rug-top-${uid}`} x1="0.85" y1="0.15" x2="0.15" y2="0.9">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="48%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>
          {/* Soft perimeter ambient occlusion under woven pile */}
          <polygon points="110,10 211,57 110,106 9,57" fill="rgba(42,28,18,0.14)" />
          <polygon points="110,12 208,57 110,103 12,57" fill="rgba(42,28,18,0.12)" />
          {/* 3D woven pile front-left & front-right thickness rim */}
          <polygon points="14,52 110,97 110,102 14,57" fill={deepShade} />
          <polygon points="206,52 110,97 110,102 206,57" fill={sideShade} />
          {/* Main woven rug face */}
          <polygon
            points="110,7 206,52 110,97 14,52"
            fill={`url(#rug-top-${uid})`}
            stroke={mixColor(secondary, '#4A3525', 0.25)}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Subtle woven textile ribs following isometric direction */}
          <g stroke={highlight} strokeWidth="0.9" opacity="0.26">
            <line x1="62" y1="30" x2="158" y2="75" />
            <line x1="78" y1="22" x2="174" y2="67" />
            <line x1="94" y1="15" x2="190" y2="60" />
            <line x1="46" y1="37" x2="142" y2="82" />
            <line x1="30" y1="45" x2="126" y2="90" />
          </g>
          {/* Recessed border motif */}
          <polygon
            points="110,17 185,52 110,87 35,52"
            fill="none"
            stroke={accent}
            strokeWidth={isStatement ? '3' : '2.2'}
            strokeDasharray={isStatement ? 'none' : '7 4'}
            opacity="0.82"
          />
          {isStatement && (
            <>
              <polygon
                points="110,27 164,52 110,77 56,52"
                fill="none"
                stroke={accentLight}
                strokeWidth="1.4"
                opacity="0.7"
              />
              <polygon
                points="110,36 144,52 110,68 76,52"
                fill={accent}
                opacity="0.26"
                stroke={accent}
                strokeWidth="1.5"
              />
            </>
          )}
          {/* Top-right window highlight edge */}
          <polyline
            points="14,52 110,7 206,52"
            fill="none"
            stroke="rgba(255,252,245,0.45)"
            strokeWidth="1.3"
          />
        </svg>
      );
    }

    case 'sofa': {
      // Single-source parametric isometric Scandinavian sofa aligned exactly to ROOM_VIEWBOX slope (80/178).
      // Local 3D axes: w = left->right along back wall (0..148), d = back->front facing room (0..62), h = floor->up (0..57).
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

      const woodTop = '#8C6340';
      const woodFront = '#6D4A2E';
      const woodLeft = '#4F341F';
      const woodHighlight = '#A87A52';

      const plinth = iso.box(0, W, 0, D, LEG_H, PLINTH_H);
      const back = iso.box(0, W, 0, BACK_D, PLINTH_H, BACK_H);
      const rightArm = iso.box(W - ARM_W, W, BACK_D, D, PLINTH_H, ARM_H);
      const leftArm = iso.box(0, ARM_W, BACK_D, D, PLINTH_H, ARM_H);
      const rightSeat = iso.box(MID_W + GAP / 2, W - ARM_W, BACK_D, SEAT_D, PLINTH_H, SEAT_H);
      const leftSeat = iso.box(ARM_W, MID_W - GAP / 2, BACK_D, SEAT_D, PLINTH_H, SEAT_H);

      // Builds a plump rounded pillow resting on seat h=SEAT_H and leaning back against backrest d=BACK_D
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

      // Tapered Scandinavian legs strictly ordered back -> front (d - w ascending)
      const legs: Array<{ top: [number, number, number]; bot: [number, number, number] }> = [
        { top: [W - 9, 9, LEG_H + 0.8], bot: [W - 7.2, 7.2, 0] },
        { top: [W - 9, D - 9, LEG_H + 0.8], bot: [W - 7.2, D - 7.2, 0] },
        { top: [9, 9, LEG_H + 0.8], bot: [7.2, 7.2, 0] },
        { top: [9, D - 9, LEG_H + 0.8], bot: [7.2, D - 7.2, 0] },
      ];

      // Tapered leg polygon builder (thicker at plinth join, sleek taper at floor)
      const legPoly = (top: [number, number, number], bot: [number, number, number]) => {
        const [tx, ty] = iso.pt(...top);
        const [bx, by] = iso.pt(...bot);
        return `${(tx - 3.6).toFixed(1)},${ty.toFixed(1)} ${(tx + 3.6).toFixed(1)},${ty.toFixed(1)} ${(bx + 2.2).toFixed(1)},${by.toFixed(1)} ${(bx - 2.2).toFixed(1)},${by.toFixed(1)}`;
      };

      // Rounded top edge bevel highlight strings
      const backLeftTop = iso.pt(0, 0, BACK_H);
      const backRightTop = iso.pt(W, 0, BACK_H);
      const backLeftFrontTop = iso.pt(0, BACK_D, BACK_H);
      const backRightFrontTop = iso.pt(W, BACK_D, BACK_H);
      const backLeftFrontBot = iso.pt(0, BACK_D, PLINTH_H);
      const backRightFrontBot = iso.pt(W, BACK_D, PLINTH_H);
      const backLeftBot = iso.pt(0, 0, PLINTH_H);

      const leftArmFacePath = [
        `M ${iso.xy(0, BACK_D, PLINTH_H)}`,
        `L ${iso.xy(0, BACK_D, ARM_H - 3)}`,
        `Q ${iso.xy(0, BACK_D + 1.2, ARM_H)} ${iso.xy(0, BACK_D + 5, ARM_H)}`,
        `L ${iso.xy(0, D - 4.5, ARM_H)}`,
        `Q ${iso.xy(0, D, ARM_H)} ${iso.xy(0, D, ARM_H - 4.5)}`,
        `L ${iso.xy(0, D, PLINTH_H)} Z`,
      ].join(' ');

      const rightArmInnerPath = [
        `M ${iso.xy(W - ARM_W, BACK_D, PLINTH_H)}`,
        `L ${iso.xy(W - ARM_W, BACK_D, ARM_H - 3)}`,
        `Q ${iso.xy(W - ARM_W, BACK_D + 1.2, ARM_H)} ${iso.xy(W - ARM_W, BACK_D + 5, ARM_H)}`,
        `L ${iso.xy(W - ARM_W, D - 4.5, ARM_H)}`,
        `Q ${iso.xy(W - ARM_W, D, ARM_H)} ${iso.xy(W - ARM_W, D, ARM_H - 4.5)}`,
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
        <svg viewBox="0 0 240 164" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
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

          {/* 1. Unified soft ambient floor shadow & 4 grounded leg contact pools (floor h=0) */}
          <polygon
            points={iso.pts([
              [-4, -1, 0],
              [W + 4, -1, 0],
              [W + 2, D + 5, 0],
              [-6, D + 5, 0],
            ])}
            fill="rgba(42,28,18,0.13)"
          />
          <polygon
            points={iso.pts([
              [1, 3, 0],
              [W - 1, 3, 0],
              [W - 2, D + 1, 0],
              [0, D + 1, 0],
            ])}
            fill="rgba(42,28,18,0.12)"
          />
          {legs.map((leg, i) => {
            const [cx, cy] = iso.pt(...leg.bot);
            return (
              <ellipse
                key={`leg-ao-${i}`}
                cx={cx.toFixed(1)}
                cy={(cy + 0.6).toFixed(1)}
                rx="6.2"
                ry="2.8"
                fill="rgba(34,22,12,0.34)"
              />
            );
          })}

          {/* 2. Four tapered dark walnut legs seated flush on h=0 */}
          {legs.map((leg, i) => {
            const [tx, ty] = iso.pt(...leg.top);
            const [bx, by] = iso.pt(...leg.bot);
            return (
              <g key={`leg-${i}`}>
                <polygon points={legPoly(leg.top, leg.bot)} fill={woodFront} />
                <line
                  x1={(tx + 1.2).toFixed(1)}
                  y1={ty.toFixed(1)}
                  x2={(bx + 0.8).toFixed(1)}
                  y2={(by - 0.5).toFixed(1)}
                  stroke={woodHighlight}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <line
                  x1={(tx - 2).toFixed(1)}
                  y1={ty.toFixed(1)}
                  x2={(bx - 1.3).toFixed(1)}
                  y2={(by - 0.4).toFixed(1)}
                  stroke={woodLeft}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>
            );
          })}

          {/* 3. Solid dark walnut base plinth (h=13..19) */}
          <polygon points={plinth.top} fill={woodTop} />
          <polygon points={plinth.left} fill={woodLeft} />
          <polygon points={plinth.front} fill={woodFront} />
          {/* Crisp top edge chamfer & underside shadow line */}
          <polyline
            points={`${iso.xy(0, D, PLINTH_H)} ${iso.xy(W, D, PLINTH_H)}`}
            fill="none"
            stroke="rgba(36,22,12,0.45)"
            strokeWidth="1.6"
          />
          <polyline
            points={`${iso.xy(0, D, LEG_H)} ${iso.xy(W, D, LEG_H)}`}
            fill="none"
            stroke={woodLeft}
            strokeWidth="1"
          />

          {/* 4. Unified continuous backrest (w=0..W, d=0..14, h=19..57) */}
          <polygon points={back.left} fill={deepShade} />
          <path
            d={`M ${backLeftBot[0].toFixed(1)},${backLeftBot[1].toFixed(1)} L ${backLeftTop[0].toFixed(1)},${(backLeftTop[1] + 5).toFixed(1)} Q ${backLeftTop[0].toFixed(1)},${backLeftTop[1].toFixed(1)} ${(backLeftTop[0] + 4).toFixed(1)},${(backLeftTop[1] - 1.6).toFixed(1)} L ${(backRightTop[0] - 4).toFixed(1)},${(backRightTop[1] + 1.6).toFixed(1)} Q ${backRightTop[0].toFixed(1)},${(backRightTop[1] + 1).toFixed(1)} ${backRightFrontTop[0].toFixed(1)},${(backRightFrontTop[1] + 5).toFixed(1)} L ${backRightFrontBot[0].toFixed(1)},${backRightFrontBot[1].toFixed(1)} L ${backLeftFrontBot[0].toFixed(1)},${backLeftFrontBot[1].toFixed(1)} Z`}
            fill={deepShade}
          />
          {/* Continuous top face of backrest */}
          <polygon
            points={`${(backLeftTop[0] + 2).toFixed(1)},${backLeftTop[1].toFixed(1)} ${(backRightTop[0] - 2).toFixed(1)},${backRightTop[1].toFixed(1)} ${backRightFrontTop[0].toFixed(1)},${(backRightFrontTop[1] + 2).toFixed(1)} ${backLeftFrontTop[0].toFixed(1)},${(backLeftFrontTop[1] + 2).toFixed(1)}`}
            fill={`url(#sofa-back-t-${uid})`}
          />
          {/* Unified soft front backrest face */}
          <polygon
            points={`${backLeftFrontTop[0].toFixed(1)},${(backLeftFrontTop[1] + 2).toFixed(1)} ${backRightFrontTop[0].toFixed(1)},${(backRightFrontTop[1] + 2).toFixed(1)} ${backRightFrontBot[0].toFixed(1)},${backRightFrontBot[1].toFixed(1)} ${backLeftFrontBot[0].toFixed(1)},${backLeftFrontBot[1].toFixed(1)}`}
            fill={`url(#sofa-back-f-${uid})`}
          />
          {/* Subtle single tailored vertical stitch line at center — keeps backrest unified */}
          <line
            x1={iso.pt(MID_W, BACK_D, BACK_H - 1)[0].toFixed(1)}
            y1={iso.pt(MID_W, BACK_D, BACK_H - 1)[1].toFixed(1)}
            x2={iso.pt(MID_W, BACK_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(MID_W, BACK_D, SEAT_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="1.2"
            opacity="0.32"
          />
          {/* Crisp window light rim along top ridge of backrest */}
          <line
            x1={(backLeftTop[0] + 5).toFixed(1)}
            y1={(backLeftTop[1] - 0.5).toFixed(1)}
            x2={(backRightTop[0] - 4).toFixed(1)}
            y2={(backRightTop[1] + 1).toFixed(1)}
            stroke="rgba(255,252,245,0.52)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* 5. Right symmetrical armrest (behind right seat cushion in painter's order) */}
          <polygon points={rightArm.front} fill={midTone} />
          <path d={rightArmInnerPath} fill={sideShade} />
          <polygon points={rightArmTopPts} fill={`url(#sofa-arm-t-${uid})`} />
          <polyline
            points={`${iso.xy(W - ARM_W, BACK_D + 2, ARM_H)} ${iso.xy(W, BACK_D + 2, ARM_H)} ${iso.xy(W, D - 2.5, ARM_H)}`}
            fill="none"
            stroke="rgba(255,252,245,0.44)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={`${iso.xy(W - ARM_W, D, PLINTH_H)} ${iso.xy(W, D, PLINTH_H)}`}
            fill="none"
            stroke={creviceAO}
            strokeWidth="1"
            opacity="0.55"
          />

          {/* 6. Right seat cushion (exact symmetry with left seat cushion) */}
          <polygon points={rightSeat.front} fill={`url(#sofa-seat-f-${uid})`} />
          <polygon
            points={rightSeat.top}
            fill={`url(#sofa-seat-t-${uid})`}
            stroke={sideShade}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Subtle pillow contact shadow + right cushion seam */}
          <polygon points={rightPillow.shadowPts} fill="rgba(42,28,18,0.18)" />
          <line
            x1={iso.pt(MID_W + GAP / 2, BACK_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(MID_W + GAP / 2, BACK_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(W - ARM_W, BACK_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(W - ARM_W, BACK_D, SEAT_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="2.2"
            opacity="0.48"
          />
          <line
            x1={iso.pt(W - ARM_W, BACK_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(W - ARM_W, BACK_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(W - ARM_W, SEAT_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(W - ARM_W, SEAT_D, SEAT_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="1.6"
            opacity="0.45"
          />
          <line
            x1={iso.pt(MID_W + GAP / 2, SEAT_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(MID_W + GAP / 2, SEAT_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(W - ARM_W, SEAT_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(W - ARM_W, SEAT_D, SEAT_H)[1].toFixed(1)}
            stroke="rgba(255,252,245,0.36)"
            strokeWidth="1.2"
          />

          {/* 7. Right throw pillow resting squarely on seat & leaning against backrest */}
          <path d={rightPillow.shellPath} fill={accentShade} />
          <path d={rightPillow.frontPath} fill={accent} />
          <path
            d={rightPillow.topSheen}
            fill="none"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* 8. Left seat cushion (closest seat cushion) */}
          <polygon points={leftSeat.front} fill={`url(#sofa-seat-f-${uid})`} />
          <polygon
            points={leftSeat.top}
            fill={`url(#sofa-seat-t-${uid})`}
            stroke={sideShade}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Subtle pillow contact shadow, backrest crease AO, and front cushion highlight */}
          <polygon points={leftPillow.shadowPts} fill="rgba(42,28,18,0.18)" />
          <line
            x1={iso.pt(ARM_W, BACK_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(ARM_W, BACK_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(MID_W - GAP / 2, BACK_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(MID_W - GAP / 2, BACK_D, SEAT_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="2.2"
            opacity="0.48"
          />
          {/* Clean center vertical seam between the two seat cushions */}
          <line
            x1={iso.pt(MID_W, BACK_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(MID_W, BACK_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(MID_W, SEAT_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(MID_W, SEAT_D, SEAT_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="1.8"
            opacity="0.62"
          />
          <line
            x1={iso.pt(MID_W, SEAT_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(MID_W, SEAT_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(MID_W, SEAT_D, PLINTH_H)[0].toFixed(1)}
            y2={iso.pt(MID_W, SEAT_D, PLINTH_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="1.6"
            opacity="0.58"
          />
          <line
            x1={iso.pt(ARM_W, SEAT_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(ARM_W, SEAT_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(MID_W - GAP / 2, SEAT_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(MID_W - GAP / 2, SEAT_D, SEAT_H)[1].toFixed(1)}
            stroke="rgba(255,252,245,0.4)"
            strokeWidth="1.2"
          />

          {/* 9. Left throw pillow resting squarely on seat & leaning against backrest */}
          <path d={leftPillow.shellPath} fill={accentShade} />
          <path d={leftPillow.frontPath} fill={accentLight} />
          <path
            d={leftPillow.topSheen}
            fill="none"
            stroke="rgba(255,255,255,0.56)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* 10. Left symmetrical armrest (closest face, flush on oak plinth & backrest) */}
          <path d={leftArmFacePath} fill={`url(#sofa-arm-l-${uid})`} />
          <polygon points={leftArm.front} fill={midTone} />
          <polygon points={leftArmTopPts} fill={`url(#sofa-arm-t-${uid})`} />
          <polyline
            points={`${iso.xy(0, BACK_D + 2, ARM_H)} ${iso.xy(ARM_W, BACK_D + 2, ARM_H)} ${iso.xy(ARM_W, D - 2.5, ARM_H)}`}
            fill="none"
            stroke="rgba(255,252,245,0.46)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Crisp seam where left arm meets front edge & plinth */}
          <polyline
            points={`${iso.xy(ARM_W, D, ARM_H - 1.5)} ${iso.xy(ARM_W, D, PLINTH_H)}`}
            fill="none"
            stroke={creviceAO}
            strokeWidth="1.1"
            opacity="0.45"
          />
          <polyline
            points={`${iso.xy(0, BACK_D, PLINTH_H)} ${iso.xy(0, D, PLINTH_H)} ${iso.xy(ARM_W, D, PLINTH_H)}`}
            fill="none"
            stroke="rgba(36,22,12,0.42)"
            strokeWidth="1"
          />
        </svg>
      );
    }

    case 'sectional_sofa': {
      // True 3/4 isometric L-sectional: main back run along left wall + forward-right chaise wing
      return (
        <svg viewBox="0 0 220 140" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`sec-top-${uid}`} x1="0.8" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="55%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`sec-throw-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={accentLight} />
              <stop offset="100%" stopColor={accentShade} />
            </linearGradient>
          </defs>

          {/* Grounded multi-point contact shadows */}
          <polygon points="20,92 132,42 204,76 142,106 102,124 62,108" fill="rgba(42,28,18,0.19)" />
          <ellipse cx="28" cy="95" rx="7" ry="3.3" fill="rgba(36,24,14,0.34)" />
          <ellipse cx="66" cy="113" rx="7.5" ry="3.6" fill="rgba(36,24,14,0.36)" />
          <ellipse cx="142" cy="123" rx="8.5" ry="4" fill="rgba(36,24,14,0.38)" />
          <ellipse cx="195" cy="97" rx="7.5" ry="3.6" fill="rgba(36,24,14,0.35)" />

          {/* Tapered oak legs */}
          <path
            d="M30 82 L28 95 M67 100 L66 113 M142 108 L142 123 M193 84 L195 97"
            stroke="#6C492E"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Solid oak L-shaped plinth */}
          <polygon points="24,80 68,101 124,75 80,54" fill="#6F4C31" />
          <polygon points="94,76 142,109 198,83 150,50" fill="#7D5738" />
          <polygon points="24,80 68,101 68,107 24,86" fill="#543822" />
          <polygon points="94,92 142,115 142,121 94,98" fill="#543822" />
          <polygon points="142,115 198,89 198,95 142,121" fill="#8A613F" />

          {/* Backrest run along left wall (-24.2deg) */}
          <path
            d="M24,62 Q24,52 34,48 L136,4 C144,1 150,6 150,15 L150,48 L30,94 Z"
            fill={deepShade}
          />
          <path
            d="M29,60 Q29,51 39,47 L134,6 C141,3 146,8 146,16 L146,46 L32,91 Z"
            fill={`url(#sec-top-${uid})`}
          />
          <path
            d="M36,48 L135,5"
            stroke="rgba(255,252,245,0.46)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Left armrest */}
          <path d="M17,55 Q17,46 26,43 L49,54 Q56,58 56,68 L56,96 L17,77 Z" fill={sideShade} />
          <path d="M19,55 Q19,48 27,50 L47,59 Q53,62 53,70 L53,92 L19,76 Z" fill={midTone} />

          {/* Seat cushions: left + center */}
          <polygon
            points="44,68 87,49 118,64 75,83"
            fill={`url(#sec-top-${uid})`}
            stroke={sideShade}
            strokeWidth="1.2"
          />
          <polygon points="44,68 75,83 75,97 44,82" fill={deepShade} />
          <polygon points="75,83 118,64 118,78 75,97" fill={sideShade} />

          <polygon
            points="87,49 130,30 161,45 118,64"
            fill={`url(#sec-top-${uid})`}
            stroke={sideShade}
            strokeWidth="1.2"
          />

          {/* Extended chaise lounge wing projecting forward-right */}
          <polygon
            points="100,72 150,49 196,71 146,94"
            fill={`url(#sec-top-${uid})`}
            stroke={sideShade}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <polygon points="100,72 146,94 146,110 100,88" fill={deepShade} />
          <polygon points="146,94 196,71 196,87 146,110" fill={sideShade} />

          {/* Right outer chaise arm */}
          <path
            d="M138,20 Q146,16 154,20 L193,38 Q201,42 201,52 L201,75 L182,84 L138,63 Z"
            fill={`url(#sec-top-${uid})`}
          />
          <polygon points="182,54 201,45 201,75 182,84" fill={sideShade} />
          <path
            d="M148,20 L192,40"
            stroke="rgba(255,252,245,0.42)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />

          {/* Crevice AO lines */}
          <line x1="87" y1="49" x2="118" y2="64" stroke={creviceAO} strokeWidth="2" />
          <line
            x1="42"
            y1="67"
            x2="146"
            y2="21"
            stroke={creviceAO}
            strokeWidth="2.2"
            opacity="0.5"
          />

          {/* Draped herringbone throw blanket on chaise */}
          <path
            d="M130,68 L168,51 L188,61 L150,79 L148,96 L128,87 Z"
            fill={`url(#sec-throw-${uid})`}
          />
          <path
            d="M140,70 L172,56"
            stroke="rgba(255,252,245,0.45)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Three layered plump accent pillows */}
          <g transform="translate(46, 46) rotate(-18)">
            <rect x="0" y="0" width="23" height="21" rx="6.5" fill={accentShade} />
            <rect x="1.5" y="-1" width="21" height="19" rx="6" fill={accentLight} />
          </g>
          <g transform="translate(108, 19) rotate(-14)">
            <rect x="0" y="0" width="24" height="21" rx="6.5" fill={accentShade} />
            <rect x="1.5" y="-1" width="22" height="19" rx="6" fill={accent} />
          </g>
          <g transform="translate(131, 24) rotate(14)">
            <rect x="0" y="0" width="19" height="17" rx="5.5" fill={highlight} />
          </g>
        </svg>
      );
    }

    case 'coffee_table': {
      // Sculpted 3/4 isometric organic oval oak coffee table with splayed joinery legs & tabletop props
      return (
        <svg viewBox="0 0 160 104" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`ct-top-${uid}`} x1="0.85" y1="0.1" x2="0.15" y2="0.95">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="55%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`ct-rim-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={deepShade} />
              <stop offset="55%" stopColor={sideShade} />
              <stop offset="100%" stopColor={deepShade} />
            </linearGradient>
          </defs>

          {/* Grounded shadow & per-leg contact shadows (floor anchor ~90% Y = 93.6) */}
          <ellipse cx="80" cy="83" rx="56" ry="15" fill="rgba(42,28,18,0.18)" />
          <ellipse cx="38" cy="83" rx="6.5" ry="3" fill="rgba(36,24,14,0.34)" />
          <ellipse cx="78" cy="94" rx="7" ry="3.2" fill="rgba(36,24,14,0.36)" />
          <ellipse cx="122" cy="80" rx="6.5" ry="3" fill="rgba(36,24,14,0.34)" />

          {/* Splayed tapered joinery legs */}
          <path
            d="M44 55 L38 83 M80 61 L78 94 M116 54 L122 80 M78 44 L80 68"
            stroke={deepShade}
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <path
            d="M44 55 L38 82 M80 62 L78 93 M116 54 L122 79"
            stroke={sideShade}
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Thick beveled slab rim */}
          <ellipse cx="80" cy="48" rx="60" ry="21" fill={`url(#ct-rim-${uid})`} />
          {/* Sunlit isometric slab top */}
          <ellipse
            cx="80"
            cy="42"
            rx="60"
            ry="20.5"
            fill={`url(#ct-top-${uid})`}
            stroke="rgba(255,252,245,0.45)"
            strokeWidth="1.2"
          />
          {/* Subtle wood-grain arcs */}
          <path
            d="M38 41 Q78 33 122 41 M48 48 Q84 42 114 48"
            fill="none"
            stroke={sideShade}
            strokeWidth="1.1"
            opacity="0.34"
          />

          {/* Hardcover design book with cast contact shadow */}
          <polygon points="44,44 65,36 79,43 58,51" fill="rgba(42,28,18,0.22)" />
          <polygon points="43,41 64,33 78,40 57,48" fill="#DED3C3" />
          <polygon points="43,41 57,48 57,52 43,45" fill="#B5A48E" />
          <polygon points="57,48 78,40 78,44 57,52" fill="#9E8C76" />
          <polygon points="43,39 64,31 78,38 57,46" fill="#FAF5EC" />

          {/* Ceramic serving tray + stoneware coffee mug */}
          <ellipse cx="101" cy="43" rx="17" ry="7.2" fill="rgba(42,28,18,0.18)" />
          <ellipse cx="101" cy="41.5" rx="17" ry="7" fill={accentShade} />
          <ellipse cx="101" cy="40" rx="16.2" ry="6.4" fill={accentLight} />
          <ellipse cx="97" cy="39.5" rx="5.5" ry="2.4" fill="rgba(42,28,18,0.22)" />
          <rect
            x="92"
            y="29"
            width="10"
            height="10.5"
            rx="2.6"
            fill="#FFFDF9"
            stroke={sideShade}
            strokeWidth="0.9"
          />
          <ellipse cx="97" cy="29.5" rx="5" ry="2" fill="#7D5638" />
        </svg>
      );
    }

    case 'marble_table': {
      // Sculpted fluted travertine/marble drum table with beveled stone top & grounded glazed vase
      return (
        <svg
          viewBox="0 0 166 108"
          className={className}
          preserveAspectRatio={preserveAspectRatio}
          aria-hidden="true"
        >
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

          {/* Grounded circular drum contact shadow (floor anchor ~90% Y = 97) */}
          <ellipse cx="81" cy="92.5" rx="57" ry="13.5" fill="rgba(42,28,18,0.19)" />
          <ellipse cx="83" cy="90.5" rx="34" ry="10.8" fill="rgba(36,24,14,0.34)" />

          {/* Fluted sculptural pedestal drum */}
          <path d="M53,51 L53,88 A30,10.2 0 0,0 113,88 L113,51 Z" fill={`url(#mt-drum-${uid})`} />
          {/* Refined subtle vertical flute shading */}
          <g strokeLinecap="round">
            <line x1="61" y1="57" x2="61" y2="91" stroke={deepShade} strokeWidth="1.4" opacity="0.22" />
            <line x1="68" y1="59" x2="68" y2="93.5" stroke="rgba(255,252,245,0.22)" strokeWidth="1.6" />
            <line x1="76" y1="60" x2="76" y2="95.5" stroke={deepShade} strokeWidth="1.2" opacity="0.16" />
            <line x1="84" y1="60" x2="84" y2="96" stroke="rgba(255,252,245,0.26)" strokeWidth="1.7" />
            <line x1="92" y1="59" x2="92" y2="95" stroke={deepShade} strokeWidth="1.2" opacity="0.16" />
            <line x1="100" y1="58" x2="100" y2="92.5" stroke="rgba(255,252,245,0.28)" strokeWidth="1.6" />
            <line x1="107" y1="55" x2="107" y2="89.5" stroke={deepShade} strokeWidth="1.2" opacity="0.2" />
          </g>
          {/* Under-slab ambient occlusion shadow ring */}
          <ellipse cx="83" cy="56" rx="34" ry="10.2" fill="rgba(36,24,14,0.24)" />

          {/* Beveled stone slab rim */}
          <ellipse cx="83" cy="46.5" rx="64" ry="21.5" fill={sideShade} />
          <ellipse cx="83" cy="47.2" rx="64" ry="21.2" fill={deepShade} opacity="0.32" />
          {/* Sunlit stone slab top */}
          <ellipse
            cx="83"
            cy="41.2"
            rx="64"
            ry="20.8"
            fill={`url(#mt-top-${uid})`}
            stroke="rgba(255,252,245,0.58)"
            strokeWidth="1.15"
          />
          {/* Subtle organic stone veining & window sheen */}
          <path
            d="M35 42.5 Q64 33.5 94 44 T131 38.5"
            fill="none"
            stroke={sideShade}
            strokeWidth="1.25"
            opacity="0.34"
          />
          <path
            d="M52 49.5 Q88 45.5 119 49"
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1.1"
          />
          <path
            d="M110 27 A56 17 0 0 1 139 39"
            fill="none"
            stroke="rgba(255,255,255,0.52)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Grounded glazed stoneware vase casting soft directional shadow (light from right-wall window) */}
          <ellipse cx="79.5" cy="42.2" rx="12.5" ry="4.4" fill="rgba(42,28,18,0.18)" />
          <ellipse cx="82.6" cy="41.4" rx="9" ry="3.1" fill="rgba(34,22,12,0.34)" />
          {/* Curved 3D vase silhouette with perspective-matched elliptical foot */}
          <path
            d="M75,39.2 C69.8,31.5 71.2,23.2 77.6,19.4 L88.4,19.4 C94.8,23.2 96.2,31.5 91,39.2 A8.5,2.9 0 0,1 75,39.2 Z"
            fill={`url(#mt-vase-${uid})`}
          />
          {/* Subtle window specular highlight on right shoulder */}
          <path
            d="M86.2,21.4 C90.4,24.8 91.2,30.6 89.2,36.8"
            stroke="rgba(255,253,246,0.56)"
            strokeWidth="2.1"
            fill="none"
            strokeLinecap="round"
          />
          {/* Turned stoneware collar rim & dark recessed interior */}
          <ellipse cx="83" cy="19.6" rx="5.8" ry="2.2" fill={accentShade} />
          <ellipse cx="83" cy="19.2" rx="5.2" ry="1.8" fill={accentLight} />
          <ellipse cx="83" cy="19.3" rx="3.9" ry="1.3" fill="#3B2E24" opacity="0.72" />
          {/* Organic eucalyptus foliage sprigs */}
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
        <svg viewBox="0 0 96 196" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <radialGradient id={`fl-glow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.58" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`fl-shade-${uid}`} x1="0.85" y1="0.1" x2="0.1" y2="0.9">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="55%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>

          {/* Strengthened two-tier floor contact shadow + directional ambient falloff */}
          <ellipse cx="45" cy="180" rx="26" ry="9" fill="rgba(42,28,18,0.22)" />
          <ellipse cx="48" cy="178" rx="20" ry="6.8" fill="rgba(34,22,12,0.4)" />
          <ellipse cx="48" cy="175" rx="18" ry="6" fill={deepShade} />
          <ellipse cx="48" cy="172.5" rx="17.5" ry="5.5" fill={sideShade} />
          <ellipse cx="51" cy="171.5" rx="9" ry="2.6" fill="rgba(255,252,245,0.34)" />

          {/* Brushed metal column with specular highlight */}
          <line
            x1="48"
            y1="62"
            x2="48"
            y2="172"
            stroke={deepShade}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="49.5"
            y1="64"
            x2="49.5"
            y2="170"
            stroke={highlight}
            strokeWidth="1.8"
            opacity="0.72"
          />

          {/* Soft ambient downward light pool */}
          <ellipse cx="48" cy="70" rx="34" ry="22" fill={`url(#fl-glow-${uid})`} />

          {/* Pleated / linen tapered drum shade */}
          <path
            d="M27,20 L69,20 L78,63 C78,67 18,67 18,63 Z"
            fill={`url(#fl-shade-${uid})`}
            stroke={sideShade}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Subtle vertical linen pleats */}
          <g stroke={sideShade} strokeWidth="0.9" opacity="0.24">
            <line x1="36" y1="22" x2="31" y2="63" />
            <line x1="48" y1="22" x2="48" y2="65" />
            <line x1="60" y1="22" x2="65" y2="63" />
          </g>
          {/* Warm glowing lower shade rim & upper ellipse */}
          <ellipse cx="48" cy="63" rx="30" ry="5.5" fill={accent} opacity="0.75" />
          <ellipse cx="48" cy="20" rx="21" ry="4.5" fill={deepShade} opacity="0.45" />
          <ellipse cx="48" cy="20.5" rx="19" ry="3.5" fill={accentLight} opacity="0.9" />
        </svg>
      );
    }

    case 'arch_lamp': {
      return (
        <svg viewBox="0 0 138 200" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <radialGradient id={`al-glow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.55" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`al-dome-${uid}`} x1="0.85" y1="0.1" x2="0.1" y2="0.9">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="58%" stopColor={midTone} />
              <stop offset="100%" stopColor={deepShade} />
            </linearGradient>
          </defs>

          {/* Heavy beveled plinth contact shadow (floor ~90% Y = 180) */}
          <ellipse cx="34" cy="183" rx="22" ry="7.5" fill="rgba(42,28,18,0.28)" />
          <ellipse cx="34" cy="179" rx="18" ry="6.2" fill={deepShade} />
          <ellipse cx="34" cy="175" rx="17.5" ry="5.8" fill={sideShade} />
          <ellipse cx="38" cy="174" rx="8" ry="2.4" fill="rgba(255,252,245,0.36)" />

          {/* Sweeping tubular arc stem with specular line */}
          <path
            d="M34 174 L34 84 Q34 17 97 22 L97 46"
            fill="none"
            stroke={deepShade}
            strokeWidth="5.8"
            strokeLinecap="round"
          />
          <path
            d="M35.5 172 L35.5 84 Q35.5 19 97 23.5"
            fill="none"
            stroke={highlight}
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Soft ambient bulb glow */}
          <ellipse cx="97" cy="74" rx="30" ry="22" fill={`url(#al-glow-${uid})`} />

          {/* Brass swivel neck + sculpted dome shade */}
          <circle cx="97" cy="41" r="4.5" fill={sideShade} />
          <path
            d="M72 64 A25 24 0 0 1 122 64 Z"
            fill={`url(#al-dome-${uid})`}
            stroke={deepShade}
            strokeWidth="1.3"
          />
          <path
            d="M84 58 A16 14 0 0 1 104 44"
            fill="none"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <ellipse
            cx="97"
            cy="64"
            rx="25"
            ry="6.5"
            fill={accent}
            stroke={sideShade}
            strokeWidth="1"
          />
        </svg>
      );
    }

    case 'pendant_light': {
      return (
        <svg
          viewBox="0 0 136 136"
          className={className}
          preserveAspectRatio={preserveAspectRatio}
          aria-hidden="true"
        >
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

          {/* Ceiling rose canopy + rod/cord + brushed brass collar */}
          <ellipse cx="68" cy="7.5" rx="14.5" ry="4.4" fill="rgba(42,28,18,0.18)" />
          <ellipse cx="68" cy="6" rx="13.5" ry="4" fill={deepShade} />
          <ellipse cx="68" cy="4.6" rx="12" ry="3.3" fill={midTone} />
          <line x1="68" y1="6.5" x2="68" y2="49" stroke={deepShade} strokeWidth="2.8" />
          <line x1="68.8" y1="6.5" x2="68.8" y2="48" stroke={highlight} strokeWidth="0.9" opacity="0.5" />
          <rect x="62.5" y="44.5" width="11" height="8" rx="2.6" fill={sideShade} />
          <line x1="63.5" y1="47.2" x2="72.5" y2="47.2" stroke={highlight} strokeWidth="1" opacity="0.45" />

          {/* Soft downward ambient light cone */}
          <ellipse cx="68" cy="96" rx="48" ry="20" fill={`url(#pl-glow-${uid})`} />

          {/* Sculpted 3D dome shade with soft outer lip */}
          <path
            d="M23 82 A45 34 0 0 1 113 82 Z"
            fill={`url(#pl-dome-${uid})`}
            stroke={deepShade}
            strokeWidth="0.95"
            strokeOpacity="0.72"
          />
          {/* Subtle upper-right specular highlight from window light */}
          <path
            d="M78 52 A32 23 0 0 1 102 72"
            stroke="rgba(255,253,246,0.52)"
            strokeWidth="3.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M36 74 A30 22 0 0 1 61 54"
            stroke="rgba(255,255,255,0.24)"
            strokeWidth="2.1"
            fill="none"
            strokeLinecap="round"
          />
          {/* Glowing inner bowl & soft diffused bulb */}
          <ellipse
            cx="68"
            cy="82"
            rx="44.8"
            ry="9.2"
            fill={`url(#pl-inner-${uid})`}
            stroke={sideShade}
            strokeWidth="1.1"
          />
          <ellipse cx="68" cy="82.6" rx="13" ry="3.8" fill="#FFFDF6" opacity="0.78" />
        </svg>
      );
    }

    case 'platform_bed': {
      // True 3/4 isometric bed: headboard parallel to left wall (-24.2deg), bed projecting down-right (+24.2deg)
      return (
        <svg viewBox="0 0 220 148" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`bed-wood-${uid}`} x1="0.8" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor="#A67A52" />
              <stop offset="55%" stopColor="#865E3B" />
              <stop offset="100%" stopColor="#654328" />
            </linearGradient>
            <linearGradient id={`bed-duvet-${uid}`} x1="0.85" y1="0.1" x2="0.15" y2="0.95">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="60%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
            <linearGradient id={`bed-throw-${uid}`} x1="0.8" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor={sideShade} />
              <stop offset="100%" stopColor={deepShade} />
            </linearGradient>
          </defs>

          {/* Grounded isometric floor shadow & per-leg contact shadows (floor plane ~90% Y = 133) */}
          <polygon points="22,82 110,41 196,82 112,129" fill="rgba(42,28,18,0.2)" />
          <ellipse cx="26" cy="83" rx="7" ry="3.2" fill="rgba(36,24,14,0.34)" />
          <ellipse cx="111" cy="129" rx="9" ry="4" fill="rgba(36,24,14,0.38)" />
          <ellipse cx="192" cy="86" rx="7.5" ry="3.4" fill="rgba(36,24,14,0.34)" />

          {/* Tapered oak corner legs */}
          <path
            d="M27 72 L26 83 M111 114 L111 129 M191 74 L192 86"
            stroke="#5D3D24"
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Mitered solid oak platform base */}
          <polygon points="22,68 110,27 195,67 110,112" fill={`url(#bed-wood-${uid})`} />
          <polygon points="22,68 110,112 110,122 22,78" fill="#5F4028" />
          <polygon points="110,112 195,67 195,77 110,122" fill="#825B3A" />
          <polyline
            points="22,68 110,112 195,67"
            fill="none"
            stroke="rgba(255,244,224,0.36)"
            strokeWidth="1.3"
          />

          {/* Slatted oak headboard against left wall (-24.2deg) */}
          <polygon points="22,42 110,1 116,4 28,45" fill="#A87C54" />
          <polygon points="22,42 110,1 110,48 22,89" fill="#7A5434" />
          <polygon points="26,45 108,7 108,45 26,83" fill="#946B46" />
          {/* Subtle vertical slat grooves */}
          <g stroke="#644227" strokeWidth="1.4" opacity="0.45">
            <line x1="42" y1="38" x2="42" y2="75" />
            <line x1="58" y1="31" x2="58" y2="68" />
            <line x1="74" y1="23" x2="74" y2="60" />
            <line x1="90" y1="16" x2="90" y2="53" />
          </g>

          {/* Crisp linen mattress layer */}
          <polygon points="30,61 110,24 187,61 109,102" fill={accentLight} />
          <polygon points="30,61 109,102 109,110 30,69" fill="#DDD2C3" />
          <polygon points="109,102 187,61 187,69 109,110" fill="#EAE2D6" />

          {/* Soft folded duvet with organic rounded overhang */}
          <path
            d="M46,56 L124,20 L187,51 Q192,55 189,64 L110,105 L46,72 Z"
            fill={`url(#bed-duvet-${uid})`}
          />
          <path d="M46,56 L110,89 L110,105 L46,72 Z" fill={sideShade} />
          <path d="M110,89 L188,49 L188,65 L110,105 Z" fill={midTone} />
          {/* Crisp folded duvet collar & soft crease shadow */}
          <path
            d="M47,55 Q78,72 110,88"
            stroke="rgba(255,252,245,0.55)"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M66,60 Q112,42 150,36"
            stroke={sideShade}
            strokeWidth="1.6"
            fill="none"
            opacity="0.35"
          />

          {/* Textured knit bed runner / folded throw across foot */}
          <polygon
            points="78,73 156,36 183,49 105,86"
            fill={`url(#bed-throw-${uid})`}
            opacity="0.92"
          />
          <polygon points="78,73 105,86 105,98 78,85" fill={creviceAO} opacity="0.55" />
          <polygon points="105,86 183,49 183,61 105,98" fill={sideShade} opacity="0.85" />

          {/* Two plump layered pillows angled against headboard */}
          <g transform="translate(36, 42) rotate(-22)">
            <rect x="0" y="0" width="38" height="22" rx="8" fill="#DED3C4" />
            <rect x="1.5" y="-1.5" width="36" height="20" rx="7.5" fill="#FFFDF8" />
            <path d="M6,5 Q18,2 30,5" stroke="#EFE6D8" strokeWidth="2" fill="none" />
          </g>
          <g transform="translate(76, 23) rotate(-22)">
            <rect x="0" y="0" width="38" height="22" rx="8" fill="#DED3C4" />
            <rect x="1.5" y="-1.5" width="36" height="20" rx="7.5" fill="#FFFDF8" />
            <path d="M6,5 Q18,2 30,5" stroke="#EFE6D8" strokeWidth="2" fill="none" />
          </g>
        </svg>
      );
    }

    case 'desk': {
      // True 3/4 isometric studio writing desk aligned with left wall (-24.2deg)
      return (
        <svg viewBox="0 0 200 132" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`desk-top-${uid}`} x1="0.85" y1="0.1" x2="0.15" y2="0.95">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="60%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>

          {/* Grounded shadow & leg contact pools (floor plane ~90% Y = 119) */}
          <polygon points="24,88 124,42 178,68 78,118" fill="rgba(42,28,18,0.18)" />
          <ellipse cx="32" cy="91" rx="6.5" ry="3" fill="rgba(36,24,14,0.34)" />
          <ellipse cx="75" cy="116" rx="7.5" ry="3.4" fill="rgba(36,24,14,0.36)" />
          <ellipse cx="171" cy="72" rx="6.5" ry="3" fill="rgba(36,24,14,0.34)" />

          {/* Tapered angled legs */}
          <path
            d="M36 62 L32 91 M77 83 L75 116 M168 42 L171 72"
            stroke={deepShade}
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Right-side isometric drawer pedestal */}
          <polygon points="104,54 140,37 169,51 133,68" fill={sideShade} />
          <polygon points="104,54 133,68 133,98 104,84" fill={deepShade} />
          <polygon points="133,68 169,51 169,81 133,98" fill={sideShade} />
          {/* Recessed drawer fronts & brushed brass pulls */}
          <polygon points="137,71 165,58 165,68 137,81" fill={midTone} opacity="0.82" />
          <polygon points="137,83 165,70 165,80 137,93" fill={midTone} opacity="0.82" />
          <line
            x1="146"
            y1="71"
            x2="156"
            y2="66"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            x1="146"
            y1="83"
            x2="156"
            y2="78"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Thick beveled isometric desktop slab */}
          <polygon points="24,52 126,6 177,31 75,78" fill={`url(#desk-top-${uid})`} />
          <polygon points="24,52 75,78 75,85 24,59" fill={deepShade} />
          <polygon points="75,78 177,31 177,38 75,85" fill={sideShade} />
          <polyline
            points="24,52 126,6 177,31"
            fill="none"
            stroke="rgba(255,252,245,0.48)"
            strokeWidth="1.3"
          />

          {/* Open isometric laptop with glowing screen */}
          <polygon points="76,44 106,30 124,39 94,53" fill="rgba(42,28,18,0.22)" />
          <polygon points="74,41 104,27 122,36 92,50" fill="#6D6359" />
          <polygon points="74,41 104,27 104,6 74,20" fill="#4B433C" />
          <polygon points="77,38 101,27 101,10 77,21" fill="#E8F1F4" />

          {/* Sketchbook & ceramic mug */}
          <polygon
            points="122,25 140,17 151,23 133,31"
            fill="#FAF5EC"
            stroke={sideShade}
            strokeWidth="0.9"
          />
          <ellipse cx="64" cy="51" rx="6.5" ry="3.2" fill="rgba(42,28,18,0.2)" />
          <rect
            x="59"
            y="39"
            width="9"
            height="11"
            rx="2.5"
            fill={accent}
            stroke={deepShade}
            strokeWidth="0.9"
          />
          <ellipse cx="63.5" cy="39.5" rx="4.5" ry="1.8" fill="#FFFDF8" />
        </svg>
      );
    }

    case 'bookshelf': {
      // True 3/4 isometric bookcase flush along left wall (-24.2deg) facing down-right (+24.2deg)
      return (
        <svg viewBox="0 0 120 192" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`bs-front-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="100%" stopColor={midTone} />
            </linearGradient>
          </defs>

          {/* Grounded isometric floor shadow flush at bottom (floor ~90% Y = 173) */}
          <polygon points="10,174 30,184 109,147 89,137" fill="rgba(42,28,18,0.24)" />

          {/* Top cap (-24.2deg along left wall) & front-left depth return (+24.2deg) */}
          <polygon points="14,50 88,16 104,24 30,58" fill={highlight} />
          <polygon points="14,50 30,58 30,182 14,174" fill={deepShade} />
          {/* Front frame facing down-right into the room (-24.2deg) */}
          <polygon points="30,58 104,24 104,148 30,182" fill={`url(#bs-front-${uid})`} />

          {/* Three recessed interior cubbies with top/left shadow */}
          {[0, 1, 2].map((idx) => {
            const dy = idx * 38;
            return (
              <g key={idx}>
                <polygon
                  points={`36,${65 + dy} 98,${36 + dy} 98,${64 + dy} 36,${93 + dy}`}
                  fill="#EDE3D5"
                />
                {/* Recessed inner back AO */}
                <polygon
                  points={`36,${65 + dy} 98,${36 + dy} 98,${43 + dy} 36,${72 + dy}`}
                  fill="rgba(54,38,24,0.18)"
                />
                <polygon
                  points={`36,${65 + dy} 43,${62 + dy} 43,${90 + dy} 36,${93 + dy}`}
                  fill="rgba(54,38,24,0.14)"
                />
                {/* Beveled shelf plank edge */}
                <polygon
                  points={`34,${93 + dy} 100,${62 + dy} 100,${67 + dy} 34,${98 + dy}`}
                  fill={sideShade}
                />
              </g>
            );
          })}

          {/* Bottom plinth */}
          <polygon points="30,175 104,141 104,149 30,183" fill={deepShade} />

          {/* Styled books & glazed ceramics inside cubbies aligned to -24.2deg shelves */}
          {/* Top cubby */}
          <polygon points="42,68 49,65 49,86 42,89" fill="#63876E" />
          <polygon points="50,67 57,64 57,82 50,85" fill="#C47852" />
          <polygon points="58,61 65,58 65,79 58,82" fill="#567591" />
          <circle cx="83" cy="61" r="7.5" fill={accent} />
          <ellipse cx="83" cy="54.5" rx="3.8" ry="1.8" fill={highlight} opacity="0.5" />

          {/* Middle cubby */}
          <polygon points="43,106 52,102 52,122 43,126" fill={accent} />
          <polygon points="53,104 60,101 60,119 53,122" fill="#9A836C" />
          <polygon points="77,89 85,85 85,107 77,111" fill="#63876E" />
          <polygon points="86,88 93,85 93,103 86,106" fill="#C49654" />

          {/* Bottom cubby */}
          <polygon points="44,144 52,140 52,160 44,164" fill="#567591" />
          <polygon points="53,142 61,138 61,156 53,160" fill="#C47852" />
          <polygon points="75,134 92,126 92,141 75,149" fill="#B59B7E" />
          <polygon points="75,134 83,130 98,123 92,126" fill="#CDB498" />
        </svg>
      );
    }

    case 'plant_monstera': {
      return (
        <svg viewBox="0 0 128 156" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`mp-pot-${uid}`} x1="0.85" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={accentLight} />
              <stop offset="55%" stopColor={accent} />
              <stop offset="100%" stopColor={accentShade} />
            </linearGradient>
            <linearGradient id={`mp-leaf-${uid}`} x1="0.8" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="65%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>

          {/* Grounded pot contact shadow (floor plane ~90% Y = 140) */}
          <ellipse cx="64" cy="142" rx="35" ry="9" fill="rgba(42,28,18,0.24)" />
          <ellipse cx="64" cy="140" rx="22" ry="6.5" fill="rgba(36,24,14,0.34)" />

          {/* Sculpted ceramic/terracotta planter with thick rolled collar */}
          <path d="M38 95 L90 95 L81 140 L47 140 Z" fill={`url(#mp-pot-${uid})`} />
          <ellipse cx="64" cy="140" rx="17" ry="4.5" fill={accentShade} />
          <ellipse
            cx="64"
            cy="92"
            rx="30"
            ry="7.5"
            fill={accent}
            stroke={accentShade}
            strokeWidth="1"
          />
          <ellipse cx="64" cy="90.5" rx="29" ry="6.5" fill={accentLight} />
          {/* Dark potting soil */}
          <ellipse cx="64" cy="91" rx="23" ry="4.5" fill="#463325" />

          {/* Natural arched stems */}
          <g stroke={deepShade} strokeWidth="3.2" fill="none" strokeLinecap="round">
            <path d="M64 90 C54 64 38 48 22 44" />
            <path d="M64 90 C74 62 90 46 104 42" />
            <path d="M64 90 C62 60 64 42 64 24" />
            <path d="M62 90 C50 74 44 66 36 62" />
            <path d="M66 90 C78 74 84 68 92 64" />
          </g>

          {/* Shaded rear Monstera leaves */}
          <path
            d="M36 62 C22 54 18 70 30 78 C36 82 46 78 48 70 C50 64 44 60 36 62 Z"
            fill={sideShade}
          />
          <path
            d="M92 62 C106 54 110 70 98 78 C92 82 82 78 80 70 C78 64 84 60 92 62 Z"
            fill={sideShade}
          />

          {/* Sunlit split-leaf Monstera blades with characteristic fenestration notches */}
          {/* Left leaf */}
          <path
            d="M32 34 C16 28 8 42 16 52 L24 49 L19 56 C25 63 39 60 44 50 C48 42 42 36 32 34 Z"
            fill={`url(#mp-leaf-${uid})`}
          />
          <path
            d="M40 48 L20 42"
            stroke={highlight}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* Right leaf */}
          <path
            d="M96 34 C112 28 120 42 112 52 L104 49 L109 56 C103 63 89 60 84 50 C80 42 86 36 96 34 Z"
            fill={`url(#mp-leaf-${uid})`}
          />
          <path
            d="M88 48 L108 42"
            stroke={highlight}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* Crown center leaf */}
          <path
            d="M64 12 C48 12 43 28 50 38 L57 34 L53 42 C58 47 70 47 75 42 L71 34 L78 38 C85 28 80 12 64 12 Z"
            fill={`url(#mp-leaf-${uid})`}
          />
          <path
            d="M64 42 L64 18"
            stroke={highlight}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      );
    }

    case 'fiddle_tree': {
      return (
        <svg viewBox="0 0 128 196" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`ft-pot-${uid}`} x1="0.85" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={accentLight} />
              <stop offset="55%" stopColor={accent} />
              <stop offset="100%" stopColor={accentShade} />
            </linearGradient>
            <linearGradient id={`ft-leaf-${uid}`} x1="0.8" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="65%" stopColor={midTone} />
              <stop offset="100%" stopColor={sideShade} />
            </linearGradient>
          </defs>

          {/* Grounded pot contact shadow (floor ~90% Y = 176) */}
          <ellipse cx="64" cy="180" rx="34" ry="8.5" fill="rgba(42,28,18,0.24)" />
          <ellipse cx="64" cy="178" rx="21" ry="6" fill="rgba(36,24,14,0.34)" />

          {/* Sculpted woven/ceramic urn with subtle horizontal bands */}
          <path d="M38 132 L90 132 L81 178 L47 178 Z" fill={`url(#ft-pot-${uid})`} />
          <path
            d="M42 150 Q64 155 86 150 M45 164 Q64 168 83 164"
            fill="none"
            stroke={accentShade}
            strokeWidth="1.2"
            opacity="0.35"
          />
          <ellipse cx="64" cy="130" rx="30" ry="7.2" fill={accent} />
          <ellipse cx="64" cy="128.5" rx="29" ry="6.2" fill={accentLight} />
          <ellipse cx="64" cy="129" rx="23" ry="4.2" fill="#463325" />

          {/* Organic branched woody trunk */}
          <path
            d="M64 129 C61 102 66 76 62 34 M62 84 C50 74 44 64 38 58 M64 72 C76 62 82 54 88 48"
            stroke="#6E4C32"
            strokeWidth="5.2"
            fill="none"
            strokeLinecap="round"
          />

          {/* Shaded rear canopy leaves */}
          <ellipse cx="40" cy="86" rx="22" ry="13" fill={sideShade} transform="rotate(-18 40 86)" />
          <ellipse cx="88" cy="80" rx="22" ry="13" fill={sideShade} transform="rotate(18 88 80)" />
          <ellipse cx="64" cy="54" rx="22" ry="15" fill={sideShade} />

          {/* Sunlit mid & upper fiddle leaves with central midribs */}
          <g>
            <ellipse
              cx="38"
              cy="56"
              rx="21"
              ry="12"
              fill={`url(#ft-leaf-${uid})`}
              transform="rotate(-24 38 56)"
            />
            <line
              x1="24"
              y1="50"
              x2="50"
              y2="61"
              stroke={highlight}
              strokeWidth="1.4"
              opacity="0.65"
            />

            <ellipse
              cx="88"
              cy="49"
              rx="21"
              ry="12"
              fill={`url(#ft-leaf-${uid})`}
              transform="rotate(24 88 49)"
            />
            <line
              x1="102"
              y1="43"
              x2="76"
              y2="54"
              stroke={highlight}
              strokeWidth="1.4"
              opacity="0.65"
            />

            <ellipse cx="64" cy="27" rx="21" ry="17" fill={`url(#ft-leaf-${uid})`} />
            <line
              x1="64"
              y1="15"
              x2="64"
              y2="39"
              stroke={highlight}
              strokeWidth="1.5"
              opacity="0.7"
            />
          </g>
        </svg>
      );
    }

    case 'wall_art': {
      // Skewed onto left wall via isoLayout.ts; give deep 3D wooden frame edges, recessed mat bevel, and wall shadow
      return (
        <svg viewBox="0 0 182 122" className={className} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
          <defs>
            <linearGradient id={`wa-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={highlight} />
              <stop offset="100%" stopColor={midTone} />
            </linearGradient>
          </defs>

          {[8, 66, 124].map((x, idx) => (
            <g key={x}>
              {/* Directional soft shadow cast down-left on plaster wall */}
              <rect x={x - 3} y="15" width="48" height="92" rx="3.5" fill="rgba(42,28,18,0.18)" />
              {/* 3D frame side & bottom thickness bevel */}
              <rect x={x + 2} y="11" width="47" height="91" rx="3" fill="#543B27" />
              {/* Outer oak/walnut picture frame */}
              <rect
                x={x}
                y="9"
                width="47"
                height="91"
                rx="3"
                fill={`url(#wa-bg-${uid})`}
                stroke="#7A5A3E"
                strokeWidth="4.2"
              />
              {/* Inner recessed mat bevel shadow */}
              <rect
                x={x + 5.5}
                y="14.5"
                width="36"
                height="80"
                rx="1.5"
                fill="none"
                stroke="rgba(54,38,24,0.22)"
                strokeWidth="1.4"
              />
              {/* Mid-century organic sculpted compositions */}
              {idx === 0 && (
                <>
                  <circle cx={x + 23.5} cy="48" r="13" fill={accent} opacity="0.88" />
                  <path
                    d={`M${x + 12} 84 Q${x + 23.5} 62 ${x + 35} 84 Z`}
                    fill={sideShade}
                    opacity="0.72"
                  />
                </>
              )}
              {idx === 1 && (
                <>
                  <path
                    d={`M${x + 10} 84 Q${x + 23.5} 30 ${x + 37} 84 Z`}
                    fill={secondary}
                    opacity="0.84"
                  />
                  <circle cx={x + 23.5} cy="34" r="6.5" fill={accent} />
                </>
              )}
              {idx === 2 && (
                <>
                  <rect
                    x={x + 11}
                    y="27"
                    width="25"
                    height="47"
                    rx="12.5"
                    fill={accent}
                    opacity="0.85"
                  />
                  <circle cx={x + 23.5} cy="62" r="6" fill={highlight} opacity="0.75" />
                </>
              )}
              {/* Subtle glass sheen diagonal */}
              <polygon
                points={`${x + 4},13 ${x + 24},13 ${x + 4},48`}
                fill="rgba(255,255,255,0.24)"
              />
            </g>
          ))}
        </svg>
      );
    }

    case 'armchair': {
      // Single-source parametric isometric Scandinavian armchair aligned to ROOM_VIEWBOX slope (80/178).
      // Oriented facing down-left (-w) toward the breakfast table / room center.
      // Local 3D axes: w = front(-w)->back(+w) (0..58), d = top-left(0)->front-right(60), h = floor(0)->top(54).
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

      const woodTop = '#8C6340';
      const woodFront = '#6D4A2E';
      const woodLeft = '#4F341F';
      const woodHighlight = '#A87A52';

      // Soft warm linen pillow tone harmonized with variant accent
      const pillowBase = mixColor('#EFE5D5', accent, 0.28);
      const pillowLight = mixColor(pillowBase, '#FFFDF9', 0.44);
      const pillowShade = mixColor(pillowBase, '#4A3525', 0.24);

      const plinth = iso.box(0, W, 0, D, LEG_H, PLINTH_H);
      const back = iso.box(W - BACK_W, W, 0, D, PLINTH_H, BACK_H);
      const farArm = iso.box(0, W - BACK_W, 0, ARM_D, PLINTH_H, ARM_H);
      const nearArm = iso.box(0, W - BACK_W, D - ARM_D, D, PLINTH_H, ARM_H);
      const seat = iso.box(0.4, W - BACK_W, ARM_D, D - ARM_D, PLINTH_H, SEAT_H);

      // Tapered Scandinavian wooden legs ordered strictly back -> front (d - w ascending)
      const legs: Array<{ top: [number, number, number]; bot: [number, number, number] }> = [
        { top: [W - 8.5, 8.5, LEG_H + 0.8], bot: [W - 6.8, 6.8, 0] },
        { top: [8.5, 8.5, LEG_H + 0.8], bot: [6.8, 6.8, 0] },
        { top: [W - 8.5, D - 8.5, LEG_H + 0.8], bot: [W - 6.8, D - 6.8, 0] },
        { top: [8.5, D - 8.5, LEG_H + 0.8], bot: [6.8, D - 6.8, 0] },
      ];

      const legPoly = (top: [number, number, number], bot: [number, number, number]) => {
        const [tx, ty] = iso.pt(...top);
        const [bx, by] = iso.pt(...bot);
        return `${(tx - 3.3).toFixed(1)},${ty.toFixed(1)} ${(tx + 3.3).toFixed(1)},${ty.toFixed(1)} ${(bx + 2.1).toFixed(1)},${by.toFixed(1)} ${(bx - 2.1).toFixed(1)},${by.toFixed(1)}`;
      };

      // Plump lumbar cushion seated flush on seat h=SEAT_H and leaning against inner backrest w=W-BACK_W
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

      // Rounded top edge paths for soft Scandinavian upholstery silhouette
      const backFrontTop = iso.pt(W - BACK_W, D, BACK_H);
      const backFrontBot = iso.pt(W - BACK_W, D, PLINTH_H);
      const backBackTop = iso.pt(W - BACK_W, 0, BACK_H);
      const backBackBot = iso.pt(W - BACK_W, 0, PLINTH_H);
      const nearArmSidePath = [
        `M ${iso.xy(0, D, PLINTH_H)}`,
        `L ${iso.xy(0, D, ARM_H - 3.2)}`,
        `Q ${iso.xy(0, D, ARM_H)} ${iso.xy(4, D, ARM_H)}`,
        `L ${iso.xy(W - BACK_W, D, ARM_H)}`,
        `L ${iso.xy(W - BACK_W, D, PLINTH_H)} Z`,
      ].join(' ');

      return (
        <svg
          viewBox="0 0 148 138"
          className={className}
          preserveAspectRatio={preserveAspectRatio}
          aria-hidden="true"
        >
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

          {/* 1. Unified soft ambient floor shadow & 4 grounded leg contact pools (floor h=0) */}
          <polygon
            points={iso.pts([
              [-4, -3, 0],
              [W + 3, -3, 0],
              [W + 2, D + 5, 0],
              [-5, D + 5, 0],
            ])}
            fill="rgba(42,28,18,0.14)"
          />
          <polygon
            points={iso.pts([
              [1, 2, 0],
              [W - 1, 2, 0],
              [W - 2, D + 1, 0],
              [0, D + 1, 0],
            ])}
            fill="rgba(42,28,18,0.12)"
          />
          {legs.map((leg, i) => {
            const [cx, cy] = iso.pt(...leg.bot);
            return (
              <ellipse
                key={`ac-leg-ao-${i}`}
                cx={cx.toFixed(1)}
                cy={(cy + 0.6).toFixed(1)}
                rx="6"
                ry="2.6"
                fill="rgba(34,22,12,0.34)"
              />
            );
          })}

          {/* 2. Four tapered dark walnut legs seated flush on h=0 */}
          {legs.map((leg, i) => {
            const [tx, ty] = iso.pt(...leg.top);
            const [bx, by] = iso.pt(...leg.bot);
            return (
              <g key={`ac-leg-${i}`}>
                <polygon points={legPoly(leg.top, leg.bot)} fill={woodFront} />
                <line
                  x1={(tx + 1.1).toFixed(1)}
                  y1={ty.toFixed(1)}
                  x2={(bx + 0.7).toFixed(1)}
                  y2={(by - 0.5).toFixed(1)}
                  stroke={woodHighlight}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <line
                  x1={(tx - 1.8).toFixed(1)}
                  y1={ty.toFixed(1)}
                  x2={(bx - 1.2).toFixed(1)}
                  y2={(by - 0.4).toFixed(1)}
                  stroke={woodLeft}
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  opacity="0.68"
                />
              </g>
            );
          })}

          {/* 3. Solid walnut plinth base (h=14..19) */}
          <polygon points={plinth.top} fill={woodTop} />
          <polygon points={plinth.left} fill={woodLeft} />
          <polygon points={plinth.front} fill={woodFront} />
          <polyline
            points={`${iso.xy(0, 0, PLINTH_H)} ${iso.xy(0, D, PLINTH_H)} ${iso.xy(W, D, PLINTH_H)}`}
            fill="none"
            stroke="rgba(36,22,12,0.44)"
            strokeWidth="1.4"
          />

          {/* 4. Continuous backrest (w=W-BACK_W..W, d=0..D, h=19..54) */}
          <polygon points={back.front} fill={sideShade} />
          <polygon points={back.top} fill={`url(#ac-back-top-${uid})`} />
          <polygon
            points={`${backBackTop[0].toFixed(1)},${backBackTop[1].toFixed(1)} ${backFrontTop[0].toFixed(1)},${backFrontTop[1].toFixed(1)} ${backFrontBot[0].toFixed(1)},${backFrontBot[1].toFixed(1)} ${backBackBot[0].toFixed(1)},${backBackBot[1].toFixed(1)}`}
            fill={`url(#ac-back-in-${uid})`}
          />
          {/* Subtle upper backrest highlight rim */}
          <polyline
            points={`${iso.xy(W, 0, BACK_H)} ${iso.xy(W, D, BACK_H)}`}
            fill="none"
            stroke="rgba(255,252,245,0.5)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* 5. Far / top-left armrest (behind seat cushion) */}
          <polygon points={farArm.left} fill={deepShade} />
          <polygon points={farArm.front} fill={sideShade} />
          <polygon points={farArm.top} fill={`url(#ac-arm-top-${uid})`} />
          <polyline
            points={`${iso.xy(2, 0, ARM_H)} ${iso.xy(W - BACK_W, 0, ARM_H)}`}
            fill="none"
            stroke="rgba(255,252,245,0.44)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          {/* 6. Coherent seat cushion seated squarely on plinth between both arms */}
          <polygon points={seat.left} fill={deepShade} />
          <polygon
            points={seat.top}
            fill={`url(#ac-seat-top-${uid})`}
            stroke={sideShade}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Seat-to-back & seat-to-arm crevice ambient occlusion */}
          <line
            x1={iso.pt(W - BACK_W, ARM_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(W - BACK_W, ARM_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(W - BACK_W, D - ARM_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(W - BACK_W, D - ARM_D, SEAT_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="2.2"
            opacity="0.48"
          />
          <line
            x1={iso.pt(0.4, ARM_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(0.4, ARM_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(W - BACK_W, ARM_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(W - BACK_W, ARM_D, SEAT_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="1.6"
            opacity="0.42"
          />
          <line
            x1={iso.pt(0.4, ARM_D, SEAT_H)[0].toFixed(1)}
            y1={iso.pt(0.4, ARM_D, SEAT_H)[1].toFixed(1)}
            x2={iso.pt(0.4, D - ARM_D, SEAT_H)[0].toFixed(1)}
            y2={iso.pt(0.4, D - ARM_D, SEAT_H)[1].toFixed(1)}
            stroke="rgba(255,252,245,0.36)"
            strokeWidth="1.2"
          />
          {/* Grounded pillow contact shadow on seat top plane */}
          <polygon points={pillowShadowPts} fill="rgba(42,28,18,0.22)" />

          {/* 7. Perspective-matched lumbar cushion seated flush on seat & leaning against backrest */}
          <path d={pillowShellPath} fill={pillowShade} />
          <path d={pillowFrontPath} fill={pillowLight} />
          <path
            d={pillowSheen}
            fill="none"
            stroke="rgba(255,255,255,0.58)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* 8. Near / front-right armrest (closest face, flush on plinth & backrest) */}
          <polygon points={nearArm.left} fill={deepShade} />
          <path d={nearArmSidePath} fill={`url(#ac-arm-out-${uid})`} />
          <polygon points={nearArm.top} fill={`url(#ac-arm-top-${uid})`} />
          <polyline
            points={`${iso.xy(3, D - ARM_D, ARM_H)} ${iso.xy(W - BACK_W, D - ARM_D, ARM_H)} ${iso.xy(W - BACK_W, D, ARM_H)}`}
            fill="none"
            stroke="rgba(255,252,245,0.44)"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Crisp seam where near arm meets backrest & plinth */}
          <line
            x1={iso.pt(W - BACK_W, D, ARM_H)[0].toFixed(1)}
            y1={iso.pt(W - BACK_W, D, ARM_H)[1].toFixed(1)}
            x2={iso.pt(W - BACK_W, D, PLINTH_H)[0].toFixed(1)}
            y2={iso.pt(W - BACK_W, D, PLINTH_H)[1].toFixed(1)}
            stroke={creviceAO}
            strokeWidth="1.2"
            opacity="0.46"
          />
          <polyline
            points={`${iso.xy(0, D, PLINTH_H)} ${iso.xy(W - BACK_W, D, PLINTH_H)}`}
            fill="none"
            stroke="rgba(36,22,12,0.38)"
            strokeWidth="1"
          />
        </svg>
      );
    }
  }
}
