// Says whether the site describes the console's newest release.
//
//     npm run check:release
//
// Compares src/config/release.ts, the first row of What's new and the extras
// listed in src/config/extras.ts with the newest stable release on GitHub.
// Exit 0: up to date. 1: behind, with what differs. 2: could not tell, which
// is not "up to date". GITHUB_TOKEN is used when set.
import { readFileSync } from 'node:fs';

const API = 'https://api.github.com/repos/thonicdev/kubetower';

function unknown(reason) {
  console.error(`Cannot tell: ${reason}`);
  process.exit(2);
}

function source(file) {
  return readFileSync(new URL(`../src/config/${file}`, import.meta.url), 'utf8');
}

async function read(path) {
  const token = process.env.GITHUB_TOKEN;
  try {
    const response = await fetch(`${API}${path}`, {
      headers: { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) unknown(`GitHub answered ${response.status} for ${path}`);
    return await response.json();
  } catch (error) {
    return unknown(`GitHub did not answer (${error.message})`);
  }
}

const parts = (version) => version.split('.').map(Number);
const newer = (a, b) => {
  const [x, y] = [parts(a), parts(b)];
  const at = x.findIndex((part, index) => part !== y[index]);
  return at !== -1 && x[at] > y[at];
};

const described = source('release.ts').match(/version: '(\d+\.\d+\.\d+)'/)?.[1];
const news = source('landing.ts').match(/releases: \[\s*\{\s*version: '(\d+\.\d+\.\d+)'/)?.[1];
const listed = [...source('extras.ts').matchAll(/^    id: '([a-z0-9-]+)',$/gm)].map((match) => match[1]);
if (!described || !news || listed.length === 0) unknown('src/config no longer reads as expected');

// The highest plain x.y.z that is neither a draft nor a prerelease, as the
// download page picks it.
const stable = (await read('/releases?per_page=100'))
  .filter((entry) => !entry.draft && !entry.prerelease && /^\d+\.\d+\.\d+$/.test(entry.tag_name))
  .map((entry) => entry.tag_name);
if (stable.length === 0) unknown('no stable release found');
const latest = stable.reduce((best, tag) => (newer(tag, best) ? tag : best));

const shipped = (await read(`/contents/web/app/extras?ref=${latest}`)).filter((entry) => entry.type === 'dir').map((entry) => entry.name);
if (shipped.length === 0) unknown(`no extras found in ${latest}`);

const problems = [];
if (described !== latest) problems.push(`the site describes ${described}, the newest release is ${latest}`);
if (news !== latest) problems.push(`What's new starts at ${news}`);
const missing = shipped.filter((id) => !listed.includes(id));
const extra = listed.filter((id) => !shipped.includes(id));
if (missing.length > 0) problems.push(`extras in ${latest} but not on the site: ${missing.join(', ')}`);
if (extra.length > 0) problems.push(`extras on the site but not in ${latest}: ${extra.join(', ')}`);

if (problems.length > 0) {
  for (const problem of problems) console.error(`Behind: ${problem}`);
  process.exit(1);
}
console.log(`Up to date with ${latest}: ${listed.length} extras`);
