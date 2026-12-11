# @motionhub/runtime

What a motion's React components draw with, in any engine: their time, their frame, the motion's tokens, seeded randomness, video and a caption. The components in a motion's `react/parts/` import only this and React, so they run unchanged wherever an engine provides it.

You do not use this package on its own: an engine binding provides it.

- **Remotion**: [`@motionhub/remotion`](../remotion/README.md)
- **HyperFrames**: [`@motionhub/hyperframes`](../hyperframes/README.md)

| Export | What it is |
| --- | --- |
| `useTime()` | Seconds since the component's sequence began (a Remotion `<Sequence>`, a HyperFrames composition) |
| `useCompositionTime()` | Seconds since the film began, for motion that must run on across sequences |
| `useCurrentFrame()`, `useVideoConfig()` | As Remotion's: the sequence's frame, and `{width, height, fps}` |
| `useTokens()` | The motion's `tokens.json` resolved: `color.ink` (a CSS colour), `font.display` (a CSS stack), `duration.light` (seconds), `easing.light` (`[x1, y1, x2, y2]`), `caption.*` |
| `seededRandom(seed)` | A stream of numbers in [0, 1) for a string or number seed: the same seed draws the same picture in every engine |
| `<Video src startAt trimBefore playbackRate loop objectFit>` | The engine's video: shown from `startAt` s of the sequence, its source from `trimBefore` s; with `loop`, from `trimBefore` again each time it ends |
| `<Caption line opacity>` | One spoken line, drawn from the `caption` tokens (font, size, weight, color, background, radius, padding-y, padding-x, bottom, max-width, shadow, rule-left or rule-top; lengths in pixels, as `36` or `'36px'`; with neither color nor background, white on a dark ground; without max-width, at most 1500 px and 64 px from the frame's sides); with `line`, that line of the film's while it is said |
| `<Sequence from duration>`, `interpolate(t, input, output, {easing})`, `Easing` | As Remotion's, in seconds: a span whose children count time from its start, a value mapped through a curve, and the curves (`Easing.bezier` takes a cubicBezier token). For composing components, as a reel does |
| `<MotionRoot tokens>` | A full-frame box carrying the tokens as CSS custom properties |
| `<MotionScope tokens root>` | Its children drawn in another motion, on the engine's clock: `useTokens()` under it gives that motion's tokens (a `tokens.json`, or tokens already resolved), set as custom properties on a full-frame root (`root={false}` leaves it out). A film in several motions wraps each scene, or each part of a frame, in one |
| `<Film captions voice say narration>`, `<Scene id duration lead tail min>`, `useScene()`, `<Layer id x y w h z>`, `<Line id text at dur>` (with `<Pause s>`, `<Say as>`), `<Sound src at …>` | A film made of scenes, for an engine that plays a whole film rather than one component: below |
| `useAsset(label, load)` | Something a component loads (a model, a texture), named by its path: undefined while it loads, its value once it has; a still or an export waits for it: below |
| `resolveTokens(dtcg)`, `tokenVariables(tokens)` | `tokens.json` (W3C design tokens) as values, and those values as custom properties: `--color-ink`, `--font-display`, `--duration-light`, `--easing-light`, `--caption-size` |

A component colours with `var(--color-<name>)` and sets type with `var(--font-<name>)`, reads its time from `useTime()`, never from a clock, a timer or `Math.random`, and takes what changes (words, a progress from 0 to 1, a video's `src`) as props. So the same moment draws the same picture every time.

## A film of scenes

A film written for an engine that draws it whole (the Open Motion Studio's, for one) can say what it is made of, so the engine can show and
check it scene by scene without running it:

```tsx
<Film>
  <Layer id="logo" x={60} y={50} w={240} h={80}>…</Layer>
  <Scene id="intro" duration={4}>
    <Line id="l1">Heat moves uphill.</Line>
    <Layer id="title" y={320} h={440}>…</Layer>
  </Scene>
  <Scene id="how" duration={6}>…</Scene>
</Film>
```

- **`<Scene id duration>`**: the scenes are laid end to end, so the film is as long as their durations together (each a finite number of
  seconds above 0). A scene is drawn only in its span, and `useTime()` inside it counts from its start; the last one holds at the film's
  end, and past the end no scene is drawn. **Without a `duration`**, a scene lasts as long as its lines take to say, and `tail` after the
  last (`NARRATION.tail`, 1 s, unless `<Film narration>` says otherwise), at least `min` seconds; `lead` gives its first line its own lead.
  A voiced line lasts as long as its speech; one not voiced yet, as long as its words take to say at about 15 characters a second (4.5 of
  Chinese, Japanese, Korean or Thai) and its pauses, and has `estimated` in the outline. Such a scene has `fitted`, and a scene with
  neither a duration nor lines is an error. `useScene()` gives the scene drawn, `{id, start, duration}`, so a picture paces itself to its
  scene's length, the one a fitted scene was given.
- **`<Layer id x y w h z>`**: a box of the frame in its pixels (the whole frame when left out), stacked by `z`, shown for the whole of its
  scene. How its content moves is the content's own, from `useTime()`. A layer that is a child of `<Film>` is the film's own: drawn across
  every scene, on the film's clock, and no scene's layer may take its id, since a picked element is told by its layer.
- **`<Line id text at dur>`**: what a scene says, its words as children (`text` where the caption differs). It draws nothing; an engine may
  speak it or caption it. It is said from `at` seconds into its scene (without one, where the line before it ends) for `dur` seconds
  (without one, an equal share of the time to the next line that gives its `at`, or to the scene's end), so lines that give no time share
  their scene evenly. `<Film captions>` draws the line being said as a `<Caption>`, over everything, fading in and out; `<Caption line="id">`
  draws one line's caption where a component wants it, while that line is said.
- **`<Pause s>` and `<Say as>`, in a line**: how a line is said where that is not how its caption reads. `<Pause s={0.45} />` is a silence
  of `s` seconds (0.01 to `PAUSE_MAX`, 10) between two of its words; `<Say as="Kwen">Qwen</Say>` captions `Qwen` and says `Kwen` (a name a
  voice misreads, figures to be said in words). Neither draws anything in a caption. With `text`, a line's children are what is said and
  `text` its caption. A line said otherwise than its caption reads has `speech` in the outline, its stretches of words as said and its
  pauses: `[{text: 'Thursday:'}, {pause: 0.3}, {text: 'Mini Max M four.'}]`, starting and ending with words, each run of pauses one; an
  engine speaks that, each pause in its voice's own markup or as silence between stretches spoken one at a time.
- **`<Film say>`**: how words are said wherever the film writes them, as a list: `say={{Qwen: 'Kwen', 'MiniMax M4': 'Mini Max M four'}}`.
  Whole words, case as written, the longest first; a word of Chinese, Japanese, Korean or Thai wherever it is. Only what is said changes
  (the line's `speech`), never its caption, and a `<Say>` in a line wins over the list.
- **A narration**: `<Film voice="provider:name">` names the voice a film's lines are spoken in, and the engine that speaks them gives each
  voiced line's speech in its runtime (`voice: {[line id]: {seconds, words: [{text, start, end}]}}`, word times into the speech). A voiced
  line lasts as long as its speech, after a lead (0.4 s, before a scene's first line) or a hold (0.4 s, between lines) when it gives no
  `at` (`NARRATION`, or `<Film narration={{lead, hold, tail}}>`); its `dur` gives way to the speech. Speech that runs past its scene's end, or into the next line that gives its `at`,
  is cut there, and the line says by how much (`over`), for the engine to tell; lines it leaves no time are said where it ends, in none.
  Speech never makes the outline fail, since its length is the engine's; times the author wrote that cannot all hold still do. A voiced line in the outline has `voiced` and its `words`, in the film's seconds. `useLine(id)` gives a
  line's `{start, end, words}` in its scene's time, so a picture can move with what is said; `<Film captions="words">` draws a voiced line
  word by word, each full once it is said. Its words are set apart by a blank, but where either side is Chinese, Japanese, Korean or Thai,
  which an engine gives one character (or syllable) a word: `热向前走` stays together.
- **`<Sound src at dur trim loop volume fadeIn fadeOut duck>`**: a sound the film plays, the file `src` (a path the engine serves), from
  `at` seconds of its scene, or of the film when it is one of `<Film>`'s own; `dur` seconds of it, from `trim` seconds into the file (the
  whole file when left out); with `loop`, again and again to the end of its scene or of the film; at `volume` dB (0 is the file as it is),
  faded in and out over `fadeIn` and `fadeOut` seconds, and `duck` dB lower while a narration speaks. It never plays past the end of its
  scene (or the film). It draws nothing: the engine plays it from the structure, so a `<Sound>` is a child of `<Film>` or a `<Scene>`.
- Anything else among `<Film>`'s children is drawn across the whole film.
- `<FilmScene id>` around a film draws its scene `id` alone, on the engine's clock, with the film's own layers on the film's: for an
  engine that places each scene itself. A Remotion project exported from the Open Motion Studio puts each scene in a `Series.Sequence`
  this way, so the scenes are named clips on Remotion Studio's timeline. A scene the film does not have is an error.
- `filmOutline(children, {width, height})` reads that structure from the elements themselves, without drawing them: `{seconds, scenes:
  [{id, start, duration, layers, lines, sounds}], layers, sounds, captions, voice}`, each line `{id, text, start, end}` (and, voiced,
  `voiced`, `words` and `over`) and each sound `{src, at, dur, until, trim, loop, volume, fadeIn, fadeOut,
  duck?}` in the film's seconds (`dur` null for the whole file). A line's and a word's times are in whole milliseconds. `<Film>` reports it to the engine's `onFilm` while it is drawn, once for each structure (a new `onFilm` function on every
  render is not called again for the same structure), when its value has one. A scene without an
  id or a positive duration, an id used twice (scenes, lines, layers in one scene, the film's own layers), a sound without a `src`, a line
  that starts past its scene's end or before the line before it ends, lines that would be left no time, and a time that is no number of
  seconds, is an error.

## Assets that load

A component that draws something it has to load first (a GLB model, a texture) loads it with `useAsset`, so a still or an export waits for it rather than photograph the frame without it:

```jsx
import {useAsset} from '@motionhub/runtime';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

function Model({src}) {
  const gltf = useAsset(src, () => new GLTFLoader().loadAsync(src));
  if (!gltf) return null; // while it loads: seen only in interactive playback, which says so
  return <Stage scene={gltf.scene} />;
}
```

- `useAsset(label, load)` calls `load()`, which returns a promise, the first time `label` is asked for in the film, and never again: not on the next frame, nor when its scene is shown again, nor for another component that asks for the same label. The label names the asset, as its path, so two different things are never given one. It returns undefined while the asset loads and its value once it has.
- A load that fails throws, in a still and in playback alike: `assets/scene.glb did not load: <its error>`, the error as `cause`. A component never draws a fallback in place of an asset that failed.
- What a component draws while the asset loads is a fallback, and is seen only where the engine does not wait: interactive playback, which marks the frame as still loading. A still and an export wait.

An engine that waits makes one registry for each film or reel it draws, `createAssets()`, and passes it as `assets` in `<MotionRuntimeProvider value>`:

- `settle(seconds)` after it draws a frame: false when nothing is loading, so the frame can be photographed; true once what was loading has loaded, and the engine lets the frame draw again and calls `settle` again (a loaded model can show a component that loads more). It rejects with the first load that failed, and when something still loads after `seconds`, naming it: `still loading after 60 s: assets/scene.glb`. Without `seconds` it waits `ASSET_TIMEOUT`, 60 seconds.
- `pending()`: the labels still loading, and `subscribe(fn)`, which calls `fn` when that changes and returns the call that stops it. Interactive playback does not wait, and reads these to mark a frame drawn while something loads.

An engine that gives no `assets` draws as before: the asset loads once for each label and nothing waits for it. The reel player waits in a still and in `player/render.mjs`, and marks a playing frame; `@motionhub/remotion` holds Remotion's render while anything loads.

## Sound

`@motionhub/runtime/sound` synthesises a motion's sound, with no React and no audio API: `renderSound({seconds, cues, sound, rate})` returns mono samples from the motion's `react/sound.json` (a bed at a tempo, and a voice for each role: `land`, `move`, `draw`, `count`, `cut`, `out`) and a list of cues (`[{at, role, dur, pitch, gain}]`, a reel's `export const cues`). A cue's `pitch` moves its role's sound that many semitones (−24 to 24), so a run of the same cue can make a tune, and its `gain` (0 to 2) accents it or holds it back; both are optional. The voices are `click`, `thump`, `tone`, `pluck`, `swish`, `scratch`, `chime`, `marimba`, `square`, `squares`, `swell`, `keys`, `noise`, `buzz` (a hum, which can flicker), `ratchet` (a run of mechanical clicks), `pop` (a round pitched pop), `synth` and `sample`; a bed's kit draws from `kick`, `hat`, `rim`, `bass`, `arp`, `pluck`, `chip`, `pad`, `room`, `clap` and `shaker`. The same input gives the same samples, so a player plays them and a renderer can write them to a WAV for Remotion's `<Audio>` or a HyperFrames track.

An engine binding passes `<MotionRuntimeProvider value>` an object with `useTime` and `useCompositionTime` (hooks returning seconds), `fps`, `width`, `height`, `tokens` (resolved), if it plays video `Video`, if it wants a `<Film>`'s structure, `onFilm(outline)`, if it speaks the film's lines, `voice`, and, if it waits for what a frame loads, `assets` (above).

### Any sound: `synth` and `sample`

`synth` draws a sound from its parts, so a motion needs no new voice in the runtime for a sound of its own:

```json
{"voice": "synth", "freq": 220, "len": 0.4, "drive": 0.3,
 "osc": [{"wave": "saw"}, {"wave": "sine", "ratio": 2, "gain": 0.3}, {"wave": "noise", "gain": 0.2}],
 "pitch": {"from": 1.8, "time": 0.04},
 "amp": {"attack": 0.002, "decay": 0.12, "sustain": 0.3, "release": 0.2},
 "filter": {"type": "low", "freq": 3000, "q": 0.8, "to": 500, "time": 0.15},
 "lfo": {"target": "amp", "rate": 8, "depth": 0.4}}
```

| Part | Settings | Within |
| --- | --- | --- |
| `osc` | up to four of `{wave, freq or ratio, detune, gain}`; `wave` is `sine`, `triangle`, `saw`, `square` or `noise` | 20 to 12000 Hz; `detune` ±100 cents |
| `pitch` | starts `from` times the note and falls to it in `time` seconds | 0.25 to 4 times; at most 1 s |
| `amp` | `attack`, `decay`, `sustain` (a level), `release` | each at most 2 s |
| `filter` | `type` `low`, `high` or `band`; `freq`, `q`; sweeps to `to` in `time` seconds | 20 to 16000 Hz; `q` 0.3 to 12 |
| `lfo` | wobbles `target` `amp`, `pitch` or `filter` at `rate` Hz by `depth` (0 to 1), `wave` `sine`, `triangle` or `square` | 0.1 to 30 Hz |
| `drive`, `len` | saturation 0 to 1; seconds the note is held, unless a cue's `dur` says | at most 4 s |

A value outside these is drawn at the nearest limit (`SYNTH`). A cue's `pitch` moves `freq`, the oscillators and the filter together.

`sample` plays a recording the motion brings in `react/sounds/`: `{"voice": "sample", "src": "sounds/bell.wav", "start": 0, "len": 1.2, "fade": 0.05, "follow": false}`. It takes 16-bit integer PCM WAV only, which `decodeWav(bytes)` turns into the same numbers in every engine. A cue's `pitch` plays it faster or slower, as a sampler does, and with `follow` it loops to the cue's `dur`. `renderSound` is given the recordings as `samples`, by `src`: a WAV file's bytes or `{rate, data}`. A `sample` whose recording is not given throws.

### A film's sound as a file

`encodeWav(samples, rate)` turns what `renderSound` draws into a 16-bit WAV file's bytes. For an engine that plays a film's audio from a file, `@motionhub/runtime/sound-file` (Node) reads a motion's `react/sound.json` and `react/sounds/` and writes the film's cues as one: `writeMotionSound({motion: 'motions/@motionhub/neon-sign', cues, out: 'public/motion-sound.wav'})`, at 48 kHz unless `rate` says otherwise, and to the last cue and two seconds more unless `seconds` says. The same from a shell:

```sh
npx motionhub-sound <motion dir> --cues cues.json --out sound.wav [--seconds 20] [--rate 48000]
```

where `cues.json` is the film's cues, or `{"seconds", "cues"}`.

