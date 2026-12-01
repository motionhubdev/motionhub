// A motion's sound: the checker and @motionhub/runtime/sound agree on the names, a palette draws the same samples every time,
// and a cue lands where it says.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SOUND_KIT, SOUND_ROLES, SOUND_VOICES} from '../tools/check.mjs';
import {KIT, ROLES, VOICES, renderSound, soundIssues} from '../packages/runtime/sound.js';

const SOUND = {bpm: 90, root: 147, kit: ['kick', 'hat'], roles: {land: {voice: 'click', lo: 1500, hi: 5000, len: 0.03}, move: {voice: 'swish'}, count: [{voice: 'tone', freq: 440}, {voice: 'thump', gain: 0.4}]}};

test('the checker knows the roles, voices and instruments the synthesiser draws', () => {
  assert.deepEqual(SOUND_ROLES, ROLES);
  assert.deepEqual(SOUND_VOICES, VOICES);
  assert.deepEqual(SOUND_KIT, KIT);
  assert.deepEqual(soundIssues(SOUND), []);
  assert.match(soundIssues({roles: {land: {voice: 'violin'}}}).join(), /violin/);
});

test('the same palette and cues give the same samples, finite, and a cue sounds where it says', () => {
  const quiet = {...SOUND, kit: []};
  const a = renderSound({seconds: 4, cues: [{at: 2, role: 'land'}], sound: quiet, rate: 8000});
  const b = renderSound({seconds: 4, cues: [{at: 2, role: 'land'}], sound: quiet, rate: 8000});
  assert.equal(a.length, 32000);
  assert.ok(a.every((v, i) => Number.isFinite(v) && v === b[i]));
  const energy = (from, to) => a.subarray(from * 8000, to * 8000).reduce((s, v) => s + v * v, 0);
  assert.ok(energy(2, 2.1) > 100 * energy(1, 1.9), 'the land cue is heard at 2 s and not before');
});

test('a cue\'s pitch moves its sound and its gain its loudness, and the newer voices draw', () => {
  const tone = {roles: {count: {voice: 'tone', freq: 440, len: 0.3}}, kit: []};
  const crossings = (x) => x.reduce((n, v, i) => n + (i && Math.sign(v) !== Math.sign(x[i - 1]) ? 1 : 0), 0);
  const at = (cues) => renderSound({seconds: 1, cues, sound: tone, rate: 8000}).subarray(800, 2400);
  const low = crossings(at([{at: 0.1, role: 'count'}])), high = crossings(at([{at: 0.1, role: 'count', pitch: 12}]));
  assert.ok(high > low * 1.8 && high < low * 2.2, `an octave up crosses zero about twice as often (${low}, ${high})`);
  const two = {roles: {land: {voice: 'click', len: 0.02}}, kit: []};
  const peakAt = (x, from, to) => x.subarray(from, to).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const both = renderSound({seconds: 3, cues: [{at: 0.5, role: 'land'}, {at: 1.5, role: 'land', gain: 0.4}], sound: two, rate: 8000});
  assert.ok(peakAt(both, 4000, 4400) > 1.6 * peakAt(both, 12000, 12400), 'a quieter cue is quieter');
  const voices = {kit: ['clap', 'shaker'], roles: {land: {voice: 'pop'}, move: {voice: 'ratchet', accel: 1}, draw: {voice: 'buzz', flicker: 6}}};
  assert.deepEqual(soundIssues(voices), []);
  const x = renderSound({seconds: 2, cues: [{at: 0.2, role: 'land'}, {at: 0.6, role: 'move', dur: 0.5}, {at: 1.2, role: 'draw', dur: 0.4}], sound: voices, rate: 8000});
  assert.ok(x.every(Number.isFinite) && peakAt(x, 1600, 2400) > 0.05 && peakAt(x, 4800, 8800) > 0.05 && peakAt(x, 9600, 12800) > 0.05);
});
