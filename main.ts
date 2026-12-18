// Hands the game in: copies game/ and screenshots/ to the output directory
// and writes the dossier the judge reads, using the kit's own library.
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
// Clear only what we own inside the output; never delete the mount itself.
for (const name of ['game', 'screenshots', 'dossier.json']) {
const target = join(out, name);
if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
text_max_bytes: 163840,
screenshots: { max: 4, max_bytes: 262144 },
game_max_files: 993,
game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('Fourfold Resonance handed in: game, screenshots and dossier written.');
