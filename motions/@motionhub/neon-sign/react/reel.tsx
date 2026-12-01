// Neon Sign's reel: five signs on one wall, switched on and off, for a player. Not a template: read it for how the parts move.
import {useTime} from '@motionhub/runtime';
import {Wall} from './parts/wall.tsx';
import {Mark, SHAPES} from './parts/mark.tsx';
import {NeonWord, Tubes} from './parts/tube.tsx';
import {Digits} from './parts/digits.tsx';
import {Label} from './parts/label.tsx';
import {Switch} from './parts/switch.tsx';
import {Last} from './parts/last.tsx';

export const reel = {seconds: 24.5, width: 1920, height: 1080};
/**
 * What happens when, for the motion's sound (sound.json): each tube strikes with a pitched buzz (land) and stutters (move),
 * so a word lights as a short phrase; a lit sign hums (draw); the year's digits ring (count); the wall switch clacks (cut);
 * lines going dark flicker out (out). Times follow the tubes' own lighting (light() in parts/tube.tsx).
 */
export const cues = [
  {at: 0.4, role: 'draw', dur: 3.5, gain: 0.5},
  {at: 0.5, role: 'land', pitch: -5, gain: 1.1},
  {at: 0.65, role: 'move', pitch: -5, gain: 0.66},
  {at: 0.76, role: 'land', pitch: 2, gain: 1.1},
  {at: 0.91, role: 'move', pitch: 2, gain: 0.66},
  {at: 0.99, role: 'move', pitch: 2, gain: 0.35},
  {at: 1.43, role: 'land', pitch: 0, gain: 1},
  {at: 1.51, role: 'land', pitch: 3, gain: 1},
  {at: 1.57, role: 'move', pitch: 0, gain: 0.6},
  {at: 1.64, role: 'land', pitch: 5, gain: 0.75},
  {at: 1.7, role: 'land', pitch: 7, gain: 0.75},
  {at: 1.8, role: 'land', pitch: 10, gain: 0.75},
  {at: 1.94, role: 'move', pitch: 10, gain: 0.6},
  {at: 4.07, role: 'cut'},
  {at: 4.79, role: 'land', pitch: 0, gain: 1.2},
  {at: 4.8, role: 'draw', dur: 4.4, gain: 0.5},
  {at: 4.94, role: 'land', pitch: 3, gain: 0.9},
  {at: 4.99, role: 'move', pitch: 0, gain: 0.72},
  {at: 5.14, role: 'land', pitch: 5, gain: 1.2},
  {at: 5.24, role: 'move', pitch: 3, gain: 0.42},
  {at: 5.36, role: 'land', pitch: 7, gain: 0.9},
  {at: 5.56, role: 'move', pitch: 7, gain: 0.72},
  {at: 6.24, role: 'land', pitch: 7, gain: 0.8},
  {at: 6.4, role: 'land', pitch: 10, gain: 0.6},
  {at: 6.44, role: 'move', pitch: 7, gain: 0.48},
  {at: 6.49, role: 'land', pitch: 12, gain: 0.8},
  {at: 6.63, role: 'land', pitch: 14, gain: 0.6},
  {at: 6.8, role: 'land', pitch: 17, gain: 0.8},
  {at: 7, role: 'move', pitch: 17, gain: 0.48},
  {at: 9.32, role: 'cut'},
  {at: 10.01, role: 'count', pitch: 0, gain: 1},
  {at: 10.05, role: 'draw', dur: 3.4, gain: 0.5},
  {at: 10.2, role: 'move', pitch: 0, gain: 0.6},
  {at: 10.24, role: 'count', pitch: 5, gain: 0.75},
  {at: 10.29, role: 'move', pitch: 0, gain: 0.35},
  {at: 10.4, role: 'count', pitch: 10, gain: 1},
  {at: 10.52, role: 'count', pitch: 15, gain: 0.75},
  {at: 10.71, role: 'move', pitch: 15, gain: 0.6},
  {at: 10.8, role: 'move', pitch: 15, gain: 0.35},
  {at: 10.99, role: 'land', pitch: 12, gain: 0.6},
  {at: 11.04, role: 'land', pitch: 15, gain: 0.45},
  {at: 11.1, role: 'move', pitch: 12, gain: 0.36},
  {at: 11.11, role: 'land', pitch: 17, gain: 0.6},
  {at: 11.21, role: 'land', pitch: 19, gain: 0.45},
  {at: 11.27, role: 'land', pitch: 22, gain: 0.6},
  {at: 11.37, role: 'move', pitch: 22, gain: 0.36},
  {at: 13.67, role: 'cut'},
  {at: 14.45, role: 'draw', dur: 4.1, gain: 0.5},
  {at: 14.51, role: 'land', pitch: -7, gain: 1.1},
  {at: 14.63, role: 'move', pitch: -7, gain: 0.66},
  {at: 14.74, role: 'land', pitch: 0, gain: 1.1},
  {at: 14.86, role: 'move', pitch: 0, gain: 0.66},
  {at: 14.87, role: 'land', pitch: 3, gain: 0.83},
  {at: 14.92, role: 'move', pitch: 0, gain: 0.39},
  {at: 14.96, role: 'land', pitch: 5, gain: 1.1},
  {at: 15.05, role: 'move', pitch: 3, gain: 0.39},
  {at: 15.06, role: 'land', pitch: 7, gain: 0.83},
  {at: 15.14, role: 'move', pitch: 5, gain: 0.39},
  {at: 15.14, role: 'land', pitch: 5, gain: 0.7},
  {at: 15.18, role: 'move', pitch: 7, gain: 0.66},
  {at: 15.21, role: 'land', pitch: 8, gain: 0.7},
  {at: 15.25, role: 'move', pitch: 5, gain: 0.42},
  {at: 15.27, role: 'land', pitch: 10, gain: 0.52},
  {at: 15.35, role: 'land', pitch: 12, gain: 0.52},
  {at: 15.42, role: 'land', pitch: 15, gain: 0.7},
  {at: 15.52, role: 'move', pitch: 15, gain: 0.42},
  {at: 15.58, role: 'land', pitch: 7, gain: 1},
  {at: 15.66, role: 'move', pitch: 7, gain: 0.6},
  {at: 15.7, role: 'move', pitch: 7, gain: 0.35},
  {at: 15.86, role: 'land', pitch: 10, gain: 1},
  {at: 16.06, role: 'move', pitch: 10, gain: 0.6},
  {at: 18.67, role: 'cut'},
  {at: 19.41, role: 'land', pitch: 0, gain: 0.9},
  {at: 19.45, role: 'draw', dur: 3.2, gain: 0.5},
  {at: 19.46, role: 'land', pitch: 3, gain: 0.9},
  {at: 19.49, role: 'move', pitch: 0, gain: 0.54},
  {at: 19.53, role: 'land', pitch: 5, gain: 0.68},
  {at: 19.58, role: 'land', pitch: 7, gain: 0.68},
  {at: 19.62, role: 'land', pitch: 10, gain: 0.68},
  {at: 19.7, role: 'move', pitch: 10, gain: 0.54},
  {at: 19.88, role: 'land', pitch: 5, gain: 0.9},
  {at: 19.95, role: 'move', pitch: 5, gain: 0.54},
  {at: 19.96, role: 'land', pitch: 8, gain: 0.9},
  {at: 19.97, role: 'land', pitch: 10, gain: 0.68},
  {at: 20.07, role: 'land', pitch: 12, gain: 0.68},
  {at: 20.1, role: 'land', pitch: 15, gain: 0.9},
  {at: 20.18, role: 'move', pitch: 15, gain: 0.54},
  {at: 20.36, role: 'land', pitch: 12, gain: 1.2},
  {at: 20.41, role: 'land', pitch: 15, gain: 0.9},
  {at: 20.43, role: 'move', pitch: 12, gain: 0.72},
  {at: 20.49, role: 'land', pitch: 17, gain: 1.2},
  {at: 20.57, role: 'land', pitch: 19, gain: 0.9},
  {at: 20.65, role: 'move', pitch: 19, gain: 0.72},
  {at: 20.68, role: 'move', pitch: 19, gain: 0.42},
  {at: 21.6, role: 'out', pitch: 0, gain: 0.7},
  {at: 21.9, role: 'out', pitch: -5, gain: 1},
  {at: 22.35, role: 'out', pitch: -2, gain: 0.7},
  {at: 22.65, role: 'out', pitch: -7, gain: 1},
  {at: 23.3, role: 'count', pitch: 12, gain: 1.2},
];

const span = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));

const Sting = ({t}: {t: number}) => (
  <><Wall light="pink" lit={span(t, 0.4, 2.0)} at={[960, 420]} />
    <Mark shapes={['ring', 'moon']} colors={['pink', 'cyan']} name="after hours" at={[960, 340]} scale={1.9} on={span(t, 0.4, 2.2)} /></>
);
const Gas = ({t}: {t: number}) => (
  <><Wall light="pink" lit={span(t, 4.75, 6)} at={[960, 450]} />
    <NeonWord text="Neon" at={[960, 520]} size={330} color="pink" on={span(t, 4.75, 5.95)} />
    <NeonWord text="a gas that glows" at={[960, 760]} size={96} color="cyan" face="block" on={span(t, 6.2, 7.4)} /></>
);
const Found = ({t}: {t: number}) => (
  <><Wall light="amber" lit={span(t, 10.0, 11.2)} at={[960, 480]} />
    <Digits value="1898" label="found in London" at={[960, 600]} on={span(t, 10.0, 11.6)} /></>
);
const Colour = ({t}: {t: number}) => (
  <><Wall light="red" lit={span(t, 14.4, 16.6)} at={[1200, 480]} />
    <Label word="Neon" note="glows red-orange" at={[640, 470]} on={span(t, 14.4, 16.0)} />
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <Tubes paths={[SHAPES.wave]} color="red" on={span(t, 15.7, 16.9)} width={10} seed="reel:wave" transform="translate(1530 470) scale(1.7)" />
    </svg></>
);
const Paris = ({t}: {t: number}) => (
  <><Wall light="amber" lit={span(t, 19.4, 20.8)} at={[960, 620]} />
    <Last lines={[{text: 'first shown', color: 'white', face: 'block'}, {text: 'in Paris', color: 'pink'}, {text: '1910', color: 'amber', face: 'block'}]}
      keep={2} y={290} on={span(t, 19.4, 20.8)} off={span(t, 21.6, 23.1)} /></>
);

export default function Reel() {
  const t = useTime();
  if (t < 4.0) return <Sting t={t} />;
  if (t < 4.7) return <Switch from={<Sting t={t} />} to={<Gas t={t} />} p={span(t, 4.0, 4.7)} />;
  if (t < 9.25) return <Gas t={t} />;
  if (t < 9.95) return <Switch from={<Gas t={t} />} to={<Found t={t} />} p={span(t, 9.25, 9.95)} />;
  if (t < 13.6) return <Found t={t} />;
  if (t < 14.3) return <Switch from={<Found t={t} />} to={<Colour t={t} />} p={span(t, 13.6, 14.3)} />;
  if (t < 18.6) return <Colour t={t} />;
  if (t < 19.3) return <Switch from={<Colour t={t} />} to={<Paris t={t} />} p={span(t, 18.6, 19.3)} />;
  return <Paris t={t} />;
}
