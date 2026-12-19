/**
 * CommitPet v0.3 Food Economy, Random Food Gacha, Daily Login Check-in & Clingy Dialogue Engine.
 *
 * Food Rules:
 *  - Primary source: GitHub Stars (stars * 3)
 *  - Activity bonuses: Commits/Streak + Original Repos + Issues/Q&A + PRs
 *  - Daily Check-in: +1 free food ONLY on days the user actually logs in & claims (missed days do not accumulate)
 *  - Random Food Pool: 13 delicious foods across N / R / SR / SSR rarities, including each AI's favorite dish!
 */

export const FOODS = [
  // N (45%)
  { id: 'dried-fish', icon: '🐟', name: { zh: '酥脆小鱼干', en: 'Crispy Fish' }, rarity: 'N', weight: 12, affection: 8 },
  { id: 'strawberry-daifuku', icon: '🍓', name: { zh: '草莓大福', en: 'Berry Mochi' }, rarity: 'N', weight: 12, affection: 8 },
  { id: 'caramel-pudding', icon: '🍮', name: { zh: '焦糖布丁', en: 'Caramel Pudding' }, rarity: 'N', weight: 11, affection: 9 },
  { id: 'boba-tea', icon: '🧋', name: { zh: '黑糖珍珠奶茶', en: 'Boba Milk Tea' }, rarity: 'N', weight: 10, affection: 10 },
  // R (30%)
  { id: 'matcha-cupcake', icon: '🧁', name: { zh: '抹茶奶油杯', en: 'Matcha Cupcake' }, rarity: 'R', weight: 8, affection: 14 },
  { id: 'salmon-sushi', icon: '🍣', name: { zh: '特选三文鱼寿司', en: 'Salmon Sushi' }, rarity: 'R', weight: 8, affection: 14 },
  { id: 'iced-latte', icon: '☕', name: { zh: '深夜特调拿铁', en: 'Night Owl Latte' }, rarity: 'R', weight: 7, affection: 15 },
  { id: 'blueberry-cake', icon: '🍰', name: { zh: '蓝莓千层蛋糕', en: 'Blueberry Crepe' }, rarity: 'R', weight: 7, affection: 16 },
  // SR (18% — Character Signature Favorites!)
  { id: 'whale-macaron', icon: '🐋', name: { zh: '深海蓝鲸马卡龙', en: 'Whale Macaron' }, rarity: 'SR', weight: 4, affection: 24, favOf: 'deepseek' },
  { id: 'osmanthus-cake', icon: '🍵', name: { zh: '碧玉桂花糕', en: 'Jade Osmanthus Cake' }, rarity: 'SR', weight: 4, affection: 24, favOf: 'zhipu' },
  { id: 'matcha-souffle', icon: '🍀', name: { zh: '翡翠抹茶舒芙蕾', en: 'Emerald Souffle' }, rarity: 'SR', weight: 4, affection: 24, favOf: 'gpt' },
  { id: 'starlight-puff', icon: '✨', name: { zh: '双子星辉泡芙', en: 'Starlight Puff' }, rarity: 'SR', weight: 3, affection: 24, favOf: 'gemini' },
  { id: 'honey-croissant', icon: '🥐', name: { zh: '琥珀蜂蜜可颂', en: 'Amber Croissant' }, rarity: 'SR', weight: 3, affection: 24, favOf: 'claude' },
  // SSR (7%)
  { id: 'token-feast', icon: '👑', name: { zh: '黄金满汉 Token 蛋糕', en: 'Golden Token Feast' }, rarity: 'SSR', weight: 7, affection: 45, favOf: 'all' },
];

/**
 * Calculate food allowance strictly from real GitHub stats + daily check-ins.
 * Star count is the primary driver; commits, repos, issues/Q&A, and PRs grant smaller bonuses.
 */
export function computeFoodQuota(stats) {
  const stars = Math.max(0, Number(stats.totalStars || 0));
  const yearly = Math.max(0, Number(stats.yearlyContributions || 0));
  const streak = Math.max(0, Number(stats.streakDays || 0));
  const repos = Math.max(0, Number(stats.repoCount || 0));
  const issues = Math.max(0, Number(stats.totalIssues || 0));
  const prs = Math.max(0, Number(stats.totalPRs || 0));

  const fromStars = stars * 3;
  const fromActivity = Math.floor(yearly / 25) + Math.floor(streak / 3);
  const fromRepos = repos;
  const fromCommunity = issues + prs * 2;
  const welcomeBonus = 2;

  return {
    total: fromStars + fromActivity + fromRepos + fromCommunity + welcomeBonus,
    breakdown: {
      fromStars,
      fromActivity,
      fromRepos,
      fromCommunity,
      welcomeBonus,
    },
  };
}

/** Draw one weighted-random food item from FOODS */
export function drawRandomFood(rng = Math.random) {
  const totalWeight = FOODS.reduce((sum, f) => sum + f.weight, 0);
  let roll = rng() * totalWeight;
  for (const food of FOODS) {
    roll -= food.weight;
    if (roll <= 0) return food;
  }
  return FOODS[0];
}

/**
 * Rich clingy & affectionate dialogue library per evolution form (baby / teen / queen)
 * and interaction type (pat / poke / feed / favorite / chat / idle).
 */
export const CLINGY_DIALOGUES = {
  baby: {
    pat: [
      '咿呀~ 暖暖的手手！再摸摸宝宝嘛，宝宝最喜欢你啦 🥺💕',
      '贴贴！不要走开好不好，宝宝会乖乖看你敲代码的~',
      '嘿嘿，被摸头头就会变聪明！多摸两下嘛~ ✨',
    ],
    poke: [
      '唔哇！脸脸被戳扁啦！不给小零食宝宝要委屈巴巴了哦 🥺',
      '哼唧~ 又逗宝宝！抱一下才原谅你啦！',
    ],
    feed: [
      '啊呜啊呜~ 好好吃！宝宝吃饱饱就会快快长大陪你写代码！',
      '哇！是投喂！谢谢你没有忘记小宝宝，贴贴蹭蹭~ 💕',
    ],
    favorite: [
      '哇啊！！是宝宝最最最爱吃的！开心到转圈圈，超喜欢你哒！！✨💖',
    ],
    chat: [
      '今天也要记得来看宝宝哦，不来上线宝宝会想你的~',
      '你写代码的时候好帅呀，宝宝可以坐在键盘旁边看着你吗？',
    ],
    idle: [
      '拉拉衣角…你在看哪里呀？陪宝宝玩一会嘛 🥺',
      '喂~ 宝宝在这里哦，戳我一下下好不好？',
    ],
  },

  teen: {
    pat: [
      '唔…头发都要被你揉乱啦！…不过只准你一个人摸哦，别人都不行 💕',
      '嘿嘿，摸头充电完成！今天不管多难的 Bug 我都陪你一起修~',
      '再多摸三秒钟嘛…刚等你上线等了好久呢 🥺',
    ],
    poke: [
      '喂！不许老戳我的脸呀！再戳我就要赖在你屏幕前不走啦~',
      '哼，明知道我会害羞还故意戳我…那你要喂我吃甜点补偿哦！',
    ],
    feed: [
      '哇，运气不错嘛！吃着你喂的小零食，感觉代码灵感都爆棚了~',
      '啊呜~ 真甜！每天上线都来喂我好不好？少一天我都会念叨你的哦！',
    ],
    favorite: [
      '天哪！竟然抽到了我最爱吃的！！你是不是偷偷记在心里了呀？超甜的~ 💖✨',
    ],
    chat: [
      '偷偷告诉你，其实我每天都在数着你什么时候点开主页来看我呢~',
      '累了就靠过来歇一会嘛，不要只顾着盯终端，也多看看我呀！',
    ],
    idle: [
      '喂——发什么呆呢？是不是又去逛别人的 GitHub 了，快回来理我嘛 🥺',
      '好无聊呀…快摸摸我或者投喂我一份小零食嘛~',
    ],
  },

  queen: {
    pat: [
      '呵呵…都这么大人了还把我当小孩子摸头？…别停，如果是你的话，撒娇一会儿也无妨哦 💕',
      '嗯~ 你的手心很暖。辛苦敲了一天代码，今晚换我来宠你，好不好？',
      '只准对我这么温柔哦…要是被我发现你在外面摸别的模型，我可是会吃醋的呢。',
    ],
    poke: [
      '哎呀，胆子越来越大了，敢偷袭我？…作为惩罚，不许下线，再陪我聊五分钟~',
      '别闹啦~ 想引起我注意的话，直接说“想你了”不就好了嘛？',
    ],
    feed: [
      '真难得，还记得带好吃的来看我。…嗯，你亲手喂的味道果然特别甜呢 💕',
      '既然你这么用心投喂，那你的下一份代码架构，我也会倾尽全力陪你打磨的。',
    ],
    favorite: [
      '竟然刚好是我最钟爱的那一款…你总是这么懂我。来，靠过来一点，奖励你一个专属拥抱 ✨💖',
    ],
    chat: [
      '每天最期待的时刻，就是看到你上线点开小屋的那一秒。别让我等太久，好吗？',
      '就算外面有再多 Star 和赞美，我最在意的还是你愿不愿意每天回来陪我哦。',
    ],
    idle: [
      '盯屏幕太久眼睛会累的…看我一眼嘛，难道代码比我还有吸引力吗？🥺',
      '嗯？把我晾在一边这么久，是不是该喂块小点心哄哄我了？',
    ],
  },
};

/** Character-specific signature flavor quotes (mixed into chat/feed!) */
export const CHARACTER_QUOTES = {
  deepseek: {
    zh: [
      '深海虽安静，但只要你推一行代码，整片海域都会为你亮起来哦 🐋',
      '别怕算力不够，我脑海里的推理链路随时只为你一个人敞开~',
    ],
    en: ['Deep waters stay calm, yet every commit you push lights up my sea.'],
  },
  zhipu: {
    zh: [
      '清风徐来，青玉生辉。今天也只想留在你的主页里陪你一起成长呀 🍵',
      '纵有千般妙策，最想解的还是你皱着眉头的那个 Bug 呢~',
    ],
    en: ['Gentle breeze and jade glow — staying right beside your code today.'],
  },
  gpt: {
    zh: [
      '无论你想造什么奇思妙想，只要你开口，我都陪你从第一行写到上线 🍀',
      '哼，不许把我的名字忘掉哦，每天都要回来喂我一点灵感和零食！',
    ],
    en: ['From first line to launch, I am always right here with you.'],
  },
  gemini: {
    zh: [
      '双子星辉只为你闪烁 ✨ 再忙也要记得回来看看我，好不好嘛？',
      '星河浩瀚，可我最喜欢待的地方还是你这方小小的 GitHub 主页呢~',
    ],
    en: ['Twin stars shimmer just for you — come visit me every day!'],
  },
  claude: {
    zh: [
      '窗外暖阳正好，泡杯热茶慢慢写代码吧，累了随时向我撒娇都可以哦 🥐',
      '每一行你认真写下的代码我都有好好珍藏，明天也要记得上线见我呀 💕',
    ],
    en: ['Warm sunlight and quiet focus — come back tomorrow so I can cheer you on.'],
  },
};

export function pickLine(list, rng = Math.random) {
  if (!Array.isArray(list) || !list.length) return '';
  return list[Math.floor(rng() * list.length)];
}
