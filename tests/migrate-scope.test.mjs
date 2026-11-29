import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {migrateScope} from '../tools/migrate-scope.mjs';

const write = (root, id, manifest) => {
  const dir = join(root, 'motions', id);
  mkdirSync(dir, {recursive: true});
  writeFileSync(join(dir, 'motion.json'), JSON.stringify(manifest));
};

test('a scope migration moves canonical ids, raises versions and preserves retired aliases', () => {
  const root = mkdtempSync(join(tmpdir(), 'scope-migration-'));
  write(root, '@ana/one', {spec: 'motion/0.6', scope: 'ana', slug: 'one', version: '1.0.7', authors: [{name: 'Ana', github: 'ana'}]});
  write(root, '@ana/two', {spec: 'motion/0.7', scope: 'ana', slug: 'two', version: '1.1.3', authors: [{name: 'Ana', handle: 'ana'}]});
  write(root, '@bo/uses-ana', {spec: 'motion/0.7', scope: 'bo', slug: 'uses-ana', version: '0.1.0', authors: [{name: 'Bo', handle: 'bo'}], basedOn: [{id: '@ana/one', version: '1.0.7'}]});
  writeFileSync(join(root, 'catalogs.json'), JSON.stringify({catalogs: [{id: 'x', motions: ['@ana/two', '@bo/uses-ana', '@ana/one']}]}));
  writeFileSync(join(root, 'aliases.json'), JSON.stringify({aliases: {'@older/one': '@ana/one'}}));

  const moved = migrateScope(root, 'ana', 'official');
  assert.deepEqual(moved, [
    {before: '@ana/one', after: '@official/one', version: '1.0.8'},
    {before: '@ana/two', after: '@official/two', version: '1.1.4'},
  ]);
  const one = JSON.parse(readFileSync(join(root, 'motions/@official/one/motion.json'), 'utf8'));
  const two = JSON.parse(readFileSync(join(root, 'motions/@official/two/motion.json'), 'utf8'));
  assert.equal(one.scope, 'official');
  assert.equal(one.authors[0].github, 'ana', 'a GitHub identity is not rewritten by a scope migration');
  assert.equal(two.authors[0].handle, 'official');
  assert.ok(!existsSync(join(root, 'motions/@ana/one')));
  const dependent = JSON.parse(readFileSync(join(root, 'motions/@bo/uses-ana/motion.json'), 'utf8'));
  assert.equal(dependent.version, '0.1.1');
  assert.deepEqual(dependent.basedOn, [{id: '@official/one', version: '1.0.8'}]);
  assert.deepEqual(JSON.parse(readFileSync(join(root, 'catalogs.json'), 'utf8')).catalogs[0].motions, ['@official/two', '@bo/uses-ana', '@official/one']);
  assert.deepEqual(JSON.parse(readFileSync(join(root, 'aliases.json'), 'utf8')).aliases, {
    '@ana/one': '@official/one', '@ana/two': '@official/two', '@older/one': '@official/one',
  });
});

test('the iamsuosi canonical migration is complete and keeps both account records', () => {
  const root = new URL('..', import.meta.url).pathname;
  const aliases = JSON.parse(readFileSync(join(root, 'aliases.json'), 'utf8')).aliases;
  const entries = Object.entries(aliases).filter(([id]) => id.startsWith('@iamsuosi/'));
  assert.equal(entries.length, 20);
  for (const [before, after] of entries) {
    assert.equal(after, before.replace('@iamsuosi/', '@motionhub/'));
    assert.ok(!existsSync(join(root, 'motions', before)));
    const manifest = JSON.parse(readFileSync(join(root, 'motions', after, 'motion.json'), 'utf8'));
    assert.equal(manifest.scope, 'motionhub');
    assert.equal(manifest.slug, before.split('/')[1]);
    assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  }
  const oldAccount = JSON.parse(readFileSync(join(root, 'accounts/iamsuosi.json'), 'utf8'));
  const newAccount = JSON.parse(readFileSync(join(root, 'accounts/motionhub.json'), 'utf8'));
  assert.equal(oldAccount.id, 264293696);
  assert.equal(newAccount.id, oldAccount.id);
});

test('a migration refuses a missing source or an existing target before moving anything', () => {
  const root = mkdtempSync(join(tmpdir(), 'scope-migration-refusal-'));
  assert.throws(() => migrateScope(root, 'ana', 'official'), /No motions/);
  write(root, '@ana/one', {spec: 'motion/0.6', scope: 'ana', slug: 'one', version: '1.0.0', authors: []});
  write(root, '@official/one', {spec: 'motion/0.6', scope: 'official', slug: 'one', version: '1.0.0', authors: []});
  assert.throws(() => migrateScope(root, 'ana', 'official'), /exists already/);
  assert.ok(existsSync(join(root, 'motions/@ana/one/motion.json')));
});
