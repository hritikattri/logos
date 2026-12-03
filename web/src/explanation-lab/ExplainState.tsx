import { useState } from 'react';
import Space from './Space';
import { Area, Callout, Figure, Equation, Measure, Range, Tabs } from './shared';
import { describeNormal, n, rectangle } from './math';
export default function ExplainState() {
  const [mode, setMode] = useState<'vector' | 'rectangle'>('vector'),
    [vy, setVy] = useState(1.5),
    [reverse, setReverse] = useState(false),
    [h, setH] = useState(0.2),
    [frozen, setFrozen] = useState(false);
  const v: [number, number, number] = [0.5, vy, 0],
    normal = describeNormal(v, reverse),
    m = rectangle(3, 2, h, frozen ? 0 : 2 * h);
  return (
    <>
      <Tabs
        label="Choose a live model"
        options={[
          { value: 'vector', label: 'A cross product' },
          { value: 'rectangle', label: 'A growing rectangle' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <div className="ex-story-layout">
        <Figure
          title={
            mode === 'vector'
              ? 'The explanation follows this exact state.'
              : 'The pieces and the explanation change together.'
          }
          caption={
            mode === 'vector'
              ? 'Move through zero, reverse the order, and turn the model. The explanation must remain true.'
              : 'The starting rectangle is 3 × 2 cm. Width increases by h; height increases by 2h unless held fixed.'
          }
        >
          <div className="ex-scene">
            {mode === 'vector' ? (
              <Space v={v} plane normal reverse={reverse} />
            ) : (
              <Area dp={h} dq={frozen ? 0 : 2 * h} />
            )}
          </div>
          <div className="ex-controls">
            {mode === 'vector' ? (
              <>
                <Range
                  label="Second input · y component"
                  value={vy}
                  min={-2}
                  max={2}
                  step={0.1}
                  onChange={setVy}
                />
                <div className="ex-action-row">
                  <button onClick={() => setVy(0)}>Make the inputs parallel</button>
                  <button aria-pressed={reverse} onClick={() => setReverse(!reverse)}>
                    Reverse the input order
                  </button>
                </div>
              </>
            ) : (
              <>
                <Range
                  label="Input increase · h"
                  value={h}
                  min={0.02}
                  max={0.5}
                  step={0.01}
                  onChange={setH}
                />
                <button aria-pressed={frozen} onClick={() => setFrozen(!frozen)}>
                  {frozen ? 'Let both sides grow' : 'Hold the height fixed'}
                </button>
              </>
            )}
          </div>
        </Figure>
        <section className="ex-story-copy" aria-live="polite" aria-atomic="true">
          <span className="ex-eyebrow">THIS PICTURE, RIGHT NOW</span>
          {mode === 'vector' ? (
            <>
              <h2>
                {normal.zero
                  ? 'There is no area to point away from.'
                  : `The result points ${normal.orientation} the input plane.`}
              </h2>
              <p>
                {normal.zero
                  ? 'The amber input lies on the same line as the teal input. The parallelogram collapses to a line, so its area is zero. The cross product is the zero vector, which has no direction.'
                  : `The teal input is 2 units along x. The amber input’s signed y component is ${n(vy)}. The spanned area is 2 × |${n(vy)}| = ${n(normal.area)}. The cross product has that length.`}
              </p>
              <Equation
                tex={String.raw`\mathbf{${reverse ? 'v' : 'u'}}\times\mathbf{${reverse ? 'u' : 'v'}}=(0,0,${n(normal.normal[2])})`}
              />
              <Callout>
                {normal.zero
                  ? 'There are many directions perpendicular to this line. The cross product does not pick a unique normal in this collapsed case.'
                  : `The ${vy < 0 ? 'negative' : 'positive'} y component ${reverse ? 'and reversed input order together determine' : 'determines'} the sign of the result. ${reverse ? 'Swapping back would flip it.' : 'Reversing the input order would flip it.'} Its length stays ${n(normal.area)}.`}
              </Callout>
              <Measure label="Area / result length" value={n(normal.area)} />
            </>
          ) : (
            <>
              <h2>
                {frozen ? 'Only the width adds area.' : 'Three pieces account for every addition.'}
              </h2>
              <p>
                {frozen
                  ? `The height remains 2 cm. A width increase of ${n(h)} cm adds a strip of 2 × ${n(h)} = ${n(m.width)} cm². There is no height strip and no corner because the height increase is zero.`
                  : `The width strip adds ${n(m.width, 4)} cm². The height strip adds ${n(m.height, 4)} cm². The corner adds ${n(m.corner, 4)} cm². Together they add ${n(m.added, 4)} cm².`}
              </p>
              <Equation
                tex={String.raw`\frac{\Delta A}{h}=\frac{${n(m.added, 4)}}{${n(h)}}=${n(m.added / h)}\ \mathrm{cm}^2/\mathrm{cm}`}
              />
              <Callout>
                {frozen
                  ? 'That quotient remains 2 as h shrinks: the fixed height multiplies every width increase.'
                  : `At this nudge, the corner contributes ${n(m.corner / h)} cm²/cm to the quotient. That contribution shrinks toward zero as h shrinks; the other contributions remain 2 and 6.`}
              </Callout>
            </>
          )}
        </section>
      </div>
    </>
  );
}
