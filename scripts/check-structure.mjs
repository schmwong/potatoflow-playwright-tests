/**
 * Structure guard. `npm run check` fails when:
 *   1. a test id or phrase the contract has removed appears outside screenplay/ui/removed-ids.ts;
 *   2. a test does not carry exactly one tier tag (@smoke, @sanity, @integration, @e2e).
 * It prints counts and test titles only, never page text or response bodies.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const TIERS = ['@smoke', '@sanity', '@integration', '@e2e'];
const problems = [];

// ---- 1. removed ids -------------------------------------------------------------------------------------------
const registry = join('screenplay', 'ui', 'removed-ids.ts');
const registrySource = readFileSync(join(root, registry), 'utf8');
const quoted = (name) => {
  const block = new RegExp(`export const ${name}\\b[^=]*=\\s*\\[([\\s\\S]*?)\\]`).exec(registrySource);
  return block ? [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
};
const removed = [...quoted('REMOVED_IN_2026_12_10'), ...quoted('REMOVED_EARLIER')];
if (removed.length === 0) problems.push(`No removed ids could be read from ${registry}.`);

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (['node_modules', '.features-gen', 'logs', '.git', 'playwright'].includes(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (/\.(ts|feature|mjs)$/.test(entry)) yield full;
  }
}
for (const dir of ['screenplay', 'steps', 'features', 'tests']) {
  for (const file of walk(join(root, dir))) {
    const name = relative(root, file);
    if (name === registry) continue;
    const text = readFileSync(file, 'utf8');
    for (const id of removed) {
      if (text.includes(`'${id}'`) || text.includes(`"${id}"`) || text.includes(`\`${id}\``)) {
        problems.push(`${name.split(sep).join('/')}: uses the removed test id "${id}" (only ${registry.split(sep).join('/')} may name it).`);
      }
    }
  }
}

// ---- 2. one tier per test -------------------------------------------------------------------------------------
const cli = join(root, 'node_modules', '@playwright', 'test', 'cli.js');
let listing;
try {
  listing = JSON.parse(
    execFileSync(process.execPath, [cli, 'test', '--list', '--reporter=json'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }),
  );
} catch (error) {
  console.error('Could not list the tests (run `npm run bddgen` first).');
  process.exit(2);
}
let total = 0;
const tierCounts = Object.fromEntries(TIERS.map((tier) => [tier, 0]));
const visit = (suite, titles) => {
  const here = suite.title ? [...titles, suite.title] : titles;
  for (const spec of suite.specs ?? []) {
    total += 1;
    const tags = (spec.tags ?? []).map((tag) => (tag.startsWith('@') ? tag : `@${tag}`));
    const tiers = TIERS.filter((tier) => tags.includes(tier));
    for (const tier of tiers) tierCounts[tier] += 1;
    if (tiers.length !== 1) problems.push(`${tiers.length} tier tags (${tiers.join(', ') || 'none'}): ${[...here, spec.title].join(' › ')}`);
  }
  for (const child of suite.suites ?? []) visit(child, here);
};
for (const suite of listing.suites ?? []) visit(suite, []);

console.log(`Tests listed: ${total}. ${TIERS.map((tier) => `${tier} ${tierCounts[tier]}`).join(', ')}.`);
if (problems.length > 0) {
  console.error(`${problems.length} problem(s):`);
  for (const problem of problems.slice(0, 40)) console.error(` - ${problem}`);
  process.exit(1);
}
console.log('Structure check passed.');
