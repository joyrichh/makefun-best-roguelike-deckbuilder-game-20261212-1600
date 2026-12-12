import { CARDS, ENEMIES, RELICS, ROOMS, STARTER_DECK, REWARD_POOL } from './data.js';

export function createRun(seed = Date.now() % 1000000) {
  return {
    version: 1, seed, rng: seed || 1, screen: 'map', hp: 72, maxHp: 72, gold: 56,
    deck: STARTER_DECK.map((id) => ({ id, upgraded: false })), relics: ['compass'], path: [],
    hand: [], draw: [], discard: [], exhaust: [], enemies: [], target: 0, energy: 3, maxEnergy: 3,
    block: 0, turn: 1, combo: 0, totalCombos: 0, damageDealt: 0, cardsPlayed: 0,
    victories: 0, firstInk: true, reward: null, modal: null, message: 'Every lost island begins with a single line.',
    log: [], eventUsed: false, campUsed: false, shop: null, selectedCard: null, selectedRelic: null,
  };
}

export function random(state) {
  state.rng = (Math.imul(state.rng, 1664525) + 1013904223) >>> 0;
  return state.rng / 4294967296;
}

export function shuffle(state, values) {
  const result = values.slice();
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random(state) * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function availableRooms(state) {
  if (state.path.length === 0) return ROOMS.filter((room) => room.row === 0);
  const last = ROOMS.find((room) => room.id === state.path.at(-1));
  return ROOMS.filter((room) => room.row === last.row + 1 && (room.type === 'boss' || Math.abs(room.col - last.col) <= 1));
}

export function getCard(card) {
  const data = CARDS[card.id];
  const boost = card.upgraded ? 3 : 0;
  return {
    ...data, id: card.id, upgraded: card.upgraded,
    name: data.name + (card.upgraded ? ' +' : ''),
    damage: data.damage ? data.damage + boost : 0,
    block: data.block ? data.block + boost : 0,
    ink: data.ink ? data.ink + (card.upgraded ? 1 : 0) : 0,
    text: card.upgraded ? upgradeText(data) : data.text,
  };
}

function upgradeText(card) {
  let text = card.text;
  if (card.damage) text = text.replace(`Deal ${card.damage}`, `Deal ${card.damage + 3}`);
  if (card.block) text = text.replace(`Gain ${card.block} Guard`, `Gain ${card.block + 3} Guard`);
  if (card.ink) text = text.replace(`${card.ink} Ink`, `${card.ink + 1} Ink`);
  if (!card.damage && !card.block && !card.ink) text += ' Draw 1 extra card.';
  return text;
}

export function incomingDamage(state) {
  const alive = state.enemies.filter((enemy) => enemy.hp > 0);
  const attacks = alive.reduce((total, enemy) => {
    return total + (enemy.intent.type === 'attack' ? enemy.intent.value * (enemy.intent.hits || 1) : 0);
  }, 0);
  const piercing = alive.filter((enemy) => enemy.intent.type === 'ink').length * 2;
  return { raw: attacks + piercing, net: Math.max(0, attacks - state.block) + piercing };
}

export function addLog(state, text) {
  state.message = text;
  state.log = [text, ...state.log].slice(0, 8);
}

function enemyFromId(id, offset = 0) {
  const template = ENEMIES[id];
  return { ...template, id, maxHp: template.hp, hp: template.hp, ink: 0, marked: false, block: 0, move: offset, intent: { ...template.moves[offset % template.moves.length] } };
}

export function drawCards(state, count) {
  for (let drawn = 0; drawn < count && state.hand.length < 8; drawn += 1) {
    if (state.draw.length === 0) {
      state.draw = shuffle(state, state.discard);
      state.discard = [];
    }
    if (state.draw.length === 0) break;
    state.hand.push(state.draw.pop());
  }
}

export function beginCombat(state, type = 'fight') {
  const depth = state.path.length;
  const roster = type === 'boss' ? ['boss'] : type === 'elite' ? ['sentinel'] : depth <= 1 ? ['crab'] : depth <= 3 ? ['crab', 'wraith'] : ['eel', 'wraith'];
  state.enemies = roster.map((id) => enemyFromId(id));
  state.screen = 'combat';
  state.draw = shuffle(state, state.deck.map((card) => ({ ...card })));
  state.hand = [];
  state.discard = [];
  state.exhaust = [];
  state.block = 0;
  state.turn = 0;
  state.target = 0;
  state.firstInk = true;
  state.combo = 0;
  state.reward = null;
  if (depth === 1) {
    const openingIds = ['survey', 'needle', 'riptide', 'guard', 'bearing'];
    const openingCards = [];
    for (const id of openingIds) {
      const index = state.draw.findIndex((card) => card.id === id);
      if (index >= 0) openingCards.push(state.draw.splice(index, 1)[0]);
    }
    state.draw.push(...openingCards.reverse());
  }
  beginTurn(state);
  addLog(state, type === 'boss' ? 'The map ends here. Make the ocean remember your name.' : 'Choose an enemy. Lay down Ink, then turn it into a Riptide.');
}

function beginTurn(state) {
  state.turn += 1;
  state.energy = state.maxEnergy + (state.turn === 1 && state.relics.includes('glass') ? 1 : 0);
  state.block = state.relics.includes('anchor') ? 4 : 0;
  state.combo = 0;
  drawCards(state, state.relics.includes('clock') ? 6 : 5);
}

export function enterRoom(state, id) {
  if (state.screen !== 'map' || !availableRooms(state).some((room) => room.id === id)) return false;
  const room = ROOMS.find((candidate) => candidate.id === id);
  state.path.push(id);
  state.modal = null;
  state.eventUsed = false;
  state.campUsed = false;
  state.selectedCard = null;
  state.selectedRelic = null;
  if (['fight', 'elite', 'boss'].includes(room.type)) beginCombat(state, room.type);
  else {
    state.screen = room.type;
    if (room.type === 'shop') {
      state.shop = { cards: shuffle(state, REWARD_POOL).slice(0, 3), sold: [], relic: shuffle(state, Object.keys(RELICS).filter((key) => !state.relics.includes(key)))[0], relicSold: false, purged: false };
    }
    addLog(state, room.type === 'rest' ? 'Even an endless sea has a quiet corner.' : room.type === 'shop' ? 'A little coin buys a different ending.' : 'Someone has left a story between the tides.');
  }
  return true;
}

export function playCard(state, handIndex) {
  if (state.screen !== 'combat' || state.modal) return false;
  const source = state.hand[handIndex];
  if (!source) return false;
  const card = getCard(source);
  if (card.cost > state.energy) {
    addLog(state, 'Not enough lantern oil. End the turn to refill.');
    return false;
  }
  if (!state.enemies[state.target] || state.enemies[state.target].hp <= 0) state.target = state.enemies.findIndex((enemy) => enemy.hp > 0);
  const targets = card.all ? state.enemies.filter((enemy) => enemy.hp > 0) : [state.enemies[state.target]];
  state.energy -= card.cost;
  state.hand.splice(handIndex, 1);
  state.cardsPlayed += 1;
  let damage = 0;
  let consumed = 0;
  let inkApplied = 0;
  state.block += card.block;
  for (const enemy of targets) {
    const ink = enemy.ink;
    let hit = card.damage;
    if (card.damage && enemy.marked) hit += 2;
    if (card.cash && ink > 0) hit += ink * card.cash + (state.relics.includes('eye') ? 4 : 0);
    if (card.cashBlock) state.block += ink * card.cashBlock;
    if ((card.cash || card.cashBlock) && ink > 0) {
      consumed += ink;
      enemy.ink = 0;
      state.combo += 1;
      state.totalCombos += 1;
    }
    const dealt = Math.max(0, hit - enemy.block);
    enemy.block = Math.max(0, enemy.block - hit);
    enemy.hp = Math.max(0, enemy.hp - dealt);
    damage += dealt;
    if (card.ink && enemy.hp > 0) {
      const extra = state.firstInk && state.relics.includes('compass') ? 1 : 0;
      enemy.ink += card.ink + extra;
      inkApplied += card.ink + extra;
      state.firstInk = false;
    }
    if (card.mark && enemy.hp > 0) enemy.marked = true;
  }
  state.damageDealt += damage;
  state.energy += card.energy || 0;
  state.gold += card.gold || 0;
  state.hp = Math.min(state.maxHp, state.hp + (card.heal || 0));
  if (card.exhaust) state.exhaust.push(source);
  else state.discard.push(source);
  const extraDraw = card.upgraded && !card.damage && !card.block && !card.ink ? 1 : 0;
  const inkDraw = Math.min(2, Math.floor(consumed * (card.cashDraw || 0)));
  drawCards(state, (card.draw || 0) + extraDraw + inkDraw);
  const effects = [damage ? `${damage} damage` : '', inkApplied ? `+${inkApplied} Ink` : '', consumed ? `${consumed} Ink cashed in` : '', card.block || card.cashBlock ? `${state.block} Guard ready` : ''].filter(Boolean);
  addLog(state, `${card.name} → ${effects.join(' · ') || 'a new heading'}`);
  state.lastEffect = { damage, ink: inkApplied, consumed, block: card.block, at: Date.now() };
  if (state.enemies.every((enemy) => enemy.hp <= 0)) winEncounter(state);
  else if (state.enemies[state.target].hp <= 0) state.target = state.enemies.findIndex((enemy) => enemy.hp > 0);
  return true;
}

export function endTurn(state) {
  if (state.screen !== 'combat' || state.modal) return false;
  state.discard.push(...state.hand);
  state.hand = [];
  let damage = 0;
  for (const enemy of state.enemies.filter((candidate) => candidate.hp > 0)) {
    const intent = enemy.intent;
    if (intent.type === 'attack') {
      for (let hit = 0; hit < (intent.hits || 1); hit += 1) {
        damage += Math.max(0, intent.value - state.block);
        state.block = Math.max(0, state.block - intent.value);
      }
    }
    if (intent.type === 'guard') enemy.block += intent.value;
    if (intent.type === 'ink') {
      state.draw.push({ id: 'guard', upgraded: false, temporary: true });
      damage += 2;
    }
    if (intent.type === 'summon' && state.enemies.filter((candidate) => candidate.hp > 0).length < 2) state.enemies.push(enemyFromId('wraith'));
    enemy.move += 1;
    enemy.intent = { ...enemy.moves[enemy.move % enemy.moves.length] };
  }
  state.hp = Math.max(0, state.hp - damage);
  if (state.hp === 0) {
    state.screen = 'defeat';
    addLog(state, 'The tide takes the vessel. Not the story. Chart another course.');
  } else {
    beginTurn(state);
    addLog(state, damage ? `The tide strikes for ${damage}. Oil refilled. A fresh hand awaits.` : 'Your Guard holds. Oil refilled. Draw a new heading.');
  }
  return true;
}

export function winEncounter(state) {
  state.victories += 1;
  const room = ROOMS.find((candidate) => candidate.id === state.path.at(-1));
  const gold = room?.type === 'elite' ? 38 : room?.type === 'boss' ? 80 : 24;
  state.gold += gold;
  state.hp = Math.min(state.maxHp, state.hp + (state.relics.includes('quill') ? 5 : 0));
  state.hand = [];
  state.draw = [];
  state.discard = [];
  state.exhaust = [];
  state.block = 0;
  if (room?.type === 'boss') {
    state.screen = 'victory';
    addLog(state, 'The last line is drawn. The islands have a way home.');
    return;
  }
  state.reward = {
    cards: shuffle(state, REWARD_POOL).slice(0, 3), gold,
    relics: room?.type === 'elite' ? shuffle(state, Object.keys(RELICS).filter((key) => !state.relics.includes(key))).slice(0, 3) : [],
  };
  state.selectedCard = null;
  state.selectedRelic = null;
  state.screen = 'reward';
  addLog(state, 'A new fragment for your atlas. Choose one card to keep.');
}

export function finishReward(state) {
  if (state.screen !== 'reward' || !state.reward) return false;
  if (state.selectedCard !== 'skip' && !state.reward.cards.includes(state.selectedCard)) return false;
  if (state.reward.relics.length > 0 && !state.reward.relics.includes(state.selectedRelic)) return false;
  if (state.selectedCard !== 'skip') state.deck.push({ id: state.selectedCard, upgraded: false });
  if (state.selectedRelic) state.relics.push(state.selectedRelic);
  state.reward = null;
  state.screen = 'map';
  addLog(state, 'Your atlas grows. Choose the next island on your route.');
  return true;
}

export function rest(state, choice, index) {
  if (state.screen !== 'rest' || state.campUsed) return false;
  if (choice === 'heal') {
    state.hp = Math.min(state.maxHp, state.hp + 24);
    state.campUsed = true;
    addLog(state, 'Sails mended. Restored 24 hull. The sea can wait a moment.');
  } else if (choice === 'upgrade' && state.deck[index] && !state.deck[index].upgraded) {
    state.deck[index].upgraded = true;
    state.campUsed = true;
    state.modal = null;
    addLog(state, `${getCard(state.deck[index]).name} is now finely charted.`);
  } else return false;
  return true;
}

export function eventChoice(state, choice) {
  if (state.screen !== 'event' || state.eventUsed) return false;
  if (choice === 'relic') {
    if (state.hp <= 9) return false;
    const relic = shuffle(state, Object.keys(RELICS).filter((key) => !state.relics.includes(key)))[0];
    state.hp -= 9;
    if (relic) state.relics.push(relic);
    else state.gold += 50;
    addLog(state, relic ? `An old pact, a new ${RELICS[relic].name}. Lost 9 hull.` : 'The library is empty. Its keeper leaves you 50 coins.');
  } else if (choice === 'gold') {
    state.gold += 32;
    addLog(state, 'You trade a memory for 32 coins. A fair price, perhaps.');
  } else if (choice === 'heal') {
    state.hp = Math.min(state.maxHp, state.hp + 14);
    addLog(state, 'A bottle holds a small, impossible sunrise. Restored 14 hull.');
  } else return false;
  state.eventUsed = true;
  return true;
}

export function buy(state, type, index) {
  if (state.screen !== 'shop') return false;
  if (type === 'card' && state.gold >= 42 && state.shop.cards[index] && !state.shop.sold.includes(index)) {
    state.gold -= 42;
    state.deck.push({ id: state.shop.cards[index], upgraded: false });
    state.shop.sold.push(index);
    addLog(state, 'One fresh chart, carefully folded into your deck.');
  } else if (type === 'relic' && state.gold >= 65 && state.shop.relic && !state.shop.relicSold) {
    state.gold -= 65;
    state.relics.push(state.shop.relic);
    state.shop.relicSold = true;
    addLog(state, 'A relic changes hands. Your heading changes with it.');
  } else if (type === 'purge' && state.gold >= 28 && !state.shop.purged && state.deck.length > 5 && state.deck[index]) {
    state.gold -= 28;
    const removed = state.deck.splice(index, 1)[0];
    state.shop.purged = true;
    state.modal = null;
    addLog(state, `${CARDS[removed.id].name} returned to the tide. A leaner deck.`);
  } else return false;
  return true;
}

export function stageShot(number) {
  const state = createRun(120126);
  state.path = ['a', 'c', 'f'];
  state.hp = 54;
  state.gold = 106;
  state.victories = 2;
  state.relics.push('anchor');
  state.deck.push({ id: 'bloom', upgraded: false }, { id: 'harpoon', upgraded: false });
  if (number === 2) {
    addLog(state, 'Three islands charted. The lighthouse is closer than it looks.');
    return state;
  }
  if (number === 3) {
    state.path = ['a', 'b', 'e'];
    state.relics = ['compass'];
    beginCombat(state, 'elite');
    state.enemies.forEach((enemy) => { enemy.hp = 0; });
    winEncounter(state);
    state.reward.cards = ['bloom', 'reckoning', 'anchorage'];
    state.reward.relics = ['glass', 'anchor', 'eye'];
    return state;
  }
  if (number === 4) {
    state.path = ['a', 'c', 'f', 'i', 'l', 'n', 'boss'];
    state.relics.push('glass', 'eye');
    state.hp = 49;
    state.victories = 4;
    beginCombat(state, 'boss');
    state.turn = 4;
    state.firstInk = false;
    state.enemies[0].hp = 96;
    state.enemies[0].ink = 5;
    state.enemies[0].marked = true;
    state.enemies[0].intent = { type: 'attack', value: 12, hits: 2 };
    state.energy = 3;
    state.block = 11;
    state.deck.push({ id: 'reckoning', upgraded: true }, { id: 'anchorage', upgraded: false });
    stagePiles(state, ['survey', 'reckoning', 'tidewall', 'harpoon', 'guard'], ['needle', 'bearing', 'guard']);
    addLog(state, 'The Meridian is marked. Five Ink. One final reckoning.');
    return state;
  }
  beginCombat(state);
  stagePiles(state, ['needle', 'riptide', 'tidewall', 'bearing', 'guard'], ['survey', 'needle', 'guard']);
  state.energy = 2;
  state.block = 8;
  state.turn = 2;
  state.combo = 2;
  state.totalCombos = 3;
  state.firstInk = false;
  state.enemies[0].hp = 23;
  state.enemies[0].ink = 4;
  state.enemies[0].marked = true;
  state.enemies[1] = enemyFromId('wraith', 2);
  addLog(state, 'Sounding Needle → 5 damage · +2 Ink. Riptide is primed.');
  return state;
}

function stagePiles(state, handIds, discardIds) {
  const pool = shuffle(state, state.deck.map((card) => ({ ...card })));
  const take = (id) => {
    const index = pool.findIndex((card) => card.id === id);
    if (index < 0) throw new Error(`Staged chart ${id} is not in the deck.`);
    return pool.splice(index, 1)[0];
  };
  state.hand = handIds.map(take);
  state.discard = discardIds.map(take);
  state.draw = pool;
  state.exhaust = [];
}
