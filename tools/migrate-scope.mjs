// One deliberate canonical-scope migration, with old-id aliases and new immutable versions. This is not a handle
// rename: authors, account records and historical packages stay untouched. Run from a clean checkout and review all moves.
import {existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {listMotions, readAliases} from './check.mjs';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const nextPatch = (version) => {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version ?? '');
  if (!match) throw new Error(`Migration needs a release x.y.z version, not ${version}`);
  return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
};
const writeJson = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n');

export function migrateScope(root, before, after) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(before) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(after) || before === after) throw new Error('Use two different lowercase scopes.');
  const source = join(root, 'motions', `@${before}`), destination = join(root, 'motions', `@${after}`);
  if (!existsSync(source)) throw new Error(`No motions are published under @${before}.`);
  const slugs = readdirSync(source, {withFileTypes: true}).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  if (!slugs.length) throw new Error(`No motions are published under @${before}.`);
  mkdirSync(destination, {recursive: true});
  for (const slug of slugs) {
    if (existsSync(join(destination, slug))) throw new Error(`${join(destination, slug)} exists already.`);
    nextPatch(JSON.parse(readFileSync(join(source, slug, 'motion.json'), 'utf8')).version);
  }
  const aliasesFile = join(root, 'aliases.json');
  const aliasBody = existsSync(aliasesFile) ? JSON.parse(readFileSync(aliasesFile, 'utf8')) : {$comment: 'Retired canonical motion ids and their current ids. Historical package URLs never change.'};
  aliasBody.aliases = readAliases(aliasesFile);
  const versions = new Map(), moved = [];
  for (const slug of slugs) {
    const from = join(source, slug), to = join(destination, slug);
    if (existsSync(to)) throw new Error(`${to} exists already.`);
    const file = join(from, 'motion.json'), manifest = JSON.parse(readFileSync(file, 'utf8'));
    const oldId = manifest.slug && `@${before}/${slug}`, newId = `@${after}/${slug}`;
    const next = {...manifest, scope: after, version: nextPatch(manifest.version)};
    if (next.spec === 'motion/0.7') next.authors = next.authors.map((author) => author.handle === before ? {...author, handle: after} : author);
    renameSync(from, to);
    writeJson(join(to, 'motion.json'), next);
    aliasBody.aliases[oldId] = newId;
    for (const [retired, current] of Object.entries(aliasBody.aliases)) if (current === oldId) aliasBody.aliases[retired] = newId;
    versions.set(oldId, next.version);
    moved.push({before: oldId, after: newId, version: next.version});
  }
  // basedOn is a canonical reference too. A dependent whose reference changes gets its own higher version.
  for (const id of listMotions(join(root, 'motions'))) {
    const file = join(root, 'motions', id, 'motion.json'), manifest = JSON.parse(readFileSync(file, 'utf8'));
    if (!Array.isArray(manifest.basedOn)) continue;
    let changed = false;
    const basedOn = manifest.basedOn.map((base) => {
      const current = aliasBody.aliases[base.id];
      if (!current) return base;
      changed = true;
      return {...base, id: current, ...(base.version && versions.has(base.id) ? {version: versions.get(base.id)} : {})};
    });
    if (changed) writeJson(file, {...manifest, version: nextPatch(manifest.version), basedOn});
  }
  const catalogsFile = join(root, 'catalogs.json');
  if (existsSync(catalogsFile)) {
    const catalogs = JSON.parse(readFileSync(catalogsFile, 'utf8'));
    for (const catalog of catalogs.catalogs ?? []) catalog.motions = catalog.motions.map((id) => aliasBody.aliases[id] ?? id);
    writeJson(catalogsFile, catalogs);
  }
  aliasBody.aliases = Object.fromEntries(Object.entries(aliasBody.aliases).sort());
  writeJson(aliasesFile, aliasBody);
  return moved;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [before, after] = process.argv.slice(2);
  if (!before || !after) throw new Error('Usage: node tools/migrate-scope.mjs <old-scope> <new-scope>');
  const moved = migrateScope(ROOT, before, after);
  for (const motion of moved) console.log(`${motion.before} -> ${motion.after} ${motion.version}`);
  console.log(`${moved.length} motion(s) migrated; historical packages and account records are unchanged.`);
}
