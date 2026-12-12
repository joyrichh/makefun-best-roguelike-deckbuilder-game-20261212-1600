export const CARDS = {
  needle: { name: 'Sounding Needle', cost: 1, kind: 'attack', art: 'needle', text: 'Deal 5 damage. Apply 2 Ink.', damage: 5, ink: 2, rarity: 'Chartwork' },
  guard: { name: 'Breakwater', cost: 1, kind: 'skill', art: 'wave', text: 'Gain 7 Guard. Shelter from the coming tide.', block: 7, rarity: 'Chartwork' },
  survey: { name: 'Survey the Deep', cost: 0, kind: 'skill', art: 'eye', text: 'Apply 2 Ink. Draw 1 card.', ink: 2, draw: 1, rarity: 'Chartwork' },
  riptide: { name: 'Riptide', cost: 1, kind: 'attack', art: 'whorl', text: 'Deal 6 damage. Consume Ink: +4 damage per Ink.', damage: 6, cash: 4, rarity: 'Uncommon' },
  bearing: { name: 'Bearing Shot', cost: 1, kind: 'attack', art: 'compass', text: 'Deal 8 damage. Mark the target: attacks deal +2.', damage: 8, mark: true, rarity: 'Chartwork' },
  tidewall: { name: 'Tidewall', cost: 1, kind: 'skill', art: 'anchor', text: 'Gain 6 Guard. Consume Ink: +3 Guard each, draw 1 per 2 (max 2).', block: 6, cashBlock: 3, cashDraw: 0.5, rarity: 'Uncommon' },
  bloom: { name: 'Midnight Bloom', cost: 1, kind: 'skill', art: 'bloom', text: 'Apply 3 Ink to ALL enemies. Draw 1 card.', ink: 3, all: true, draw: 1, rarity: 'Uncommon' },
  reckoning: { name: 'Dead Reckoning', cost: 2, kind: 'attack', art: 'skull', text: 'Deal 14 damage. Consume Ink: +5 damage per Ink.', damage: 14, cash: 5, rarity: 'Rare' },
  wind: { name: 'A Second Wind', cost: 0, kind: 'skill', art: 'sail', text: 'Draw 2 cards. Exhaust until the next encounter.', draw: 2, exhaust: true, rarity: 'Uncommon' },
  crosscurrent: { name: 'Crosscurrent', cost: 1, kind: 'attack', art: 'cross', text: 'Deal 7 damage to ALL enemies.', damage: 7, all: true, rarity: 'Uncommon' },
  stars: { name: 'Borrowed Stars', cost: 1, kind: 'skill', art: 'stars', text: 'Gain 2 Oil. Draw 1 card. Exhaust.', energy: 2, draw: 1, exhaust: true, rarity: 'Rare' },
  anchorage: { name: 'Safe Anchorage', cost: 1, kind: 'skill', art: 'harbor', text: 'Gain 11 Guard. Restore 2 hull.', block: 11, heal: 2, rarity: 'Rare' },
  harpoon: { name: 'Saltglass Harpoon', cost: 1, kind: 'attack', art: 'harpoon', text: 'Deal 10 damage. Apply 1 Ink.', damage: 10, ink: 1, rarity: 'Uncommon' },
  lantern: { name: 'Lantern Wake', cost: 0, kind: 'skill', art: 'lantern', text: 'Apply 1 Ink to ALL enemies. Gain 3 Guard.', ink: 1, all: true, block: 3, rarity: 'Uncommon' },
  maelstrom: { name: 'The Last Current', cost: 2, kind: 'attack', art: 'whorl', text: 'Deal 10 damage to ALL. Consume their Ink: +4 each.', damage: 10, cash: 4, all: true, rarity: 'Rare' },
  salvage: { name: 'Sunken Treasure', cost: 0, kind: 'skill', art: 'pearl', text: 'Gain 5 coins. Draw 1 card. Exhaust.', gold: 5, draw: 1, exhaust: true, rarity: 'Uncommon' },
};

export const STARTER_DECK = ['needle', 'needle', 'needle', 'guard', 'guard', 'guard', 'survey', 'survey', 'riptide', 'riptide', 'bearing', 'tidewall'];

export const RELICS = {
  compass: { name: 'Wayfinder’s Compass', icon: 'compass', text: 'Your first Ink application each encounter adds 1 extra Ink.' },
  anchor: { name: 'Pearl Anchor', icon: 'anchor', text: 'Begin every turn with 4 Guard.' },
  glass: { name: 'Stormglass Lantern', icon: 'lantern', text: 'Gain 1 extra Oil on the first turn of each encounter.' },
  quill: { name: 'Siren’s Quill', icon: 'needle', text: 'Restore 5 hull after every victory.' },
  eye: { name: 'The Amber Eye', icon: 'eye', text: 'Ink-consuming attacks deal 4 extra damage.' },
  clock: { name: 'Mariner’s Hourglass', icon: 'stars', text: 'Draw 1 extra card at the start of each turn.' },
};

export const ENEMIES = {
  crab: { name: 'Reefclaw Raider', hp: 31, art: 'crab', moves: [{ type: 'attack', value: 8 }, { type: 'guard', value: 7 }, { type: 'attack', value: 11 }] },
  wraith: { name: 'Lantern Drifter', hp: 27, art: 'wraith', moves: [{ type: 'attack', value: 7 }, { type: 'ink', value: 2 }, { type: 'attack', value: 10 }] },
  eel: { name: 'Gilded Morrow', hp: 42, art: 'eel', moves: [{ type: 'attack', value: 10 }, { type: 'attack', value: 6, hits: 2 }, { type: 'guard', value: 9 }] },
  sentinel: { name: 'The Bellkeeper', hp: 75, art: 'sentinel', moves: [{ type: 'attack', value: 14 }, { type: 'guard', value: 12 }, { type: 'attack', value: 9, hits: 2 }] },
  boss: { name: 'The Drowned Meridian', hp: 154, art: 'boss', moves: [{ type: 'attack', value: 18 }, { type: 'summon', value: 8 }, { type: 'attack', value: 12, hits: 2 }, { type: 'attack', value: 26 }] },
};

export const ROOMS = [
  { id: 'a', row: 0, col: 1, type: 'fight', name: 'The Shallows' },
  { id: 'b', row: 1, col: 0, type: 'fight', name: 'Razorwake Reef' },
  { id: 'c', row: 1, col: 1, type: 'event', name: 'The Bottle Library' },
  { id: 'd', row: 1, col: 2, type: 'shop', name: 'The Floating Market' },
  { id: 'e', row: 2, col: 0, type: 'elite', name: 'The Sunken Belfry' },
  { id: 'f', row: 2, col: 1, type: 'fight', name: 'The Salt Reach' },
  { id: 'g', row: 2, col: 2, type: 'rest', name: 'Stillwater Cove' },
  { id: 'h', row: 3, col: 0, type: 'rest', name: 'The Quiet Anchorage' },
  { id: 'i', row: 3, col: 1, type: 'shop', name: 'The Quill Exchange' },
  { id: 'j', row: 3, col: 2, type: 'elite', name: 'The Hollow Lighthouse' },
  { id: 'k', row: 4, col: 0, type: 'fight', name: 'Wreckwater Pass' },
  { id: 'l', row: 4, col: 1, type: 'event', name: 'A Message in Ink' },
  { id: 'm', row: 4, col: 2, type: 'fight', name: 'The Teeth of Dawn' },
  { id: 'n', row: 5, col: 0, type: 'rest', name: 'Last Light Harbor' },
  { id: 'o', row: 5, col: 1, type: 'elite', name: 'The Marrow Gate' },
  { id: 'p', row: 5, col: 2, type: 'rest', name: 'Pilgrim’s Rest' },
  { id: 'boss', row: 6, col: 1, type: 'boss', name: 'The Drowned Meridian' },
];

export const ROOM_LABELS = { fight: 'Encounter', elite: 'Elite', rest: 'Sanctuary', event: 'Discovery', shop: 'Merchant', boss: 'Final guardian' };
export const REWARD_POOL = Object.keys(CARDS).filter((key) => !['needle', 'guard', 'survey'].includes(key));
