import type {Cue, Sound} from './sound.js';
/** A motion's sound (react/sound.json) and its recordings (react/sounds/*.wav), by the path sound.json names them */
export declare function readMotionSound(motion: string): {sound: Sound; samples: Record<string, Uint8Array>};
/** How long a film of `cues` sounds: its last cue, its dur, and two seconds more */
export declare function soundSeconds(cues: Cue[]): number;
/** The motion at `motion` drawn on `cues`, as a WAV file's bytes (48000 Hz unless `rate`); with `out`, also written there */
export declare function writeMotionSound(options: {motion: string; cues: Cue[]; seconds?: number; rate?: number; out?: string}): Uint8Array;
