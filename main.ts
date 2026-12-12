import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const sourceFolders = ['game', 'screenshots'].map((folder) => resolve(source, folder));
if (output === resolve(source) || sourceFolders.some((folder) => output === folder || output.startsWith(`${folder}/`))) {
  throw new Error('MAKEFUN_OUTPUT_DIR must be a separate output directory.');
}

mkdirSync(output, { recursive: true });
rmSync(join(output, 'dossier.json'), { force: true });
for (const folder of ['game', 'screenshots']) {
  rmSync(join(output, folder), { recursive: true, force: true });
  cpSync(join(source, folder), join(output, folder), { recursive: true });
}

try {
  const screenshots = readdirSync(join(output, 'screenshots'), { withFileTypes: true }).filter((file) => file.isFile() && !file.name.startsWith('.'));
  if (screenshots.length < 3 || screenshots.length > 4) throw new Error(`screenshots/ must hold 3 or 4 real browser captures; found ${screenshots.length}.`);
  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log(`Tidebound Cartographer dossier written to ${join(output, 'dossier.json')}`);
} catch (error) {
  console.error(`No dossier written: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
