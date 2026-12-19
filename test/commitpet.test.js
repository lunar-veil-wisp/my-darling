import test from 'node:test';
import assert from 'node:assert/strict';
import { PETS, PET_IDS } from '../src/core/pets.js';
import { AI_CHARACTER_IDS, resolveFormTier } from '../src/core/anime.js';
import { loadSpriteDataUri } from '../src/sprites.js';
import { FOODS, computeFoodQuota, drawRandomFood } from '../src/core/interact.js';
import { THEME_IDS } from '../src/core/themes.js';
import { MOOD_IDS, computeLevel, evaluatePetState, evaluateAchievements } from '../src/core/engine.js';
import { renderPetSvg } from '../src/core/renderer.js';

test('all classic pixel pets have valid 16x16 multi-frame grids', () => {
  for (const id of PET_IDS) {
    const pet = PETS[id];
    assert.ok(pet.frames.length >= 2);
    for (const frame of pet.frames) {
      assert.equal(frame.length, 16);
      for (const row of frame) assert.equal(row.length, 16);
    }
  }
});

test('all 5 AI characters evolve cleanly across baby, teen, and queen forms', () => {
  assert.deepEqual(AI_CHARACTER_IDS, ['deepseek', 'zhipu', 'gpt', 'gemini', 'claude']);
  assert.equal(resolveFormTier(3), 'baby');
  assert.equal(resolveFormTier(15), 'teen');
  assert.equal(resolveFormTier(30), 'queen');

  const stats = {
    username: 'test-dev',
    primaryLanguage: 'C',
    yearlyContributions: 400,
    totalStars: 50,
    totalPRs: 10,
    totalIssues: 5,
    repoCount: 8,
  };

  for (const id of AI_CHARACTER_IDS) {
    for (const [lv, expectedForm, expectedTag] of [[3, 'baby', '宝宝'], [15, 'teen', '少女'], [30, 'queen', '御姐']]) {
      const spriteHref = loadSpriteDataUri(id, expectedForm);
      assert.ok(spriteHref && spriteHref.startsWith('data:image/png;base64,'), `missing sprite for ${id}-${expectedForm}`);
      const svg = renderPetSvg(stats, { pet: id, theme: 'dark', levelOverride: lv, lang: 'zh', spriteHref });
      assert.ok(svg.startsWith('<svg '));
      assert.ok(svg.includes('</svg>'));
      assert.ok(!svg.includes('<script'));
      assert.ok(svg.includes(expectedTag), `${id} at Lv.${lv} should render ${expectedTag}`);
      assert.ok(svg.includes('data:image/png;base64,'), `${id}-${expectedForm} should embed sprite`);
    }
  }
});

test('food quota scales primarily with stars plus activity/repos/issues/PRs', () => {
  const lowStar = computeFoodQuota({ totalStars: 2, yearlyContributions: 50, streakDays: 3, repoCount: 2, totalIssues: 1, totalPRs: 1 });
  const highStar = computeFoodQuota({ totalStars: 200, yearlyContributions: 50, streakDays: 3, repoCount: 2, totalIssues: 1, totalPRs: 1 });

  assert.equal(lowStar.breakdown.fromStars, 6);
  assert.equal(highStar.breakdown.fromStars, 600);
  assert.ok(highStar.total > lowStar.total + 500);

  const food = drawRandomFood(() => 0.99);
  assert.ok(FOODS.some((f) => f.id === food.id));
});

test('6-tier level & achievement engine rewards active open-source contributors', () => {
  const mythic = computeLevel({ yearlyContributions: 2500, totalStars: 1500, totalPRs: 120 });
  assert.ok(mythic.level >= 50);

  const ach = evaluateAchievements({
    totalStars: 1500,
    streakDays: 42,
    longestStreak: 120,
    yearlyContributions: 2400,
    totalPRs: 65,
    languageCount: 5,
    repoCount: 25,
  });
  assert.equal(ach.unlockedCount, 6);
  assert.equal(ach.displayBadges[0].rarity, 'mythic');
});

test('mood priority and XML escaping stay safe across all pets and themes', () => {
  assert.equal(evaluatePetState({ daysSinceLastCommit: 20 }).mood.id, 'sleeping');
  assert.equal(evaluatePetState({ daysSinceLastCommit: 0, hasLateNightCommit: true }).mood.id, 'night-owl');

  for (const theme of THEME_IDS) {
    for (const mood of MOOD_IDS) {
      const svg = renderPetSvg(
        { username: 'a<b>&c', primaryLanguage: 'C', totalStars: 10 },
        { pet: 'deepseek', theme, moodOverride: mood, lang: 'zh' }
      );
      assert.ok(svg.includes('a&lt;b&gt;&amp;c'));
      assert.ok(!svg.includes('<script'));
    }
  }
});
