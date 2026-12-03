import { useState } from 'react';
import {
  Area,
  AreaReadouts,
  Callout,
  Figure,
  Legend,
  Equation,
  Measure,
  Range,
  Steps,
} from './shared';
import { n, product } from './math';
import type { Piece } from './math';
const titles = [
  'The original',
  'Move both sides',
  'Count the strips',
  'Find the corner',
  'Change per nudge',
  'Approach a rate',
];
export default function WorkedExample() {
  const [step, setStep] = useState(0),
    [h, setH] = useState(0.2),
    [active, setActive] = useState<Piece | null>(null),
    m = product(h),
    reveal = [0, 3, 2, 3, 3, 3][step];
  const heading = [
    'Begin with a 3-by-2 rectangle.',
    'One input changes two dimensions.',
    'The two strips are not the whole addition.',
    'The corner belongs in the count.',
    'How much change for each unit of input?',
    'The finite quotient approaches 8.',
  ][step];
  const copy = [
    `The original area is 3 × 2 = 6 cm². Keep this rectangle in view: every next step will modify this same example.`,
    `Increase the shared input by ${n(h)} cm. The width increases by ${n(h)} cm; the height increases twice as much, by ${n(2 * h)} cm. The dashed boundary marks the new rectangle.`,
    `The teal strip adds ${n(m.width)} cm² and the amber strip adds ${n(m.height)} cm². But the upper-right corner is still unfilled. Those strips alone are not the exact area change.`,
    `The remaining corner measures ${n(h)} cm by ${n(2 * h)} cm. Its area is ${n(m.corner, 4)} cm². Adding it gives the exact total increase of ${n(m.added, 4)} cm².`,
    `Divide that added area by the input increase, ${n(h)} cm. The quotient is ${n(m.added / h)} cm² per cm. The original 6 cm² is excluded because we are measuring a change.`,
    `Shrink h while keeping the starting rectangle fixed. The two strip contributions per unit of h stay at 2 and 6. The corner contributes 2h, which gets smaller. The quotient approaches 8.`,
  ][step];
  return (
    <>
      <div className="ex-story-layout">
        <Figure
          title="One rectangle, carried through every step"
          caption={
            step === 2
              ? 'The empty corner is intentional: these two strips have not yet accounted for it.'
              : 'Centimetres label lengths; square centimetres label areas. The corner detail has its own scale.'
          }
        >
          <div className="ex-scene">
            <Area dp={h} dq={2 * h} reveal={reveal} active={active} onSelect={setActive} />
          </div>
          <Legend active={active} onSelect={setActive} />
          {step >= 1 && (
            <div className="ex-controls">
              <Range
                label="Shared input increase · h"
                value={h}
                min={0.02}
                max={0.5}
                step={0.01}
                onChange={setH}
              />
            </div>
          )}
        </Figure>
        <section className="ex-story-copy">
          <span className="ex-eyebrow">EXAMPLE / {step + 1} OF 6</span>
          <h2>{heading}</h2>
          <p>{copy}</p>
          {step === 0 ? (
            <Equation tex="A=3\times2=6\ \mathrm{cm}^2" />
          ) : step < 4 ? (
            <AreaReadouts h={h} />
          ) : (
            <>
              <Equation tex={String.raw`\frac{\Delta A}{h}=\frac{2h+6h+2h^2}{h}=8+2h`} />
              <div className="ex-measures">
                <Measure label="Finite quotient" value={n(m.added / h)} unit="cm²/cm" />
                <Measure label="Limiting rate" value="8" unit="cm²/cm" />
              </div>
            </>
          )}
          {step === 2 && (
            <button className="ex-primary" onClick={() => setStep(3)}>
              Account for the missing corner
            </button>
          )}
          {step >= 3 && (
            <Callout>
              The dimensions come from p(x) = x + 2 cm and q(x) = 2x, starting at x = 1 cm.
              Increasing x by h changes the sides by h and 2h.
            </Callout>
          )}
          {step === 5 && <Equation tex={String.raw`\lim_{h\to0}\frac{\Delta A}{h}=8`} />}
        </section>
      </div>
      <Steps titles={titles} step={step} onChange={setStep} />
    </>
  );
}
