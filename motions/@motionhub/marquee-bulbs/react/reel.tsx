// Marquee Bulbs' reel: about twenty-two seconds of its components at a brisk pace, for a player. Not a template: read it for how the parts move.
import {useTime} from '@motionhub/runtime';
import {Night} from './parts/night.tsx';
import {Board} from './parts/board.tsx';
import {BulbText, span} from './parts/bulbs.tsx';
import {Billing} from './parts/billing.tsx';
import {Figure} from './parts/figure.tsx';
import {Arrow} from './parts/arrow.tsx';
import {Pair} from './parts/pair.tsx';
import {Close} from './parts/close.tsx';
import {LightsDown} from './parts/lights-down.tsx';

export const reel = {seconds: 22.5, width: 1920, height: 1080};
/**
 * What happens when, for the motion's sound (sound.json): each letter's bulbs pop on as the sweep passes, climbing a D major
 * scale (land); the frame's chase shimmers (move); a word or figure that lands gets a brassy chord (draw); the count ticks
 * up on a marimba (count); the lights go down with a thud (cut); the finale rings with a chime and a cymbal (out).
 */
export const cues = [
  {at: 0.1, role: 'move', dur: 0.8, gain: 0.8},
  {at: 0.43, role: 'land', pitch: 0, gain: 1},
  {at: 0.55, role: 'land', pitch: 2, gain: 0.75},
  {at: 0.67, role: 'land', pitch: 4, gain: 1},
  {at: 0.79, role: 'land', pitch: 7, gain: 0.75},
  {at: 0.92, role: 'land', pitch: 9, gain: 1},
  {at: 1.04, role: 'land', pitch: 12, gain: 0.75},
  {at: 1.16, role: 'land', pitch: 14, gain: 1},
  {at: 1.2, role: 'move', dur: 1.6, gain: 0.6},
  {at: 1.35, role: 'draw', dur: 0.6, gain: 0.8},
  {at: 3.28, role: 'land', pitch: 0, gain: 0.9},
  {at: 3.36, role: 'land', pitch: 2, gain: 0.68},
  {at: 3.43, role: 'land', pitch: 4, gain: 0.9},
  {at: 3.58, role: 'land', pitch: 7, gain: 0.68},
  {at: 3.66, role: 'land', pitch: 9, gain: 0.9},
  {at: 3.73, role: 'land', pitch: 12, gain: 0.68},
  {at: 3.81, role: 'land', pitch: 14, gain: 0.9},
  {at: 3.89, role: 'land', pitch: 16, gain: 0.68},
  {at: 3.96, role: 'land', pitch: 19, gain: 0.9},
  {at: 4.04, role: 'land', pitch: 21, gain: 0.68},
  {at: 4.11, role: 'land', pitch: 24, gain: 0.9},
  {at: 4.25, role: 'draw', dur: 0.8, gain: 1},
  {at: 4.3, role: 'move', dur: 1.4, gain: 0.5},
  {at: 5.85, role: 'cut'},
  {at: 6.55, role: 'count', pitch: 0, gain: 0.8},
  {at: 6.8, role: 'land', pitch: 2, gain: 0.9},
  {at: 6.9, role: 'land', pitch: 4, gain: 0.68},
  {at: 6.9, role: 'move', dur: 0.8, gain: 0.5},
  {at: 7, role: 'land', pitch: 6, gain: 0.9},
  {at: 7.09, role: 'land', pitch: 9, gain: 0.68},
  {at: 7.19, role: 'land', pitch: 11, gain: 0.9},
  {at: 7.29, role: 'land', pitch: 14, gain: 0.68},
  {at: 7.95, role: 'land', pitch: 4, gain: 0.9},
  {at: 8.08, role: 'land', pitch: 6, gain: 0.68},
  {at: 8.22, role: 'land', pitch: 8, gain: 0.9},
  {at: 8.36, role: 'land', pitch: 11, gain: 0.68},
  {at: 8.5, role: 'land', pitch: 13, gain: 0.9},
  {at: 8.85, role: 'move', dur: 0.8, gain: 0.5},
  {at: 9.93, role: 'land', pitch: 5, gain: 1.1},
  {at: 10.05, role: 'land', pitch: 7, gain: 0.83},
  {at: 10.17, role: 'land', pitch: 9, gain: 1.1},
  {at: 10.29, role: 'land', pitch: 12, gain: 0.83},
  {at: 10.42, role: 'land', pitch: 14, gain: 1.1},
  {at: 10.54, role: 'land', pitch: 17, gain: 0.83},
  {at: 10.66, role: 'land', pitch: 19, gain: 1.1},
  {at: 10.85, role: 'draw', dur: 0.9, pitch: 5, gain: 1.2},
  {at: 11.85, role: 'cut'},
  {at: 12.43, role: 'count', pitch: 0, gain: 0.63},
  {at: 12.47, role: 'count', pitch: 2, gain: 0.67},
  {at: 12.51, role: 'count', pitch: 4, gain: 0.7},
  {at: 12.55, role: 'count', pitch: 7, gain: 0.73},
  {at: 12.6, role: 'count', pitch: 9, gain: 0.77},
  {at: 12.65, role: 'count', pitch: 12, gain: 0.8},
  {at: 12.7, role: 'count', pitch: 12, gain: 0.83},
  {at: 12.77, role: 'count', pitch: 14, gain: 0.87},
  {at: 12.84, role: 'count', pitch: 16, gain: 0.9},
  {at: 12.94, role: 'count', pitch: 19, gain: 0.93},
  {at: 13.08, role: 'count', pitch: 21, gain: 0.97},
  {at: 13.6, role: 'count', pitch: 24, gain: 1},
  {at: 13.62, role: 'draw', dur: 0.8, pitch: 7, gain: 1.1},
  {at: 14, role: 'land', pitch: 7, gain: 0.7},
  {at: 14.11, role: 'land', pitch: 9, gain: 0.7},
  {at: 14.21, role: 'land', pitch: 11, gain: 0.7},
  {at: 14.32, role: 'land', pitch: 14, gain: 0.7},
  {at: 14.43, role: 'land', pitch: 16, gain: 0.7},
  {at: 14.54, role: 'land', pitch: 19, gain: 0.7},
  {at: 14.64, role: 'land', pitch: 21, gain: 0.7},
  {at: 14.75, role: 'land', pitch: 23, gain: 0.7},
  {at: 14.8, role: 'move', dur: 1, gain: 0.7},
  {at: 15.95, role: 'cut'},
  {at: 16.52, role: 'land', pitch: -5, gain: 0.8},
  {at: 16.63, role: 'land', pitch: -3, gain: 0.6},
  {at: 16.74, role: 'land', pitch: -1, gain: 0.8},
  {at: 16.85, role: 'land', pitch: 2, gain: 0.6},
  {at: 16.96, role: 'land', pitch: 4, gain: 0.8},
  {at: 17.07, role: 'land', pitch: 7, gain: 0.6},
  {at: 17.34, role: 'land', pitch: 4, gain: 1},
  {at: 17.46, role: 'land', pitch: 6, gain: 0.75},
  {at: 17.59, role: 'land', pitch: 8, gain: 1},
  {at: 17.72, role: 'land', pitch: 11, gain: 0.75},
  {at: 17.85, role: 'land', pitch: 13, gain: 1},
  {at: 18.05, role: 'draw', dur: 0.8, pitch: 4, gain: 1},
  {at: 18.4, role: 'out', pitch: -12, gain: 0.5},
  {at: 18.45, role: 'land', pitch: 2, gain: 0.45},
  {at: 18.6, role: 'land', pitch: -1, gain: 0.45},
  {at: 18.75, role: 'land', pitch: -3, gain: 0.45},
  {at: 18.9, role: 'land', pitch: -5, gain: 0.45},
  {at: 19.65, role: 'cut'},
  {at: 20.25, role: 'count', pitch: -5, gain: 1},
  {at: 20.44, role: 'land', pitch: 0, gain: 0.75},
  {at: 20.5, role: 'land', pitch: 2, gain: 0.75},
  {at: 20.55, role: 'land', pitch: 4, gain: 0.75},
  {at: 20.61, role: 'land', pitch: 7, gain: 0.75},
  {at: 20.66, role: 'land', pitch: 9, gain: 0.75},
  {at: 20.72, role: 'land', pitch: 12, gain: 0.75},
  {at: 20.77, role: 'land', pitch: 14, gain: 0.75},
  {at: 20.83, role: 'land', pitch: 16, gain: 0.75},
  {at: 20.88, role: 'land', pitch: 19, gain: 0.75},
  {at: 20.94, role: 'land', pitch: 21, gain: 0.75},
  {at: 20.99, role: 'land', pitch: 24, gain: 0.75},
  {at: 21.05, role: 'land', pitch: 24, gain: 0.75},
  {at: 21.15, role: 'out', gain: 1.2},
  {at: 21.15, role: 'draw', dur: 1.2, gain: 1},
];

const go = (t: number, a: number, s = 1) => span(t, a, a + s);

const Opening = ({t}: {t: number}) => (
  <><Night spill={go(t, 0.2, 1)} /><Board on={go(t, 0.1, 0.8)} chase={t > 1.2 ? t * 5 : 0} />
    <BulbText text={t < 3.2 ? 'TONIGHT' : 'THE PICTURES'} from={t < 3.2 ? '' : 'TONIGHT'} swap={t < 3.2 ? go(t, 0.3) : go(t, 3.2)} y={480} width={1400} pitch={36} /></>
);
const Showing = ({t}: {t: number}) => (
  <><Night /><Board chase={t * 5} />
    <Billing phrase="Now showing" words={['Comedy', 'Drama', 'Mystery']} step={t < 9.8 ? go(t, 7.8) : 1 + go(t, 9.8)} show={go(t, 6.5, 0.9)} accent={2} y={250} /></>
);
const Speed = ({t}: {t: number}) => (
  <><Night /><Board x={440} width={1040} chase={t * 5} />
    <Figure value={24} count={go(t, 12.4, 1.2)} label="Frames each second" y={430} />
    <Arrow from={[120, 840]} to={[400, 560]} draw={go(t, 14.0, 0.8)} run={t > 14.8 ? (t - 14.8) * 6 : 0} label="Sound film" /></>
);
const Then = ({t}: {t: number}) => (
  <><Night /><Pair items={[{word: 'SILENT', label: 'Until the late 1920s'}, {word: 'SOUND', label: 'From the late 1920s'}]} show={go(t, 16.4, 1.6)} dim={0} dimming={go(t, 18.4, 0.6)} chase={t > 18 ? t * 5 : 0} /></>
);
const End = ({t}: {t: number}) => <><Night /><Close name="The pictures" line="A short history, lit up" show={go(t, 20.2, 1.2)} /></>;

export default function Reel() {
  const t = useTime();
  if (t < 5.8) return <Opening t={t} />;
  if (t < 6.4) return <LightsDown from={<Opening t={t} />} to={<Showing t={t} />} go={go(t, 5.8, 0.6)} />;
  if (t < 11.8) return <Showing t={t} />;
  if (t < 12.4) return <LightsDown from={<Showing t={t} />} to={<Speed t={t} />} go={go(t, 11.8, 0.6)} />;
  if (t < 15.9) return <Speed t={t} />;
  if (t < 16.5) return <LightsDown from={<Speed t={t} />} to={<Then t={t} />} go={go(t, 15.9, 0.6)} />;
  if (t < 19.6) return <Then t={t} />;
  if (t < 20.2) return <LightsDown from={<Then t={t} />} to={<End t={t} />} go={go(t, 19.6, 0.6)} />;
  return <End t={t} />;
}
