#!/usr/bin/env node
// motionhub-sound: a motion's sound on a film's cues, as a WAV file for an engine's audio track.
//
//   npx motionhub-sound <motion dir> --cues <cues.json> --out <file.wav> [--seconds <s>] [--rate <hz>]
//
// cues.json is the film's cues, [{at, role, dur, pitch, gain}] in seconds, or {seconds, cues}. Without --seconds the file
// runs to the last cue and two seconds more; --rate is 48000 without one.
import {readFileSync} from 'node:fs';
import {relative} from 'node:path';
import {soundSeconds, writeMotionSound} from '../sound-file.js';

const args = process.argv.slice(2), flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const motion = args.find((a, i) => !a.startsWith('--') && !['--cues', '--out', '--seconds', '--rate'].includes(args[i - 1]));
if (!motion || !flag('--cues') || !flag('--out')) {
  console.error('usage: motionhub-sound <motion dir> --cues <cues.json> --out <file.wav> [--seconds <s>] [--rate <hz>]');
  process.exit(2);
}
try {
  const read = JSON.parse(readFileSync(flag('--cues'), 'utf8')), cues = Array.isArray(read) ? read : read.cues;
  if (!Array.isArray(cues)) throw new Error(`${flag('--cues')} is a list of cues, or {seconds, cues}`);
  const seconds = Number(flag('--seconds') ?? (Array.isArray(read) ? NaN : read.seconds)) || soundSeconds(cues), rate = Number(flag('--rate') ?? 48000);
  writeMotionSound({motion, cues, seconds, rate, out: flag('--out')});
  console.log(`${relative(process.cwd(), flag('--out'))}: ${cues.length} cue(s), ${seconds.toFixed(2)} s at ${rate} Hz`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
