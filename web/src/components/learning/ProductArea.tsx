import { FramePicker, useSavedFrame, useLessonNavigation } from '../lesson/Navigation';
import { Calculation, LiveExplanation } from '../lesson/Explanation';
import { Formula } from './shared';
import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Scene, useScene } from '../diagram/Scene';
import { areaModel, fmt } from './spatialMath';
import { useLearningValue } from './state';
type Piece = 'width' | 'height' | 'corner' | 'original' | null;
const pieceColors = { original: '#dce2db', width: '#459b90', height: '#ce9b5d', corner: '#c86c91' };
function Range({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="lg-range">
      <span>{label}</span>
      <output>{fmt(value, 2)}</output>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
function ProductPicture({
  m,
  active,
  onHover,
  onSelect,
  step,
  showFirstStrip,
  originalHeight,
}: {
  m: ReturnType<typeof areaModel>;
  step: number;
  showFirstStrip: boolean;
  originalHeight: number;
  active: Piece;
  onHover: (p: Piece) => void;
  onSelect: (p: Piece) => void;
}) {
  const view = useScene(),
    p = view.project;
  const shape = (id: Exclude<Piece, null>, x: number, y: number, w: number, height: number) => {
    const a = p([x, y + height]),
      b = p([x + w, y]),
      selected = active === id;
    return (
      <g
        key={id}
        className="lg-area-object"
        role="button"
        tabIndex={0}
        aria-label={`Select ${id === 'width' ? 'width strip' : id === 'height' ? 'height strip' : id === 'corner' ? 'corner' : 'original area'}`}
        aria-pressed={selected}
        data-piece={id}
        data-selected={selected}
        onPointerEnter={() => onHover(id)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(id)}
        onBlur={() => onHover(null)}
        onClick={() => onSelect(id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(id);
          }
        }}
      >
        <rect
          x={a[0]}
          y={a[1]}
          width={b[0] - a[0]}
          height={b[1] - a[1]}
          fill={pieceColors[id]}
          fillOpacity={!active || selected ? 0.85 : 0.19}
          stroke={selected ? '#253e38' : '#fffdf7'}
          strokeWidth={selected ? 2 : 1.5}
        />
        {id === 'original' && (
          <text
            x={(a[0] + b[0]) / 2}
            y={(a[1] + b[1]) / 2}
            className="lg-shape-text"
            textAnchor="middle"
          >
            3 × {originalHeight} = {3 * originalHeight}
          </text>
        )}
        {id === 'height' && height * view.unitY > 23 && (
          <text
            x={(a[0] + b[0]) / 2}
            y={(a[1] + b[1]) / 2 + 5}
            className="lg-shape-text"
            textAnchor="middle"
          >
            {step >= 2 ? 'p Δq' : fmt(m.height, 4)}
          </text>
        )}
        {id === 'width' && w * view.unitX > 18 && (
          <text
            x={(a[0] + b[0]) / 2}
            y={(a[1] + b[1]) / 2}
            transform={`rotate(-90 ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2})`}
            className="lg-shape-text"
            textAnchor="middle"
          >
            {step === 0 ? '' : step >= 2 ? 'q Δp' : fmt(m.width, 4)}
          </text>
        )}
      </g>
    );
  };
  const origin = p([0, 0]),
    right = p([m.p, 0]),
    top = p([0, originalHeight]),
    tip = p([m.p + m.dp, m.q + m.dq]);

  return (
    <>
      <defs>
        <pattern
          id="lg-paper-grid"
          width={view.unitX / 2}
          height={view.unitY / 2}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={`M${view.unitX / 2} 0 H0 V${view.unitY / 2}`}
            fill="none"
            stroke="#dee2d8"
            strokeWidth=".7"
          />
        </pattern>
      </defs>
      <rect
        x="0"
        y="0"
        width={view.width}
        height={view.height}
        fill="url(#lg-paper-grid)"
        opacity=".65"
      />
      {shape('original', 0, 0, m.p, originalHeight)}
      {(step >= 1 || showFirstStrip) && m.dp > 0 && shape('width', m.p, 0, m.dp, originalHeight)}
      {step >= 1 && shape('height', 0, m.q, m.p, m.dq)}
      {step >= 3 && m.dp > 0 && shape('corner', m.p, m.q, m.dp, m.dq)}
      <g className="lg-dimensions">
        <path d={`M${origin[0]} ${origin[1] + 23}v7 H${right[0]}v-7`} fill="none" />
        <text x={(origin[0] + right[0]) / 2} y={origin[1] + 50} textAnchor="middle">
          width 3
        </text>
        <path d={`M${origin[0] - 23} ${origin[1]}h-7 V${top[1]}h7`} fill="none" />
        <text
          x={Math.max(22, origin[0] - 41)}
          y={(origin[1] + top[1]) / 2 + 5}
          textAnchor="end"
          transform={`rotate(-90 ${Math.max(22, origin[0] - 41)} ${(origin[1] + top[1]) / 2 + 5})`}
        >
          height {originalHeight}
        </text>
        <text x={tip[0] + 9} y={(top[1] + tip[1]) / 2 + 5}>
          {step >= 1 ? 'Δq' : ''}
        </text>
      </g>
    </>
  );
}
const pages = [
  [
    'What can one edge tell us?',
    'One moving edge sweeps out a strip. The same half-unit pull adds 1 square unit at height 2 and only 0.5 at height 1.',
  ],
  [
    'Let both edges move',
    'In one second the width goes from 3 to 4 and the height from 2 to 4. The area grows from 6 to 16.',
  ],
  [
    'Where are the missing two squares?',
    'Along the original edges, the right strip adds 2 squares and the top strip adds 6 in one second. That accounts for 8 of the 10 new squares.',
  ],
  [
    'Find the corner',
    'The corner spans both gains. After one second it is 1 wide and 2 tall, accounting for the missing 2 squares.',
  ],
  [
    'Count the whole gain',
    'After t seconds from the start, the area gained is 2t + 6t + 2t². The first two terms count strips and the last counts the corner.',
  ],
  [
    'Turn area into a rate',
    'Divide the gain by the time watched. The average rate from the start is 8 + 2t square units per second.',
  ],
  [
    'Look closer to the start',
    'Over 1, 0.1 and 0.01 seconds the average rates are 10, 8.2 and 8.02. The corner’s rate shrinks toward zero, leaving 8 at the start.',
  ],
  [
    'Predict with one edge held still',
    'Area grows at height × width speed plus width × height speed. Freeze the width at 3 and only the rising top edge contributes, at 3 × 2 = 6 square units per second.',
  ],
  [
    'The whole derivation',
    'A(t) = (3 + t)(2 + 2t). Subtract the starting area, divide by elapsed seconds and shorten the observation to get A′(0) = 8 square units per second.',
  ],
] as const;
const titles = pages.map(([title]) => title);

export default function ProductArea() {
  const [h, setH] = useLearningValue('h', 1),
    [showFirstStrip, setShowFirstStrip] = useState(false),
    [widthFixed, setWidthFixed] = useState(false),
    [shorter, setShorter] = useState(false),
    [selected, setSelected] = useState<Piece>(null),
    [hover, setHover] = useState<Piece>(null),
    [step, setStep] = useSavedFrame('product', 9),
    originalHeight = step === 0 && showFirstStrip && shorter ? 1 : 2,
    active = hover ?? selected,
    m = areaModel(h, step === 7 && widthFixed);
  const explanations = [
    <>
      <p>
        First move just the right edge half a unit. Try the same pull at two heights. What decides
        how much area that edge adds?
      </p>
    </>,
    <>
      <p>
        The first pull swept the full height of the edge. Now let the top rise as the right edge
        moves. Both edges will get longer during the observation. Start the clock at zero and watch
        how far each edge travels.
      </p>
      <p>Δt is the time you watch. Each gain below is the edge’s speed times those seconds.</p>
      <table className="lg-side-readings">
        <caption>After {fmt(h)} seconds</caption>
        <thead>
          <tr>
            <th scope="col">Side</th>
            <th scope="col">Start</th>
            <th scope="col">Gain</th>
            <th scope="col">New length</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Width</th>
            <td>3</td>
            <td>
              1 × {fmt(h)} = {fmt(h)}
            </td>
            <td>{fmt(3 + h)}</td>
          </tr>
          <tr>
            <th scope="row">Height</th>
            <td>2</td>
            <td>
              2 × {fmt(h)} = {fmt(2 * h)}
            </td>
            <td>{fmt(2 + 2 * h)}</td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>Δ means “change in.”</strong> We call the width p and the height q. The two gains in
        the table are Δp and Δq.
      </p>
      <details>
        <summary>Write the motion as two functions</summary>
        <p>
          Let t be the time in seconds. Each length is its starting length plus its gain. After Δt
          seconds, subtract the starting length to find how far each edge moved.
        </p>
        <Formula tex={String.raw`p(t)=3+t,\qquad q(t)=2+2t`} />
        <Formula tex={String.raw`\Delta p=p(\Delta t)-p(0)=(3+\Delta t)-3=\Delta t`} />
        <Formula tex={String.raw`\Delta q=q(\Delta t)-q(0)=(2+2\Delta t)-2=2\Delta t`} />
      </details>
    </>,
    <>
      <p>
        After one second the whole rectangle has gained 10 square units. How much of that can the
        two old edges explain? The teal strip is <strong>added width × original height</strong>: Δp
        × q = {fmt(h)} × 2 = {fmt(m.width, 4)} square units.
      </p>
      <p>
        The amber strip is <strong>original width × added height</strong>: p × Δq = 3 × {fmt(2 * h)}{' '}
        = {fmt(m.height, 4)} square units.
      </p>
      <p>
        Their labels, q Δp and p Δq, name those same areas. The strips leave a gap at the top-right:
        neither includes the new corner.
      </p>
    </>,
    <>
      <p>
        The missing corner is <strong>added width × added height</strong>. Its width is Δp ={' '}
        {fmt(h)} and its height is Δq = {fmt(2 * h)}. Multiplying them gives {fmt(m.corner, 4)}{' '}
        square units.
      </p>
      <Formula
        tex={String.raw`\underbrace{\Delta p}_{\text{added width}}\;\underbrace{\Delta q}_{\text{added height}}=\Delta t(2\Delta t)=2(\Delta t)^2`}
      />
      <p>
        We need this piece because both sides grew. If we counted only the two strips, we would
        underestimate the new area.
      </p>
    </>,
    <>
      <p>
        <strong>ΔA means the change in area</strong>: new area minus original area. The old gray
        rectangle cancels in that subtraction. Only the two strips and the corner remain.
      </p>
      <Formula
        tex={String.raw`\Delta A=\underbrace{q\,\Delta p}_{\text{teal strip}}+\underbrace{p\,\Delta q}_{\text{amber strip}}+\underbrace{\Delta p\,\Delta q}_{\text{corner}}`}
      />
      <p>
        For our sides this is 2Δt + 6Δt + 2(Δt)². After {fmt(h)} seconds, ΔA = {fmt(m.total, 4)};
        the whole new rectangle has area {fmt(6 + m.total, 4)}.
      </p>
    </>,
    <>
      <p>
        How much area would that be per second? Divide the added area by{' '}
        <strong>Δt, the elapsed time in seconds</strong>. The result tells us the average area
        change per second.
      </p>
      <Formula tex={String.raw`\frac{\Delta A}{\Delta t}=2+6+2\Delta t`} />
      <p>
        Over {fmt(h)} seconds we gain {fmt(m.total, 4)} square units. Divide these numbers to get{' '}
        {fmt(m.total / h, 4)} square units per second. The strip terms each lose their one factor of
        Δt. The corner started with two factors, so one remains.
      </p>
    </>,
    <>
      <p>
        Which part made the one-second average reach 10? Try each observation time in the picture.
        Watch the corner and compare the area gained per second. The two strips always contribute 2
        + 6 per second.
      </p>
      <table className="lg-side-readings">
        <caption>Area gained per second of observation</caption>
        <thead>
          <tr>
            <th>Time watched</th>
            <th>Two strips</th>
            <th>Corner</th>
            <th>Total rate</th>
          </tr>
        </thead>
        <tbody>
          {[1, 0.1, 0.01].map((seconds) => {
            const sample = areaModel(seconds);
            return (
              <tr key={seconds}>
                <th scope="row">{seconds} s</th>
                <td>2 + 6</td>
                <td>{fmt(sample.corner / seconds)}</td>
                <td>{fmt(sample.total / seconds)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p>
        Both moving edges already have length when the clock starts. The corner starts with zero
        width and zero height. Watch for a tenth as long and each corner dimension shrinks tenfold.
        Its area shrinks a hundredfold. Even after dividing by the shorter time, its contribution
        per second shrinks tenfold.
      </p>
      <p>
        The rate approaches 8 square units per second. Read the limit below as “watch for shorter
        and shorter times.” The symbol dA/dt names the instantaneous area gained per second. The 0
        specifies when we want that rate.
      </p>
      <Formula
        tex={String.raw`\left.\frac{dA}{dt}\right|_{t=0}=\lim_{\Delta t\to0^+}\frac{\Delta A}{\Delta t}=8`}
      />
    </>,
    <>
      <p>
        Predict first: if the width stays at 3 while the height keeps growing, which piece survives?
        Hold the width still in the picture. Then release it to trace both contributions. At any
        time t, call the width p(t) and the height q(t). During the next Δt seconds, the edges gain
        Δp and Δq. Divide the three new areas by that observation time.
      </p>
      <Formula
        tex={String.raw`\frac{\Delta A}{\Delta t}=q\frac{\Delta p}{\Delta t}+p\frac{\Delta q}{\Delta t}+\frac{\Delta p}{\Delta t}\Delta q`}
      />
      <p>
        For smoothly moving edges, Δp/Δt approaches the width speed dp/dt. Likewise Δq/Δt approaches
        the height speed dq/dt. The corner term is a finite speed times a height gain that
        approaches zero. That leaves just the two strips.
      </p>
      <Formula tex={String.raw`\frac{dA}{dt}=q\frac{dp}{dt}+p\frac{dq}{dt}`} />
      <p>
        {widthFixed
          ? 'With width held still, the starting rate is 2 × 0 + 3 × 2 = 6 square units per second.'
          : 'With both edges moving, the starting rate is 2 × 1 + 3 × 2 = 8 square units per second.'}{' '}
        Multiplying the side rates alone would miss the original side lengths.
      </p>
    </>,
    <>
      <p>
        How fast is the rectangle gaining area when the clock starts? Let t count seconds since the
        start. Because we start at zero, t also tells us how long we watched. Write A(t) for the
        area at that time.
      </p>
      <ol className="lg-product-summary">
        <li>
          <strong>What is the area after t seconds?</strong> The width starts at 3 and gains 1 unit
          per second. The height starts at 2 and gains 2 units per second. Multiply the two lengths.
          <Formula tex={String.raw`A(t)=(3+t)(2+2t)`} />
          <Formula tex={String.raw`A(t)=6+2t+6t+2t^2`} />
          You can read the picture in that line. The original rectangle has area 6. The right strip
          adds 2t and the top strip adds 6t. The corner adds 2t².
        </li>
        <li>
          <strong>How fast did the area grow, on average?</strong> Subtract the starting area, A(0)
          = 6. The two strips together added 8t, so the total gain was
          <Formula tex={String.raw`A(t)-A(0)=8t+2t^2.`} />
          Divide by the seconds you watched. For any positive t, the average gain per second is
          <Formula tex={String.raw`\frac{A(t)-A(0)}{t}=\frac{8t+2t^2}{t}=8+2t.`} />
        </li>
        <li>
          <strong>How fast was it growing at the start?</strong> Watch for 1 second and the average
          rate is 10. Watch for 0.1 seconds and it is 8.2. As the observation gets shorter, the
          strips still contribute 8 per second and the corner’s contribution, 2t, approaches zero.
          <Formula tex={String.raw`A'(0)=\lim_{t\to0^+}(8+2t)=8.`} />
          Read A′(0) as “the area’s rate of change at time zero.” The little + means we approach
          zero through positive observation times. The starting rate is{' '}
          <strong>8 square units per second.</strong>
        </li>
      </ol>
      <details>
        <summary>How does this give the general product rule?</summary>
        <p>
          Call the current width p and height q. The right edge sweeps out area at the height times
          the width’s speed, dp/dt. The top edge adds the width times the height’s speed, dq/dt.
          Adding those rates gives
        </p>
        <Formula tex={String.raw`\frac{dA}{dt}=q\frac{dp}{dt}+p\frac{dq}{dt}`} />
        <p>At the start of our example this reads 2 × 1 + 3 × 2 = 8.</p>
      </details>
    </>,
  ];
  useLessonNavigation(
    {
      index: step,
      total: titles.length,
      title: titles[step],
      back: step > 0 ? () => setStep(step - 1) : undefined,
      next:
        step < titles.length - 1
          ? () => setStep(step + 1)
          : () => {
              const p = document.getElementById('activity-practice');
              if (p instanceof HTMLDetailsElement) {
                p.open = true;
                p.scrollIntoView({ block: 'start' });
              }
            },
      nextLabel: step === titles.length - 1 ? 'Try it' : undefined,
    },
    2,
  );
  return (
    <div className="lg-workbench lesson-guided-product">
      <aside className={step === 8 ? 'lg-explanation lg-product-recap' : 'lg-explanation'}>
        <header className="lg-product-heading">
          <FramePicker titles={titles} index={step} onChange={setStep} />
          <h2>{titles[step]}</h2>
          {step === 0 && (
            <>
              {' '}
              <p>
                We want the rate of a product when both factors change. Draw the factors as side
                lengths so their product is the area. Moving one edge first lets us measure exactly
                what changing one factor contributes.
              </p>
              <p>
                A rectangle starts 3 units wide and 2 tall. Each second it gains 1 unit of width and
                2 of height. One second later it is 4 by 4. That’s 16 − 6 = 10 new square units. Was
                it already gaining 10 square units per second at the instant it started?
              </p>
            </>
          )}
        </header>
        <div className="lg-product-text">
          {explanations[step]}
          <div className="lg-takeaway">
            <strong>Takeaway</strong>
            <p>{pages[step][1]}</p>
          </div>
          {step === 8 && (
            <details className="lg-revision">
              <summary>Review all nine takeaways</summary>
              <ol>
                {pages.map(([title, gist]) => (
                  <li key={title}>
                    <strong>{title}</strong>
                    <p>{gist}</p>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
      </aside>
      {step < 8 && (
        <section
          className="lg-figure lg-product-figure"
          aria-label="Linked product rule experiment"
        >
          <div className="lg-figure-top">
            <span>Starting width 3 · starting height {originalHeight}</span>
            <button
              aria-label="Reset area experiment"
              onClick={() => {
                setShorter(false);
                setShowFirstStrip(false);
                setWidthFixed(false);
                setH(1);
                setSelected(null);
              }}
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
          <Scene
            title="Product-rule areas linked to equation terms"
            description="The original rectangle, added strips and corner share one scale."
            camera={{ x: [-0.7, 4.5], y: [-0.7, 4.5], padding: 40 }}
            height={(w) => (w < 500 ? 255 : 330)}
          >
            <ProductPicture
              step={step}
              originalHeight={originalHeight}
              showFirstStrip={step === 0 && showFirstStrip}
              m={step === 0 ? areaModel(0.5) : m}
              active={active}
              onHover={setHover}
              onSelect={(p) => setSelected(selected === p ? null : p)}
            />
          </Scene>
          {step === 0 && (
            <div className="lg-figure-controls">
              <button
                type="button"
                data-review-action={showFirstStrip ? undefined : 1}
                aria-pressed={showFirstStrip}
                onClick={() => {
                  setShorter(false);
                  setShowFirstStrip(!showFirstStrip);
                }}
              >
                {showFirstStrip ? 'Return the right edge' : 'Move only the right edge'}
              </button>
              {showFirstStrip && (
                <button
                  type="button"
                  data-review-action={shorter ? undefined : 2}
                  aria-pressed={shorter}
                  onClick={() => setShorter(!shorter)}
                >
                  {shorter ? 'Restore height to 2' : 'Try the same pull at height 1'}
                </button>
              )}
            </div>
          )}
          {step >= 1 && (
            <div className="lg-figure-controls">
              {step === 6 && (
                <div className="lg-time-presets" aria-label="Compare observation times">
                  {[1, 0.1, 0.01].map((seconds) => (
                    <button
                      key={seconds}
                      type="button"
                      aria-pressed={seconds === h}
                      onClick={() => setH(seconds)}
                    >
                      {seconds} s
                    </button>
                  ))}
                </div>
              )}
              {step === 7 && (
                <button
                  type="button"
                  aria-pressed={widthFixed}
                  onClick={() => setWidthFixed(!widthFixed)}
                >
                  {widthFixed ? 'Release the width' : 'Hold the width still'}
                </button>
              )}
              <Range
                label="Observation time Δt (seconds)"
                value={h}
                min={0.01}
                max={1}
                step={0.01}
                onChange={setH}
              />
              <p>
                Width gain {fmt(m.dp)} · height gain {fmt(m.dq)}.
              </p>
            </div>
          )}
          <LiveExplanation>
            {step === 0 ? (
              <p>
                {showFirstStrip
                  ? shorter
                    ? 'Same half-unit pull, half the height: 0.5 × 1 adds just 0.5 square unit.'
                    : 'The teal strip runs the full height of the old rectangle. Half a unit of new width × 2 units of old height adds 1 square unit. The same pull on a taller rectangle would add more area.'
                  : 'The gray rectangle is 3 units wide and 2 units tall. Move its right edge to see the extra area.'}
              </p>
            ) : (
              <p>
                Width gain {fmt(m.dp)} and height gain {fmt(m.dq)}.{' '}
                {step >= 5 ? (
                  <>
                    <strong data-testid="added-area">{fmt(m.total, 4)}</strong> square units gained
                    ÷ {fmt(h)} seconds ={' '}
                    <strong>{fmt(m.total / h, 4)} square units per second</strong>.
                  </>
                ) : step >= 3 ? (
                  <>
                    The two strips and corner add{' '}
                    <strong data-testid="added-area">{fmt(m.total, 4)}</strong> square units.
                  </>
                ) : (
                  'The empty patch at the top right lies beyond both old edges, so neither strip covers it.'
                )}
              </p>
            )}
          </LiveExplanation>
        </section>
      )}
      {step < 8 && step >= 2 && (
        <div className="lesson-reading-details">
          <div className="lesson-calculations">
            {(['width', 'height', 'corner'] as const)
              .filter((id) => id !== 'corner' || step >= 3)
              .map((id, i) => (
                <Calculation
                  key={id}
                  label={['Width strip', 'Height strip', 'Corner'][i]}
                  value={fmt(m[id], 4)}
                  selected={active === id}
                  onOpen={(open) => {
                    if (open) setSelected(id);
                    else if (selected === id) setSelected(null);
                  }}
                  formula={
                    ['2 × ' + fmt(m.dp), '3 × ' + fmt(m.dq), fmt(m.dp) + ' × ' + fmt(m.dq)][i]
                  }
                >
                  <span>
                    {
                      [
                        'Original height × added width.',
                        'Original width × added height.',
                        'Added width × added height.',
                      ][i]
                    }
                  </span>
                </Calculation>
              ))}
          </div>
          <p className="lg-note">
            p = original width; q = original height. Δp and Δq are the added lengths. ΔA is the
            added area, measured in square units.
          </p>
        </div>
      )}
    </div>
  );
}
