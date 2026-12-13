// Render the same reel three times without remounting it. A discarded mesh must return its WebGL buffers,
// even while the reel stays open; the same shot on the next pass should not own more buffers.
import assert from 'node:assert/strict';
import {launch, reels, serve, watch} from './chrome.mjs';

const built = reels();
assert.ok(built.length, 'Build the players before testing Light Bench.');
if (!built.includes('@motionhub/light-bench')) {
  console.log('Light Bench: not in this partial player build.');
  process.exit(0);
}
const server = await serve();
try {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    const problems = watch(page, server.base);
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype;
      const create = gl.createBuffer, drop = gl.deleteBuffer;
      const live = new Set();
      gl.createBuffer = function () { const buffer = create.call(this); if (buffer) live.add(buffer); return buffer; };
      gl.deleteBuffer = function (buffer) { drop.call(this, buffer); live.delete(buffer); };
      window.liveBuffers = () => live.size;
    });
    await page.goto(`${server.base}/play/@motionhub/light-bench/?render=1`);
    await page.waitForFunction(() => window.__motionhub);
    const frames = 80;
    const samples = await page.evaluate(async (count) => {
      const passes = [];
      for (let pass = 0; pass < 3; ++pass) {
        const live = [];
        for (let frame = 0; frame < count; ++frame) {
          let timer;
          try {
            await Promise.race([window.__motionhub.seek((frame + 0.5) * window.__motionhub.seconds / count),
              new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`Frame ${frame} did not draw.`)), 30_000); })]);
          } finally { clearTimeout(timer); }
          live.push(window.liveBuffers());
        }
        passes.push(live);
      }
      return passes;
    }, frames);
    assert.deepEqual(problems, []);
    assert.ok(Math.min(...samples[1]) > 0, 'The bench must render through WebGL.');
    assert.deepEqual(samples[2], samples[1], 'The same frame must not retain buffers from previous frames.');
    console.log(`Light Bench: ${3 * frames} frames; ${Math.min(...samples[2])}–${Math.max(...samples[2])} live WebGL buffers, stable across repeated shots.`);
  } finally { await browser.close(); }
} finally { server.close(); }
