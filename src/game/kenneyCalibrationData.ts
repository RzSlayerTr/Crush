/**
 * Catalog-wide pixel-measured calibration data for Tile & Style Free Home Design (Phase 4.5.2).
 *
 * Generated deterministically from all 120 Kenney catalog families / 478 directional PNG entries
 * relative to `floorFull_SE.png` (208×152 px, `FREE_ISO_SLOPE = 0.6952`).
 *
 * Calibration tiers (explicitly honest):
 * - `full` (34): Directly visually inspected PNGs with confirmed anchor, orientation, scale,
 *   and `tabletopSurfacePx` (where applicable).
 * - `partial` (61): Hull-tangent measured anchors across all available PNGs, orientation
 *   verified via SE/SW reciprocity, and class-matched uniform scale; awaiting individual
 *   multi-direction visual sign-off.
 * - `provisional` (25): Curved/irregular/tiny/incomplete or asymmetric-corner families
 *   requiring dedicated visual calibration passes.
 *
 * Pure TS — no React, DOM, Vite, or browser APIs.
 */

import type { SpriteRenderCalibrationOverride } from "./freePlacementCalibration";

export type CalibrationTier = "full" | "partial" | "provisional";

export const KENNEY_CALIBRATION_TIERS: Readonly<Record<string, CalibrationTier>> = {
  "bathroomCabinet": "full",
  "bathroomCabinetDrawer": "provisional",
  "bathroomMirror": "full",
  "bathroomSink": "partial",
  "bathroomSinkSquare": "partial",
  "bathtub": "full",
  "bear": "provisional",
  "bedBunk": "full",
  "bedDouble": "full",
  "bedSingle": "full",
  "bench": "full",
  "benchCushion": "partial",
  "benchCushionLow": "partial",
  "bookcaseClosed": "full",
  "bookcaseClosedDoors": "partial",
  "bookcaseClosedWide": "partial",
  "bookcaseOpen": "partial",
  "bookcaseOpenLow": "partial",
  "books": "full",
  "cabinetBed": "partial",
  "cabinetBedDrawer": "partial",
  "cabinetBedDrawerTable": "partial",
  "cabinetTelevision": "partial",
  "cabinetTelevisionDoors": "partial",
  "cardboardBoxClosed": "partial",
  "cardboardBoxOpen": "partial",
  "ceilingFan": "full",
  "chair": "full",
  "chairCushion": "partial",
  "chairDesk": "partial",
  "chairModernCushion": "partial",
  "chairModernFrameCushion": "partial",
  "chairRounded": "partial",
  "coatRack": "full",
  "coatRackStanding": "provisional",
  "computerKeyboard": "partial",
  "computerMouse": "provisional",
  "computerScreen": "full",
  "desk": "full",
  "deskCorner": "provisional",
  "dryer": "full",
  "hoodLarge": "partial",
  "hoodModern": "partial",
  "kitchenBar": "full",
  "kitchenBarEnd": "provisional",
  "kitchenBlender": "partial",
  "kitchenCabinet": "full",
  "kitchenCabinetCornerInner": "provisional",
  "kitchenCabinetCornerRound": "provisional",
  "kitchenCabinetDrawer": "partial",
  "kitchenCabinetUpper": "partial",
  "kitchenCabinetUpperCorner": "provisional",
  "kitchenCabinetUpperDouble": "partial",
  "kitchenCabinetUpperLow": "partial",
  "kitchenCoffeeMachine": "partial",
  "kitchenFridge": "full",
  "kitchenFridgeBuiltIn": "partial",
  "kitchenFridgeLarge": "partial",
  "kitchenFridgeSmall": "partial",
  "kitchenMicrowave": "partial",
  "kitchenSink": "partial",
  "kitchenStove": "partial",
  "kitchenStoveElectric": "partial",
  "lampRoundFloor": "provisional",
  "lampRoundTable": "full",
  "lampSquareCeiling": "provisional",
  "lampSquareFloor": "provisional",
  "lampSquareTable": "partial",
  "lampWall": "full",
  "laptop": "full",
  "loungeChair": "partial",
  "loungeChairRelax": "full",
  "loungeDesignChair": "full",
  "loungeDesignSofa": "full",
  "loungeDesignSofaCorner": "provisional",
  "loungeSofa": "full",
  "loungeSofaCorner": "provisional",
  "loungeSofaLong": "provisional",
  "loungeSofaOttoman": "partial",
  "pillow": "provisional",
  "pillowBlue": "provisional",
  "pillowBlueLong": "provisional",
  "pillowLong": "provisional",
  "plantSmall1": "provisional",
  "plantSmall2": "provisional",
  "plantSmall3": "provisional",
  "pottedPlant": "full",
  "radio": "partial",
  "rugDoormat": "full",
  "rugRectangle": "full",
  "rugRound": "provisional",
  "rugRounded": "full",
  "rugSquare": "partial",
  "shower": "partial",
  "showerRound": "provisional",
  "sideTable": "full",
  "sideTableDrawers": "partial",
  "speaker": "partial",
  "speakerSmall": "partial",
  "stoolBar": "partial",
  "stoolBarSquare": "partial",
  "table": "full",
  "tableCloth": "partial",
  "tableCoffee": "full",
  "tableCoffeeGlass": "partial",
  "tableCoffeeGlassSquare": "partial",
  "tableCoffeeSquare": "partial",
  "tableCross": "partial",
  "tableCrossCloth": "partial",
  "tableGlass": "partial",
  "tableRound": "provisional",
  "televisionAntenna": "partial",
  "televisionModern": "full",
  "televisionVintage": "partial",
  "toaster": "partial",
  "toilet": "full",
  "toiletSquare": "partial",
  "trashcan": "partial",
  "washer": "partial",
  "washerDryerStacked": "partial"
} as const;

export const KENNEY_CALIBRATION_BY_ASSET: Readonly<Record<string, SpriteRenderCalibrationOverride>> = {
  "bathroomCabinet": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "bathroomCabinetDrawer": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.73,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 35
  },
  "bathroomMirror": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "bathroomSink": {
    "anchorXRatio": 0.491,
    "anchorYRatio": 0.789,
    "scaleMultiplier": 1.7
  },
  "bathroomSinkSquare": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.692,
    "scaleMultiplier": 1.7
  },
  "bathtub": {
    "anchorXRatio": 0.497,
    "anchorYRatio": 0.632,
    "scaleMultiplier": 1.75
  },
  "bear": {
    "anchorXRatio": 0.49,
    "anchorYRatio": 0.914,
    "scaleMultiplier": 1.2
  },
  "bedBunk": {
    "anchorXRatio": 0.497,
    "anchorYRatio": 0.718,
    "scaleMultiplier": 1.65
  },
  "bedDouble": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.611,
    "scaleMultiplier": 1.75
  },
  "bedSingle": {
    "anchorXRatio": 0.497,
    "anchorYRatio": 0.62,
    "scaleMultiplier": 1.75
  },
  "bench": {
    "anchorXRatio": 0.492,
    "anchorYRatio": 0.775,
    "scaleMultiplier": 1.7
  },
  "benchCushion": {
    "anchorXRatio": 0.492,
    "anchorYRatio": 0.772,
    "scaleMultiplier": 1.7
  },
  "benchCushionLow": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.658,
    "scaleMultiplier": 1.7
  },
  "bookcaseClosed": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.825,
    "scaleMultiplier": 1.65,
    "tabletopSurfacePx": 88
  },
  "bookcaseClosedDoors": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.833,
    "scaleMultiplier": 1.65,
    "tabletopSurfacePx": 88
  },
  "bookcaseClosedWide": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.766,
    "scaleMultiplier": 1.65,
    "tabletopSurfacePx": 82
  },
  "bookcaseOpen": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.836,
    "scaleMultiplier": 1.65,
    "tabletopSurfacePx": 91
  },
  "bookcaseOpenLow": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.746,
    "scaleMultiplier": 1.65,
    "tabletopSurfacePx": 41
  },
  "books": {
    "anchorXRatio": 0.479,
    "anchorYRatio": 0.679,
    "scaleMultiplier": 1.25
  },
  "cabinetBed": {
    "anchorXRatio": 0.49,
    "anchorYRatio": 0.713,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 23
  },
  "cabinetBedDrawer": {
    "anchorXRatio": 0.49,
    "anchorYRatio": 0.726,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 26
  },
  "cabinetBedDrawerTable": {
    "anchorXRatio": 0.49,
    "anchorYRatio": 0.726,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 26
  },
  "cabinetTelevision": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.659,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 32
  },
  "cabinetTelevisionDoors": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.659,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 32
  },
  "cardboardBoxClosed": {
    "anchorXRatio": 0.489,
    "anchorYRatio": 0.731,
    "scaleMultiplier": 1.7
  },
  "cardboardBoxOpen": {
    "anchorXRatio": 0.492,
    "anchorYRatio": 0.696,
    "scaleMultiplier": 1.7
  },
  "ceilingFan": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.52,
    "scaleMultiplier": 1.65
  },
  "chair": {
    "anchorXRatio": 0.488,
    "anchorYRatio": 0.811,
    "scaleMultiplier": 1.7
  },
  "chairCushion": {
    "anchorXRatio": 0.488,
    "anchorYRatio": 0.818,
    "scaleMultiplier": 1.7
  },
  "chairDesk": {
    "anchorXRatio": 0.492,
    "anchorYRatio": 0.854,
    "scaleMultiplier": 1.7
  },
  "chairModernCushion": {
    "anchorXRatio": 0.488,
    "anchorYRatio": 0.818,
    "scaleMultiplier": 1.7
  },
  "chairModernFrameCushion": {
    "anchorXRatio": 0.488,
    "anchorYRatio": 0.824,
    "scaleMultiplier": 1.7
  },
  "chairRounded": {
    "anchorXRatio": 0.488,
    "anchorYRatio": 0.803,
    "scaleMultiplier": 1.7
  },
  "coatRack": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "coatRackStanding": {
    "anchorXRatio": 0.484,
    "anchorYRatio": 0.96,
    "scaleMultiplier": 1.45
  },
  "computerKeyboard": {
    "anchorXRatio": 0.488,
    "anchorYRatio": 0.584,
    "scaleMultiplier": 1.2
  },
  "computerMouse": {
    "anchorXRatio": 0.455,
    "anchorYRatio": 0.741,
    "scaleMultiplier": 1.2
  },
  "computerScreen": {
    "anchorXRatio": 0.489,
    "anchorYRatio": 0.807,
    "scaleMultiplier": 1.2
  },
  "desk": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.664,
    "scaleMultiplier": 1.85,
    "tabletopSurfacePx": 39
  },
  "deskCorner": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.798,
    "scaleMultiplier": 1.7
  },
  "dryer": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.752,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 48
  },
  "hoodLarge": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "hoodModern": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "kitchenBar": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.741,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 43
  },
  "kitchenBarEnd": {
    "anchorXRatio": 0.481,
    "anchorYRatio": 0.89,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 37
  },
  "kitchenBlender": {
    "anchorXRatio": 0.469,
    "anchorYRatio": 0.895,
    "scaleMultiplier": 1.2
  },
  "kitchenCabinet": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.711,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 43
  },
  "kitchenCabinetCornerInner": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.739,
    "scaleMultiplier": 1.7
  },
  "kitchenCabinetCornerRound": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.796,
    "scaleMultiplier": 1.7
  },
  "kitchenCabinetDrawer": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.711,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 43
  },
  "kitchenCabinetUpper": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "kitchenCabinetUpperCorner": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "kitchenCabinetUpperDouble": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "kitchenCabinetUpperLow": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "kitchenCoffeeMachine": {
    "anchorXRatio": 0.486,
    "anchorYRatio": 0.82,
    "scaleMultiplier": 1.2
  },
  "kitchenFridge": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.832,
    "scaleMultiplier": 1.65
  },
  "kitchenFridgeBuiltIn": {
    "anchorXRatio": 0.494,
    "anchorYRatio": 0.799,
    "scaleMultiplier": 1.65
  },
  "kitchenFridgeLarge": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.803,
    "scaleMultiplier": 1.65
  },
  "kitchenFridgeSmall": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.781,
    "scaleMultiplier": 1.65,
    "tabletopSurfacePx": 62
  },
  "kitchenMicrowave": {
    "anchorXRatio": 0.49,
    "anchorYRatio": 0.693,
    "scaleMultiplier": 1.2
  },
  "kitchenSink": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.711,
    "scaleMultiplier": 1.7
  },
  "kitchenStove": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.711,
    "scaleMultiplier": 1.7
  },
  "kitchenStoveElectric": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.711,
    "scaleMultiplier": 1.7
  },
  "lampRoundFloor": {
    "anchorXRatio": 0.479,
    "anchorYRatio": 0.925,
    "scaleMultiplier": 1.45
  },
  "lampRoundTable": {
    "anchorXRatio": 0.479,
    "anchorYRatio": 0.816,
    "scaleMultiplier": 1.2
  },
  "lampSquareCeiling": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "lampSquareFloor": {
    "anchorXRatio": 0.479,
    "anchorYRatio": 0.928,
    "scaleMultiplier": 1.45
  },
  "lampSquareTable": {
    "anchorXRatio": 0.479,
    "anchorYRatio": 0.84,
    "scaleMultiplier": 1.2
  },
  "lampWall": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  },
  "laptop": {
    "anchorXRatio": 0.49,
    "anchorYRatio": 0.653,
    "scaleMultiplier": 1.2
  },
  "loungeChair": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.71,
    "scaleMultiplier": 1.85
  },
  "loungeChairRelax": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.794,
    "scaleMultiplier": 1.85
  },
  "loungeDesignChair": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.655,
    "scaleMultiplier": 1.85
  },
  "loungeDesignSofa": {
    "anchorXRatio": 0.497,
    "anchorYRatio": 0.625,
    "scaleMultiplier": 1.85
  },
  "loungeDesignSofaCorner": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.833,
    "scaleMultiplier": 1.7
  },
  "loungeSofa": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.648,
    "scaleMultiplier": 1.85
  },
  "loungeSofaCorner": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.811,
    "scaleMultiplier": 1.7
  },
  "loungeSofaLong": {
    "anchorXRatio": 0.497,
    "anchorYRatio": 0.775,
    "scaleMultiplier": 1.85
  },
  "loungeSofaOttoman": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.633,
    "scaleMultiplier": 1.85,
    "tabletopSurfacePx": 22
  },
  "pillow": {
    "anchorXRatio": 0.482,
    "anchorYRatio": 0.782,
    "scaleMultiplier": 1.2
  },
  "pillowBlue": {
    "anchorXRatio": 0.48,
    "anchorYRatio": 0.727,
    "scaleMultiplier": 1.2
  },
  "pillowBlueLong": {
    "anchorXRatio": 0.491,
    "anchorYRatio": 0.696,
    "scaleMultiplier": 1.2
  },
  "pillowLong": {
    "anchorXRatio": 0.489,
    "anchorYRatio": 0.72,
    "scaleMultiplier": 1.2
  },
  "plantSmall1": {
    "anchorXRatio": 0.464,
    "anchorYRatio": 0.829,
    "scaleMultiplier": 1.2
  },
  "plantSmall2": {
    "anchorXRatio": 0.464,
    "anchorYRatio": 0.838,
    "scaleMultiplier": 1.2
  },
  "plantSmall3": {
    "anchorXRatio": 0.464,
    "anchorYRatio": 0.846,
    "scaleMultiplier": 1.2
  },
  "pottedPlant": {
    "anchorXRatio": 0.482,
    "anchorYRatio": 0.878,
    "scaleMultiplier": 1.45
  },
  "radio": {
    "anchorXRatio": 0.488,
    "anchorYRatio": 0.741,
    "scaleMultiplier": 1.2
  },
  "rugDoormat": {
    "anchorXRatio": 0.492,
    "anchorYRatio": 0.58,
    "scaleMultiplier": 1.65
  },
  "rugRectangle": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.511,
    "scaleMultiplier": 1.85
  },
  "rugRound": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.75
  },
  "rugRounded": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.65,
    "scaleMultiplier": 1.8
  },
  "rugSquare": {
    "anchorXRatio": 0.497,
    "anchorYRatio": 0.517,
    "scaleMultiplier": 1.8
  },
  "shower": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.798,
    "scaleMultiplier": 1.65
  },
  "showerRound": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.9,
    "scaleMultiplier": 1.65
  },
  "sideTable": {
    "anchorXRatio": 0.494,
    "anchorYRatio": 0.719,
    "scaleMultiplier": 1.65,
    "tabletopSurfacePx": 39
  },
  "sideTableDrawers": {
    "anchorXRatio": 0.494,
    "anchorYRatio": 0.719,
    "scaleMultiplier": 1.65,
    "tabletopSurfacePx": 39
  },
  "speaker": {
    "anchorXRatio": 0.483,
    "anchorYRatio": 0.889,
    "scaleMultiplier": 1.45
  },
  "speakerSmall": {
    "anchorXRatio": 0.483,
    "anchorYRatio": 0.816,
    "scaleMultiplier": 1.2
  },
  "stoolBar": {
    "anchorXRatio": 0.487,
    "anchorYRatio": 0.814,
    "scaleMultiplier": 1.7
  },
  "stoolBarSquare": {
    "anchorXRatio": 0.484,
    "anchorYRatio": 0.841,
    "scaleMultiplier": 1.7
  },
  "table": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.645,
    "scaleMultiplier": 1.8,
    "tabletopSurfacePx": 34
  },
  "tableCloth": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.645,
    "scaleMultiplier": 1.8,
    "tabletopSurfacePx": 34
  },
  "tableCoffee": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.619,
    "scaleMultiplier": 1.85,
    "tabletopSurfacePx": 24
  },
  "tableCoffeeGlass": {
    "anchorXRatio": 0.495,
    "anchorYRatio": 0.631,
    "scaleMultiplier": 1.8,
    "tabletopSurfacePx": 24
  },
  "tableCoffeeGlassSquare": {
    "anchorXRatio": 0.494,
    "anchorYRatio": 0.659,
    "scaleMultiplier": 1.8,
    "tabletopSurfacePx": 24
  },
  "tableCoffeeSquare": {
    "anchorXRatio": 0.494,
    "anchorYRatio": 0.659,
    "scaleMultiplier": 1.8,
    "tabletopSurfacePx": 24
  },
  "tableCross": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.642,
    "scaleMultiplier": 1.8,
    "tabletopSurfacePx": 30
  },
  "tableCrossCloth": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.642,
    "scaleMultiplier": 1.8,
    "tabletopSurfacePx": 30
  },
  "tableGlass": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.645,
    "scaleMultiplier": 1.8,
    "tabletopSurfacePx": 34
  },
  "tableRound": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.652,
    "scaleMultiplier": 1.8
  },
  "televisionAntenna": {
    "anchorXRatio": 0.483,
    "anchorYRatio": 0.753,
    "scaleMultiplier": 1.2
  },
  "televisionModern": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.794,
    "scaleMultiplier": 1.45
  },
  "televisionVintage": {
    "anchorXRatio": 0.492,
    "anchorYRatio": 0.711,
    "scaleMultiplier": 1.45
  },
  "toaster": {
    "anchorXRatio": 0.483,
    "anchorYRatio": 0.709,
    "scaleMultiplier": 1.2
  },
  "toilet": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.78,
    "scaleMultiplier": 1.7
  },
  "toiletSquare": {
    "anchorXRatio": 0.492,
    "anchorYRatio": 0.786,
    "scaleMultiplier": 1.7
  },
  "trashcan": {
    "anchorXRatio": 0.485,
    "anchorYRatio": 0.892,
    "scaleMultiplier": 1.45
  },
  "washer": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.752,
    "scaleMultiplier": 1.7,
    "tabletopSurfacePx": 48
  },
  "washerDryerStacked": {
    "anchorXRatio": 0.493,
    "anchorYRatio": 0.833,
    "scaleMultiplier": 1.65
  }
} as const;

export const KENNEY_CALIBRATION_BY_ASSET_DIR: Readonly<Record<string, SpriteRenderCalibrationOverride>> = {
  "deskCorner:NE": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.7
  },
  "deskCorner:NW": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.733,
    "scaleMultiplier": 1.7
  },
  "deskCorner:SE": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.798,
    "scaleMultiplier": 1.7
  },
  "deskCorner:SW": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.733,
    "scaleMultiplier": 1.7
  },
  "loungeDesignSofaCorner:NE": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.45,
    "scaleMultiplier": 1.7
  },
  "loungeDesignSofaCorner:NW": {
    "anchorXRatio": 0.497,
    "anchorYRatio": 0.729,
    "scaleMultiplier": 1.7
  },
  "loungeDesignSofaCorner:SE": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.833,
    "scaleMultiplier": 1.7
  },
  "loungeDesignSofaCorner:SW": {
    "anchorXRatio": 0.497,
    "anchorYRatio": 0.729,
    "scaleMultiplier": 1.7
  },
  "loungeSofaCorner:NE": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.486,
    "scaleMultiplier": 1.7
  },
  "loungeSofaCorner:NW": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.735,
    "scaleMultiplier": 1.7
  },
  "loungeSofaCorner:SE": {
    "anchorXRatio": 0.498,
    "anchorYRatio": 0.811,
    "scaleMultiplier": 1.7
  },
  "loungeSofaCorner:SW": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.737,
    "scaleMultiplier": 1.7
  },
  "showerRound:NE": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.774,
    "scaleMultiplier": 1.65
  },
  "showerRound:NW": {
    "anchorXRatio": 0.494,
    "anchorYRatio": 0.855,
    "scaleMultiplier": 1.65
  },
  "showerRound:SE": {
    "anchorXRatio": 0.496,
    "anchorYRatio": 0.9,
    "scaleMultiplier": 1.65
  },
  "showerRound:SW": {
    "anchorXRatio": 0.494,
    "anchorYRatio": 0.855,
    "scaleMultiplier": 1.65
  },
  "chair:SW": {
    "anchorXRatio": 0.488,
    "anchorYRatio": 0.811,
    "scaleMultiplier": 1.7
  },
  "pottedPlant:NE": {
    "anchorXRatio": 0.482,
    "anchorYRatio": 0.878,
    "scaleMultiplier": 1.45
  },
  "books:NW": {
    "anchorXRatio": 0.479,
    "anchorYRatio": 0.679,
    "scaleMultiplier": 1.25
  },
  "lampWall:SW": {
    "anchorXRatio": 0.5,
    "anchorYRatio": 0.5,
    "scaleMultiplier": 1.45
  }
} as const;
