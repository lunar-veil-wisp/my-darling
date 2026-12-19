/**
 * CommitPet v0.2 game mechanics, developer DNA class titles, and RPG achievement system.
 * Designed so high-activity developers unlock gleaming prestige tiers & trophies,
 * while recruiters get an instant, memorable snapshot of engineering habits & tech stack.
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

/**
 * 6-tier evolution progression — each tier visibly upgrades the pixel room!
 */
export const STAGES = [
  { id: 'sprout', minLevel: 1, tier: 'bronze', name: { zh: '萌新孵化', en: 'Sprout' } },
  { id: 'coder', minLevel: 5, tier: 'silver', name: { zh: '进阶码农', en: 'Coder' } },
  { id: 'builder', minLevel: 12, tier: 'emerald', name: { zh: '架构工匠', en: 'Builder' } },
  { id: 'maintainer', minLevel: 20, tier: 'violet', name: { zh: '开源主力', en: 'Maintainer' } },
  { id: 'legend', minLevel: 30, tier: 'gold', name: { zh: '极客传说', en: 'Legend' } },
  { id: 'mythic', minLevel: 50, tier: 'mythic', name: { zh: '开源神话', en: 'Mythic' } },
];

/** Developer RPG class titles derived from primary stack & versatility */
const CLASS_TITLES = {
  C: { zh: '底层炼金术士', en: 'Systems Alchemist' },
  'C++': { zh: '性能锻造师', en: 'Performance Forger' },
  Rust: { zh: '内存守护圣骑', en: 'Memory Paladin' },
  Python: { zh: '脚本大魔导师', en: 'Python Archmage' },
  TypeScript: { zh: '类型架构师', en: 'Type Architect' },
  JavaScript: { zh: '全栈造物主', en: 'Web Crafter' },
  Go: { zh: '高并发领航员', en: 'Cloud Navigator' },
  Java: { zh: '工程圣骑士', en: 'JVM Knight' },
  'C#': { zh: '引擎构筑师', en: 'Runtime Builder' },
  Vue: { zh: '界面魔法师', en: 'UI Enchanter' },
  Shell: { zh: '终端驯兽师', en: 'Shell Tamer' },
  Swift: { zh: '像素工匠', en: 'Swift Artisan' },
  Kotlin: { zh: '移动游侠', en: 'Mobile Ranger' },
  polyglot: { zh: '全能架构大师', en: 'Polyglot Architect' },
  default: { zh: '开源探索者', en: 'Code Explorer' },
};

const RARITY_ORDER = { mythic: 4, gold: 3, silver: 2, bronze: 1, locked: 0 };

/**
 * Compute level & EXP from combined contributions + stars + PRs.
 * High-activity & open-source contributors earn rich prestige levels up to Lv.99!
 */
export function computeLevel(input) {
  const stats = typeof input === 'number' ? { yearlyContributions: input } : input || {};
  const yearly = Math.max(0, Math.floor(stats.yearlyContributions || 0));
  const stars = Math.max(0, Math.floor(stats.totalStars || 0));
  const prs = Math.max(0, Math.floor(stats.totalPRs || 0));

  // Total XP: commits + bonus for stars & PR collaboration
  let remainingXp = yearly * 10 + Math.min(stars, 5000) * 15 + prs * 40;
  let level = 1;
  let needed = 80;

  while (remainingXp >= needed && level < 99) {
    remainingXp -= needed;
    level++;
    needed = 80 + (level - 1) * 32;
  }

  return {
    level,
    exp: remainingXp,
    expMax: needed,
    expPercent: Math.min(100, Math.round((remainingXp / needed) * 100)),
  };
}

export function resolveStage(level) {
  let current = STAGES[0];
  for (const stage of STAGES) {
    if (level >= stage.minLevel) current = stage;
  }
  return current;
}

export function resolveClassTitle(primaryLanguage, languageCount = 1) {
  if (languageCount >= 5) return CLASS_TITLES.polyglot;
  return CLASS_TITLES[primaryLanguage] || CLASS_TITLES.default;
}

export function computeHp(stats) {
  const daysInactive = Math.max(0, stats.daysSinceLastCommit ?? 0);
  const weeklyCommits = Math.max(0, stats.weeklyCommits ?? 0);
  const streakDays = Math.max(0, stats.streakDays ?? 0);

  let hp = 78 - daysInactive * 8 + Math.min(20, weeklyCommits * 2) + Math.min(15, streakDays * 2);
  if (daysInactive >= 14) hp = Math.min(hp, 20);
  return Math.max(10, Math.min(100, Math.round(hp)));
}

export function resolveMood(stats, moodOverride) {
  if (moodOverride && MOODS[moodOverride]) return MOODS[moodOverride];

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
 * Evaluate the 6-slot Achievement Trophy Showcase from real GitHub milestones.
 * Returns { unlockedCount, totalSlots: 6, displayBadges: Array (length 4) }.
 */
export function evaluateAchievements(stats) {
  const stars = Math.max(0, Number(stats.totalStars || 0));
  const bestStreak = Math.max(Number(stats.streakDays || 0), Number(stats.longestStreak || 0));
  const yearly = Math.max(0, Number(stats.yearlyContributions || 0));
  const prs = Math.max(0, Number(stats.totalPRs || 0));
  const langs = Math.max(0, Number(stats.languageCount || (stats.topLanguages?.length || 1)));
  const repos = Math.max(0, Number(stats.repoCount || 1));

  const slots = [
    // 1. Star Collector
    stars >= 1000
      ? { id: 'stars', icon: '👑', rarity: 'mythic', label: { zh: '千星传奇', en: '1K+ Star' }, unlocked: true }
      : stars >= 100
        ? { id: 'stars', icon: '⭐', rarity: 'gold', label: { zh: '百星开源', en: '100+ Star' }, unlocked: true }
        : stars >= 10
          ? { id: 'stars', icon: '⭐', rarity: 'silver', label: { zh: '人气新星', en: '10+ Star' }, unlocked: true }
          : stars >= 1
            ? { id: 'stars', icon: '✨', rarity: 'bronze', label: { zh: '初获星光', en: '1st Star' }, unlocked: true }
            : { id: 'stars', icon: '🔒', rarity: 'locked', label: { zh: '星光捕手', en: 'Star Lock' }, unlocked: false },

    // 2. Iron Streak
    bestStreak >= 100
      ? { id: 'streak', icon: '🔥', rarity: 'mythic', label: { zh: '百日铁人', en: '100d Run' }, unlocked: true }
      : bestStreak >= 30
        ? { id: 'streak', icon: '🔥', rarity: 'gold', label: { zh: '月度连击', en: '30d Run' }, unlocked: true }
        : bestStreak >= 7
          ? { id: 'streak', icon: '🔥', rarity: 'silver', label: { zh: '七日连击', en: '7d Run' }, unlocked: true }
          : bestStreak >= 3
            ? { id: 'streak', icon: '⚡', rarity: 'bronze', label: { zh: '热身连击', en: '3d Run' }, unlocked: true }
            : { id: 'streak', icon: '🔒', rarity: 'locked', label: { zh: '铁人连击', en: 'Streak' }, unlocked: false },

    // 3. Commit Machine
    yearly >= 2000
      ? { id: 'commits', icon: '💎', rarity: 'mythic', label: { zh: '代码狂魔', en: '2K+ Push' }, unlocked: true }
      : yearly >= 1000
        ? { id: 'commits', icon: '🚀', rarity: 'gold', label: { zh: '千次贡献', en: '1K+ Push' }, unlocked: true }
        : yearly >= 300
          ? { id: 'commits', icon: '⚡', rarity: 'silver', label: { zh: '高产输出', en: '300+ Push' }, unlocked: true }
          : yearly >= 50
            ? { id: 'commits', icon: '⚙️', rarity: 'bronze', label: { zh: '稳步耕耘', en: '50+ Push' }, unlocked: true }
            : { id: 'commits', icon: '🔒', rarity: 'locked', label: { zh: '高产引擎', en: '50+ Push' }, unlocked: false },

    // 4. Open-Source Collaboration (PRs)
    prs >= 50
      ? { id: 'prs', icon: '🔀', rarity: 'gold', label: { zh: 'PR 宗师', en: '50+ PRs' }, unlocked: true }
      : prs >= 10
        ? { id: 'prs', icon: '🔀', rarity: 'silver', label: { zh: '协作主力', en: '10+ PRs' }, unlocked: true }
        : prs >= 1
          ? { id: 'prs', icon: '🔀', rarity: 'bronze', label: { zh: '协作起步', en: '1st PR' }, unlocked: true }
          : { id: 'prs', icon: '🔒', rarity: 'locked', label: { zh: '开源协作', en: 'Ship PR' }, unlocked: false },

    // 5. Polyglot Stack
    langs >= 5
      ? { id: 'polyglot', icon: '🌐', rarity: 'gold', label: { zh: '全栈通才', en: '5+ Langs' }, unlocked: true }
      : langs >= 3
        ? { id: 'polyglot', icon: '🌐', rarity: 'silver', label: { zh: '多语达人', en: '3+ Langs' }, unlocked: true }
        : { id: 'polyglot', icon: '🔒', rarity: 'locked', label: { zh: '多语解锁', en: '3+ Langs' }, unlocked: false },

    // 6. Builder / Repo Creator
    repos >= 20
      ? { id: 'repos', icon: '🏗️', rarity: 'gold', label: { zh: '造物大师', en: '20+ Repo' }, unlocked: true }
      : repos >= 5
        ? { id: 'repos', icon: '📦', rarity: 'silver', label: { zh: '项目创客', en: '5+ Repo' }, unlocked: true }
        : repos >= 1
          ? { id: 'repos', icon: '🌱', rarity: 'bronze', label: { zh: '开源起航', en: '1st Repo' }, unlocked: true }
          : { id: 'repos', icon: '🔒', rarity: 'locked', label: { zh: '首个仓库', en: 'New Repo' }, unlocked: false },
  ];

  const unlockedCount = slots.filter((s) => s.unlocked).length;
  const sorted = [...slots].sort((a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]);

  return {
    unlockedCount,
    totalSlots: slots.length,
    all: slots,
    displayBadges: sorted.slice(0, 4),
  };
}

/** Format large counts cleanly for compact chips (e.g., 1420 -> 1.4k) */
export function formatCompact(num) {
  const n = Math.max(0, Math.floor(Number(num || 0)));
  if (n >= 10000) return `${(n / 1000).toFixed(0)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

/**
 * Evaluate full pet + developer state.
 */
export function evaluatePetState(stats, options = {}) {
  const yearlyContributions = Math.max(0, Number(stats.yearlyContributions ?? 0));
  const weeklyCommits = Math.max(0, Number(stats.weeklyCommits ?? 0));
  const streakDays = Math.max(0, Number(stats.streakDays ?? 0));
  const longestStreak = Math.max(streakDays, Number(stats.longestStreak ?? streakDays));
  const daysSinceLastCommit = Math.max(0, Number(stats.daysSinceLastCommit ?? 0));
  const totalStars = Math.max(0, Number(stats.totalStars ?? 0));
  const totalPRs = Math.max(0, Number(stats.totalPRs ?? 0));
  const repoCount = Math.max(1, Number(stats.repoCount ?? 1));
  const primaryLanguage = stats.primaryLanguage || 'C';

  const topLanguages =
    Array.isArray(stats.topLanguages) && stats.topLanguages.length > 0
      ? stats.topLanguages.slice(0, 3)
      : [{ name: primaryLanguage, percent: 100 }];
  const languageCount = Math.max(topLanguages.length, Number(stats.languageCount ?? topLanguages.length));

  const levelInfo =
    typeof options.levelOverride === 'number' && options.levelOverride > 0
      ? {
          level: Math.min(99, Math.floor(options.levelOverride)),
          exp: 720,
          expMax: 1000,
          expPercent: 72,
        }
      : computeLevel({ yearlyContributions, totalStars, totalPRs });

  const stage = resolveStage(levelInfo.level);
  const classTitle = resolveClassTitle(primaryLanguage, languageCount);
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

  const achievements = evaluateAchievements({
    totalStars,
    streakDays,
    longestStreak,
    yearlyContributions,
    totalPRs,
    languageCount,
    repoCount,
  });

  return {
    username: stats.username || 'developer',
    primaryLanguage,
    topLanguages,
    languageCount,
    yearlyContributions,
    weeklyCommits,
    streakDays,
    longestStreak,
    daysSinceLastCommit,
    totalStars,
    totalPRs,
    repoCount,
    hasLateNightCommit: Boolean(stats.hasLateNightCommit) || mood.id === 'night-owl',
    ...levelInfo,
    stage,
    classTitle,
    mood,
    hp,
    achievements,
  };
}
