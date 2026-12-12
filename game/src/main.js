import { createRun, stageShot, enterRoom, playCard, endTurn, finishReward, rest, eventChoice, buy, addLog } from './engine.js';
import { CARDS } from './data.js';
import { renderGame } from './ui.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot'));
const storageKey = 'tidebound-cartographer-v1';
let settings = { sound: false, shot: Boolean(shot) };
let state = loadRun();
let audioContext;
let previousFocus;

function loadRun() {
  if (shot >= 1 && shot <= 4) return stageShot(shot);
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.version === 1 && Array.isArray(saved.deck) && saved.deck.every((card) => CARDS[card.id]) && ['map', 'combat', 'reward', 'rest', 'shop', 'event', 'victory', 'defeat'].includes(saved.screen)) return { ...saved, modal: null };
  } catch {
    return createRun(Number(params.get('seed')) || undefined);
  }
  return createRun(Number(params.get('seed')) || undefined);
}

function saveRun() {
  if (shot) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...state, modal: null }));
  } catch {
    settings = { ...settings, storageUnavailable: true };
  }
}

function render() {
  const hadModal = Boolean(document.querySelector('.modal'));
  const activeAction = document.activeElement?.dataset.action;
  const activeId = document.activeElement?.dataset.id;
  const activeIndex = document.activeElement?.dataset.index;
  app.innerHTML = renderGame(state, settings);
  document.querySelector('[data-action="sound"]')?.classList.toggle('sound-muted', !settings.sound);
  document.querySelector('[data-action="sound"]')?.setAttribute('aria-pressed', String(settings.sound));
  document.getElementById('announcer').textContent = state.message;
  if (state.modal && !hadModal) {
    document.querySelector('.modal button')?.focus();
  } else if (state.modal && activeAction) {
    const selector = `.modal [data-action="${activeAction}"]${activeId ? `[data-id="${activeId}"]` : ''}${activeIndex ? `[data-index="${activeIndex}"]` : ''}`;
    (document.querySelector(selector) || document.querySelector('.modal button'))?.focus();
  }
  if (!state.modal && hadModal && previousFocus) {
    document.querySelector(previousFocus)?.focus();
  } else if (!state.modal && activeAction) {
    const selector = `[data-action="${activeAction}"]${activeId ? `[data-id="${activeId}"]` : ''}${activeIndex !== undefined ? `[data-index="${activeIndex}"]` : ''}`;
    document.querySelector(selector)?.focus();
  }
  saveRun();
}

function sound(kind = 'click') {
  if (!settings.sound) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const tones = kind === 'combo' ? [261.63, 392, 523.25] : kind === 'end' ? [164.81, 130.81] : kind === 'reward' ? [329.63, 440, 659.25] : [293.66];
    tones.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const start = audioContext.currentTime + index * .07;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(.035, start + .015);
      gain.gain.exponentialRampToValueAtTime(.001, start + .35);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + .36);
    });
  } catch {
    settings.sound = false;
  }
}

function floatEffect(effect, bounds) {
  if (!bounds || !effect) return;
  const labels = [];
  if (effect.damage) labels.push({ text: `−${effect.damage}`, className: '' });
  if (effect.ink) labels.push({ text: `+${effect.ink} INK`, className: 'ink-float' });
  if (effect.consumed) labels.push({ text: `${effect.consumed} INK → TIDE`, className: 'ink-float' });
  labels.forEach((label, index) => {
    const node = document.createElement('div');
    node.className = `floating-effect ${label.className}`;
    node.textContent = label.text;
    node.style.left = `${bounds.x + bounds.width / 2}px`;
    node.style.top = `${bounds.y + 95 + index * 35}px`;
    document.body.append(node);
    setTimeout(() => node.remove(), 1000);
  });
}

function openModal(modal, source = '') {
  previousFocus = source;
  state.modal = modal;
}

function dispatch(action, element) {
  const index = Number(element?.dataset.index || 0);
  const id = element?.dataset.id;
  if (state.modal && !['close-modal', 'backdrop', 'new-run', 'upgrade-card', 'purge-card', 'inspect-card'].includes(action)) return;
  let effect;
  let bounds;
  if (action === 'room') {
    if (enterRoom(state, id)) sound('click');
  } else if (action === 'play') {
    bounds = document.querySelector(`.enemy-entity[data-index="${state.target}"]`)?.getBoundingClientRect();
    if (playCard(state, index)) {
      effect = state.lastEffect;
      sound(state.screen === 'reward' || state.screen === 'victory' ? 'reward' : effect?.consumed ? 'combo' : 'click');
    }
  } else if (action === 'target' && state.screen === 'combat' && state.enemies[index]?.hp > 0) {
    state.target = index;
    sound();
  } else if (action === 'end-turn') {
    if (endTurn(state)) sound('end');
  } else if (action === 'choose-card' && state.screen === 'reward' && state.reward.cards.includes(id)) {
    state.selectedCard = id;
    sound();
  } else if (action === 'skip-card' && state.screen === 'reward') {
    state.selectedCard = 'skip';
  } else if (action === 'choose-relic' && state.screen === 'reward' && state.reward.relics.includes(id)) {
    state.selectedRelic = id;
    sound();
  } else if (action === 'finish-reward') {
    if (finishReward(state)) sound('reward');
  } else if (action === 'rest-heal') {
    if (rest(state, 'heal')) sound('reward');
  } else if (action === 'rest-upgrade') {
    openModal('upgrade', '[data-action="rest-upgrade"]');
  } else if (action === 'upgrade-card') {
    if (rest(state, 'upgrade', index)) sound('reward');
  } else if (action.startsWith('event-')) {
    if (eventChoice(state, action.slice(6))) sound('reward');
  } else if (action === 'buy-card') {
    if (buy(state, 'card', index)) sound('reward');
  } else if (action === 'buy-relic') {
    if (buy(state, 'relic')) sound('reward');
  } else if (action === 'shop-purge') {
    openModal('purge', '[data-action="shop-purge"]');
  } else if (action === 'purge-card') {
    if (buy(state, 'purge', index)) sound();
  } else if (action === 'continue' && ['event', 'shop', 'rest'].includes(state.screen)) {
    state.screen = 'map';
    addLog(state, 'A fresh bearing. Choose your next island.');
  } else if (['deck', 'draw', 'discard', 'exhaust'].includes(action)) {
    openModal(action, `[data-action="${action}"]`);
  } else if (action === 'view-map') {
    openModal('map', '[data-action="view-map"]');
  } else if (action === 'relic-info') {
    openModal({ relic: id }, `[data-action="relic-info"][data-id="${id}"]`);
  } else if (action === 'inspect-card') {
    const source = { id, upgraded: element?.dataset.upgraded === 'true' };
    openModal({ card: source });
  } else if (action === 'help') {
    openModal('help', '[data-action="help"]');
  } else if (action === 'sound') {
    settings.sound = !settings.sound;
    sound();
  } else if (action === 'restart') {
    openModal('restart', '[data-action="restart"]');
  } else if (action === 'new-run') {
    state = createRun();
    sound('reward');
  } else if (action === 'close-modal' || action === 'backdrop') {
    state.modal = null;
  }
  render();
  floatEffect(effect, bounds);
}

app.addEventListener('click', (event) => {
  const element = event.target.closest('[data-action]');
  if (!element || element.disabled) return;
  if (element.dataset.action === 'backdrop' && event.target !== element) return;
  dispatch(element.dataset.action, element);
});

document.addEventListener('keydown', (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'Escape') {
    if (state.modal) {
      state.modal = null;
      render();
    }
    return;
  }
  if (event.key === 'Tab' && state.modal) {
    const focusable = [...document.querySelectorAll('.modal button:not(:disabled), .modal [tabindex="0"]')];
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    return;
  }
  if (state.modal) return;
  if (event.key.toLowerCase() === 'd') { event.preventDefault(); dispatch('deck'); return; }
  if (event.key.toLowerCase() === 'h') { event.preventDefault(); dispatch('help'); return; }
  if (event.key === 'Enter' && document.activeElement?.matches('[role="button"][data-action]')) {
    event.preventDefault();
    dispatch(document.activeElement.dataset.action, document.activeElement);
    return;
  }
  if (state.screen !== 'combat') return;
  if (event.key === ' ') {
    event.preventDefault();
    dispatch('end-turn');
  } else if (/^[1-8]$/.test(event.key)) {
    event.preventDefault();
    dispatch('play', { dataset: { index: Number(event.key) - 1 } });
  } else if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    const alive = state.enemies.map((enemy, index) => ({ enemy, index })).filter(({ enemy }) => enemy.hp > 0).map(({ index }) => index);
    const current = alive.indexOf(state.target);
    state.target = alive[(current + (event.key === 'ArrowRight' ? 1 : alive.length - 1)) % alive.length];
    render();
  }
});

render();
window.tidebound = {
  getState: () => JSON.parse(JSON.stringify(state)),
  getVersion: () => '1.0.0',
};
