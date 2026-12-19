/**
 * Animated SVG card renderer for CommitPet.
 * Uses pure inline CSS @keyframes (zero <script> tags, zero external fonts)
 * so animations play reliably inside GitHub README <img> tags.
 */

import { PETS, PROPS } from './pets.js';
import { THEMES, getLanguageColor } from './themes.js';
import { evaluatePetState } from './engine.js';
import { renderPixelGrid, escapeXml } from './pixel.js';

const FONT_STACK =
  "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, 'PingFang SC', 'Microsoft YaHei', monospace";

/**
 * Render the background pixel room inside the left viewport (168x168).
 */
function renderRoomScene(theme, state, langColor) {
  const isNight = state.mood.id === 'night-owl' || state.mood.id === 'sleeping';
  const skyFill = isNight ? theme.windowNightSky : theme.windowDaySky;
  const showLaptop = state.stage.id !== 'sprout';

  const windowDetails = isNight
    ? `
      <rect x="40" y="34" width="4" height="4" fill="${theme.starColor}" class="cp-twinkle-a"/>
      <rect x="74" y="42" width="4" height="4" fill="${theme.starColor}" class="cp-twinkle-b"/>
      <rect x="56" y="54" width="3" height="3" fill="${theme.starColor}" class="cp-twinkle-a"/>
      <!-- Pixel crescent moon -->
      <rect x="86" y="32" width="8" height="12" fill="${theme.starColor}"/>
      <rect x="82" y="36" width="4" height="4" fill="${theme.starColor}"/>
      <rect x="88" y="34" width="6" height="8" fill="${skyFill}"/>
    `
    : `
      <g class="cp-cloud">
        <rect x="38" y="40" width="18" height="6" fill="${theme.cloudColor}" opacity="0.9"/>
        <rect x="42" y="36" width="10" height="4" fill="${theme.cloudColor}" opacity="0.9"/>
      </g>
      <g class="cp-cloud-slow">
        <rect x="72" y="50" width="14" height="5" fill="${theme.cloudColor}" opacity="0.75"/>
        <rect x="75" y="47" width="8" height="3" fill="${theme.cloudColor}" opacity="0.75"/>
      </g>
    `;

  const laptopMarkup = showLaptop
    ? `<g transform="translate(132, 126)">
         ${renderPixelGrid(PROPS.laptop.grid, { ...PROPS.laptop.palette, C: langColor }, { pixelSize: 3 })}
       </g>`
    : '';

  // Cozy floor mat under the pet
  const matColor = theme.isDark ? '#1f2937' : '#e2e8f0';
  const matEdge = langColor;

  return `
    <!-- Room Stage Container -->
    <rect x="16" y="16" width="168" height="168" rx="12" fill="${theme.stageBg}" stroke="${theme.stageBorder}" stroke-width="1.5"/>

    <!-- Pixel Window -->
    <rect x="32" y="28" width="70" height="44" rx="2" fill="${skyFill}" stroke="${theme.windowFrame}" stroke-width="3"/>
    ${windowDetails}
    <rect x="65" y="28" width="3" height="44" fill="${theme.windowFrame}"/>
    <rect x="32" y="49" width="70" height="3" fill="${theme.windowFrame}"/>

    <!-- Mini Language Poster on right wall -->
    <rect x="122" y="32" width="44" height="34" rx="2" fill="${theme.cardBg}" stroke="${theme.stageBorder}" stroke-width="2"/>
    <rect x="128" y="39" width="10" height="10" rx="2" fill="${langColor}"/>
    <rect x="142" y="41" width="18" height="3" fill="${theme.textSecondary}" opacity="0.7"/>
    <rect x="142" y="47" width="12" height="3" fill="${theme.textSecondary}" opacity="0.45"/>
    <rect x="128" y="55" width="32" height="4" fill="${langColor}" opacity="0.45"/>

    <!-- Floor -->
    <path d="M17 136 H183 V172 A11 11 0 0 1 172 183 H28 A11 11 0 0 1 17 172 Z" fill="${theme.floorBg}"/>
    <line x1="17" y1="136" x2="183" y2="136" stroke="${theme.floorLine}" stroke-width="2"/>

    <!-- Cozy Pixel Mat -->
    <rect x="44" y="154" width="112" height="14" rx="4" fill="${matColor}" opacity="0.85"/>
    <rect x="52" y="158" width="96" height="6" rx="2" fill="${matEdge}" opacity="0.35"/>

    ${laptopMarkup}
  `;
}

/**
 * Render mood-specific pixel effects & stage crown around the pet.
 */
function renderMoodEffects(state, theme, petId) {
  const parts = [];
  const moodId = state.mood.id;

  // Legend Crown (Level 30+)
  if (state.stage.id === 'legend') {
    parts.push(`
      <g class="cp-float-slow" transform="translate(83, 62)">
        ${renderPixelGrid(PROPS.crown.grid, PROPS.crown.palette, { pixelSize: 3 })}
      </g>
    `);
  }

  if (moodId === 'streak') {
    parts.push(`
      <g class="cp-flame" transform="translate(30, 118)">
        ${renderPixelGrid(PROPS.flame.grid, PROPS.flame.palette, { pixelSize: 3 })}
      </g>
      <g class="cp-flame-alt" transform="translate(144, 102)">
        ${renderPixelGrid(PROPS.flame.grid, PROPS.flame.palette, { pixelSize: 3 })}
      </g>
    `);
  } else if (moodId === 'night-owl') {
    parts.push(`
      <g class="cp-float-slow" transform="translate(32, 126)">
        ${renderPixelGrid(PROPS.coffee.grid, PROPS.coffee.palette, { pixelSize: 3 })}
      </g>
    `);
  } else if (moodId === 'happy') {
    parts.push(`
      <g class="cp-heart" transform="translate(136, 76)">
        ${renderPixelGrid(PROPS.heart.grid, PROPS.heart.palette, { pixelSize: 3 })}
      </g>
    `);
  } else if (moodId === 'sleeping') {
    parts.push(`
      <g class="cp-float-slow" transform="translate(88, 67)">
        ${renderPixelGrid(PROPS.sprout.grid, PROPS.sprout.palette, { pixelSize: 3 })}
      </g>
      <text x="132" y="96" font-family="${FONT_STACK}" font-size="14" font-weight="700" fill="${theme.accent}" class="cp-zzz-1">Z</text>
      <text x="144" y="84" font-family="${FONT_STACK}" font-size="12" font-weight="700" fill="${theme.accent}" class="cp-zzz-2">z</text>
    `);
  } else if (moodId === 'hungry') {
    parts.push(`
      <g class="cp-float-slow">
        <rect x="112" y="66" width="62" height="22" rx="6" fill="${theme.cardBg}" stroke="${theme.hpLow}" stroke-width="1.5"/>
        <text x="143" y="81" text-anchor="middle" font-family="${FONT_STACK}" font-size="12" font-weight="700" fill="${theme.hpLow}">FEED!</text>
      </g>
    `);
  } else if (moodId === 'weekend') {
    const shadesY = petId === 'bonsai' ? 143 : 109;
    parts.push(`
      <g class="cp-bounce" transform="translate(82, ${shadesY})">
        ${renderPixelGrid(PROPS.shades.grid, PROPS.shades.palette, { pixelSize: 3 })}
      </g>
      <rect x="38" y="84" width="5" height="5" fill="${theme.starColor}" class="cp-twinkle-a"/>
      <rect x="150" y="78" width="5" height="5" fill="${theme.starColor}" class="cp-twinkle-b"/>
    `);
  }

  return parts.join('\n');
}

/**
 * Render a complete standalone animated SVG card string.
 *
 * @param {object} stats - Raw GitHub stats ({ username, yearlyContributions, weeklyCommits, streakDays, daysSinceLastCommit, primaryLanguage, hasLateNightCommit, weekendCommits })
 * @param {object} [options]
 * @param {'cat'|'capybara'|'bonsai'} [options.pet='cat']
 * @param {'dark'|'light'|'gameboy'|'sakura'} [options.theme='dark']
 * @param {'zh'|'en'} [options.lang='zh']
 * @param {string} [options.customName]
 * @param {string} [options.moodOverride]
 * @param {number} [options.levelOverride]
 * @returns {string} Complete SVG XML document.
 */
export function renderPetSvg(stats, options = {}) {
  const pet = PETS[options.pet] || PETS.cat;
  const theme = THEMES[options.theme] || THEMES.dark;
  const lang = options.lang === 'en' ? 'en' : 'zh';
  const state = evaluatePetState(stats, {
    moodOverride: options.moodOverride,
    levelOverride: options.levelOverride,
  });

  const langColor = getLanguageColor(state.primaryLanguage);
  const displayName = options.customName?.trim() || pet.name[lang];
  const stageText = `LV.${state.level} ${state.stage.name[lang]}`;
  const moodLine = `${state.mood.icon} ${state.mood.label[lang]} · ${state.mood.quote[lang]}`;

  const hpColor =
    state.hp >= 65 ? theme.hpHigh : state.hp >= 35 ? theme.hpMid : theme.hpLow;
  const barMaxWidth = 266;
  const hpWidth = Math.max(8, Math.round((state.hp / 100) * barMaxWidth));
  const expWidth = Math.max(8, Math.round((state.expPercent / 100) * barMaxWidth));

  // Choose pet bounce speed by mood
  const bounceClass =
    state.mood.id === 'streak'
      ? 'cp-bounce-fast'
      : state.mood.id === 'sleeping'
        ? 'cp-breathe-slow'
        : 'cp-bounce';

  const frame0 = renderPixelGrid(pet.frames[0], pet.palette, {
    pixelSize: 5,
    offsetX: 60,
    offsetY: 82,
  });
  const frame1 = renderPixelGrid(pet.frames[1], pet.palette, {
    pixelSize: 5,
    offsetX: 60,
    offsetY: 82,
  });

  const hpLabel =
    lang === 'zh'
      ? `活力 ${state.hp}% · 连续 ${state.streakDays} 天`
      : `HP ${state.hp}% · ${state.streakDays}d streak`;
  const expLabel = `EXP ${state.exp} / ${state.expMax}`;
  const weekChip =
    lang === 'zh' ? `本周 ${state.weeklyCommits}` : `7d: ${state.weeklyCommits}`;
  const yearChip =
    lang === 'zh' ? `年贡献 ${state.yearlyContributions}` : `Year: ${state.yearlyContributions}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="200" viewBox="0 0 520 200" role="img" aria-label="${escapeXml(displayName)} - CommitPet">
  <title>${escapeXml(displayName)} (@${escapeXml(state.username)}) - CommitPet</title>
  <style>
    .cp-pixel { shape-rendering: crispEdges; }
    .cp-frame-a { animation: cpBlinkA 2.4s steps(1, end) infinite; }
    .cp-frame-b { animation: cpBlinkB 2.4s steps(1, end) infinite; }
    .cp-bounce { animation: cpBounce 1.8s ease-in-out infinite; }
    .cp-bounce-fast { animation: cpBounceFast 0.75s ease-in-out infinite; }
    .cp-breathe-slow { animation: cpBreathe 3.2s ease-in-out infinite; }
    .cp-shadow { animation: cpShadow 1.8s ease-in-out infinite; transform-origin: 100px 161px; }
    .cp-float-slow { animation: cpFloat 2.4s ease-in-out infinite; }
    .cp-heart { animation: cpHeart 2.2s ease-out infinite; }
    .cp-flame { animation: cpFlame 0.6s ease-in-out infinite; }
    .cp-flame-alt { animation: cpFlame 0.6s ease-in-out 0.3s infinite; }
    .cp-cloud { animation: cpCloud 9s linear infinite; }
    .cp-cloud-slow { animation: cpCloud 13s linear infinite; }
    .cp-twinkle-a { animation: cpTwinkle 1.8s ease-in-out infinite; }
    .cp-twinkle-b { animation: cpTwinkle 2.4s ease-in-out 0.9s infinite; }
    .cp-zzz-1 { animation: cpZzz 2.6s ease-out infinite; }
    .cp-zzz-2 { animation: cpZzz 2.6s ease-out 1.1s infinite; }

    @keyframes cpBlinkA { 0%, 78% { opacity: 1; } 78.1%, 100% { opacity: 0; } }
    @keyframes cpBlinkB { 0%, 78% { opacity: 0; } 78.1%, 100% { opacity: 1; } }
    @keyframes cpBounce { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
    @keyframes cpBounceFast { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-7px); } }
    @keyframes cpBreathe { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.5px); } }
    @keyframes cpShadow { 0%, 100% { transform: scaleX(1); opacity: 0.28; } 50% { transform: scaleX(0.86); opacity: 0.18; } }
    @keyframes cpFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
    @keyframes cpHeart { 0% { transform: translateY(4px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(-14px); opacity: 0; } }
    @keyframes cpFlame { 0%, 100% { transform: translateY(0px) scaleY(1); } 50% { transform: translateY(-3px) scaleY(1.08); } }
    @keyframes cpCloud { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(8px); } }
    @keyframes cpTwinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
    @keyframes cpZzz { 0% { transform: translate(0px, 6px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translate(8px, -14px); opacity: 0; } }
  </style>

  <!-- Card Background -->
  <rect x="1" y="1" width="518" height="198" rx="16" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="1.5"/>

  <!-- Left Pixel Stage -->
  <g class="cp-pixel">
    ${renderRoomScene(theme, state, langColor)}

    <!-- Pet Ground Shadow -->
    <ellipse cx="100" cy="161" rx="30" ry="5" fill="#000000" class="cp-shadow"/>

    <!-- Animated Multi-Frame Pixel Pet -->
    <g class="${bounceClass}">
      <g class="cp-frame-a">${frame0}</g>
      <g class="cp-frame-b">${frame1}</g>
    </g>

    <!-- Mood Overlays & Accessories -->
    ${renderMoodEffects(state, theme, pet.id)}
  </g>

  <!-- Right RPG HUD Dashboard -->
  <g font-family="${FONT_STACK}">
    <!-- Pet Title & Level Badge -->
    <text x="204" y="38" font-size="16" font-weight="700" fill="${theme.textPrimary}">${escapeXml(displayName)}</text>
    <text x="204" y="56" font-size="12" fill="${theme.textSecondary}">@${escapeXml(state.username)}</text>

    <rect x="394" y="22" width="108" height="24" rx="12" fill="${theme.badgeBg}" stroke="${theme.stageBorder}" stroke-width="1"/>
    <text x="448" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="${theme.badgeText}">${escapeXml(stageText)}</text>

    <!-- Mood & Easter Egg Banner -->
    <rect x="204" y="66" width="298" height="28" rx="8" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
    <text x="214" y="84" font-size="12" fill="${theme.textPrimary}">${escapeXml(moodLine)}</text>

    <!-- HP Bar -->
    <text x="204" y="112" font-size="12" font-weight="600" fill="${theme.textSecondary}">${escapeXml(hpLabel)}</text>
    <rect x="204" y="118" width="298" height="10" rx="5" fill="${theme.barTrack}"/>
    <rect x="204" y="118" width="${Math.round((hpWidth / barMaxWidth) * 298)}" height="10" rx="5" fill="${hpColor}"/>

    <!-- EXP Bar -->
    <text x="204" y="144" font-size="12" font-weight="600" fill="${theme.textSecondary}">${escapeXml(expLabel)}</text>
    <rect x="204" y="150" width="298" height="8" rx="4" fill="${theme.barTrack}"/>
    <rect x="204" y="150" width="${Math.round((expWidth / barMaxWidth) * 298)}" height="8" rx="4" fill="${theme.expFill}"/>

    <!-- Bottom Stat Pills -->
    <g transform="translate(204, 166)">
      <rect x="0" y="0" width="96" height="22" rx="6" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
      <circle cx="13" cy="11" r="4" fill="${langColor}"/>
      <text x="23" y="15" font-size="12" font-weight="600" fill="${theme.textPrimary}">${escapeXml(state.primaryLanguage.slice(0, 9))}</text>

      <rect x="102" y="0" width="84" height="22" rx="6" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
      <text x="144" y="15" text-anchor="middle" font-size="12" fill="${theme.textPrimary}">${escapeXml(weekChip)}</text>

      <rect x="192" y="0" width="106" height="22" rx="6" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
      <text x="245" y="15" text-anchor="middle" font-size="12" fill="${theme.textPrimary}">${escapeXml(yearChip)}</text>
    </g>
  </g>
</svg>
`;
}
