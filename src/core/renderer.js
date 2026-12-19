/**
 * CommitPet v0.4 Break-Out Fairy & High-Craft Anime Sprite SVG Renderer (560x300).
 * - Stage 1 (Baby, Lv.1–9): Stays cozy inside her sanctuary card box.
 * - Stage 2 (Teen, Lv.10–24) & Stage 3 (Queen 御姐, Lv.25+):
 *   BREAKS OUT OF THE CARD BORDER like a floating anime fairy with shimmering aura!
 * - Supports high-definition transparent PNG sprites (base64 for GitHub README, URL for Web)
 *   with seamless fallback to vector anime rendering & classic pixel pets.
 */

import { PETS, PROPS } from './pets.js';
import { AI_CHARACTERS, resolveFormTier, renderAnimeCharacter } from './anime.js';
import { computeFoodQuota } from './interact.js';
import { THEMES, getLanguageColor } from './themes.js';
import { evaluatePetState, formatCompact } from './engine.js';
import { renderPixelGrid, escapeXml } from './pixel.js';

const FONT_STACK =
  "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, 'PingFang SC', 'Microsoft YaHei', monospace";

const TIER_STYLES = {
  bronze: { dark: { bg: '#27201b', border: '#a16207', text: '#fbbf24' }, light: { bg: '#fef3c7', border: '#d97706', text: '#92400e' } },
  silver: { dark: { bg: '#172536', border: '#38bdf8', text: '#7dd3fc' }, light: { bg: '#e0f2fe', border: '#0284c7', text: '#0369a1' } },
  emerald: { dark: { bg: '#0f2922', border: '#34d399', text: '#6ee7b7' }, light: { bg: '#d1fae5', border: '#059669', text: '#065f46' } },
  violet: { dark: { bg: '#251a38', border: '#a78bfa', text: '#ddd6fe' }, light: { bg: '#ede9fe', border: '#7c3aed', text: '#5b21b6' } },
  gold: { dark: { bg: '#2e240f', border: '#facc15', text: '#fde047' }, light: { bg: '#fef9c3', border: '#ca8a04', text: '#854d0e' } },
  mythic: { dark: { bg: '#32142b', border: '#f472b6', text: '#fde047' }, light: { bg: '#fce7f3', border: '#db2777', text: '#9d174d' } },
  locked: { dark: { bg: '#11161d', border: '#30363d', text: '#6e7681' }, light: { bg: '#f3f4f6', border: '#d0d7de', text: '#8c959f' } },
};

function getTierColors(tier, theme) {
  if (theme.id === 'gameboy') {
    return tier === 'locked'
      ? { bg: '#9bbc0f', border: '#306230', text: '#306230' }
      : { bg: '#0f380f', border: '#0f380f', text: '#cadc9f' };
  }
  const entry = TIER_STYLES[tier] || TIER_STYLES.silver;
  return theme.isDark ? entry.dark : entry.light;
}

function moodToExpression(moodId, explicit) {
  if (explicit) return explicit;
  if (moodId === 'sleeping') return 'sleepy';
  if (moodId === 'hungry') return 'pout';
  if (moodId === 'streak') return 'sparkle';
  if (moodId === 'happy' || moodId === 'weekend') return 'happy';
  return 'normal';
}

function renderRoomScene(theme, state, langColor, isAnime, isBreakout) {
  const isNight = state.mood.id === 'night-owl' || state.mood.id === 'sleeping';
  const skyFill = isNight ? theme.windowNightSky : theme.windowDaySky;
  const lv = state.level;

  const hasLaptop = lv >= 5 && !isAnime;
  const hasPlant = lv >= 12 && !isAnime;
  const hasTrophy = lv >= 20 && !isBreakout;

  const windowDetails = isNight
    ? `
      <rect x="46" y="60" width="4" height="4" fill="${theme.starColor}" class="cp-twinkle-a"/>
      <rect x="78" y="68" width="4" height="4" fill="${theme.starColor}" class="cp-twinkle-b"/>
      <rect x="62" y="80" width="3" height="3" fill="${theme.starColor}" class="cp-twinkle-a"/>
      <rect x="92" y="58" width="8" height="12" fill="${theme.starColor}"/>
      <rect x="88" y="62" width="4" height="4" fill="${theme.starColor}"/>
      <rect x="94" y="60" width="6" height="8" fill="${skyFill}"/>
    `
    : `
      <g class="cp-cloud">
        <rect x="44" y="66" width="18" height="6" fill="${theme.cloudColor}" opacity="0.9"/>
        <rect x="48" y="62" width="10" height="4" fill="${theme.cloudColor}" opacity="0.9"/>
      </g>
      <g class="cp-cloud-slow">
        <rect x="78" y="76" width="14" height="5" fill="${theme.cloudColor}" opacity="0.75"/>
        <rect x="81" y="73" width="8" height="3" fill="${theme.cloudColor}" opacity="0.75"/>
      </g>
    `;

  const matColor = theme.isDark ? '#1f2937' : '#e2e8f0';
  const plantMarkup = hasPlant
    ? `<g transform="translate(34, 162)">${renderPixelGrid(PROPS.miniPlant.grid, PROPS.miniPlant.palette, { pixelSize: 3 })}</g>`
    : '';
  const laptopMarkup = hasLaptop
    ? `<g transform="translate(146, 164)">${renderPixelGrid(PROPS.laptop.grid, { ...PROPS.laptop.palette, C: langColor }, { pixelSize: 3 })}</g>`
    : '';
  const trophyMarkup = hasTrophy
    ? `<g transform="translate(34, 102)">
         <rect x="-4" y="21" width="30" height="3" fill="${theme.windowFrame}"/>
         <g class="cp-twinkle-b">${renderPixelGrid(PROPS.trophy.grid, PROPS.trophy.palette, { pixelSize: 3 })}</g>
       </g>`
    : '';

  const fairyGlow = isBreakout
    ? `<circle cx="110" cy="128" r="66" fill="${langColor}" opacity="0.1"/>
       <circle cx="110" cy="128" r="56" fill="none" stroke="${theme.accent}" stroke-width="1.4" stroke-dasharray="6 6" opacity="0.45" class="cp-twinkle-a"/>`
    : '';

  return `
    <rect x="26" y="44" width="168" height="180" rx="12" fill="${theme.stageBg}" stroke="${theme.stageBorder}" stroke-width="1.5"/>
    <rect x="38" y="54" width="70" height="42" rx="2" fill="${skyFill}" stroke="${theme.windowFrame}" stroke-width="3"/>
    ${windowDetails}
    <rect x="71" y="54" width="3" height="42" fill="${theme.windowFrame}"/>
    <rect x="38" y="74" width="70" height="3" fill="${theme.windowFrame}"/>

    <rect x="124" y="56" width="56" height="36" rx="2" fill="${theme.cardBg}" stroke="${theme.stageBorder}" stroke-width="2"/>
    <rect x="130" y="62" width="10" height="10" rx="2" fill="${langColor}"/>
    <rect x="144" y="64" width="28" height="3" fill="${theme.textSecondary}" opacity="0.7"/>
    <rect x="144" y="70" width="18" height="3" fill="${theme.textSecondary}" opacity="0.45"/>
    <rect x="130" y="79" width="42" height="5" fill="${langColor}" opacity="0.55"/>

    ${trophyMarkup}

    <path d="M27 180 H193 V212 A11 11 0 0 1 182 223 H38 A11 11 0 0 1 27 212 Z" fill="${theme.floorBg}"/>
    <line x1="27" y1="180" x2="193" y2="180" stroke="${theme.floorLine}" stroke-width="2"/>
    <rect x="54" y="196" width="112" height="14" rx="4" fill="${matColor}" opacity="0.85"/>
    <rect x="62" y="200" width="96" height="6" rx="2" fill="${langColor}" opacity="0.35"/>

    ${fairyGlow}
    ${plantMarkup}
    ${laptopMarkup}
  `;
}

function renderFairySparkles(accentColor) {
  return `
    <g class="cp-twinkle-a">
      <path d="M36 42 L38 48 L44 50 L38 52 L36 58 L34 52 L28 50 L34 48 Z" fill="#fef08a"/>
    </g>
    <g class="cp-twinkle-b">
      <path d="M184 26 L186 31 L191 33 L186 35 L184 40 L182 35 L177 33 L182 31 Z" fill="${accentColor}"/>
    </g>
    <circle cx="28" cy="116" r="2.8" fill="#fbcfe8" class="cp-float-slow"/>
    <circle cx="192" cy="96" r="2.4" fill="#93c5fd" class="cp-float-slow"/>
  `;
}

function renderTechDna(state, theme, lang) {
  const langs = state.topLanguages;
  const totalWidth = 324;
  let cursor = 0;
  const segments = [];

  langs.forEach((item, idx) => {
    const isLast = idx === langs.length - 1;
    const segW = isLast
      ? Math.max(8, totalWidth - cursor)
      : Math.max(12, Math.round((item.percent / 100) * totalWidth));
    const fill = getLanguageColor(item.name);
    segments.push(
      `<rect x="${210 + cursor}" y="176" width="${Math.max(2, segW - (isLast ? 0 : 2))}" height="8" rx="3" fill="${fill}"/>`
    );
    cursor += segW;
  });

  const summary = langs.map((l) => `${l.name.slice(0, 10)} ${l.percent}%`).join(' · ');
  const label = lang === 'zh' ? '技术栈基因' : 'Tech DNA';

  return `
    <text x="210" y="170" font-size="12" font-weight="600" fill="${theme.textSecondary}">${escapeXml(label)}</text>
    <text x="534" y="170" text-anchor="end" font-size="12" fill="${theme.textSecondary}">${escapeXml(summary.slice(0, 34))}</text>
    <rect x="210" y="176" width="${totalWidth}" height="8" rx="4" fill="${theme.barTrack}"/>
    ${segments.join('')}
  `;
}

function renderAchievementCase(state, theme, lang) {
  const { unlockedCount, totalSlots, displayBadges } = state.achievements;
  const titleText =
    lang === 'zh' ? `🏆 成就 ${unlockedCount}/${totalSlots}` : `🏆 ${unlockedCount}/${totalSlots} Badges`;

  const pills = displayBadges
    .map((badge, idx) => {
      const bx = 132 + idx * 99;
      const colors = getTierColors(badge.rarity, theme);
      const dash = badge.unlocked ? '' : ' stroke-dasharray="3 2"';
      return `
        <g transform="translate(${bx}, 245)">
          <rect x="0" y="0" width="93" height="26" rx="7" fill="${colors.bg}" stroke="${colors.border}" stroke-width="1.2"${dash}/>
          <text x="46.5" y="17" text-anchor="middle" font-size="12" font-weight="${badge.unlocked ? '700' : '500'}" fill="${colors.text}">${escapeXml(badge.icon)} ${escapeXml(badge.label[lang])}</text>
        </g>
      `;
    })
    .join('');

  return `
    <rect x="26" y="236" width="508" height="44" rx="11" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1.2"/>
    <text x="38" y="262" font-size="12" font-weight="700" fill="${theme.textPrimary}">${escapeXml(titleText)}</text>
    ${pills}
  `;
}

/**
 * Render complete standalone animated SVG card string (v0.4 — 560x300 break-out canvas).
 *
 * @param {object} stats
 * @param {object} [options]
 * @param {string} [options.spriteHref] - Pre-resolved transparent PNG Data URI or relative URL.
 * @param {boolean} [options.detached] - If true (Web Free-Fairy mode), leaves sanctuary room empty with a sparkle note.
 */
export function renderPetSvg(stats, options = {}) {
  const petId = options.pet || 'deepseek';
  const isAnime = Boolean(AI_CHARACTERS[petId]);
  const aiMeta = AI_CHARACTERS[petId];
  const pixelPet = PETS[petId] || PETS.cat;
  const theme = THEMES[options.theme] || THEMES.dark;
  const lang = options.lang === 'en' ? 'en' : 'zh';

  const state = evaluatePetState(stats, {
    moodOverride: options.moodOverride,
    levelOverride: options.levelOverride,
  });
  const expression = moodToExpression(state.mood.id, options.expression);
  state.expression = expression;

  const form = isAnime ? resolveFormTier(state.level) : 'baby';
  const isBreakout = isAnime && form !== 'baby';

  const foodQuota = computeFoodQuota({
    totalStars: state.totalStars,
    yearlyContributions: state.yearlyContributions,
    streakDays: state.streakDays,
    repoCount: state.repoCount,
    totalIssues: stats.totalIssues || 0,
    totalPRs: state.totalPRs,
  });

  const langColor = getLanguageColor(state.primaryLanguage);
  const uid = `cp-${petId}-${theme.id}`;

  let characterDefs = '';
  let characterMarkup = '';
  let displayName = '';
  let stageBadgeText = '';

  const bounceClass = isBreakout
    ? 'cp-fairy-hover'
    : state.mood.id === 'streak'
      ? 'cp-bounce-fast'
      : state.mood.id === 'sleeping'
        ? 'cp-breathe-slow'
        : 'cp-bounce';

  if (isAnime) {
    displayName = options.customName?.trim() || aiMeta.name[lang];
    const formTag =
      form === 'queen'
        ? lang === 'zh' ? '御姐 · 破框精灵' : 'Queen Fairy'
        : form === 'teen'
          ? lang === 'zh' ? '少女 · 破框精灵' : 'Teen Fairy'
          : lang === 'zh' ? '萌娃宝宝' : 'Baby';
    stageBadgeText = `LV.${state.level} ${formTag}`;

    if (options.detached) {
      characterMarkup = `
        <g font-family="${FONT_STACK}">
          <text x="110" y="138" text-anchor="middle" font-size="22" class="cp-twinkle-a">✨🧚‍♀️</text>
          <text x="110" y="160" text-anchor="middle" font-size="12" font-weight="600" fill="${theme.accent}">${lang === 'zh' ? '已破框自由飞舞中' : 'Flying freely!'}</text>
        </g>
      `;
    } else if (options.spriteHref) {
      // High-craft transparent PNG anime illustration!
      // Baby stays snugly INSIDE the room box; Teen & Queen SOAR ABOVE the top card border!
      const imgAttrs =
        form === 'queen'
          ? 'x="16" y="4" width="188" height="222"'
          : form === 'teen'
            ? 'x="22" y="14" width="176" height="210"'
            : 'x="36" y="68" width="148" height="150"';
      const sparkleFx = isBreakout ? renderFairySparkles(aiMeta.colors.aura) : '';
      characterMarkup = `
        <g class="${bounceClass}">
          <image href="${escapeXml(options.spriteHref)}" ${imgAttrs} preserveAspectRatio="xMidYMax meet"/>
        </g>
        ${sparkleFx}
      `;
    } else {
      // Graceful vector fallback when sprite file is unavailable
      const rendered = renderAnimeCharacter(petId, state.level, expression, uid);
      characterDefs = rendered.defs;
      characterMarkup = `<g transform="translate(10, 28)" class="${bounceClass}">${rendered.markup}</g>`;
    }
  } else {
    displayName = options.customName?.trim() || pixelPet.name[lang];
    stageBadgeText = `LV.${state.level} ${state.stage.name[lang]}`;
    const frame0 = renderPixelGrid(pixelPet.frames[0], pixelPet.palette, { pixelSize: 5, offsetX: 70, offsetY: 122 });
    const frame1 = renderPixelGrid(pixelPet.frames[1], pixelPet.palette, { pixelSize: 5, offsetX: 70, offsetY: 122 });
    characterMarkup = `<g class="cp-pixel ${bounceClass}"><g class="cp-frame-a">${frame0}</g><g class="cp-frame-b">${frame1}</g></g>`;
  }

  const stageTier = isBreakout && form === 'queen' ? 'mythic' : isBreakout ? 'violet' : state.stage.tier;
  const stageColors = getTierColors(stageTier, theme);
  const subtitle = `@${state.username} · ${state.classTitle[lang]}`;
  const customWhisper = options.whisper?.trim();
  const moodLine = customWhisper || `${state.mood.icon} ${state.mood.label[lang]} · ${state.mood.quote[lang]}`;

  const hpColor = state.hp >= 65 ? theme.hpHigh : state.hp >= 35 ? theme.hpMid : theme.hpLow;
  const halfBarW = 156;
  const hpFillW = Math.max(8, Math.round((state.hp / 100) * halfBarW));
  const expFillW = Math.max(8, Math.round((state.expPercent / 100) * halfBarW));

  const hpLabel =
    lang === 'zh' ? `亲密活力 ${state.hp}% · ${state.streakDays}天` : `Bond ${state.hp}% · ${state.streakDays}d`;
  const expLabel = `EXP ${state.exp}/${state.expMax}`;

  const chipStar = `★ ${formatCompact(state.totalStars)}`;
  const chipFood = `🍰 ${formatCompact(foodQuota.total)}`;
  const chipPr = `PR ${formatCompact(state.totalPRs)}`;
  const chipYear = lang === 'zh' ? `年 ${formatCompact(state.yearlyContributions)}` : `Yr ${formatCompact(state.yearlyContributions)}`;

  const outerBorderColor =
    stageTier === 'mythic'
      ? '#f472b6'
      : stageTier === 'gold' || stageTier === 'violet'
        ? '#a78bfa'
        : theme.cardBorder;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="300" viewBox="0 0 560 300" role="img" aria-label="${escapeXml(displayName)} - CommitPet">
  <title>${escapeXml(displayName)} (${escapeXml(subtitle)}) - CommitPet</title>
  <defs>${characterDefs}</defs>
  <style>
    .cp-pixel { shape-rendering: crispEdges; }
    .cp-frame-a { animation: cpBlinkA 2.8s steps(1, end) infinite; }
    .cp-frame-b { animation: cpBlinkB 2.8s steps(1, end) infinite; }
    .cp-bounce { animation: cpBounce 2.2s ease-in-out infinite; }
    .cp-bounce-fast { animation: cpBounceFast 0.8s ease-in-out infinite; }
    .cp-breathe-slow { animation: cpBreathe 3.2s ease-in-out infinite; }
    .cp-fairy-hover { animation: cpFairyHover 3.0s ease-in-out infinite; transform-origin: 110px 120px; }
    .cp-sway { animation: cpSway 3.6s ease-in-out infinite; transform-origin: 100px 95px; }
    .cp-shadow { animation: cpShadow 2.4s ease-in-out infinite; transform-origin: 110px 206px; }
    .cp-float-slow { animation: cpFloat 2.4s ease-in-out infinite; }
    .cp-cloud { animation: cpCloud 9s linear infinite; }
    .cp-cloud-slow { animation: cpCloud 13s linear infinite; }
    .cp-twinkle-a { animation: cpTwinkle 1.8s ease-in-out infinite; }
    .cp-twinkle-b { animation: cpTwinkle 2.4s ease-in-out 0.9s infinite; }

    @keyframes cpBlinkA { 0%, 84% { opacity: 1; } 84.1%, 100% { opacity: 0; } }
    @keyframes cpBlinkB { 0%, 84% { opacity: 0; } 84.1%, 100% { opacity: 1; } }
    @keyframes cpBounce { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
    @keyframes cpBounceFast { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-7px); } }
    @keyframes cpBreathe { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.5px); } }
    @keyframes cpFairyHover { 0%, 100% { transform: translateY(0px) rotate(-0.8deg); } 50% { transform: translateY(-8px) rotate(1.1deg); } }
    @keyframes cpSway { 0%, 100% { transform: rotate(-1.2deg); } 50% { transform: rotate(1.2deg); } }
    @keyframes cpShadow { 0%, 100% { transform: scaleX(1); opacity: 0.24; } 50% { transform: scaleX(0.82); opacity: 0.14; } }
    @keyframes cpFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
    @keyframes cpCloud { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(8px); } }
    @keyframes cpTwinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
  </style>

  <!-- Outer Card Frame (starts at y=28 so Teen/Queen fairies soar cleanly ABOVE the top border!) -->
  <rect x="11" y="29" width="538" height="266" rx="16" fill="${theme.cardBg}" stroke="${outerBorderColor}" stroke-width="${isBreakout ? '2' : '1.5'}"/>

  <!-- Left Sanctuary Room Backdrop -->
  <g class="cp-pixel">${renderRoomScene(theme, state, langColor, isAnime, isBreakout)}</g>

  <!-- Right Developer & Companion HUD -->
  <g font-family="${FONT_STACK}">
    <text x="210" y="64" font-size="16" font-weight="700" fill="${theme.textPrimary}">${escapeXml(displayName)}</text>
    <text x="210" y="82" font-size="12" fill="${theme.textSecondary}">${escapeXml(subtitle.slice(0, 32))}</text>

    <rect x="400" y="47" width="134" height="24" rx="12" fill="${stageColors.bg}" stroke="${stageColors.border}" stroke-width="1.2"/>
    <text x="467" y="63" text-anchor="middle" font-size="12" font-weight="700" fill="${stageColors.text}">${escapeXml(stageBadgeText)}</text>

    <rect x="210" y="92" width="324" height="26" rx="8" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
    <text x="220" y="109" font-size="12" fill="${theme.textPrimary}">${escapeXml(moodLine.slice(0, 26))}</text>

    <text x="210" y="134" font-size="12" font-weight="600" fill="${theme.textSecondary}">${escapeXml(hpLabel)}</text>
    <rect x="210" y="140" width="${halfBarW}" height="9" rx="4.5" fill="${theme.barTrack}"/>
    <rect x="210" y="140" width="${hpFillW}" height="9" rx="4.5" fill="${hpColor}"/>

    <text x="378" y="134" font-size="12" font-weight="600" fill="${theme.textSecondary}">${escapeXml(expLabel)}</text>
    <rect x="378" y="140" width="${halfBarW}" height="9" rx="4.5" fill="${theme.barTrack}"/>
    <rect x="378" y="140" width="${expFillW}" height="9" rx="4.5" fill="${theme.expFill}"/>

    ${renderTechDna(state, theme, lang)}

    <g transform="translate(210, 198)">
      <rect x="0" y="0" width="76" height="24" rx="6" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
      <text x="38" y="16" text-anchor="middle" font-size="12" font-weight="600" fill="${theme.textPrimary}">${escapeXml(chipStar)}</text>

      <rect x="82" y="0" width="76" height="24" rx="6" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
      <text x="120" y="16" text-anchor="middle" font-size="12" font-weight="600" fill="${theme.textPrimary}">${escapeXml(chipFood)}</text>

      <rect x="164" y="0" width="77" height="24" rx="6" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
      <text x="202.5" y="16" text-anchor="middle" font-size="12" font-weight="600" fill="${theme.textPrimary}">${escapeXml(chipPr)}</text>

      <rect x="247" y="0" width="77" height="24" rx="6" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
      <text x="285.5" y="16" text-anchor="middle" font-size="12" font-weight="600" fill="${theme.textPrimary}">${escapeXml(chipYear)}</text>
    </g>

    ${renderAchievementCase(state, theme, lang)}
  </g>

  <!-- Character Foreground Layer (drawn LAST so Teen/Queen soar freely OVER card borders!) -->
  <g>
    ${options.detached ? '' : '<ellipse cx="110" cy="206" rx="34" ry="5.5" fill="#000000" class="cp-shadow"/>'}
    ${characterMarkup}
  </g>
</svg>
`;
}
