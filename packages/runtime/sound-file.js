// @motionhub/runtime/sound-file: a motion's sound as a WAV file, for an engine that plays a film's audio from a file
// (Remotion's <Html5Audio>, a HyperFrames <audio>). Node only: it reads the motion's react/sound.json and react/sounds/, and
// draws the film's own cues with renderSound, the same samples the motion's reel player draws.
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {encodeWav, renderSound} from './sound.js';

/** A motion's sound (react/sound.json) and its recordings (react/sounds/*.wav, by the path sound.json names them) */
export function readMotionSound(motion) {
  const file = join(motion, 'react/sound.json');
  if (!existsSync(file)) throw new Error(`${motion} has no react/sound.json: a motion's sound is its own, and this one has none`);
  const sound = JSON.parse(readFileSync(file, 'utf8')), dir = join(motion, 'react/sounds');
  const samples = existsSync(dir) ? Object.fromEntries(readdirSync(dir).filter((n) => n.endsWith('.wav')).map((n) => [`sounds/${n}`, new Uint8Array(readFileSync(join(dir, n)))])) : {};
  return {sound, samples};
}

/** How long a film of `cues` sounds: its last cue, its dur, and two seconds for the last sound to ring out */
export const soundSeconds = (cues) => Math.max(1, ...cues.map((c) => (c.at ?? 0) + (c.dur ?? 0) + 2));

/**
 * The motion at `motion` (a directory) drawn on `cues` ([{at, role, dur, pitch, gain}], a film's), as a WAV file's bytes;
 * with `out`, also written there. `seconds` defaults to soundSeconds(cues); `rate` to 48000, a video's.
 */
export function writeMotionSound({motion, cues, seconds = soundSeconds(cues), rate = 48000, out}) {
  const {sound, samples} = readMotionSound(motion);
  const wav = encodeWav(renderSound({seconds, cues, sound, samples, rate}), rate);
  if (out) { mkdirSync(dirname(out), {recursive: true}); writeFileSync(out, wav); }
  return wav;
}
