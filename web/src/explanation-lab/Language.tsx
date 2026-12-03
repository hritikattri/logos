import { useState } from 'react';
import { Area, Callout, Figure, Equation, Measure, Steps, Tabs } from './shared';
import { n, product } from './math';
import type { Piece } from './math';
const titles = [
  'Say what changed',
  'Name the measurements',
  'Ask “per how much?”',
  'Replace numbers',
  'Let the nudge shrink',
];
export default function Language() {
  const [step, setStep] = useState(0),
    [active, setActive] = useState<Piece | null>(null),
    [numerator, setNumerator] = useState<'added' | 'total'>('added');
  const m = product(0.1),
    bad = numerator === 'total';
  return (
    <>
      <div className="ex-story-layout">
        <Figure
          title="Read a sentence. Touch the part it describes."
          caption="One input increase of 0.1 cm makes the width grow 0.1 cm and the height grow 0.2 cm."
        >
          <div className="ex-scene">
            <Area active={active} onSelect={setActive} />
          </div>
          <div className="ex-word-pieces">
            {(['width', 'height', 'corner'] as const).map((id, i) => (
              <button
                key={id}
                aria-pressed={active === id}
                onClick={() => setActive(active === id ? null : id)}
              >
                {['The new width strip', 'The new height strip', 'The new corner'][i]}
              </button>
            ))}
          </div>
        </Figure>
        <section className="ex-story-copy">
          <span className="ex-eyebrow">WORDS BECOME SYMBOLS / {step + 1} OF 5</span>
          <h2>
            {
              [
                'First, say it in ordinary words.',
                'Give each phrase a measurement.',
                'A rate needs two changes.',
                'The letters keep track of the same pieces.',
                'A derivative names the limiting rate.',
              ][step]
            }
          </h2>
          {step === 0 && (
            <>
              <p>
                The added area is the width strip, plus the height strip, plus the corner. Click
                those phrases to find each piece in the rectangle.
              </p>
              <Callout>
                “Added” matters: the original 6 cm² is already there. We are counting what changed.
              </Callout>
            </>
          )}
          {step === 1 && (
            <>
              <p>
                The width strip is 2 × 0.1. The height strip is 3 × 0.2. The corner is 0.1 × 0.2.
                Each multiplication gives an area.
              </p>
              <Equation
                tex={String.raw`\underbrace{0.2}_{\text{width strip}}+\underbrace{0.6}_{\text{height strip}}+\underbrace{0.02}_{\text{corner}}=0.82\ \mathrm{cm}^2`}
              />
            </>
          )}
          {step >= 2 && (
            <>
              <p>
                {step === 2
                  ? '“Area change per input change” asks how much new area we get for each centimetre added to the shared input. That is a division.'
                  : step === 3
                    ? 'Call the input increase h. The side lengths start at 3 and 2; they increase by h and 2h. The three area pieces become 2h, 6h, and 2h².'
                    : 'As h approaches zero, 8 + 2h approaches 8. We never divide by zero. We ask what the quotient approaches for smaller nonzero nudges.'}
              </p>
              {step === 2 ? (
                <>
                  <Tabs
                    label="What should the numerator count?"
                    options={[
                      { value: 'added', label: 'Added area' },
                      { value: 'total', label: 'New total area' },
                    ]}
                    value={numerator}
                    onChange={setNumerator}
                  />
                  <Equation
                    tex={String.raw`\frac{\text{${bad ? 'new total area' : 'added area'}}}{\text{input increase}}=\frac{${bad ? '6.82' : '0.82'}}{0.1}=${bad ? '68.2' : '8.2'}`}
                  />
                  <Callout kind={bad ? 'warning' : ''}>
                    {bad
                      ? 'This is not an area-change rate. It counts the old 6 cm² again. As the input nudge shrinks, that old area divided by the nudge grows without bound. Switch back to added area.'
                      : 'The units are cm²/cm: new area for each centimetre of input increase.'}
                  </Callout>
                </>
              ) : (
                <>
                  <Equation
                    tex={String.raw`\frac{\overbrace{2h+6h+2h^2}^{\text{added area}}}{\underbrace{h}_{\text{input increase}}}=8+2h`}
                  />
                  <p className="ex-muted">
                    The symbol ΔA means “change in area.” So ΔA/h is a compact name for this same
                    division.
                  </p>
                  {step === 4 && (
                    <>
                      <Equation
                        tex={String.raw`\lim_{h\to0}\frac{\Delta A}{h}=8\ \mathrm{cm}^2/\mathrm{cm}`}
                      />
                      <Callout>
                        Read it aloud: “As the input increase approaches zero, the area change per
                        input change approaches eight.”
                      </Callout>
                    </>
                  )}
                </>
              )}
            </>
          )}
          {step < 2 && <Measure label="Added area" value={n(m.added)} unit="cm²" />}
        </section>
      </div>
      <Steps titles={titles} step={step} onChange={setStep} />
    </>
  );
}
