// The runtime's decisions: the same seed draws the same stream everywhere, tokens.json resolves to the values and custom properties the
// components read, and a component reads its time, frame and tokens from the engine's provider.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Fragment} from 'react';
import {ASSET_TIMEOUT, Caption, createAssets, Easing, Film, FilmScene, Layer, Line, MotionRuntimeProvider, MotionScope, PAUSE_MAX, Pause, Say, Scene, Sequence, Sound, filmOutline, useLine, useScene, NARRATION, interpolate, useTime, resolveTokens, seededRandom, tokenVariables, useCompositionTime, useAsset, useCurrentFrame, useTokens, useVideoConfig} from './index.js';

test('a seed draws the same stream every time, and another seed another one', () => {
  const take = (seed) => { const r = seededRandom(seed); return [r(), r(), r()]; };
  assert.deepEqual(take('stars'), take('stars'));
  assert.notDeepEqual(take('stars'), take('dust'));
  assert.ok(take(7).every((n) => n >= 0 && n < 1));
});

const DTCG = {
  color: {$type: 'color', ink: {$value: {colorSpace: 'srgb', components: [0.1, 0.2, 0.3], hex: '#1A334D'}}, veil: {$value: {colorSpace: 'srgb', components: [0, 0, 0], hex: '#000000', alpha: 0.5}}},
  font: {$type: 'fontFamily', sans: {$value: ['Hanken Grotesk', 'sans-serif']}},
  duration: {light: {$type: 'duration', $value: {value: 400, unit: 'ms'}}},
  easing: {light: {$type: 'cubicBezier', $value: [0.2, 0, 0, 1]}},
  caption: {
    font: {$type: 'fontFamily', $value: '{font.sans}'},
    size: {$type: 'dimension', $value: {value: 36, unit: 'px'}},
    shadow: {$type: 'shadow', $value: [{color: {colorSpace: 'srgb', components: [0, 0, 0], hex: '#000000'}, offsetX: {value: 0, unit: 'px'}, offsetY: {value: 2, unit: 'px'}, blur: {value: 12, unit: 'px'}, spread: {value: 0, unit: 'px'}}]},
    'rule-left': {$type: 'color', $value: '{color.ink}'},
  },
};

test('tokens resolve by type, aliases included, and become custom properties', () => {
  const t = resolveTokens(DTCG);
  assert.deepEqual(t.color, {ink: '#1A334D', veil: 'color-mix(in srgb, #000000 50%, transparent)'});
  assert.equal(t.font.sans, '"Hanken Grotesk", sans-serif');
  assert.equal(t.duration.light, 0.4);
  assert.deepEqual(t.easing.light, [0.2, 0, 0, 1]);
  assert.deepEqual(t.caption, {font: '"Hanken Grotesk", sans-serif', size: 36, shadow: '0px 2px 12px #000000', 'rule-left': '#1A334D'});
  const vars = tokenVariables(t);
  assert.equal(vars['--color-ink'], '#1A334D');
  assert.equal(vars['--duration-light'], '0.4s');
  assert.equal(vars['--easing-light'], 'cubic-bezier(0.2, 0, 0, 1)');
  assert.equal(vars['--caption-size'], '36px');
});

test('a component reads its time, frame, size and tokens from the engine', () => {
  const Probe = () => {
    const {width, fps} = useVideoConfig();
    return h('i', null, `${useCurrentFrame()} ${useCompositionTime()} ${width} ${fps} ${useTokens().color.ink}`);
  };
  const value = {useTime: () => 1.5, useCompositionTime: () => 9.5, fps: 30, width: 1920, height: 1080, tokens: resolveTokens(DTCG)};
  assert.equal(renderToStaticMarkup(h(MotionRuntimeProvider, {value}, h(Probe))), '<i>45 9.5 1920 30 #1A334D</i>');
  assert.match(renderToStaticMarkup(h(MotionRuntimeProvider, {value}, h(Caption, null, 'Said'))), /font-size:36px.*Said/);
  assert.throws(() => renderToStaticMarkup(h(Probe)), /outside its engine/);
});

test('interpolate maps time through a curve and holds at the ends; a Sequence counts from its start and draws only in its span', () => {
  assert.equal(interpolate(1.5, [1, 2], [0, 100]), 50);
  assert.equal(interpolate(3, [1, 2], [0, 100]), 100);
  assert.equal(interpolate(0, [1, 2], [0, 100]), 0);
  assert.equal(interpolate(1.5, [1, 2, 3], [0, 10, 0]), 5);
  assert.ok(Math.abs(interpolate(1.5, [1, 2], [0, 1], {easing: Easing.bezier(0.42, 0, 0.58, 1)}) - 0.5) < 1e-3);
  const Clock = () => h('i', null, String(useTime()));
  const at = (t) => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => t, useCompositionTime: () => t, fps: 30, width: 1920, height: 1080}}, h(Sequence, {from: 2, duration: 3}, h(Clock))));
  assert.equal(at(1), '');
  assert.equal(at(2.5), '<i>0.5</i>');
  assert.equal(at(5), '');
});

test('a MotionScope draws its children in another motion, on the same clock', () => {
  const other = {color: {$type: 'color', ink: {$value: {colorSpace: 'srgb', components: [1, 0, 0], hex: '#FF0000'}}}};
  const Ink = () => h('i', null, `${useTokens().color.ink} ${useTime()} ${useCompositionTime()}`);
  const value = {useTime: () => 2, useCompositionTime: () => 12, fps: 30, width: 1920, height: 1080, tokens: resolveTokens(DTCG)};
  const html = renderToStaticMarkup(h(MotionRuntimeProvider, {value}, h(Ink), h(MotionScope, {tokens: other}, h(Ink)), h(MotionScope, {tokens: resolveTokens(other), root: false}, h(Ink))));
  assert.equal(html.match(/<i>[^<]*<\/i>/g).join(' '), '<i>#1A334D 2 12</i> <i>#FF0000 2 12</i> <i>#FF0000 2 12</i>');
  assert.match(html, /<div style="[^"]*--color-ink:#FF0000[^"]*"><i>#FF0000/, 'its root carries its own custom properties, so they never reach the other motion');
  assert.throws(() => renderToStaticMarkup(h(MotionScope, {tokens: other}, h(Ink))), /outside its engine/);
});

test('a line is captioned as written and said with its <Say>s and <Pause>s, which never reach the caption', () => {
  const lineOf = (...children) => filmOutline([h(Scene, {key: 's', id: 's', duration: 4}, h(Line, {id: 'l'}, ...children))]).scenes[0].lines[0];
  const thursday = lineOf('Thursday: ', h(Pause, {s: 0.3}), h(Say, {as: 'Mini Max M four'}, 'MiniMax M4'), '.');
  assert.equal(thursday.text, 'Thursday: MiniMax M4.');
  assert.deepEqual(thursday.speech, [{text: 'Thursday:'}, {pause: 0.3}, {text: 'Mini Max M four.'}]);
  assert.deepEqual(lineOf('One ', h(Pause, {s: 0.2}), ' ', h(Pause, {s: 0.25}), h('b', null, ' two')).speech, [{text: 'One'}, {pause: 0.45}, {text: 'two'}], 'a run of pauses is one');
  assert.equal(lineOf('Said as ', h('b', null, 'written')).speech, undefined, 'a line said as its caption reads has no speech of its own');
  const own = filmOutline([h(Scene, {key: 's', id: 's', duration: 4}, h(Line, {id: 'l', text: 'Qwen 4: open'}, 'Kwen four: ', h(Pause, {s: 1}), 'open'))]).scenes[0].lines[0];
  assert.deepEqual([own.text, own.speech], ['Qwen 4: open', [{text: 'Kwen four:'}, {pause: 1}, {text: 'open'}]], 'with `text`, the children are said and `text` captioned');
  for (const [children, message] of [
    [[h(Pause, {s: 0.3}), 'late'], /goes between words/],
    [['early', h(Pause, {s: 0.3})], /goes between words/],
    [['a', h(Pause, {s: 0}), 'b'], /from 0.01 to/],
    [['a', h(Pause, {s: PAUSE_MAX + 1}), 'b'], /from 0.01 to/],
    [['a', h(Pause, {}), 'b'], /from 0.01 to/],
    [[h(Say, {}, 'Qwen')], /needs the words it is said as/],
  ]) assert.throws(() => lineOf(...children), message);
  assert.equal(renderToStaticMarkup(h('p', null, h(Say, {as: 'Kwen'}, 'Qwen'), h(Pause, {s: 1}))), '<p>Qwen</p>', 'drawn, a <Say> is its words and a <Pause> nothing');
});

test('a Film reads its structure from its elements: scenes end to end, their layers in pixels, their lines, and its own layers', () => {
  const children = [
    h(Layer, {key: 'logo', id: 'logo', x: 40, y: 40, w: 200, h: 80, z: 2}),
    h(Scene, {key: 'a', id: 'intro', duration: 2.5}, h(Line, {id: 'l1'}, 'Heat moves ', h('b', null, 'uphill')), h(Layer, {id: 'title', y: 300, h: 400})),
    h(Fragment, {key: 'f'}, h(Scene, {id: 'how', duration: 4}, h(Line, {id: 'l2', text: 'Shown words'}, 'Spoken words'))),
  ];
  assert.deepEqual(filmOutline(children, {width: 1280, height: 720}), {
    seconds: 6.5,
    scenes: [
      {id: 'intro', start: 0, duration: 2.5, layers: [{id: 'title', x: 0, y: 300, w: 1280, h: 400, z: 0}], lines: [{id: 'l1', text: 'Heat moves uphill', start: 0, end: 2.5}], sounds: []},
      {id: 'how', start: 2.5, duration: 4, layers: [], lines: [{id: 'l2', text: 'Shown words', speech: [{text: 'Spoken words'}], start: 2.5, end: 6.5}], sounds: []},
    ],
    layers: [{id: 'logo', x: 40, y: 40, w: 200, h: 80, z: 2}],
    sounds: [],
    captions: false,
    voice: null,
  });
  for (const [bad, message] of [
    [[], /at least one <Scene>/],
    [[h(Scene, {key: 1, id: 'a'})], /needs its duration/],
    [[h(Scene, {key: 1, id: 'a', duration: Infinity})], /needs its duration/],
    [[h(Layer, {key: 0, id: 'logo'}), h(Scene, {key: 1, id: 'a', duration: 1}, h(Layer, {id: 'logo'}))], /the name of one of the film's own layers/],
    [[h(Scene, {key: 1, duration: 1})], /needs an id/],
    [[h(Scene, {key: 1, id: 'a', duration: 1}), h(Scene, {key: 2, id: 'a', duration: 1})], /two scenes are called "a"/],
    [[h(Scene, {key: 1, id: 'a', duration: 1}, h(Line, {id: 'x'}), h(Line, {id: 'x'}))], /two lines are called "x"/],
  ]) assert.throws(() => filmOutline(bad), message);
});

test('a Film reads its sounds in the film\'s seconds: a scene\'s from its start and to its end, the film\'s own across it all', () => {
  const outline = filmOutline([
    h(Sound, {key: 'bed', src: 'media/bed.mp3', loop: true, volume: -12, fadeIn: 1, fadeOut: 2, duck: 6}),
    h(Scene, {key: 'a', id: 'a', duration: 2}),
    h(Scene, {key: 'b', id: 'b', duration: 3}, h(Sound, {src: 'media/whoosh.wav', at: 0.4, dur: 1.5, trim: 0.2, volume: -6})),
  ]);
  assert.deepEqual(outline.sounds, [{src: 'media/bed.mp3', at: 0, dur: null, until: 5, trim: 0, loop: true, volume: -12, fadeIn: 1, fadeOut: 2, duck: 6}]);
  assert.deepEqual(outline.scenes[0].sounds, []);
  assert.deepEqual(outline.scenes[1].sounds, [{src: 'media/whoosh.wav', at: 2.4, dur: 1.5, until: 5, trim: 0.2, loop: false, volume: -6, fadeIn: 0, fadeOut: 0}]);
  const scene = (props) => [h(Scene, {key: 'a', id: 'a', duration: 2}, h(Sound, props))];
  for (const [props, message] of [
    [{}, /needs a src/],
    [{src: 'a.mp3', at: -1}, /at is a number of seconds from 0/],
    [{src: 'a.mp3', dur: 0}, /dur is a number of seconds above 0/],
    [{src: 'a.mp3', fadeIn: Number.NaN}, /fadeIn is a number of seconds/],
    [{src: 'a.mp3', volume: '-6'}, /volume is in dB/],
    [{src: 'a.mp3', duck: -3}, /duck is how many dB/],
  ]) assert.throws(() => filmOutline(scene(props)), message);
  assert.doesNotMatch(renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 1, height: 1}},
    h(Film, null, h(Scene, {id: 'a', duration: 1}, h(Sound, {src: 'media/x.mp3'}))))), /x\.mp3/, 'a sound draws nothing');
});

test('a scene\'s lines are said when they say, sharing what they leave out evenly', () => {
  const times = (lines, duration = 6) =>
    filmOutline([h(Scene, {key: 'a', id: 'a', duration: 1}), h(Scene, {key: 'b', id: 'b', duration}, ...lines.map((props, i) => h(Line, {key: i, id: `l${i}`, ...props}, 'Words')))])
      .scenes[1].lines.map(({start, end}) => [start, end]);
  // In the film's seconds: the scene starts at 1.
  assert.deepEqual(times([{}, {}, {}]), [[1, 3], [3, 5], [5, 7]]);
  assert.deepEqual(times([{at: 1}, {}]), [[2, 4.5], [4.5, 7]]);
  assert.deepEqual(times([{dur: 1}, {}, {at: 4, dur: 0.5}, {}]), [[1, 2], [2, 5], [5, 5.5], [5.5, 7]]);
  assert.deepEqual(times([{dur: 10}]), [[1, 7]], 'a line never runs past its scene');
  assert.throws(() => times([{at: 6}]), /past the end of its scene/);
  assert.throws(() => times([{dur: 0}]), /dur is a number of seconds above 0/);
  // A line hidden under the one before it, or left no time, would never show: both are said.
  assert.throws(() => times([{dur: 5}, {at: 2}]), /<Line id="l1">: at is 2 s, before the line before it ends \(5 s into the scene\)/);
  assert.throws(() => times([{at: 3}, {at: 1}]), /<Line id="l1">: at is 1 s, before the line before it \(at 3 s\)/);
  assert.throws(() => times([{dur: 4}, {}, {at: 4}]), /<Line id="l1">: no time is left for it before <Line id="l2"> at 4 s/);
  assert.throws(() => times([{dur: 6}, {}]), /<Line id="l1">: no time is left for it before the end of its scene \(6 s\)/);
});

test("a Caption's lengths are pixels as numbers or as '36px', and one given no colours is drawn light on a dark ground", () => {
  const draw = (caption) => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 1920, height: 1080, tokens: {caption}}}, h(Caption, null, 'Said')));
  const given = draw({size: '46px', 'padding-y': '14px', 'padding-x': 32, radius: '14px', bottom: '60px', color: '#f2ebdd', background: '#1d2b3e'});
  assert.match(given, /bottom:60px/);
  assert.match(given, /font-size:46px/);
  assert.match(given, /padding:14px 32px/);
  assert.match(given, /border-radius:14px/);
  assert.match(given, /color:#f2ebdd;background:#1d2b3e/);
  assert.match(draw({size: 'large'}), /font-size:34px/, 'a length that is not one falls back');
  assert.match(draw({}), /color:#ffffff;background:rgba\(12, 14, 18, 0.72\)/);
  assert.match(draw({color: '#111418'}), /color:#111418;background:transparent/, "a motion's own colour keeps its ground");
  const portrait = (caption) => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 1080, height: 1920, tokens: {caption}}}, h(Caption, null, 'Said')));
  assert.match(draw({}), /max-width:1500px/, 'a landscape frame keeps 1500 px');
  assert.match(portrait({'padding-x': 32}), /max-width:888px/, "a portrait frame's caption keeps 64 px from its sides, padding included");
  assert.match(portrait({'max-width': 700}), /max-width:700px/, 'a max-width given is kept');
});

test('a Film with captions draws the line being said over everything, and a Caption draws one line while it is said', () => {
  const at = (t, film) => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => t, useCompositionTime: () => t, fps: 30, width: 1920, height: 1080}}, film));
  const film = (props, ...extra) => h(Film, props,
    h(Scene, {id: 'a', duration: 4}, h(Line, {id: 'l1'}, 'Heat moves'), h(Line, {id: 'l2', text: 'uphill.'}, 'up the hill'), ...extra),
    h(Scene, {id: 'b', duration: 2}));
  assert.match(at(1, film({captions: true})), /z-index:2147483647.*>Heat moves</);
  assert.match(at(3, film({captions: true})), />uphill\.</, 'its text where the caption differs');
  assert.doesNotMatch(at(5, film({captions: true})), /Heat moves|uphill/, 'no line is said in the second scene');
  assert.doesNotMatch(at(1, film({})), /Heat moves/, 'no captions unless the film asks');
  assert.match(at(1, film({captions: true})), /opacity:1/);
  assert.match(at(0.075, film({captions: true})), /opacity:0\.5/, 'it fades in');
  const own = (t) => at(t, film({}, h(Layer, {id: 'own'}, h(Caption, {line: 'l2'}))));
  assert.match(own(3), />uphill\.</);
  assert.doesNotMatch(own(1), /uphill/);
  assert.throws(() => at(1, film({}, h(Caption, {line: 'nope'}))), /the film has no line by that id/);
  assert.throws(() => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 1, height: 1}}, h(Caption, {line: 'l1'}))), /drawn inside a <Film>/);
});

test('a voiced line lasts as long as its speech, after a lead or a hold, and says when it runs past its scene', () => {
  const words = [{text: 'Heat', start: 0, end: 0.4}, {text: 'moves', start: 0.5, end: 0.9}];
  const voice = {l1: {seconds: 1, words}, l2: {seconds: 2, words: []}, l4: {seconds: 3, words: [{text: 'Late', start: 0, end: 2.5}]}};
  const outline = filmOutline([
    h(Scene, {key: 'a', id: 'a', duration: 1}),
    h(Scene, {key: 'b', id: 'b', duration: 6}, h(Line, {id: 'l1'}, 'Heat moves'), h(Line, {id: 'l2'}, 'uphill'), h(Line, {id: 'l3'}, 'Unvoiced')),
    h(Scene, {key: 'c', id: 'c', duration: 2}, h(Line, {id: 'l4'}, 'Late')),
  ], {voice, speaker: 'edge:en-US-AriaNeural'});
  const [l1, l2, l3] = outline.scenes[1].lines;
  // The scene starts at 1: l1 after a 0.4 s lead, l2 after a 0.4 s hold, and l3, unvoiced, shares what is left.
  assert.deepEqual([l1.start, l1.end], [1.4, 2.4]);
  assert.deepEqual(l1.words, [{text: 'Heat', start: 1.4, end: 1.8}, {text: 'moves', start: 1.9, end: 2.3}]);
  assert.deepEqual([l2.start, l2.end, l2.voiced], [2.8, 4.8, true]);
  assert.deepEqual([l3.start, l3.end, l3.voiced, l3.words], [4.8, 7, undefined, undefined]);
  const [l4] = outline.scenes[2].lines;
  assert.deepEqual([l4.start, l4.end, l4.over], [7.4, 9, 1.4], 'cut at its scene\'s end, and how much did not fit');
  assert.deepEqual(l4.words, [{text: 'Late', start: 7.4, end: 9}]);
  assert.equal(outline.voice, 'edge:en-US-AriaNeural');
  assert.throws(() => filmOutline([h(Scene, {key: 'a', id: 'a', duration: 1})], {speaker: 'Aria'}), /a voice is its provider and its name/);
  assert.equal(filmOutline([h(Scene, {key: 'a', id: 'a', duration: 1})], {speaker: 'minimax:Chinese (Mandarin)_News_Anchor'}).voice, 'minimax:Chinese (Mandarin)_News_Anchor', "a provider's name with blanks and brackets");
  assert.throws(() => filmOutline([h(Scene, {key: 'a', id: 'a', duration: 1})], {speaker: 'minimax: Anchor'}), /a voice is its provider and its name/);
  assert.throws(() => filmOutline([h(Scene, {key: 'a', id: 'a', duration: 1}, h(Line, {id: 'x'}, 'X'))], {voice: {x: {seconds: 0}}}), /no length of speech/);
  // Speech is never the author's to fix: it is cut where the next line begins, and the lines it leaves no time are said in none.
  const scene = (voice, ...lines) => filmOutline([h(Scene, {key: 'a', id: 'a', duration: 6}, ...lines.map(([id, props]) => h(Line, {key: id, id, ...props}, id)))], {voice})
    .scenes[0].lines.map(({start, end, over}) => [start, end, over]);
  assert.deepEqual(scene({l0: {seconds: 3}}, ['l0', {}], ['l1', {at: 2}]), [[0.4, 2, 1.4], [2, 6, undefined]]);
  assert.deepEqual(scene({l0: {seconds: 6}}, ['l0', {}], ['l1', {}]), [[0.4, 6, 0.4], [6, 6, undefined]]);
  // What the author wrote is still the author's: a dur that runs into the next line's at.
  assert.throws(() => scene({}, ['l0', {dur: 5}], ['l1', {at: 2}]), /before the line before it ends/);
  // Word times a little off are kept within the speech, and one that ends before it starts is left out.
  const [said] = filmOutline([h(Scene, {key: 'a', id: 'a', duration: 6}, h(Line, {id: 'x', at: 0}, 'X'))],
    {voice: {x: {seconds: 1, words: [{text: 'a', start: -0.1, end: 0.3}, {text: 'b', start: 0.5, end: 0.2}, {text: 'c', start: 0.8, end: 1.5}]}}}).scenes[0].lines;
  assert.deepEqual(said.words, [{text: 'a', start: 0, end: 0.3}, {text: 'c', start: 0.8, end: 1}]);
});

test('useLine says when a line is said in its scene\'s time, and word captions light each word as it is said', () => {
  const voice = {l1: {seconds: 1, words: [{text: 'Heat', start: 0, end: 0.4}, {text: 'moves', start: 0.5, end: 0.9}]}};
  const When = () => {
    const {start, end, words} = useLine('l1');
    return h('i', null, `${start} ${end} ${words.map((w) => w.start).join(',')}`);
  };
  const at = (t, captions) => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => t, useCompositionTime: () => t, fps: 30, width: 1920, height: 1080, voice}},
    h(Film, {captions}, h(Scene, {id: 'a', duration: 2}), h(Scene, {id: 'b', duration: 3}, h(Line, {id: 'l1'}, 'Heat moves'), h(Layer, {id: 'x'}, h(When))))));
  assert.match(at(2.5, false), /<i>0.4 1.4 0.4,0.9<\/i>/, 'in scene b\'s time, which starts at 2');
  const lit = at(2.7, 'words');
  assert.match(lit, /<span style="opacity:1">Heat<\/span><span style="opacity:0.35"> moves<\/span>/);
  assert.match(at(3.0, 'words'), /<span style="opacity:1"> moves<\/span>/);
  assert.match(at(2.7, true), />Heat moves</, 'whole, without words');
  // Chinese, as an engine gives its words one character each: no blank inside it, one beside a spaced word.
  const zh = {l1: {seconds: 1, words: ['热', '向', 'up', '走', '。'].map((text, i) => ({text, start: i * 0.2, end: i * 0.2 + 0.1}))}};
  const said = renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => 2.9, useCompositionTime: () => 2.9, fps: 30, width: 1920, height: 1080, voice: zh}},
    h(Film, {captions: 'words'}, h(Scene, {id: 'a', duration: 2}), h(Scene, {id: 'b', duration: 3}, h(Line, {id: 'l1'}, '热向 up 走。')))));
  assert.equal(said.replace(/<[^>]+>/g, '').match(/热.*。/)?.[0], '热向up走。');
  assert.throws(() => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 1, height: 1}}, h(When))), /a line is read inside a <Film>/);
});

test('a Film draws the scene whose span holds the time, on its own clock, holds the last at the end', () => {
  const Clock = () => h('i', null, String(useTime()));
  const at = (t) => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => t, useCompositionTime: () => t, fps: 30, width: 1920, height: 1080}},
    h(Film, null,
      h(Layer, {id: 'logo', w: 10, h: 10}, h(Clock)),
      h(Scene, {id: 'a', duration: 2}, h(Line, {id: 'l'}, 'Said'), h(Layer, {id: 'x', x: 5}, h(Clock))),
      h(Scene, {id: 'b', duration: 3}, h(Layer, {id: 'y'}, h(Clock))))));
  assert.match(at(1), /data-layer="logo"[^>]*><i>1<\/i>.*data-scene="a".*data-layer="x"[^>]*left:5px[^>]*><i>1<\/i>/);
  assert.doesNotMatch(at(1), /data-scene="b"/);
  assert.match(at(2.5), /data-scene="b".*<i>0.5<\/i>/);
  assert.doesNotMatch(at(2.5), /data-scene="a"/);
  assert.match(at(5), /data-scene="b".*<i>3<\/i>/, 'the last scene holds at the end');
  assert.doesNotMatch(at(1), /Said/, 'a line draws nothing');
  assert.throws(() => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 1, height: 1}}, h(Scene, {id: 'a', duration: 1}))), /only inside a <Film>/);
});

test('a FilmScene draws one scene of its film on the engine\'s clock, the film\'s own layers on the film\'s', () => {
  const Clock = ({id}) => h('i', null, `${id} ${useTime()}`);
  const film = h(Film, null, h(Layer, {id: 'logo'}, h(Clock, {id: 'own'})), h(Scene, {id: 'a', duration: 2}, h(Clock, {id: 'a'})), h(Scene, {id: 'b', duration: 3}, h(Clock, {id: 'b'})));
  const value = {useTime: () => 0.25, useCompositionTime: () => 2.25, fps: 30, width: 1920, height: 1080};
  const html = renderToStaticMarkup(h(MotionRuntimeProvider, {value}, h(FilmScene, {id: 'b'}, film)));
  assert.match(html, /<i>own 2.25<\/i>.*data-scene="b".*<i>b 0.25<\/i>/);
  assert.doesNotMatch(html, /data-scene="a"/);
  assert.throws(() => renderToStaticMarkup(h(MotionRuntimeProvider, {value}, h(FilmScene, {id: 'c'}, film))), /has no scene "c", only "a", "b"/);
});

test('a Film reports its structure to the engine while it is drawn, once for each structure', () => {
  const reports = [];
  const onFilm = (outline) => reports.push(outline.scenes.map((scene) => scene.id).join(' '));
  const film = (ids) => h(Film, null, ...ids.map((id) => h(Scene, {key: id, id, duration: 1})));
  const value = {useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 1920, height: 1080, onFilm};
  renderToStaticMarkup(h(MotionRuntimeProvider, {value}, film(['a', 'b'])));
  assert.deepEqual(reports, ['a b']);
  renderToStaticMarkup(h(MotionRuntimeProvider, {value: {...value, onFilm: undefined}}, film(['a'])));
  assert.deepEqual(reports, ['a b'], 'an engine with no onFilm hears nothing');
  const Twice = () => h(Fragment, null, film(['a', 'b']), film(['c']));
  renderToStaticMarkup(h(MotionRuntimeProvider, {value: {...value, onFilm: (o) => onFilm(o)}}, h(Twice)));
  assert.deepEqual(reports, ['a b', 'a b', 'c'], 'each Film reports its own structure');
});

// ---- assets that load: a still waits for them, a failure names them, and a label loads once ----

/** A promise and the calls that settle it */
const deferred = () => { let resolve, reject; const promise = new Promise((y, n) => { resolve = y; reject = n; }); return {promise, resolve, reject}; };
const engine = (assets) => ({useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 100, height: 100, ...(assets ? {assets} : {})});
const tick = () => new Promise((done) => setTimeout(done, 0));

test('a still waits for what a frame loads, then draws it loaded; while it loads, pending names it', async () => {
  const assets = createAssets();
  const model = deferred();
  let loads = 0;
  const Model = () => h('i', null, useAsset('assets/scene.glb', () => { loads++; return model.promise; }) ?? 'fallback');
  const draw = () => renderToStaticMarkup(h(MotionRuntimeProvider, {value: engine(assets)}, h(Model), h(Model)));
  assert.equal(draw(), '<i>fallback</i><i>fallback</i>');
  assert.deepEqual(assets.pending(), ['assets/scene.glb']);
  const heard = [];
  const stop = assets.subscribe(() => heard.push(assets.pending().length));
  const settled = assets.settle();
  model.resolve('chrome');
  assert.equal(await settled, true, 'it waited');
  assert.equal(await assets.settle(), false, 'nothing left to wait for');
  assert.deepEqual(assets.pending(), []);
  assert.ok(heard.includes(0), 'a listener hears the load end');
  stop();
  assert.equal(draw(), '<i>chrome</i><i>chrome</i>');
  assert.equal(loads, 1, 'two components and three drawings load the label once');
  assert.equal(ASSET_TIMEOUT, 60);
});

test('a label loaded once is not loaded again when its component is shown again', async () => {
  const assets = createAssets();
  let loads = 0;
  const Model = () => h('i', null, useAsset('assets/scene.glb', async () => { loads++; return 'chrome'; }) ?? '');
  const Film = ({shown}) => h(MotionRuntimeProvider, {value: engine(assets)}, shown ? h(Model) : null);
  // each drawing mounts the component anew (as a scrub out of its scene and back does); the registry is the engine root's, which outlives them
  for (const shown of [true, false, true, true]) renderToStaticMarkup(h(Film, {shown}));
  await assets.settle();
  for (const shown of [false, true]) renderToStaticMarkup(h(Film, {shown}));
  assert.equal(loads, 1);
});

test('a load that fails fails the frame, naming its label: settle rejects and the component throws, interactive or still', async () => {
  const assets = createAssets();
  const Model = () => h('i', null, useAsset('assets/missing.glb', () => Promise.reject(new Error('404 Not Found'))) ?? 'fallback');
  const draw = () => renderToStaticMarkup(h(MotionRuntimeProvider, {value: engine(assets)}, h(Model)));
  assert.equal(draw(), '<i>fallback</i>');
  await assert.rejects(assets.settle(), (e) => e.message === 'assets/missing.glb did not load: 404 Not Found' && e.cause.message === '404 Not Found');
  // an interactive player draws again and does not wait: the failure is thrown there too, never drawn over by the fallback
  assert.throws(draw, /assets\/missing\.glb did not load: 404 Not Found/);
  await assert.rejects(assets.settle(), /assets\/missing\.glb did not load/, 'and it stays failed');
  // a load that throws before it returns a promise fails the same way
  const sync = createAssets();
  const Broken = () => useAsset('assets/broken.glb', () => { throw new Error('bad url'); }) ?? null;
  renderToStaticMarkup(h(MotionRuntimeProvider, {value: engine(sync)}, h(Broken)));
  await assert.rejects(sync.settle(), /assets\/broken\.glb did not load: bad url/);
});

test('settle gives up after the seconds the engine gives it, naming what still loads', async () => {
  const assets = createAssets();
  const Model = () => useAsset('assets/slow.glb', () => new Promise(() => {})) ?? null;
  renderToStaticMarkup(h(MotionRuntimeProvider, {value: engine(assets)}, h(Model)));
  await assert.rejects(assets.settle(0.05), /still loading after 0\.05 s: assets\/slow\.glb/);
  assert.throws(() => renderToStaticMarkup(h(MotionRuntimeProvider, {value: engine(assets)}, h(() => useAsset('', async () => 1)))), /the label names the asset/);
});

test('an engine that gives no assets draws as before: the asset loads, once, and nothing waits for it', async () => {
  let loads = 0;
  const Model = () => h('i', null, useAsset('assets/unwaited.glb', async () => { loads++; return 'chrome'; }) ?? 'fallback');
  assert.equal(renderToStaticMarkup(h(MotionRuntimeProvider, {value: engine()}, h(Model))), '<i>fallback</i>');
  await tick();
  assert.equal(renderToStaticMarkup(h(MotionRuntimeProvider, {value: engine()}, h(Model))), '<i>chrome</i>');
  assert.equal(loads, 1);
});

test('a scene with no duration lasts as long as its lines take to say, and its tail; one not voiced yet, about as long as its words', () => {
  const voice = {a1: {seconds: 2}, a2: {seconds: 1.5}, b1: {seconds: 1}};
  const outline = filmOutline([
    h(Scene, {key: 'a', id: 'a'}, h(Line, {id: 'a1'}, 'First'), h(Line, {id: 'a2'}, 'Second')),
    h(Scene, {key: 'b', id: 'b', lead: 1.5, min: 3}, h(Line, {id: 'b1'}, 'Third')),
    h(Scene, {key: 'c', id: 'c'}, h(Line, {id: 'c1'}, 'One two', h(Pause, {s: 0.5}), 'three'), h(Line, {id: 'c2', at: 3}, 'One two three four five sixty.')),
    h(Scene, {key: 'd', id: 'd', duration: 2}, h(Line, {id: 'd1'}, 'Fixed')),
  ], {voice, narration: {lead: 0.5, hold: 0.25}});
  const span = (scene) => [scene.start, scene.duration, scene.fitted];
  const said = (scene) => scene.lines.map(({start, end, estimated}) => [start, end, estimated]);
  // a: 0.5 lead, 2 s, a 0.25 hold, 1.5 s, and the tail (NARRATION's 1 s): 5.25 s.
  assert.deepEqual(span(outline.scenes[0]), [0, 5.25, true]);
  assert.deepEqual(said(outline.scenes[0]), [[0.5, 2.5, undefined], [2.75, 4.25, undefined]]);
  // b: its own 1.5 s lead and 1 s line take 3.5 s with the tail, more than its min.
  assert.deepEqual(span(outline.scenes[1]), [5.25, 3.5, true]);
  assert.deepEqual(said(outline.scenes[1]), [[6.75, 7.75, undefined]]);
  // c, not voiced: 12 characters at 15 a second and its 0.5 s pause; the next line at 3 s, 30 characters in 2 s.
  assert.deepEqual(span(outline.scenes[2]), [8.75, 6, true]);
  assert.deepEqual(said(outline.scenes[2]), [[9.25, 10.55, true], [11.75, 13.75, true]]);
  // A scene that gives its duration keeps it, and its unvoiced lines share it as before.
  assert.deepEqual(span(outline.scenes[3]), [14.75, 2, undefined]);
  assert.deepEqual(said(outline.scenes[3]), [[14.75, 16.75, undefined]]);
  assert.equal(outline.seconds, 16.75);
  // A min holds a short scene; Han is said slower than a spaced script.
  const short = filmOutline([h(Scene, {key: 'a', id: 'a', min: 4}, h(Line, {id: 'x'}, '四季如春'))]);
  assert.deepEqual([short.scenes[0].duration, short.scenes[0].lines[0].end], [4, 1.289]);
  assert.deepEqual(NARRATION, {lead: 0.4, hold: 0.4, tail: 1});
  for (const [bad, message] of [
    [[h(Scene, {key: 'a', id: 'a'})], /needs its duration in seconds \(duration=\{4\}\), or lines/],
    [[h(Scene, {key: 'a', id: 'a', duration: 2, min: 3}, h(Line, {id: 'x'}, 'X'))], /min is for a scene that lasts as long as its lines/],
    [[h(Scene, {key: 'a', id: 'a', tail: -1}, h(Line, {id: 'x'}, 'X'))], /tail is a number of seconds from 0/],
  ]) assert.throws(() => filmOutline(bad), message);
  assert.throws(() => filmOutline([h(Scene, {key: 'a', id: 'a', duration: 1})], {narration: 3}), /narration is its lead, hold and tail/);
});

test('a film says its words as its pronunciation list gives them, whole words, the longest first; a <Say> wins, and the caption keeps them', () => {
  const say = {Qwen: 'Kwen', 'MiniMax M4': 'Mini Max M four', M4: 'M four', '四季': 'si ji'};
  const lines = filmOutline([h(Scene, {key: 'a', id: 'a', duration: 8},
    h(Line, {id: 'l1'}, 'MiniMax M4 beat Qwen, QwenX and M4.'),
    h(Line, {id: 'l2'}, h(Say, {as: 'Q one'}, 'Qwen'), ' and Qwen'),
    h(Line, {id: 'l3', text: 'Qwen'}),
    h(Line, {id: 'l4'}, 'Nothing listed'),
    h(Line, {id: 'l5'}, '四季如春'),
    h(Line, {id: 'l6'}, 'MiniMax ', h('b', null, 'M4'), ' and ', h('b', null, 'Qwen'), 'X'))], {say}).scenes[0].lines;
  assert.deepEqual(lines.map((l) => [l.text, l.speech]), [
    ['MiniMax M4 beat Qwen, QwenX and M4.', [{text: 'Mini Max M four beat Kwen, QwenX and M four.'}]],
    ['Qwen and Qwen', [{text: 'Q one and Kwen'}]],
    ['Qwen', [{text: 'Kwen'}]],
    ['Nothing listed', undefined],
    ['四季如春', [{text: 'si ji如春'}]],
    ['MiniMax M4 and QwenX', [{text: 'Mini Max M four and QwenX'}]],
  ]);
  for (const [bad, message] of [[[], /a list of words and how each is said/], [{Qwen: ' '}, /"Qwen" needs the words it is said as/]]) {
    assert.throws(() => filmOutline([h(Scene, {key: 'a', id: 'a', duration: 1})], {say: bad}), message);
  }
});

test('useScene gives the scene drawn, a fitted one its length, drawn whole or as one scene', () => {
  const Probe = () => { const {id, start, duration} = useScene(); return h('i', null, `${id} ${start} ${duration}`); };
  const film = h(Film, {narration: {lead: 0, tail: 0.5}}, h(Scene, {id: 'a', duration: 2}, h(Probe)), h(Scene, {id: 'b'}, h(Line, {id: 'l', dur: 1}, 'Said'), h(Probe)));
  const at = (t, wrap = (f) => f) => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => t, useCompositionTime: () => t, fps: 30, width: 1920, height: 1080, voice: {l: {seconds: 1}}}}, wrap(film)));
  assert.match(at(1), /<i>a 0 2<\/i>/);
  assert.match(at(2.5), /<i>b 2 1.5<\/i>/);
  assert.match(at(0.2, (f) => h(FilmScene, {id: 'b'}, f)), /<i>b 2 1.5<\/i>/);
  assert.throws(() => renderToStaticMarkup(h(MotionRuntimeProvider, {value: {useTime: () => 0, useCompositionTime: () => 0, fps: 30, width: 1, height: 1}}, h(Probe))), /inside a <Scene> of a <Film>/);
});
