import { RoomDef, RoomSurfacePref } from './types';

export interface SurfaceUnlockRequirement {
  kind: 'stars' | 'house';
  target: number;
  label: { tr: string; en: string };
}

export interface WallFinishDef {
  id: string;
  index: number;
  name: { tr: string; en: string };
  wallColorA?: string;
  wallColorB?: string;
  swatch: string;
  unlockRequirement?: SurfaceUnlockRequirement;
}

export interface FloorFinishDef {
  id: string;
  index: number;
  name: { tr: string; en: string };
  floorColorA?: string;
  floorColorB?: string;
  lineColor?: string;
  swatch: string;
  unlockRequirement?: SurfaceUnlockRequirement;
}

export const WALL_FINISHES: WallFinishDef[] = [
  {
    id: 'original',
    index: 0,
    name: { tr: 'Orijinal', en: 'Original' },
    swatch: '#EAE2D3',
  },
  {
    id: 'linen',
    index: 1,
    name: { tr: 'Keten Krem', en: 'Warm Linen' },
    wallColorA: '#FBF5EA',
    wallColorB: '#EADCC6',
    swatch: '#F6EDE0',
  },
  {
    id: 'sage',
    index: 2,
    name: { tr: 'Adaçayı', en: 'Soft Sage' },
    wallColorA: '#E1EDE1',
    wallColorB: '#C3D7C3',
    swatch: '#C8DEC8',
  },
  {
    id: 'clay',
    index: 3,
    name: { tr: 'Terracotta', en: 'Soft Clay' },
    wallColorA: '#F3DDD0',
    wallColorB: '#DDBFA9',
    swatch: '#E5BEAA',
  },
  {
    id: 'fjord',
    index: 4,
    name: { tr: 'Fiyort Mavi', en: 'Mist Blue' },
    wallColorA: '#DCEAF1',
    wallColorB: '#BDD2DF',
    swatch: '#BED5E2',
  },
  {
    id: 'atelier_olive',
    index: 5,
    name: { tr: 'Zeytin Atölye', en: 'Atelier Olive' },
    wallColorA: '#E5E7D7',
    wallColorB: '#C3C9A8',
    swatch: '#CBD0B3',
    unlockRequirement: {
      kind: 'stars',
      target: 15,
      label: { tr: '15 ★', en: '15 ★' },
    },
  },
];

export const FLOOR_FINISHES: FloorFinishDef[] = [
  {
    id: 'original',
    index: 0,
    name: { tr: 'Orijinal', en: 'Original' },
    swatch: '#D8C2A2',
  },
  {
    id: 'oak',
    index: 1,
    name: { tr: 'Bal Meşe', en: 'Honey Oak' },
    floorColorA: '#E8CCA1',
    floorColorB: '#C8A06D',
    lineColor: 'rgba(84,54,28,0.16)',
    swatch: '#D7B07D',
  },
  {
    id: 'walnut',
    index: 2,
    name: { tr: 'Ceviz Parke', en: 'Walnut' },
    floorColorA: '#C39D79',
    floorColorB: '#956D4A',
    lineColor: 'rgba(54,32,16,0.2)',
    swatch: '#A87F5A',
  },
  {
    id: 'travertine',
    index: 3,
    name: { tr: 'Traverten', en: 'Travertine' },
    floorColorA: '#ECE5D8',
    floorColorB: '#D2C5B1',
    lineColor: 'rgba(255,252,245,0.48)',
    swatch: '#DDD3C2',
  },
  {
    id: 'birch',
    index: 4,
    name: { tr: 'Kuzey Huş', en: 'Pale Birch' },
    floorColorA: '#F2EAE0',
    floorColorB: '#D8CBBA',
    lineColor: 'rgba(116,94,70,0.13)',
    swatch: '#E4D9C9',
  },
  {
    id: 'herringbone',
    index: 5,
    name: { tr: 'Balıksırtı', en: 'Herringbone' },
    floorColorA: '#DFBF95',
    floorColorB: '#B89060',
    lineColor: 'rgba(66,40,18,0.28)',
    swatch: '#CA9F6C',
    unlockRequirement: {
      kind: 'house',
      target: 1,
      label: { tr: '1 Ev', en: '1 House' },
    },
  },
];

export interface SurfaceUnlockContext {
  totalStars: number;
  completedHousesCount: number;
}

export function isSurfaceRequirementMet(
  req: SurfaceUnlockRequirement | undefined,
  ctx: SurfaceUnlockContext
): boolean {
  if (!req) return true;
  if (req.kind === 'stars') return ctx.totalStars >= req.target;
  return ctx.completedHousesCount >= req.target;
}

export function isWallFinishUnlocked(finish: WallFinishDef, ctx: SurfaceUnlockContext): boolean {
  return isSurfaceRequirementMet(finish.unlockRequirement, ctx);
}

export function isFloorFinishUnlocked(finish: FloorFinishDef, ctx: SurfaceUnlockContext): boolean {
  return isSurfaceRequirementMet(finish.unlockRequirement, ctx);
}

export interface ResolvedRoomSurfaces {
  wallColorA: string;
  wallColorB: string;
  floorColorA: string;
  floorColorB: string;
  floorLineColor: string;
}

export function resolveRoomSurfaces(
  room: Pick<RoomDef, 'wallColorA' | 'wallColorB' | 'floorColorA' | 'floorColorB' | 'archType'>,
  pref?: RoomSurfacePref
): ResolvedRoomSurfaces {
  const defaultLine =
    room.archType === 'salon' || room.archType === 'kitchen'
      ? 'rgba(255,252,245,0.42)'
      : 'rgba(72,48,28,0.14)';

  const wallIdx =
    pref && pref.wallStyle >= 0 && pref.wallStyle < WALL_FINISHES.length ? pref.wallStyle : 0;
  const floorIdx =
    pref && pref.floorStyle >= 0 && pref.floorStyle < FLOOR_FINISHES.length ? pref.floorStyle : 0;

  const wallDef = WALL_FINISHES[wallIdx];
  const floorDef = FLOOR_FINISHES[floorIdx];

  return {
    wallColorA: wallDef.wallColorA ?? room.wallColorA,
    wallColorB: wallDef.wallColorB ?? room.wallColorB,
    floorColorA: floorDef.floorColorA ?? room.floorColorA,
    floorColorB: floorDef.floorColorB ?? room.floorColorB,
    floorLineColor: floorDef.lineColor ?? defaultLine,
  };
}
