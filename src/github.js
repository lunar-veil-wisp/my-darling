/**
 * GitHub data fetcher for CommitPet v0.2.
 * Fetches rich developer stats (contributions, streaks, total stars, PRs, repo count,
 * Top 3 language breakdown, and late-night/weekend signals) with automatic retry.
 */

const GRAPHQL_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      createdAt
      followers {
        totalCount
      }
      pullRequests {
        totalCount
      }
      issues {
        totalCount
      }
      contributionsCollection {
        totalCommitContributions
        totalPullRequestContributions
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
      repositories(first: 50, ownerAffiliations: OWNER, isFork: false, orderBy: { field: UPDATED_AT, direction: DESC }) {
        totalCount
        nodes {
          stargazerCount
          primaryLanguage {
            name
          }
        }
      }
    }
  }
`;

async function fetchWithRetry(url, options, retries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(15000),
      });
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

function computeCalendarMetrics(days) {
  if (!days.length) {
    return { streakDays: 0, longestStreak: 0, weeklyCommits: 0, daysSinceLastCommit: 30 };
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

  // Current streak ending today or yesterday
  let streakDays = 0;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].contributionCount === 0) {
    idx--;
  }
  while (idx >= 0 && days[idx].contributionCount > 0) {
    streakDays++;
    idx--;
  }

  // Longest streak within the calendar year
  let longestStreak = 0;
  let run = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 0;
    }
  }

  return { streakDays, longestStreak, weeklyCommits, daysSinceLastCommit };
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

    const localDate = new Date(ts + timezoneOffsetHours * 3600 * 1000);
    const hour = localDate.getUTCHours();
    const dayOfWeek = localDate.getUTCDay();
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

function computeLanguageBreakdown(langNames) {
  const counts = new Map();
  let total = 0;
  for (const name of langNames) {
    if (!name) continue;
    counts.set(name, (counts.get(name) || 0) + 1);
    total++;
  }
  if (!total) {
    return { primaryLanguage: 'Unknown', topLanguages: [], languageCount: 0 };
  }

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const top3 = sorted.slice(0, 3);
  const topSum = top3.reduce((s, [, c]) => s + c, 0);
  const topLanguages = top3.map(([name, count]) => ({
    name,
    percent: Math.max(1, Math.round((count / topSum) * 100)),
  }));

  return {
    primaryLanguage: sorted[0][0],
    topLanguages,
    languageCount: sorted.length,
  };
}

/**
 * Fetch comprehensive GitHub activity stats for a username.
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

  let events = [];
  try {
    const evRes = await fetchWithRetry(
      `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=30`,
      { headers },
      1
    );
    if (evRes.ok) {
      events = await evRes.json();
    }
  } catch {
    // Optional signal
  }

  const eventSignals = analyzeRecentEvents(events, timezoneOffset);

  // Preferred path: GraphQL API (exact yearly calendar, stars, PRs, repos)
  if (token) {
    try {
      const gqlRes = await fetchWithRetry(
        'https://api.github.com/graphql',
        {
          method: 'POST',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: username } }),
        },
        2
      );

      if (gqlRes.ok) {
        const payload = await gqlRes.json();
        const user = payload?.data?.user;
        if (user) {
          const cal = user.contributionsCollection.contributionCalendar;
          const days = cal.weeks.flatMap((w) => w.contributionDays);
          const metrics = computeCalendarMetrics(days);
          const repoNodes = user.repositories?.nodes || [];
          const totalStars = repoNodes.reduce((s, r) => s + (r?.stargazerCount || 0), 0);
          const langInfo = computeLanguageBreakdown(repoNodes.map((r) => r?.primaryLanguage?.name));

          return {
            username,
            yearlyContributions: cal.totalContributions,
            weeklyCommits: metrics.weeklyCommits,
            streakDays: metrics.streakDays,
            longestStreak: metrics.longestStreak,
            daysSinceLastCommit: metrics.daysSinceLastCommit,
            totalStars,
            totalPRs: user.pullRequests?.totalCount || 0,
            totalIssues: user.issues?.totalCount || 0,
            repoCount: user.repositories?.totalCount || repoNodes.length,
            followers: user.followers?.totalCount || 0,
            primaryLanguage: langInfo.primaryLanguage,
            topLanguages: langInfo.topLanguages,
            languageCount: langInfo.languageCount,
            hasLateNightCommit: eventSignals.hasLateNightCommit,
            weekendCommits: eventSignals.weekendCommits,
          };
        }
      }
    } catch {
      // Fall through to REST API
    }
  }

  // Fallback path: Public REST API
  const [userRes, reposRes] = await Promise.all([
    fetchWithRetry(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
    fetchWithRetry(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=50&type=owner`,
      { headers }
    ),
  ]);

  if (!userRes.ok) {
    throw new Error(`GitHub user "${username}" not found or API rate-limited (HTTP ${userRes.status})`);
  }

  const userData = await userRes.json();
  const reposData = reposRes.ok ? await reposRes.json() : [];
  const ownRepos = (Array.isArray(reposData) ? reposData : []).filter((r) => !r.fork);
  const totalStars = ownRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const langInfo = computeLanguageBreakdown(ownRepos.map((r) => r.language));

  const pushEvents = (Array.isArray(events) ? events : []).filter((e) => e.type === 'PushEvent');
  const prEvents = (Array.isArray(events) ? events : []).filter((e) => e.type === 'PullRequestEvent');
  const issueEvents = (Array.isArray(events) ? events : []).filter(
    (e) => e.type === 'IssuesEvent' || e.type === 'IssueCommentEvent'
  );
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
  const streakDays = Math.min(activeDates.size, 7);

  return {
    username: userData.login || username,
    yearlyContributions: estimatedYearly,
    weeklyCommits,
    streakDays,
    longestStreak: streakDays,
    daysSinceLastCommit,
    totalStars,
    totalPRs: prEvents.length,
    totalIssues: issueEvents.length,
    repoCount: userData.public_repos || ownRepos.length,
    followers: userData.followers || 0,
    primaryLanguage: langInfo.primaryLanguage,
    topLanguages: langInfo.topLanguages,
    languageCount: langInfo.languageCount,
    hasLateNightCommit: eventSignals.hasLateNightCommit,
    weekendCommits: eventSignals.weekendCommits,
  };
}
