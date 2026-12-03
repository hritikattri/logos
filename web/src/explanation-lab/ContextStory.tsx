import { lazy, Suspense, useState } from 'react';
import { Callout, Figure, Equation, Measure, Range, Steps, Tabs } from './shared';
import { cross, n, u, vector } from './math';
const Space = lazy(() => import('./Space'));
export const storyTitles = [
  'One arrow',
  'Two directions',
  'A shared plane',
  'Close the shape',
  'Measure area',
  'Shear it',
  'Tilt it',
  'A normal',
  'Two normals',
  'Choose an order',
  'Scale it',
  'The cross product',
];
export default function ContextStory() {
  const [step, setStep] = useState(0),
    [height, setHeight] = useState(1.5),
    [shear, setShear] = useState(0.5),
    [tilt, setTilt] = useState(0),
    [reverse, setReverse] = useState(false),
    v = vector(step >= 6 ? (tilt * Math.PI) / 180 : 0, shear, height),
    normal = cross(u, v).map((x) => (reverse ? -x : x)),
    area = 2 * height;
  const frames = [
    [
      'What does one arrow tell us?',
      'An arrow gives a direction and an amount. This teal arrow starts at the white point and extends two units to the right. We will call it u.',
      'Find the starting point and the arrowhead. Turning the camera changes your view, not the arrow.',
    ],
    [
      'What can two arrows tell us together?',
      'Start a second arrow at the same point. Call it v. Now we have two directions to work with. Change the orange arrow’s height and watch what moves.',
      'Both arrows start at the same place. They are not being added yet.',
    ],
    [
      'Which directions belong to their plane?',
      'Imagine a flat sheet containing both arrows. You could move anywhere on that sheet by combining motion along u and along v. The surrounding grid is only a reference.',
      'Turn the model and locate the flat sheet the two arrows share.',
    ],
    [
      'Can those two directions enclose a shape?',
      'Copy the path of u to the end of v, and the path of v to the end of u. The four edges close a parallelogram. Its two adjacent sides are our original arrows.',
      'The translucent shape is the parallelogram. Its area will be the quantity we measure.',
    ],
    [
      'How much area did we enclose?',
      `The base is 2 units. Its perpendicular height is ${n(height)} units. Base times height gives ${n(area)} square units. The small tiles help account for that area.`,
      `The four-by-three tile pattern at height 1.5 contains twelve quarter-unit squares. At other heights, the tiles stretch with the shape.`,
    ],
    [
      'Does leaning a side change this area?',
      `Slide the orange arrow sideways while keeping its height ${n(height)}. The parallelogram leans, but its base and perpendicular height remain the same. Its area stays ${n(area)}.`,
      `Change only the sideways lean. The orange side’s length changes, while the area stays fixed.`,
    ],
    [
      'How can we remember which way the plane faces?',
      `An area number tells us how much surface there is. It does not tell us how that surface sits in space. Tilt the whole parallelogram: its area stays ${n(area)}, while its facing direction changes.`,
      'The tilt is a rigid rotation about the teal arrow. Keep the viewpoint still and move the tilt control.',
    ],
    [
      'What direction points out of the plane?',
      'The pink arrow is perpendicular to the plane. That means it makes a right angle with both input arrows. A perpendicular direction to a surface is called a normal.',
      'The pink arrow’s length encodes the parallelogram’s area. It is not a third side of the shape.',
    ],
    [
      'Is that perpendicular direction unique?',
      'A plane has two opposite perpendicular directions. Both are equally perpendicular. Flip the pink arrow to see the other one. Geometry alone has not chosen between them.',
      'The area remains positive when the normal flips. Direction and magnitude are separate pieces of information.',
    ],
    [
      'How do we choose between those two directions?',
      'The cross product uses the order of its inputs to choose a direction. Reverse u × v to v × u and the result reverses. The usual convention is the right-hand rule.',
      'The input arrows and their area stay fixed. Only their order, and therefore the chosen normal, changes.',
    ],
    [
      'How much should the normal represent?',
      `Increase the orange arrow’s height. That increases the enclosed area. The pink arrow changes length with it: its magnitude is now ${n(area)}. Changing only sideways lean still has no effect.`,
      'The result carries both the perpendicular direction and the amount of area.',
    ],
    [
      'Now the equation has a picture behind it.',
      'The cross product returns the normal with this area as its magnitude and this input order as its direction. The symbols below name the exact arrows you have been moving.',
      'The × here creates a vector. Its length measures area; it is not ordinary multiplication of two lengths.',
    ],
  ];
  const f = frames[step];
  return (
    <>
      <div className="ex-story-layout">
        <Figure
          title={step < 3 ? 'Start with the arrows' : 'Keep the same two arrows'}
          caption={
            step >= 7
              ? 'Pink: the area represented by a perpendicular arrow. Drag to inspect its relation to the plane.'
              : step === 0
                ? 'The white point is the start. The teal arrow is u.'
                : 'The white point is the common starting point. Teal is u; orange is v.'
          }
        >
          <div className="ex-scene">
            <Suspense fallback={<p className="ex-loading">Preparing the spatial picture…</p>}>
              <Space
                v={v}
                showV={step >= 1}
                plane={step >= 3}
                sheet={step === 2}
                normal={step >= 7}
                tiles={step === 4}
                reverse={reverse}
              />
            </Suspense>
          </div>
        </Figure>
        <section className="ex-story-copy">
          <span className="ex-eyebrow">FRAME {String(step + 1).padStart(2, '0')} / 12</span>
          <h2>{f[0]}</h2>
          <p>{f[1]}</p>
          <Callout>{f[2]}</Callout>
          {step >= 1 && (
            <div className="ex-controls">
              {(step < 6 || step === 10) && (
                <Range
                  label="Perpendicular height"
                  value={height}
                  min={0.6}
                  max={2}
                  step={0.05}
                  onChange={setHeight}
                />
              )}{' '}
              {step >= 5 && step < 11 && (
                <Range
                  label="Sideways lean"
                  value={shear}
                  min={0}
                  max={1.3}
                  step={0.05}
                  onChange={setShear}
                />
              )}{' '}
              {step >= 6 && (
                <Range
                  label="Tilt the plane · degrees"
                  value={tilt}
                  min={0}
                  max={65}
                  step={1}
                  onChange={setTilt}
                />
              )}{' '}
              {step >= 8 && (
                <Tabs
                  label="Order of the input arrows"
                  options={[
                    { value: 'forward', label: 'u × v' },
                    { value: 'reverse', label: 'v × u' },
                  ]}
                  value={reverse ? 'reverse' : 'forward'}
                  onChange={(v) => setReverse(v === 'reverse')}
                />
              )}
            </div>
          )}
          {step >= 4 && (
            <div className="ex-measures">
              <Measure label="Parallelogram area" value={n(area)} unit="square units" />
              {step >= 7 && <Measure label="Normal’s magnitude" value={n(Math.hypot(...normal))} />}
            </div>
          )}
          {step === 11 && (
            <>
              <Equation
                tex={String.raw`\mathbf u=(2,0,0),\quad \mathbf v\approx(${n(v[0])},${n(v[1])},${n(v[2])})`}
              />
              <Equation
                tex={String.raw`${reverse ? String.raw`\mathbf v\times\mathbf u` : String.raw`\mathbf u\times\mathbf v`}\approx(0,${n(normal[1])},${n(normal[2])})`}
              />
            </>
          )}
          {step === 11 && <p className="ex-muted">Displayed coordinates are rounded.</p>}
          <button className="ex-text-button" onClick={() => setStep(step === 11 ? 0 : 11)}>
            {step === 11 ? 'Return to the first idea' : 'Jump to the complete picture'}
          </button>
        </section>
      </div>
      <Steps titles={storyTitles} step={step} onChange={setStep} />
      <details className="ex-overview">
        <summary>Read the twelve-frame outline</summary>
        <ol>
          {frames.map((f, i) => (
            <li key={f[0]}>
              <button onClick={() => setStep(i)}>{f[0]}</button>
              <p>{f[1]}</p>
            </li>
          ))}
        </ol>
      </details>
    </>
  );
}
