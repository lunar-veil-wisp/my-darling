/**
 * GitHub Action entry point (zero external dependencies, Node 20+ native).
 * Reads INPUT_* env vars defined in action.yml, fetches GitHub stats, and writes
 * dark + light (or custom theme) animated SVG files to disk.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fetchGitHubStats } from './github.js';
import { renderPetSvg } from './core/renderer.js';
import { AI_CHARACTERS, resolveFormTier } from './core/anime.js';
import { evaluatePetState } from './core/engine.js';
import { loadSpriteDataUri } from './sprites.js';

function getInput(name, fallback = '') {
  const key = `INPUT_${name.replace(/ /g, '_').toUpperCase()}`;
  const value = process.env[key];
  return value !== undefined && value.trim() !== '' ? value.trim() : fallback;
}

async function run() {
  const username =
    getInput('username') ||
    process.env.GITHUB_REPOSITORY_OWNER ||
    'octocat';
  const pet = getInput('pet', 'cat');
  const theme = getInput('theme', 'auto');
  const lang = getInput('lang', 'zh');
  const customName = getInput('pet_name', '');
  const moodOverride = getInput('mood_override', '');
  const timezoneOffset = Number(getInput('timezone_offset', '8'));
  const outputDir = getInput('output_dir', 'dist');
  const token = getInput('github_token') || process.env.GITHUB_TOKEN || '';

  console.log(`[CommitPet] Fetching GitHub activity for @${username}...`);
  const stats = await fetchGitHubStats(username, { token, timezoneOffset });

  fs.mkdirSync(outputDir, { recursive: true });

  const evaluated = evaluatePetState(stats, { moodOverride });
  const spriteHref = AI_CHARACTERS[pet]
    ? loadSpriteDataUri(pet, resolveFormTier(evaluated.level))
    : undefined;
  const baseOptions = { pet, lang, customName, moodOverride, spriteHref };

  if (theme === 'auto') {
    const darkPath = path.join(outputDir, 'commitpet-dark.svg');
    const lightPath = path.join(outputDir, 'commitpet-light.svg');
    fs.writeFileSync(darkPath, renderPetSvg(stats, { ...baseOptions, theme: 'dark' }), 'utf8');
    fs.writeFileSync(lightPath, renderPetSvg(stats, { ...baseOptions, theme: 'light' }), 'utf8');
    console.log(`[CommitPet] Generated:\n  - ${darkPath}\n  - ${lightPath}`);
  } else {
    const outPath = path.join(outputDir, `commitpet-${theme}.svg`);
    fs.writeFileSync(outPath, renderPetSvg(stats, { ...baseOptions, theme }), 'utf8');
    console.log(`[CommitPet] Generated:\n  - ${outPath}`);
  }
}

run().catch((err) => {
  console.error(`[CommitPet] Error: ${err.message}`);
  process.exit(1);
});
