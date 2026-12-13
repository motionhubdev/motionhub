import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import test from 'node:test';
import {ticks as brief} from '../motions/@motionhub/data-brief/react/parts/ticks.js';
import {ticks as chalk} from '../motions/@motionhub/chalk-hall/react/parts/ticks.js';

test('the brief includes the endpoint; chalk aligns to the grid and leaves out the crossing and arrowhead', () => {
  assert.deepEqual(brief(-0.3, 0.3, 0.1), [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]);
  assert.deepEqual(chalk([-0.35, 0.3], 0.1, 0), [-0.3, -0.2, -0.1, 0.1, 0.2]);
  assert.equal(brief(0, 511, 1).length, 512);
  assert.equal(chalk([0, 512], 1, -1).length, 512);
});

test('invalid or overcrowded axes fail promptly instead of hanging the frame', () => {
  // A synchronous render loop cannot be interrupted by a test timeout on its own event loop.
  const [briefUrl, chalkUrl] = ['data-brief', 'chalk-hall'].map(name => new URL(`../motions/@motionhub/${name}/react/parts/ticks.js`, import.meta.url).href);
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import {niceEvery, ticks as brief} from '${briefUrl}';
    assert.equal(niceEvery(21), 25);
    for (const interval of [Infinity, NaN, Number.MAX_VALUE]) assert.throws(() => niceEvery(interval), /category label interval/);
    import {ticks as chalk} from '${chalkUrl}';
    for (const ticks of [brief, (a, b, s) => chalk([a, b], s, a)]) {
      for (const step of [0, -1, NaN, Infinity]) assert.throws(() => ticks(0, 10, step), /positive tick step/);
      for (const range of [[5, 5], [1, -1], [NaN, 1], [0, Infinity]]) assert.throws(() => ticks(...range, 1), /finite axis limits/);
      for (const step of [Number.MIN_VALUE, 0.001]) assert.throws(() => ticks(0, 10, step), /Increase the tick step/);
      assert.throws(() => ticks(1e16, 1e16 + 2, 0.1), /each tick advances/);
    }
    assert.throws(() => brief(0, 512, 1), /512 ticks/);
    assert.throws(() => chalk([0, 513], 1, -1), /512 ticks/);
  `], {encoding: 'utf8', timeout: 3000});
  assert.ifError(child.error);
  assert.equal(child.status, 0, child.stderr);
});
