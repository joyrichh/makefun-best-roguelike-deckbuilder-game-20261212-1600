import { CARDS, RELICS, ROOMS, ROOM_LABELS } from './data.js';
import { availableRooms, getCard, incomingDamage } from './engine.js';
import { cardArt, chartMap, icon, portrait, seaBackdrop } from './art.js';

const button = (label, action, className = '', attributes = '') => `<button class="${className}" data-action="${action}" ${attributes}>${label}</button>`;
const actionIcon = (name, action, title) => button(icon(name, '', 19), action, 'icon-button', `title="${title}" aria-label="${title}"`);

export function renderGame(state, settings = {}) {
  const room = ROOMS.find((candidate) => candidate.id === state.path.at(-1));
  return `<div class="app-shell">
    <header class="masthead">
      <div class="brand">${icon('compass', 'brand-compass', 47)}<div><h1>TIDEBOUND <span>CARTOGRAPHER</span></h1><p>16 CARDS · 6 RELICS · 17-NODE BRANCHING MAP<br>7-LAYER RUNS · INK/MARK COMBOS · FINAL BOSS</p></div></div>
      <div class="global-stats"><div class="hull-stat">${icon('heart')}<span><strong>${state.hp}<small> / ${state.maxHp}</small></strong><label>HULL INTEGRITY</label></span><div class="hull-meter"><i style="width:${state.hp / state.maxHp * 100}%"></i></div></div><div class="gold-stat">${icon('coin')}<span><strong>${state.gold}</strong><label>COINS</label></span></div><div class="header-actions">${actionIcon('sound', 'sound', settings.sound ? 'Sound on · toggle' : 'Sound off · toggle')}${actionIcon('help', 'help', 'How to play · H')}${actionIcon('restart', 'restart', 'Start a new voyage')}</div></div>
    </header>
    <div class="voyage-bar"><span><i class="live-dot"></i> VOYAGE ${String(state.seed).slice(-4).padStart(4, '0')} <b>/</b> THE UNWRITTEN SEA</span><span class="chapter">ACT I <b>—</b> ${room ? room.name.toUpperCase() : 'A WORLD WAITING TO BE DRAWN'}</span><span class="depth">${icon('sail', '', 17)} ${Math.min(state.path.length, 7)} / 7 ISLANDS</span></div>
    <div class="workspace">${renderSidebar(state)}<main id="main-screen" class="screen-panel screen-${state.screen}">${renderScreen(state)}</main></div>
    <footer class="site-footer"><span>NO TWO TIDES TAKE THE SAME PATH.</span><span>${state.screen === 'combat' ? '<kbd>1–8</kbd> Play card <i>·</i> <kbd>← →</kbd> Target <i>·</i> <kbd>Space</kbd> End turn' : '<kbd>Tab</kbd> Navigate <i>·</i> <kbd>Enter</kbd> Choose'} <i>·</i> <kbd>D</kbd> Deck <i>·</i> <kbd>H</kbd> Help</span><span class="save-indicator">${settings.shot ? 'CHARTED MOMENT' : 'AUTOSAVED LOCALLY'} <i>✦</i></span></footer>
    ${state.modal ? renderModal(state) : ''}
  </div>`;
}

function renderSidebar(state) {
  return `<aside class="sidebar">
    <section class="navigator"><div class="section-label">YOUR CARTOGRAPHER <span>01</span></div><div class="navigator-profile"><div class="navigator-portrait">${portrait('hero')}</div><div><h2>The Wayfinder</h2><p>One last voyage home.</p><span class="class-tag">INKWEAVER</span></div></div><div class="mini-hull"><span>${icon('shield', '', 14)} ${state.block} GUARD</span><span>${icon('needle', '', 14)} ${state.totalCombos} COMBOS</span></div></section>
    <section class="relic-section"><div class="section-label">RELICS ABOARD <span>${String(state.relics.length).padStart(2, '0')}</span></div><div class="relic-list">${state.relics.map((id) => `<button class="relic-row" data-action="relic-info" data-id="${id}" title="${RELICS[id].text}"><span class="relic-icon">${icon(RELICS[id].icon, '', 23)}</span><span>${RELICS[id].name}<small>${id === 'compass' ? '+1 Ink on first application' : id === 'anchor' ? '+4 Guard every turn' : id === 'eye' ? '+4 Ink cash-in damage' : id === 'glass' ? '+1 starting Oil' : id === 'quill' ? '+5 hull on victory' : '+1 card every turn'}</small></span></button>`).join('')}</div></section>
    <section class="route-section"><div class="section-label">YOUR COURSE ${button('VIEW MAP', 'view-map', 'text-button')}</div><div class="mini-chart">${chartMap(state, true)}</div><div class="route-caption"><span class="path-key"></span> ${state.path.length} islands charted <span>→</span> Meridian</div></section>
    <section class="ink-guide"><div class="section-label">THE CARTOGRAPHER’S ART</div><h3>Ink. Mark. Unleash.</h3><p><b>01</b> Lay down <em>Ink</em> with chartwork.<br><b>02</b> <em>Mark</em> a foe for +2 attack damage.<br><b>03</b> Cash in Ink for a devastating tide.</p><div class="guide-example">${icon('needle', '', 18)} <span>4 INK</span> ${icon('arrow', '', 18)} ${icon('whorl', '', 18)} <strong>22 DMG</strong></div></section>
    <div class="sidebar-bottom">${icon('book', '', 18)} ${state.deck.length} charts in your atlas <span>✦</span></div>
  </aside>`;
}

function heading(eyebrow, title, detail = '') {
  return `<div class="screen-heading"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${detail}</div>`;
}

function renderScreen(state) {
  if (state.screen === 'combat') return renderCombat(state);
  if (state.screen === 'map') return renderMap(state);
  if (state.screen === 'reward') return renderReward(state);
  if (state.screen === 'rest') return renderRest(state);
  if (state.screen === 'shop') return renderShop(state);
  if (state.screen === 'event') return renderEvent(state);
  return renderSummary(state);
}

function renderCombat(state) {
  const room = ROOMS.find((candidate) => candidate.id === state.path.at(-1));
  const boss = state.enemies.some((enemy) => enemy.id === 'boss');
  const incoming = incomingDamage(state);
  return `${heading(boss ? 'FINAL ENCOUNTER · THERE IS NO UNCHARTED WATER BEYOND' : `${ROOM_LABELS[room?.type || 'fight'].toUpperCase()} · READ THE TIDE`, room?.name || 'Razorwake Reef', `<div class="turn-badge"><span>TURN</span><strong>${String(state.turn).padStart(2, '0')}</strong><i>YOUR MOVE</i></div>`)}
    <div class="battlefield ${boss ? 'boss-battle' : ''}">${seaBackdrop()}
      <div class="hero-entity"><span class="entity-kicker">THE WAYFINDER</span>${portrait('hero')}<div class="hero-foot"><span>${icon('shield', '', 17)} <b>${state.block}</b> GUARD</span><span>${icon('heart', '', 15)} ${state.hp}/${state.maxHp}</span></div></div>
      <div class="battle-divider"><span>✦</span><i></i><small>VS</small><i></i></div>
      <div class="enemies ${state.enemies.filter((enemy) => enemy.hp > 0).length === 1 ? 'single-enemy' : ''}">${state.enemies.map((enemy, index) => enemy.hp > 0 ? renderEnemy(state, enemy, index) : '').join('')}</div>
      <div class="sea-caption">THE SEA KEEPS WHAT IT IS OWED.</div>
    </div>
    <div class="tactical-bar"><div class="incoming ${incoming.net === 0 ? 'safe' : ''}">${icon('sword', '', 21)} <span>INCOMING <strong>${incoming.raw}</strong></span><i>−</i><span title="Damage prevented by your Guard">${icon('shield', '', 16)} ${incoming.raw - incoming.net} BLOCKED</span><i>=</i><span class="net-damage"><b>${incoming.net}</b> TO HULL</span></div><div class="combo-status">${icon('whorl', '', 20)} <strong>${state.combo > 0 ? `${state.combo}× INK COMBO` : 'PRIME YOUR INK'}</strong><span>${state.combo > 0 ? 'Chartwork, beautifully chained.' : 'Apply Ink → cash it in.'}</span></div></div>
    <div class="hand-zone"><div class="hand-top"><div><span class="hand-label">YOUR HAND</span><span class="hand-count">${state.hand.length} CHARTS</span></div><p class="combat-log" aria-live="polite">${state.message}</p></div><div class="hand-layout"><div class="energy-well"><div class="oil-orb"><strong>${state.energy}</strong><span>/ ${state.maxEnergy}</span></div><label>LANTERN<br>OIL</label><small>Refills each turn</small></div><div class="hand-cards ${state.hand.length > 5 ? 'many-cards' : ''}">${state.hand.map((card, index) => renderCard(card, { mode: 'hand', index, state })).join('')}${state.hand.length === 0 ? '<div class="empty-hand">Your charts are spent.<br>End the turn to draw a new heading.</div>' : ''}</div></div></div>
    ${pileBar(state, true)}`;
}

function renderEnemy(state, enemy, index) {
  const selected = state.target === index;
  const intent = enemy.intent;
  const attack = intent.type === 'attack';
  const text = attack ? `${intent.value}${intent.hits ? ` × ${intent.hits}` : ''}` : intent.type === 'guard' ? `+${intent.value}` : intent.type === 'summon' ? 'SUMMON' : 'HEX +2';
  const intentIcon = attack ? 'sword' : intent.type === 'guard' ? 'shield' : intent.type === 'summon' ? 'skull' : 'eye';
  return `<button class="enemy-entity ${selected ? 'targeted' : ''} enemy-${enemy.art}" data-action="target" data-index="${index}" aria-label="Target ${enemy.name}, ${enemy.hp} hull, ${enemy.ink} Ink"><div class="enemy-intent ${attack ? 'attack-intent' : ''}">${icon(intentIcon, '', 20)}<strong>${text}</strong><span>${attack ? 'ATTACKING' : intent.type === 'guard' ? 'GUARDING' : intent.type === 'summon' ? 'CALLING THE LOST' : 'BARNACLE HEX'}</span></div><div class="enemy-art">${portrait(enemy.art)}${enemy.ink ? `<div class="ink-stack">${icon('needle', '', 16)} <b>${enemy.ink}</b><small>INK</small></div>` : ''}${enemy.marked ? `<div class="mark-badge" title="Marked: attacks deal +2 damage">${icon('compass', '', 22)}</div>` : ''}</div><div class="enemy-name">${enemy.name}</div><div class="enemy-health"><i style="width:${enemy.hp / enemy.maxHp * 100}%"></i><span>${enemy.hp} / ${enemy.maxHp}${enemy.block ? ` · ${enemy.block} GUARD` : ''}</span></div><span class="target-label">${selected ? '⌖ SELECTED TARGET' : 'CLICK TO TARGET'}</span></button>`;
}

export function renderCard(source, options = {}) {
  const card = getCard(source);
  const mode = options.mode || 'display';
  const state = options.state;
  const unaffordable = mode === 'hand' && card.cost > state.energy;
  const target = state?.enemies[state.target];
  const primed = mode === 'hand' && (card.cash || card.cashBlock) && (card.all ? state.enemies.some((enemy) => enemy.hp > 0 && enemy.ink > 0) : target?.ink > 0);
  const selected = options.selected;
  let action = mode === 'hand' ? 'play' : mode === 'reward' ? 'choose-card' : mode === 'shop' ? 'buy-card' : mode === 'upgrade' ? 'upgrade-card' : mode === 'purge' ? 'purge-card' : 'inspect-card';
  const cashDamage = target ? (card.damage ? card.damage + target.ink * (card.cash || 0) + (target.marked ? 2 : 0) + (card.cash && target.ink && state.relics.includes('eye') ? 4 : 0) : card.block + target.ink * (card.cashBlock || 0)) : 0;
  const tag = mode === 'detail' ? 'article' : 'button';
  return `<${tag} class="game-card ${card.kind} ${mode}-card ${primed ? 'primed' : ''} ${selected ? 'selected-card' : ''} ${unaffordable ? 'unaffordable' : ''} ${card.upgraded ? 'upgraded-card' : ''}" ${tag === 'button' ? `data-action="${action}" data-index="${options.index ?? 0}" data-id="${card.id}" data-upgraded="${card.upgraded}"` : ''} ${options.disabled ? 'disabled' : ''} aria-label="${card.name}. Cost ${card.cost}. ${card.text}${primed ? ` Primed for ${cashDamage}.` : ''}"><span class="card-top"><span class="card-cost">${card.cost}</span><span class="card-type">${card.kind === 'attack' ? 'TIDE' : 'INK'} / ${card.kind.toUpperCase()}</span>${mode === 'hand' ? `<kbd>${options.index + 1}</kbd>` : ''}</span><span class="card-title">${card.name}</span><span class="card-illustration">${cardArt(card.art)}</span><span class="card-description">${card.text.replace(/(\d+ Ink|\d+ damage|\d+ Guard|ALL|Consume Ink|Mark)/g, '<b>$1</b>')}</span><span class="card-bottom">${primed ? `<strong>✦ ${cashDamage} ${card.damage ? 'DAMAGE' : 'GUARD'} READY</strong>` : `${card.rarity.toUpperCase()} <span>✦</span>`}</span>${selected ? `<span class="selected-seal">${icon('check', '', 17)} CHART SELECTED</span>` : ''}</${tag}>`;
}

function pileBar(state, end = false) {
  return `<div class="pile-bar"><div class="piles">${button(`${icon('deck', '', 21)}<span>DECK <b>${state.deck.length}</b></span>`, 'deck', 'pile-button')}${button(`${icon('draw', '', 21)}<span>DRAW <b>${state.draw.length}</b></span>`, 'draw', 'pile-button')}${button(`${icon('discard', '', 21)}<span>DISCARD <b>${state.discard.length}</b></span>`, 'discard', 'pile-button')}${state.exhaust.length ? button(`<span>EXHAUST <b>${state.exhaust.length}</b></span>`, 'exhaust', 'pile-button') : ''}</div>${end ? button(`END TURN ${icon('arrow', '', 20)}`, 'end-turn', 'primary-button end-turn') : `<span class="pile-note">${icon('compass', '', 17)} YOUR DECK. YOUR DESTINATION.</span>`}</div>`;
}

function renderMap(state) {
  const available = availableRooms(state);
  return `${heading('THE ARCHIPELAGO · EVERY CHOICE LEAVES A LINE', 'Draw your own way home.', '<span class="heading-stamp">EXPEDITION<br><b>01 / 01</b></span>')}<div class="map-layout"><div class="full-chart"><div class="chart-topline"><span>ATLAS OF THE UNWRITTEN SEA</span><span>✦ &nbsp; NORTH</span></div>${chartMap(state)}<div class="map-legend">${[['sword', 'Encounter'], ['skull', 'Elite'], ['fire', 'Rest'], ['shop', 'Shop'], ['book', 'Event']].map(([symbol, label]) => `<span>${icon(symbol, '', 15)} ${label}</span>`).join('')}</div></div><div class="map-notes"><span class="eyebrow">NEXT ON YOUR COURSE</span><h3>${state.path.length === 0 ? 'A first bearing.' : 'The sea branches.'}</h3><p>${state.path.length === 0 ? 'The Meridian has swallowed every route home. Set sail. Chart the islands. Break its hold.' : 'Follow a gold-lit island. The lines you leave behind become your story.'}</p><div class="room-options">${available.map((room) => button(`${icon({ fight: 'sword', elite: 'skull', rest: 'fire', shop: 'shop', event: 'book', boss: 'crown' }[room.type], '', 23)}<span><small>${ROOM_LABELS[room.type].toUpperCase()}</small><strong>${room.name}</strong></span>${icon('arrow', '', 16)}`, 'room', 'room-choice', `data-id="${room.id}"`)).join('')}</div><div class="map-quote"><span>“</span>The world is not lost.<br>Only its edges.<small>— THE WAYFINDER’S JOURNAL</small></div><div class="path-legend"><span class="path-key"></span> Gold ink = your chosen path</div></div></div>${pileBar(state)}`;
}

function renderReward(state) {
  const needsRelic = state.reward.relics.length > 0;
  const ready = state.selectedCard !== null && (!needsRelic || state.selectedRelic);
  return `${heading('ENCOUNTER CLEARED · SOMETHING WORTH KEEPING', 'The tide leaves a gift.', `<div class="reward-coins">${icon('coin', '', 24)} <strong>+${state.reward.gold}</strong><span>COINS SALVAGED</span></div>`)}<div class="reward-content"><div class="reward-intro"><span class="ornament">✦</span><h3>One chart. A new possibility.</h3><p>Choose <strong>one of three</strong> cards to add to your deck.</p></div><div class="reward-cards">${state.reward.cards.map((id, index) => renderCard({ id, upgraded: false }, { mode: 'reward', index, selected: state.selectedCard === id })).join('')}</div>${needsRelic ? `<div class="relic-rewards"><div class="relic-reward-heading"><span class="eyebrow">ELITE SALVAGE</span><h3>And one relic for the voyage.</h3></div><div class="relic-choices">${state.reward.relics.map((id) => button(`<span class="relic-choice-icon">${icon(RELICS[id].icon, '', 28)}</span><span><strong>${RELICS[id].name}</strong><small>${RELICS[id].text}</small></span>${state.selectedRelic === id ? icon('check', '', 19) : ''}`, 'choose-relic', `relic-choice ${state.selectedRelic === id ? 'selected' : ''}`, `data-id="${id}"`)).join('')}</div></div>` : '<div class="reward-flavor">“A map is a promise that something waits on the other side.”</div>'}<div class="reward-actions">${button(state.selectedCard === 'skip' ? '✓ CARD SKIPPED' : 'Skip card · keep a lean deck', 'skip-card', 'text-button')}${button(`CHART THE NEXT ISLAND ${icon('arrow', '', 20)}`, 'finish-reward', 'primary-button', ready ? '' : 'disabled')}</div></div>${pileBar(state)}`;
}

function renderRest(state) {
  return `${heading('SANCTUARY · A MOMENT BETWEEN THE WAVES', 'A light still burns.')}<div class="story-content rest-content"><div class="story-illustration">${portrait('hero')}<div class="sanctuary-glow"></div>${icon('fire', 'story-emblem', 90)}</div><span class="eyebrow">STILLWATER SANCTUARY</span><h3>Even the sea takes a breath.</h3><p>Pull your vessel ashore beneath a patient lighthouse.<br>Choose one comfort before the next crossing.</p><div class="story-choices">${button(`${icon('heart', '', 29)}<strong>Mend the vessel</strong><span>Restore 24 hull</span><small>${state.hp} → ${Math.min(state.hp + 24, state.maxHp)} / ${state.maxHp}</small>`, 'rest-heal', 'story-choice', state.campUsed ? 'disabled' : '')}${button(`${icon('needle', '', 29)}<strong>Refine a chart</strong><span>Upgrade a card permanently</span><small>+3 damage / Guard or +1 Ink</small>`, 'rest-upgrade', 'story-choice', state.campUsed || state.deck.every((card) => card.upgraded) ? 'disabled' : '')}</div><p class="story-message">${state.campUsed ? state.message : 'One choice. Make it count.'}</p>${button(`BACK TO THE ATLAS ${icon('arrow', '', 20)}`, 'continue', 'primary-button')}</div>${pileBar(state)}`;
}

function renderEvent(state) {
  const canRelic = state.hp > 9 && !state.eventUsed;
  return `${heading('DISCOVERY · THE SEA REMEMBERS', 'The Bottle Library.')}<div class="story-content event-content"><div class="event-art">${icon('book', '', 96)}<span class="bottle bottle-one">${icon('lantern', '', 36)}</span><span class="bottle bottle-two">${icon('pearl', '', 30)}</span><span class="bottle bottle-three">${icon('eye', '', 34)}</span></div><span class="eyebrow">A STORY WASHED ASHORE</span><h3>What would you trade for a memory?</h3><p>A keeper of bottled stories offers three gifts.<br>“The tide forgets nothing,” she says. “But we can make arrangements.”</p><div class="story-choices three-choices">${button(`${icon('eye', '', 27)}<strong>An old pact</strong><span>Gain a random relic</span><small>Pay 9 hull · ${state.hp} remaining</small>`, 'event-relic', 'story-choice', canRelic ? '' : 'disabled')}${button(`${icon('coin', '', 27)}<strong>A golden memory</strong><span>Gain 32 coins</span><small>No strings. Only stories.</small>`, 'event-gold', 'story-choice', state.eventUsed ? 'disabled' : '')}${button(`${icon('heart', '', 27)}<strong>A bottled sunrise</strong><span>Restore 14 hull</span><small>A little warmth for the crossing.</small>`, 'event-heal', 'story-choice', state.eventUsed ? 'disabled' : '')}</div><p class="story-message">${state.eventUsed ? state.message : 'Choose one gift, or leave the stories undisturbed.'}</p>${button(`BACK TO THE ATLAS ${icon('arrow', '', 20)}`, 'continue', 'primary-button')}</div>${pileBar(state)}`;
}

function renderShop(state) {
  return `${heading('THE FLOATING MARKET · COIN FOR A DIFFERENT FATE', 'The Quill Exchange.', `<span class="shop-purse">${icon('coin', '', 25)} ${state.gold} TO SPEND</span>`)}<div class="shop-content"><p class="shop-intro">“Every chart has a price. Not every price is coin.”</p><div class="shop-cards">${state.shop.cards.map((id, index) => `<div class="shop-item">${renderCard({ id, upgraded: false }, { mode: 'shop', index, disabled: state.gold < 42 || state.shop.sold.includes(index) })}<span>${state.shop.sold.includes(index) ? 'SOLD · ADDED TO DECK' : `${icon('coin', '', 16)} 42 COINS · CLICK TO BUY`}</span></div>`).join('')}</div><div class="shop-extras">${state.shop.relic ? button(`${icon(RELICS[state.shop.relic].icon, '', 32)}<span><strong>${RELICS[state.shop.relic].name}</strong><small>${RELICS[state.shop.relic].text}</small></span><b>${state.shop.relicSold ? 'SOLD' : '65 ◈'}</b>`, 'buy-relic', 'shop-extra', state.shop.relicSold || state.gold < 65 ? 'disabled' : '') : ''}${button(`${icon('discard', '', 32)}<span><strong>Let a chart go</strong><small>Remove one card from your deck.</small></span><b>${state.shop.purged ? 'DONE' : '28 ◈'}</b>`, 'shop-purge', 'shop-extra', state.shop.purged || state.gold < 28 || state.deck.length <= 5 ? 'disabled' : '')}</div><div class="shop-footer"><span>${state.message}</span>${button(`SET SAIL ${icon('arrow', '', 20)}`, 'continue', 'primary-button')}</div></div>${pileBar(state)}`;
}

function renderSummary(state) {
  const won = state.screen === 'victory';
  return `${heading(won ? 'VOYAGE COMPLETE · THE SEA HAS A NEW STORY' : 'VOYAGE ENDED · THE SEA KEEPS ITS SECRETS', won ? 'A way home, at last.' : 'Not every line finds land.')}<div class="summary-content"><div class="summary-emblem">${icon(won ? 'compass' : 'anchor', '', 98)}<span>✦</span></div><span class="eyebrow">${won ? 'THE MERIDIAN IS BROKEN' : 'LOST TO THE UNWRITTEN SEA'}</span><h3>${won ? 'You did not conquer the sea.<br>You taught it your name.' : 'The tide takes the vessel.<br>Never the cartographer.'}</h3><p>${state.message}</p><div class="summary-stats"><div><strong>${state.path.length}</strong><span>ISLANDS CHARTED</span></div><div><strong>${state.victories}</strong><span>FOES OUTSAILED</span></div><div><strong>${state.totalCombos}</strong><span>INK COMBOS</span></div><div><strong>${state.damageDealt}</strong><span>DAMAGE DEALT</span></div></div><div class="summary-path">${state.path.map((id) => icon({ fight: 'sword', event: 'book', shop: 'shop', rest: 'fire', elite: 'skull', boss: 'crown' }[ROOMS.find((room) => room.id === id).type], '', 23)).join('<span>—</span>')}</div><div class="summary-buttons">${button(`CHART ANOTHER VOYAGE ${icon('arrow', '', 20)}`, 'new-run', 'primary-button')}${button('Explore your final deck', 'deck', 'text-button')}</div></div>${pileBar(state)}`;
}

function renderModal(state) {
  const modal = state.modal;
  let title = 'The Cartographer’s Atlas';
  let body = '';
  if (['deck', 'draw', 'discard', 'exhaust', 'upgrade', 'purge'].includes(modal)) {
    const mode = modal === 'upgrade' ? 'upgrade' : modal === 'purge' ? 'purge' : 'display';
    const cards = ['upgrade', 'purge', 'deck'].includes(modal) ? state.deck : state[modal];
    const visible = cards.map((card, index) => ({ card, index })).filter(({ card }) => modal !== 'upgrade' || !card.upgraded);
    title = { deck: `Your atlas · ${cards.length} charts`, draw: `Draw pile · ${cards.length} charts`, discard: `Discard pile · ${cards.length} charts`, exhaust: `Exhausted · ${cards.length} charts`, upgrade: 'Choose a chart to refine', purge: 'Choose a chart to return to the tide' }[modal];
    body = `<p class="modal-description">${modal === 'draw' ? 'Shown in chart order, not draw order. Discard reshuffles when the draw pile is empty.' : modal === 'upgrade' ? 'Permanently improve damage or Guard by 3, or Ink by 1. Draw-only cards draw 1 extra.' : modal === 'purge' ? 'Remove one card permanently for 28 coins.' : 'Every chart is a possibility. A lean deck finds its combos faster.'}</p><div class="collection-grid">${visible.sort((left, right) => mode === 'display' ? left.card.id.localeCompare(right.card.id) : 0).map(({ card, index }) => renderCard(card, { mode, index })).join('') || '<p class="empty-pile">Nothing here. The tide has taken every chart.</p>'}</div>`;
  } else if (modal === 'map') {
    title = 'Your voyage so far';
    body = `<div class="modal-map">${chartMap({ ...state, screen: 'view' })}</div><p class="modal-description">Gold lines trace your voyage. Finish this room to choose the next island.</p>`;
  } else if (modal === 'help') {
    title = 'A few bearings before you sail.';
    body = `<div class="help-grid"><section>${icon('needle', '', 32)}<h3>1. Write in Ink</h3><p>Sounding Needle and Survey apply Ink. Ink stays on a foe until you consume it; it never decays.</p></section><section>${icon('whorl', '', 32)}<h3>2. Turn the tide</h3><p>Riptide deals 6 + 4 per Ink. Tidewall turns Ink into Guard. Order matters: prime, then cash in.</p></section><section>${icon('compass', '', 32)}<h3>3. Make your Mark</h3><p>Bearing Shot permanently Marks a foe. Every attack against a Marked foe deals 2 extra damage.</p></section><section>${icon('shield', '', 32)}<h3>4. Read the next wave</h3><p>Intents show each foe’s next move. Incoming − Guard = hull damage. Unused Guard expires next turn. Hex ignores Guard.</p></section><section>${icon('lantern', '', 32)}<h3>5. Mind your oil</h3><p>Play cards with 3 Oil each turn. Space ends your turn, refills Oil, discards your hand and draws 5.</p></section><section>${icon('sail', '', 32)}<h3>6. Chart a way home</h3><p>Choose connected islands on the map. Improve your deck, collect relics, then defeat the final guardian. Progress autosaves.</p></section></div><div class="help-controls"><kbd>1–8</kbd> Play cards <kbd>← →</kbd> Target enemy <kbd>Space</kbd> End turn <kbd>D</kbd> Deck <kbd>Esc</kbd> Close</div>`;
  } else if (modal === 'restart') {
    title = 'Leave this voyage behind?';
    body = `<p class="modal-description">Your current voyage will be lost. A different archipelago awaits, with a fresh vessel and a new deck.</p><div class="confirm-actions">${button('Keep this voyage', 'close-modal', 'secondary-button')}${button('BEGIN A NEW VOYAGE', 'new-run', 'primary-button')}</div>`;
  } else if (typeof modal === 'object' && modal.relic) {
    const relic = RELICS[modal.relic];
    title = relic.name;
    body = `<div class="relic-detail">${icon(relic.icon, '', 86)}<p>${relic.text}</p><span class="eyebrow">A LITTLE MAGIC, CARRIED A LONG WAY.</span></div>`;
  } else if (typeof modal === 'object' && modal.card) {
    const card = getCard(modal.card);
    title = card.name;
    body = `<div class="card-detail">${renderCard(modal.card, { mode: 'detail' })}<p>${card.text}<br><br>Oil cost: ${card.cost} · ${card.rarity}${card.upgraded ? ' · Upgraded' : ''}</p></div>`;
  }
  return `<div class="modal-backdrop" data-action="backdrop"><section class="modal" role="dialog" aria-modal="true" aria-label="${title}"><div class="modal-heading"><div><span class="eyebrow">THE WAYFINDER’S JOURNAL</span><h2>${title}</h2></div>${actionIcon('close', 'close-modal', 'Close · Escape')}</div>${body}</section></div>`;
}
