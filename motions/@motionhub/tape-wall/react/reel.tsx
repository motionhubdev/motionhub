// Tape Wall's reel: about twenty seconds of its components at a brisk pace, for a player. Not a template: read it for how the parts move.
import {useTime} from '@motionhub/runtime';
import {Wall} from './parts/wall.tsx';
import {Strip, markerWidth} from './parts/strip.tsx';
import {TapeLine} from './parts/link.tsx';
import {Note} from './parts/note.tsx';
import {Title} from './parts/title.tsx';
import {Steps} from './parts/steps.tsx';
import {NewSheet} from './parts/sheet.tsx';

export const reel = {seconds: 22, width: 1920, height: 1080};
/**
 * What happens when, for the motion's sound (sound.json): tape ripped off the roll (cut) and pressed down (land), the marker
 * squeaking word by word (draw, pitched so a line has a contour), a tape link run out (move), a tack pushed in (count), a
 * sheet slapped over the wall (out)
 */
export const cues = [
  {at: 0.3, role: 'cut', dur: 0.32}, {at: 0.62, role: 'land', gain: 0.9}, {at: 0.65, role: 'draw', dur: 0.24}, {at: 0.95, role: 'draw', dur: 0.24, pitch: 3},
  {at: 1.22, role: 'cut', dur: 0.32}, {at: 1.54, role: 'land', gain: 0.9}, {at: 1.57, role: 'draw', dur: 0.16, pitch: -2}, {at: 1.77, role: 'draw', dur: 0.16, pitch: 5},
  {at: 1.97, role: 'draw', dur: 0.16, pitch: 2}, {at: 2.19, role: 'move', dur: 0.4}, {at: 4.8, role: 'out', dur: 0.5, gain: 1.1}, {at: 5.3, role: 'land', gain: 0.7},
  {at: 5.42, role: 'land', pitch: 2, gain: 0.7}, {at: 5.55, role: 'land', pitch: 4, gain: 0.7}, {at: 5.67, role: 'land', pitch: 7, gain: 0.7}, {at: 5.9, role: 'cut', dur: 0.3},
  {at: 6.2, role: 'land', gain: 0.9}, {at: 6.23, role: 'draw', dur: 0.22, pitch: 7}, {at: 6.51, role: 'draw', dur: 0.22, pitch: -3}, {at: 6.8, role: 'move', dur: 0.45},
  {at: 7.2, role: 'cut', dur: 0.3}, {at: 7.5, role: 'land', gain: 0.9}, {at: 7.53, role: 'draw', dur: 0.15, pitch: 4}, {at: 7.71, role: 'draw', dur: 0.15},
  {at: 7.9, role: 'draw', dur: 0.15, pitch: 3}, {at: 8.2, role: 'move', dur: 0.4}, {at: 8.6, role: 'cut', dur: 0.3}, {at: 8.9, role: 'land', gain: 0.9},
  {at: 8.93, role: 'draw', dur: 0.15, pitch: -2}, {at: 9.11, role: 'draw', dur: 0.15, pitch: 5}, {at: 9.3, role: 'draw', dur: 0.15, pitch: 2}, {at: 9.99, role: 'count', gain: 1.1},
  {at: 10.0, role: 'draw', dur: 0.2, pitch: 7, gain: 0.6}, {at: 10.23, role: 'draw', dur: 0.2, pitch: 5, gain: 0.6}, {at: 10.47, role: 'draw', dur: 0.2, pitch: 9, gain: 0.6}, {at: 11.0, role: 'move', dur: 0.5},
  {at: 11.0, role: 'count', pitch: -5, gain: 0.5}, {at: 11.4, role: 'cut', dur: 0.3}, {at: 11.7, role: 'land', gain: 0.9}, {at: 11.73, role: 'draw', dur: 0.15, pitch: 7},
  {at: 11.91, role: 'draw', dur: 0.15, pitch: -3}, {at: 12.1, role: 'draw', dur: 0.15, pitch: 4}, {at: 13.2, role: 'out', dur: 0.5, gain: 1.1}, {at: 13.7, role: 'land', gain: 0.7},
  {at: 13.82, role: 'land', pitch: 2, gain: 0.7}, {at: 13.95, role: 'land', pitch: 4, gain: 0.7}, {at: 14.07, role: 'land', pitch: 7, gain: 0.7}, {at: 14.1, role: 'cut', dur: 0.2, pitch: 3, gain: 0.7},
  {at: 14.3, role: 'land', gain: 0.8}, {at: 14.32, role: 'cut', dur: 0.2}, {at: 14.52, role: 'land', gain: 0.9},
  {at: 14.55, role: 'draw', dur: 0.12}, {at: 14.68, role: 'draw', dur: 0.12, pitch: 3}, {at: 14.8, role: 'draw', dur: 0.12, pitch: -2}, {at: 15.0, role: 'cut', dur: 0.2, pitch: 3, gain: 0.7},
  {at: 15.2, role: 'land', pitch: 2, gain: 0.8}, {at: 15.22, role: 'cut', dur: 0.2}, {at: 15.42, role: 'land', gain: 0.9},
  {at: 15.45, role: 'draw', dur: 0.12, pitch: 5}, {at: 15.58, role: 'draw', dur: 0.12, pitch: 2}, {at: 15.7, role: 'draw', dur: 0.12, pitch: 7}, {at: 15.9, role: 'cut', dur: 0.2, pitch: 3, gain: 0.7},
  {at: 16.1, role: 'land', pitch: 4, gain: 0.8}, {at: 16.12, role: 'cut', dur: 0.2}, {at: 16.32, role: 'land', gain: 0.9},
  {at: 16.36, role: 'draw', dur: 0.12, pitch: -3}, {at: 16.48, role: 'draw', dur: 0.12, pitch: 4}, {at: 16.6, role: 'draw', dur: 0.12}, {at: 16.8, role: 'cut', dur: 0.2, pitch: 3, gain: 0.7},
  {at: 17.0, role: 'land', pitch: 6, gain: 0.8}, {at: 17.03, role: 'cut', dur: 0.2}, {at: 17.23, role: 'land', gain: 0.9},
  {at: 17.26, role: 'draw', dur: 0.12, pitch: 3}, {at: 17.38, role: 'draw', dur: 0.12, pitch: -2}, {at: 17.5, role: 'draw', dur: 0.12, pitch: 5}, {at: 19.2, role: 'out', dur: 0.5, gain: 1.1},
  {at: 19.7, role: 'land', gain: 0.7}, {at: 19.8, role: 'land', pitch: 4, gain: 0.7}, {at: 19.9, role: 'land', pitch: 7, gain: 0.7}, {at: 19.9, role: 'cut', dur: 0.22},
  {at: 20.0, role: 'land', pitch: 12, gain: 0.7}, {at: 20.12, role: 'land', gain: 0.9}, {at: 20.15, role: 'draw', dur: 0.17, pitch: 2}, {at: 20.36, role: 'draw', dur: 0.17, pitch: 7},
  {at: 20.54, role: 'cut', dur: 0.22}, {at: 20.76, role: 'land', gain: 0.9}, {at: 20.79, role: 'draw', dur: 0.17, pitch: -3}, {at: 21.0, role: 'draw', dur: 0.17, pitch: 4},
  {at: 21.21, role: 'move', dur: 0.3}, {at: 21.5, role: 'count', pitch: 7, gain: 0.9},
];

const span = (t: number, a: number, d: number) => Math.max(0, Math.min(1, (t - a) / d));
const edge = (text: string, x: number, side: 1 | -1) => x + side * (markerWidth(text, 60) + 78) / 2;

const Ask = ({t}: {t: number}) => <><Wall label="Light and air" /><Title lines={['Why is', 'the sky blue?']} show={span(t, 0.3, 2.3)} /></>;

function Map({t}: {t: number}) {
  const q = span(t, 11.0, 0.6) * 0.6;
  return (
    <>
      <Wall label="Light and air" corners={span(t, 5.3, 0.5)} />
      <Strip text="Sunlight" at={[400, 320]} angle={-3} show={span(t, 5.9, 0.85)} quiet={q} />
      <TapeLine from={[edge('Sunlight', 400, 1) + 14, 322]} to={[edge('Air molecules', 1260, -1) - 18, 318]} draw={span(t, 6.8, 0.45)} />
      <Strip text="Air molecules" at={[1260, 320]} angle={2} show={span(t, 7.2, 0.85)} quiet={q} />
      <TapeLine from={[1260, 372]} to={[1260, 510]} draw={span(t, 8.2, 0.4)} />
      <Strip text="Blue scatters most" at={[1260, 570]} angle={-1.5} show={span(t, 8.6, 0.85)} />
      <Note lines={['Shorter waves', 'bounce around', 'more']} at={[470, 600]} width={480} angle={-4} show={span(t, 9.6, 1.1)} />
      <TapeLine from={[1250, 622]} to={[1250, 772]} tone="key" width={16} draw={span(t, 11.0, 0.5)} />
      <Strip text="The sky looks blue" at={[1240, 850]} angle={1} show={span(t, 11.4, 0.85)} />
    </>
  );
}

const Sunset = ({t}: {t: number}) => (
  <><Wall label="At sunset" corners={span(t, 13.7, 0.5)} />
    <Steps items={['Sun sits low', 'Light crosses more air', 'Blue scatters away', 'Reds and oranges remain']} shown={Math.max(0, (t - 14.1) / 0.9)} x={300} y={290} gap={165} /></>
);
const Close = ({t}: {t: number}) => <><Wall label="Light and air" corners={span(t, 19.7, 0.4)} /><Title lines={['Look up', 'tonight']} show={span(t, 19.9, 1.6)} /></>;

export default function Reel() {
  const t = useTime();
  if (t < 4.8) return <Ask t={t} />;
  if (t < 5.3) return <NewSheet from={<Ask t={t} />} to={<Map t={t} />} drop={span(t, 4.8, 0.5)} />;
  if (t < 13.2) return <Map t={t} />;
  if (t < 13.7) return <NewSheet from={<Map t={t} />} to={<Sunset t={t} />} drop={span(t, 13.2, 0.5)} />;
  if (t < 19.2) return <Sunset t={t} />;
  if (t < 19.7) return <NewSheet from={<Sunset t={t} />} to={<Close t={t} />} drop={span(t, 19.2, 0.5)} />;
  return <Close t={t} />;
}
