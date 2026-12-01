export type Role = 'land' | 'move' | 'draw' | 'count' | 'cut' | 'out';
/**
 * One thing that happens in the picture: when (seconds), what kind, and for how long (a move or a stroke); `pitch` moves its
 * role's sound that many semitones (−24 to 24), so repeated cues can make a tune, and `gain` (0 to 2) makes it louder or softer
 */
export type Cue = {at: number; role: Role; dur?: number; pitch?: number; gain?: number};
/** A voice and its settings: `{voice: 'click', lo: 1500, hi: 5000, len: 0.03, gain: 0.7}`; several layer into one sound */
export type Voice = {voice: string; gain?: number; [setting: string]: unknown};
/** An oscillator of a `synth` voice: its wave, its pitch (`freq` in Hz, or `ratio` to the voice's `freq`), `detune` in cents, `gain` 0 to 1 */
export type Oscillator = {wave?: 'sine' | 'triangle' | 'saw' | 'square' | 'noise'; freq?: number; ratio?: number; detune?: number; gain?: number};
/**
 * Any sound described by its parts, drawn within `SYNTH`: up to four oscillators at `freq` (Hz, 220 without one), a pitch that
 * starts `from` times higher and falls in `time` s, a volume envelope (`amp`, seconds and a sustain level), a `filter` that can
 * sweep from `freq` to `to` in `time` s, an `lfo` wobbling volume, pitch or filter, `drive` 0 to 1, and `len` s (a cue's `dur` wins)
 */
export type SynthVoice = {
  voice: 'synth'; gain?: number; freq?: number; len?: number; drive?: number; osc?: Oscillator[];
  pitch?: {from?: number; time?: number};
  amp?: {attack?: number; decay?: number; sustain?: number; release?: number};
  filter?: {type?: 'low' | 'high' | 'band'; freq?: number; q?: number; to?: number; time?: number};
  lfo?: {target?: 'amp' | 'pitch' | 'filter'; rate?: number; depth?: number; wave?: 'sine' | 'triangle' | 'square'};
};
/** A recording the motion brings, `src` "sounds/<name>.wav": from `start` for `len` seconds, faded out over `fade`; with `follow`, looped to a cue's `dur` */
export type SampleVoice = {voice: 'sample'; src: string; gain?: number; start?: number; len?: number; fade?: number; follow?: boolean};
/** A decoded recording: mono samples at `rate` */
export type Clip = {rate: number; data: Float32Array};
/** The limits a `synth` voice is drawn within */
export declare const SYNTH: {oscillators: number; seconds: number; envelope: number; freq: [number, number]; cutoff: [number, number]; q: [number, number]; ratio: [number, number]; lfo: [number, number]};
/** A 16-bit integer PCM WAV file's bytes as one channel of samples; anything else throws */
export declare function decodeWav(bytes: Uint8Array | ArrayBuffer): Clip;
/** A motion's react/sound.json */
export type Sound = {bpm?: number; root?: number; kit?: string[]; bed?: number; roles: Partial<Record<Role, Voice | Voice[]>>};
export declare const ROLES: Role[];
export declare const VOICES: string[];
export declare const KIT: string[];
/** The sound of `seconds` with `cues` in `sound`, as mono samples at `rate` (44100): the same input gives the same samples. `samples`: the recordings a `sample` voice names, by its `src`, as a WAV file's bytes or decoded */
export declare function renderSound(options: {seconds: number; cues?: Cue[]; sound: Sound; rate?: number; samples?: Record<string, Uint8Array | ArrayBuffer | Clip>}): Float32Array;
export declare function soundIssues(sound: unknown): string[];
/** Mono samples from -1 to 1 as a 16-bit PCM WAV file's bytes at `rate` (44100) */
export declare function encodeWav(samples: Float32Array, rate?: number): Uint8Array;
