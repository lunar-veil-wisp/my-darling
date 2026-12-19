import test from 'node:test';
import assert from 'node:assert/strict';
import { PETS, PET_IDS } from '../src/core/pets.js';
import { THEME_IDS } from '../src/core/themes.js';
import { MOOD_IDS, computeLevel, evaluatePetState, evaluateAchievements } from '../src/core/engine.js';
import { renderPetSvg } from '../src/core/renderer.js';

test('all pixel pets have valid 16x16 multi-frame grids', () => {
  for (const id of PET_IDS) {
    const pet = PETS[id];
    assert.ok(pet.frames.length >= 2, `${id} should have at least 2 animation frames`);
    for (const [frameIdx, frame] of pet.frames.entries()) {
      assert.equal(frame.length, 16, `${id} frame ${frameIdx} should have 16 rows`);
      for (const [rowIdx, row] of frame.entries()) {
        assert.equal(
          row.length,
          16,
          `${id} frame ${frameIdx} row ${rowIdx} should have 16 cols, got ${row.length}`
        );
      }
    }
  }
});

test('6-tier level & mythic prestige curve rewards heavy contributors', () => {
  const rookie = computeLevel({ yearlyContributions: 5 });
  const builder = computeLevel({ yearlyContributions: 400, totalStars: 20, totalPRs: 10 });
  const mythic = computeLevel({ yearlyContributions: 2500, totalStars: 1500, totalPRs: 120 });

  assert.equal(rookie.level, 1);
  assert.ok(builder.level >= 12 && builder.level < 30);
  assert.ok(mythic.level >= 50, `Expected mythic level >= 50, got ${mythic.level}`);
});

test('achievement engine unlocks all 6 slots for top open-source contributors', () => {
  const res = evaluateAchievements({
    totalStars: 1500,
    streakDays: 42,
    longestStreak: 120,
    yearlyContributions: 2400,
    totalPRs: 65,
    languageCount: 5,
    repoCount: 25,
  });

  assert.equal(res.unlockedCount, 6);
  assert.equal(res.displayBadges.length, 4);
  assert.equal(res.displayBadges[0].rarity, 'mythic');
});

test('mood priority triggers expected easter eggs', () => {
  assert.equal(
    evaluatePetState({ daysSinceLastCommit: 20, streakDays: 0 }).mood.id,
    'sleeping'
  );
  assert.equal(
    evaluatePetState({ daysSinceLastCommit: 5, streakDays: 0 }).mood.id,
    'hungry'
  );
  assert.equal(
    evaluatePetState({ daysSinceLastCommit: 0, hasLateNightCommit: true, streakDays: 8 }).mood.id,
    'night-owl'
  );
  assert.equal(
    evaluatePetState({ daysSinceLastCommit: 0, streakDays: 6 }).mood.id,
    'streak'
  );
  assert.equal(
    evaluatePetState({ daysSinceLastCommit: 0, weekendCommits: 4 }).mood.id,
    'weekend'
  );
});

test('v0.2 renderer generates GitHub-safe animated SVGs with achievements & Tech DNA', () => {
  const sampleStats = {
    username: 'test<user>&dev',
    primaryLanguage: 'C',
    topLanguages: [
      { name: 'C', percent: 60 },
      { name: 'JavaScript', percent: 40 },
    ],
    languageCount: 3,
    yearlyContributions: 1250,
    weeklyCommits: 28,
    streakDays: 14,
    longestStreak: 35,
    totalStars: 180,
    totalPRs: 24,
    repoCount: 12,
    daysSinceLastCommit: 0,
  };

  for (const pet of PET_IDS) {
    for (const theme of THEME_IDS) {
      for (const mood of MOOD_IDS) {
        const svg = renderPetSvg(sampleStats, { pet, theme, moodOverride: mood, lang: 'zh' });
        assert.ok(svg.startsWith('<svg '), 'should output valid svg root');
        assert.ok(svg.includes('</svg>'), 'should close svg root');
        assert.ok(!svg.includes('<script'), 'must never contain <script>');
        assert.ok(svg.includes('@keyframes'), 'should contain CSS animations');
        assert.ok(svg.includes('test&lt;user&gt;&amp;dev'), 'must XML-escape username');
        assert.ok(svg.includes('技术栈基因'), 'should include Tech DNA bar');
        assert.ok(svg.includes('成就 6/6'), 'should display unlocked achievement count');
      }
    }
  }
});
