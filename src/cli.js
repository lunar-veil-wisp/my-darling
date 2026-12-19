#!/usr/bin/env node
/**
 * Local CLI for generating CommitPet animated SVGs & showcase demos.
 *
 * Usage:
 *   node src/cli.js --demo
 *   node src/cli.js --user octocat --pet capybara --theme dark --out my-pet.svg
 */

import fs from 'node:fs';
import path from 'node:path';
import { renderPetSvg } from './core/renderer.js';
import { fetchGitHubStats } from './github.js';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

async function generateDemoGallery(outDir) {
  fs.mkdirSync(outDir, { recursive: true });

  const demos = [
    {
      file: 'cat-night-dark.svg',
      stats: {
        username: 'dev-mochi',
        primaryLanguage: 'C',
        yearlyContributions: 486,
        weeklyCommits: 24,
        streakDays: 8,
        daysSinceLastCommit: 0,
        hasLateNightCommit: true,
      },
      options: { pet: 'cat', theme: 'dark', lang: 'zh', moodOverride: 'night-owl' },
    },
    {
      file: 'capybara-streak-light.svg',
      stats: {
        username: 'zen-coder',
        primaryLanguage: 'Python',
        yearlyContributions: 1280,
        weeklyCommits: 31,
        streakDays: 14,
        daysSinceLastCommit: 0,
      },
      options: { pet: 'capybara', theme: 'light', lang: 'zh', moodOverride: 'streak' },
    },
    {
      file: 'bonsai-legend-gameboy.svg',
      stats: {
        username: 'pixel-sage',
        primaryLanguage: 'TypeScript',
        yearlyContributions: 2650,
        weeklyCommits: 18,
        streakDays: 21,
        daysSinceLastCommit: 0,
      },
      options: { pet: 'bonsai', theme: 'gameboy', lang: 'en', moodOverride: 'happy' },
    },
    {
      file: 'cat-sleeping-sakura.svg',
      stats: {
        username: 'afk-hacker',
        primaryLanguage: 'Rust',
        yearlyContributions: 210,
        weeklyCommits: 0,
        streakDays: 0,
        daysSinceLastCommit: 19,
      },
      options: { pet: 'cat', theme: 'sakura', lang: 'zh', moodOverride: 'sleeping' },
    },
  ];

  for (const item of demos) {
    const svg = renderPetSvg(item.stats, item.options);
    const dest = path.join(outDir, item.file);
    fs.writeFileSync(dest, svg, 'utf8');
    console.log(`Generated demo: ${dest}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.demo) {
    await generateDemoGallery(path.resolve(args.out || 'assets/demo'));
    return;
  }

  const username = args.user || 'developer';
  let stats;
  if (args.user && !args.mock) {
    console.log(`Fetching GitHub profile stats for @${username}...`);
    stats = await fetchGitHubStats(username, {
      timezoneOffset: Number(args.tz ?? 8),
    });
  } else {
    stats = {
      username,
      primaryLanguage: args.language || 'C',
      yearlyContributions: Number(args.yearly ?? 420),
      weeklyCommits: Number(args.weekly ?? 16),
      streakDays: Number(args.streak ?? 6),
      daysSinceLastCommit: Number(args.inactive ?? 0),
      hasLateNightCommit: Boolean(args.night),
    };
  }

  const svg = renderPetSvg(stats, {
    pet: args.pet || 'cat',
    theme: args.theme || 'dark',
    lang: args.lang || 'zh',
    customName: args.name || '',
    moodOverride: args.mood || '',
  });

  const outPath = path.resolve(args.out || 'commitpet.svg');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, svg, 'utf8');
  console.log(`Saved animated SVG to: ${outPath}`);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
