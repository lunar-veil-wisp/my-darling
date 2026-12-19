#!/usr/bin/env node
/**
 * Local CLI for generating CommitPet v0.2 animated SVGs & showcase demos.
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
        username: 'sys-alchemist',
        primaryLanguage: 'C',
        topLanguages: [
          { name: 'C', percent: 62 },
          { name: 'Python', percent: 24 },
          { name: 'Shell', percent: 14 },
        ],
        languageCount: 3,
        yearlyContributions: 620,
        weeklyCommits: 24,
        streakDays: 12,
        longestStreak: 19,
        daysSinceLastCommit: 0,
        totalStars: 48,
        totalPRs: 16,
        repoCount: 11,
        hasLateNightCommit: true,
      },
      options: { pet: 'cat', theme: 'dark', lang: 'zh', moodOverride: 'night-owl' },
    },
    {
      file: 'capybara-streak-light.svg',
      stats: {
        username: 'open-source-hero',
        primaryLanguage: 'TypeScript',
        topLanguages: [
          { name: 'TypeScript', percent: 54 },
          { name: 'Rust', percent: 28 },
          { name: 'Go', percent: 18 },
        ],
        languageCount: 5,
        yearlyContributions: 2450,
        weeklyCommits: 46,
        streakDays: 38,
        longestStreak: 112,
        daysSinceLastCommit: 0,
        totalStars: 1680,
        totalPRs: 84,
        repoCount: 28,
      },
      options: { pet: 'capybara', theme: 'light', lang: 'zh', moodOverride: 'streak' },
    },
    {
      file: 'bonsai-legend-gameboy.svg',
      stats: {
        username: 'pixel-sage',
        primaryLanguage: 'Rust',
        topLanguages: [
          { name: 'Rust', percent: 68 },
          { name: 'C++', percent: 20 },
          { name: 'Python', percent: 12 },
        ],
        languageCount: 4,
        yearlyContributions: 1480,
        weeklyCommits: 19,
        streakDays: 32,
        longestStreak: 45,
        daysSinceLastCommit: 0,
        totalStars: 320,
        totalPRs: 29,
        repoCount: 16,
      },
      options: { pet: 'bonsai', theme: 'gameboy', lang: 'en', moodOverride: 'happy' },
    },
    {
      file: 'cat-sleeping-sakura.svg',
      stats: {
        username: 'afk-hacker',
        primaryLanguage: 'Python',
        topLanguages: [
          { name: 'Python', percent: 70 },
          { name: 'JavaScript', percent: 30 },
        ],
        languageCount: 2,
        yearlyContributions: 210,
        weeklyCommits: 0,
        streakDays: 0,
        longestStreak: 6,
        daysSinceLastCommit: 19,
        totalStars: 5,
        totalPRs: 2,
        repoCount: 4,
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
      token: args.token || process.env.GITHUB_TOKEN || '',
      timezoneOffset: Number(args.tz ?? 8),
    });
  } else {
    stats = {
      username,
      primaryLanguage: args.language || 'C',
      topLanguages: [
        { name: args.language || 'C', percent: 68 },
        { name: 'JavaScript', percent: 22 },
        { name: 'HTML', percent: 10 },
      ],
      languageCount: 3,
      yearlyContributions: Number(args.yearly ?? 420),
      weeklyCommits: Number(args.weekly ?? 16),
      streakDays: Number(args.streak ?? 6),
      longestStreak: Number(args.streak ?? 6),
      daysSinceLastCommit: Number(args.inactive ?? 0),
      totalStars: Number(args.stars ?? 25),
      totalPRs: Number(args.prs ?? 8),
      repoCount: Number(args.repos ?? 6),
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
