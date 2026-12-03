import { lazy, Suspense, useState } from 'react';
import { Callout, Curve, Dot, Figure, Equation, Measure, Plot, Range, Tabs, Line } from './shared';
import { hill, hillSlope, n } from './math';
const Space = lazy(() => import('./Space'));
export default function Hillside() {
  const [axis, setAxis] = useState<'east' | 'north'>('east'),
    [walk, setWalk] = useState(0),
    [notation, setNotation] = useState(false),
    x = axis === 'east' ? walk : 0,
    y = axis === 'north' ? walk : 0,
    height = hill(x, y),
    slope = hillSlope(x, y, axis),
    gain = height - 100,
    profile = (d: number) => (axis === 'east' ? hill(d, 0) : hill(0, d));
  const bounds = { x: [0, 6] as [number, number], y: [99, 106] as [number, number] };
  return (
    <>
      <div className="ex-situation">
        <span className="ex-eyebrow">
          YOUR STARTING POINT · A TRAIL JUNCTION, 100 METRES ABOVE SEA LEVEL.
        </span>
        <p>
          Walk east, then return and walk north. Keep track of the distance you cover and the height
          you gain.
        </p>
      </div>
      <div className="ex-story-layout">
        <Figure
          title="Walk on this landscape"
          caption="The marked paths start at the same junction. “Stand here” moves the camera to eye level at your position."
        >
          <div className="ex-scene">
            <Suspense fallback={<p className="ex-loading">Preparing the hillside…</p>}>
              <Space kind="hill" walk={walk} axis={axis} />
            </Suspense>
          </div>
          <div className="ex-controls">
            <Tabs
              label="Walking direction"
              options={[
                { value: 'east', label: 'Walk east' },
                { value: 'north', label: 'Return and walk north' },
              ]}
              value={axis}
              onChange={(v) => {
                setAxis(v);
                setWalk(0);
              }}
            />
            <Range
              label="Distance from the junction · m"
              value={walk}
              min={0}
              max={6}
              step={0.1}
              onChange={setWalk}
            />
            <button className="ex-primary" onClick={() => setWalk((w) => Math.min(6, w + 1))}>
              Take a one-metre step
            </button>
          </div>
        </Figure>
        <section className="ex-story-copy">
          <span className="ex-eyebrow">YOUR WALK, IN MEASUREMENTS</span>
          <h2>
            {walk === 0 ? 'At the start, choose a direction.' : `You walked ${n(walk)} m ${axis}.`}
          </h2>
          <p>
            {walk === 0
              ? 'A slope is about the height change along a particular direction. The same hill can be steep in one direction and gentle in another.'
              : `Your height changed from 100 m to ${n(height)} m. You gained ${n(gain)} metres over ${n(walk)} horizontal metres.`}
          </p>
          <div className="ex-measures">
            <Measure
              label="Average slope over the whole walk"
              value={walk > 0 ? n(gain / walk) : '—'}
              unit={walk > 0 ? 'm / m' : undefined}
            />
            <Measure label="Slope here, along your path" value={n(slope)} unit="m / m" />
          </div>
          <Plot
            bounds={bounds}
            label="Height along the selected walking path"
            xLabel="distance · m"
            yLabel="height · m"
          >
            <Curve fn={profile} bounds={bounds} />
            <Line
              a={[Math.max(0, walk - 0.8), height + slope * (Math.max(0, walk - 0.8) - walk)]}
              b={[Math.min(6, walk + 0.8), height + slope * (Math.min(6, walk + 0.8) - walk)]}
              bounds={bounds}
              color="#426c9b"
              dashed
              width={3}
            />
            <Dot at={[walk, height]} bounds={bounds} />
          </Plot>
          <p className="ex-muted">
            Teal: height along the path. Blue dashed segment: the slope right where you stand.
          </p>
          <Callout>
            {axis === 'east'
              ? walk > 0
                ? `Your whole walk averages ${n(gain / walk)} metres of climb per horizontal metre. Right here, a very short step climbs at a rate of ${n(slope)}. These differ because the east path gets steeper as you go.`
                : 'The east path starts at a slope of 0.6 metres of height per horizontal metre. Take a step: the average across your walk and the slope at your current position need not be the same.'
              : 'The north path from this junction climbs at a constant rate of 0.3 metres for each horizontal metre. Here the average over the walk and the slope at your position agree. The east coordinate stays fixed at zero.'}
          </Callout>
          <button
            className="ex-primary"
            aria-pressed={notation}
            onClick={() => setNotation(!notation)}
          >
            {notation
              ? 'Return to the walking description'
              : 'Attach mathematical names to the walk'}
          </button>
        </section>
      </div>
      {notation && (
        <section className="ex-translation ex-reading">
          <div>
            <h2>You have just measured a partial slope.</h2>
            <p>
              Call the east coordinate x and the north coordinate y. Height is H(x,y). Walking east
              keeps y fixed; walking north keeps x fixed. “Partial derivative” is the name for
              either of these direction-specific rates.
            </p>
            <p>
              The height model is a smooth example, not measurements of an actual landscape.
              Coordinates and height are in metres.
            </p>
          </div>
          <div>
            <Equation tex={String.raw`H(x,y)=100+0.6x+0.3y+0.05x^2-0.04xy`} />
            <Equation
              tex={
                axis === 'east'
                  ? String.raw`\frac{\partial H}{\partial x}=0.6+0.1x-0.04y=${n(slope)}`
                  : String.raw`\frac{\partial H}{\partial y}=0.3-0.04x=${n(slope)}`
              }
            />
            <Callout>
              {axis === 'east'
                ? '“Change height as east position changes, holding north position fixed.”'
                : '“Change height as north position changes, holding east position fixed.”'}
            </Callout>
          </div>
        </section>
      )}
    </>
  );
}
