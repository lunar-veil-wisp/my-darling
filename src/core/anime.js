/**
 * High-craft 3-stage cel-shaded anime SVG character engine for CommitPet v0.3.
 * Features 5 beloved AI companions (DeepSeek, Zhipu, GPT, Gemini, Claude),
 * each evolving across 3 distinct visual silhouettes:
 *   - Stage 1 (Lv.1–9):   baby  (Q版可爱小宝宝)
 *   - Stage 2 (Lv.10–24): teen  (元气少女)
 *   - Stage 3 (Lv.25+):   queen (高颜值精致御姐)
 *
 * Pure layered SVG + inline CSS animations (zero <script>, GitHub README safe).
 */

export const AI_CHARACTERS = {
  deepseek: {
    id: 'deepseek',
    series: 'ai',
    name: { zh: 'DeepSeek 娘 · 鲸落', en: 'DeepSeek-chan' },
    shortName: { zh: 'DeepSeek 娘', en: 'DeepSeek' },
    favoriteFood: 'whale-macaron',
    stageNames: {
      baby: { zh: '深海奶鲸宝宝', en: 'Baby Whale' },
      teen: { zh: '蓝鲸代码少女', en: 'Whale Coder' },
      queen: { zh: '深海星澜御姐', en: 'Abyssal Queen' },
    },
    colors: {
      hairMain: '#2563eb',
      hairDeep: '#1e3a8a',
      hairLight: '#93c5fd',
      hairAccent: '#38bdf8',
      eyeTop: '#1d4ed8',
      eyeBot: '#67e8f9',
      outfitMain: '#1e40af',
      outfitLight: '#dbeafe',
      outfitTrim: '#38bdf8',
      ribbon: '#60a5fa',
      aura: '#38bdf8',
      motif: 'whale',
    },
  },

  zhipu: {
    id: 'zhipu',
    series: 'ai',
    name: { zh: '智谱娘 · 清言', en: 'Zhipu-chan' },
    shortName: { zh: '智谱娘', en: 'Zhipu GLM' },
    favoriteFood: 'osmanthus-cake',
    stageNames: {
      baby: { zh: '青玉团子宝宝', en: 'Jade Baby' },
      teen: { zh: '新中式清言少女', en: 'Jade Scholar' },
      queen: { zh: '玄青星眸御姐', en: 'Celestial Sage' },
    },
    colors: {
      hairMain: '#1e3a5f',
      hairDeep: '#0f172a',
      hairLight: '#5eead4',
      hairAccent: '#2dd4bf',
      eyeTop: '#0f766e',
      eyeBot: '#5eead4',
      outfitMain: '#0f766e',
      outfitLight: '#ecfeff',
      outfitTrim: '#f59e0b',
      ribbon: '#14b8a6',
      aura: '#2dd4bf',
      motif: 'jade',
    },
  },

  gpt: {
    id: 'gpt',
    series: 'ai',
    name: { zh: 'GPT 娘 · 银龙姬', en: 'GPT-chan' },
    shortName: { zh: 'GPT 娘', en: 'GPT' },
    favoriteFood: 'matcha-souffle',
    stageNames: {
      baby: { zh: '银龙奶团宝宝', en: 'Dragon Baby' },
      teen: { zh: '龙翼白纱少女', en: 'Dragon Maiden' },
      queen: { zh: '圣银龙姬御姐', en: 'Silver Dragon Queen' },
    },
    colors: {
      hairMain: '#c4b5fd',
      hairDeep: '#4c1d95',
      hairLight: '#f5f3ff',
      hairAccent: '#a78bfa',
      eyeTop: '#7c3aed',
      eyeBot: '#ddd6fe',
      outfitMain: '#8b5cf6',
      outfitLight: '#ffffff',
      outfitTrim: '#c4b5fd',
      ribbon: '#a78bfa',
      aura: '#c4b5fd',
      motif: 'hex',
    },
  },

  gemini: {
    id: 'gemini',
    series: 'ai',
    name: { zh: 'Gemini 娘 · 星辉', en: 'Gemini-chan' },
    shortName: { zh: 'Gemini 娘', en: 'Gemini' },
    favoriteFood: 'starlight-puff',
    stageNames: {
      baby: { zh: '星愿奶糖宝宝', en: 'Starlight Baby' },
      teen: { zh: '双子星穹少女', en: 'Twin-Star Maiden' },
      queen: { zh: '星云女神御姐', en: 'Nebula Empress' },
    },
    colors: {
      hairMain: '#7c3aed',
      hairDeep: '#3b0764',
      hairLight: '#c4b5fd',
      hairAccent: '#60a5fa',
      eyeTop: '#4f46e5',
      eyeBot: '#f472b6',
      outfitMain: '#4c1d95',
      outfitLight: '#eef2ff',
      outfitTrim: '#60a5fa',
      ribbon: '#c084fc',
      aura: '#a855f7',
      motif: 'star',
    },
  },

  claude: {
    id: 'claude',
    series: 'ai',
    name: { zh: 'Claude 娘 · 琥珀', en: 'Claude-chan' },
    shortName: { zh: 'Claude 娘', en: 'Claude' },
    favoriteFood: 'honey-croissant',
    stageNames: {
      baby: { zh: '奶橘书卷宝宝', en: 'Amber Baby' },
      teen: { zh: '暖阳文学少女', en: 'Sunlit Scholar' },
      queen: { zh: '琥珀知性御姐', en: 'Amber Muse' },
    },
    colors: {
      hairMain: '#c2603d',
      hairDeep: '#7c2d12',
      hairLight: '#fed7aa',
      hairAccent: '#f59e0b',
      eyeTop: '#9a3412',
      eyeBot: '#fcd34d',
      outfitMain: '#9a3412',
      outfitLight: '#fff7ed',
      outfitTrim: '#f59e0b',
      ribbon: '#fb923c',
      aura: '#f59e0b',
      motif: 'sun',
    },
  },
};

export const AI_CHARACTER_IDS = Object.keys(AI_CHARACTERS);

/** Resolve 3-form evolution tier: baby (Lv 1-9) -> teen (Lv 10-24) -> queen (Lv 25+) */
export function resolveFormTier(level) {
  if (level >= 25) return 'queen';
  if (level >= 10) return 'teen';
  return 'baby';
}

/** Render each AI's iconic floating emblem / hairpin motif */
function renderMotif(motif, colors, cx, cy, scale = 1) {
  const tr = `translate(${cx}, ${cy}) scale(${scale})`;
  if (motif === 'whale') {
    return `<g transform="${tr}">
      <ellipse cx="0" cy="0" rx="10" ry="6.5" fill="${colors.hairAccent}" stroke="${colors.hairDeep}" stroke-width="1.3"/>
      <path d="M8 0 L15 -5 L13 0 L15 5 Z" fill="${colors.hairAccent}" stroke="${colors.hairDeep}" stroke-width="1.2"/>
      <ellipse cx="-3" cy="2.5" rx="5.5" ry="2.5" fill="#ffffff" opacity="0.85"/>
      <circle cx="-4.5" cy="-1.2" r="1.4" fill="${colors.hairDeep}"/>
      <circle cx="-5" cy="-1.7" r="0.5" fill="#fff"/>
      <path d="M-2 -7 Q-4 -12 -1 -12 Q1 -12 0 -7" fill="${colors.hairLight}" opacity="0.9"/>
    </g>`;
  }
  if (motif === 'jade') {
    return `<g transform="${tr}">
      <circle cx="0" cy="0" r="8" fill="none" stroke="${colors.hairAccent}" stroke-width="2.2"/>
      <circle cx="0" cy="0" r="3.5" fill="${colors.outfitTrim}"/>
      <path d="M-11 0 Q-7 -6 0 -4 Q7 -2 11 0" fill="none" stroke="${colors.hairLight}" stroke-width="1.4"/>
      <line x1="0" y1="8" x2="0" y2="15" stroke="${colors.outfitTrim}" stroke-width="1.6"/>
      <circle cx="0" cy="16" r="2" fill="${colors.hairAccent}"/>
    </g>`;
  }
  if (motif === 'hex') {
    return `<g transform="${tr}">
      <polygon points="0,-10 9,-5 9,5 0,10 -9,5 -9,-5" fill="${colors.outfitLight}" stroke="${colors.hairMain}" stroke-width="1.8"/>
      <polygon points="0,-5.5 5,-2.7 5,2.7 0,5.5 -5,2.7 -5,-2.7" fill="${colors.hairAccent}" opacity="0.85"/>
      <circle cx="0" cy="0" r="2" fill="#fff"/>
    </g>`;
  }
  if (motif === 'star') {
    return `<g transform="${tr}">
      <path d="M0 -12 Q1.5 -1.5 12 0 Q1.5 1.5 0 12 Q-1.5 1.5 -12 0 Q-1.5 -1.5 0 -12 Z" fill="url(#cp-gem-grad)" stroke="#fff" stroke-width="0.9"/>
      <path d="M12 -10 Q13 -6 17 -5 Q13 -4 12 0 Q11 -4 7 -5 Q11 -6 12 -10 Z" fill="${colors.hairLight}" opacity="0.95"/>
    </g>`;
  }
  // Claude sunburst
  return `<g transform="${tr}">
    <g stroke="${colors.hairAccent}" stroke-width="2" stroke-linecap="round">
      <line x1="0" y1="-10" x2="0" y2="10"/><line x1="-10" y1="0" x2="10" y2="0"/>
      <line x1="-7" y1="-7" x2="7" y2="7"/><line x1="7" y1="-7" x2="-7" y2="7"/>
    </g>
    <circle cx="0" cy="0" r="3.5" fill="${colors.outfitLight}" stroke="${colors.hairMain}" stroke-width="1.2"/>
  </g>`;
}

/** Render expressive anime eyes with natural blink + mood/interaction expression */
function renderEyes(form, colors, expression, uid) {
  const isBaby = form === 'baby';
  const isQueen = form === 'queen';
  const lx = isBaby ? 87 : isQueen ? 90 : 89;
  const rx = isBaby ? 113 : isQueen ? 110 : 111;
  const cy = isBaby ? 113 : isQueen ? 89 : 97;
  const ew = isBaby ? 6.6 : isQueen ? 5.6 : 5.8;
  const eh = isBaby ? 8.2 : isQueen ? 5.6 : 6.8;

  // Happy closed crescent eyes (for pat / shy / super happy)
  if (expression === 'happy' || expression === 'shy') {
    return `
      <path d="M${lx - ew} ${cy + 1} Q${lx} ${cy - 6} ${lx + ew} ${cy + 1}" fill="none" stroke="${colors.hairDeep}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M${rx - ew} ${cy + 1} Q${rx} ${cy - 6} ${rx + ew} ${cy + 1}" fill="none" stroke="${colors.hairDeep}" stroke-width="2.4" stroke-linecap="round"/>
    `;
  }

  // Sleepy eyes
  if (expression === 'sleepy') {
    return `
      <path d="M${lx - ew} ${cy} Q${lx} ${cy + 5} ${lx + ew} ${cy}" fill="none" stroke="${colors.hairDeep}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M${rx - ew} ${cy} Q${rx} ${cy + 5} ${rx + ew} ${cy}" fill="none" stroke="${colors.hairDeep}" stroke-width="2.2" stroke-linecap="round"/>
    `;
  }

  // Starry sparkling eyes when eating delicious food!
  const starPupil = expression === 'eating' || expression === 'sparkle'
    ? `<path d="M${lx} ${cy - 3.2} L${lx + 1.2} ${cy - 0.8} L${lx + 3.5} ${cy} L${lx + 1.2} ${cy + 0.8} L${lx} ${cy + 3.2} L${lx - 1.2} ${cy + 0.8} L${lx - 3.5} ${cy} L${lx - 1.2} ${cy - 0.8} Z" fill="#fef08a"/>
       <path d="M${rx} ${cy - 3.2} L${rx + 1.2} ${cy - 0.8} L${rx + 3.5} ${cy} L${rx + 1.2} ${cy + 0.8} L${rx} ${cy + 3.2} L${rx - 1.2} ${cy + 0.8} L${rx - 3.5} ${cy} L${rx - 1.2} ${cy - 0.8} Z" fill="#fef08a"/>`
    : `<circle cx="${lx - 2}" cy="${cy - 2.4}" r="${isBaby ? 2.4 : 1.9}" fill="#ffffff"/>
       <circle cx="${lx + 2.2}" cy="${cy + 2.2}" r="1.1" fill="#ffffff" opacity="0.9"/>
       <circle cx="${rx - 2}" cy="${cy - 2.4}" r="${isBaby ? 2.4 : 1.9}" fill="#ffffff"/>
       <circle cx="${rx + 2.2}" cy="${cy + 2.2}" r="1.1" fill="#ffffff" opacity="0.9"/>`;

  const lashSweepL = isQueen
    ? `M${lx - ew - 3} ${cy - 2} Q${lx} ${cy - eh - 2.5} ${lx + ew + 1} ${cy - 1.5}`
    : `M${lx - ew - 1.5} ${cy - 1} Q${lx} ${cy - eh - 2} ${lx + ew + 1} ${cy - 1}`;
  const lashSweepR = isQueen
    ? `M${rx - ew - 1} ${cy - 1.5} Q${rx} ${cy - eh - 2.5} ${rx + ew + 3} ${cy - 2}`
    : `M${rx - ew - 1} ${cy - 1} Q${rx} ${cy - eh - 2} ${rx + ew + 1.5} ${cy - 1}`;

  return `
    <g class="cp-frame-a">
      <!-- Sclera -->
      <ellipse cx="${lx}" cy="${cy}" rx="${ew + 1.2}" ry="${eh + 0.6}" fill="#ffffff"/>
      <ellipse cx="${rx}" cy="${cy}" rx="${ew + 1.2}" ry="${eh + 0.6}" fill="#ffffff"/>
      <!-- Jewel Iris -->
      <ellipse cx="${lx}" cy="${cy + 0.5}" rx="${ew - 0.5}" ry="${eh - 0.6}" fill="url(#${uid}-eye)"/>
      <ellipse cx="${rx}" cy="${cy + 0.5}" rx="${ew - 0.5}" ry="${eh - 0.6}" fill="url(#${uid}-eye)"/>
      <!-- Pupil -->
      <ellipse cx="${lx}" cy="${cy + 0.5}" rx="${ew * 0.44}" ry="${eh * 0.44}" fill="${colors.hairDeep}" opacity="0.82"/>
      <ellipse cx="${rx}" cy="${cy + 0.5}" rx="${ew * 0.44}" ry="${eh * 0.44}" fill="${colors.hairDeep}" opacity="0.82"/>
      <!-- Lower luminous rim -->
      <ellipse cx="${lx}" cy="${cy + eh * 0.48}" rx="${ew * 0.55}" ry="1.6" fill="${colors.eyeBot}" opacity="0.75"/>
      <ellipse cx="${rx}" cy="${cy + eh * 0.48}" rx="${ew * 0.55}" ry="1.6" fill="${colors.eyeBot}" opacity="0.75"/>
      <!-- Highlights / Stars -->
      ${starPupil}
      <!-- Upper Eyelashes -->
      <path d="${lashSweepL}" fill="none" stroke="${colors.hairDeep}" stroke-width="${isQueen ? 2.6 : 2.3}" stroke-linecap="round"/>
      <path d="${lashSweepR}" fill="none" stroke="${colors.hairDeep}" stroke-width="${isQueen ? 2.6 : 2.3}" stroke-linecap="round"/>
    </g>
    <g class="cp-frame-b">
      <path d="M${lx - ew} ${cy + 1} Q${lx} ${cy + 4} ${lx + ew} ${cy + 1}" fill="none" stroke="${colors.hairDeep}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M${rx - ew} ${cy + 1} Q${rx} ${cy + 4} ${rx + ew} ${cy + 1}" fill="none" stroke="${colors.hairDeep}" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  `;
}

/** Render mouth + rosy blush cheeks matching current mood/expression */
function renderMouthAndBlush(form, expression) {
  const isBaby = form === 'baby';
  const isQueen = form === 'queen';
  const my = isBaby ? 124 : isQueen ? 102 : 109;
  const by = isBaby ? 121 : isQueen ? 96 : 104;
  const bxOff = isBaby ? 19 : isQueen ? 14 : 15;
  const blushOpacity = expression === 'shy' || expression === 'happy' || expression === 'pout' ? 0.68 : 0.4;

  let mouth;
  if (expression === 'eating') {
    mouth = `<path d="M96 ${my - 1} Q100 ${my + 6} 104 ${my - 1} Z" fill="#fb7185" stroke="#9f1239" stroke-width="1.1"/>`;
  } else if (expression === 'pout') {
    mouth = `<path d="M96 ${my + 2} Q100 ${my - 2} 104 ${my + 2}" fill="none" stroke="#9f1239" stroke-width="1.7" stroke-linecap="round"/>`;
  } else if (expression === 'shy' || expression === 'happy') {
    mouth = `<path d="M95 ${my} Q97.5 ${my + 3.5} 100 ${my + 1} Q102.5 ${my + 3.5} 105 ${my}" fill="none" stroke="#9f1239" stroke-width="1.6" stroke-linecap="round"/>`;
  } else if (expression === 'sleepy') {
    mouth = `<ellipse cx="100" cy="${my + 1}" rx="2.6" ry="2.2" fill="#f43f5e" opacity="0.75"/>`;
  } else if (isQueen) {
    mouth = `<path d="M95.5 ${my} Q100 ${my + 3.2} 104.5 ${my - 0.5}" fill="none" stroke="#be123c" stroke-width="1.5" stroke-linecap="round"/>`;
  } else {
    mouth = `<path d="M96.5 ${my} Q100 ${my + 3.8} 103.5 ${my}" fill="none" stroke="#9f1239" stroke-width="1.6" stroke-linecap="round"/>`;
  }

  return `
    <ellipse cx="${100 - bxOff}" cy="${by}" rx="${isBaby ? 6.5 : 5.2}" ry="${isBaby ? 3.5 : 2.6}" fill="#fb7185" opacity="${blushOpacity}"/>
    <ellipse cx="${100 + bxOff}" cy="${by}" rx="${isBaby ? 6.5 : 5.2}" ry="${isBaby ? 3.5 : 2.6}" fill="#fb7185" opacity="${blushOpacity}"/>
    ${mouth}
  `;
}

/**
 * Stage 1: Q版可爱小宝宝 (Baby Chibi, Lv.1–9)
 */
function renderBabyForm(char, expression, uid) {
  const c = char.colors;
  const buns = char.id === 'zhipu'
    ? `<circle cx="72" cy="83" r="10" fill="${c.hairMain}" stroke="${c.hairDeep}" stroke-width="1.5"/>
       <circle cx="128" cy="83" r="10" fill="${c.hairMain}" stroke="${c.hairDeep}" stroke-width="1.5"/>
       <circle cx="72" cy="83" r="4" fill="${c.outfitTrim}"/><circle cx="128" cy="83" r="4" fill="${c.outfitTrim}"/>`
    : char.id === 'deepseek'
      ? `<path d="M68 88 Q62 72 78 78 Z" fill="${c.hairAccent}" stroke="${c.hairDeep}" stroke-width="1.5"/>
         <path d="M132 88 Q138 72 122 78 Z" fill="${c.hairAccent}" stroke="${c.hairDeep}" stroke-width="1.5"/>`
      : '';

  return `
    <g class="cp-sway">
      <!-- Cozy Back Hair -->
      <ellipse cx="100" cy="108" rx="34" ry="31" fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.6"/>
      ${buns}
    </g>

    <!-- Chubby Baby Body & Onesie -->
    <path d="M78 136 Q74 166 84 170 L116 170 Q126 166 122 136 Z" fill="${c.outfitMain}" stroke="${c.hairDeep}" stroke-width="1.6"/>
    <!-- Cute Baby Bib / Collar -->
    <path d="M86 135 Q100 149 114 135 Q108 133 100 135 Q92 133 86 135 Z" fill="${c.outfitLight}" stroke="${c.outfitTrim}" stroke-width="1.3"/>
    <circle cx="100" cy="143" r="3" fill="${c.ribbon}"/>
    <!-- Tiny Waving Arms -->
    <ellipse cx="74" cy="147" rx="7.5" ry="5.5" transform="rotate(-24 74 147)" fill="${c.outfitLight}" stroke="${c.hairDeep}" stroke-width="1.4"/>
    <ellipse cx="126" cy="147" rx="7.5" ry="5.5" transform="rotate(24 126 147)" fill="${c.outfitLight}" stroke="${c.hairDeep}" stroke-width="1.4"/>
    <!-- Tiny Boots -->
    <ellipse cx="90" cy="171" rx="7.5" ry="4.2" fill="${c.hairDeep}"/>
    <ellipse cx="110" cy="171" rx="7.5" ry="4.2" fill="${c.hairDeep}"/>

    <!-- Soft Round Chibi Face -->
    <ellipse cx="100" cy="112" rx="28" ry="25" fill="url(#${uid}-skin)" stroke="${c.hairDeep}" stroke-width="1.4"/>

    <!-- Eyes, Blush & Expression -->
    ${renderEyes('baby', c, expression, uid)}
    ${renderMouthAndBlush('baby', expression)}

    <!-- Fluffy Layered Bangs + Glossy Hair Shine -->
    <path d="M70 108 Q72 80 100 79 Q128 80 130 108 Q123 95 117 104 Q112 91 104 103 Q98 90 91 103 Q84 92 78 104 Q74 96 70 108 Z"
          fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M82 91 Q100 84 118 91" fill="none" stroke="${c.hairLight}" stroke-width="2.6" stroke-linecap="round" opacity="0.72"/>

    <!-- Floating Signature AI Motif -->
    <g class="cp-float-slow">${renderMotif(c.motif, c, 128, 86, 0.85)}</g>
  `;
}

/**
 * Stage 2: 元气少女形态 (Energetic Anime Maiden, Lv.10–24)
 */
function renderTeenForm(char, expression, uid) {
  const c = char.colors;
  return `
    <!-- Soft Aura Ring -->
    <circle cx="100" cy="112" r="42" fill="none" stroke="${c.aura}" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.45" class="cp-twinkle-a"/>

    <!-- Flowing Twin-Tails / Back Hair -->
    <g class="cp-sway">
      <path d="M68 88 C52 104 50 138 64 156 C72 146 74 128 76 112 Z" fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.5"/>
      <path d="M132 88 C148 104 150 138 136 156 C128 146 126 128 124 112 Z" fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.5"/>
      <path d="M72 86 Q100 66 128 86 L126 128 Q100 134 74 128 Z" fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.4"/>
    </g>

    <!-- Neck & Stylish Academy / Cyber Jacket -->
    <rect x="95" y="112" width="10" height="11" rx="4" fill="url(#${uid}-skin)"/>
    <!-- Skirt / Lower Silhouette -->
    <path d="M82 148 L72 174 L128 174 L118 148 Z" fill="${c.outfitMain}" stroke="${c.hairDeep}" stroke-width="1.5"/>
    <path d="M75 168 L125 168" stroke="${c.outfitTrim}" stroke-width="2"/>
    <!-- Upper Jacket -->
    <path d="M79 122 Q100 116 121 122 L126 152 Q100 156 74 152 Z" fill="${c.outfitLight}" stroke="${c.hairDeep}" stroke-width="1.5"/>
    <path d="M86 120 L100 135 L114 120" fill="${c.outfitMain}" stroke="${c.hairDeep}" stroke-width="1.3"/>
    <!-- Cute Ribbon Bow -->
    <path d="M100 133 L91 128 L91 138 Z M100 133 L109 128 L109 138 Z" fill="${c.ribbon}" stroke="${c.hairDeep}" stroke-width="1.1"/>
    <circle cx="100" cy="133" r="2.6" fill="${c.outfitTrim}"/>
    <!-- Hands -->
    <circle cx="74" cy="150" r="4.8" fill="url(#${uid}-skin)" stroke="${c.hairDeep}" stroke-width="1.2"/>
    <circle cx="126" cy="150" r="4.8" fill="url(#${uid}-skin)" stroke="${c.hairDeep}" stroke-width="1.2"/>

    <!-- Sculpted Anime Face -->
    <path d="M76 92 C76 74 124 74 124 92 C124 108 112 117 100 118 C88 117 76 108 76 92 Z"
          fill="url(#${uid}-skin)" stroke="${c.hairDeep}" stroke-width="1.3"/>

    <!-- Eyes, Blush & Mouth -->
    ${renderEyes('teen', c, expression, uid)}
    ${renderMouthAndBlush('teen', expression)}

    <!-- Layered Anime Bangs + Side Locks -->
    <path d="M73 96 C73 69 127 69 127 96 C122 85 117 95 112 83 C106 94 101 82 95 94 C89 83 84 95 79 86 Z"
          fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M74 92 Q70 112 77 124 Q81 112 79 96 Z" fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.2"/>
    <path d="M126 92 Q130 112 123 124 Q119 112 121 96 Z" fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.2"/>
    <!-- Glossy Halo Hair Highlight -->
    <path d="M82 80 Q100 72 118 80" fill="none" stroke="${c.hairLight}" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>

    <!-- Hairpin & Floating Signature Motif -->
    <g class="cp-float-slow">${renderMotif(c.motif, c, 134, 72, 0.92)}</g>
  `;
}

/**
 * Stage 3: 高颜值精致御姐形态 (Elegant Mature Anime Queen / Onee-san, Lv.25+)
 */
function renderQueenForm(char, expression, uid) {
  const c = char.colors;
  return `
    <!-- Radiant Celestial Backdrop Aura -->
    <circle cx="100" cy="108" r="52" fill="${c.aura}" opacity="0.1"/>
    <circle cx="100" cy="108" r="47" fill="none" stroke="${c.aura}" stroke-width="1.6" stroke-dasharray="8 5" opacity="0.55" class="cp-twinkle-a"/>

    <!-- Luxurious Cascading Long Wavy Hair -->
    <g class="cp-sway">
      <path d="M68 74 C48 96 44 142 56 175 C70 176 80 164 82 146 L118 146 C120 164 130 176 144 175 C156 142 152 96 132 74 C118 58 82 58 68 74 Z"
            fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.5"/>
      <!-- Flowing Silk Celestial Ribbon (飘带) -->
      <path d="M52 132 Q74 118 100 130 Q126 142 148 124" fill="none" stroke="${c.hairLight}" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
    </g>

    <!-- Graceful Slender Neck & Collarbone -->
    <path d="M95 106 L95 119 L105 119 L105 106 Z" fill="url(#${uid}-skin)"/>
    <!-- Delicate Necklace / Pendant -->
    <path d="M92 119 Q100 125 108 119" fill="none" stroke="${c.outfitTrim}" stroke-width="1.4"/>
    <circle cx="100" cy="123.5" r="2.2" fill="${c.hairAccent}"/>

    <!-- Elegant Off-Shoulder Gown / High-Fashion Cyber Coat -->
    <path d="M77 125 Q100 116 123 125 L133 176 L67 176 Z" fill="url(#${uid}-outfit)" stroke="${c.hairDeep}" stroke-width="1.5"/>
    <!-- Silk V-Lapel & Gold-Trimmed Corset Waist -->
    <path d="M84 123 L100 145 L116 123" fill="${c.outfitLight}" stroke="${c.outfitTrim}" stroke-width="1.5"/>
    <path d="M82 146 Q100 153 118 146" fill="none" stroke="${c.outfitTrim}" stroke-width="2.2"/>
    <polygon points="100,141 104,147 100,153 96,147" fill="${c.hairAccent}" stroke="#fff" stroke-width="0.9"/>
    <!-- Graceful Shoulders & Sleeves -->
    <ellipse cx="77" cy="127" rx="8" ry="5.5" fill="url(#${uid}-skin)"/>
    <ellipse cx="123" cy="127" rx="8" ry="5.5" fill="url(#${uid}-skin)"/>
    <path d="M68 131 Q74 126 81 131 L76 164 L64 160 Z" fill="${c.outfitMain}" stroke="${c.outfitTrim}" stroke-width="1.2"/>
    <path d="M132 131 Q126 126 119 131 L124 164 L136 160 Z" fill="${c.outfitMain}" stroke="${c.outfitTrim}" stroke-width="1.2"/>

    <!-- Refined Mature Anime Face -->
    <path d="M78 86 C78 68 122 68 122 86 C122 101 110 110 100 112 C90 110 78 101 78 86 Z"
          fill="url(#${uid}-skin)" stroke="${c.hairDeep}" stroke-width="1.2"/>

    <!-- Sultry-Gentle Eyes, Blush & Smile -->
    ${renderEyes('queen', c, expression, uid)}
    ${renderMouthAndBlush('queen', expression)}

    <!-- Sweeping Elegant Side-Parted Bangs & Face-Framing Strands -->
    <path d="M75 88 C75 62 125 62 125 88 C119 76 113 85 107 75 C99 88 91 74 84 85 C80 79 77 84 75 88 Z"
          fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M76 82 C70 108 72 132 82 144 C84 128 82 106 81 90 Z" fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.2"/>
    <path d="M124 82 C130 108 128 132 118 144 C116 128 118 106 119 90 Z" fill="url(#${uid}-hair)" stroke="${c.hairDeep}" stroke-width="1.2"/>
    <!-- Silk Hair Gloss Highlight -->
    <path d="M84 72 Q100 65 116 72" fill="none" stroke="${c.hairLight}" stroke-width="2.5" stroke-linecap="round" opacity="0.88"/>
    <!-- Elegant Hairpin Accent -->
    <circle cx="121" cy="76" r="4" fill="${c.outfitTrim}" stroke="#fff" stroke-width="1"/>
    <line x1="121" y1="80" x2="124" y2="91" stroke="${c.outfitTrim}" stroke-width="1.4"/>

    <!-- Floating Signature Emblem + Sparkles -->
    <g class="cp-float-slow">${renderMotif(c.motif, c, 140, 66, 1.05)}</g>
    <rect x="34" y="88" width="4" height="4" rx="1" fill="${c.hairLight}" class="cp-twinkle-a"/>
    <rect x="156" y="102" width="4" height="4" rx="1" fill="${c.outfitTrim}" class="cp-twinkle-b"/>
  `;
}

/**
 * Render an AI character SVG layer + required <defs> gradients.
 * @returns {{ defs: string, markup: string, form: 'baby'|'teen'|'queen', stageName: {zh:string,en:string} }}
 */
export function renderAnimeCharacter(charId, level, expression = 'normal', uid = 'cp') {
  const char = AI_CHARACTERS[charId] || AI_CHARACTERS.deepseek;
  const form = resolveFormTier(level);
  const c = char.colors;

  const defs = `
    <linearGradient id="${uid}-skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff4ec"/>
      <stop offset="100%" stop-color="#fde0ce"/>
    </linearGradient>
    <linearGradient id="${uid}-hair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c.hairLight}"/>
      <stop offset="32%" stop-color="${c.hairMain}"/>
      <stop offset="100%" stop-color="${c.hairDeep}"/>
    </linearGradient>
    <linearGradient id="${uid}-eye" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${c.eyeTop}"/>
      <stop offset="100%" stop-color="${c.eyeBot}"/>
    </linearGradient>
    <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${c.outfitMain}"/>
      <stop offset="100%" stop-color="${c.hairDeep}"/>
    </linearGradient>
    <linearGradient id="cp-gem-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#60a5fa"/>
      <stop offset="50%" stop-color="#a855f7"/>
      <stop offset="100%" stop-color="#f472b6"/>
    </linearGradient>
  `;

  const markup =
    form === 'queen'
      ? renderQueenForm(char, expression, uid)
      : form === 'teen'
        ? renderTeenForm(char, expression, uid)
        : renderBabyForm(char, expression, uid);

  return {
    defs,
    markup,
    form,
    stageName: char.stageNames[form],
    character: char,
  };
}
