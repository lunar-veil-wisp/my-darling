/**
 * CommitPet game mechanics & state machine.
 * Turns raw GitHub activity metrics into Level, EXP, HP, Evolution Stage, and Mood / Easter Eggs.
 */

export const MOODS = {
  streak: {
    id: 'streak',
    icon: '🔥',
    label: { zh: '狂热心流', en: 'On Fire' },
    quote: { zh: '键盘冒烟，代码狂飙', en: 'Unstoppable coding flow!' },
  },
  'night-owl': {
    id: 'night-owl',
    icon: '☕',
    label: { zh: '深夜修仙', en: 'Night Owl' },
    quote: { zh: '凌晨 Commit，咖啡续命', en: 'Late-night coffee commits' },
  },
  weekend: {
    id: 'weekend',
    icon: '😎',
    label: { zh: '周末卷王', en: 'Weekend Pro' },
    quote: { zh: '周末还在悄悄卷代码', en: 'Shipping on the weekend' },
  },
  hungry: {
    id: 'hungry',
    icon: '🍖',
    label: { zh: '饿肚子了', en: 'Hungry' },
    quote: { zh: '好几天没投喂代码啦', en: 'Feed me a commit soon!' },
  },
  sleeping: {
    id: 'sleeping',
    icon: '💤',
    label: { zh: '长草休眠', en: 'Sleeping' },
    quote: { zh: '头顶长草，快回来推代码', en: 'Wake me up with a push' },
  },
  happy: {
    id: 'happy',
    icon: '✨',
    label: { zh: '开心日常', en: 'Happy' },
    quote: { zh: '稳步推进，今天也很棒', en: 'Making steady progress!' },
  },
};

export const MOOD_IDS = Object.keys(MOODS);

export const STAGES = [
  { id: 'sprout', minLevel: 1, name: { zh: '萌新期', en: 'Sprout' } },
  { id: 'coder', minLevel: 5, name: { zh: '成长期', en: 'Coder' } },
  { id: 'hacker', minLevel: 15, name: { zh: '完全体', en: 'Master' } },
  { id: 'legend', minLevel: 30, name: { zh: '传说形态', en: 'Legend' } },
];

/**
 * Compute level & remaining EXP from total yearly contributions.
 * Uses a smooth curve so beginners level up fast while veterans keep progressing.
 *
 * @param {number} yearlyContributions
 */
export function computeLevel(yearlyContributions) {
  const safeTotal = Math.max(0, Math.floor(yearlyContributions || 0));
  // Each contribution gives 10 XP. Level n requires 80 + (n - 1) * 40 XP.
  let remainingXp = safeTotal * 10;
  let level = 1;
  let needed = 80;

  while (remainingXp >= needed && level < 99) {
    remainingXp -= needed;
    level++;
    needed = 80 + (level - 1) * 40;
  }

  return {
    level,
    exp: remainingXp,
    expMax: needed,
    expPercent: Math.min(100, Math.round((remainingXp / needed) * 100)),
  };
}

/**
 * Resolve evolution stage from level.
 * @param {number} level
 */
export function resolveStage(level) {
  let current = STAGES[0];
  for (const stage of STAGES) {
    if (level >= stage.minLevel) {
      current = stage;
    }
  }
  return current;
}

/**
 * Compute HP (0..100) from inactivity days + recent 7-day commits + streak.
 * @param {object} stats
 */
export function computeHp(stats) {
  const daysInactive = Math.max(0, stats.daysSinceLastCommit ?? 0);
  const weeklyCommits = Math.max(0, stats.weeklyCommits ?? 0);
  const streakDays = Math.max(0, stats.streakDays ?? 0);

  let hp = 78 - daysInactive * 8 + Math.min(20, weeklyCommits * 2) + Math.min(15, streakDays * 2);
  if (daysInactive >= 14) {
    hp = Math.min(hp, 20);
  }
  return Math.max(10, Math.min(100, Math.round(hp)));
}

/**
 * Determine pet mood (with optional manual override for demos / previews).
 * @param {object} stats
 * @param {string} [moodOverride]
 */
export function resolveMood(stats, moodOverride) {
  if (moodOverride && MOODS[moodOverride]) {
    return MOODS[moodOverride];
  }

  const daysInactive = Math.max(0, stats.daysSinceLastCommit ?? 0);
  const streakDays = Math.max(0, stats.streakDays ?? 0);
  const hasLateNightCommit = Boolean(stats.hasLateNightCommit);
  const weekendCommits = Math.max(0, stats.weekendCommits ?? 0);

  if (daysInactive >= 14) return MOODS.sleeping;
  if (daysInactive >= 3) return MOODS.hungry;
  if (hasLateNightCommit) return MOODS['night-owl'];
  if (streakDays >= 5) return MOODS.streak;
  if (weekendCommits >= 3) return MOODS.weekend;
  return MOODS.happy;
}

/**
 * Evaluate full pet state from user GitHub stats + config options.
 * @param {object} stats
 * @param {object} [options]
 */
export function evaluatePetState(stats, options = {}) {
  const yearlyContributions = Math.max(0, Number(stats.yearlyContributions ?? 0));
  const weeklyCommits = Math.max(0, Number(stats.weeklyCommits ?? 0));
  const streakDays = Math.max(0, Number(stats.streakDays ?? 0));
  const daysSinceLastCommit = Math.max(0, Number(stats.daysSinceLastCommit ?? 0));

  const levelInfo =
    typeof options.levelOverride === 'number' && options.levelOverride > 0
      ? {
          level: Math.min(99, Math.floor(options.levelOverride)),
          exp: 64,
          expMax: 100,
          expPercent: 64,
        }
      : computeLevel(yearlyContributions);

  const stage = resolveStage(levelInfo.level);
  const mood = resolveMood(
    {
      daysSinceLastCommit,
      streakDays,
      hasLateNightCommit: stats.hasLateNightCommit,
      weekendCommits: stats.weekendCommits,
    },
    options.moodOverride
  );
  const hp =
    options.moodOverride === 'sleeping'
      ? 18
      : options.moodOverride === 'hungry'
        ? 38
        : computeHp({ daysSinceLastCommit, weeklyCommits, streakDays });

  return {
    username: stats.username || 'developer',
    primaryLanguage: stats.primaryLanguage || 'C',
    yearlyContributions,
    weeklyCommits,
    streakDays,
    daysSinceLastCommit,
    hasLateNightCommit: Boolean(stats.hasLateNightCommit) || mood.id === 'night-owl',
    ...levelInfo,
    stage,
    mood,
    hp,
  };
}
