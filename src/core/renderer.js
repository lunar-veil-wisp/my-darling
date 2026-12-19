/**
 * CommitPet v0.3 Animated SVG Card Renderer (540x268).
 * Supports both:
 *  - High-craft 3-stage AI Anime Companions: deepseek | zhipu | gpt | gemini | claude
 *    (Baby Lv.1-9 -> Teen Lv.10-24 -> Queen/御姐 Lv.25+)
 *  - Classic Pixel Pets: cat | capybara | bonsai
 * Plus Food Pantry Quota display, 6-tier room props, Tech DNA bar & 6-slot Achievement Case.
 */

import { PETS, PROPS } from './pets.js';
import { AI_CHARACTERS, renderAnimeCharacter } from './anime.js';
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

function renderRoomScene(theme, state, langColor, isAnime) {
  const isNight = state.mood.id === 'night-owl' || state.mood.id === 'sleeping';
  const skyFill = isNight ? theme.windowNightSky : theme.windowDaySky;
  const lv = state.level;

  const hasLaptop = lv >= 5 && !isAnime;
  const hasPlant = lv >= 12 && !isAnime;
  const hasTrophy = lv >= 20;
  const hasMythicAura = lv >= 50;

  const windowDetails = isNight
    ? `
      <rect x="36" y="32" width="4" height="4" fill="${theme.starColor}" class="cp-twinkle-a"/>
      <rect x="68" y="40" width="4" height="4" fill="${theme.starColor}" class="cp-twinkle-b"/>
      <rect x="52" y="52" width="3" height="3" fill="${theme.starColor}" class="cp-twinkle-a"/>
      <rect x="82" y="30" width="8" height="12" fill="${theme.starColor}"/>
      <rect x="78" y="34" width="4" height="4" fill="${theme.starColor}"/>
      <rect x="84" y="32" width="6" height="8" fill="${skyFill}"/>
    `
    : `
      <g class="cp-cloud">
        <rect x="34" y="38" width="18" height="6" fill="${theme.cloudColor}" opacity="0.9"/>
        <rect x="38" y="34" width="10" height="4" fill="${theme.cloudColor}" opacity="0.9"/>
      </g>
      <g class="cp-cloud-slow">
        <rect x="68" y="48" width="14" height="5" fill="${theme.cloudColor}" opacity="0.75"/>
        <rect x="71" y="45" width="8" height="3" fill="${theme.cloudColor}" opacity="0.75"/>
      </g>
    `;

  const matColor = theme.isDark ? '#1f2937' : '#e2e8f0';

  const plantMarkup = hasPlant
    ? `<g transform="translate(24, 134)">${renderPixelGrid(PROPS.miniPlant.grid, PROPS.miniPlant.palette, { pixelSize: 3 })}</g>`
    : '';
  const laptopMarkup = hasLaptop
    ? `<g transform="translate(136, 136)">${renderPixelGrid(PROPS.laptop.grid, { ...PROPS.laptop.palette, C: langColor }, { pixelSize: 3 })}</g>`
    : '';
  const trophyMarkup = hasTrophy
    ? `<g transform="translate(24, 74)">
         <rect x="-4" y="21" width="30" height="3" fill="${theme.windowFrame}"/>
         <g class="cp-twinkle-b">${renderPixelGrid(PROPS.trophy.grid, PROPS.trophy.palette, { pixelSize: 3 })}</g>
       </g>`
    : '';
  const mythicAura = hasMythicAura
    ? `<circle cx="100" cy="124" r="52" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="6 6" opacity="0.55" class="cp-twinkle-a"/>
       <circle cx="100" cy="124" r="42" fill="#facc15" opacity="0.07"/>`
    : '';

  return `
    <rect x="16" y="16" width="168" height="180" rx="12" fill="${theme.stageBg}" stroke="${theme.stageBorder}" stroke-width="1.5"/>
    <rect x="28" y="26" width="70" height="42" rx="2" fill="${skyFill}" stroke="${theme.windowFrame}" stroke-width="3"/>
    ${windowDetails}
    <rect x="61" y="26" width="3" height="42" fill="${theme.windowFrame}"/>
    <rect x="28" y="46" width="70" height="3" fill="${theme.windowFrame}"/>

    <rect x="114" y="28" width="56" height="36" rx="2" fill="${theme.cardBg}" stroke="${theme.stageBorder}" stroke-width="2"/>
    <rect x="120" y="34" width="10" height="10" rx="2" fill="${langColor}"/>
    <rect x="134" y="36" width="28" height="3" fill="${theme.textSecondary}" opacity="0.7"/>
    <rect x="134" y="42" width="18" height="3" fill="${theme.textSecondary}" opacity="0.45"/>
    <rect x="120" y="51" width="42" height="5" fill="${langColor}" opacity="0.55"/>

    ${trophyMarkup}

    <path d="M17 152 H183 V184 A11 11 0 0 1 172 195 H28 A11 11 0 0 1 17 184 Z" fill="${theme.floorBg}"/>
    <line x1="17" y1="152" x2="183" y2="152" stroke="${theme.floorLine}" stroke-width="2"/>
    <rect x="44" y="168" width="112" height="14" rx="4" fill="${matColor}" opacity="0.85"/>
    <rect x="52" y="172" width="96" height="6" rx="2" fill="${langColor}" opacity="0.35"/>

    ${mythicAura}
    ${plantMarkup}
    ${laptopMarkup}
  `;
}

function renderMoodEffects(state, theme, petId, isAnime) {
  const parts = [];
  const moodId = state.mood.id;

  if (state.level >= 30 && !isAnime) {
    parts.push(`
      <g class="cp-float-slow" transform="translate(83, 74)">
        ${renderPixelGrid(PROPS.crown.grid, PROPS.crown.palette, { pixelSize: 3 })}
      </g>
    `);
  }

  if (moodId === 'streak') {
    parts.push(`
      <g class="cp-flame" transform="translate(26, 126)">${renderPixelGrid(PROPS.flame.grid, PROPS.flame.palette, { pixelSize: 3 })}</g>
      <g class="cp-flame-alt" transform="translate(150, 114)">${renderPixelGrid(PROPS.flame.grid, PROPS.flame.palette, { pixelSize: 3 })}</g>
    `);
  } else if (moodId === 'night-owl') {
    parts.push(`
      <g class="cp-float-slow" transform="translate(26, 140)">${renderPixelGrid(PROPS.coffee.grid, PROPS.coffee.palette, { pixelSize: 3 })}</g>
    `);
  } else if (moodId === 'happy' || state.expression === 'shy' || state.expression === 'eating') {
    parts.push(`
      <g class="cp-heart" transform="translate(142, 82)">${renderPixelGrid(PROPS.heart.grid, PROPS.heart.palette, { pixelSize: 3 })}</g>
      <g class="cp-heart-alt" transform="translate(36, 98)">${renderPixelGrid(PROPS.heart.grid, PROPS.heart.palette, { pixelSize: 2.5 })}</g>
    `);
  } else if (moodId === 'sleeping') {
    parts.push(`
      <text x="142" y="100" font-family="${FONT_STACK}" font-size="14" font-weight="700" fill="${theme.accent}" class="cp-zzz-1">Z</text>
      <text x="154" y="88" font-family="${FONT_STACK}" font-size="12" font-weight="700" fill="${theme.accent}" class="cp-zzz-2">z</text>
    `);
  } else if (moodId === 'hungry') {
    parts.push(`
      <g class="cp-float-slow">
        <rect x="116" y="72" width="60" height="22" rx="6" fill="${theme.cardBg}" stroke="${theme.hpLow}" stroke-width="1.5"/>
        <text x="146" y="87" text-anchor="middle" font-family="${FONT_STACK}" font-size="12" font-weight="700" fill="${theme.hpLow}">投喂!</text>
      </g>
    `);
  } else if (moodId === 'weekend' && !isAnime) {
    const shadesY = petId === 'bonsai' ? 155 : 121;
    parts.push(`
      <g class="cp-bounce" transform="translate(82, ${shadesY})">${renderPixelGrid(PROPS.shades.grid, PROPS.shades.palette, { pixelSize: 3 })}</g>
    `);
  }

  return parts.join('\n');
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
      `<rect x="${200 + cursor}" y="148" width="${Math.max(2, segW - (isLast ? 0 : 2))}" height="8" rx="3" fill="${fill}"/>`
    );
    cursor += segW;
  });

  const summary = langs.map((l) => `${l.name.slice(0, 10)} ${l.percent}%`).join(' · ');
  const label = lang === 'zh' ? '技术栈基因' : 'Tech DNA';

  return `
    <text x="200" y="142" font-size="12" font-weight="600" fill="${theme.textSecondary}">${escapeXml(label)}</text>
    <text x="524" y="142" text-anchor="end" font-size="12" fill="${theme.textSecondary}">${escapeXml(summary.slice(0, 34))}</text>
    <rect x="200" y="148" width="${totalWidth}" height="8" rx="4" fill="${theme.barTrack}"/>
    ${segments.join('')}
  `;
}

function renderAchievementCase(state, theme, lang) {
  const { unlockedCount, totalSlots, displayBadges } = state.achievements;
  const titleText =
    lang === 'zh' ? `🏆 成就 ${unlockedCount}/${totalSlots}` : `🏆 ${unlockedCount}/${totalSlots} Badges`;

  const pills = displayBadges
    .map((badge, idx) => {
      const bx = 122 + idx * 99;
      const colors = getTierColors(badge.rarity, theme);
      const dash = badge.unlocked ? '' : ' stroke-dasharray="3 2"';
      return `
        <g transform="translate(${bx}, 217)">
          <rect x="0" y="0" width="93" height="26" rx="7" fill="${colors.bg}" stroke="${colors.border}" stroke-width="1.2"${dash}/>
          <text x="46.5" y="17" text-anchor="middle" font-size="12" font-weight="${badge.unlocked ? '700' : '500'}" fill="${colors.text}">${escapeXml(badge.icon)} ${escapeXml(badge.label[lang])}</text>
        </g>
      `;
    })
    .join('');

  return `
    <rect x="16" y="208" width="508" height="44" rx="11" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1.2"/>
    <text x="28" y="234" font-size="12" font-weight="700" fill="${theme.textPrimary}">${escapeXml(titleText)}</text>
    ${pills}
  `;
}

/**
 * Render complete standalone animated SVG card string (v0.3).
 */
export function renderPetSvg(stats, options = {}) {
  const petId = options.pet || 'deepseek';
  const isAnime = Boolean(AI_CHARACTERS[petId]);
  const pixelPet = PETS[petId] || PETS.cat;
  const theme = THEMES[options.theme] || THEMES.dark;
  const lang = options.lang === 'en' ? 'en' : 'zh';

  const state = evaluatePetState(stats, {
    moodOverride: options.moodOverride,
    levelOverride: options.levelOverride,
  });
  const expression = moodToExpression(state.mood.id, options.expression);
  state.expression = expression;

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

  const bounceClass =
    state.mood.id === 'streak'
      ? 'cp-bounce-fast'
      : state.mood.id === 'sleeping'
        ? 'cp-breathe-slow'
        : 'cp-bounce';

  if (isAnime) {
    const rendered = renderAnimeCharacter(petId, state.level, expression, uid);
    characterDefs = rendered.defs;
    characterMarkup = `<g class="${bounceClass}">${rendered.markup}</g>`;
    displayName = options.customName?.trim() || rendered.character.name[lang];
    const formTag =
      rendered.form === 'queen'
        ? lang === 'zh' ? '御姐' : 'Queen'
        : rendered.form === 'teen'
          ? lang === 'zh' ? '少女' : 'Teen'
          : lang === 'zh' ? '宝宝' : 'Baby';
    stageBadgeText = `LV.${state.level} ${formTag}`;
  } else {
    displayName = options.customName?.trim() || pixelPet.name[lang];
    stageBadgeText = `LV.${state.level} ${state.stage.name[lang]}`;
    const frame0 = renderPixelGrid(pixelPet.frames[0], pixelPet.palette, { pixelSize: 5, offsetX: 60, offsetY: 94 });
    const frame1 = renderPixelGrid(pixelPet.frames[1], pixelPet.palette, { pixelSize: 5, offsetX: 60, offsetY: 94 });
    characterMarkup = `<g class="cp-pixel ${bounceClass}"><g class="cp-frame-a">${frame0}</g><g class="cp-frame-b">${frame1}</g></g>`;
  }

  const stageColors = getTierColors(state.stage.tier, theme);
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
    state.stage.tier === 'mythic'
      ? '#f472b6'
      : state.stage.tier === 'gold'
        ? '#eab308'
        : theme.cardBorder;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="268" viewBox="0 0 540 268" role="img" aria-label="${escapeXml(displayName)} - CommitPet">
  <title>${escapeXml(displayName)} (${escapeXml(subtitle)}) - CommitPet</title>
  <defs>${characterDefs}</defs>
  <style>
    .cp-pixel { shape-rendering: crispEdges; }
    .cp-frame-a { animation: cpBlinkA 2.8s steps(1, end) infinite; }
    .cp-frame-b { animation: cpBlinkB 2.8s steps(1, end) infinite; }
    .cp-bounce { animation: cpBounce 2.2s ease-in-out infinite; }
    .cp-bounce-fast { animation: cpBounceFast 0.8s ease-in-out infinite; }
    .cp-breathe-slow { animation: cpBreathe 3.2s ease-in-out infinite; }
    .cp-sway { animation: cpSway 3.6s ease-in-out infinite; transform-origin: 100px 95px; }
    .cp-shadow { animation: cpShadow 2.2s ease-in-out infinite; transform-origin: 100px 175px; }
    .cp-float-slow { animation: cpFloat 2.4s ease-in-out infinite; }
    .cp-heart { animation: cpHeart 2.2s ease-out infinite; }
    .cp-heart-alt { animation: cpHeart 2.2s ease-out 0.9s infinite; }
    .cp-flame { animation: cpFlame 0.6s ease-in-out infinite; }
    .cp-flame-alt { animation: cpFlame 0.6s ease-in-out 0.3s infinite; }
    .cp-cloud { animation: cpCloud 9s linear infinite; }
    .cp-cloud-slow { animation: cpCloud 13s linear infinite; }
    .cp-twinkle-a { animation: cpTwinkle 1.8s ease-in-out infinite; }
    .cp-twinkle-b { animation: cpTwinkle 2.4s ease-in-out 0.9s infinite; }
    .cp-zzz-1 { animation: cpZzz 2.6s ease-out infinite; }
    .cp-zzz-2 { animation: cpZzz 2.6s ease-out 1.1s infinite; }

    @keyframes cpBlinkA { 0%, 84% { opacity: 1; } 84.1%, 100% { opacity: 0; } }
    @keyframes cpBlinkB { 0%, 84% { opacity: 0; } 84.1%, 100% { opacity: 1; } }
    @keyframes cpBounce { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-3.5px); } }
    @keyframes cpBounceFast { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6.5px); } }
    @keyframes cpBreathe { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.5px); } }
    @keyframes cpSway { 0%, 100% { transform: rotate(-1.2deg); } 50% { transform: rotate(1.2deg); } }
    @keyframes cpShadow { 0%, 100% { transform: scaleX(1); opacity: 0.24; } 50% { transform: scaleX(0.88); opacity: 0.16; } }
    @keyframes cpFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
    @keyframes cpHeart { 0% { transform: translateY(4px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(-15px); opacity: 0; } }
    @keyframes cpFlame { 0%, 100% { transform: translateY(0px) scaleY(1); } 50% { transform: translateY(-3px) scaleY(1.08); } }
    @keyframes cpCloud { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(8px); } }
    @keyframes cpTwinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
    @keyframes cpZzz { 0% { transform: translate(0px, 6px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translate(8px, -14px); opacity: 0; } }
  </style>

  <!-- Outer Card -->
  <rect x="1" y="1" width="538" height="266" rx="16" fill="${theme.cardBg}" stroke="${outerBorderColor}" stroke-width="${state.level >= 25 ? '2' : '1.5'}"/>

  <!-- Left Living Sanctuary -->
  <g>
    <g class="cp-pixel">${renderRoomScene(theme, state, langColor, isAnime)}</g>
    <ellipse cx="100" cy="175" rx="30" ry="5" fill="#000000" class="cp-shadow"/>
    ${characterMarkup}
    <g class="cp-pixel">${renderMoodEffects(state, theme, petId, isAnime)}</g>
  </g>

  <!-- Right Developer & Companion HUD -->
  <g font-family="${FONT_STACK}">
    <text x="200" y="36" font-size="16" font-weight="700" fill="${theme.textPrimary}">${escapeXml(displayName)}</text>
    <text x="200" y="54" font-size="12" fill="${theme.textSecondary}">${escapeXml(subtitle.slice(0, 32))}</text>

    <rect x="404" y="19" width="120" height="24" rx="12" fill="${stageColors.bg}" stroke="${stageColors.border}" stroke-width="1.2"/>
    <text x="464" y="35" text-anchor="middle" font-size="12" font-weight="700" fill="${stageColors.text}">${escapeXml(stageBadgeText)}</text>

    <rect x="200" y="64" width="324" height="26" rx="8" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
    <text x="210" y="81" font-size="12" fill="${theme.textPrimary}">${escapeXml(moodLine.slice(0, 26))}</text>

    <text x="200" y="106" font-size="12" font-weight="600" fill="${theme.textSecondary}">${escapeXml(hpLabel)}</text>
    <rect x="200" y="112" width="${halfBarW}" height="9" rx="4.5" fill="${theme.barTrack}"/>
    <rect x="200" y="112" width="${hpFillW}" height="9" rx="4.5" fill="${hpColor}"/>

    <text x="368" y="106" font-size="12" font-weight="600" fill="${theme.textSecondary}">${escapeXml(expLabel)}</text>
    <rect x="368" y="112" width="${halfBarW}" height="9" rx="4.5" fill="${theme.barTrack}"/>
    <rect x="368" y="112" width="${expFillW}" height="9" rx="4.5" fill="${theme.expFill}"/>

    ${renderTechDna(state, theme, lang)}

    <g transform="translate(200, 170)">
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
</svg>
`;
}
