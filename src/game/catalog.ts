import {
  BoardShapeName,
  CellCoord,
  FurnitureSlotDef,
  GemColor,
  HouseDef,
  IntroMechanic,
  Language,
  LevelArchetype,
  LevelDef,
  LevelObjective,
  RoomDef,
} from './types';
import {
  MAP_CHAPTERS,
  MASTER_LEVEL_TITLES,
  buildMasterLevels101To200,
} from './masterLevels';

export { MAP_CHAPTERS };

export const HERO_BACKDROP_IMAGE = '/src/assets/images/hero_living_studio_1797720131865.jpg';
export const GARDEN_MAP_BACKDROP = '/src/assets/images/garden_map_estate_bg_1797717545412.jpg';
export const BOARD_BACKDROP_IMAGE = '/src/assets/images/board_sunlit_backdrop_1797717545448.jpg';

export const ALL_GEM_COLORS: GemColor[] = [
  'ruby',
  'sapphire',
  'emerald',
  'teal',
  'amber',
  'amethyst',
];

/** Cozy interior-design piece metadata matching the warm Scandinavian decor palette */
export const GEM_META: Record<
  GemColor,
  {
    color: string;
    glow: string;
    element: 'fire' | 'water' | 'earth' | 'air' | 'ether';
    label: string;
    labelTr: string;
  }
> = {
  ruby: {
    color: '#E46C5C',
    glow: '#F29B8E',
    element: 'fire',
    label: 'Armchair',
    labelTr: 'Koltuk',
  },
  sapphire: {
    color: '#88BCE2',
    glow: '#B8DCF5',
    element: 'water',
    label: 'Cushion',
    labelTr: 'Yastık',
  },
  emerald: {
    color: '#6AA855',
    glow: '#9BD484',
    element: 'earth',
    label: 'Plant',
    labelTr: 'Bitki',
  },
  teal: {
    color: '#C29FDB',
    glow: '#DFC7EF',
    element: 'air',
    label: 'Coffee Cup',
    labelTr: 'Fincan',
  },
  amber: {
    color: '#E8B84E',
    glow: '#FAE09B',
    element: 'ether',
    label: 'Table Lamp',
    labelTr: 'Abajur',
  },
  amethyst: {
    color: '#B375CC',
    glow: '#DDB5EE',
    element: 'ether',
    label: 'Candle',
    labelTr: 'Mum',
  },
};

export const HOUSES: HouseDef[] = [
  {
    id: 'starter_home',
    index: 0,
    name: { tr: 'Nordik Kulübe', en: 'Nordic Cottage' },
    subtitle: { tr: '3 oda · Bölüm 1–25', en: '3 rooms · Levels 1–25' },
    accentColor: '#C87E45',
    thumbnail: '/src/assets/images/house_starter_thumb_1797707893183.jpg',
    roomIds: ['h1_living', 'h1_kitchen', 'h1_bedroom'],
    levelRange: [1, 25],
  },
  {
    id: 'compact_loft',
    index: 1,
    name: { tr: 'Şehir Loftu', en: 'City Loft' },
    subtitle: { tr: '3 oda · Bölüm 26–50', en: '3 rooms · Levels 26–50' },
    accentColor: '#4B8FA6',
    thumbnail: '/src/assets/images/house_loft_thumb_1797707896301.jpg',
    roomIds: ['h2_entry', 'h2_lounge', 'h2_studio'],
    levelRange: [26, 50],
  },
  {
    id: 'grand_villa',
    index: 2,
    name: { tr: 'Akdeniz Villası', en: 'Coast Villa' },
    subtitle: { tr: '3 oda · Bölüm 51–75', en: '3 rooms · Levels 51–75' },
    accentColor: '#5B84B1',
    thumbnail: '/src/assets/images/house_villa_thumb_1797707893764.jpg',
    roomIds: ['h3_salon', 'h3_sunroom', 'h3_suite'],
    levelRange: [51, 75],
  },
  {
    id: 'sun_penthouse',
    index: 3,
    name: { tr: 'Çatı Katı', en: 'Sun Penthouse' },
    subtitle: { tr: '3 oda · Bölüm 76–100', en: '3 rooms · Levels 76–100' },
    accentColor: '#8B6246',
    thumbnail: '/src/assets/images/house_penthouse_thumb_1797707894233.jpg',
    roomIds: ['h4_terrace', 'h4_library', 'h4_skyline'],
    levelRange: [76, 100],
  },
];

export const ROOMS: RoomDef[] = [
  // House 1: Nordic Cottage
  {
    id: 'h1_living',
    houseId: 'starter_home',
    name: { tr: 'Oturma Odası', en: 'Living Room' },
    shortName: { tr: 'Salon', en: 'Living' },
    wallColorA: '#FAF3E7',
    wallColorB: '#EAE0CE',
    floorColorA: '#D8B388',
    floorColorB: '#BE9466',
    trimColor: '#FFFDF8',
    accentColor: '#C87E45',
    archType: 'living',
    slotIds: ['h1_liv_rug', 'h1_liv_sofa', 'h1_liv_table', 'h1_liv_lamp'],
  },
  {
    id: 'h1_kitchen',
    houseId: 'starter_home',
    name: { tr: 'Mutfak Köşesi', en: 'Kitchenette' },
    shortName: { tr: 'Mutfak', en: 'Kitchen' },
    wallColorA: '#F1F5EE',
    wallColorB: '#D8E3D2',
    floorColorA: '#E5D3B8',
    floorColorB: '#CCB492',
    trimColor: '#FCFBF7',
    accentColor: '#5B8A68',
    archType: 'kitchen',
    slotIds: ['h1_kit_table', 'h1_kit_chair', 'h1_kit_lamp'],
  },
  {
    id: 'h1_bedroom',
    houseId: 'starter_home',
    name: { tr: 'Yatak Odası', en: 'Bedroom' },
    shortName: { tr: 'Yatak', en: 'Bedroom' },
    wallColorA: '#F4F0EA',
    wallColorB: '#E2D9CC',
    floorColorA: '#D1B08D',
    floorColorB: '#B5906C',
    trimColor: '#FCF9F3',
    accentColor: '#9E7B68',
    archType: 'bedroom',
    slotIds: ['h1_bed_bed', 'h1_bed_shelf', 'h1_bed_plant'],
  },

  // House 2: City Loft
  {
    id: 'h2_entry',
    houseId: 'compact_loft',
    name: { tr: 'Giriş Holü', en: 'Entryway' },
    shortName: { tr: 'Giriş', en: 'Entry' },
    wallColorA: '#F2EEE8',
    wallColorB: '#DFD7CD',
    floorColorA: '#CBB8A2',
    floorColorB: '#B19B83',
    trimColor: '#FBF8F3',
    accentColor: '#4B8FA6',
    archType: 'entry',
    slotIds: ['h2_ent_rug', 'h2_ent_art', 'h2_ent_tree'],
  },
  {
    id: 'h2_lounge',
    houseId: 'compact_loft',
    name: { tr: 'Loft Salon', en: 'Lounge' },
    shortName: { tr: 'Lounge', en: 'Lounge' },
    wallColorA: '#EDEAE5',
    wallColorB: '#D8CFC5',
    floorColorA: '#C5B199',
    floorColorB: '#A69077',
    trimColor: '#FAF7F2',
    accentColor: '#C46D48',
    archType: 'loft',
    slotIds: ['h2_lng_sofa', 'h2_lng_table', 'h2_lng_lamp'],
  },
  {
    id: 'h2_studio',
    houseId: 'compact_loft',
    name: { tr: 'Çalışma Stüdyosu', en: 'Studio Nook' },
    shortName: { tr: 'Stüdyo', en: 'Studio' },
    wallColorA: '#EFF0EC',
    wallColorB: '#D8DCD4',
    floorColorA: '#D5C3AA',
    floorColorB: '#B9A489',
    trimColor: '#FAF9F5',
    accentColor: '#5B748A',
    archType: 'studio',
    slotIds: ['h2_stu_desk', 'h2_stu_shelf', 'h2_stu_plant'],
  },

  // House 3: Coast Villa
  {
    id: 'h3_salon',
    houseId: 'grand_villa',
    name: { tr: 'Büyük Salon', en: 'Grand Salon' },
    shortName: { tr: 'Salon', en: 'Salon' },
    wallColorA: '#FBF5EC',
    wallColorB: '#EAE0D0',
    floorColorA: '#E7DAC6',
    floorColorB: '#CEBC9E',
    trimColor: '#FFFDF9',
    accentColor: '#5B84B1',
    archType: 'salon',
    slotIds: ['h3_sal_rug', 'h3_sal_sofa', 'h3_sal_table', 'h3_sal_pendant'],
  },
  {
    id: 'h3_sunroom',
    houseId: 'grand_villa',
    name: { tr: 'Kış Bahçesi', en: 'Sunroom' },
    shortName: { tr: 'Bahçe', en: 'Sunroom' },
    wallColorA: '#F3F7F0',
    wallColorB: '#DAE6D3',
    floorColorA: '#EAE0CE',
    floorColorB: '#D2C2A7',
    trimColor: '#FCFDF9',
    accentColor: '#588157',
    archType: 'sunroom',
    slotIds: ['h3_sun_chair', 'h3_sun_tree', 'h3_sun_plant'],
  },
  {
    id: 'h3_suite',
    houseId: 'grand_villa',
    name: { tr: 'Ebeveyn Süiti', en: 'Master Suite' },
    shortName: { tr: 'Süit', en: 'Suite' },
    wallColorA: '#FAF2EC',
    wallColorB: '#E9DCD2',
    floorColorA: '#DFCBAE',
    floorColorB: '#C3AB8C',
    trimColor: '#FFFBF7',
    accentColor: '#B57B6E',
    archType: 'bedroom',
    slotIds: ['h3_sui_bed', 'h3_sui_art', 'h3_sui_lamp'],
  },

  // House 4: Sun Penthouse
  {
    id: 'h4_terrace',
    houseId: 'sun_penthouse',
    name: { tr: 'Teras Bahçe', en: 'Sky Terrace' },
    shortName: { tr: 'Teras', en: 'Terrace' },
    wallColorA: '#F6EDE3',
    wallColorB: '#E2D0BE',
    floorColorA: '#CBB195',
    floorColorB: '#AC9072',
    trimColor: '#FCF6EE',
    accentColor: '#C47D44',
    archType: 'terrace',
    slotIds: ['h4_ter_rug', 'h4_ter_chair', 'h4_ter_tree'],
  },
  {
    id: 'h4_library',
    houseId: 'sun_penthouse',
    name: { tr: 'Okuma Kütüphanesi', en: 'Library Nook' },
    shortName: { tr: 'Kitaplık', en: 'Library' },
    wallColorA: '#F3ECE4',
    wallColorB: '#DECDBB',
    floorColorA: '#B89472',
    floorColorB: '#957152',
    trimColor: '#FBF5EE',
    accentColor: '#8A5A44',
    archType: 'library',
    slotIds: ['h4_lib_shelf', 'h4_lib_desk', 'h4_lib_lamp'],
  },
  {
    id: 'h4_skyline',
    houseId: 'sun_penthouse',
    name: { tr: 'Panorama Salon', en: 'Skyline Salon' },
    shortName: { tr: 'Panorama', en: 'Skyline' },
    wallColorA: '#F8EFE6',
    wallColorB: '#E3D1C0',
    floorColorA: '#A98465',
    floorColorB: '#866346',
    trimColor: '#FDF8F2',
    accentColor: '#A46F49',
    archType: 'salon',
    slotIds: ['h4_sky_sofa', 'h4_sky_table', 'h4_sky_art', 'h4_sky_pendant'],
  },
];

/**
 * 39 carefully anchored furniture slots across 12 rooms (4 houses).
 * ALL 29 legacy v3 IDs are preserved verbatim for seamless migration.
 * Every style variant uses cohesive natural interior palettes (linen, oak, walnut, sage, terracotta, brass, coastal blue).
 */
export const FURNITURE_CATALOG: FurnitureSlotDef[] = [
  // ========================
  // HOUSE 1: LIVING ROOM (4)
  // ========================
  {
    id: 'h1_liv_rug',
    houseId: 'starter_home',
    roomId: 'h1_living',
    kind: 'rug',
    name: { tr: 'Dokuma Halı', en: 'Woven Rug' },
    foundInLevel: 1,
    anchor: 'rug',
    anchorU: 0.47,
    anchorV: 0.57,
    widthPct: 54,
    heightPct: 27,
    styles: [
      {
        id: 'oat_weave',
        name: { tr: 'Yulaf Keten', en: 'Oat Linen' },
        primary: '#EFE5D6',
        secondary: '#D5C3AA',
        accent: '#A88F70',
        swatch: '#E2D2BA',
      },
      {
        id: 'terracotta_kilim',
        name: { tr: 'Kilim Toprak', en: 'Clay Kilim' },
        primary: '#C97B58',
        secondary: '#9E5438',
        accent: '#F2DDC7',
        swatch: '#C97B58',
      },
      {
        id: 'coastal_stripe',
        name: { tr: 'Deniz Çizgi', en: 'Coastal Weave' },
        primary: '#6E8EA8',
        secondary: '#4C6B85',
        accent: '#E8EFEF',
        swatch: '#6E8EA8',
      },
    ],
  },
  {
    id: 'h1_liv_sofa',
    houseId: 'starter_home',
    roomId: 'h1_living',
    kind: 'sofa',
    name: { tr: 'Keten Kanepe', en: 'Linen Sofa' },
    foundInLevel: 2,
    anchor: 'floor',
    anchorU: 0.33,
    anchorV: 0.41,
    widthPct: 43,
    heightPct: 27,
    styles: [
      {
        id: 'sage_velvet',
        name: { tr: 'Adaçayı Kadife', en: 'Sage Velvet' },
        primary: '#7A9A7E',
        secondary: '#527056',
        accent: '#F0E3D1',
        swatch: '#6B8C70',
      },
      {
        id: 'warm_oat',
        name: { tr: 'Krem Buklet', en: 'Warm Bouclé' },
        primary: '#E8DCCB',
        secondary: '#C4B198',
        accent: '#B97856',
        swatch: '#DFD0BC',
      },
      {
        id: 'slate_blue',
        name: { tr: 'Duman Mavi', en: 'Slate Blue' },
        primary: '#6E88A1',
        secondary: '#49617A',
        accent: '#EAD7BE',
        swatch: '#5E7891',
      },
    ],
  },
  {
    id: 'h1_liv_table',
    houseId: 'starter_home',
    roomId: 'h1_living',
    kind: 'coffee_table',
    name: { tr: 'Meşe Sehpa', en: 'Coffee Table' },
    foundInLevel: 3,
    anchor: 'floor',
    anchorU: 0.54,
    anchorV: 0.62,
    widthPct: 27,
    heightPct: 18,
    styles: [
      {
        id: 'honey_oak',
        name: { tr: 'Bal Meşe', en: 'Honey Oak' },
        primary: '#C8925A',
        secondary: '#966434',
        accent: '#E8CFAF',
        swatch: '#BC844A',
      },
      {
        id: 'travertine',
        name: { tr: 'Traverten Taş', en: 'Travertine' },
        primary: '#EAE2D3',
        secondary: '#C8B9A2',
        accent: '#9D8362',
        swatch: '#E2D7C4',
      },
      {
        id: 'walnut',
        name: { tr: 'Koyu Ceviz', en: 'Smoked Walnut' },
        primary: '#7D583B',
        secondary: '#543822',
        accent: '#D8BFA0',
        swatch: '#6E4C32',
      },
    ],
  },
  {
    id: 'h1_liv_lamp',
    houseId: 'starter_home',
    roomId: 'h1_living',
    kind: 'floor_lamp',
    name: { tr: 'Köşe Lambader', en: 'Floor Lamp' },
    foundInLevel: 4,
    anchor: 'floor',
    anchorU: 0.17,
    anchorV: 0.65,
    widthPct: 15,
    heightPct: 37,
    styles: [
      {
        id: 'linen_brass',
        name: { tr: 'Pirinç & Keten', en: 'Brass & Linen' },
        primary: '#F5E8CE',
        secondary: '#C99B58',
        accent: '#FFF8E7',
        swatch: '#D6AE6F',
      },
      {
        id: 'ceramic_cream',
        name: { tr: 'Opal Seramik', en: 'Opal Ceramic' },
        primary: '#F7F3EC',
        secondary: '#C7BFB2',
        accent: '#F3E3B3',
        swatch: '#ECE6DB',
      },
      {
        id: 'olive_shade',
        name: { tr: 'Zeytin Kumaş', en: 'Olive Shade' },
        primary: '#8DA282',
        secondary: '#5E7255',
        accent: '#EAE0C9',
        swatch: '#7A906F',
      },
    ],
  },

  // ==========================
  // HOUSE 1: KITCHENETTE (3)
  // ==========================
  {
    id: 'h1_kit_table',
    houseId: 'starter_home',
    roomId: 'h1_kitchen',
    kind: 'marble_table',
    name: { tr: 'Kahvaltı Adası', en: 'Breakfast Island' },
    foundInLevel: 5,
    anchor: 'floor',
    anchorU: 0.38,
    anchorV: 0.44,
    widthPct: 36,
    heightPct: 24,
    styles: [
      {
        id: 'cream_marble',
        name: { tr: 'Krem Mermer', en: 'Cream Marble' },
        primary: '#F4F0E8',
        secondary: '#C8B9A6',
        accent: '#7D634A',
        swatch: '#EAE3D6',
      },
      {
        id: 'butcher_oak',
        name: { tr: 'Doğal Meşe', en: 'Butcher Oak' },
        primary: '#D39E68',
        secondary: '#9B6B3B',
        accent: '#EFE0CA',
        swatch: '#C68F56',
      },
      {
        id: 'sage_stone',
        name: { tr: 'Adaçayı Taş', en: 'Sage Stone' },
        primary: '#DCE5DA',
        secondary: '#829A81',
        accent: '#566C55',
        swatch: '#9EB39C',
      },
    ],
  },
  {
    id: 'h1_kit_chair',
    houseId: 'starter_home',
    roomId: 'h1_kitchen',
    kind: 'armchair',
    name: { tr: 'Bistro Sandalye', en: 'Bistro Chair' },
    foundInLevel: 6,
    anchor: 'floor',
    anchorU: 0.67,
    anchorV: 0.44,
    widthPct: 22,
    heightPct: 25,
    facing: 'back_left',
    styles: [
      {
        id: 'sage_seat',
        name: { tr: 'Adaçayı Keten', en: 'Sage Linen' },
        primary: '#83A387',
        secondary: '#547258',
        accent: '#8F623E',
        swatch: '#729276',
      },
      {
        id: 'clay_seat',
        name: { tr: 'Terracotta', en: 'Terracotta' },
        primary: '#CC785B',
        secondary: '#9A4F38',
        accent: '#7A5132',
        swatch: '#C06B4F',
      },
      {
        id: 'oat_seat',
        name: { tr: 'Doğal Hasır', en: 'Natural Rattan' },
        primary: '#E2CFB0',
        secondary: '#B69A72',
        accent: '#7D5B39',
        swatch: '#D6BE99',
      },
    ],
  },
  {
    id: 'h1_kit_lamp',
    houseId: 'starter_home',
    roomId: 'h1_kitchen',
    kind: 'pendant_light',
    name: { tr: 'Sarkıt Lamba', en: 'Pendant Light' },
    foundInLevel: 7,
    anchor: 'ceiling',
    anchorU: 0.44,
    anchorV: 0.48,
    widthPct: 22,
    heightPct: 24,
    styles: [
      {
        id: 'brushed_copper',
        name: { tr: 'Sıcak Bakır', en: 'Brushed Copper' },
        primary: '#CD8258',
        secondary: '#955330',
        accent: '#F7E5CC',
        swatch: '#C27449',
      },
      {
        id: 'milk_glass',
        name: { tr: 'Sütlü Cam', en: 'Milk Glass' },
        primary: '#F8F4EC',
        secondary: '#CFC6B8',
        accent: '#F5E4B7',
        swatch: '#EDE7DC',
      },
      {
        id: 'sage_dome',
        name: { tr: 'Mat Adaçayı', en: 'Matte Sage' },
        primary: '#87A188',
        secondary: '#587059',
        accent: '#EAE6D8',
        swatch: '#779278',
      },
    ],
  },

  // ==========================
  // HOUSE 1: BEDROOM (3)
  // ==========================
  {
    id: 'h1_bed_bed',
    houseId: 'starter_home',
    roomId: 'h1_bedroom',
    kind: 'platform_bed',
    name: { tr: 'Platform Yatak', en: 'Platform Bed' },
    foundInLevel: 10,
    anchor: 'floor',
    anchorU: 0.38,
    anchorV: 0.44,
    widthPct: 48,
    heightPct: 31,
    styles: [
      {
        id: 'linen_sage',
        name: { tr: 'Adaçayı Keten', en: 'Sage Linen' },
        primary: '#B6C5B2',
        secondary: '#7B8F77',
        accent: '#F7F1E8',
        swatch: '#A3B69F',
      },
      {
        id: 'sand_cotton',
        name: { tr: 'Kum Pamuk', en: 'Sand Cotton' },
        primary: '#E7D8C3',
        secondary: '#BA9F7E',
        accent: '#FAF5EE',
        swatch: '#DAC6AB',
      },
      {
        id: 'blush_clay',
        name: { tr: 'Pudra Kil', en: 'Clay Rose' },
        primary: '#D8ABA0',
        secondary: '#A57267',
        accent: '#F9F2EC',
        swatch: '#CB998D',
      },
    ],
  },
  {
    id: 'h1_bed_shelf',
    houseId: 'starter_home',
    roomId: 'h1_bedroom',
    kind: 'bookshelf',
    name: { tr: 'Ahşap Kitaplık', en: 'Oak Bookshelf' },
    foundInLevel: 12,
    anchor: 'floor',
    anchorU: 0.13,
    anchorV: 0.74,
    widthPct: 21,
    heightPct: 38,
    styles: [
      {
        id: 'birch',
        name: { tr: 'Doğal Huş', en: 'Nordic Birch' },
        primary: '#E5CFAF',
        secondary: '#B08D5E',
        accent: '#6E8872',
        swatch: '#DAC098',
      },
      {
        id: 'walnut',
        name: { tr: 'Sıcak Ceviz', en: 'Warm Walnut' },
        primary: '#8F6849',
        secondary: '#5E412A',
        accent: '#D8C3A5',
        swatch: '#7E593D',
      },
      {
        id: 'chalk_oak',
        name: { tr: 'Kırık Beyaz', en: 'Chalk Oak' },
        primary: '#F3EDE3',
        secondary: '#C4B7A4',
        accent: '#B87A5A',
        swatch: '#EAE1D3',
      },
    ],
  },
  {
    id: 'h1_bed_plant',
    houseId: 'starter_home',
    roomId: 'h1_bedroom',
    kind: 'plant_monstera',
    name: { tr: 'Devetabanı', en: 'Monstera Plant' },
    foundInLevel: 15,
    anchor: 'floor',
    anchorU: 0.84,
    anchorV: 0.17,
    widthPct: 19,
    heightPct: 28,
    styles: [
      {
        id: 'clay_pot',
        name: { tr: 'Toprak Saksı', en: 'Clay Pot' },
        primary: '#4D8B62',
        secondary: '#2F6241',
        accent: '#C67A52',
        swatch: '#C67A52',
      },
      {
        id: 'cream_pot',
        name: { tr: 'Krem Seramik', en: 'Cream Ceramic' },
        primary: '#55946B',
        secondary: '#346948',
        accent: '#EDE4D6',
        swatch: '#EDE4D6',
      },
      {
        id: 'stone_pot',
        name: { tr: 'Taş Saksı', en: 'Stone Planter' },
        primary: '#4E8762',
        secondary: '#315C40',
        accent: '#A89F92',
        swatch: '#A89F92',
      },
    ],
  },

  // ==========================
  // HOUSE 2: ENTRYWAY (3)
  // ==========================
  {
    id: 'h2_ent_rug',
    houseId: 'compact_loft',
    roomId: 'h2_entry',
    kind: 'rug',
    name: { tr: 'Yolluk Halı', en: 'Runner Rug' },
    foundInLevel: 17,
    anchor: 'rug',
    anchorU: 0.48,
    anchorV: 0.56,
    widthPct: 50,
    heightPct: 25,
    styles: [
      {
        id: 'charcoal_weave',
        name: { tr: 'Taş Gri', en: 'Stone Weave' },
        primary: '#9EA3A6',
        secondary: '#686E73',
        accent: '#ECE8E1',
        swatch: '#858C91',
      },
      {
        id: 'cognac_kilim',
        name: { tr: 'Konyak Kilim', en: 'Cognac Kilim' },
        primary: '#BC774D',
        secondary: '#8A4E2C',
        accent: '#F2E3CF',
        swatch: '#BC774D',
      },
      {
        id: 'harbor_blue',
        name: { tr: 'Liman Mavi', en: 'Harbor Stripe' },
        primary: '#5E8099',
        secondary: '#3E5B70',
        accent: '#ECE7DE',
        swatch: '#5E8099',
      },
    ],
  },
  {
    id: 'h2_ent_art',
    houseId: 'compact_loft',
    roomId: 'h2_entry',
    kind: 'wall_art',
    name: { tr: 'Galeri Tablosu', en: 'Gallery Art' },
    foundInLevel: 19,
    anchor: 'wall_left',
    anchorU: 0.48,
    anchorV: 0.58,
    widthPct: 29,
    heightPct: 22,
    styles: [
      {
        id: 'terracotta_geo',
        name: { tr: 'Toprak Formlar', en: 'Warm Shapes' },
        primary: '#EDE3D4',
        secondary: '#7D6048',
        accent: '#C6724F',
        swatch: '#C6724F',
      },
      {
        id: 'coastal_line',
        name: { tr: 'Mavi Çizgi', en: 'Coastal Study' },
        primary: '#F0ECE4',
        secondary: '#4C6478',
        accent: '#759BB2',
        swatch: '#5F849C',
      },
      {
        id: 'botanical_ink',
        name: { tr: 'Botanik Baskı', en: 'Botanical Ink' },
        primary: '#F4F1E8',
        secondary: '#4D5E4C',
        accent: '#8DA282',
        swatch: '#6D8566',
      },
    ],
  },
  {
    id: 'h2_ent_tree',
    houseId: 'compact_loft',
    roomId: 'h2_entry',
    kind: 'fiddle_tree',
    name: { tr: 'Keman İncir', en: 'Fiddle Leaf Fig' },
    foundInLevel: 21,
    anchor: 'floor',
    anchorU: 0.84,
    anchorV: 0.17,
    widthPct: 22,
    heightPct: 39,
    styles: [
      {
        id: 'basket',
        name: { tr: 'Hasır Sepet', en: 'Woven Basket' },
        primary: '#497F57',
        secondary: '#2B5536',
        accent: '#C99B66',
        swatch: '#C99B66',
      },
      {
        id: 'concrete',
        name: { tr: 'Mat Beton', en: 'Matte Stone' },
        primary: '#4F845D',
        secondary: '#2F573A',
        accent: '#9A9790',
        swatch: '#9A9790',
      },
      {
        id: 'terracotta_p',
        name: { tr: 'Kil Saksı', en: 'Terracotta' },
        primary: '#4A8259',
        secondary: '#2A5536',
        accent: '#BF704A',
        swatch: '#BF704A',
      },
    ],
  },

  // ==========================
  // HOUSE 2: LOUNGE (3)
  // ==========================
  {
    id: 'h2_lng_sofa',
    houseId: 'compact_loft',
    roomId: 'h2_lounge',
    kind: 'sofa',
    name: { tr: 'Loft Kanepe', en: 'Loft Sofa' },
    foundInLevel: 23,
    anchor: 'floor',
    anchorU: 0.33,
    anchorV: 0.43,
    widthPct: 44,
    heightPct: 27,
    styles: [
      {
        id: 'cognac_leather',
        name: { tr: 'Taba Deri', en: 'Cognac Leather' },
        primary: '#BD6E42',
        secondary: '#894624',
        accent: '#EFE0CA',
        swatch: '#B36339',
      },
      {
        id: 'charcoal_knit',
        name: { tr: 'Füme Keten', en: 'Charcoal Linen' },
        primary: '#6B7278',
        secondary: '#454B50',
        accent: '#E0C9A6',
        swatch: '#596066',
      },
      {
        id: 'petrol_velvet',
        name: { tr: 'Petrol Kadife', en: 'Deep Teal' },
        primary: '#4B828E',
        secondary: '#2F5963',
        accent: '#EAD7B9',
        swatch: '#3E717C',
      },
    ],
  },
  {
    id: 'h2_lng_table',
    houseId: 'compact_loft',
    roomId: 'h2_lounge',
    kind: 'marble_table',
    name: { tr: 'Mermer Sehpa', en: 'Loft Table' },
    foundInLevel: 25,
    anchor: 'floor',
    anchorU: 0.54,
    anchorV: 0.63,
    widthPct: 27,
    heightPct: 18,
    styles: [
      {
        id: 'limestone',
        name: { tr: 'Kireç Taşı', en: 'Limestone' },
        primary: '#EBE6DC',
        secondary: '#B9B0A2',
        accent: '#5A534B',
        swatch: '#DFD8CC',
      },
      {
        id: 'smoked_oak',
        name: { tr: 'Füme Meşe', en: 'Smoked Oak' },
        primary: '#8F7762',
        secondary: '#5E4B3B',
        accent: '#DFD0BC',
        swatch: '#7A634F',
      },
      {
        id: 'slate_stone',
        name: { tr: 'Arduvaz', en: 'Slate Top' },
        primary: '#666E75',
        secondary: '#3E454A',
        accent: '#C8A97E',
        swatch: '#555C62',
      },
    ],
  },
  {
    id: 'h2_lng_lamp',
    houseId: 'compact_loft',
    roomId: 'h2_lounge',
    kind: 'arch_lamp',
    name: { tr: 'Kavisli Lambader', en: 'Arc Lamp' },
    foundInLevel: 27,
    anchor: 'floor',
    anchorU: 0.14,
    anchorV: 0.75,
    widthPct: 24,
    heightPct: 40,
    styles: [
      {
        id: 'antique_brass',
        name: { tr: 'Antik Pirinç', en: 'Antique Brass' },
        primary: '#CCA360',
        secondary: '#8E6B33',
        accent: '#FAF0D4',
        swatch: '#BE924D',
      },
      {
        id: 'matte_black',
        name: { tr: 'Mat Siyah', en: 'Matte Iron' },
        primary: '#5C5A57',
        secondary: '#343230',
        accent: '#F8EAC8',
        swatch: '#4B4946',
      },
      {
        id: 'brushed_nick',
        name: { tr: 'Fırça Nikel', en: 'Brushed Nickel' },
        primary: '#C4C8CA',
        secondary: '#838A8F',
        accent: '#FAF2DA',
        swatch: '#ADB3B6',
      },
    ],
  },

  // ==========================
  // HOUSE 2: STUDIO NOOK (3)
  // ==========================
  {
    id: 'h2_stu_desk',
    houseId: 'compact_loft',
    roomId: 'h2_studio',
    kind: 'desk',
    name: { tr: 'Çalışma Masası', en: 'Studio Desk' },
    foundInLevel: 28,
    anchor: 'floor',
    anchorU: 0.44,
    anchorV: 0.4,
    widthPct: 39,
    heightPct: 26,
    styles: [
      {
        id: 'birch_desk',
        name: { tr: 'İskandinav Huş', en: 'Scandi Birch' },
        primary: '#DEC6A2',
        secondary: '#A98556',
        accent: '#F7F3EC',
        swatch: '#D0B48A',
      },
      {
        id: 'walnut_desk',
        name: { tr: 'Ceviz Mat', en: 'Matte Walnut' },
        primary: '#8A6346',
        secondary: '#5C3F2A',
        accent: '#E8DAC6',
        swatch: '#7A5539',
      },
      {
        id: 'sage_desk',
        name: { tr: 'Adaçayı Lake', en: 'Sage Lacquer' },
        primary: '#8BA28B',
        secondary: '#5B725B',
        accent: '#F2ECE2',
        swatch: '#7B937B',
      },
    ],
  },
  {
    id: 'h2_stu_shelf',
    houseId: 'compact_loft',
    roomId: 'h2_studio',
    kind: 'bookshelf',
    name: { tr: 'Tasarım Kitaplık', en: 'Display Shelf' },
    foundInLevel: 30,
    anchor: 'floor',
    anchorU: 0.13,
    anchorV: 0.7,
    widthPct: 21,
    heightPct: 38,
    styles: [
      {
        id: 'walnut_rack',
        name: { tr: 'Ceviz Raf', en: 'Walnut Rack' },
        primary: '#8C6649',
        secondary: '#5C402B',
        accent: '#6C8A9E',
        swatch: '#7B583E',
      },
      {
        id: 'oak_rack',
        name: { tr: 'Açık Meşe', en: 'Light Oak' },
        primary: '#DEC7A4',
        secondary: '#A8895E',
        accent: '#C47752',
        swatch: '#CFB58E',
      },
      {
        id: 'slate_rack',
        name: { tr: 'Çelik & Meşe', en: 'Steel & Oak' },
        primary: '#69727A',
        secondary: '#414950',
        accent: '#D8BD96',
        swatch: '#565F66',
      },
    ],
  },
  {
    id: 'h2_stu_plant',
    houseId: 'compact_loft',
    roomId: 'h2_studio',
    kind: 'plant_monstera',
    name: { tr: 'Stüdyo Bitkisi', en: 'Studio Plant' },
    foundInLevel: 32,
    anchor: 'floor',
    anchorU: 0.84,
    anchorV: 0.18,
    widthPct: 19,
    heightPct: 28,
    styles: [
      {
        id: 'stone_pot',
        name: { tr: 'Taş Saksı', en: 'Stone Pot' },
        primary: '#4D8B62',
        secondary: '#2F6241',
        accent: '#9E9B95',
        swatch: '#9E9B95',
      },
      {
        id: 'cobalt_pot',
        name: { tr: 'Lacivert Seramik', en: 'Navy Ceramic' },
        primary: '#4B8860',
        secondary: '#2C5C3D',
        accent: '#4C6682',
        swatch: '#4C6682',
      },
      {
        id: 'clay_pot2',
        name: { tr: 'Terracotta', en: 'Terracotta' },
        primary: '#508D64',
        secondary: '#2E6040',
        accent: '#C57B57',
        swatch: '#C57B57',
      },
    ],
  },

  // ==========================
  // HOUSE 3: GRAND SALON (4)
  // ==========================
  {
    id: 'h3_sal_rug',
    houseId: 'grand_villa',
    roomId: 'h3_salon',
    kind: 'statement_rug',
    name: { tr: 'Dokuma Salon Halı', en: 'Statement Rug' },
    foundInLevel: 33,
    anchor: 'rug',
    anchorU: 0.5,
    anchorV: 0.59,
    widthPct: 58,
    heightPct: 29,
    styles: [
      {
        id: 'coastal_cream',
        name: { tr: 'Fildişi & Mavi', en: 'Ivory & Blue' },
        primary: '#EFE7DA',
        secondary: '#B7C7D4',
        accent: '#5D819E',
        swatch: '#B7C7D4',
      },
      {
        id: 'olive_linen',
        name: { tr: 'Zeytin Dokuma', en: 'Olive Weave' },
        primary: '#DCE2D5',
        secondary: '#9BB094',
        accent: '#5B7056',
        swatch: '#9BB094',
      },
      {
        id: 'warm_sand',
        name: { tr: 'Altın Kum', en: 'Warm Sand' },
        primary: '#EFE2CB',
        secondary: '#D0B489',
        accent: '#9C7547',
        swatch: '#D0B489',
      },
    ],
  },
  {
    id: 'h3_sal_sofa',
    houseId: 'grand_villa',
    roomId: 'h3_salon',
    kind: 'sectional_sofa',
    name: { tr: 'Köşe Koltuk', en: 'Grand Sectional' },
    foundInLevel: 35,
    anchor: 'floor',
    anchorU: 0.33,
    anchorV: 0.41,
    widthPct: 48,
    heightPct: 29,
    styles: [
      {
        id: 'coastal_blue',
        name: { tr: 'Kıyı Mavisi', en: 'Coastal Blue' },
        primary: '#7DA0BE',
        secondary: '#527594',
        accent: '#F3ECE0',
        swatch: '#6B91B0',
      },
      {
        id: 'ivory_boucle',
        name: { tr: 'Fildişi Buklet', en: 'Ivory Bouclé' },
        primary: '#F0E8DC',
        secondary: '#CBBCA6',
        accent: '#7D95AA',
        swatch: '#E6DAC9',
      },
      {
        id: 'olive_velvet',
        name: { tr: 'Zeytin Kadife', en: 'Olive Velvet' },
        primary: '#7F9476',
        secondary: '#53674B',
        accent: '#ECE1CE',
        swatch: '#6E8366',
      },
    ],
  },
  {
    id: 'h3_sal_table',
    houseId: 'grand_villa',
    roomId: 'h3_salon',
    kind: 'marble_table',
    name: { tr: 'Traverten Sehpa', en: 'Sculpted Table' },
    foundInLevel: 37,
    anchor: 'floor',
    anchorU: 0.55,
    anchorV: 0.64,
    widthPct: 28,
    heightPct: 19,
    styles: [
      {
        id: 'travertine_v',
        name: { tr: 'Carrara & Meşe', en: 'Carrara Stone' },
        primary: '#F2EFE9',
        secondary: '#C6BEB2',
        accent: '#B89566',
        swatch: '#E7E2D9',
      },
      {
        id: 'warm_sandstone',
        name: { tr: 'Kum Taşı', en: 'Sandstone' },
        primary: '#E2D0B7',
        secondary: '#B79C79',
        accent: '#785E3E',
        swatch: '#D5BE9F',
      },
      {
        id: 'dark_slate',
        name: { tr: 'Koyu Arduvaz', en: 'Dark Slate' },
        primary: '#63686C',
        secondary: '#3C4043',
        accent: '#CCA66D',
        swatch: '#52575B',
      },
    ],
  },
  {
    id: 'h3_sal_pendant',
    houseId: 'grand_villa',
    roomId: 'h3_salon',
    kind: 'pendant_light',
    name: { tr: 'Villa Avizesi', en: 'Villa Chandelier' },
    foundInLevel: 39,
    anchor: 'ceiling',
    anchorU: 0.48,
    anchorV: 0.5,
    widthPct: 25,
    heightPct: 26,
    styles: [
      {
        id: 'warm_brass',
        name: { tr: 'Sıcak Pirinç', en: 'Warm Brass' },
        primary: '#DFBA78',
        secondary: '#A97E3C',
        accent: '#FFF7E0',
        swatch: '#CE9F58',
      },
      {
        id: 'alabaster',
        name: { tr: 'Alabaster', en: 'Alabaster' },
        primary: '#F5EFE4',
        secondary: '#CFC4B2',
        accent: '#F5E6C0',
        swatch: '#EAE1D2',
      },
      {
        id: 'coastal_glass',
        name: { tr: 'Deniz Camı', en: 'Sea Glass' },
        primary: '#B3C9D4',
        secondary: '#6D8DA0',
        accent: '#F4F8FA',
        swatch: '#92B0C0',
      },
    ],
  },

  // ==========================
  // HOUSE 3: SUNROOM (3)
  // ==========================
  {
    id: 'h3_sun_chair',
    houseId: 'grand_villa',
    roomId: 'h3_sunroom',
    kind: 'armchair',
    name: { tr: 'Bahçe Berjeri', en: 'Reading Chair' },
    foundInLevel: 41,
    anchor: 'floor',
    anchorU: 0.46,
    anchorV: 0.54,
    widthPct: 25,
    heightPct: 27,
    styles: [
      {
        id: 'olive_boucle',
        name: { tr: 'Zeytin Buklet', en: 'Olive Bouclé' },
        primary: '#8CA384',
        secondary: '#5D7456',
        accent: '#B38659',
        swatch: '#7D9475',
      },
      {
        id: 'linen_oat',
        name: { tr: 'Doğal Keten', en: 'Natural Linen' },
        primary: '#E8DAC6',
        secondary: '#BDA88B',
        accent: '#8F643E',
        swatch: '#DCCBB2',
      },
      {
        id: 'terracotta_c',
        name: { tr: 'Terracotta', en: 'Terracotta' },
        primary: '#CC7E5F',
        secondary: '#965138',
        accent: '#825B3A',
        swatch: '#BF6F51',
      },
    ],
  },
  {
    id: 'h3_sun_tree',
    houseId: 'grand_villa',
    roomId: 'h3_sunroom',
    kind: 'fiddle_tree',
    name: { tr: 'Zeytin Ağacı', en: 'Olive Tree' },
    foundInLevel: 43,
    anchor: 'floor',
    anchorU: 0.84,
    anchorV: 0.16,
    widthPct: 23,
    heightPct: 40,
    styles: [
      {
        id: 'terracotta_urn',
        name: { tr: 'Terracotta Küp', en: 'Terracotta Urn' },
        primary: '#5F8459',
        secondary: '#3B5C36',
        accent: '#C67A52',
        swatch: '#C67A52',
      },
      {
        id: 'travertine_urn',
        name: { tr: 'Traverten Saksı', en: 'Travertine Urn' },
        primary: '#668A60',
        secondary: '#405E3B',
        accent: '#E2D6C2',
        swatch: '#E2D6C2',
      },
      {
        id: 'sage_urn',
        name: { tr: 'Sırlı Yeşil', en: 'Glazed Sage' },
        primary: '#557E53',
        secondary: '#355633',
        accent: '#7D9482',
        swatch: '#7D9482',
      },
    ],
  },
  {
    id: 'h3_sun_plant',
    houseId: 'grand_villa',
    roomId: 'h3_sunroom',
    kind: 'plant_monstera',
    name: { tr: 'Saksı Bitkisi', en: 'Terrace Plant' },
    foundInLevel: 45,
    anchor: 'floor',
    anchorU: 0.15,
    anchorV: 0.66,
    widthPct: 19,
    heightPct: 28,
    styles: [
      {
        id: 'cream_c',
        name: { tr: 'Krem Seramik', en: 'Cream Ceramic' },
        primary: '#529067',
        secondary: '#326343',
        accent: '#EFE6D7',
        swatch: '#EFE6D7',
      },
      {
        id: 'clay_c',
        name: { tr: 'Kırmızı Kil', en: 'Red Clay' },
        primary: '#4D8A62',
        secondary: '#2E5E3E',
        accent: '#BF6F4B',
        swatch: '#BF6F4B',
      },
      {
        id: 'blue_c',
        name: { tr: 'Mavi Çini', en: 'Coastal Glaze' },
        primary: '#4F8C65',
        secondary: '#306142',
        accent: '#6B8FA8',
        swatch: '#6B8FA8',
      },
    ],
  },

  // ==========================
  // HOUSE 3: MASTER SUITE (3)
  // ==========================
  {
    id: 'h3_sui_bed',
    houseId: 'grand_villa',
    roomId: 'h3_suite',
    kind: 'platform_bed',
    name: { tr: 'Süit Yatak', en: 'Suite Bed' },
    foundInLevel: 46,
    anchor: 'floor',
    anchorU: 0.35,
    anchorV: 0.48,
    widthPct: 50,
    heightPct: 32,
    styles: [
      {
        id: 'pearl_linen',
        name: { tr: 'İnci Keten', en: 'Pearl Linen' },
        primary: '#F1EAE0',
        secondary: '#C9BBA8',
        accent: '#8DA3B5',
        swatch: '#EAE1D5',
      },
      {
        id: 'coastal_chambray',
        name: { tr: 'Kıyı Şambre', en: 'Chambray Blue' },
        primary: '#A7BAC9',
        secondary: '#6D869B',
        accent: '#F8F4ED',
        swatch: '#8EA6B8',
      },
      {
        id: 'warm_terracotta',
        name: { tr: 'Yumuşak Kil', en: 'Soft Clay' },
        primary: '#D8A692',
        secondary: '#A56D57',
        accent: '#FAF2EA',
        swatch: '#C9927C',
      },
    ],
  },
  {
    id: 'h3_sui_art',
    houseId: 'grand_villa',
    roomId: 'h3_suite',
    kind: 'wall_art',
    name: { tr: 'Süit Tablosu', en: 'Suite Canvas' },
    foundInLevel: 47,
    anchor: 'wall_left',
    anchorU: 0.39,
    anchorV: 0.68,
    widthPct: 28,
    heightPct: 21,
    styles: [
      {
        id: 'sand_horizon',
        name: { tr: 'Kum Ufku', en: 'Sand Horizon' },
        primary: '#F3EADF',
        secondary: '#9E8162',
        accent: '#C49A6C',
        swatch: '#C49A6C',
      },
      {
        id: 'sea_mist',
        name: { tr: 'Deniz Sisi', en: 'Sea Mist' },
        primary: '#EDF2F4',
        secondary: '#5F798A',
        accent: '#8CAAB9',
        swatch: '#7A99A9',
      },
      {
        id: 'olive_hills',
        name: { tr: 'Zeytin Tepesi', en: 'Olive Hills' },
        primary: '#F1EFE7',
        secondary: '#5E6E58',
        accent: '#9BAE90',
        swatch: '#7F9474',
      },
    ],
  },
  {
    id: 'h3_sui_lamp',
    houseId: 'grand_villa',
    roomId: 'h3_suite',
    kind: 'floor_lamp',
    name: { tr: 'Pirinç Lambader', en: 'Brass Lamp' },
    foundInLevel: 48,
    anchor: 'floor',
    anchorU: 0.83,
    anchorV: 0.18,
    widthPct: 16,
    heightPct: 37,
    styles: [
      {
        id: 'champagne_brass',
        name: { tr: 'Şampanya Pirinç', en: 'Warm Brass' },
        primary: '#F3E6CE',
        secondary: '#B98D4F',
        accent: '#FFF7E0',
        swatch: '#C99F5F',
      },
      {
        id: 'linen_oak',
        name: { tr: 'Meşe & Keten', en: 'Oak & Linen' },
        primary: '#F4EFE6',
        secondary: '#B99870',
        accent: '#F5E7C4',
        swatch: '#DFD2BC',
      },
      {
        id: 'blue_ceramic',
        name: { tr: 'Mavi Opal', en: 'Coastal Opal' },
        primary: '#E8EFF2',
        secondary: '#648196',
        accent: '#F7F9FA',
        swatch: '#7A97AC',
      },
    ],
  },

  // ==========================
  // HOUSE 4: SKY TERRACE (3)
  // ==========================
  {
    id: 'h4_ter_rug',
    houseId: 'sun_penthouse',
    roomId: 'h4_terrace',
    kind: 'rug',
    name: { tr: 'Dış Mekân Halı', en: 'Outdoor Rug' },
    foundInLevel: 49,
    anchor: 'rug',
    anchorU: 0.46,
    anchorV: 0.56,
    widthPct: 54,
    heightPct: 26,
    styles: [
      {
        id: 'jute_sun',
        name: { tr: 'Doğal Jüt', en: 'Natural Jute' },
        primary: '#E5D3B3',
        secondary: '#BCA074',
        accent: '#8E6D45',
        swatch: '#D6BE95',
      },
      {
        id: 'espresso_weave',
        name: { tr: 'Espresso Çizgi', en: 'Espresso Weave' },
        primary: '#B39B84',
        secondary: '#785E49',
        accent: '#F0E4D4',
        swatch: '#967A62',
      },
      {
        id: 'moss_weave',
        name: { tr: 'Yosun Dokuma', en: 'Moss Weave' },
        primary: '#A8B59B',
        secondary: '#6D7E60',
        accent: '#EFE8D8',
        swatch: '#8FA081',
      },
    ],
  },
  {
    id: 'h4_ter_chair',
    houseId: 'sun_penthouse',
    roomId: 'h4_terrace',
    kind: 'armchair',
    name: { tr: 'Teras Koltuğu', en: 'Lounge Chair' },
    foundInLevel: 51,
    anchor: 'floor',
    anchorU: 0.42,
    anchorV: 0.53,
    widthPct: 26,
    heightPct: 27,
    styles: [
      {
        id: 'teak_cream',
        name: { tr: 'Tik & Krem', en: 'Teak & Cream' },
        primary: '#F0E6D6',
        secondary: '#C5B398',
        accent: '#8E623C',
        swatch: '#E2D4BF',
      },
      {
        id: 'amber_linen',
        name: { tr: 'Hardal Keten', en: 'Ochre Linen' },
        primary: '#D8A25E',
        secondary: '#9E6E33',
        accent: '#6B4828',
        swatch: '#C9904B',
      },
      {
        id: 'sage_cushion',
        name: { tr: 'Adaçayı Minder', en: 'Sage Cushion' },
        primary: '#8DA387',
        secondary: '#5D7358',
        accent: '#7D5432',
        swatch: '#7A9174',
      },
    ],
  },
  {
    id: 'h4_ter_tree',
    houseId: 'sun_penthouse',
    roomId: 'h4_terrace',
    kind: 'fiddle_tree',
    name: { tr: 'Teras Selvi', en: 'Cypress Planter' },
    foundInLevel: 53,
    anchor: 'floor',
    anchorU: 0.84,
    anchorV: 0.16,
    widthPct: 23,
    heightPct: 40,
    styles: [
      {
        id: 'bronze_pot',
        name: { tr: 'Bronz Saksı', en: 'Bronze Pot' },
        primary: '#4D754E',
        secondary: '#2F4E30',
        accent: '#9B7553',
        swatch: '#9B7553',
      },
      {
        id: 'limestone_pot',
        name: { tr: 'Kireçtaşı', en: 'Limestone Urn' },
        primary: '#547D55',
        secondary: '#345435',
        accent: '#DDD3C4',
        swatch: '#DDD3C4',
      },
      {
        id: 'terracotta_pot4',
        name: { tr: 'Terracotta', en: 'Terracotta' },
        primary: '#4A734B',
        secondary: '#2E4C2F',
        accent: '#BE6E4A',
        swatch: '#BE6E4A',
      },
    ],
  },

  // ==========================
  // HOUSE 4: LIBRARY NOOK (3)
  // ==========================
  {
    id: 'h4_lib_shelf',
    houseId: 'sun_penthouse',
    roomId: 'h4_library',
    kind: 'bookshelf',
    name: { tr: 'Ceviz Kütüphane', en: 'Walnut Library' },
    foundInLevel: 55,
    anchor: 'floor',
    anchorU: 0.13,
    anchorV: 0.7,
    widthPct: 22,
    heightPct: 40,
    styles: [
      {
        id: 'espresso_lib',
        name: { tr: 'Koyu Ceviz', en: 'Dark Walnut' },
        primary: '#7A5438',
        secondary: '#4F331F',
        accent: '#D8B788',
        swatch: '#6A472F',
      },
      {
        id: 'honey_lib',
        name: { tr: 'Sıcak Meşe', en: 'Honey Oak' },
        primary: '#C6925C',
        secondary: '#8E6134',
        accent: '#5D7A62',
        swatch: '#B8824A',
      },
      {
        id: 'cream_lib',
        name: { tr: 'Klasik Krem', en: 'Classic Cream' },
        primary: '#EFE8DB',
        secondary: '#BCAE97',
        accent: '#A8694B',
        swatch: '#E2D8C7',
      },
    ],
  },
  {
    id: 'h4_lib_desk',
    houseId: 'sun_penthouse',
    roomId: 'h4_library',
    kind: 'desk',
    name: { tr: 'Yazar Masası', en: 'Reading Desk' },
    foundInLevel: 57,
    anchor: 'floor',
    anchorU: 0.42,
    anchorV: 0.4,
    widthPct: 40,
    heightPct: 27,
    styles: [
      {
        id: 'walnut_brass',
        name: { tr: 'Ceviz & Pirinç', en: 'Walnut & Brass' },
        primary: '#875D3E',
        secondary: '#593B25',
        accent: '#D4AC6E',
        swatch: '#765035',
      },
      {
        id: 'warm_oak_lib',
        name: { tr: 'Doğal Meşe', en: 'Warm Oak' },
        primary: '#CFA06A',
        secondary: '#966A3A',
        accent: '#F2E7D5',
        swatch: '#C0905A',
      },
      {
        id: 'charcoal_oak',
        name: { tr: 'Antrasit Meşe', en: 'Charcoal Oak' },
        primary: '#5A5550',
        secondary: '#36322E',
        accent: '#C8A575',
        swatch: '#4B4642',
      },
    ],
  },
  {
    id: 'h4_lib_lamp',
    houseId: 'sun_penthouse',
    roomId: 'h4_library',
    kind: 'arch_lamp',
    name: { tr: 'Okuma Lambader', en: 'Reading Arc' },
    foundInLevel: 59,
    anchor: 'floor',
    anchorU: 0.82,
    anchorV: 0.18,
    widthPct: 23,
    heightPct: 39,
    styles: [
      {
        id: 'warm_gold',
        name: { tr: 'Fırça Altın', en: 'Warm Gold' },
        primary: '#D4A85E',
        secondary: '#946F30',
        accent: '#FFF5D6',
        swatch: '#C5964B',
      },
      {
        id: 'bronze_lib',
        name: { tr: 'Koyu Bronz', en: 'Oil Bronze' },
        primary: '#6E5847',
        secondary: '#433428',
        accent: '#F9E8C2',
        swatch: '#5E4A3B',
      },
      {
        id: 'opal_lib',
        name: { tr: 'Opal Cam', en: 'Opal Glass' },
        primary: '#F3EEE4',
        secondary: '#BEB4A4',
        accent: '#FAECC8',
        swatch: '#E7E0D3',
      },
    ],
  },

  // ==========================
  // HOUSE 4: SKYLINE SALON (4)
  // ==========================
  {
    id: 'h4_sky_sofa',
    houseId: 'sun_penthouse',
    roomId: 'h4_skyline',
    kind: 'sectional_sofa',
    name: { tr: 'Kavisli L-Koltuk', en: 'Curved Sectional' },
    foundInLevel: 60,
    anchor: 'floor',
    anchorU: 0.35,
    anchorV: 0.42,
    widthPct: 49,
    heightPct: 29,
    styles: [
      {
        id: 'cream_curve',
        name: { tr: 'Krem Buklet', en: 'Cream Bouclé' },
        primary: '#F3ECE1',
        secondary: '#CEBFA9',
        accent: '#A8744B',
        swatch: '#E8DDD0',
      },
      {
        id: 'camel_velvet',
        name: { tr: 'Kamel Kadife', en: 'Camel Velvet' },
        primary: '#C49464',
        secondary: '#8E643B',
        accent: '#F6EEE0',
        swatch: '#B58454',
      },
      {
        id: 'espresso_velvet',
        name: { tr: 'Koyu Kahve', en: 'Espresso' },
        primary: '#6E5544',
        secondary: '#463428',
        accent: '#E5D3B8',
        swatch: '#5D4637',
      },
    ],
  },
  {
    id: 'h4_sky_table',
    houseId: 'sun_penthouse',
    roomId: 'h4_skyline',
    kind: 'marble_table',
    name: { tr: 'Mermer Ada Sehpa', en: 'Marble Table' },
    foundInLevel: 61,
    anchor: 'floor',
    anchorU: 0.56,
    anchorV: 0.64,
    widthPct: 28,
    heightPct: 19,
    styles: [
      {
        id: 'calacatta',
        name: { tr: 'Calacatta Altın', en: 'Calacatta Gold' },
        primary: '#F5F0E8',
        secondary: '#CBBFA9',
        accent: '#B88F52',
        swatch: '#EAE1D2',
      },
      {
        id: 'walnut_top4',
        name: { tr: 'Ceviz Blok', en: 'Walnut Block' },
        primary: '#835B3D',
        secondary: '#553823',
        accent: '#E3CFAF',
        swatch: '#734E33',
      },
      {
        id: 'smoked_stone',
        name: { tr: 'Füme Mermer', en: 'Smoked Stone' },
        primary: '#5E5B57',
        secondary: '#383633',
        accent: '#CEA86D',
        swatch: '#4E4B47',
      },
    ],
  },
  {
    id: 'h4_sky_art',
    houseId: 'sun_penthouse',
    roomId: 'h4_skyline',
    kind: 'wall_art',
    name: { tr: 'Gün Batımı Tablo', en: 'Sunset Canvas' },
    foundInLevel: 62,
    anchor: 'wall_left',
    anchorU: 0.40,
    anchorV: 0.67,
    widthPct: 28,
    heightPct: 21,
    styles: [
      {
        id: 'golden_hour',
        name: { tr: 'Altın Saat', en: 'Golden Hour' },
        primary: '#F4E8D6',
        secondary: '#8E6240',
        accent: '#D19352',
        swatch: '#D19352',
      },
      {
        id: 'warm_dusk',
        name: { tr: 'Akşam Sisi', en: 'Warm Dusk' },
        primary: '#EDE3DC',
        secondary: '#6D5A55',
        accent: '#B87E6B',
        swatch: '#A36B59',
      },
      {
        id: 'minimal_arch',
        name: { tr: 'Minimal Kemer', en: 'Minimal Arch' },
        primary: '#F4EFE7',
        secondary: '#4A433D',
        accent: '#9B8064',
        swatch: '#856B52',
      },
    ],
  },
  {
    id: 'h4_sky_pendant',
    houseId: 'sun_penthouse',
    roomId: 'h4_skyline',
    kind: 'pendant_light',
    name: { tr: 'Panorama Avize', en: 'Halo Chandelier' },
    foundInLevel: 64,
    anchor: 'ceiling',
    anchorU: 0.49,
    anchorV: 0.49,
    widthPct: 25,
    heightPct: 26,
    styles: [
      {
        id: 'golden_halo',
        name: { tr: 'Altın Hale', en: 'Golden Halo' },
        primary: '#E5BD72',
        secondary: '#AA7F38',
        accent: '#FFF8E2',
        swatch: '#D4A858',
      },
      {
        id: 'smoked_amber',
        name: { tr: 'Kehribar Cam', en: 'Amber Glass' },
        primary: '#CE925A',
        secondary: '#915E31',
        accent: '#FCE8C5',
        swatch: '#BC804A',
      },
      {
        id: 'pearl_halo',
        name: { tr: 'İnci Cam', en: 'Pearl Glass' },
        primary: '#F5EFE6',
        secondary: '#C9C0B2',
        accent: '#F7E9C4',
        swatch: '#EAE1D4',
      },
    ],
  },
];

// Deterministic board shape cutout helper (adapts safely to 6x6 through 8x8 boards)
export function shapeHoles(shape: BoardShapeName, rows: number, cols: number): CellCoord[] {
  const holes: CellCoord[] = [];
  const lastR = rows - 1;
  const lastC = cols - 1;
  const midR = Math.floor(rows / 2);
  const midC = Math.floor(cols / 2);

  switch (shape) {
    case 'square':
      return [];
    case 'octagon':
      holes.push(
        { row: 0, col: 0 },
        { row: 0, col: lastC },
        { row: lastR, col: 0 },
        { row: lastR, col: lastC }
      );
      break;
    case 'diamond':
      holes.push(
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 1, col: 0 },
        { row: 0, col: lastC },
        { row: 0, col: lastC - 1 },
        { row: 1, col: lastC },
        { row: lastR, col: 0 },
        { row: lastR, col: 1 },
        { row: lastR - 1, col: 0 },
        { row: lastR, col: lastC },
        { row: lastR, col: lastC - 1 },
        { row: lastR - 1, col: lastC }
      );
      break;
    case 'hourglass':
      holes.push(
        { row: midR - 1, col: 0 },
        { row: midR, col: 0 },
        { row: midR + 1, col: 0 },
        { row: midR - 1, col: lastC },
        { row: midR, col: lastC },
        { row: midR + 1, col: lastC }
      );
      break;
    case 'u_shape':
      holes.push(
        { row: 0, col: midC - 1 },
        { row: 0, col: midC },
        { row: 0, col: midC + 1 },
        { row: 1, col: midC }
      );
      break;
    case 'l_shape':
      holes.push(
        { row: 0, col: lastC - 1 },
        { row: 0, col: lastC },
        { row: 1, col: lastC - 1 },
        { row: 1, col: lastC }
      );
      break;
    case 'cross':
      holes.push(
        { row: 0, col: 0 },
        { row: 0, col: lastC },
        { row: 1, col: 0 },
        { row: 1, col: lastC },
        { row: lastR - 1, col: 0 },
        { row: lastR - 1, col: lastC },
        { row: lastR, col: 0 },
        { row: lastR, col: lastC }
      );
      break;
    case 'courtyard':
      holes.push(
        { row: midR, col: midC },
        { row: 0, col: 0 },
        { row: 0, col: lastC },
        { row: lastR, col: 0 },
        { row: lastR, col: lastC }
      );
      break;
    case 'bridge':
      holes.push(
        { row: Math.max(1, midR - 1), col: 0 },
        { row: Math.max(1, midR - 1), col: lastC },
        { row: Math.min(lastR - 1, midR + 1), col: 0 },
        { row: Math.min(lastR - 1, midR + 1), col: lastC },
        { row: midR, col: midC }
      );
      break;
    case 'arena':
      holes.push(
        { row: 0, col: 0 },
        { row: 0, col: lastC },
        { row: lastR, col: 0 },
        { row: lastR, col: lastC },
        { row: 0, col: midC },
        { row: lastR, col: midC }
      );
      break;
    case 'islands':
      holes.push(
        { row: Math.max(1, midR - 1), col: Math.max(1, midC - 1) },
        { row: Math.max(1, midR - 1), col: Math.min(lastC - 1, midC + 1) },
        { row: Math.min(lastR - 1, midR + 1), col: Math.max(1, midC - 1) },
        { row: Math.min(lastR - 1, midR + 1), col: Math.min(lastC - 1, midC + 1) }
      );
      break;
    case 'corridor':
      holes.push(
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 0, col: lastC - 1 },
        { row: 0, col: lastC },
        { row: lastR, col: 0 },
        { row: lastR, col: 1 },
        { row: lastR, col: lastC - 1 },
        { row: lastR, col: lastC }
      );
      break;
    case 'terrace':
      holes.push(
        { row: 0, col: 0 },
        { row: 0, col: lastC },
        { row: 1, col: 0 },
        { row: 1, col: lastC },
        { row: lastR, col: midC }
      );
      break;
    case 'twin_islands':
      holes.push(
        { row: 0, col: midC },
        { row: Math.max(1, midR - 1), col: midC },
        { row: midR, col: midC },
        { row: Math.min(lastR - 1, midR + 1), col: midC },
        { row: lastR, col: midC }
      );
      break;
    case 'asymmetric':
      holes.push(
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 1, col: 0 },
        { row: lastR, col: lastC },
        { row: lastR, col: lastC - 1 },
        { row: lastR - 1, col: lastC }
      );
      break;
    case 'corner_vault':
      holes.push(
        { row: 0, col: midC - 1 },
        { row: 0, col: midC + 1 },
        { row: lastR, col: midC - 1 },
        { row: lastR, col: midC + 1 },
        { row: midR - 1, col: 0 },
        { row: midR + 1, col: lastC }
      );
      break;
  }

  const seen = new Set<string>();
  return holes.filter((h) => {
    if (h.row < 0 || h.row >= rows || h.col < 0 || h.col >= cols) return false;
    const k = `${h.row},${h.col}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export const LEVEL_TITLES: Record<string, { tr: string; en: string }> = {
  welcome: { tr: 'Sıcak Karşılama', en: 'Warm Welcome' },
  linen_sofa: { tr: 'Keten Kanepe', en: 'Linen Sofa' },
  oak_brew: { tr: 'Meşe Sehpa', en: 'Oak & Coffee' },
  lamp_glow: { tr: 'Akşam Işığı', en: 'Evening Glow' },
  morning_island: { tr: 'Sabah Adası', en: 'Morning Island' },
  bistro_corner: { tr: 'Bistro Köşesi', en: 'Bistro Corner' },
  copper_dome: { tr: 'Bakır Kubbe', en: 'Copper Dome' },
  first_chains: { tr: 'İlk Zincirler', en: 'First Chains' },
  tea_break: { tr: 'Çay Molası', en: 'Tea Break' },
  cloud_bed: { tr: 'Platform Yatak', en: 'Quiet Retreat' },
  herb_shelf: { tr: 'Baharat Rafı', en: 'Herb Shelf' },
  story_nook: { tr: 'Okuma Rafı', en: 'Story Nook' },
  window_light: { tr: 'Pencere Işığı', en: 'Window Light' },
  pastel_weave: { tr: 'Dokuma Denge', en: 'Woven Balance' },
  monstera_sun: { tr: 'Devetabanı Güneş', en: 'Sunlit Leaf' },
  cottage_finale: { tr: 'Kulübe Finali', en: 'Cottage Finale' },

  loft_entry: { tr: 'Loft Girişi', en: 'Loft Entry' },
  stone_runner: { tr: 'Taş Yolluk', en: 'Stone Runner' },
  gallery_wall: { tr: 'Galeri Duvarı', en: 'Gallery Wall' },
  first_belt: { tr: 'Hareketli Bant', en: 'Moving Belt' },
  fiddle_corner: { tr: 'İncir Köşesi', en: 'Fig Corner' },
  twin_belts: { tr: 'Çift Konveyör', en: 'Twin Belts' },
  cognac_lounge: { tr: 'Taba Lounge', en: 'Cognac Lounge' },
  brick_arch: { tr: 'Tuğla Kemer', en: 'Brick Arch' },
  limestone_top: { tr: 'Kireç Taşı', en: 'Limestone Top' },
  sky_bridge: { tr: 'Loft Köprüsü', en: 'Loft Bridge' },
  arc_spotlight: { tr: 'Kavisli Işık', en: 'Arc Light' },
  studio_focus: { tr: 'Stüdyo Odağı', en: 'Studio Focus' },
  grid_islands: { tr: 'İç Adalar', en: 'Inner Islands' },
  display_rack: { tr: 'Vitrin Rafı', en: 'Display Rack' },
  drafting_hall: { tr: 'Çizim Koridoru', en: 'Drafting Hall' },
  loft_finale: { tr: 'Loft Finali', en: 'Loft Finale' },

  villa_carpet: { tr: 'Villa Halısı', en: 'Villa Carpet' },
  arch_breeze: { tr: 'Kemer Esintisi', en: 'Arch Breeze' },
  coastal_curve: { tr: 'Kıyı Kavisi', en: 'Coastal Curve' },
  olive_grove: { tr: 'Zeytinlik', en: 'Olive Grove' },
  travertine_hall: { tr: 'Traverten Hol', en: 'Travertine Hall' },
  sea_glass: { tr: 'Deniz Camı', en: 'Sea Glass' },
  chandelier_drop: { tr: 'Avize Işıltısı', en: 'Brass Drop' },
  colonnade: { tr: 'Sütunlu Avlu', en: 'Colonnade' },
  sun_corner: { tr: 'Güneş Köşesi', en: 'Sun Corner' },
  courtyard_path: { tr: 'Avlu Yolu', en: 'Courtyard Path' },
  fig_terrace: { tr: 'İncir Terası', en: 'Fig Terrace' },
  narrow_bridge: { tr: 'Dar Köprü', en: 'Narrow Bridge' },
  botanical_wind: { tr: 'Bahçe Rüzgârı', en: 'Garden Breeze' },
  pearl_suite: { tr: 'İnci Süit', en: 'Pearl Suite' },
  horizon_art: { tr: 'Ufuk Tablosu', en: 'Horizon Canvas' },
  villa_finale: { tr: 'Villa Finali', en: 'Villa Finale' },

  sky_jute: { tr: 'Teras Jütü', en: 'Terrace Jute' },
  golden_steps: { tr: 'Altın Basamak', en: 'Golden Steps' },
  teak_breeze: { tr: 'Tik Esintisi', en: 'Teak Breeze' },
  wind_corridor: { tr: 'Rüzgâr Koridoru', en: 'Wind Corridor' },
  cypress_line: { tr: 'Selvi Hattı', en: 'Cypress Row' },
  twilight_belts: { tr: 'Alaca Bantlar', en: 'Twilight Belts' },
  walnut_stacks: { tr: 'Ceviz Raflar', en: 'Walnut Stacks' },
  quiet_islands: { tr: 'Sessiz Adalar', en: 'Quiet Islands' },
  authors_desk: { tr: 'Yazar Masası', en: 'Author Desk' },
  brass_locks: { tr: 'Pirinç Kilit', en: 'Brass Locks' },
  reading_arc: { tr: 'Okuma Işığı', en: 'Reading Arc' },
  curved_horizon: { tr: 'Kavisli Salon', en: 'Curved Salon' },
  calacatta_core: { tr: 'Mermer Çekirdek', en: 'Marble Core' },
  sunset_gallery: { tr: 'Gün Batımı', en: 'Sunset Gallery' },
  penthouse_gate: { tr: 'Panorama Geçit', en: 'Skyline Gate' },
  grand_finale: { tr: 'Çatı Finali', en: 'Grand Finale' },

  // Chapter expansion titles (36 extra handcrafted stages → 100 total!)
  nordic_nook: { tr: 'Kuzey Köşesi', en: 'Nordic Nook' },
  birch_steps: { tr: 'Huş Basamakları', en: 'Birch Steps' },
  wool_runner: { tr: 'Yün Yolluk', en: 'Wool Runner' },
  hearth_twin: { tr: 'İkiz Ocak', en: 'Twin Hearth' },
  cedar_vault: { tr: 'Sedir Kemer', en: 'Cedar Vault' },
  pine_gallery: { tr: 'Çam Galerisi', en: 'Pine Gallery' },
  linen_breeze: { tr: 'Keten Esinti', en: 'Linen Breeze' },
  amber_pantry: { tr: 'Bal Kiler', en: 'Amber Pantry' },
  frost_attic: { tr: 'Serin Çatı', en: 'Frosted Attic' },

  iron_steps: { tr: 'Demir Kademeler', en: 'Iron Steps' },
  brick_twins: { tr: 'Tuğla İkizler', en: 'Brick Twins' },
  studio_vault: { tr: 'Stüdyo Kemeri', en: 'Studio Vault' },
  espresso_belt: { tr: 'Kahve Bandı', en: 'Espresso Belt' },
  glass_partition: { tr: 'Cam Bölme', en: 'Glass Split' },
  brass_corner: { tr: 'Pirinç Köşe', en: 'Brass Corner' },
  mezzanine: { tr: 'Asma Kat', en: 'Mezzanine' },
  workshop_loop: { tr: 'Atölye Hattı', en: 'Workshop Loop' },
  loft_crown: { tr: 'Loft Tacı', en: 'Loft Crown' },

  citrus_split: { tr: 'Narenciye İkiz', en: 'Citrus Split' },
  limestone_step: { tr: 'Kireç Kademe', en: 'Limestone Step' },
  villa_vault: { tr: 'Villa Kemeri', en: 'Villa Vault' },
  terracotta_arc: { tr: 'Terracotta Yay', en: 'Terracotta Arc' },
  coastal_drift: { tr: 'Kıyı Akıntısı', en: 'Coastal Drift' },
  azure_alcove: { tr: 'Mavi Oyuk', en: 'Azure Alcove' },
  breeze_lanes: { tr: 'Esinti Şeridi', en: 'Breeze Lanes' },
  marble_frame: { tr: 'Mermer Çerçeve', en: 'Marble Frame' },
  villa_crown: { tr: 'Villa Tacı', en: 'Villa Crown' },

  sky_split: { tr: 'Gök İkizleri', en: 'Sky Twins' },
  sunset_steps: { tr: 'Gün Batım Katı', en: 'Sunset Steps' },
  cloud_vault: { tr: 'Bulut Kemeri', en: 'Cloud Vault' },
  walnut_alcove: { tr: 'Ceviz Köşe', en: 'Walnut Alcove' },
  horizon_drift: { tr: 'Ufuk Bandı', en: 'Horizon Drift' },
  bronze_hall: { tr: 'Bronz Salon', en: 'Bronze Hall' },
  starlight_lane: { tr: 'Yıldız Şeridi', en: 'Starlight Lane' },
  apex_court: { tr: 'Zirve Avlusu', en: 'Apex Court' },
  century_crown: { tr: '100. Bölüm Tacı', en: 'Century Crown' },
  ...MASTER_LEVEL_TITLES,
};

interface LevelBlueprint {
  roomId: string;
  titleKey: string;
  shape: BoardShapeName;
  moves: number;
  numColors: number;
  starThresholds: [number, number, number];
  stones?: Array<{ row: number; col: number; hp: number }>;
  chains?: CellCoord[];
  conveyors?: Array<{ row: number; direction: 'left' | 'right' }>;
  crates: Array<{ furnitureId: string; row: number; col: number; hp: number }>;
}

const HOUSE_LEVEL_BLUEPRINTS: Array<{ houseId: string; levels: LevelBlueprint[] }> = [
  // ============================================
  // HOUSE 1: NORDIC COTTAGE (Levels 1–16)
  // Friendly intro, soft curves, clear goals
  // ============================================
  {
    houseId: 'starter_home',
    levels: [
      {
        roomId: 'h1_living',
        titleKey: 'welcome',
        shape: 'square',
        moves: 18,
        numColors: 4,
        starThresholds: [550, 1050, 1600],
        crates: [{ furnitureId: 'h1_liv_rug', row: 3, col: 3, hp: 1 }],
      },
      {
        roomId: 'h1_living',
        titleKey: 'linen_sofa',
        shape: 'square',
        moves: 19,
        numColors: 4,
        starThresholds: [780, 1380, 2050],
        crates: [
          { furnitureId: 'h1_liv_sofa', row: 3, col: 2, hp: 1 },
          { furnitureId: 'h1_liv_sofa', row: 3, col: 4, hp: 1 },
        ],
      },
      {
        roomId: 'h1_living',
        titleKey: 'oak_brew',
        shape: 'octagon',
        moves: 19,
        numColors: 5,
        starThresholds: [980, 1680, 2450],
        crates: [{ furnitureId: 'h1_liv_table', row: 3, col: 3, hp: 1 }],
      },
      {
        roomId: 'h1_living',
        titleKey: 'lamp_glow',
        shape: 'octagon',
        moves: 20,
        numColors: 5,
        starThresholds: [1180, 1980, 2850],
        crates: [
          { furnitureId: 'h1_liv_lamp', row: 3, col: 2, hp: 1 },
          { furnitureId: 'h1_liv_lamp', row: 3, col: 4, hp: 1 },
        ],
      },
      {
        roomId: 'h1_kitchen',
        titleKey: 'morning_island',
        shape: 'l_shape',
        moves: 20,
        numColors: 5,
        starThresholds: [1350, 2200, 3150],
        chains: [
          { row: 2, col: 2 },
          { row: 3, col: 3 },
        ],
        crates: [
          { furnitureId: 'h1_kit_table', row: 4, col: 2, hp: 1 },
          { furnitureId: 'h1_kit_table', row: 4, col: 4, hp: 1 },
        ],
      },
      {
        roomId: 'h1_kitchen',
        titleKey: 'bistro_corner',
        shape: 'u_shape',
        moves: 20,
        numColors: 5,
        starThresholds: [1520, 2450, 3450],
        stones: [{ row: 3, col: 3, hp: 1 }],
        crates: [{ furnitureId: 'h1_kit_chair', row: 4, col: 3, hp: 2 }],
      },
      {
        roomId: 'h1_kitchen',
        titleKey: 'copper_dome',
        shape: 'diamond',
        moves: 21,
        numColors: 5,
        starThresholds: [1680, 2700, 3800],
        chains: [
          { row: 3, col: 2 },
          { row: 3, col: 4 },
        ],
        crates: [{ furnitureId: 'h1_kit_lamp', row: 3, col: 3, hp: 2 }],
      },
      {
        roomId: 'h1_kitchen',
        titleKey: 'first_chains',
        shape: 'square',
        moves: 20,
        numColors: 5,
        starThresholds: [1850, 2950, 4150],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
          { row: 4, col: 2 },
          { row: 4, col: 4 },
        ],
        stones: [{ row: 3, col: 3, hp: 1 }],
        crates: [
          { furnitureId: 'h1_kit_lamp', row: 1, col: 3, hp: 1 },
          { furnitureId: 'h1_kit_table', row: 5, col: 3, hp: 1 },
        ],
      },
      {
        roomId: 'h1_kitchen',
        titleKey: 'tea_break',
        shape: 'hourglass',
        moves: 20,
        numColors: 5,
        starThresholds: [2000, 3200, 4450],
        chains: [
          { row: 3, col: 1 },
          { row: 3, col: 5 },
        ],
        crates: [
          { furnitureId: 'h1_kit_chair', row: 2, col: 3, hp: 2 },
          { furnitureId: 'h1_kit_table', row: 4, col: 3, hp: 1 },
        ],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'cloud_bed',
        shape: 'octagon',
        moves: 21,
        numColors: 5,
        starThresholds: [2150, 3400, 4750],
        crates: [
          { furnitureId: 'h1_bed_bed', row: 2, col: 3, hp: 2 },
          { furnitureId: 'h1_bed_bed', row: 4, col: 3, hp: 1 },
        ],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'herb_shelf',
        shape: 'cross',
        moves: 21,
        numColors: 5,
        starThresholds: [2300, 3650, 5050],
        stones: [
          { row: 3, col: 1, hp: 1 },
          { row: 3, col: 5, hp: 1 },
        ],
        crates: [{ furnitureId: 'h1_bed_shelf', row: 3, col: 3, hp: 2 }],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'story_nook',
        shape: 'islands',
        moves: 21,
        numColors: 5,
        starThresholds: [2480, 3900, 5400],
        chains: [
          { row: 1, col: 3 },
          { row: 5, col: 3 },
        ],
        crates: [
          { furnitureId: 'h1_bed_shelf', row: 3, col: 2, hp: 2 },
          { furnitureId: 'h1_bed_shelf', row: 3, col: 4, hp: 1 },
        ],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'window_light',
        shape: 'terrace',
        moves: 21,
        numColors: 6,
        starThresholds: [2650, 4150, 5750],
        stones: [{ row: 3, col: 3, hp: 1 }],
        crates: [
          { furnitureId: 'h1_bed_bed', row: 2, col: 2, hp: 2 },
          { furnitureId: 'h1_bed_bed', row: 2, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'pastel_weave',
        shape: 'corridor',
        moves: 20,
        numColors: 6,
        starThresholds: [2850, 4450, 6100],
        chains: [
          { row: 3, col: 2 },
          { row: 3, col: 4 },
        ],
        crates: [{ furnitureId: 'h1_liv_rug', row: 3, col: 3, hp: 2 }],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'monstera_sun',
        shape: 'octagon',
        moves: 21,
        numColors: 6,
        starThresholds: [3050, 4700, 6450],
        chains: [
          { row: 1, col: 3 },
          { row: 3, col: 1 },
          { row: 3, col: 5 },
          { row: 5, col: 3 },
        ],
        crates: [{ furnitureId: 'h1_bed_plant', row: 3, col: 3, hp: 2 }],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'cottage_finale',
        shape: 'courtyard',
        moves: 22,
        numColors: 6,
        starThresholds: [3300, 5100, 6950],
        stones: [
          { row: 2, col: 3, hp: 1 },
          { row: 4, col: 3, hp: 1 },
        ],
        chains: [
          { row: 3, col: 1 },
          { row: 3, col: 5 },
        ],
        crates: [
          { furnitureId: 'h1_bed_plant', row: 1, col: 3, hp: 2 },
          { furnitureId: 'h1_bed_bed', row: 5, col: 3, hp: 2 },
        ],
      },
      // House 1 Expansion (Levels 17–25)
      {
        roomId: 'h1_living',
        titleKey: 'nordic_nook',
        shape: 'twin_islands',
        moves: 21,
        numColors: 5,
        starThresholds: [3450, 5300, 7250],
        crates: [
          { furnitureId: 'h1_liv_sofa', row: 3, col: 1, hp: 2 },
          { furnitureId: 'h1_liv_lamp', row: 3, col: 5, hp: 2 },
        ],
      },
      {
        roomId: 'h1_living',
        titleKey: 'birch_steps',
        shape: 'asymmetric',
        moves: 20,
        numColors: 5,
        starThresholds: [3600, 5500, 7500],
        chains: [
          { row: 2, col: 3 },
          { row: 4, col: 3 },
        ],
        crates: [
          { furnitureId: 'h1_liv_table', row: 1, col: 5, hp: 2 },
          { furnitureId: 'h1_liv_rug', row: 5, col: 1, hp: 2 },
        ],
      },
      {
        roomId: 'h1_kitchen',
        titleKey: 'wool_runner',
        shape: 'corner_vault',
        moves: 21,
        numColors: 5,
        starThresholds: [3750, 5750, 7850],
        stones: [{ row: 3, col: 3, hp: 1 }],
        crates: [
          { furnitureId: 'h1_kit_table', row: 0, col: 0, hp: 1 },
          { furnitureId: 'h1_kit_chair', row: 6, col: 6, hp: 1 },
        ],
      },
      {
        roomId: 'h1_kitchen',
        titleKey: 'hearth_twin',
        shape: 'twin_islands',
        moves: 21,
        numColors: 6,
        starThresholds: [3900, 6000, 8200],
        chains: [
          { row: 2, col: 1 },
          { row: 4, col: 5 },
        ],
        crates: [{ furnitureId: 'h1_kit_lamp', row: 3, col: 2, hp: 2 }],
      },
      {
        roomId: 'h1_kitchen',
        titleKey: 'cedar_vault',
        shape: 'corner_vault',
        moves: 21,
        numColors: 6,
        starThresholds: [4050, 6200, 8500],
        stones: [
          { row: 2, col: 2, hp: 1 },
          { row: 4, col: 4, hp: 1 },
        ],
        crates: [
          { furnitureId: 'h1_kit_chair', row: 0, col: 6, hp: 2 },
          { furnitureId: 'h1_kit_table', row: 6, col: 0, hp: 2 },
        ],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'pine_gallery',
        shape: 'asymmetric',
        moves: 21,
        numColors: 6,
        starThresholds: [4200, 6450, 8800],
        chains: [
          { row: 1, col: 4 },
          { row: 3, col: 3 },
          { row: 5, col: 2 },
        ],
        crates: [{ furnitureId: 'h1_bed_shelf', row: 2, col: 5, hp: 2 }],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'linen_breeze',
        shape: 'corridor',
        moves: 20,
        numColors: 6,
        starThresholds: [4350, 6700, 9100],
        stones: [
          { row: 3, col: 2, hp: 1 },
          { row: 3, col: 4, hp: 1 },
        ],
        crates: [
          { furnitureId: 'h1_bed_bed', row: 2, col: 1, hp: 2 },
          { furnitureId: 'h1_bed_plant', row: 4, col: 5, hp: 2 },
        ],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'amber_pantry',
        shape: 'diamond',
        moves: 22,
        numColors: 6,
        starThresholds: [4500, 6950, 9450],
        chains: [
          { row: 2, col: 3 },
          { row: 4, col: 3 },
          { row: 3, col: 2 },
          { row: 3, col: 4 },
        ],
        crates: [{ furnitureId: 'h1_bed_plant', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h1_bedroom',
        titleKey: 'frost_attic',
        shape: 'arena',
        moves: 22,
        numColors: 6,
        starThresholds: [4700, 7200, 9800],
        stones: [
          { row: 2, col: 2, hp: 2 },
          { row: 2, col: 4, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h1_bed_bed', row: 4, col: 2, hp: 2 },
          { furnitureId: 'h1_bed_shelf', row: 4, col: 4, hp: 2 },
        ],
      },
    ],
  },

  // ============================================
  // HOUSE 2: CITY LOFT (Levels 17–32)
  // Introduces moving conveyor belts & tighter puzzles
  // ============================================
  {
    houseId: 'compact_loft',
    levels: [
      {
        roomId: 'h2_entry',
        titleKey: 'loft_entry',
        shape: 'octagon',
        moves: 20,
        numColors: 5,
        starThresholds: [3150, 4850, 6650],
        chains: [
          { row: 3, col: 2 },
          { row: 3, col: 4 },
        ],
        crates: [
          { furnitureId: 'h2_ent_rug', row: 2, col: 3, hp: 2 },
          { furnitureId: 'h2_ent_rug', row: 4, col: 3, hp: 1 },
        ],
      },
      {
        roomId: 'h2_entry',
        titleKey: 'stone_runner',
        shape: 'corridor',
        moves: 20,
        numColors: 5,
        starThresholds: [3350, 5150, 7050],
        stones: [
          { row: 2, col: 3, hp: 1 },
          { row: 4, col: 3, hp: 1 },
        ],
        crates: [
          { furnitureId: 'h2_ent_rug', row: 3, col: 2, hp: 2 },
          { furnitureId: 'h2_ent_rug', row: 3, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h2_entry',
        titleKey: 'gallery_wall',
        shape: 'l_shape',
        moves: 20,
        numColors: 6,
        starThresholds: [3550, 5450, 7450],
        stones: [
          { row: 3, col: 2, hp: 1 },
          { row: 3, col: 4, hp: 1 },
        ],
        crates: [{ furnitureId: 'h2_ent_art', row: 4, col: 3, hp: 2 }],
      },
      {
        roomId: 'h2_entry',
        titleKey: 'first_belt',
        shape: 'square',
        moves: 21,
        numColors: 5,
        starThresholds: [3750, 5750, 7850],
        conveyors: [{ row: 3, direction: 'right' }],
        crates: [
          { furnitureId: 'h2_ent_art', row: 1, col: 3, hp: 2 },
          { furnitureId: 'h2_ent_rug', row: 5, col: 3, hp: 2 },
        ],
      },
      {
        roomId: 'h2_entry',
        titleKey: 'fiddle_corner',
        shape: 'terrace',
        moves: 20,
        numColors: 6,
        starThresholds: [3950, 6050, 8250],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
        ],
        crates: [
          { furnitureId: 'h2_ent_tree', row: 3, col: 3, hp: 2 },
          { furnitureId: 'h2_ent_tree', row: 5, col: 3, hp: 1 },
        ],
      },
      {
        roomId: 'h2_entry',
        titleKey: 'twin_belts',
        shape: 'octagon',
        moves: 21,
        numColors: 6,
        starThresholds: [4150, 6350, 8650],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        crates: [
          { furnitureId: 'h2_ent_art', row: 3, col: 2, hp: 2 },
          { furnitureId: 'h2_ent_tree', row: 3, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h2_lounge',
        titleKey: 'cognac_lounge',
        shape: 'hourglass',
        moves: 21,
        numColors: 6,
        starThresholds: [4350, 6650, 9050],
        chains: [
          { row: 2, col: 3 },
          { row: 4, col: 3 },
        ],
        crates: [
          { furnitureId: 'h2_lng_sofa', row: 1, col: 2, hp: 2 },
          { furnitureId: 'h2_lng_sofa', row: 5, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h2_lounge',
        titleKey: 'brick_arch',
        shape: 'islands',
        moves: 20,
        numColors: 6,
        starThresholds: [4550, 6950, 9450],
        conveyors: [{ row: 3, direction: 'left' }],
        stones: [
          { row: 1, col: 3, hp: 1 },
          { row: 5, col: 3, hp: 1 },
        ],
        crates: [{ furnitureId: 'h2_lng_sofa', row: 3, col: 3, hp: 2 }],
      },
      {
        roomId: 'h2_lounge',
        titleKey: 'limestone_top',
        shape: 'u_shape',
        moves: 21,
        numColors: 6,
        starThresholds: [4750, 7250, 9850],
        conveyors: [{ row: 4, direction: 'left' }],
        stones: [
          { row: 2, col: 1, hp: 1 },
          { row: 2, col: 5, hp: 1 },
        ],
        crates: [{ furnitureId: 'h2_lng_table', row: 3, col: 3, hp: 2 }],
      },
      {
        roomId: 'h2_lounge',
        titleKey: 'sky_bridge',
        shape: 'bridge',
        moves: 21,
        numColors: 6,
        starThresholds: [4950, 7550, 10250],
        chains: [
          { row: 2, col: 3 },
          { row: 4, col: 3 },
        ],
        crates: [
          { furnitureId: 'h2_lng_sofa', row: 1, col: 3, hp: 2 },
          { furnitureId: 'h2_lng_table', row: 5, col: 3, hp: 2 },
        ],
      },
      {
        roomId: 'h2_lounge',
        titleKey: 'arc_spotlight',
        shape: 'diamond',
        moves: 22,
        numColors: 6,
        starThresholds: [5150, 7850, 10650],
        conveyors: [{ row: 3, direction: 'right' }],
        stones: [{ row: 2, col: 3, hp: 2 }],
        crates: [{ furnitureId: 'h2_lng_lamp', row: 4, col: 3, hp: 2 }],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'studio_focus',
        shape: 'cross',
        moves: 21,
        numColors: 6,
        starThresholds: [5350, 8150, 11050],
        chains: [
          { row: 3, col: 2 },
          { row: 3, col: 4 },
        ],
        stones: [
          { row: 1, col: 3, hp: 1 },
          { row: 5, col: 3, hp: 1 },
        ],
        crates: [{ furnitureId: 'h2_stu_desk', row: 3, col: 3, hp: 2 }],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'grid_islands',
        shape: 'islands',
        moves: 21,
        numColors: 6,
        starThresholds: [5550, 8450, 11450],
        conveyors: [
          { row: 1, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        chains: [
          { row: 3, col: 1 },
          { row: 3, col: 3 },
          { row: 3, col: 5 },
        ],
        crates: [
          { furnitureId: 'h2_stu_desk', row: 1, col: 3, hp: 2 },
          { furnitureId: 'h2_stu_shelf', row: 5, col: 3, hp: 2 },
        ],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'display_rack',
        shape: 'courtyard',
        moves: 22,
        numColors: 6,
        starThresholds: [5800, 8800, 11900],
        stones: [
          { row: 2, col: 2, hp: 2 },
          { row: 4, col: 4, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h2_stu_shelf', row: 2, col: 4, hp: 2 },
          { furnitureId: 'h2_stu_shelf', row: 4, col: 2, hp: 2 },
        ],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'drafting_hall',
        shape: 'corridor',
        moves: 21,
        numColors: 6,
        starThresholds: [6050, 9200, 12400],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        stones: [{ row: 3, col: 3, hp: 2 }],
        crates: [
          { furnitureId: 'h2_stu_plant', row: 3, col: 1, hp: 2 },
          { furnitureId: 'h2_stu_plant', row: 3, col: 5, hp: 2 },
        ],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'loft_finale',
        shape: 'arena',
        moves: 22,
        numColors: 6,
        starThresholds: [6350, 9650, 13000],
        conveyors: [{ row: 3, direction: 'right' }],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
        ],
        stones: [
          { row: 4, col: 2, hp: 2 },
          { row: 4, col: 4, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h2_stu_plant', row: 1, col: 3, hp: 2 },
          { furnitureId: 'h2_stu_desk', row: 5, col: 3, hp: 2 },
        ],
      },
      // House 2 Expansion (Levels 42–50)
      {
        roomId: 'h2_entry',
        titleKey: 'iron_steps',
        shape: 'asymmetric',
        moves: 21,
        numColors: 6,
        starThresholds: [6600, 10050, 13550],
        conveyors: [{ row: 3, direction: 'left' }],
        crates: [
          { furnitureId: 'h2_ent_rug', row: 0, col: 5, hp: 2 },
          { furnitureId: 'h2_ent_art', row: 6, col: 1, hp: 2 },
        ],
      },
      {
        roomId: 'h2_entry',
        titleKey: 'brick_twins',
        shape: 'twin_islands',
        moves: 21,
        numColors: 6,
        starThresholds: [6850, 10400, 14050],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 5, direction: 'left' },
        ],
        chains: [
          { row: 3, col: 1 },
          { row: 3, col: 5 },
        ],
        crates: [{ furnitureId: 'h2_ent_tree', row: 2, col: 1, hp: 2 }],
      },
      {
        roomId: 'h2_lounge',
        titleKey: 'studio_vault',
        shape: 'corner_vault',
        moves: 21,
        numColors: 6,
        starThresholds: [7100, 10800, 14550],
        stones: [{ row: 3, col: 3, hp: 2 }],
        crates: [
          { furnitureId: 'h2_lng_sofa', row: 0, col: 0, hp: 2 },
          { furnitureId: 'h2_lng_table', row: 6, col: 6, hp: 2 },
        ],
      },
      {
        roomId: 'h2_lounge',
        titleKey: 'espresso_belt',
        shape: 'hourglass',
        moves: 22,
        numColors: 6,
        starThresholds: [7350, 11150, 15050],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        chains: [
          { row: 3, col: 2 },
          { row: 3, col: 4 },
        ],
        crates: [{ furnitureId: 'h2_lng_lamp', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h2_lounge',
        titleKey: 'glass_partition',
        shape: 'twin_islands',
        moves: 21,
        numColors: 6,
        starThresholds: [7600, 11550, 15600],
        stones: [
          { row: 2, col: 2, hp: 2 },
          { row: 4, col: 4, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h2_lng_sofa', row: 4, col: 1, hp: 2 },
          { furnitureId: 'h2_lng_table', row: 2, col: 5, hp: 2 },
        ],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'brass_corner',
        shape: 'corner_vault',
        moves: 22,
        numColors: 6,
        starThresholds: [7900, 11950, 16150],
        conveyors: [{ row: 3, direction: 'right' }],
        chains: [
          { row: 1, col: 1 },
          { row: 5, col: 5 },
        ],
        crates: [
          { furnitureId: 'h2_stu_desk', row: 0, col: 6, hp: 2 },
          { furnitureId: 'h2_stu_shelf', row: 6, col: 0, hp: 2 },
        ],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'mezzanine',
        shape: 'asymmetric',
        moves: 22,
        numColors: 6,
        starThresholds: [8150, 12350, 16700],
        conveyors: [
          { row: 2, direction: 'left' },
          { row: 4, direction: 'right' },
        ],
        stones: [{ row: 3, col: 3, hp: 2 }],
        crates: [
          { furnitureId: 'h2_stu_plant', row: 1, col: 4, hp: 2 },
          { furnitureId: 'h2_stu_desk', row: 5, col: 2, hp: 2 },
        ],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'workshop_loop',
        shape: 'courtyard',
        moves: 22,
        numColors: 6,
        starThresholds: [8450, 12800, 17300],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 5, direction: 'left' },
        ],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
          { row: 4, col: 2 },
          { row: 4, col: 4 },
        ],
        crates: [{ furnitureId: 'h2_stu_shelf', row: 3, col: 2, hp: 3 }],
      },
      {
        roomId: 'h2_studio',
        titleKey: 'loft_crown',
        shape: 'arena',
        moves: 23,
        numColors: 6,
        starThresholds: [8800, 13300, 17950],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        stones: [
          { row: 1, col: 2, hp: 2 },
          { row: 1, col: 4, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h2_stu_plant', row: 3, col: 3, hp: 3 },
          { furnitureId: 'h2_lng_lamp', row: 5, col: 3, hp: 2 },
        ],
      },
    ],
  },

  // ============================================
  // HOUSE 3: COAST VILLA (Levels 33–48)
  // Harder multi-hit crates, layered marble & conveyors
  // ============================================
  {
    houseId: 'grand_villa',
    levels: [
      {
        roomId: 'h3_salon',
        titleKey: 'villa_carpet',
        shape: 'arena',
        moves: 21,
        numColors: 6,
        starThresholds: [6500, 9900, 13400],
        conveyors: [{ row: 2, direction: 'left' }],
        crates: [
          { furnitureId: 'h3_sal_rug', row: 4, col: 2, hp: 2 },
          { furnitureId: 'h3_sal_rug', row: 4, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'arch_breeze',
        shape: 'terrace',
        moves: 21,
        numColors: 6,
        starThresholds: [6750, 10250, 13850],
        chains: [
          { row: 2, col: 1 },
          { row: 2, col: 5 },
          { row: 4, col: 3 },
        ],
        conveyors: [{ row: 3, direction: 'right' }],
        crates: [{ furnitureId: 'h3_sal_rug', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'coastal_curve',
        shape: 'hourglass',
        moves: 21,
        numColors: 6,
        starThresholds: [7000, 10600, 14300],
        stones: [
          { row: 3, col: 2, hp: 2 },
          { row: 3, col: 4, hp: 2 },
        ],
        chains: [
          { row: 1, col: 3 },
          { row: 5, col: 3 },
        ],
        crates: [{ furnitureId: 'h3_sal_sofa', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'olive_grove',
        shape: 'islands',
        moves: 21,
        numColors: 6,
        starThresholds: [7250, 11000, 14800],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 5, direction: 'left' },
        ],
        stones: [{ row: 3, col: 3, hp: 2 }],
        crates: [
          { furnitureId: 'h3_sal_sofa', row: 2, col: 3, hp: 2 },
          { furnitureId: 'h3_sal_sofa', row: 4, col: 3, hp: 2 },
        ],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'travertine_hall',
        shape: 'bridge',
        moves: 22,
        numColors: 6,
        starThresholds: [7500, 11350, 15250],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 5, direction: 'left' },
        ],
        crates: [
          { furnitureId: 'h3_sal_table', row: 2, col: 2, hp: 2 },
          { furnitureId: 'h3_sal_table', row: 4, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'sea_glass',
        shape: 'octagon',
        moves: 22,
        numColors: 6,
        starThresholds: [7750, 11750, 15750],
        stones: [
          { row: 2, col: 3, hp: 2 },
          { row: 4, col: 3, hp: 2 },
          { row: 3, col: 1, hp: 1 },
          { row: 3, col: 5, hp: 1 },
        ],
        crates: [{ furnitureId: 'h3_sal_table', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'chandelier_drop',
        shape: 'diamond',
        moves: 22,
        numColors: 6,
        starThresholds: [8050, 12150, 16300],
        conveyors: [{ row: 3, direction: 'left' }],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
          { row: 4, col: 2 },
          { row: 4, col: 4 },
        ],
        crates: [
          { furnitureId: 'h3_sal_pendant', row: 1, col: 3, hp: 2 },
          { furnitureId: 'h3_sal_pendant', row: 5, col: 3, hp: 2 },
        ],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'colonnade',
        shape: 'corridor',
        moves: 22,
        numColors: 6,
        starThresholds: [8350, 12600, 16850],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        stones: [
          { row: 3, col: 2, hp: 2 },
          { row: 3, col: 4, hp: 2 },
        ],
        crates: [{ furnitureId: 'h3_sal_pendant', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_sunroom',
        titleKey: 'sun_corner',
        shape: 'l_shape',
        moves: 21,
        numColors: 6,
        starThresholds: [8600, 13000, 17400],
        chains: [
          { row: 3, col: 1 },
          { row: 3, col: 3 },
          { row: 3, col: 5 },
        ],
        conveyors: [{ row: 5, direction: 'right' }],
        crates: [
          { furnitureId: 'h3_sun_chair', row: 4, col: 2, hp: 2 },
          { furnitureId: 'h3_sun_chair', row: 4, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h3_sunroom',
        titleKey: 'courtyard_path',
        shape: 'u_shape',
        moves: 22,
        numColors: 6,
        starThresholds: [8900, 13400, 17950],
        stones: [
          { row: 2, col: 2, hp: 2 },
          { row: 2, col: 4, hp: 2 },
        ],
        conveyors: [{ row: 4, direction: 'left' }],
        crates: [{ furnitureId: 'h3_sun_chair', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_sunroom',
        titleKey: 'fig_terrace',
        shape: 'courtyard',
        moves: 22,
        numColors: 6,
        starThresholds: [9200, 13850, 18500],
        stones: [
          { row: 1, col: 3, hp: 2 },
          { row: 5, col: 3, hp: 2 },
        ],
        chains: [
          { row: 3, col: 1 },
          { row: 3, col: 5 },
        ],
        crates: [
          { furnitureId: 'h3_sun_tree', row: 2, col: 2, hp: 2 },
          { furnitureId: 'h3_sun_tree', row: 4, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h3_sunroom',
        titleKey: 'narrow_bridge',
        shape: 'bridge',
        moves: 22,
        numColors: 6,
        starThresholds: [9500, 14300, 19100],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        stones: [
          { row: 1, col: 3, hp: 2 },
          { row: 5, col: 3, hp: 2 },
        ],
        crates: [{ furnitureId: 'h3_sun_tree', row: 2, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_sunroom',
        titleKey: 'botanical_wind',
        shape: 'cross',
        moves: 22,
        numColors: 6,
        starThresholds: [9800, 14750, 19700],
        conveyors: [{ row: 3, direction: 'left' }],
        stones: [
          { row: 2, col: 3, hp: 2 },
          { row: 4, col: 3, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h3_sun_plant', row: 3, col: 2, hp: 2 },
          { furnitureId: 'h3_sun_plant', row: 3, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h3_suite',
        titleKey: 'pearl_suite',
        shape: 'u_shape',
        moves: 22,
        numColors: 6,
        starThresholds: [10100, 15200, 20300],
        conveyors: [
          { row: 3, direction: 'right' },
          { row: 5, direction: 'left' },
        ],
        chains: [
          { row: 2, col: 1 },
          { row: 2, col: 5 },
        ],
        crates: [{ furnitureId: 'h3_sui_bed', row: 4, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_suite',
        titleKey: 'horizon_art',
        shape: 'bridge',
        moves: 23,
        numColors: 6,
        starThresholds: [10450, 15700, 20950],
        stones: [
          { row: 1, col: 3, hp: 2 },
          { row: 5, col: 3, hp: 2 },
        ],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
          { row: 4, col: 2 },
          { row: 4, col: 4 },
        ],
        crates: [
          { furnitureId: 'h3_sui_art', row: 2, col: 3, hp: 2 },
          { furnitureId: 'h3_sui_art', row: 4, col: 3, hp: 2 },
        ],
      },
      {
        roomId: 'h3_suite',
        titleKey: 'villa_finale',
        shape: 'arena',
        moves: 23,
        numColors: 6,
        starThresholds: [10900, 16350, 21800],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        stones: [
          { row: 3, col: 1, hp: 2 },
          { row: 3, col: 5, hp: 2 },
        ],
        chains: [
          { row: 1, col: 2 },
          { row: 1, col: 4 },
          { row: 5, col: 2 },
          { row: 5, col: 4 },
        ],
        crates: [
          { furnitureId: 'h3_sui_lamp', row: 3, col: 3, hp: 3 },
          { furnitureId: 'h3_sui_bed', row: 1, col: 3, hp: 2 },
        ],
      },
      // House 3 Expansion (Levels 67–75)
      {
        roomId: 'h3_salon',
        titleKey: 'citrus_split',
        shape: 'twin_islands',
        moves: 22,
        numColors: 6,
        starThresholds: [11250, 16900, 22550],
        conveyors: [{ row: 1, direction: 'right' }],
        chains: [
          { row: 2, col: 1 },
          { row: 4, col: 5 },
        ],
        crates: [
          { furnitureId: 'h3_sal_rug', row: 3, col: 1, hp: 3 },
          { furnitureId: 'h3_sal_sofa', row: 3, col: 5, hp: 2 },
        ],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'limestone_step',
        shape: 'asymmetric',
        moves: 22,
        numColors: 6,
        starThresholds: [11600, 17400, 23250],
        stones: [
          { row: 3, col: 2, hp: 2 },
          { row: 3, col: 4, hp: 2 },
        ],
        conveyors: [{ row: 5, direction: 'left' }],
        crates: [{ furnitureId: 'h3_sal_table', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_salon',
        titleKey: 'villa_vault',
        shape: 'corner_vault',
        moves: 22,
        numColors: 6,
        starThresholds: [11950, 17950, 23950],
        chains: [
          { row: 1, col: 1 },
          { row: 1, col: 5 },
          { row: 5, col: 1 },
          { row: 5, col: 5 },
        ],
        crates: [
          { furnitureId: 'h3_sal_pendant', row: 0, col: 0, hp: 2 },
          { furnitureId: 'h3_sal_sofa', row: 6, col: 6, hp: 2 },
        ],
      },
      {
        roomId: 'h3_sunroom',
        titleKey: 'terracotta_arc',
        shape: 'terrace',
        moves: 22,
        numColors: 6,
        starThresholds: [12300, 18450, 24650],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        stones: [
          { row: 3, col: 1, hp: 2 },
          { row: 3, col: 5, hp: 2 },
        ],
        crates: [{ furnitureId: 'h3_sun_chair', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h3_sunroom',
        titleKey: 'coastal_drift',
        shape: 'twin_islands',
        moves: 22,
        numColors: 6,
        starThresholds: [12650, 19000, 25350],
        conveyors: [
          { row: 1, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        stones: [{ row: 3, col: 1, hp: 2 }],
        crates: [
          { furnitureId: 'h3_sun_tree', row: 2, col: 5, hp: 3 },
          { furnitureId: 'h3_sun_plant', row: 4, col: 2, hp: 2 },
        ],
      },
      {
        roomId: 'h3_sunroom',
        titleKey: 'azure_alcove',
        shape: 'corner_vault',
        moves: 22,
        numColors: 6,
        starThresholds: [13050, 19550, 26100],
        chains: [
          { row: 2, col: 3 },
          { row: 4, col: 3 },
        ],
        stones: [
          { row: 3, col: 2, hp: 2 },
          { row: 3, col: 4, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h3_sun_plant', row: 0, col: 6, hp: 2 },
          { furnitureId: 'h3_sun_tree', row: 6, col: 0, hp: 2 },
        ],
      },
      {
        roomId: 'h3_suite',
        titleKey: 'breeze_lanes',
        shape: 'corridor',
        moves: 22,
        numColors: 6,
        starThresholds: [13400, 20100, 26850],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 3, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        crates: [
          { furnitureId: 'h3_sui_bed', row: 2, col: 3, hp: 3 },
          { furnitureId: 'h3_sui_art', row: 4, col: 3, hp: 2 },
        ],
      },
      {
        roomId: 'h3_suite',
        titleKey: 'marble_frame',
        shape: 'courtyard',
        moves: 23,
        numColors: 6,
        starThresholds: [13800, 20700, 27650],
        stones: [
          { row: 1, col: 3, hp: 2 },
          { row: 5, col: 3, hp: 2 },
          { row: 3, col: 1, hp: 2 },
          { row: 3, col: 5, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h3_sui_art', row: 2, col: 2, hp: 3 },
          { furnitureId: 'h3_sui_lamp', row: 4, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h3_suite',
        titleKey: 'villa_crown',
        shape: 'asymmetric',
        moves: 23,
        numColors: 6,
        starThresholds: [14250, 21350, 28500],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        chains: [
          { row: 1, col: 3 },
          { row: 5, col: 3 },
        ],
        crates: [
          { furnitureId: 'h3_sui_lamp', row: 3, col: 3, hp: 3 },
          { furnitureId: 'h3_sui_bed', row: 1, col: 5, hp: 3 },
        ],
      },
    ],
  },

  // ============================================
  // HOUSE 4: SUN PENTHOUSE (Levels 49–64)
  // Master tier: tight budgets, strategic belts, 3-hit chests
  // ============================================
  {
    houseId: 'sun_penthouse',
    levels: [
      {
        roomId: 'h4_terrace',
        titleKey: 'sky_jute',
        shape: 'terrace',
        moves: 20,
        numColors: 6,
        starThresholds: [11200, 16800, 22400],
        conveyors: [{ row: 3, direction: 'right' }],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
        ],
        crates: [
          { furnitureId: 'h4_ter_rug', row: 4, col: 2, hp: 2 },
          { furnitureId: 'h4_ter_rug', row: 4, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h4_terrace',
        titleKey: 'golden_steps',
        shape: 'hourglass',
        moves: 20,
        numColors: 6,
        starThresholds: [11550, 17300, 23100],
        stones: [
          { row: 3, col: 2, hp: 2 },
          { row: 3, col: 4, hp: 2 },
        ],
        conveyors: [
          { row: 1, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        crates: [{ furnitureId: 'h4_ter_rug', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h4_terrace',
        titleKey: 'teak_breeze',
        shape: 'islands',
        moves: 21,
        numColors: 6,
        starThresholds: [11900, 17850, 23800],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 3, direction: 'left' },
        ],
        chains: [
          { row: 5, col: 1 },
          { row: 5, col: 3 },
          { row: 5, col: 5 },
        ],
        crates: [
          { furnitureId: 'h4_ter_chair', row: 2, col: 3, hp: 3 },
          { furnitureId: 'h4_ter_chair', row: 4, col: 3, hp: 2 },
        ],
      },
      {
        roomId: 'h4_terrace',
        titleKey: 'wind_corridor',
        shape: 'corridor',
        moves: 20,
        numColors: 6,
        starThresholds: [12250, 18350, 24500],
        conveyors: [
          { row: 2, direction: 'left' },
          { row: 4, direction: 'right' },
        ],
        stones: [
          { row: 3, col: 1, hp: 2 },
          { row: 3, col: 5, hp: 2 },
        ],
        crates: [{ furnitureId: 'h4_ter_chair', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h4_terrace',
        titleKey: 'cypress_line',
        shape: 'diamond',
        moves: 21,
        numColors: 6,
        starThresholds: [12600, 18900, 25200],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
          { row: 4, col: 2 },
          { row: 4, col: 4 },
        ],
        stones: [
          { row: 3, col: 1, hp: 2 },
          { row: 3, col: 5, hp: 2 },
        ],
        crates: [{ furnitureId: 'h4_ter_tree', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h4_terrace',
        titleKey: 'twilight_belts',
        shape: 'arena',
        moves: 22,
        numColors: 6,
        starThresholds: [12950, 19400, 25900],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 3, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        crates: [
          { furnitureId: 'h4_ter_tree', row: 2, col: 2, hp: 2 },
          { furnitureId: 'h4_ter_tree', row: 4, col: 4, hp: 2 },
        ],
      },
      {
        roomId: 'h4_library',
        titleKey: 'walnut_stacks',
        shape: 'cross',
        moves: 21,
        numColors: 6,
        starThresholds: [13350, 20000, 26700],
        stones: [
          { row: 2, col: 2, hp: 2 },
          { row: 2, col: 4, hp: 2 },
          { row: 4, col: 2, hp: 2 },
          { row: 4, col: 4, hp: 2 },
        ],
        crates: [{ furnitureId: 'h4_lib_shelf', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h4_library',
        titleKey: 'quiet_islands',
        shape: 'islands',
        moves: 21,
        numColors: 6,
        starThresholds: [13750, 20600, 27500],
        chains: [
          { row: 1, col: 2 },
          { row: 1, col: 4 },
          { row: 5, col: 2 },
          { row: 5, col: 4 },
        ],
        conveyors: [{ row: 3, direction: 'right' }],
        crates: [
          { furnitureId: 'h4_lib_shelf', row: 3, col: 1, hp: 2 },
          { furnitureId: 'h4_lib_shelf', row: 3, col: 5, hp: 2 },
        ],
      },
      {
        roomId: 'h4_library',
        titleKey: 'authors_desk',
        shape: 'courtyard',
        moves: 22,
        numColors: 6,
        starThresholds: [14150, 21200, 28300],
        stones: [
          { row: 2, col: 3, hp: 2 },
          { row: 4, col: 3, hp: 2 },
        ],
        conveyors: [
          { row: 1, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        crates: [
          { furnitureId: 'h4_lib_desk', row: 3, col: 1, hp: 3 },
          { furnitureId: 'h4_lib_desk', row: 3, col: 5, hp: 3 },
        ],
      },
      {
        roomId: 'h4_library',
        titleKey: 'brass_locks',
        shape: 'bridge',
        moves: 22,
        numColors: 6,
        starThresholds: [14550, 21800, 29100],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
          { row: 4, col: 2 },
          { row: 4, col: 4 },
        ],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 5, direction: 'left' },
        ],
        crates: [{ furnitureId: 'h4_lib_desk', row: 2, col: 3, hp: 3 }],
      },
      {
        roomId: 'h4_library',
        titleKey: 'reading_arc',
        shape: 'u_shape',
        moves: 22,
        numColors: 6,
        starThresholds: [14950, 22400, 29900],
        stones: [
          { row: 3, col: 1, hp: 2 },
          { row: 3, col: 5, hp: 2 },
        ],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        crates: [{ furnitureId: 'h4_lib_lamp', row: 4, col: 3, hp: 3 }],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'curved_horizon',
        shape: 'terrace',
        moves: 22,
        numColors: 6,
        starThresholds: [15400, 23100, 30800],
        chains: [
          { row: 2, col: 1 },
          { row: 2, col: 5 },
          { row: 4, col: 1 },
          { row: 4, col: 5 },
        ],
        conveyors: [{ row: 3, direction: 'left' }],
        crates: [{ furnitureId: 'h4_sky_sofa', row: 3, col: 3, hp: 3 }],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'calacatta_core',
        shape: 'courtyard',
        moves: 22,
        numColors: 6,
        starThresholds: [15850, 23750, 31700],
        stones: [
          { row: 1, col: 3, hp: 2 },
          { row: 5, col: 3, hp: 2 },
          { row: 3, col: 1, hp: 2 },
          { row: 3, col: 5, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h4_sky_table', row: 2, col: 2, hp: 3 },
          { furnitureId: 'h4_sky_table', row: 4, col: 4, hp: 3 },
        ],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'sunset_gallery',
        shape: 'corridor',
        moves: 22,
        numColors: 6,
        starThresholds: [16350, 24500, 32650],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 3, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        chains: [
          { row: 2, col: 3 },
          { row: 4, col: 3 },
        ],
        crates: [
          { furnitureId: 'h4_sky_art', row: 3, col: 2, hp: 3 },
          { furnitureId: 'h4_sky_art', row: 3, col: 4, hp: 3 },
        ],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'penthouse_gate',
        shape: 'bridge',
        moves: 23,
        numColors: 6,
        starThresholds: [16850, 25250, 33650],
        conveyors: [
          { row: 1, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        stones: [
          { row: 1, col: 3, hp: 2 },
          { row: 5, col: 3, hp: 2 },
        ],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
          { row: 4, col: 2 },
          { row: 4, col: 4 },
        ],
        crates: [
          { furnitureId: 'h4_sky_art', row: 2, col: 3, hp: 3 },
          { furnitureId: 'h4_sky_sofa', row: 4, col: 3, hp: 3 },
        ],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'grand_finale',
        shape: 'arena',
        moves: 24,
        numColors: 6,
        starThresholds: [17600, 26400, 35200],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        stones: [
          { row: 3, col: 1, hp: 2 },
          { row: 3, col: 5, hp: 2 },
        ],
        chains: [
          { row: 1, col: 2 },
          { row: 1, col: 4 },
          { row: 5, col: 2 },
          { row: 5, col: 4 },
        ],
        crates: [
          { furnitureId: 'h4_sky_pendant', row: 3, col: 3, hp: 3 },
          { furnitureId: 'h4_sky_table', row: 1, col: 3, hp: 3 },
          { furnitureId: 'h4_sky_sofa', row: 5, col: 3, hp: 2 },
        ],
      },
      // House 4 Expansion (Levels 92–100 — Master Chapter!)
      {
        roomId: 'h4_terrace',
        titleKey: 'sky_split',
        shape: 'twin_islands',
        moves: 22,
        numColors: 6,
        starThresholds: [18100, 27150, 36200],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 5, direction: 'left' },
        ],
        chains: [
          { row: 3, col: 1 },
          { row: 3, col: 5 },
        ],
        crates: [
          { furnitureId: 'h4_ter_rug', row: 2, col: 1, hp: 3 },
          { furnitureId: 'h4_ter_chair', row: 4, col: 5, hp: 3 },
        ],
      },
      {
        roomId: 'h4_terrace',
        titleKey: 'sunset_steps',
        shape: 'asymmetric',
        moves: 22,
        numColors: 6,
        starThresholds: [18600, 27900, 37200],
        stones: [
          { row: 2, col: 3, hp: 2 },
          { row: 4, col: 3, hp: 2 },
        ],
        conveyors: [{ row: 3, direction: 'left' }],
        crates: [
          { furnitureId: 'h4_ter_tree', row: 1, col: 5, hp: 3 },
          { furnitureId: 'h4_ter_chair', row: 5, col: 1, hp: 3 },
        ],
      },
      {
        roomId: 'h4_library',
        titleKey: 'cloud_vault',
        shape: 'corner_vault',
        moves: 22,
        numColors: 6,
        starThresholds: [19100, 28650, 38200],
        chains: [
          { row: 1, col: 1 },
          { row: 1, col: 5 },
          { row: 5, col: 1 },
          { row: 5, col: 5 },
        ],
        stones: [{ row: 3, col: 3, hp: 2 }],
        crates: [
          { furnitureId: 'h4_lib_shelf', row: 0, col: 0, hp: 3 },
          { furnitureId: 'h4_lib_desk', row: 6, col: 6, hp: 3 },
        ],
      },
      {
        roomId: 'h4_library',
        titleKey: 'walnut_alcove',
        shape: 'twin_islands',
        moves: 22,
        numColors: 6,
        starThresholds: [19650, 29450, 39300],
        conveyors: [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ],
        stones: [
          { row: 1, col: 1, hp: 2 },
          { row: 5, col: 5, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h4_lib_lamp', row: 3, col: 2, hp: 3 },
          { furnitureId: 'h4_lib_shelf', row: 3, col: 4, hp: 3 },
        ],
      },
      {
        roomId: 'h4_library',
        titleKey: 'horizon_drift',
        shape: 'corridor',
        moves: 23,
        numColors: 6,
        starThresholds: [20200, 30300, 40400],
        conveyors: [
          { row: 1, direction: 'left' },
          { row: 3, direction: 'right' },
          { row: 5, direction: 'left' },
        ],
        chains: [
          { row: 2, col: 2 },
          { row: 2, col: 4 },
        ],
        crates: [
          { furnitureId: 'h4_lib_desk', row: 3, col: 3, hp: 3 },
          { furnitureId: 'h4_lib_lamp', row: 4, col: 3, hp: 3 },
        ],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'bronze_hall',
        shape: 'corner_vault',
        moves: 23,
        numColors: 6,
        starThresholds: [20750, 31100, 41500],
        stones: [
          { row: 2, col: 3, hp: 2 },
          { row: 4, col: 3, hp: 2 },
          { row: 3, col: 2, hp: 2 },
          { row: 3, col: 4, hp: 2 },
        ],
        crates: [
          { furnitureId: 'h4_sky_sofa', row: 0, col: 6, hp: 3 },
          { furnitureId: 'h4_sky_table', row: 6, col: 0, hp: 3 },
        ],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'starlight_lane',
        shape: 'asymmetric',
        moves: 23,
        numColors: 6,
        starThresholds: [21300, 31950, 42600],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 3, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        chains: [
          { row: 2, col: 3 },
          { row: 4, col: 3 },
        ],
        crates: [
          { furnitureId: 'h4_sky_art', row: 2, col: 5, hp: 3 },
          { furnitureId: 'h4_sky_pendant', row: 4, col: 1, hp: 3 },
        ],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'apex_court',
        shape: 'courtyard',
        moves: 24,
        numColors: 6,
        starThresholds: [21900, 32850, 43800],
        stones: [
          { row: 1, col: 2, hp: 2 },
          { row: 1, col: 4, hp: 2 },
          { row: 5, col: 2, hp: 2 },
          { row: 5, col: 4, hp: 2 },
        ],
        conveyors: [
          { row: 2, direction: 'left' },
          { row: 4, direction: 'right' },
        ],
        crates: [
          { furnitureId: 'h4_sky_table', row: 2, col: 3, hp: 3 },
          { furnitureId: 'h4_sky_sofa', row: 4, col: 3, hp: 3 },
        ],
      },
      {
        roomId: 'h4_skyline',
        titleKey: 'century_crown',
        shape: 'arena',
        moves: 25,
        numColors: 6,
        starThresholds: [22800, 34200, 45600],
        conveyors: [
          { row: 1, direction: 'right' },
          { row: 3, direction: 'left' },
          { row: 5, direction: 'right' },
        ],
        stones: [
          { row: 2, col: 2, hp: 2 },
          { row: 2, col: 4, hp: 2 },
          { row: 4, col: 2, hp: 2 },
          { row: 4, col: 4, hp: 2 },
        ],
        chains: [
          { row: 1, col: 3 },
          { row: 5, col: 3 },
        ],
        crates: [
          { furnitureId: 'h4_sky_pendant', row: 3, col: 3, hp: 3 },
          { furnitureId: 'h4_sky_art', row: 3, col: 1, hp: 3 },
          { furnitureId: 'h4_sky_sofa', row: 3, col: 5, hp: 3 },
        ],
      },
    ],
  },
];

function roundTo50(n: number): number {
  return Math.max(50, Math.round(n / 50) * 50);
}

const MECHANIC_TIPS: Record<IntroMechanic, { tr: string; en: string }> = {
  crates: {
    tr: 'En az 3 aynı dekoru eşleştir ve sandığın yanında patlatarak aç!',
    en: 'Match 3+ matching decor pieces next to the crate to unlock it!',
  },
  lines: {
    tr: '4 taşı düz eşleştirerek Satır veya Sütun Süpürücü üret!',
    en: 'Match 4 in a line to craft a Row or Column Sweeper!',
  },
  bomb: {
    tr: 'L veya T şeklinde 5 taşı eşleştirerek 3×3 Dekor Bombası üret!',
    en: 'Match 5 in an L or T shape to craft a 3×3 Decor Bomb!',
  },
  rainbow: {
    tr: '5 taşı tek sırada eşleştirerek tüm bir rengi silen Gökkuşağı Prizması yap!',
    en: 'Match 5 in a straight line for a Rainbow Prism that clears an entire style!',
  },
  chains: {
    tr: 'Zincirli taşlar kaydırılamaz — yanından eşleştirerek veya özel taşla kır!',
    en: 'Strapped pieces cannot swap — match or blast them to break free!',
  },
  stones: {
    tr: 'Mermer taşların yanında eşleşme yaparak veya Çekiç ile parçala!',
    en: 'Match next to stone blocks or strike with a Hammer to shatter them!',
  },
  frost: {
    tr: 'Seramik buzlu karelerin üstünde eşleşme veya patlama yaparak buzu erit!',
    en: 'Match or detonate specials over Glazed Ice tiles to melt the frost!',
  },
  conveyor: {
    tr: 'Taşıma bantları her hamlede bir kayar — zincirli ve taşlı kareler sabit kalır.',
    en: 'Conveyor belts shift one step per move — strapped or stone cells stay anchored.',
  },
  delivery: {
    tr: 'Altın Plan Rulolarını alt sıradaki işaretli çıkış noktalarına indir!',
    en: 'Drop Golden Blueprint Scrolls down to the marked bottom exit chutes!',
  },
  ivy: {
    tr: 'Sarmaşık dokunulmayan her turda 1 kare yayılır — üstünde eşleştirerek buda!',
    en: 'Ivy spreads 1 tile each turn you leave it alone — match over it to trim!',
  },
  special_combo: {
    tr: 'İki özel taşı birbiriyle değiştirerek dev zincirleme patlama başlat!',
    en: 'Swap two adjacent special tiles together for a massive combo blast!',
  },
  boss_pulse: {
    tr: 'Patron bölümlerinde üst sayaç dolduğunda tahtaya yeni engel iner!',
    en: 'On boss stages, a new hazard pulses onto the board when the counter fills!',
  },
};

function findOpenCells(
  rows: number,
  cols: number,
  forbidden: Set<string>
): CellCoord[] {
  const open: CellCoord[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!forbidden.has(`${r},${c}`)) {
        open.push({ row: r, col: c });
      }
    }
  }
  return open;
}

function clampCoordIntoBoard(
  coord: CellCoord,
  rows: number,
  cols: number,
  forbidden: Set<string>
): CellCoord | null {
  const r0 = Math.max(0, Math.min(rows - 1, coord.row));
  const c0 = Math.max(0, Math.min(cols - 1, coord.col));
  if (!forbidden.has(`${r0},${c0}`)) return { row: r0, col: c0 };

  // Spiral search for nearest valid open cell
  for (let radius = 1; radius <= Math.max(rows, cols); radius++) {
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        const nr = r0 + dr;
        const nc = c0 + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !forbidden.has(`${nr},${nc}`)) {
          return { row: nr, col: nc };
        }
      }
    }
  }
  return null;
}

/**
 * Computes a fair, smooth, wave-paced difficulty curve across Levels 1–100.
 * Early levels (1–30) have tighter, engaging move budgets instead of trivial excess moves,
 * with periodic breather stages and distinct Boss peaks.
 */
function paceLevelDifficulty(
  levelNumber: number,
  bp: LevelBlueprint,
  frostCellsCount = 0,
  collectiblesCount = 0
): { moves: number; starThresholds: [number, number, number] } {
  // Hand-tuned snappy intro moves for Levels 1–4
  if (levelNumber === 1) return { moves: 12, starThresholds: [600, 1100, 1750] };
  if (levelNumber === 2) return { moves: 14, starThresholds: [900, 1500, 2250] };
  if (levelNumber === 3) return { moves: 15, starThresholds: [1150, 1850, 2700] };
  if (levelNumber === 4) return { moves: 15, starThresholds: [1300, 2050, 2950] };

  const progress = (levelNumber - 5) / 95;
  const isBreather =
    levelNumber !== 25 &&
    levelNumber !== 50 &&
    levelNumber !== 75 &&
    levelNumber !== 100 &&
    levelNumber !== 12 &&
    levelNumber !== 37 &&
    levelNumber !== 62 &&
    levelNumber !== 87 &&
    (levelNumber === 14 ||
      levelNumber === 19 ||
      levelNumber === 24 ||
      levelNumber === 29 ||
      levelNumber === 34 ||
      levelNumber === 43 ||
      levelNumber === 57 ||
      levelNumber === 69 ||
      levelNumber === 79 ||
      levelNumber === 89 ||
      levelNumber === 94);

  const rawStar1 = roundTo50(1350 + Math.pow(progress, 1.15) * 7600);
  const star1 = isBreather ? roundTo50(rawStar1 * 0.88) : rawStar1;
  const star2 = roundTo50(star1 * 1.46);
  const star3 = roundTo50(star1 * 1.94);

  const crateHpSum = bp.crates.reduce((sum, c) => sum + c.hp, 0);
  const stoneHpSum = (bp.stones ?? []).reduce((sum, s) => sum + s.hp, 0);
  const chainCount = (bp.chains ?? []).length;
  const conveyorCount = (bp.conveyors ?? []).length;
  const obstacleLoad =
    crateHpSum * 0.55 +
    stoneHpSum * 0.45 +
    chainCount * 0.35 +
    conveyorCount * 0.6 +
    frostCellsCount * 0.28 +
    collectiblesCount * 1.15;

  const isBoss = levelNumber === 25 || levelNumber === 50 || levelNumber === 75 || levelNumber === 100;
  const isMiniBoss = levelNumber === 12 || levelNumber === 37 || levelNumber === 62 || levelNumber === 87;

  let targetMoves: number;
  if (isBoss) {
    targetMoves = Math.min(28, 22 + Math.floor(obstacleLoad * 0.45));
  } else if (isMiniBoss) {
    targetMoves = Math.min(25, 20 + Math.floor(obstacleLoad * 0.4));
  } else if (levelNumber <= 12) {
    targetMoves = Math.max(14, Math.min(18, 13 + Math.round(obstacleLoad * 0.65)));
  } else if (levelNumber <= 30) {
    targetMoves = Math.max(15, Math.min(21, 15 + Math.round(obstacleLoad * 0.55)));
  } else {
    targetMoves = Math.max(17, Math.min(26, 17 + Math.round(obstacleLoad * 0.48)));
  }

  if (isBreather) {
    targetMoves = Math.max(14, targetMoves - 2);
  }

  return {
    moves: Math.min(29, targetMoves),
    starThresholds: [star1, Math.max(star1 + 100, star2), Math.max(star2 + 150, star3)],
  };
}

function pickBoardDimensions(levelNumber: number, shape: BoardShapeName): { rows: number; cols: number } {
  // Compact 6x6 welcomes & snappy puzzle sprints
  if (levelNumber <= 2 || levelNumber === 17 || levelNumber === 29 || levelNumber === 43 || levelNumber === 57 || levelNumber === 79) {
    return { rows: 6, cols: 6 };
  }
  // Grand 8x8 Boss stages & showcase arenas
  if (
    levelNumber === 25 ||
    levelNumber === 50 ||
    levelNumber === 75 ||
    levelNumber === 100 ||
    levelNumber === 35 ||
    levelNumber === 68 ||
    levelNumber === 90
  ) {
    return { rows: 8, cols: 8 };
  }
  // Mid-boss & wide/tall variety boards (7x8 or 8x7)
  if (
    levelNumber === 12 ||
    levelNumber === 24 ||
    levelNumber === 37 ||
    levelNumber === 49 ||
    levelNumber === 62 ||
    levelNumber === 74 ||
    levelNumber === 87 ||
    levelNumber === 96
  ) {
    return levelNumber % 2 === 0 ? { rows: 7, cols: 8 } : { rows: 8, cols: 7 };
  }
  // Subtle rectangular twists on asymmetric / corridor / bridge layouts
  if (levelNumber >= 14 && levelNumber % 9 === 0 && shape !== 'islands' && shape !== 'twin_islands') {
    return { rows: 6, cols: 7 };
  }
  return { rows: 7, cols: 7 };
}

function reorderHouseBlueprints(houseId: string, levels: LevelBlueprint[]): LevelBlueprint[] {
  const finaleKeys: Record<string, string> = {
    starter_home: 'cottage_finale',
    compact_loft: 'loft_finale',
    grand_villa: 'villa_finale',
    sun_penthouse: 'century_crown',
  };
  const targetKey = finaleKeys[houseId];
  if (!targetKey) return levels;
  const idx = levels.findIndex((l) => l.titleKey === targetKey);
  if (idx === -1 || idx === levels.length - 1) return levels;

  const copy = [...levels];
  const [finale] = copy.splice(idx, 1);
  copy.push(finale);
  return copy;
}

export const LEVELS: LevelDef[] = (() => {
  const result: LevelDef[] = [];
  let id = 1;

  for (let houseIdx = 0; houseIdx < HOUSE_LEVEL_BLUEPRINTS.length; houseIdx++) {
    const group = HOUSE_LEVEL_BLUEPRINTS[houseIdx];
    const orderedLevels = reorderHouseBlueprints(group.houseId, group.levels);

    for (let localIdx = 0; localIdx < orderedLevels.length; localIdx++) {
      const bp = orderedLevels[localIdx];
      const levelNumber = id++;
      const chapter = houseIdx + 1;

      const isBoss =
        levelNumber === 25 || levelNumber === 50 || levelNumber === 75 || levelNumber === 100;
      const isMiniBoss =
        levelNumber === 12 || levelNumber === 37 || levelNumber === 62 || levelNumber === 87;

      // Distinct board shapes for every Boss & Mini-Boss milestone stage
      const BOSS_SHAPES: Record<number, BoardShapeName> = {
        12: 'courtyard',
        25: 'diamond',
        37: 'cross',
        50: 'corridor',
        62: 'bridge',
        75: 'terrace',
        87: 'hourglass',
        100: 'arena',
      };
      const effectiveShape: BoardShapeName = BOSS_SHAPES[levelNumber] ?? bp.shape;

      const { rows, cols } = pickBoardDimensions(levelNumber, effectiveShape);
      const holes = shapeHoles(effectiveShape, rows, cols);
      const holeKeys = new Set(holes.map((h) => `${h.row},${h.col}`));

      // Sanitize stones onto open cells
      const occupied = new Set<string>(holeKeys);
      const baseStones =
        (levelNumber === 12 || levelNumber === 62) && (!bp.stones || bp.stones.length === 0)
          ? [
              { row: 2, col: 3, hp: levelNumber === 62 ? 2 : 1 },
              { row: 4, col: 3, hp: levelNumber === 62 ? 2 : 1 },
            ]
          : bp.stones ?? [];
      const stones: Array<{ row: number; col: number; hp: number }> = [];
      for (const s of baseStones) {
        const pt = clampCoordIntoBoard({ row: s.row, col: s.col }, rows, cols, occupied);
        if (pt) {
          occupied.add(`${pt.row},${pt.col}`);
          stones.push({ row: pt.row, col: pt.col, hp: s.hp });
        }
      }

      // Sanitize crates onto open cells
      const crates: Array<{ furnitureId: string; row: number; col: number; hp: number }> = [];
      for (const cr of bp.crates) {
        const pt = clampCoordIntoBoard({ row: cr.row, col: cr.col }, rows, cols, occupied);
        if (pt) {
          occupied.add(`${pt.row},${pt.col}`);
          crates.push({ furnitureId: cr.furnitureId, row: pt.row, col: pt.col, hp: cr.hp });
        }
      }

      // Sanitize chains onto open cells (avoid holes, stones, crates)
      const baseChains = [...(bp.chains ?? [])];
      if (
        (levelNumber === 12 || levelNumber === 37 || levelNumber === 50 || levelNumber === 87) &&
        baseChains.length < 3
      ) {
        const defaultChains: CellCoord[] = [
          { row: 3, col: 2 },
          { row: 3, col: 4 },
          { row: 2, col: 2 },
          { row: 4, col: 4 },
          { row: 2, col: 4 },
        ];
        for (const d of defaultChains) {
          if (baseChains.length >= 3) break;
          if (!baseChains.some((ch) => ch.row === d.row && ch.col === d.col)) {
            baseChains.push(d);
          }
        }
      }
      const chains: CellCoord[] = [];
      const chainKeySet = new Set<string>();
      for (const ch of baseChains) {
        const pt = clampCoordIntoBoard(ch, rows, cols, occupied);
        if (pt) {
          const k = `${pt.row},${pt.col}`;
          if (!chainKeySet.has(k)) {
            chainKeySet.add(k);
            chains.push(pt);
          }
        }
      }

      // Multi-HP chains on Chapter 3–4 Bosses / strategic lockups
      const chainSpecs: Array<{ row: number; col: number; hp: 1 | 2 }> | undefined =
        chains.length > 0 &&
        (levelNumber === 87 ||
          levelNumber === 100 ||
          (chapter >= 3 && (isBoss || levelNumber % 7 === 0)))
          ? chains.map((ch, idx) => ({
              row: ch.row,
              col: ch.col,
              hp: idx % 2 === 0 ? 2 : 1,
            }))
          : undefined;

      // Sanitize conveyors within row bounds & enrich Boss stages
      let conveyors = (bp.conveyors ?? []).filter((c) => c.row >= 0 && c.row < rows);
      if (levelNumber === 50 && conveyors.length === 0) {
        conveyors = [{ row: 3, direction: 'right' }];
      } else if (levelNumber === 62 && conveyors.length < 2) {
        conveyors = [
          { row: 2, direction: 'right' },
          { row: 4, direction: 'left' },
        ];
      } else if (levelNumber === 75 && conveyors.length < 2) {
        conveyors = [
          { row: 2, direction: 'left' },
          { row: 5, direction: 'right' },
        ];
      } else if (levelNumber === 87 && conveyors.length === 0) {
        conveyors = [{ row: 3, direction: 'left' }];
      }

      // Determine mechanic intro, archetype, frost & delivery placements
      let introMechanic: IntroMechanic | undefined;
      let tutorialTip: { tr: string; en: string } | undefined;
      if (levelNumber === 1) {
        introMechanic = 'crates';
        tutorialTip = MECHANIC_TIPS.crates;
      } else if (levelNumber === 2) {
        introMechanic = 'lines';
        tutorialTip = MECHANIC_TIPS.lines;
      } else if (levelNumber === 4) {
        introMechanic = 'bomb';
        tutorialTip = MECHANIC_TIPS.bomb;
      } else if (levelNumber === 5) {
        introMechanic = 'chains';
        tutorialTip = MECHANIC_TIPS.chains;
      } else if (levelNumber === 6) {
        introMechanic = 'stones';
        tutorialTip = MECHANIC_TIPS.stones;
      } else if (levelNumber === 8) {
        introMechanic = 'special_combo';
        tutorialTip = MECHANIC_TIPS.special_combo;
      } else if (levelNumber === 10) {
        introMechanic = 'rainbow';
        tutorialTip = MECHANIC_TIPS.rainbow;
      } else if (levelNumber === 12) {
        introMechanic = 'boss_pulse';
        tutorialTip = MECHANIC_TIPS.boss_pulse;
      } else if (levelNumber === 15) {
        introMechanic = 'frost';
        tutorialTip = MECHANIC_TIPS.frost;
      } else if (levelNumber === 18) {
        introMechanic = 'ivy';
        tutorialTip = MECHANIC_TIPS.ivy;
      } else if (levelNumber === 20) {
        introMechanic = 'delivery';
        tutorialTip = MECHANIC_TIPS.delivery;
      } else if (levelNumber === 29) {
        introMechanic = 'conveyor';
        tutorialTip = MECHANIC_TIPS.conveyor;
      }

      // Assign archetype
      let archetype: LevelArchetype = 'score_rush';
      if (isBoss || isMiniBoss) {
        archetype = 'milestone_boss';
      } else if (introMechanic || levelNumber === 1) {
        archetype =
          introMechanic === 'frost'
            ? 'frost_clear'
            : introMechanic === 'ivy'
              ? 'ivy_control'
              : introMechanic === 'delivery'
                ? 'delivery'
                : 'tutorial';
      } else if (levelNumber >= 36 && levelNumber % 9 === 0) {
        archetype = 'ivy_control';
      } else if (levelNumber >= 15 && levelNumber % 5 === 0) {
        archetype = 'frost_clear';
      } else if (levelNumber >= 20 && levelNumber % 6 === 2) {
        archetype = 'delivery';
      } else if (levelNumber === 4 || levelNumber === 9 || (levelNumber >= 17 && levelNumber % 7 === 3)) {
        archetype = 'bomb_craft';
      } else if (levelNumber >= 7 && levelNumber % 5 === 2) {
        archetype = 'color_harvest';
      } else if (levelNumber >= 13 && chains.length >= 2 && levelNumber % 4 === 1) {
        archetype = 'chain_break';
      } else if (conveyors.length > 0 && levelNumber % 2 === 1) {
        archetype = 'conveyor_flow';
      } else if (stones.length >= 2) {
        archetype = 'stone_breaker';
      } else if (crates.length >= 2) {
        archetype = 'crate_hunt';
      }

      // Generate Frost Glaze cells for frost_clear & Frost-focused Boss levels
      const bossWantsFrost = levelNumber === 25 || levelNumber === 75 || levelNumber === 100;
      let frost: Array<{ row: number; col: number; hp: 1 | 2 }> | undefined;
      const frostKeys = new Set<string>();
      if (archetype === 'frost_clear' || bossWantsFrost) {
        const candidateCells = findOpenCells(rows, cols, occupied).filter(
          (pt) => pt.row >= 1 && pt.row <= rows - 2 && pt.col >= 1 && pt.col <= cols - 2
        );
        const countTarget =
          levelNumber === 25 || levelNumber === 100
            ? 10
            : levelNumber === 75
              ? 8
              : Math.min(12, 6 + Math.floor(chapter * 1.5));
        const chosen = candidateCells.slice(0, countTarget);
        if (chosen.length > 0) {
          frost = chosen.map((pt, idx) => {
            frostKeys.add(`${pt.row},${pt.col}`);
            return {
              row: pt.row,
              col: pt.col,
              hp: chapter >= 2 && (isBoss || idx % 3 === 0) ? 2 : 1,
            };
          });
        }
      }

      // Generate Blueprint Scroll delivery items + bottom exit chutes
      const bossWantsDelivery = levelNumber === 50 || levelNumber === 87 || levelNumber === 100;
      let collectibles: CellCoord[] | undefined;
      let deliveryCols: number[] | undefined;
      if (archetype === 'delivery' || bossWantsDelivery) {
        const validCols: number[] = [];
        for (let c = 1; c < cols - 1; c++) {
          // Ensure bottom cell is playable (not a hole) and top area has an open cell
          const bottomOpen = !holeKeys.has(`${rows - 1},${c}`);
          const topCell = [0, 1].find((r) => !occupied.has(`${r},${c}`));
          if (bottomOpen && topCell !== undefined) {
            validCols.push(c);
          }
        }
        if (validCols.length > 0) {
          const desiredCount = isBoss || isMiniBoss ? 2 : Math.min(validCols.length, chapter >= 3 ? 3 : 2);
          const step = Math.max(1, Math.floor(validCols.length / desiredCount));
          const chosenCols: number[] = [];
          for (let i = 0; i < validCols.length && chosenCols.length < desiredCount; i += step) {
            chosenCols.push(validCols[i]);
          }
          deliveryCols = chosenCols;
          collectibles = chosenCols.map((c) => {
            const r = !occupied.has(`0,${c}`) ? 0 : 1;
            occupied.add(`${r},${c}`);
            return { row: r, col: c };
          });
          // Ensure chains don't sit on collectibles
          for (let i = chains.length - 1; i >= 0; i--) {
            if (collectibles.some((col) => col.row === chains[i].row && col.col === chains[i].col)) {
              chainKeySet.delete(`${chains[i].row},${chains[i].col}`);
              chains.splice(i, 1);
            }
          }
        }
      }

      // Generate spreading Ivy vine clusters (1-HP & 2-HP rose-briar ivy)
      const bossWantsIvy = levelNumber === 62 || levelNumber === 75 || levelNumber === 100;
      let ivy: CellCoord[] | undefined;
      let ivySpecs: Array<{ row: number; col: number; hp: 1 | 2 }> | undefined;
      if (
        (archetype === 'ivy_control' || bossWantsIvy) &&
        (bossWantsIvy || !collectibles || collectibles.length === 0)
      ) {
        const forbiddenForIvy = new Set<string>([...occupied, ...frostKeys, ...chainKeySet]);
        const openInterior = findOpenCells(rows, cols, forbiddenForIvy).filter(
          (pt) => pt.row >= 1 && pt.row <= rows - 2 && pt.col >= 1 && pt.col <= cols - 2
        );
        const ivyTargetCount =
          levelNumber === 18
            ? 3
            : levelNumber === 62 || levelNumber === 100
              ? 4
              : levelNumber === 75
                ? 3
                : Math.min(5, 3 + (chapter >= 3 ? 1 : 0));
        // Prefer clustered positions near the board center so vines spread predictably
        const cr = (rows - 1) / 2;
        const cc = (cols - 1) / 2;
        openInterior.sort(
          (a, b) =>
            Math.hypot(a.row - cr, a.col - cc) - Math.hypot(b.row - cr, b.col - cc)
        );
        const chosenIvy = openInterior.slice(0, ivyTargetCount);
        if (chosenIvy.length > 0) {
          ivy = chosenIvy;
          if (chapter >= 3 || bossWantsIvy) {
            ivySpecs = chosenIvy.map((pt, idx) => ({
              row: pt.row,
              col: pt.col,
              hp: levelNumber === 100 || idx % 2 === 0 ? 2 : 1,
            }));
          }
        }
      }

      const paced = paceLevelDifficulty(
        levelNumber,
        bp,
        frost?.length ?? 0,
        collectibles?.length ?? 0
      );

      // Build explicit gameplay objectives matching the level's identity
      const objectives: LevelObjective[] = [];
      if (isBoss || isMiniBoss) {
        if (levelNumber === 12) {
          if (stones.length > 0) objectives.push({ kind: 'stones', target: stones.length });
          if (chains.length > 0) objectives.push({ kind: 'chains', target: Math.min(3, chains.length) });
        } else if (levelNumber === 25) {
          if (frost && frost.length > 0) objectives.push({ kind: 'frost', target: frost.length });
          if (crates.length > 0) objectives.push({ kind: 'crates', target: crates.length });
        } else if (levelNumber === 37) {
          if (chains.length > 0) objectives.push({ kind: 'chains', target: Math.min(3, chains.length) });
          objectives.push({ kind: 'special', target: 2 });
        } else if (levelNumber === 50) {
          if (collectibles && collectibles.length > 0) objectives.push({ kind: 'deliver', target: collectibles.length });
          if (chains.length > 0) objectives.push({ kind: 'chains', target: Math.min(3, chains.length) });
        } else if (levelNumber === 62) {
          if (ivy && ivy.length > 0) objectives.push({ kind: 'ivy', target: ivy.length });
          if (stones.length > 0) objectives.push({ kind: 'stones', target: stones.length });
        } else if (levelNumber === 75) {
          if (frost && frost.length > 0) objectives.push({ kind: 'frost', target: frost.length });
          if (ivy && ivy.length > 0) objectives.push({ kind: 'ivy', target: ivy.length });
        } else if (levelNumber === 87) {
          if (collectibles && collectibles.length > 0) objectives.push({ kind: 'deliver', target: collectibles.length });
          if (chains.length > 0) objectives.push({ kind: 'chains', target: Math.min(3, chains.length) });
          objectives.push({ kind: 'special', target: 2 });
        } else if (levelNumber === 100) {
          if (collectibles && collectibles.length > 0) objectives.push({ kind: 'deliver', target: collectibles.length });
          if (frost && frost.length > 0) objectives.push({ kind: 'frost', target: frost.length });
          if (ivy && ivy.length > 0) objectives.push({ kind: 'ivy', target: ivy.length });
        }
      } else {
        if (collectibles && collectibles.length > 0) {
          objectives.push({ kind: 'deliver', target: collectibles.length });
        }
        if (frost && frost.length > 0) {
          objectives.push({ kind: 'frost', target: frost.length });
        }
        if (ivy && ivy.length > 0) {
          objectives.push({ kind: 'ivy', target: ivy.length });
        }
        if (archetype === 'color_harvest') {
          const targetColor = ALL_GEM_COLORS[(levelNumber + houseIdx) % bp.numColors];
          objectives.push({
            kind: 'color',
            color: targetColor,
            target: Math.min(24, 12 + chapter * 3),
          });
        }
        if (archetype === 'bomb_craft' || levelNumber === 4) {
          objectives.push({
            kind: 'special',
            target: levelNumber === 4 ? 1 : chapter >= 3 ? 3 : 2,
          });
        }
        if ((archetype === 'chain_break' || introMechanic === 'chains') && chains.length > 0) {
          objectives.push({ kind: 'chains', target: chains.length });
        }
        if ((archetype === 'stone_breaker' || introMechanic === 'stones') && stones.length > 0) {
          objectives.push({ kind: 'stones', target: stones.length });
        }
        if ((archetype === 'crate_hunt' || levelNumber <= 2) && crates.length > 0) {
          objectives.push({ kind: 'crates', target: crates.length });
        }
        if (archetype === 'conveyor_flow') {
          if (chains.length > 0) {
            objectives.push({ kind: 'chains', target: chains.length });
          } else {
            const targetColor = ALL_GEM_COLORS[(levelNumber + houseIdx) % bp.numColors];
            objectives.push({
              kind: 'color',
              color: targetColor,
              target: Math.min(20, 10 + chapter * 2),
            });
          }
          if (chapter <= 2 && crates.length > 0) {
            objectives.push({ kind: 'crates', target: crates.length });
          }
        }
      }
      // Every level always displays its 1★ score target cleanly
      objectives.push({ kind: 'score', target: paced.starThresholds[0] });

      const difficulty: 1 | 2 | 3 | 4 | 5 = isBoss
        ? 5
        : levelNumber <= 6
          ? 1
          : levelNumber <= 25
            ? 2
            : levelNumber <= 50
              ? 3
              : levelNumber <= 75
                ? 4
                : 5;

      const rewardTokens = isBoss ? (chapter >= 4 ? 3 : 2) : isMiniBoss ? 1 : 0;

      result.push({
        id: levelNumber,
        houseId: group.houseId,
        roomId: bp.roomId,
        titleKey: bp.titleKey,
        shape: effectiveShape,
        rows,
        cols,
        moves: paced.moves,
        numColors: bp.numColors,
        starThresholds: paced.starThresholds,
        holes: holes.length > 0 ? holes : undefined,
        stones: stones.length > 0 ? stones : undefined,
        chains: chains.length > 0 ? chains : undefined,
        chainSpecs,
        conveyors: conveyors.length > 0 ? conveyors : undefined,
        crates,
        frost,
        ivy,
        ivySpecs,
        collectibles,
        deliveryCols,
        archetype,
        chapter,
        difficulty,
        isBoss,
        isMiniBoss,
        introMechanic,
        tutorialTip,
        objectives,
        rewardTokens,
      });
    }
  }

  // Append Chapters 5–8 Master Tour levels (101–200)
  const masterLevels = buildMasterLevels101To200(shapeHoles);
  result.push(...masterLevels);

  // Sync each furniture slot's foundInLevel with the earliest campaign level containing its crate
  for (const slot of FURNITURE_CATALOG) {
    const firstLevel = result.find((lvl) =>
      lvl.crates.some((cr) => cr.furnitureId === slot.id)
    );
    if (firstLevel) {
      slot.foundInLevel = firstLevel.id;
    }
  }

  return result;
})();

export function getHouseById(houseId: string): HouseDef {
  return HOUSES.find((h) => h.id === houseId) ?? HOUSES[0];
}

export function getRoomById(roomId: string): RoomDef {
  return ROOMS.find((r) => r.id === roomId) ?? ROOMS[0];
}

export function getFurnitureById(id: string): FurnitureSlotDef | undefined {
  return FURNITURE_CATALOG.find((f) => f.id === id);
}

export function getLevelByIndex(index: number): LevelDef {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}

export function getLevelTitle(level: LevelDef, lang: Language): string {
  const entry = LEVEL_TITLES[level.titleKey];
  if (!entry) return lang === 'tr' ? `Bölüm ${level.id}` : `Level ${level.id}`;
  return entry[lang];
}

export function getHouseSlotIds(houseId: string): string[] {
  const house = getHouseById(houseId);
  return house.roomIds.flatMap((rid) => getRoomById(rid).slotIds);
}

export function isHouseComplete(houseId: string, placedStyles: Record<string, number>): boolean {
  const slotIds = getHouseSlotIds(houseId);
  return slotIds.length > 0 && slotIds.every((id) => placedStyles[id] !== undefined);
}

export function isRoomComplete(roomId: string, placedStyles: Record<string, number>): boolean {
  const room = getRoomById(roomId);
  return room.slotIds.length > 0 && room.slotIds.every((id) => placedStyles[id] !== undefined);
}

export function isHouseUnlocked(houseIndex: number, placedStyles: Record<string, number>): boolean {
  if (houseIndex <= 0) return true;
  for (let i = 0; i < houseIndex; i++) {
    if (!isHouseComplete(HOUSES[i].id, placedStyles)) {
      return false;
    }
  }
  return true;
}
