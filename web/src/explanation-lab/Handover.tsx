import { useRef, useState } from 'react';
import { Area, AreaReadouts, Callout, Figure, Legend, Measure, Tabs } from './shared';
import { close, n, numeric, rectangle } from './math';
import type { Piece } from './math';
type Mode = 'show' | 'finish' | 'build';
export default function Handover() {
  const [mode, setMode] = useState<Mode>('show'),
    [corner, setCorner] = useState(''),
    [answers, setAnswers] = useState({ width: '', height: '', corner: '' }),
    [checked, setChecked] = useState(false),
    [hint, setHint] = useState(false),
    [active, setActive] = useState<Piece | null>(null);
  const fields = useRef<Record<string, HTMLInputElement | null>>({}),
    independent = mode === 'build',
    m = independent ? rectangle(4, 3, 0.1, 0.2) : rectangle(3, 2, 0.2, 0.4),
    ids = ['width', 'height', 'corner'] as const;
  const allCorrect = ids.every((id) => close(answers[id], m[id])),
    anyBlank = ids.some((id) => numeric(answers[id]) === null);
  function changeMode(v: Mode) {
    setMode(v);
    setChecked(false);
    setHint(false);
    setActive(null);
  }
  return (
    <>
      <Tabs
        label="Amount of support"
        options={[
          { value: 'show', label: '1 · Watch a complete example' },
          { value: 'finish', label: '2 · Finish one piece' },
          { value: 'build', label: '3 · Try a nearby example' },
        ]}
        value={mode}
        onChange={changeMode}
      />
      <div className="ex-story-layout">
        <Figure
          title={
            independent
              ? 'Your turn · 4 × 3 cm, growing by 0.1 and 0.2 cm'
              : 'Shared example · 3 × 2 cm, growing by 0.2 and 0.4 cm'
          }
          caption="Click a coloured region to connect a calculation to its area. Side lengths use the same scale."
        >
          <div className="ex-scene">
            <Area
              p={m.p}
              q={m.q}
              dp={m.dp}
              dq={m.dq}
              active={active}
              onSelect={(id) => {
                setActive(id);
                fields.current[id]?.focus();
              }}
            />
          </div>
          <Legend active={active} onSelect={setActive} />
          {mode === 'show' && <AreaReadouts h={0.2} />}
        </Figure>
        <section className="ex-story-copy">
          <span className="ex-eyebrow">SUPPORT FADES · HELP STAYS AVAILABLE</span>
          <h2>
            {mode === 'show'
              ? 'First, follow a complete calculation.'
              : mode === 'finish'
                ? 'You already have the strips. Finish the corner.'
                : 'Same idea. Different dimensions. Your calculation.'}
          </h2>
          {mode === 'show' ? (
            <>
              <p>
                The width strip uses the old height: 2 × 0.2 = 0.4 cm². The height strip uses the
                old width: 3 × 0.4 = 1.2 cm². The remaining corner uses both increases: 0.2 × 0.4 =
                0.08 cm².
              </p>
              <Measure label="Exact added area · all three pieces" value="1.68" unit="cm²" />
              <button className="ex-primary" onClick={() => changeMode('finish')}>
                Let me finish the corner
              </button>
            </>
          ) : mode === 'finish' ? (
            <>
              <p>
                The two strips add 0.4 + 1.2 = 1.6 cm². The corner is 0.2 cm wide and 0.4 cm tall.
                How much area remains?
              </p>
              <label className="ex-answer">
                Corner area · cm²
                <input
                  ref={(el) => {
                    fields.current.corner = el;
                  }}
                  inputMode="decimal"
                  value={corner}
                  onChange={(e) => {
                    setCorner(e.target.value);
                    setChecked(false);
                  }}
                  placeholder="Your calculation"
                />
              </label>
              <div className="ex-action-row">
                <button className="ex-primary" onClick={() => setChecked(true)}>
                  Check this piece
                </button>
                <button onClick={() => setHint(!hint)} aria-expanded={hint}>
                  Show a hint
                </button>
              </div>
              {hint && (
                <Callout>
                  Area is width × height. Multiply the two increases: 0.2 × 0.4. Neither original
                  side length belongs to this small piece.
                </Callout>
              )}
              {checked && (
                <Callout kind={close(corner, m.corner) ? 'success' : 'warning'}>
                  {close(corner, m.corner)
                    ? 'Yes: 0.08 cm² completes the rectangle. The total increase is 1.68 cm².'
                    : numeric(corner) === null
                      ? 'Enter a numerical area first.'
                      : 'Use both new lengths. The corner is smaller than either strip: 0.2 × 0.4 = 0.08 cm².'}
                </Callout>
              )}
            </>
          ) : (
            <>
              <p>
                The old width is 4 cm and the old height is 3 cm. Add 0.1 cm to the width and 0.2 cm
                to the height. Account for all three new pieces.
              </p>
              <div className="ex-answer-grid">
                {ids.map((id, i) => (
                  <label className="ex-answer" key={id}>
                    <span>
                      <i style={{ background: ['#287f75', '#a66424', '#b74775'][i] }} />
                      {['Width strip', 'Height strip', 'Corner'][i]} · cm²
                    </span>
                    <input
                      ref={(el) => {
                        fields.current[id] = el;
                      }}
                      inputMode="decimal"
                      aria-label={`${['Width strip', 'Height strip', 'Corner'][i]} · cm²`}
                      aria-describedby={
                        checked && !close(answers[id], m[id]) ? `ex-handover-${id}-help` : undefined
                      }
                      value={answers[id]}
                      onChange={(e) => {
                        setAnswers({ ...answers, [id]: e.target.value });
                        setChecked(false);
                      }}
                      aria-invalid={checked && !close(answers[id], m[id])}
                      placeholder="Area"
                    />
                    {checked && !close(answers[id], m[id]) && (
                      <small id={`ex-handover-${id}-help`}>
                        {
                          [
                            'Use the old height and the added width.',
                            'Use the old width and the added height.',
                            'Use the two added lengths.',
                          ][i]
                        }
                      </small>
                    )}
                  </label>
                ))}
              </div>
              <div className="ex-action-row">
                <button className="ex-primary" onClick={() => setChecked(true)}>
                  Check my construction
                </button>
                <button onClick={() => setHint(!hint)} aria-expanded={hint}>
                  Show the dimensions to multiply
                </button>
              </div>
              {hint && (
                <Callout>
                  Width strip: 3 × 0.1. Height strip: 4 × 0.2. Corner: 0.1 × 0.2. Each pair measures
                  the sides of one piece.
                </Callout>
              )}
              {checked && (
                <Callout kind={allCorrect ? 'success' : 'warning'}>
                  {allCorrect
                    ? `Your pieces add to ${n(m.added)} cm²: ${n(m.width)} + ${n(m.height)} + ${n(m.corner)}. The new total area is ${n(m.total)} cm², including the original 12.`
                    : anyBlank
                      ? 'Fill in each of the three areas so the whole addition is accounted for.'
                      : 'Some pieces need another look. Select a region in the diagram and match its two dimensions to the multiplication.'}
                </Callout>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
