#!/usr/bin/env node
/**
 * Local CLI for generating CommitPet v0.3 animated SVGs & showcase demos.
 */

import fs from 'node:fs';
import path from 'node:path';
import { renderPetSvg } from './core/renderer.js';
import { AI_CHARACTERS, resolveFormTier } from './core/anime.js';
import { evaluatePetState } from './core/engine.js';
import { loadSpriteDataUri } from './sprites.js';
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
      file: 'deepseek-queen-dark.svg',
      stats: {
        username: 'abyss-coder',
        primaryLanguage: 'C',
        topLanguages: [
          { name: 'C', percent: 56 },
          { name: 'Python', percent: 30 },
          { name: 'Rust', percent: 14 },
        ],
        languageCount: 5,
        yearlyContributions: 2350,
        weeklyCommits: 42,
        streakDays: 68,
        longestStreak: 112,
        daysSinceLastCommit: 0,
        totalStars: 1480,
        totalPRs: 72,
        totalIssues: 45,
        repoCount: 24,
        hasLateNightCommit: true,
      },
      options: { pet: 'deepseek', theme: 'dark', lang: 'zh', moodOverride: 'night-owl', whisper: '💕 凌晨还在写代码？陪我歇一会嘛~' },
    },
    {
      file: 'gemini-teen-light.svg',
      stats: {
        username: 'starlight-dev',
        primaryLanguage: 'TypeScript',
        topLanguages: [
          { name: 'TypeScript', percent: 58 },
          { name: 'Go', percent: 26 },
          { name: 'Rust', percent: 16 },
        ],
        languageCount: 4,
        yearlyContributions: 740,
        weeklyCommits: 28,
        streakDays: 14,
        longestStreak: 31,
        daysSinceLastCommit: 0,
        totalStars: 165,
        totalPRs: 26,
        totalIssues: 18,
        repoCount: 13,
      },
      options: { pet: 'gemini', theme: 'light', lang: 'zh', moodOverride: 'streak', levelOverride: 16, whisper: '✨ 双子星辉只为你闪烁，快喂我！' },
    },
    {
      file: 'zhipu-baby-sakura.svg',
      stats: {
        username: 'jade-newbie',
        primaryLanguage: 'Python',
        topLanguages: [
          { name: 'Python', percent: 68 },
          { name: 'C', percent: 32 },
        ],
        languageCount: 2,
        yearlyContributions: 65,
        weeklyCommits: 8,
        streakDays: 4,
        longestStreak: 4,
        daysSinceLastCommit: 0,
        totalStars: 12,
        totalPRs: 2,
        totalIssues: 3,
        repoCount: 4,
      },
      options: { pet: 'zhipu', theme: 'sakura', lang: 'zh', moodOverride: 'happy', levelOverride: 4, whisper: '🥺 宝宝要贴贴，今天也投喂我嘛~' },
    },
    {
      file: 'claude-queen-dark.svg',
      stats: {
        username: 'amber-architect',
        primaryLanguage: 'Rust',
        topLanguages: [
          { name: 'Rust', percent: 62 },
          { name: 'TypeScript', percent: 24 },
          { name: 'C++', percent: 14 },
        ],
        languageCount: 4,
        yearlyContributions: 1620,
        weeklyCommits: 31,
        streakDays: 34,
        longestStreak: 48,
        daysSinceLastCommit: 0,
        totalStars: 520,
        totalPRs: 54,
        totalIssues: 29,
        repoCount: 19,
      },
      options: { pet: 'claude', theme: 'dark', lang: 'zh', moodOverride: 'happy', levelOverride: 34, whisper: '🥐 辛苦了，靠过来歇一会好不好？' },
    },
    {
      file: 'gpt-queen-light.svg',
      stats: {
        username: 'emerald-builder',
        primaryLanguage: 'JavaScript',
        topLanguages: [
          { name: 'JavaScript', percent: 55 },
          { name: 'Python', percent: 30 },
          { name: 'Go', percent: 15 },
        ],
        languageCount: 4,
        yearlyContributions: 1380,
        weeklyCommits: 25,
        streakDays: 22,
        longestStreak: 40,
        daysSinceLastCommit: 0,
        totalStars: 380,
        totalPRs: 41,
        totalIssues: 22,
        repoCount: 21,
      },
      options: { pet: 'gpt', theme: 'light', lang: 'zh', moodOverride: 'happy', levelOverride: 32, whisper: '🍀 每天上线都要先来看我哦~' },
    },
  ];

  for (const item of demos) {
    const evalState = evaluatePetState(item.stats, { levelOverride: item.options.levelOverride });
    const spriteHref = AI_CHARACTERS[item.options.pet]
      ? loadSpriteDataUri(item.options.pet, resolveFormTier(evalState.level))
      : undefined;
    const svg = renderPetSvg(item.stats, { ...item.options, spriteHref });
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
      totalIssues: Number(args.issues ?? 4),
      repoCount: Number(args.repos ?? 6),
      hasLateNightCommit: Boolean(args.night),
    };
  }

  const petId = args.pet || 'deepseek';
  const levelOverride = args.level ? Number(args.level) : undefined;
  const evalState = evaluatePetState(stats, { levelOverride });
  const spriteHref = AI_CHARACTERS[petId]
    ? loadSpriteDataUri(petId, resolveFormTier(evalState.level))
    : undefined;

  const svg = renderPetSvg(stats, {
    pet: petId,
    theme: args.theme || 'dark',
    lang: args.lang || 'zh',
    customName: args.name || '',
    moodOverride: args.mood || '',
    whisper: args.whisper || '',
    levelOverride,
    spriteHref,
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
