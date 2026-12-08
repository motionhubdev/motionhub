// What a reel loads (@motionhub/runtime's useAsset) as the player treats it: a still (?render=1, what player/render.mjs
// photographs) is not painted until the load is done, and draws it loaded; a load that fails fails the frame, naming the
// asset; playing does not wait, and marks the frame drawn without it. A reel of its own stands for one that loads a model:
// its loads are settled by the test, through the page.
//
//   node player/assets-test.mjs   after player/build.mjs (npm run smoke runs it)
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {build} from 'esbuild';
import {PLAY, launch} from './chrome.mjs';
import {ENTRY, reelPlugin} from './reel-plugin.mjs';

const REEL = `
import {useAsset} from '@motionhub/runtime';
export const reel = {seconds: 2};
// the test settles the load: window.__settle(value) or window.__settle(null, message)
const load = () => new Promise((done, fail) => { window.__settle = (value, message) => (message ? fail(new Error(message)) : done(value)); });
export default function Reel() {
  const model = useAsset('assets/scene.glb', load);
  return <div id="drawn" style={{position: 'absolute', inset: 0, background: model ? '#3a7' : '#000', color: '#fff', fontSize: 80}}>{model ?? 'fallback'}</div>;
}`;

const script = (await build({
  bundle: true, format: 'iife', write: false, jsx: 'automatic', logLevel: 'error',
  stdin: {contents: ENTRY, resolveDir: process.cwd(), loader: 'js'},
  plugins: [reelPlugin({reel: {path: 'reel.tsx', namespace: 'fixture'}, sound: null, tokens: {}}),
    {name: 'fixture', setup(b) { b.onLoad({filter: /.*/, namespace: 'fixture'}, () => ({contents: REEL, loader: 'tsx'})); }}],
})).outputFiles[0].text;
// the newest build's core: _shared/ is added to, never emptied
const [core] = readdirSync(join(PLAY, '_shared')).filter((f) => /^core-v1-[0-9a-f]{12}\.js$/.test(f))
  .map((f) => join(PLAY, '_shared', f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
if (!core) throw new Error('no player core in dist/play/_shared: run npm run build first');

const ORIGIN = 'http://reel.test';
const browser = await launch();
let failed = 0;
const check = async (name, fn) => {
  const page = await browser.newPage({viewport: {width: 960, height: 540}});
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*', (route) => {
    const {pathname} = new URL(route.request().url());
    if (pathname === '/core.js') return route.fulfill({contentType: 'text/javascript', body: readFileSync(core, 'utf8')});
    if (pathname === '/reel.js') return route.fulfill({contentType: 'text/javascript', body: script});
    if (pathname === '/') return route.fulfill({contentType: 'text/html', body: '<!doctype html><body style="margin:0"><div id="player"></div><script src="/core.js"></script><script src="/reel.js"></script>'});
    return route.fulfill({status: 404, body: ''});
  });
  try {
    await fn(page, errors);
    console.log(`ok  ${name}`);
  } catch (e) {
    failed++;
    console.log(`FAIL  ${name}: ${e.message.split('\n')[0]}`);
  }
  await page.close();
};
const text = (page) => page.textContent('#drawn');
// failed from a task of the page's own: the reel's error, thrown while Playwright's evaluate is under way, would leave that call unanswered
const fail = (page) => page.evaluate(() => { setTimeout(() => window.__settle(null, '404 Not Found'), 0); });

await check('a still is painted only once what it loads has loaded, and draws it loaded', async (page) => {
  await page.goto(`${ORIGIN}/?render=1`);
  await page.waitForFunction(() => window.__motionhub && window.__settle);
  await page.evaluate(() => { window.__seen = null; window.__motionhub.seek(0.5).then((t) => { window.__seen = t; }); });
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.__seen), null, 'seek resolved while the asset was still loading');
  assert.equal(await text(page), 'fallback');
  await page.evaluate(() => window.__settle('loaded'));
  await page.waitForFunction(() => window.__seen !== null, null, {timeout: 10_000});
  assert.equal(await page.evaluate(() => window.__seen), 0.5);
  assert.equal(await text(page), 'loaded', 'the frame seek resolved for shows the asset');
  assert.equal(await page.evaluate(() => window.__motionhub.seek(1)), 1, 'a later frame needs no wait');
});

await check('a load that fails fails the still\'s frame, naming the asset', async (page, errors) => {
  await page.goto(`${ORIGIN}/?render=1`);
  await page.waitForFunction(() => window.__motionhub && window.__settle);
  const seek = page.evaluate(() => window.__motionhub.seek(0.5).then(() => 'drawn', (e) => e.message));
  await fail(page);
  assert.equal(await seek, 'assets/scene.glb did not load: 404 Not Found');
  await page.waitForTimeout(200);
  assert.ok(errors.some((m) => /assets\/scene\.glb did not load: 404 Not Found/.test(m)), 'the reel throws it too: render.mjs stops at once');
});

await check('playing does not wait, and marks the frame drawn while the asset loads', async (page, errors) => {
  await page.goto(`${ORIGIN}/?autoplay=1`);
  await page.waitForFunction(() => window.__settle);
  await page.waitForSelector('.loading');
  assert.equal(await page.textContent('.loading'), 'Loading assets/scene.glb');
  assert.equal(await text(page), 'fallback');
  await page.evaluate(() => window.__settle('loaded'));
  await page.waitForSelector('.loading', {state: 'detached'});
  assert.equal(await text(page), 'loaded');
  assert.deepEqual(errors, []);
});

await check('playing shows a load that fails, never the fallback in its place', async (page, errors) => {
  await page.goto(`${ORIGIN}/?autoplay=1`);
  await page.waitForFunction(() => window.__settle);
  await fail(page);
  await page.waitForFunction(() => !document.querySelector('#drawn'));
  assert.ok(errors.some((m) => /assets\/scene\.glb did not load: 404 Not Found/.test(m)));
});

await browser.close();
console.log(failed ? `${failed} failed` : 'assets: all passed');
process.exit(failed ? 1 : 0);
