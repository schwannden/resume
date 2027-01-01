import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readlinkSync, readdirSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const names = ['publishing-development', 'publishing-git', 'publishing-release', 'publishing-analytics'];
const required = ['publishing-development', 'publishing-git', 'publishing-release'];

function regular(root, relative) {
  const file = join(root, relative);
  assert(realpathSync.native(file) === file && lstatSync(file).isFile(), 'Unsafe ' + relative);
  return readFileSync(file);
}

// Skills CLI 1.13.1 hashes sorted path, byte length and CRLF-normalized contents.
// Keep the review surface explicit. Extra files or symlinks require a new review.
export function files(name) {
  assert(names.includes(name), 'Unknown publishing skill');
  return name === 'publishing-development' ? ['SKILL.md', 'scripts/check.mjs'] : ['SKILL.md'];
}

export function digest(root, name) {
  const dir = join(root, '.agents/skills', name);
  assert(realpathSync.native(dir) === dir, 'Unsafe skill directory');
  const expected = files(name);
  const entries = readdirSync(dir, { recursive: true, withFileTypes: true });
  const actual = entries.map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1));
  assert.deepEqual(
    actual.sort(),
    [...expected, ...(expected.length > 1 ? ['scripts'] : [])].sort(),
  );
  const hash = createHash('sha256');
  for (const file of expected) {
    const bytes = Buffer.from(regular(dir, file).toString('utf8').replaceAll('\r\n', '\n'));
    hash.update(file).update('\0').update(String(bytes.length)).update('\0').update(bytes);
  }
  return hash.digest('hex');
}

export function check(root, name, entry) {
  assert(entry, 'Missing lock entry for ' + name);
  assert.deepEqual(Object.keys(entry).sort(), [
    'commit',
    'computedHash',
    'skillPath',
    'source',
    'sourceType',
  ]);
  assert(/^[0-9a-f]{40}$/.test(entry.commit) && entry.sourceType === 'github');
  assert(/^[\w-]+\/[\w.-]+$/.test(entry.source));
  assert.equal(entry.skillPath, '.agents/skills/' + name + '/SKILL.md');
  const link = join(root, '.claude/skills', name);
  assert.equal(readlinkSync(link), '../../.agents/skills/' + name);
  assert.equal(realpathSync.native(link), join(root, '.agents/skills', name));
  assert.equal(digest(root, name), entry.computedHash, 'Locally modified skill: ' + name);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const root = realpathSync.native(resolve('.'));
  const lock = JSON.parse(regular(root, 'skills-lock.json'));
  assert.equal(lock.version, 2);
  for (const name of required) check(root, name, lock.skills[name]);
  const optional = names.filter((name) => !required.includes(name) && lock.skills[name]);
  for (const name of optional) check(root, name, lock.skills[name]);
  assert.equal(new Set([...required, ...optional].map((name) => lock.skills[name].source)).size, 1);
  console.log('Publishing skill files, links and lock verified offline.');
}
