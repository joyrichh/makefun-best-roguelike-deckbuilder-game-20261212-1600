import { ROOMS, ROOM_LABELS } from './data.js';
import { availableRooms } from './engine.js';

const ICON_PATHS = {
  needle: '<path d="M7 26 24 5l2 2L11 28l-5 1 1-5M20 10l4 3M7 26l4 2"/>',
  wave: '<path d="M3 19c6-12 15-14 18-7-7-2-9 6-3 8 3 1 7-1 11 1M3 25c5-4 9 4 14 0s8 1 12-1"/>',
  whorl: '<path d="M27 19c3-10-7-18-16-13S2 24 12 27c8 3 16-5 12-12-4-6-12-4-12 2 0 5 7 4 6 0M8 4l3 3-4 1M28 26l-4-2 2-4"/>',
  compass: '<circle cx="16" cy="16" r="11"/><path d="m20 10-2 9-7 4 2-9 7-4M16 1v5m0 20v5M1 16h5m20 0h5"/>',
  eye: '<path d="M2 16s5-9 14-9 14 9 14 9-5 9-14 9S2 16 2 16Z"/><circle cx="16" cy="16" r="4"/><path d="M16 1v3M5 5l3 3m19-3-3 3"/>',
  anchor: '<circle cx="16" cy="6" r="3"/><path d="M16 9v19M9 13h14M4 19c0 7 6 9 12 10 6-1 12-3 12-10M2 21l2-3 4 2m16 0 4-2 2 3"/>',
  bloom: '<path d="M16 29V15M16 18C1 17 5 5 12 10c-3-13 12-13 8 0 8-5 12 7-4 8ZM16 26c-7-1-10-5-10-8 7-1 10 4 10 8Zm1-3c7-1 10-5 10-8-7-1-10 4-10 8Z"/>',
  skull: '<path d="M9 23C-2 10 7 3 16 3s18 8 7 20v6H9v-6Zm4 1v5m6-5v5"/><circle cx="11" cy="15" r="3"/><circle cx="22" cy="15" r="3"/><path d="m16 19-2 3h4Z"/>',
  sail: '<path d="M16 2v24M14 5 3 21h11ZM19 8v13h10ZM3 26c7 7 21 7 27-1H3Z"/>',
  cross: '<path d="M3 7c9 0 15 19 26 19M25 21l4 5-6 2M3 25C12 25 17 7 29 7M24 3l5 4-5 3"/>',
  stars: '<path d="m16 3 3 9 9 4-9 3-3 10-3-10-10-3 10-4 3-9ZM27 1v7m-3-3h7M4 24v7m-3-3h7"/>',
  harbor: '<path d="M4 29h24M8 28V13l8-8 8 8v15M5 13h22M13 28V18h6v10M16 1v4"/>',
  harpoon: '<path d="M5 29 26 4M18 6l8-2-1 9M8 22l4 4M4 24l4 4M14 14l4 4"/>',
  lantern: '<path d="M11 8c0-9 10-9 10 0M7 10h18l-3 17H10L7 10Zm-2 0h22M8 28h16M16 11v13M12 16l4-4 4 4-4 7-4-7Z"/>',
  pearl: '<circle cx="16" cy="16" r="9"/><path d="M11 12c1-2 3-3 6-3M3 6l3-3m21 3-3-3M3 26l3 3m21-3-3 3"/>',
  heart: '<path d="M16 28 4 16C-4 4 10-2 16 9c6-11 20-5 12 7L16 28Z"/>',
  coin: '<circle cx="16" cy="16" r="12"/><path d="m16 7 6 9-6 9-6-9 6-9Z"/>',
  shield: '<path d="m16 3 11 4v10c-1 6-6 10-11 13C11 27 6 23 5 17V7l11-4Z"/>',
  sword: '<path d="m10 23 15-20 4 1-1 6-15 16M7 20l9 7M5 29l4-6"/>',
  fire: '<path d="M17 2c3 10-7 10-3 17 3-2 5-4 5-7 16 15-3 25-11 14C0 16 10 10 17 2Z"/>',
  shop: '<path d="M5 14v15h22V14M2 13l4-9h20l4 9c-2 5-5 4-7 0-2 4-5 4-7 0-2 4-5 4-7 0-2 4-5 5-7 0ZM12 29v-9h8v9"/>',
  book: '<path d="M16 7C10 2 6 3 2 4v23c6-2 10-1 14 3 4-4 8-5 14-3V4c-4-1-8-2-14 3Zm0 0v23M6 10l6 2m-6 4 6 2m9-6 5-2m-5 8 5-2"/>',
  crown: '<path d="m3 7 7 6 6-10 6 10 7-6-4 18H7L3 7ZM7 29h18"/>',
  deck: '<rect x="8" y="3" width="19" height="25" rx="2"/><path d="M4 7v24h19M13 10h9m-9 5h9m-9 5h6"/>',
  draw: '<path d="M5 10h22v19H5ZM9 6h14M12 2h8M16 14v10m-4-4 4 4 4-4"/>',
  discard: '<path d="M5 10h22v19H5ZM9 6h14M12 2h8M12 16l8 8m0-8-8 8"/>',
  sound: '<path d="m4 12 6 0 9-8v24l-9-8H4v-8Zm19-3c6 4 6 10 0 14m3-18c9 6 9 16 0 22"/>',
  restart: '<path d="M5 11a12 12 0 1 1-1 11M5 3v9h9"/>',
  help: '<circle cx="16" cy="16" r="13"/><path d="M12 11c0-6 12-5 9 1-1 3-5 2-5 7m0 4v2"/>',
  arrow: '<path d="M3 16h25M20 7l9 9-9 9"/>',
  check: '<path d="m5 17 7 7L28 7"/>',
  close: '<path d="m7 7 18 18M25 7 7 25"/>',
};

export function icon(name, className = '', size = 24) {
  return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ICON_PATHS.compass}</svg>`;
}

let artSerial = 0;

export function portrait(kind, className = '') {
  artSerial += 1;
  const gradient = `portrait-${artSerial}`;
  const defs = `<defs><linearGradient id="${gradient}" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#71b4ac"/><stop offset=".5" stop-color="#244c52"/><stop offset="1" stop-color="#102c36"/></linearGradient><radialGradient id="${gradient}-light"><stop stop-color="#f8d998"/><stop offset=".45" stop-color="#bd8e46"/><stop offset="1" stop-color="#493c29"/></radialGradient></defs>`;
  const fill = `url(#${gradient})`;
  const light = `url(#${gradient}-light)`;
  const drawings = {
    hero: `<ellipse cx="110" cy="207" rx="73" ry="9" fill="#000" opacity=".3"/><path d="m87 146-17 58 34-4 10-47 11 49 32 3-17-69" fill="#101e27" stroke="#508078"/><path d="M97 63C71 70 56 104 42 166l35 20 13-29 20 34 44-14-13-94Z" fill="${fill}" stroke="#9bb1a0" stroke-width="1.3"/><path d="M98 74 71 135l20 41 19-53 28-45M58 139l18 4m7-40 15 4M117 132l24 14" fill="none" stroke="#91b2a1" stroke-width="1"/><path d="m93 60 7 24 22-4 5-29" fill="#131f27"/><path d="m89 56 18-40 43 47-38 8-41-6Z" fill="#17383f" stroke="#b4aa7d" stroke-width="1.3"/><path d="m104 23 15 35 25 4-42 1-25 2M105 68l22-4" fill="none" stroke="#507674"/><path d="m109 72 9 1" stroke="#f3d293" stroke-width="2"/><path d="m139 108 24 22 14-7M74 110l-21 23-15-5" fill="none" stroke="#afc1a9" stroke-width="8"/><path d="M168 204 182 67M178 90c-11-23 3-40 21-49-1 21-6 34-19 39" fill="none" stroke="#bc9e60" stroke-width="3"/><path d="m179 75 15-24" stroke="#f8d897"/><path d="m26 119 21 2-1 36-21-2Z" fill="#0e282f" stroke="#bb9b5c"/><path d="M28 125h15v24H28Z" fill="${light}"/><path d="M30 118c0-16 16-13 14 2" fill="none" stroke="#bb9b5c"/><circle cx="36" cy="137" r="24" fill="#ffc86a" opacity=".07"/><path d="m102 104 13 7-8 16-14-7Z" fill="#d0bd8b"/><path d="m98 109 9 5m-11-1 8 6" stroke="#6c6f56"/>`,
    crab: `<ellipse cx="110" cy="197" rx="84" ry="9" fill="#000" opacity=".25"/><path d="M64 139 32 151 14 180M70 155l-32 16-14 23m130-54 34 8 20 32m-57-24 32 16 13 23M85 164l-14 31m62-32 15 33" fill="none" stroke="#2e696d" stroke-width="12"/><path d="M64 139 32 151 14 180M154 140l34 8 20 32M70 155l-32 16-14 23m127-37 32 16 13 23" fill="none" stroke="#a58e56" stroke-width="2"/><path d="m57 130-23-23-18 7-8-30 20-27 2 32 15-16-3 34 28 6m87 17 24-21 17 7 11-30-20-26-5 30-13-19 3 34-27 10" fill="${fill}" stroke="#c1a064" stroke-width="1.7"/><path d="M47 141c0-47 22-68 62-72 38 2 68 25 65 72l-28 32-64-1Z" fill="${fill}" stroke="#b8a36e" stroke-width="2"/><path d="m64 106-9-34 28 15 16-38 15 32 28-28 1 39 30-10-13 31" fill="#274c52" stroke="#b79e61" stroke-width="1.3"/><path d="m78 122 30-17 33 17-11 31-41 1Z" fill="#16323a" stroke="#698f83"/><path d="m79 139 14 4m33 0 15-5" stroke="#ffdc8b" stroke-width="4"/><path d="M105 72v30M84 88l12 19m44-13-21 14M70 155l15-8m53 1 17 7" stroke="#c0a46b" fill="none"/><path d="m97 165 11 10 14-10" fill="none" stroke="#8cbea7"/>`,
    wraith: `<ellipse cx="112" cy="205" rx="52" ry="6" fill="#000" opacity=".2"/><path d="M91 37c-22 9-22 33-30 55-5 18-20 33-22 67l33-12-8 42 34-20 12 35 16-35 28 22-2-42 32 12c-3-32-20-51-25-70-7-30-12-52-33-56Z" fill="${fill}" stroke="#6d9b91" stroke-width="1.2"/><path d="M95 45c-25 28-24 66-23 95m57-95c23 31 18 64 25 98M90 152l-5 25m43-25 9 23" fill="none" stroke="#86afa0" stroke-width="1"/><path d="m80 77 31-37 31 37-9 34-22 12-24-12Z" fill="#102832" stroke="#a0aa80"/><path d="m94 83 11 2m14 0 10-2" stroke="#fcda91" stroke-width="3"/><path d="M86 116c-12 6-27 18-24 25l29 4m46-29c15 6 26 18 23 25l-27 4" fill="none" stroke="#94b9aa" stroke-width="5"/><path d="M99 124h26l4 40H95Z" fill="#0d262c" stroke="#cbac66"/><path d="M103 132h17l2 25H101Z" fill="${light}"/><path d="M105 123c-7-19 22-19 15 0" stroke="#c8aa69" fill="none"/><circle cx="112" cy="146" r="39" fill="#f3c36c" opacity=".06"/><path d="m87 23-5-11m55 17 10-9M46 88l-13-3m137 3 12-5" stroke="#bdab76" opacity=".65"/>`,
    eel: `<ellipse cx="110" cy="204" rx="76" ry="7" fill="#000" opacity=".25"/><path d="M42 197c-36-33 31-56 86-54 65 1 70-72 19-85-32-8-54 9-41 31 6 10 24 12 29 4-27 6-24-14-7-16 32-5 25 38-13 35-67-5-101 21-98 49 2 24 19 33 25 36Z" fill="${fill}" stroke="#b6a069" stroke-width="2"/><path d="m90 55 10-27 19 15 21-27 4 32 27-12-5 26 30 1-20 16" fill="#31585a" stroke="#b6a069"/><path d="m107 66 9 1" stroke="#ffda84" stroke-width="4"/><path d="M44 175c18-31 83-18 109-37m-29-50 16-6-3 13" fill="none" stroke="#85aea0"/><path d="m41 146 7 12m16-24 5 13m17-18 3 13m19-14 1 13m20-16 5 11m10-22 10 7" stroke="#bf9e5a"/>`,
    sentinel: `<ellipse cx="110" cy="209" rx="70" ry="7" fill="#000" opacity=".25"/><path d="m71 157-9 48 35-2 10-48m18 0 4 48 30 3-8-50" fill="#18353b" stroke="#b6a372"/><path d="m68 82-22 75 128 0-24-75Z" fill="${fill}" stroke="#ac9b6d" stroke-width="2"/><path d="m70 86 79 0-10-49-26-19-29 20Z" fill="#24464a" stroke="#c3ad70" stroke-width="2"/><path d="M84 50h55v24H84Z" fill="#102932"/><path d="M94 55v13m18-15v18m17-16v13" stroke="#edc879" stroke-width="3"/><path d="M83 38h57m-33-21V6M96 111h29v37H96Z" stroke="#d2b26f" fill="none"/><path d="m103 119 8-6 8 6-8 21-8-21Z" fill="${light}"/><path d="m56 99-22 42m130-40 21 37" stroke="#3d7775" stroke-width="17"/><path d="M179 94v100M160 178h40l-4-46h-31Z" fill="#24454a" stroke="#d0b479" stroke-width="2"/><path d="M172 147v20m12-20v20" stroke="#81a599"/>`,
    boss: `<ellipse cx="111" cy="210" rx="105" ry="9" fill="#000" opacity=".25"/><circle cx="110" cy="70" r="49" fill="none" stroke="#bca46a" opacity=".4"/><circle cx="110" cy="70" r="40" fill="none" stroke="#bca46a" stroke-dasharray="2 5"/><path d="M77 144c-62 45-66-8-39-9-7 13 6 26 27 1M137 145c62 44 72-2 49-9 2 18-16 23-38-1M91 163c-48 68-77 36-62 23 1 17 22 14 42-24m59 1c39 61 77 38 62 17-3 22-22 22-42-21M99 164c-25 64 34 67 26 28-8 12-14 14-13-20" fill="${fill}" stroke="#c1a16c" stroke-width="1.8"/><path d="m64 162 21-68 4-53 21-27 23 28 4 52 22 68-47 21Z" fill="${fill}" stroke="#a5b59a" stroke-width="1.5"/><path d="m79 112 66 0m-61-16 54 0M90 41h43M82 137h62M110 14V0" stroke="#b9aa73"/><path d="M94 48h35v35H94Z" fill="#142e34" stroke="#d0b378"/><path d="m111 47 12 17-12 18-12-18Z" fill="${light}"/><circle cx="111" cy="65" r="53" fill="#efb65d" opacity=".06"/><path d="m98 105 12-10 14 10-2 21-12 15-13-14Z" fill="#112c34" stroke="#ad9e6f"/><path d="m103 112 8 4 7-5" stroke="#edce83" stroke-width="3"/><path d="M70 163 53 114l-16-7 13 31m102 22 20-50 15-7-11 29" fill="none" stroke="#78a99c" stroke-width="4"/><path d="M57 65H13m152 0h43M66 29 38 8m116 19 29-23" stroke="#d1b578" opacity=".55"/><path d="m84 149 26 13 28-13" fill="none" stroke="#b9a471"/>`,
  };
  return `<svg class="portrait ${className}" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${drawings[kind] || drawings.hero}</svg>`;
}

export function seaBackdrop() {
  return `<svg class="sea-backdrop" viewBox="0 0 1000 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sea-sky" x2="0" y2="1"><stop stop-color="#14363d"/><stop offset="1" stop-color="#0d232d"/></linearGradient><radialGradient id="moon-haze"><stop stop-color="#aeaa79" stop-opacity=".18"/><stop offset="1" stop-color="#37615d" stop-opacity="0"/></radialGradient><pattern id="sea-grid" width="70" height="70" patternUnits="userSpaceOnUse"><path d="M70 0H0v70" fill="none" stroke="#80a99c" stroke-opacity=".06"/></pattern></defs><path fill="url(#sea-sky)" d="M0 0h1000v360H0z"/><path fill="url(#sea-grid)" d="M0 0h1000v360H0z"/><circle cx="642" cy="107" r="160" fill="url(#moon-haze)"/><circle cx="642" cy="107" r="71" stroke="#aaa778" opacity=".13" fill="none"/><circle cx="642" cy="107" r="61" stroke="#aaa778" opacity=".16" fill="none" stroke-dasharray="2 7"/><path d="m-40 231 80-29 29-45 17 35 70 21 24-17 32 36 91-15 56-49 16 29 26-5 54 41 123-15 37-26 26 10 47-41 34 35 60 16 72-18 26-43 35 36 110 43v130H0Z" fill="#0b252c"/><path d="m44 203 44-11 36 21m480-3 64-18 29 17m117-10 24-24 33 29" fill="none" stroke="#598277" opacity=".2"/><path d="M0 255q90-15 170 0t190-2 190 2 200-5 250 2M-30 281q90-10 180 0t190-2 190 2 200-5 290 2M-20 314q90-15 170 0t190-2 190 2 200-5 290 2M0 345q90-15 170 0t190-2 190 2 200-5 250 2" fill="none" stroke="#7e9c88" stroke-opacity=".11"/><path d="m24 40 50 0m-25-25v50M930 38h30m-15-15v30M369 58l6 6 6-6m-6 6v14" stroke="#b9aa77" opacity=".27"/><text x="407" y="320" fill="#8da593" font-family="Georgia,serif" font-size="12" letter-spacing="6" opacity=".19">MARE INCOGNITUM</text></svg>`;
}

export function chartMap(state, miniature = false) {
  const nextIds = availableRooms(state).map((room) => room.id);
  const lastId = state.path.at(-1);
  const coords = (room) => ({ x: 164 + room.col * 155 + (room.row % 2 ? 7 : -7), y: 477 - room.row * 69 });
  let connections = '';
  for (const room of ROOMS) {
    for (const next of ROOMS.filter((candidate) => candidate.row === room.row + 1 && (candidate.type === 'boss' || Math.abs(candidate.col - room.col) <= 1))) {
      const start = coords(room);
      const end = coords(next);
      const chosen = state.path.some((id, index) => id === room.id && state.path[index + 1] === next.id);
      connections += `<path d="M${start.x} ${start.y}C${start.x} ${start.y - 35},${end.x} ${end.y + 35},${end.x} ${end.y}" class="route-line ${chosen ? 'charted' : ''}"/>`;
    }
  }
  const symbols = { fight: 'sword', elite: 'skull', rest: 'fire', event: 'book', shop: 'shop', boss: 'crown' };
  const nodes = ROOMS.map((room) => {
    const point = coords(room);
    const visited = state.path.includes(room.id);
    const available = state.screen === 'map' && nextIds.includes(room.id);
    const current = room.id === lastId;
    const size = room.type === 'boss' ? 27 : 22;
    return `<g transform="translate(${point.x},${point.y})" class="map-node ${visited ? 'visited' : ''} ${available ? 'available' : ''} ${current ? 'current' : ''} ${room.type === 'boss' ? 'boss-node' : ''}" ${available && !miniature ? `role="button" tabindex="0" data-action="room" data-id="${room.id}" aria-label="Enter ${room.name}"` : ''}><title>${room.name} · ${ROOM_LABELS[room.type]}${available ? ' · Available' : ''}</title>${current || available ? `<circle r="${size + 7}" class="node-halo"/>` : ''}<path d="M0 ${-size} ${size} 0 0 ${size} ${-size} 0Z" class="node-diamond"/><g transform="translate(-12,-12) scale(.75)" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon(visited && !current ? 'check' : symbols[room.type], '', 32).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>${!miniature && (room.type === 'boss' || current) ? `<text y="${room.type === 'boss' ? -42 : 43}" text-anchor="middle" class="node-label">${room.type === 'boss' ? 'THE DROWNED MERIDIAN' : 'YOU ARE HERE'}</text>` : ''}${available && !miniature ? '<text y="43" text-anchor="middle" class="available-label">CHOOSE</text>' : ''}</g>`;
  }).join('');
  return `<svg class="chart-map ${miniature ? 'mini-map' : ''}" viewBox="0 0 640 545" aria-label="Branching island map. Gold lines show your chosen path."><defs><pattern id="chart-grid-${miniature}" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0v48" fill="none" stroke="#a3b5a3" stroke-opacity=".05"/></pattern></defs><path d="M0 0h640v545H0z" fill="url(#chart-grid-${miniature})"/><g fill="#234149" stroke="#5a7771" stroke-width=".8" opacity=".32"><path d="m66 185 26-32 34 3 20 35-22 21-34-4-9 23-20-13Z"/><path d="m491 292 46-28 25 10 2 28 35 14-18 28-31-9-28 24-29-19Z"/><path d="m231 337 19-26 26 10 14 28-15 17-29-3Z"/><path d="m372 97 20-31 24 10 8 30-24 13Z"/></g>${connections}${nodes}${!miniature ? `<g transform="translate(551,466)" opacity=".45">${icon('compass', '', 48)}<text x="24" y="-8" text-anchor="middle" fill="#b9ae83" font-size="10" font-family="Georgia">N</text></g><text x="60" y="491" class="map-ocean-label" transform="rotate(-90,60,491)">THE UNWRITTEN SEA</text><text x="98" y="40" class="map-coordinate">36° N</text><text x="507" y="40" class="map-coordinate">14° W</text>` : ''}</svg>`;
}

export function cardArt(kind) {
  return `<svg class="card-art" viewBox="0 0 160 85" aria-hidden="true"><path d="M15 44h130M80 5v75" stroke="currentColor" opacity=".12"/><ellipse cx="80" cy="44" rx="48" ry="31" fill="none" stroke="currentColor" opacity=".15"/><circle cx="80" cy="43" r="28" fill="currentColor" opacity=".04"/><g transform="translate(59,21) scale(1.35)" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[kind] || ICON_PATHS.compass}</g><path d="m24 15 4 0m-2-2v4m108 55h5m-2-3v6M126 14h6M27 70h5" stroke="currentColor" opacity=".45"/></svg>`;
}
