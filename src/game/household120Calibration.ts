import type { SpriteRenderCalibrationOverride } from './freePlacementCalibration';
import type { CalibrationTier } from './kenneyCalibrationData';
import { HOUSEHOLD_120_CATALOG } from './household120Catalog';

export const HOUSEHOLD_120_CALIBRATION_TIERS: Readonly<Record<string, CalibrationTier>> = Object.fromEntries(
  HOUSEHOLD_120_CATALOG.map((a) => [a.id, 'provisional' as CalibrationTier])
);

export const HOUSEHOLD_120_CALIBRATION_BY_ASSET: Readonly<Record<string, SpriteRenderCalibrationOverride>> = Object.fromEntries(
  HOUSEHOLD_120_CATALOG.map((a) => {
    const supports = a.supportsTabletop;
    const isKitchenAppliance = a.category === 'kitchen' && supports;

    let scaleMultiplier = 1.0;
    if (a.layer === 'wall') scaleMultiplier = 0.95;
    else if (a.layer === 'tabletop') scaleMultiplier = 0.90;
    else if (a.layer === 'rug') scaleMultiplier = 1.05;
    else if (a.layer === 'ceiling') scaleMultiplier = 0.97;
    else if (a.category === 'sofas_lounge') scaleMultiplier = 1.02;
    else if (a.category === 'bathroom') scaleMultiplier = 0.98;
    else if (a.category === 'kitchen') scaleMultiplier = 1.01;
    else if (a.category === 'laundry') scaleMultiplier = 0.99;
    else if (a.category === 'chairs_stools') scaleMultiplier = 0.96;
    else if (a.category === 'tables_desks') scaleMultiplier = 1.03;
    else if (a.category === 'cabinets_storage') scaleMultiplier = 1.04;

    const override: SpriteRenderCalibrationOverride = {
      anchorXRatio: 0.495,
      anchorYRatio: 0.6,
      scaleMultiplier,
    };
    if (supports) {
      override.tabletopSurfacePx = isKitchenAppliance ? 45 : 30;
    }
    return [a.id, override];
  })
);
