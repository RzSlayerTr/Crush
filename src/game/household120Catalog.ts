import type { AssetCategory, AssetRole, KenneyAssetDef } from './freePlacementTypes';

/**
 * Relative subdirectory for the additive Household-120 single-orientation furniture pack.
 * Kept pure (no Vite/DOM imports) so Node unit tests can validate every PNG on disk.
 */
export const HOUSEHOLD_120_ASSET_SUBDIR = 'Household-120';
export const HOUSEHOLD_120_DISK_DIR = 'src/assets/images/kenney-furniture/Isometric/Household-120';

interface H120RawDef {
  id: string;
  tr: string;
  en: string;
  category: AssetCategory;
  layer: KenneyAssetDef['layer'];
  role: AssetRole;
  filename: string;
  width: number;
  height: number;
  wTiles: number;
  dTiles: number;
  hTiles: number;
  supportsTabletop?: boolean;
  direction?: 'SW' | 'SE';
}

const RAW_H120_ITEMS: readonly H120RawDef[] = [
  { id: 'h120_clawfoot_bathtub', tr: 'Ayaklı Küvet', en: 'Clawfoot Bathtub', category: 'bathroom', layer: 'floor', role: 'furniture', filename: '01_clawfoot_bathtub.png', width: 254, height: 199, wTiles: 1, dTiles: 1.8, hTiles: 0.8 },
  { id: 'h120_computer_desk', tr: 'Bilgisayar Masası', en: 'Computer Desk', category: 'tables_desks', layer: 'floor', role: 'furniture', filename: '01_computer_desk.png', width: 173, height: 150, wTiles: 0.85, dTiles: 1.5, hTiles: 0.8, supportsTabletop: true },
  { id: 'h120_refrigerator_top_freezer', tr: 'Üst Donduruculu Buzdolabı', en: 'Top-Freezer Refrigerator', category: 'kitchen', layer: 'floor', role: 'appliance', filename: '01_refrigerator_top_freezer.png', width: 173, height: 266, wTiles: 0.9, dTiles: 1, hTiles: 2 },
  { id: 'h120_three_seat_sofa', tr: 'Üçlü Koltuk', en: 'Three-Seat Sofa', category: 'sofas_lounge', layer: 'floor', role: 'furniture', filename: '01_three_seat_sofa.png', width: 264, height: 201, wTiles: 0.95, dTiles: 2.1, hTiles: 0.9 },
  { id: 'h120_upright_vacuum_cleaner', tr: 'Dikey Süpürge', en: 'Upright Vacuum Cleaner', category: 'laundry', layer: 'floor', role: 'appliance', filename: '01_upright_vacuum_cleaner.png', width: 70, height: 121, wTiles: 0.45, dTiles: 0.45, hTiles: 1.1 },
  { id: 'h120_compact_loveseat', tr: 'İkili Koltuk', en: 'Compact Loveseat', category: 'sofas_lounge', layer: 'floor', role: 'furniture', filename: '02_compact_loveseat.png', width: 234, height: 199, wTiles: 0.9, dTiles: 1.6, hTiles: 0.9 },
  { id: 'h120_electric_oven_cooktop', tr: 'Elektrikli Ocaklı Fırın', en: 'Electric Oven Cooktop', category: 'kitchen', layer: 'floor', role: 'appliance', filename: '02_electric_oven_cooktop.png', width: 113, height: 126, wTiles: 0.9, dTiles: 0.9, hTiles: 1, supportsTabletop: true },
  { id: 'h120_glass_shower_enclosure', tr: 'Cam Duşakabin', en: 'Glass Shower Enclosure', category: 'bathroom', layer: 'floor', role: 'furniture', filename: '02_glass_shower_enclosure.png', width: 202, height: 275, wTiles: 1.2, dTiles: 1.2, hTiles: 2 },
  { id: 'h120_mop_and_wringer_bucket', tr: 'Paspas ve Sıkma Kovası', en: 'Mop and Wringer Bucket', category: 'laundry', layer: 'floor', role: 'decoration', filename: '02_mop_and_wringer_bucket.png', width: 100, height: 171, wTiles: 0.5, dTiles: 0.5, hTiles: 0.6 },
  { id: 'h120_swivel_office_chair', tr: 'Döner Çalışma Koltuğu', en: 'Swivel Office Chair', category: 'chairs_stools', layer: 'floor', role: 'furniture', filename: '02_swivel_office_chair.png', width: 125, height: 173, wTiles: 0.7, dTiles: 0.7, hTiles: 1 },
  { id: 'h120_closed_lid_toilet', tr: 'Klozet', en: 'Closed-Lid Toilet', category: 'bathroom', layer: 'floor', role: 'furniture', filename: '03_closed_lid_toilet.png', width: 99, height: 133, wTiles: 0.6, dTiles: 0.9, hTiles: 0.9 },
  { id: 'h120_countertop_microwave', tr: 'Tezgah Üstü Mikrodalga', en: 'Countertop Microwave', category: 'kitchen', layer: 'tabletop', role: 'appliance', filename: '03_countertop_microwave.png', width: 88, height: 79, wTiles: 0.5, dTiles: 0.4, hTiles: 0.35, supportsTabletop: false },
  { id: 'h120_desktop_monitor', tr: 'Masaüstü Monitör', en: 'Desktop Monitor', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '03_desktop_monitor.png', width: 83, height: 82, wTiles: 0.5, dTiles: 0.3, hTiles: 0.5, supportsTabletop: false },
  { id: 'h120_dustpan_and_hand_brush', tr: 'Farş ve El Fırçası', en: 'Dustpan and Hand Brush', category: 'laundry', layer: 'tabletop', role: 'tabletop', filename: '03_dustpan_and_hand_brush.png', width: 55, height: 55, wTiles: 0.4, dTiles: 0.4, hTiles: 0.3 },
  { id: 'h120_recliner_with_footrest', tr: 'Ayak Uzatmalı Berjer', en: 'Recliner with Footrest', category: 'sofas_lounge', layer: 'floor', role: 'furniture', filename: '03_recliner_with_footrest.png', width: 228, height: 218, wTiles: 1.25, dTiles: 1, hTiles: 1 },
  { id: 'h120_chaise_lounge', tr: 'Şezlong Koltuk', en: 'Chaise Lounge', category: 'sofas_lounge', layer: 'floor', role: 'furniture', filename: '04_chaise_lounge.png', width: 241, height: 197, wTiles: 1, dTiles: 1.8, hTiles: 0.8, direction: 'SE' },
  { id: 'h120_cleaning_spray_bottle', tr: 'Temizlik Spreyi', en: 'Cleaning Spray Bottle', category: 'laundry', layer: 'tabletop', role: 'tabletop', filename: '04_cleaning_spray_bottle.png', width: 30, height: 48, wTiles: 0.3, dTiles: 0.3, hTiles: 0.3 },
  { id: 'h120_computer_tower', tr: 'Bilgisayar Kasası', en: 'Computer Tower', category: 'tabletop_accessories', layer: 'floor', role: 'decoration', filename: '04_computer_tower.png', width: 68, height: 89, wTiles: 0.4, dTiles: 0.5, hTiles: 0.6 },
  { id: 'h120_coral_sink_vanity', tr: 'Banyo Lavabo Dolabı', en: 'Coral Sink Vanity', category: 'bathroom', layer: 'floor', role: 'furniture', filename: '04_coral_sink_vanity.png', width: 143, height: 177, wTiles: 0.8, dTiles: 0.8, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_dishwasher', tr: 'Bulaşık Makinesi', en: 'Dishwasher', category: 'kitchen', layer: 'floor', role: 'appliance', filename: '04_dishwasher.png', width: 102, height: 131, wTiles: 0.85, dTiles: 0.85, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_low_coffee_table', tr: 'Alçak Sehpa', en: 'Low Coffee Table', category: 'tables_desks', layer: 'floor', role: 'furniture', filename: '05_low_coffee_table.png', width: 177, height: 131, wTiles: 0.8, dTiles: 1.2, hTiles: 0.45 },
  { id: 'h120_mirrored_medicine_cabinet', tr: 'Aynalı Dolap', en: 'Mirrored Medicine Cabinet', category: 'bathroom', layer: 'wall', role: 'wall_ceiling', filename: '05_mirrored_medicine_cabinet.png', width: 90, height: 127, wTiles: 0.5, dTiles: 0.2, hTiles: 0.6 },
  { id: 'h120_open_laptop', tr: 'Açık Dizüstü Bilgisayar', en: 'Open Laptop', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '05_open_laptop.png', width: 60, height: 57, wTiles: 0.4, dTiles: 0.35, hTiles: 0.2 },
  { id: 'h120_open_laundry_basket', tr: 'Çamaşır Sepeti', en: 'Open Laundry Basket', category: 'laundry', layer: 'floor', role: 'decoration', filename: '05_open_laundry_basket.png', width: 94, height: 78, wTiles: 0.6, dTiles: 0.6, hTiles: 0.4 },
  { id: 'h120_sink_base_cabinet', tr: 'Evye Alt Dolabı', en: 'Sink Base Cabinet', category: 'kitchen', layer: 'floor', role: 'furniture', filename: '05_sink_base_cabinet.png', width: 163, height: 177, wTiles: 0.9, dTiles: 0.9, hTiles: 0.9 },
  { id: 'h120_detergent_jug', tr: 'Çamaşır Deterjanı Bidonu', en: 'Detergent Jug', category: 'laundry', layer: 'tabletop', role: 'tabletop', filename: '06_detergent_jug.png', width: 44, height: 58, wTiles: 0.35, dTiles: 0.35, hTiles: 0.4 },
  { id: 'h120_drawer_base_cabinet', tr: 'Çekmeceli Dolap', en: 'Drawer Base Cabinet', category: 'cabinets_storage', layer: 'floor', role: 'furniture', filename: '06_drawer_base_cabinet.png', width: 112, height: 125, wTiles: 0.85, dTiles: 0.85, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_keyboard_mouse_set', tr: 'Klavye ve Fare', en: 'Keyboard & Mouse Set', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '06_keyboard_mouse_set.png', width: 60, height: 44, wTiles: 0.4, dTiles: 0.25, hTiles: 0.1 },
  { id: 'h120_oak_linen_cupboard', tr: 'Ahşap Çarşaf Dolabı', en: 'Oak Linen Cupboard', category: 'cabinets_storage', layer: 'floor', role: 'furniture', filename: '06_oak_linen_cupboard.png', width: 125, height: 201, wTiles: 0.9, dTiles: 0.9, hTiles: 1.8 },
  { id: 'h120_corner_base_cabinet', tr: 'Köşe Alt Dolap', en: 'Corner Base Cabinet', category: 'cabinets_storage', layer: 'floor', role: 'furniture', filename: '07_corner_base_cabinet.png', width: 191, height: 168, wTiles: 0.9, dTiles: 0.9, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_folded_bath_towels', tr: 'Katlanmış Banyo Havluları', en: 'Folded Bath Towels', category: 'bathroom', layer: 'tabletop', role: 'tabletop', filename: '07_folded_bath_towels.png', width: 69, height: 63, wTiles: 0.35, dTiles: 0.35, hTiles: 0.25 },
  { id: 'h120_front_loading_washing_machine', tr: 'Ön Yüklemeli Çamaşır Makinesi', en: 'Front-Loading Washing Machine', category: 'laundry', layer: 'floor', role: 'appliance', filename: '07_front_loading_washing_machine.png', width: 113, height: 140, wTiles: 0.85, dTiles: 0.85, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_widescreen_television', tr: 'Geniş Ekran Televizyon', en: 'Widescreen Television', category: 'tabletop_accessories', layer: 'tabletop', role: 'appliance', filename: '07_widescreen_television.png', width: 127, height: 121, wTiles: 1.1, dTiles: 0.4, hTiles: 0.8 },
  { id: 'h120_game_console_controller_set', tr: 'Oyun Konsolu ve Kolu', en: 'Game Console & Controller', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '08_game_console_controller_set.png', width: 77, height: 84, wTiles: 0.35, dTiles: 0.35, hTiles: 0.25 },
  { id: 'h120_lidded_wicker_hamper', tr: 'Kapaklı Hasır Sepet', en: 'Lidded Wicker Hamper', category: 'laundry', layer: 'floor', role: 'decoration', filename: '08_lidded_wicker_hamper.png', width: 76, height: 94, wTiles: 0.5, dTiles: 0.5, hTiles: 0.7 },
  { id: 'h120_tumble_dryer', tr: 'Kurutma Makinesi', en: 'Tumble Dryer', category: 'laundry', layer: 'floor', role: 'appliance', filename: '08_tumble_dryer.png', width: 105, height: 138, wTiles: 0.85, dTiles: 0.85, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_wall_cupboard', tr: 'Duvar Dolabı', en: 'Wall Cupboard', category: 'cabinets_storage', layer: 'wall', role: 'wall_ceiling', filename: '08_wall_cupboard.png', width: 118, height: 113, wTiles: 1, dTiles: 0.4, hTiles: 0.8 },
  { id: 'h120_bookshelf_speaker_pair', tr: 'Kitaplık Hoparlör Çifti', en: 'Bookshelf Speaker Pair', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '09_bookshelf_speaker_pair.png', width: 87, height: 77, wTiles: 0.4, dTiles: 0.3, hTiles: 0.4 },
  { id: 'h120_dish_drying_rack', tr: 'Bulaşık Kurutmalığı', en: 'Dish Drying Rack', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '09_dish_drying_rack.png', width: 78, height: 68, wTiles: 0.5, dTiles: 0.4, hTiles: 0.3 },
  { id: 'h120_tall_pantry_cabinet', tr: 'Yüksek Kiler Dolabı', en: 'Tall Pantry Cabinet', category: 'cabinets_storage', layer: 'floor', role: 'furniture', filename: '09_tall_pantry_cabinet.png', width: 120, height: 222, wTiles: 0.9, dTiles: 0.9, hTiles: 1.8 },
  { id: 'h120_utility_sink', tr: 'Ev Tipi Evye', en: 'Utility Sink', category: 'bathroom', layer: 'floor', role: 'furniture', filename: '09_utility_sink.png', width: 114, height: 142, wTiles: 0.9, dTiles: 0.9, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_folding_clothes_drying_rack', tr: 'Katlanır Çamaşır Kurutmalığı', en: 'Folding Clothes Drying Rack', category: 'laundry', layer: 'floor', role: 'furniture', filename: '10_folding_clothes_drying_rack.png', width: 186, height: 192, wTiles: 1, dTiles: 1, hTiles: 0.8 },
  { id: 'h120_kitchen_island', tr: 'Mutfak Adası', en: 'Kitchen Island', category: 'kitchen', layer: 'floor', role: 'furniture', filename: '10_kitchen_island.png', width: 257, height: 235, wTiles: 1, dTiles: 1.8, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_two_slot_toaster', tr: 'İki Dilim Ekmek Kızartma Makinesi', en: 'Two-Slot Toaster', category: 'kitchen', layer: 'tabletop', role: 'appliance', filename: '10_two_slot_toaster.png', width: 52, height: 51, wTiles: 0.4, dTiles: 0.3, hTiles: 0.3 },
  { id: 'h120_wireless_router', tr: 'Kablosuz Yönlendirici', en: 'Wireless Router', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '10_wireless_router.png', width: 47, height: 49, wTiles: 0.35, dTiles: 0.35, hTiles: 0.3 },
  { id: 'h120_desktop_printer', tr: 'Masaüstü Yazıcı', en: 'Desktop Printer', category: 'tabletop_accessories', layer: 'tabletop', role: 'appliance', filename: '11_desktop_printer.png', width: 73, height: 68, wTiles: 0.6, dTiles: 0.5, hTiles: 0.4 },
  { id: 'h120_dining_table', tr: 'Yemek Masası', en: 'Dining Table', category: 'tables_desks', layer: 'floor', role: 'furniture', filename: '11_dining_table.png', width: 213, height: 183, wTiles: 1, dTiles: 1.8, hTiles: 0.8, supportsTabletop: true },
  { id: 'h120_electric_kettle', tr: 'Elektrikli Su Isıtıcısı', en: 'Electric Kettle', category: 'kitchen', layer: 'tabletop', role: 'appliance', filename: '11_electric_kettle.png', width: 49, height: 55, wTiles: 0.35, dTiles: 0.35, hTiles: 0.35 },
  { id: 'h120_laundry_folding_counter', tr: 'Çamaşır Katlama Tezgahı', en: 'Laundry Folding Counter', category: 'laundry', layer: 'floor', role: 'furniture', filename: '11_laundry_folding_counter.png', width: 199, height: 179, wTiles: 0.9, dTiles: 1.5, hTiles: 0.9, supportsTabletop: true },
  { id: 'h120_dining_chair', tr: 'Yemek Sandalyesi', en: 'Dining Chair', category: 'chairs_stools', layer: 'floor', role: 'furniture', filename: '12_dining_chair.png', width: 94, height: 133, wTiles: 0.6, dTiles: 0.6, hTiles: 0.9 },
  { id: 'h120_pedal_trash_can', tr: 'Pedallı Çöp Kovası', en: 'Pedal Trash Can', category: 'laundry', layer: 'floor', role: 'decoration', filename: '12_pedal_trash_can.png', width: 59, height: 89, wTiles: 0.4, dTiles: 0.4, hTiles: 0.5 },
  { id: 'h120_tabletop_fan', tr: 'Masa Fanı', en: 'Tabletop Fan', category: 'tables_desks', layer: 'tabletop', role: 'appliance', filename: '12_tabletop_fan.png', width: 60, height: 69, wTiles: 0.4, dTiles: 0.35, hTiles: 0.45 },
  { id: 'h120_wall_laundry_cupboard', tr: 'Çamaşır Odası Duvar Dolabı', en: 'Wall Laundry Cupboard', category: 'laundry', layer: 'wall', role: 'wall_ceiling', filename: '12_wall_laundry_cupboard.png', width: 105, height: 124, wTiles: 1, dTiles: 0.4, hTiles: 0.8 },
  { id: 'h120_bar_stool', tr: 'Bar Taburesi', en: 'Bar Stool', category: 'chairs_stools', layer: 'floor', role: 'furniture', filename: '13_bar_stool.png', width: 87, height: 122, wTiles: 0.5, dTiles: 0.5, hTiles: 0.9 },
  { id: 'h120_brass_floor_lamp', tr: 'Pirinç Ayaklı Lamba', en: 'Brass Floor Lamp', category: 'floor_lighting', layer: 'floor', role: 'furniture', filename: '13_brass_floor_lamp.png', width: 85, height: 216, wTiles: 0.4, dTiles: 0.4, hTiles: 1.7 },
  { id: 'h120_rubber_plunger', tr: 'Pompa', en: 'Rubber Plunger', category: 'bathroom', layer: 'floor', role: 'decoration', filename: '13_rubber_plunger.png', width: 45, height: 68, wTiles: 0.35, dTiles: 0.35, hTiles: 0.7 },
  { id: 'h120_toilet_paper_stand', tr: 'Tuvalet Kağıtlığı', en: 'Toilet Paper Stand', category: 'bathroom', layer: 'floor', role: 'decoration', filename: '13_toilet_paper_stand.png', width: 54, height: 89, wTiles: 0.35, dTiles: 0.35, hTiles: 0.6 },
  { id: 'h120_adjustable_desk_lamp', tr: 'Ayarlanabilir Çalışma Lambası', en: 'Adjustable Desk Lamp', category: 'tabletop_accessories', layer: 'tabletop', role: 'appliance', filename: '14_adjustable_desk_lamp.png', width: 54, height: 73, wTiles: 0.35, dTiles: 0.35, hTiles: 0.5 },
  { id: 'h120_frying_pan', tr: 'Kızartma Tavası', en: 'Frying Pan', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '14_frying_pan.png', width: 73, height: 57, wTiles: 0.5, dTiles: 0.4, hTiles: 0.15 },
  { id: 'h120_soap_dispenser', tr: 'Sıvı Sabunluk', en: 'Soap Dispenser', category: 'bathroom', layer: 'tabletop', role: 'tabletop', filename: '14_soap_dispenser.png', width: 30, height: 41, wTiles: 0.3, dTiles: 0.3, hTiles: 0.35 },
  { id: 'h120_toilet_brush_holder', tr: 'Tuvalet Fırçalığı', en: 'Toilet Brush Holder', category: 'bathroom', layer: 'floor', role: 'decoration', filename: '14_toilet_brush_holder.png', width: 40, height: 67, wTiles: 0.35, dTiles: 0.35, hTiles: 0.4 },
  { id: 'h120_lidded_stockpot', tr: 'Kapaklı Tencere', en: 'Lidded Stockpot', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '15_lidded_stockpot.png', width: 71, height: 61, wTiles: 0.45, dTiles: 0.45, hTiles: 0.35 },
  { id: 'h120_round_wall_clock', tr: 'Yuvarlak Duvar Saati', en: 'Round Wall Clock', category: 'plants_decor', layer: 'wall', role: 'wall_ceiling', filename: '15_round_wall_clock.png', width: 53, height: 57, wTiles: 0.4, dTiles: 0.2, hTiles: 0.4 },
  { id: 'h120_toothbrush_cup', tr: 'Diş Fırçalık', en: 'Toothbrush Cup', category: 'bathroom', layer: 'tabletop', role: 'tabletop', filename: '15_toothbrush_cup.png', width: 30, height: 42, wTiles: 0.3, dTiles: 0.3, hTiles: 0.25 },
  { id: 'h120_woven_bath_mat', tr: 'Örme Banyo Paspası', en: 'Woven Bath Mat', category: 'rugs', layer: 'rug', role: 'decoration', filename: '15_woven_bath_mat.png', width: 107, height: 69, wTiles: 0.8, dTiles: 0.6, hTiles: 0.05 },
  { id: 'h120_digital_bathroom_scale', tr: 'Dijital Banyo Baskülü', en: 'Digital Bathroom Scale', category: 'bathroom', layer: 'floor', role: 'decoration', filename: '16_digital_bathroom_scale.png', width: 60, height: 45, wTiles: 0.5, dTiles: 0.4, hTiles: 0.1 },
  { id: 'h120_saucepan', tr: 'Sos Tenceresi', en: 'Saucepan', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '16_saucepan.png', width: 56, height: 49, wTiles: 0.45, dTiles: 0.35, hTiles: 0.2 },
  { id: 'h120_twin_bell_alarm_clock', tr: 'Çift Çan Çalar Saat', en: 'Twin Bell Alarm Clock', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '16_twin_bell_alarm_clock.png', width: 35, height: 43, wTiles: 0.3, dTiles: 0.3, hTiles: 0.3 },
  { id: 'h120_wall_shower_caddy', tr: 'Duş Rafı', en: 'Wall Shower Caddy', category: 'bathroom', layer: 'wall', role: 'wall_ceiling', filename: '16_wall_shower_caddy.png', width: 55, height: 72, wTiles: 0.5, dTiles: 0.2, hTiles: 0.5 },
  { id: 'h120_freestanding_photo_frame_pair', tr: 'Çerçeveli Fotoğraf İkilisi', en: 'Photo Frame Pair', category: 'plants_decor', layer: 'tabletop', role: 'tabletop', filename: '17_freestanding_photo_frame_pair.png', width: 55, height: 46, wTiles: 0.4, dTiles: 0.3, hTiles: 0.3 },
  { id: 'h120_handheld_hair_dryer', tr: 'El Kurutma Makinesi', en: 'Handheld Hair Dryer', category: 'bathroom', layer: 'tabletop', role: 'appliance', filename: '17_handheld_hair_dryer.png', width: 53, height: 49, wTiles: 0.35, dTiles: 0.3, hTiles: 0.25 },
  { id: 'h120_knife_block', tr: 'Bıçak Bloku', en: 'Knife Block', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '17_knife_block.png', width: 44, height: 61, wTiles: 0.35, dTiles: 0.3, hTiles: 0.35 },
  { id: 'h120_television_remote', tr: 'Televizyon Kumandası', en: 'Television Remote', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '17_television_remote.png', width: 41, height: 39, wTiles: 0.3, dTiles: 0.25, hTiles: 0.05 },
  { id: 'h120_cutting_board', tr: 'Kesme Tahtası', en: 'Cutting Board', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '18_cutting_board.png', width: 65, height: 46, wTiles: 0.4, dTiles: 0.3, hTiles: 0.1 },
  { id: 'h120_electric_iron', tr: 'Ütü', en: 'Electric Iron', category: 'laundry', layer: 'tabletop', role: 'appliance', filename: '18_electric_iron.png', width: 53, height: 48, wTiles: 0.35, dTiles: 0.35, hTiles: 0.3 },
  { id: 'h120_potted_monstera', tr: 'Monstera Saksı Bitkisi', en: 'Potted Monstera', category: 'plants_decor', layer: 'floor', role: 'decoration', filename: '18_potted_monstera.png', width: 125, height: 131, wTiles: 0.5, dTiles: 0.5, hTiles: 0.7 },
  { id: 'h120_tissue_box', tr: 'Kutu Mendil', en: 'Tissue Box', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '18_tissue_box.png', width: 46, height: 43, wTiles: 0.35, dTiles: 0.3, hTiles: 0.25 },
  { id: 'h120_copper_pendant_lamp', tr: 'Bakır Sarkıt Lamba', en: 'Copper Pendant Lamp', category: 'wall_ceiling_lighting', layer: 'ceiling', role: 'wall_ceiling', filename: '19_copper_pendant_lamp.png', width: 70, height: 92, wTiles: 0.5, dTiles: 0.5, hTiles: 1 },
  { id: 'h120_metal_colander', tr: 'Metal Süzgeç', en: 'Metal Colander', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '19_metal_colander.png', width: 60, height: 50, wTiles: 0.4, dTiles: 0.4, hTiles: 0.25 },
  { id: 'h120_power_strip', tr: 'Uzatmalı Priz', en: 'Power Strip', category: 'tabletop_accessories', layer: 'floor', role: 'decoration', filename: '19_power_strip.png', width: 46, height: 39, wTiles: 0.4, dTiles: 0.3, hTiles: 0.1 },
  { id: 'h120_shampoo_conditioner_pair', tr: 'Şampuan ve Saç Kremi', en: 'Shampoo & Conditioner Pair', category: 'bathroom', layer: 'tabletop', role: 'tabletop', filename: '19_shampoo_conditioner_pair.png', width: 39, height: 44, wTiles: 0.3, dTiles: 0.3, hTiles: 0.35 },
  { id: 'h120_cylindrical_smart_speaker', tr: 'Akıllı Hoparlör', en: 'Smart Speaker', category: 'tabletop_accessories', layer: 'tabletop', role: 'appliance', filename: '20_cylindrical_smart_speaker.png', width: 32, height: 40, wTiles: 0.3, dTiles: 0.3, hTiles: 0.35 },
  { id: 'h120_folded_ironing_board', tr: 'Katlanmış Ütü Masası', en: 'Folded Ironing Board', category: 'laundry', layer: 'floor', role: 'furniture', filename: '20_folded_ironing_board.png', width: 76, height: 143, wTiles: 0.8, dTiles: 0.8, hTiles: 0.7 },
  { id: 'h120_hanging_towel_rail', tr: 'Askılı Havluluk', en: 'Hanging Towel Rail', category: 'bathroom', layer: 'wall', role: 'wall_ceiling', filename: '20_hanging_towel_rail.png', width: 84, height: 84, wTiles: 0.6, dTiles: 0.2, hTiles: 0.3 },
  { id: 'h120_pantry_canister_group', tr: 'Kiler Kavanoz Grubu', en: 'Pantry Canister Group', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '20_pantry_canister_group.png', width: 70, height: 60, wTiles: 0.4, dTiles: 0.3, hTiles: 0.35 },
  { id: 'h120_dinner_plate_stack', tr: 'Yemek Tabağı Yığını', en: 'Dinner Plate Stack', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '21_dinner_plate_stack.png', width: 55, height: 47, wTiles: 0.35, dTiles: 0.35, hTiles: 0.25 },
  { id: 'h120_headphones_on_stand', tr: 'Stantlı Kulaklık', en: 'Headphones on Stand', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '21_headphones_on_stand.png', width: 46, height: 54, wTiles: 0.35, dTiles: 0.35, hTiles: 0.45 },
  { id: 'h120_slatted_bath_stool', tr: 'Ahşap Banyo Taburesi', en: 'Slatted Bath Stool', category: 'bathroom', layer: 'floor', role: 'furniture', filename: '21_slatted_bath_stool.png', width: 89, height: 88, wTiles: 0.5, dTiles: 0.5, hTiles: 0.5 },
  { id: 'h120_sneaker_pair', tr: 'Spor Ayakkabı İkilisi', en: 'Sneaker Pair', category: 'plants_decor', layer: 'floor', role: 'decoration', filename: '21_sneaker_pair.png', width: 64, height: 52, wTiles: 0.4, dTiles: 0.4, hTiles: 0.2 },
  { id: 'h120_cutlery_organizer', tr: 'Çatal Bıçak Düzenleyici', en: 'Cutlery Organizer', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '22_cutlery_organizer.png', width: 65, height: 55, wTiles: 0.4, dTiles: 0.35, hTiles: 0.15 },
  { id: 'h120_key_tray', tr: 'Anahtarlık Tepsisi', en: 'Key Tray', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '22_key_tray.png', width: 44, height: 36, wTiles: 0.35, dTiles: 0.3, hTiles: 0.1 },
  { id: 'h120_laundry_powder_tin', tr: 'Toz Deterjan Kutusu', en: 'Laundry Powder Tin', category: 'laundry', layer: 'tabletop', role: 'tabletop', filename: '22_laundry_powder_tin.png', width: 52, height: 61, wTiles: 0.35, dTiles: 0.3, hTiles: 0.35 },
  { id: 'h120_smartphone_charging_dock', tr: 'Akıllı Telefon Şarj Standı', en: 'Smartphone Charging Dock', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '22_smartphone_charging_dock.png', width: 34, height: 43, wTiles: 0.3, dTiles: 0.3, hTiles: 0.25 },
  { id: 'h120_clothespin_basket', tr: 'Mandal Sepeti', en: 'Clothespin Basket', category: 'laundry', layer: 'tabletop', role: 'tabletop', filename: '23_clothespin_basket.png', width: 50, height: 45, wTiles: 0.35, dTiles: 0.35, hTiles: 0.25 },
  { id: 'h120_handheld_game_console', tr: 'El Oyun Konsolu', en: 'Handheld Game Console', category: 'tabletop_accessories', layer: 'tabletop', role: 'tabletop', filename: '23_handheld_game_console.png', width: 45, height: 37, wTiles: 0.35, dTiles: 0.25, hTiles: 0.1 },
  { id: 'h120_reusable_grocery_bag', tr: 'Alışveriş Çantası', en: 'Reusable Grocery Bag', category: 'plants_decor', layer: 'floor', role: 'decoration', filename: '23_reusable_grocery_bag.png', width: 64, height: 74, wTiles: 0.4, dTiles: 0.4, hTiles: 0.35 },
  { id: 'h120_water_jug', tr: 'Su Sürahisi', en: 'Water Jug', category: 'kitchen', layer: 'tabletop', role: 'tabletop', filename: '23_water_jug.png', width: 42, height: 49, wTiles: 0.35, dTiles: 0.35, hTiles: 0.4 },
  { id: 'h120_bathrobe_on_hook', tr: 'Asılı Bornoz', en: 'Bathrobe on Hook', category: 'bathroom', layer: 'wall', role: 'wall_ceiling', filename: '24_bathrobe_on_hook.png', width: 85, height: 146, wTiles: 0.5, dTiles: 0.2, hTiles: 1 },
  { id: 'h120_delivery_box', tr: 'Kargo Kutusu', en: 'Delivery Box', category: 'plants_decor', layer: 'floor', role: 'decoration', filename: '24_delivery_box.png', width: 85, height: 83, wTiles: 0.5, dTiles: 0.5, hTiles: 0.4 },
  { id: 'h120_portable_radio', tr: 'Taşınabilir Radyo', en: 'Portable Radio', category: 'tabletop_accessories', layer: 'tabletop', role: 'appliance', filename: '24_portable_radio.png', width: 46, height: 53, wTiles: 0.4, dTiles: 0.3, hTiles: 0.3 },
];

export const HOUSEHOLD_120_CATALOG: readonly KenneyAssetDef[] = RAW_H120_ITEMS.map((item) => {
  const dir = item.direction ?? 'SW';
  return {
    id: item.id,
    name: {
      tr: item.tr,
      en: item.en,
    },
    category: item.category,
    role: item.role as Exclude<AssetRole, 'structural'>,
    layer: item.layer,
    roomTags: [item.category],
    availableDirections: [dir],
    missingDirections: ['NE', 'SE', 'NW'].filter((d) => d !== dir) as any,
    rotationMode: 'fixed' as const,
    renderMeta: {
      [dir]: {
        filename: `${HOUSEHOLD_120_ASSET_SUBDIR}/${item.filename}`,
        widthPx: item.width,
        heightPx: item.height,
        anchorXRatio: 0.5,
        anchorYRatio: 0.6,
        provisional: true,
      },
    },
    footprint: {
      widthTiles: item.wTiles,
      depthTiles: item.dTiles,
      heightTiles: item.hTiles,
      provisional: true,
    },
    supportsTabletop: item.supportsTabletop ?? false,
    canPlaceIndependently: true,
    calibrationStatus: 'provisional' as const,
  };
});

const H120_MAP = new Map<string, KenneyAssetDef>(HOUSEHOLD_120_CATALOG.map((a) => [a.id, a]));

export function getHousehold120AssetById(assetId: string): KenneyAssetDef | undefined {
  return H120_MAP.get(assetId);
}
