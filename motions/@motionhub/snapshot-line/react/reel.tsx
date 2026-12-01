// Snapshot Line's reel: about twenty-two seconds of its components at a brisk pace, for a player. Not a template: read it for how the parts move.
import {Sequence, useTime} from '@motionhub/runtime';
import {Wall} from './parts/wall.tsx';
import {Title} from './parts/title.tsx';
import {Line} from './parts/line.tsx';
import {Pair} from './parts/pair.tsx';
import {Fill} from './parts/fill.tsx';
import {Pull} from './parts/pull.tsx';
import {span} from './parts/print.tsx';

export const reel = {seconds: 26.3, width: 1920, height: 1080};
/**
 * What happens when, for the motion's sound (sound.json): the string is pulled with a ratchet of pegs (move) and a woody
 * tick for each peg going by (land, high), a print stops with a clip (land); its swing rings soft marimba notes at each
 * turn (count), a little phrase per print; it develops as a rising swell (out) and its caption is written (draw); a shutter
 * click marks a page turn and the red ring (cut).
 */
export const cues = [
  {at: 0.25, role: 'move', dur: 0.5, gain: 0.6},
  {at: 0.62, role: 'land', pitch: 0, gain: 1.1},
  {at: 0.92, role: 'out', dur: 1.1, pitch: 0, gain: 0.8},
  {at: 0.95, role: 'count', pitch: 7, gain: 0.8},
  {at: 1.19, role: 'draw', dur: 0.8},
  {at: 1.3, role: 'count', pitch: 4, gain: 0.6000000000000001},
  {at: 1.62, role: 'count', pitch: 2, gain: 0.4},
  {at: 3.3, role: 'cut'},
  {at: 3.3, role: 'move', dur: 0.7, gain: 0.9},
  {at: 4, role: 'move', dur: 1.1, pitch: 0, gain: 1},
  {at: 4.3, role: 'land', pitch: 12, gain: 0.4},
  {at: 4.5, role: 'land', pitch: 14, gain: 0.4},
  {at: 4.7, role: 'land', pitch: 16, gain: 0.4},
  {at: 4.81, role: 'count', pitch: 0, gain: 0.9},
  {at: 5.1, role: 'land', pitch: 0, gain: 1},
  {at: 5.1, role: 'out', dur: 1.2, pitch: 0, gain: 0.75},
  {at: 5.34, role: 'count', pitch: 4, gain: 0.6},
  {at: 5.7, role: 'draw', dur: 0.8, gain: 0.9},
  {at: 5.86, role: 'count', pitch: 9, gain: 0.35},
  {at: 6.6, role: 'move', dur: 1.1, pitch: 1, gain: 1},
  {at: 6.9, role: 'land', pitch: 12, gain: 0.4},
  {at: 7.2, role: 'land', pitch: 14, gain: 0.4},
  {at: 7.41, role: 'count', pitch: 2, gain: 0.9},
  {at: 7.7, role: 'land', pitch: 2, gain: 1},
  {at: 7.7, role: 'out', dur: 1.2, pitch: 2, gain: 0.75},
  {at: 7.94, role: 'count', pitch: 7, gain: 0.6},
  {at: 8.3, role: 'draw', dur: 0.8, gain: 0.9},
  {at: 8.46, role: 'count', pitch: 12, gain: 0.35},
  {at: 9.2, role: 'move', dur: 1.1, pitch: 2, gain: 1},
  {at: 9.5, role: 'land', pitch: 12, gain: 0.4},
  {at: 9.8, role: 'land', pitch: 14, gain: 0.4},
  {at: 10.01, role: 'count', pitch: 4, gain: 0.9},
  {at: 10.3, role: 'land', pitch: 4, gain: 1},
  {at: 10.3, role: 'out', dur: 1.2, pitch: 4, gain: 0.75},
  {at: 10.54, role: 'count', pitch: 9, gain: 0.6},
  {at: 10.9, role: 'draw', dur: 0.8, gain: 0.9},
  {at: 11.06, role: 'count', pitch: 14, gain: 0.35},
  {at: 11.5, role: 'cut', gain: 0.7},
  {at: 11.55, role: 'draw', dur: 0.5, gain: 0.9},
  {at: 11.8, role: 'move', dur: 1.1, pitch: 3, gain: 1},
  {at: 12.1, role: 'land', pitch: 12, gain: 0.4},
  {at: 12.4, role: 'land', pitch: 14, gain: 0.4},
  {at: 12.61, role: 'count', pitch: 7, gain: 0.9},
  {at: 12.9, role: 'land', pitch: 7, gain: 1},
  {at: 12.9, role: 'out', dur: 1.2, pitch: 7, gain: 0.75},
  {at: 13.14, role: 'count', pitch: 12, gain: 0.6},
  {at: 13.5, role: 'draw', dur: 0.8, gain: 0.9},
  {at: 13.66, role: 'count', pitch: 16, gain: 0.35},
  {at: 14.4, role: 'move', dur: 1.1, pitch: 4, gain: 1},
  {at: 14.7, role: 'land', pitch: 12, gain: 0.4},
  {at: 15, role: 'land', pitch: 14, gain: 0.4},
  {at: 15.21, role: 'count', pitch: 9, gain: 0.9},
  {at: 15.5, role: 'land', pitch: 9, gain: 1},
  {at: 15.5, role: 'out', dur: 1.2, pitch: 9, gain: 0.75},
  {at: 15.74, role: 'count', pitch: 14, gain: 0.6},
  {at: 16.1, role: 'draw', dur: 0.8, gain: 0.9},
  {at: 16.26, role: 'count', pitch: 0, gain: 0.35},
  {at: 18.4, role: 'cut'},
  {at: 18.4, role: 'move', dur: 0.7, gain: 0.9},
  {at: 19.02, role: 'land', pitch: 4, gain: 1},
  {at: 19.05, role: 'out', dur: 0.7, pitch: 4, gain: 0.7},
  {at: 19.5, role: 'draw', dur: 0.5},
  {at: 19.8, role: 'count', pitch: 9, gain: 0.9},
  {at: 20.02, role: 'land', pitch: 7, gain: 1},
  {at: 20.05, role: 'out', dur: 0.7, pitch: 7, gain: 0.7},
  {at: 20.5, role: 'draw', dur: 0.5},
  {at: 20.8, role: 'count', pitch: 12, gain: 0.9},
  {at: 21.4, role: 'cut', gain: 0.8},
  {at: 21.4, role: 'draw', dur: 0.5, gain: 1},
  {at: 22.8, role: 'cut'},
  {at: 22.8, role: 'move', dur: 0.7, gain: 0.9},
  {at: 23.6, role: 'move', dur: 1.4, pitch: -2, gain: 0.8},
  {at: 23.6, role: 'out', dur: 1.4, pitch: 0, gain: 1},
  {at: 24.7, role: 'draw', dur: 1},
  {at: 25, role: 'count', pitch: 12, gain: 1},
  {at: 25.2, role: 'count', pitch: 16, gain: 1},
  {at: 25.45, role: 'count', pitch: 19, gain: 1},
];

const STAGES = [
  {picture: 'sun', caption: 'sun warms the sea', tag: '1'},
  {picture: 'cloud', caption: 'vapour rises, cools', tag: '2'},
  {picture: 'rain', caption: 'it falls as rain', tag: '3'},
  {picture: 'mountain', caption: 'or snow on peaks', tag: '4'},
  {picture: 'wave', caption: 'rivers run back', tag: '5'},
];

const Opening = ({t}: {t: number}) => <><Wall /><Title title="Where rain comes from" sub="in five snapshots" picture="rain" show={span(t, 0.2, 2.0)} /></>;
// the line runs on its own clock from 3.3 s: prints come in from the right, then the string is pulled one print at a time
const Stages = () => (
  <><Wall /><Line items={STAGES} moves={[{at: 0, to: -1.3}, {at: 0.7, to: 0}, {at: 3.3, to: 1}, {at: 5.9, to: 2}, {at: 8.5, to: 3}, {at: 11.1, to: 4}]} y={230} size={400} gap={540} mark={2} /></>
);
const Shares = ({t}: {t: number}) => (
  <><Wall /><Pair items={[{picture: 'wave', caption: 'salt water', tag: 'about 97%'}, {picture: 'mountain', caption: 'fresh water', tag: 'about 3%'}]}
    show={span(t, 19.0, 21.0)} mark={1} ring={span(t, 21.4, 21.9)} /></>
);
const End = ({t}: {t: number}) => <><Wall /><Fill picture="rain" caption="and round it goes" grow={span(t, 23.6, 25.0)} write={span(t, 24.7, 25.7)} /></>;

export default function Reel() {
  const t = useTime();
  const stages = <Sequence from={3.3}><Stages /></Sequence>;
  if (t < 3.3) return <Opening t={t} />;
  if (t < 4.0) return <Pull from={<Opening t={t} />} to={stages} go={span(t, 3.3, 4.0)} />;
  if (t < 18.4) return stages;
  if (t < 19.1) return <Pull from={stages} to={<Shares t={t} />} go={span(t, 18.4, 19.1)} />;
  if (t < 22.8) return <Shares t={t} />;
  if (t < 23.5) return <Pull from={<Shares t={t} />} to={<End t={t} />} go={span(t, 22.8, 23.5)} />;
  return <End t={t} />;
}
