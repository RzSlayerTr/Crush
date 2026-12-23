import gardenMapEstateBg from '../assets/images/garden_map_estate_bg_1797717545412.jpg';
import heroLivingStudio from '../assets/images/hero_living_studio_1797720131865.jpg';
import houseLoftThumb from '../assets/images/house_loft_thumb_1797707896301.jpg';
import housePenthouseThumb from '../assets/images/house_penthouse_thumb_1797707894233.jpg';
import houseStarterThumb from '../assets/images/house_starter_thumb_1797707893183.jpg';
import houseVillaThumb from '../assets/images/house_villa_thumb_1797707893764.jpg';

const ASSET_URL_MAP: Record<string, string> = {
  '/src/assets/images/hero_living_studio_1797720131865.jpg': heroLivingStudio,
  '/src/assets/images/garden_map_estate_bg_1797717545412.jpg': gardenMapEstateBg,
  '/src/assets/images/house_starter_thumb_1797707893183.jpg': houseStarterThumb,
  '/src/assets/images/house_loft_thumb_1797707896301.jpg': houseLoftThumb,
  '/src/assets/images/house_villa_thumb_1797707893764.jpg': houseVillaThumb,
  '/src/assets/images/house_penthouse_thumb_1797707894233.jpg': housePenthouseThumb,
};

/**
 * Resolves catalog root-relative image paths to Vite content-hashed asset URLs
 * in browser bundles while keeping src/game/catalog.ts pure for Node unit tests.
 */
export function resolveAssetUrl(path: string): string {
  return ASSET_URL_MAP[path] ?? path;
}
