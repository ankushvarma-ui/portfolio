// Reads your public LeetCode, CodeChef and GitHub profiles and saves the numbers the site shows.
// Run by .github/workflows/update-stats.yml, or by hand: GITHUB_TOKEN=... npm run stats
// If one site cannot be read, its last good numbers stay in place.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const FILE = new URL('../src/data/stats.json', import.meta.url);
const UA = 'Mozilla/5.0 (portfolio stats updater)';

async function request(url, options = {}) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(20000), headers: { 'User-Agent': UA, ...options.headers } });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res;
}

async function graphql(url, query, variables, headers = {}) {
  const res = await request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await res.json();
  if (!data || errors?.length) throw new Error(errors?.[0]?.message || 'empty answer');
  return data;
}

export async function leetcode(user, old) {
  const { matchedUser: m, userContestRanking: c } = await graphql('https://leetcode.com/graphql', `
    query ($user: String!) {
      matchedUser(username: $user) {
        submitStatsGlobal { acSubmissionNum { difficulty count } }
        badges { displayName creationDate }
      }
      userContestRanking(username: $user) { rating }
    }`, { user }, { Referer: `https://leetcode.com/u/${user}/` });
  const solved = m?.submitStatsGlobal?.acSubmissionNum?.find((d) => d.difficulty === 'All')?.count;
  if (!solved) throw new Error('profile not found');
  const next = { ...old, solved, solvedLabel: 'problems solved' };
  if (c?.rating) next.rating = Math.round(c.rating);
  // Badges read like "100 Days Badge 2026": keep the longest one from the latest year.
  const best = (m.badges || [])
    .map((b) => b.displayName.match(/(\d+) Days Badge (\d{4})/)).filter(Boolean)
    .sort((a, b) => b[2] - a[2] || b[1] - a[1])[0];
  if (best) Object.assign(next, { badge: `${best[1]} days`, badgeLabel: `active-days badge, ${best[2]}` });
  return next;
}

export async function codechef(user, old) {
  const html = await (await request(`https://www.codechef.com/users/${user}`)).text();
  // An unknown name is sent to the home page, which has no rating block.
  const rating = Number(html.match(/class="rating-number"[^>]*>\s*(\d+)/)?.[1]);
  if (!rating) throw new Error('profile not found');
  const steps = [1400, 1600, 1800, 2000, 2200, 2500];
  const solved = Number(html.match(/Total Problems Solved:\s*(\d+)/)?.[1]);
  return { rating, stars: 1 + steps.filter((s) => rating >= s).length, solved: solved || old.solved };
}

export async function github(user) {
  if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not set');
  const data = await graphql('https://api.github.com/graphql', `
    query ($user: String!) {
      user(login: $user) { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } }
    }`, { user }, { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` });
  const days = data.user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  return {
    first: days[0].date,
    last: days[days.length - 1].date,
    days: Object.fromEntries(days.filter((d) => d.contributionCount).map((d) => [d.date, d.contributionCount])),
  };
}

export async function update(stats) {
  const next = structuredClone(stats);
  let good = 0;
  for (const [name, read] of Object.entries({ leetcode, codechef, github })) {
    const user = stats.handles[name];
    if (!user) { console.log(`${name}: skipped, no username in stats.json`); continue; }
    try {
      next[name] = await read(user, stats[name]);
      good += 1;
      console.log(`${name}: updated`);
    } catch (e) {
      console.warn(`${name}: kept the old numbers (${e.message})`);
    }
  }
  if (good) next.updated = new Date().toISOString().slice(0, 10);
  return { next, good };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { next, good } = await update(JSON.parse(await readFile(FILE, 'utf8')));
  if (!good) { console.error('No profile could be read.'); process.exit(1); }
  await writeFile(FILE, `${JSON.stringify(next, null, 2)}\n`);
}
