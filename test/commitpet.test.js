import test from 'node:test';
import assert from 'node:assert/strict';
import { PETS, PET_IDS } from '../src/core/pets.js';
import { THEME_IDS } from '../src/core/themes.js';
import { MOOD_IDS, computeLevel, evaluatePetState } from '../src/core/engine.js';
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

test('level and evolution curve progresses smoothly', () => {
  const rookie = computeLevel(5);
  const mid = computeLevel(400);
  const legend = computeLevel(3000);

  assert.equal(rookie.level, 1);
  assert.ok(mid.level >= 5 && mid.level < 30);
  assert.ok(legend.level >= 30);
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

test('renderer generates GitHub-safe animated SVGs for every pet, theme, and mood', () => {
  const sampleStats = {
    username: 'test<user>&dev',
    primaryLanguage: 'C',
    yearlyContributions: 650,
    weeklyCommits: 18,
    streakDays: 6,
    daysSinceLastCommit: 0,
  };

  for (const pet of PET_IDS) {
    for (const theme of THEME_IDS) {
      for (const mood of MOOD_IDS) {
        const svg = renderPetSvg(sampleStats, { pet, theme, moodOverride: mood, lang: 'zh' });
        assert.ok(svg.startsWith('<svg '), 'should output valid svg root');
        assert.ok(svg.includes('</svg>'), 'should close svg root');
        assert.ok(!svg.includes('<script'), 'must never contain <script> (blocked by GitHub)');
        assert.ok(svg.includes('@keyframes'), 'should contain CSS animations');
        assert.ok(svg.includes('test&lt;user&gt;&amp;dev'), 'must XML-escape username');
      }
    }
  }
});
