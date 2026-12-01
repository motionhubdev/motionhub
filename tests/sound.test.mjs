// A motion's sound: the checker and @motionhub/runtime/sound agree on the names, a palette draws the same samples every time,
// and a cue lands where it says.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SOUND_KIT, SOUND_ROLES, SOUND_SYNTH, SOUND_VOICES} from '../tools/check.mjs';
import {KIT, ROLES, SYNTH, VOICES, decodeWav, renderSound, soundIssues} from '../packages/runtime/sound.js';

const SOUND = {bpm: 90, root: 147, kit: ['kick', 'hat'], roles: {land: {voice: 'click', lo: 1500, hi: 5000, len: 0.03}, move: {voice: 'swish'}, count: [{voice: 'tone', freq: 440}, {voice: 'thump', gain: 0.4}]}};

test('the checker knows the roles, voices and instruments the synthesiser draws', () => {
  assert.deepEqual(SOUND_ROLES, ROLES);
  assert.deepEqual(SOUND_VOICES, VOICES);
  assert.deepEqual(SOUND_KIT, KIT);
  assert.deepEqual(SOUND_SYNTH, SYNTH);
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

// one existing palette's samples, fixed: a change to the synthesiser must leave every published motion's sound as it was
test('the voices a published motion already uses still draw the same samples', () => {
  const palette = {bpm: 104, root: 196, kit: ['kick', 'hat', 'clap', 'shaker', 'bass'], roles: {
    land: [{voice: 'pop', freq: 523}, {voice: 'click', len: 0.02}], move: {voice: 'ratchet', accel: 0.5}, draw: {voice: 'buzz', flicker: 6},
    count: {voice: 'pluck', freq: 392}, cut: {voice: 'swish'}, out: {voice: 'chime'}}};
  const cues = [{at: 0.2, role: 'land'}, {at: 0.5, role: 'move', dur: 0.4}, {at: 1, role: 'draw', dur: 0.3}, {at: 1.4, role: 'count', pitch: 5}, {at: 1.8, role: 'cut'}, {at: 2.2, role: 'out', gain: 0.6}];
  const x = renderSound({seconds: 3, cues, sound: palette, rate: 8000});
  const sum = x.reduce((s, v, i) => s + v * ((i % 97) + 1), 0);
  assert.equal(sum.toFixed(6), SAME);
});
const SAME = '-9359.051294';

const wav = (data, {rate = 8000, channels = 1, bits = 16, format = 1} = {}) => {
  const frames = data.length / channels, bytes = new DataView(new ArrayBuffer(44 + frames * channels * 2));
  const tag = (at, s) => [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
  tag(0, 'RIFF'); bytes.setUint32(4, 36 + frames * channels * 2, true); tag(8, 'WAVE'); tag(12, 'fmt '); bytes.setUint32(16, 16, true);
  bytes.setUint16(20, format, true); bytes.setUint16(22, channels, true); bytes.setUint32(24, rate, true); bytes.setUint32(28, rate * channels * 2, true);
  bytes.setUint16(32, channels * 2, true); bytes.setUint16(34, bits, true); tag(36, 'data'); bytes.setUint32(40, frames * channels * 2, true);
  data.forEach((v, i) => bytes.setInt16(44 + i * 2, Math.round(v * 32767), true));
  return new Uint8Array(bytes.buffer);
};

test('decodeWav reads 16-bit PCM, mixes stereo to one channel, and refuses anything else', () => {
  const mono = decodeWav(wav([0, 0.5, -0.5, 1]));
  assert.equal(mono.rate, 8000);
  assert.deepEqual([...mono.data].map((v) => Math.round(v * 100) / 100), [0, 0.5, -0.5, 1]);
  const stereo = decodeWav(wav([0.5, -0.5, 1, 0], {channels: 2, rate: 22050}));
  assert.equal(stereo.rate, 22050);
  assert.deepEqual([...stereo.data].map((v) => Math.round(v * 100) / 100), [0, 0.5]);
  assert.throws(() => decodeWav(wav([0, 0], {bits: 24})), /16-bit/);
  assert.throws(() => decodeWav(new Uint8Array(20)), /not a WAV/);
});

test('a synth draws its parts within its limits, the same every time, and follows a cue\'s pitch', () => {
  const crossings = (x) => x.reduce((n, v, i) => n + (i && Math.sign(v) !== Math.sign(x[i - 1]) ? 1 : 0), 0);
  const sine = {kit: [], roles: {count: {voice: 'synth', freq: 300, len: 0.5, amp: {decay: 2, sustain: 1}}}};
  const one = (cue, sound = sine) => renderSound({seconds: 1, cues: [{at: 0.1, role: 'count', ...cue}], sound, rate: 16000});
  const low = crossings(one({}).subarray(1700, 8000)), high = crossings(one({pitch: 12}).subarray(1700, 8000));
  assert.ok(Math.abs(low - 2 * 300 * 6300 / 16000) < 8, `a 300 Hz sine crosses zero about 236 times in 0.39 s (${low})`);
  assert.ok(high > low * 1.9 && high < low * 2.1, 'an octave up crosses twice as often');
  const all = {kit: [], roles: {land: {voice: 'synth', osc: [{wave: 'saw'}, {wave: 'square', ratio: 2}, {wave: 'triangle', detune: 12}, {wave: 'noise', gain: 0.2}, {wave: 'sine'}],
    pitch: {from: 2, time: 0.05}, filter: {type: 'band', freq: 3000, to: 300, time: 0.3, q: 4}, lfo: {target: 'filter', rate: 6, depth: 0.5}, amp: {sustain: 1}, drive: 0.5, len: 99}}};
  const a = renderSound({seconds: 6, cues: [{at: 0.1, role: 'land'}], sound: all, rate: 8000}), b = renderSound({seconds: 6, cues: [{at: 0.1, role: 'land'}], sound: all, rate: 8000});
  assert.ok(a.every((v, i) => Number.isFinite(v) && v === b[i]), 'the same samples every time, noise included');
  const loud = (x, from, to) => Math.sqrt(x.subarray(from * 8000, to * 8000).reduce((s, v) => s + v * v, 0) / ((to - from) * 8000));
  assert.ok(loud(a, 3, 4) > 0.05 && loud(a, 4.5, 5.5) < 0.002, 'a note is held at most 4 s, whatever its len');
  const sweep = {kit: [], roles: {land: {voice: 'synth', osc: [{wave: 'saw'}], freq: 110, len: 1, amp: {decay: 2, sustain: 1}, filter: {type: 'low', freq: 8000, to: 200, time: 0.8}}}};
  const s = renderSound({seconds: 2, cues: [{at: 0.1, role: 'land'}], sound: sweep, rate: 16000});
  const bright = (from, to) => { const x = s.subarray(from * 16000, to * 16000); return x.reduce((t, v, i) => t + (i ? (v - x[i - 1]) ** 2 : 0), 0) / x.reduce((t, v) => t + v * v, 1e-9); };
  assert.ok(bright(0.15, 0.3) > 5 * bright(0.9, 1.05), 'a low-pass sweeping down leaves the note duller');
});

test('a sample plays where its cue says, faster with pitch, looped with follow, and is required', () => {
  const ramp = wav(Array.from({length: 4000}, (_, i) => Math.sin((2 * Math.PI * 200 * i) / 8000) * 0.8));
  const sound = {kit: [], roles: {land: {voice: 'sample', src: 'sounds/tone.wav'}, move: {voice: 'sample', src: 'sounds/tone.wav', len: 0.1, follow: true}}};
  const play = (cues) => renderSound({seconds: 3, cues, sound, rate: 8000, samples: {'sounds/tone.wav': ramp}});
  const lasts = (x) => { let last = 0; x.forEach((v, i) => { if (Math.abs(v) > 0.02) last = i; }); return last / 8000; };
  assert.ok(Math.abs(lasts(play([{at: 1, role: 'land'}])) - 1.5) < 0.02, 'a 0.5 s recording played at 1 s ends at 1.5 s');
  assert.ok(Math.abs(lasts(play([{at: 1, role: 'land', pitch: 12}])) - 1.25) < 0.02, 'an octave up plays twice as fast');
  assert.ok(Math.abs(lasts(play([{at: 0.5, role: 'move', dur: 1.2}])) - 1.7) < 0.02, 'follow loops a 0.1 s slice to the cue\'s 1.2 s');
  assert.throws(() => renderSound({seconds: 1, cues: [{at: 0.1, role: 'land'}], sound, rate: 8000}), /sounds\/tone\.wav/);
  assert.deepEqual(soundIssues(sound), []);
  assert.match(soundIssues({roles: {land: {voice: 'sample', src: 'https://example.com/a.wav'}}}).join(), /sounds\/<name>\.wav/);
});

test('a motion\'s sound on a film\'s cues becomes a WAV file, with its recordings, the same as renderSound draws', async () => {
  const {encodeWav} = await import('../packages/runtime/sound.js');
  const {writeMotionSound, soundSeconds} = await import('../packages/runtime/sound-file.js');
  const {mkdtempSync, mkdirSync, writeFileSync, readFileSync} = await import('node:fs');
  const {join} = await import('node:path');
  const {tmpdir} = await import('node:os');
  const back = decodeWav(encodeWav(Float32Array.from([0, 0.5, -0.5, 1, -1]), 22050));
  assert.equal(back.rate, 22050);
  assert.deepEqual([...back.data].map((v) => Math.round(v * 100) / 100), [0, 0.5, -0.5, 1, -1]);
  const dir = mkdtempSync(join(tmpdir(), 'motion-sound-'));
  mkdirSync(join(dir, 'react/sounds'), {recursive: true});
  const bell = encodeWav(Float32Array.from({length: 4000}, (_, i) => Math.sin(i / 3) * Math.exp(-i / 800)), 8000);
  writeFileSync(join(dir, 'react/sounds/bell.wav'), bell);
  const sound = {kit: ['kick'], roles: {land: {voice: 'sample', src: 'sounds/bell.wav'}, move: {voice: 'synth', osc: [{wave: 'saw'}], len: 0.2}}};
  writeFileSync(join(dir, 'react/sound.json'), JSON.stringify(sound));
  const cues = [{at: 0.2, role: 'land'}, {at: 0.8, role: 'move', pitch: 7}];
  assert.equal(soundSeconds(cues), 2.8);
  const out = join(dir, 'out/film.wav'), wav = writeMotionSound({motion: dir, cues, rate: 8000, out});
  assert.deepEqual([...readFileSync(out)], [...wav]);
  const want = renderSound({seconds: 2.8, cues, sound, samples: {'sounds/bell.wav': bell}, rate: 8000}), got = decodeWav(wav).data;
  assert.equal(got.length, want.length);
  assert.ok(got.every((v, i) => Math.abs(v - want[i]) < 1 / 16384), 'the file holds what renderSound draws, to 16 bits');
  assert.throws(() => writeMotionSound({motion: join(dir, 'react'), cues}), /no react\/sound\.json/);
});
