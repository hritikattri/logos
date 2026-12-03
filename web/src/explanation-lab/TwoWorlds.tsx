import { useState } from 'react';
import { Area, Callout, Figure, Equation, Measure, Range } from './shared';
import { n, rectangle } from './math';
export default function TwoWorlds() {
  const [h, setH] = useState(0.2),
    [k, setK] = useState(2),
    [highlight, setHighlight] = useState(false);
  const left = rectangle(3, 2, h, 0),
    right = rectangle(3, 2, h, k * h);
  return (
    <>
      <div className="ex-reading ex-intro">
        <h2>What changes when the second side is allowed to grow?</h2>
        <p>
          Both rectangles start at 3 × 2 cm. Both get exactly the same width increase. Only the rule
          for the height differs.
        </p>
      </div>
      <div className="ex-two-worlds">
        <Figure title="A · The height stays at 2 cm" caption="Only the teal width strip is new.">
          <div className="ex-scene">
            <Area dp={h} dq={0} detail={false} />
          </div>
          <div className="ex-measures">
            <Measure label="Added area" value={n(left.added)} unit="cm²" />
            <Measure label="Change per input change" value={n(left.added / h)} unit="cm²/cm" />
          </div>
          <Equation tex={String.raw`\Delta A=2h`} />
        </Figure>
        <Figure
          title="B · The height can grow too"
          caption={`Height increases by ${n(k)} × the input increase. Pink and amber are the additional pieces.`}
        >
          <div className="ex-scene">
            <Area dp={h} dq={k * h} active={highlight ? 'height' : null} detail={false} />
          </div>
          <div className="ex-measures">
            <Measure label="Added area" value={n(right.added, 4)} unit="cm²" />
            <Measure label="Change per input change" value={n(right.added / h)} unit="cm²/cm" />
          </div>
          <Equation tex={String.raw`\Delta A=2h+3(${n(k)}h)+h(${n(k)}h)`} />
        </Figure>
      </div>
      <div className="ex-comparison-controls">
        <Range
          label="Shared input increase · both worlds"
          value={h}
          min={0.02}
          max={0.5}
          step={0.01}
          onChange={setH}
        />
        <Range
          label="Height growth multiplier · world B only"
          value={k}
          min={0}
          max={3}
          step={0.1}
          onChange={setK}
        />
        <button aria-pressed={highlight} onClick={() => setHighlight(!highlight)}>
          Highlight B’s height strip
        </button>
      </div>
      <div className="ex-reading">
        <Callout>
          {k === 0 ? (
            <>
              The worlds now agree. With no height increase, B has no amber strip or pink corner.
              Both add {n(left.added)} cm².
            </>
          ) : (
            <>
              B adds {n(right.added - left.added, 4)} cm² more: {n(right.height, 4)} from the amber
              strip and {n(right.corner, 4)} from the pink corner. The teal width strip is identical
              in both worlds.
            </>
          )}
        </Callout>
        <p>
          The product rule needs two contributions because two factors can change. Setting the
          height-growth multiplier to zero removes one of them; it does not require a different
          rule.
        </p>
      </div>
    </>
  );
}
