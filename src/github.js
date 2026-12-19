/**
 * GitHub data fetcher for CommitPet.
 * - With a GITHUB_TOKEN (default in GitHub Actions): uses GitHub GraphQL API for exact yearly contribution calendar + top language, plus recent public events for late-night/weekend easter eggs.
 * - Without a token (local testing / browser preview): falls back cleanly to GitHub public REST API.
 */

const GRAPHQL_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
      repositories(first: 20, ownerAffiliations: OWNER, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
        nodes {
          primaryLanguage {
            name
          }
        }
      }
    }
  }
`;

function computeCalendarMetrics(days) {
  // days is sorted ascending by YYYY-MM-DD
  if (!days.length) {
    return { streakDays: 0, weeklyCommits: 0, daysSinceLastCommit: 30 };
  }

  const last7 = days.slice(-7);
  const weeklyCommits = last7.reduce((sum, d) => sum + d.contributionCount, 0);

  let daysSinceLastCommit = days.length;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      daysSinceLastCommit = days.length - 1 - i;
      break;
    }
  }

  // Count active streak ending today or yesterday
  let streakDays = 0;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].contributionCount === 0) {
    idx--;
  }
  while (idx >= 0 && days[idx].contributionCount > 0) {
    streakDays++;
    idx--;
  }

  return { streakDays, weeklyCommits, daysSinceLastCommit };
}

function analyzeRecentEvents(events, timezoneOffsetHours = 8) {
  let hasLateNightCommit = false;
  let weekendCommits = 0;
  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  for (const ev of events || []) {
    if (ev.type !== 'PushEvent') continue;
    const ts = Date.parse(ev.created_at);
    if (!Number.isFinite(ts) || now - ts > sevenDaysMs) continue;

    // Shift into user's local timezone for accurate late-night & weekend checks
    const localDate = new Date(ts + timezoneOffsetHours * 3600 * 1000);
    const hour = localDate.getUTCHours();
    const dayOfWeek = localDate.getUTCDay(); // 0 = Sun, 6 = Sat
    const commitCount = Math.max(1, ev.payload?.size || ev.payload?.commits?.length || 1);

    if (hour >= 0 && hour < 5) {
      hasLateNightCommit = true;
    }
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      weekendCommits += commitCount;
    }
  }

  return { hasLateNightCommit, weekendCommits };
}

function pickPrimaryLanguage(langNames) {
  const counts = new Map();
  for (const name of langNames) {
    if (!name) continue;
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  let best = 'Unknown';
  let max = 0;
  for (const [lang, count] of counts.entries()) {
    if (count > max) {
      best = lang;
      max = count;
    }
  }
  return best;
}

/**
 * Fetch GitHub contribution & activity stats for a username.
 * @param {string} username
 * @param {object} [opts]
 * @param {string} [opts.token]
 * @param {number} [opts.timezoneOffset=8]
 */
export async function fetchGitHubStats(username, opts = {}) {
  const token = opts.token || process.env.GITHUB_TOKEN || '';
  const timezoneOffset = Number(opts.timezoneOffset ?? 8);
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'CommitPet-Action',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Fetch recent public events for late-night / weekend detection
  let events = [];
  try {
    const evRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=30`,
      { headers }
    );
    if (evRes.ok) {
      events = await evRes.json();
    }
  } catch {
    // Non-fatal: events are used for optional easter eggs
  }

  const eventSignals = analyzeRecentEvents(events, timezoneOffset);

  // Preferred path: GraphQL API (exact contribution calendar)
  if (token) {
    const gqlRes = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: username } }),
    });

    if (gqlRes.ok) {
      const payload = await gqlRes.json();
      const user = payload?.data?.user;
      if (user) {
        const cal = user.contributionsCollection.contributionCalendar;
        const days = cal.weeks.flatMap((w) => w.contributionDays);
        const metrics = computeCalendarMetrics(days);
        const languages = (user.repositories?.nodes || []).map((r) => r?.primaryLanguage?.name);

        return {
          username,
          yearlyContributions: cal.totalContributions,
          weeklyCommits: metrics.weeklyCommits,
          streakDays: metrics.streakDays,
          daysSinceLastCommit: metrics.daysSinceLastCommit,
          primaryLanguage: pickPrimaryLanguage(languages),
          hasLateNightCommit: eventSignals.hasLateNightCommit,
          weekendCommits: eventSignals.weekendCommits,
        };
      }
    }
  }

  // Fallback path: Public REST API (no token required)
  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=20&type=owner`,
      { headers }
    ),
  ]);

  if (!userRes.ok) {
    throw new Error(`GitHub user "${username}" not found or API rate-limited (HTTP ${userRes.status})`);
  }

  const userData = await userRes.json();
  const reposData = reposRes.ok ? await reposRes.json() : [];
  const primaryLanguage = pickPrimaryLanguage(
    (Array.isArray(reposData) ? reposData : []).map((r) => r.language)
  );

  const pushEvents = (Array.isArray(events) ? events : []).filter((e) => e.type === 'PushEvent');
  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  let weeklyCommits = 0;
  const activeDates = new Set();
  let lastPushMs = 0;

  for (const ev of pushEvents) {
    const ts = Date.parse(ev.created_at);
    if (!Number.isFinite(ts)) continue;
    if (ts > lastPushMs) lastPushMs = ts;
    const count = Math.max(1, ev.payload?.size || ev.payload?.commits?.length || 1);
    if (now - ts <= sevenDaysMs) weeklyCommits += count;
    activeDates.add(new Date(ts + timezoneOffset * 3600 * 1000).toISOString().slice(0, 10));
  }

  const daysSinceLastCommit = lastPushMs
    ? Math.floor((now - lastPushMs) / (24 * 3600 * 1000))
    : 15;
  const estimatedYearly = Math.max(
    weeklyCommits * 8,
    (userData.public_repos || 1) * 18 + pushEvents.length * 6
  );

  return {
    username: userData.login || username,
    yearlyContributions: estimatedYearly,
    weeklyCommits,
    streakDays: Math.min(activeDates.size, 7),
    daysSinceLastCommit,
    primaryLanguage,
    hasLateNightCommit: eventSignals.hasLateNightCommit,
    weekendCommits: eventSignals.weekendCommits,
  };
}
