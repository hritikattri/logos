import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import Space from './Space';
import { Callout, Figure, Equation, Measure, Range, Tabs } from './shared';
import { describeNormal, n, vector } from './math';
type Topic = 'main' | 'perpendicular' | 'area' | 'order';
export default function Detours() {
  const [topic, setTopic] = useState<Topic>('main'),
    [mainTilt, setMainTilt] = useState(25),
    [angle, setAngle] = useState(25),
    [shear, setShear] = useState(0.5),
    [reverse, setReverse] = useState(false);
  const tilt = topic === 'main' ? mainTilt : topic === 'perpendicular' ? angle : 0,
    v = vector((tilt * Math.PI) / 180, topic === 'area' ? shear : 0.5),
    model = describeNormal(v, topic === 'order' && reverse);
  const normalDotV = 3 * v[2],
    perimeter = 2 * (2 + Math.hypot(...v));
  return (
    <>
      <div className="ex-detour-nav">
        {topic !== 'main' ? (
          <button onClick={() => setTopic('main')}>
            <ArrowLeft size={17} />
            Back to the explanation
          </button>
        ) : (
          <span>Open the question you actually have.</span>
        )}
        <span>
          {topic === 'main'
            ? 'Main explanation'
            : `A closer look · ${topic === 'perpendicular' ? 'perpendicular' : topic === 'area' ? 'area' : 'order'}`}
        </span>
      </div>
      <div className="ex-story-layout">
        <Figure
          title={
            topic === 'perpendicular'
              ? 'A tempting candidate, tested in 3D'
              : topic === 'area'
                ? 'Push the top sideways. Keep its height.'
                : topic === 'order'
                  ? 'Same plane. Same area. Opposite normal.'
                  : 'The cross product carries area and orientation.'
          }
          caption={
            topic === 'perpendicular'
              ? 'Lavender is the candidate vertical arrow. Pink is the true normal, perpendicular to both inputs.'
              : 'Teal is u, amber is v, pink is the result. Drag to turn the model.'
          }
        >
          <div className="ex-scene">
            <Space
              v={v}
              normal
              plane
              reverse={topic === 'order' && reverse}
              candidate={topic === 'perpendicular' ? [0, 0, 3] : undefined}
            />
          </div>
          <div className="ex-controls">
            {topic === 'main' && (
              <Range
                label="Main diagram · plane tilt"
                value={mainTilt}
                min={0}
                max={65}
                step={1}
                onChange={setMainTilt}
              />
            )}{' '}
            {topic === 'perpendicular' && (
              <Range
                label="Tilt the second input"
                value={angle}
                min={0}
                max={65}
                step={1}
                onChange={setAngle}
              />
            )}{' '}
            {topic === 'area' && (
              <Range
                label="Sideways shear · v’s x component"
                value={shear}
                min={-1.5}
                max={2}
                step={0.1}
                onChange={setShear}
              />
            )}{' '}
            {topic === 'order' && (
              <Tabs
                label="Input order"
                value={reverse ? 'vu' : 'uv'}
                options={[
                  { value: 'uv', label: 'u × v' },
                  { value: 'vu', label: 'v × u' },
                ]}
                onChange={(o) => setReverse(o === 'vu')}
              />
            )}
          </div>
        </Figure>
        <section className="ex-story-copy">
          <h2>
            {topic === 'main'
              ? 'Two facts, packed into one arrow.'
              : topic === 'perpendicular'
                ? 'Why must it be perpendicular to both inputs?'
                : topic === 'area'
                  ? 'Why area, rather than the perimeter?'
                  : 'Why does swapping the inputs flip the arrow?'}
          </h2>
          {topic === 'main' ? (
            <>
              <p>
                The length of the pink arrow equals the parallelogram’s area. Its direction is
                perpendicular to the input plane; the order of the inputs chooses one of the two
                sides.
              </p>
              <div className="ex-question-list">
                <button onClick={() => setTopic('perpendicular')}>
                  “Perpendicular to one arrow isn’t enough?”
                  <span>Test a plausible wrong answer.</span>
                </button>
                <button onClick={() => setTopic('area')}>
                  “How can an arrow measure an area?”
                  <span>Separate area from boundary length.</span>
                </button>
                <button onClick={() => setTopic('order')}>
                  “Why does the order matter?”<span>Keep everything except the order fixed.</span>
                </button>
              </div>
              <Callout>
                Your main diagram stays at {mainTilt}° while you take a detour. Returning brings you
                back to that same picture.
              </Callout>
            </>
          ) : topic === 'perpendicular' ? (
            <>
              <p>
                The vertical lavender arrow is perpendicular to the teal input, which lies along the
                x axis. But tilt the amber input upward: it now points partly along lavender.
              </p>
              <div className="ex-measures">
                <Measure label="Candidate · u" value="0" detail="Always perpendicular to u." />
                <Measure
                  label="Candidate · v"
                  value={n(normalDotV, 3)}
                  detail={
                    angle === 0
                      ? 'Zero here: it also fits v in this flat position.'
                      : 'Nonzero: it is not perpendicular to v.'
                  }
                />
              </div>
              <Callout>
                {angle === 0
                  ? 'At zero tilt, lavender and pink agree. Increase the tilt to expose the missing condition.'
                  : 'A normal to a plane must be perpendicular to both independent directions in that plane. The pink arrow turns with the plane; lavender stays vertical.'}
              </Callout>
              <p className="ex-muted">
                The dot product is zero for perpendicular vectors. These two numerical checks test
                the candidate against each input.
              </p>
            </>
          ) : topic === 'area' ? (
            <>
              <p>
                Slide the top edge sideways. The base stays 2 and the perpendicular height stays
                1.5. The area stays 3, even though the slanted side and perimeter change.
              </p>
              <div className="ex-measures">
                <Measure label="Area · stays fixed" value="3" />
                <Measure label="Perimeter · can change" value={n(perimeter, 3)} />
              </div>
              <Equation tex="A=\text{base}\times\text{height}=2\times1.5=3" />
              <Callout>
                The pink arrow keeps length 3. It tracks the area spanned by the inputs; it does not
                measure the distance around the edges.
              </Callout>
            </>
          ) : (
            <>
              <p>
                Point your right-hand fingers along the first input and curl toward the second
                through the smaller angle. Your thumb selects a side of the plane. Reversing the
                order reverses that orientation.
              </p>
              <Equation
                tex={String.raw`\mathbf{${reverse ? 'v' : 'u'}}\times\mathbf{${reverse ? 'u' : 'v'}}=(${model.normal.map((x) => n(x)).join(',')})`}
              />
              <Callout>
                The length remains 3. The result points {reverse ? 'below' : 'above'} the plane.
                Both directions are perpendicular; the order chooses between them.
              </Callout>
            </>
          )}
        </section>
      </div>
    </>
  );
}
