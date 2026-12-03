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
  h,
  active,
  onHover,
  onSelect,
  step,
}: {
  h: number;
  step: number;
  active: Piece;
  onHover: (p: Piece) => void;
  onSelect: (p: Piece) => void;
}) {
  const view = useScene(),
    p = view.project,
    m = areaModel(h),
    insetX = view.width - 137;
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
            pq = 3 × 2 = 6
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
            {step >= 2 ? 'q Δp' : fmt(m.width, 4)}
          </text>
        )}
      </g>
    );
  };
  const origin = p([0, 0]),
    right = p([m.p, 0]),
    top = p([0, m.q]),
    tip = p([m.p + m.dp, m.q + m.dq]);
  const corner = p([m.p + m.dp / 2, m.q + m.dq / 2]);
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
      {shape('original', 0, 0, m.p, m.q)}
      {step >= 1 && shape('width', m.p, 0, m.dp, m.q)}
      {step >= 1 && shape('height', 0, m.q, m.p, m.dq)}
      {step >= 3 && shape('corner', m.p, m.q, m.dp, m.dq)}
      <g className="lg-dimensions">
        <path d={`M${origin[0]} ${origin[1] + 23}v7 H${right[0]}v-7`} fill="none" />
        <text x={(origin[0] + right[0]) / 2} y={origin[1] + 50} textAnchor="middle">
          p = 3
        </text>
        <path d={`M${origin[0] - 23} ${origin[1]}h-7 V${top[1]}h7`} fill="none" />
        <text
          x={Math.max(22, origin[0] - 41)}
          y={(origin[1] + top[1]) / 2 + 5}
          textAnchor="end"
          transform={`rotate(-90 ${Math.max(22, origin[0] - 41)} ${(origin[1] + top[1]) / 2 + 5})`}
        >
          q = 2
        </text>
        <text x={tip[0] + 9} y={(top[1] + tip[1]) / 2 + 5}>
          {step >= 1 ? 'Δq' : ''}
        </text>
      </g>
      {step >= 3 && (
        <>
          <path
            d={`M${corner[0]} ${corner[1]} L${insetX + 15} 144`}
            fill="none"
            stroke="#b96a8c"
            strokeDasharray="4 5"
          />
          <g transform={`translate(${insetX} 17)`} className="lg-corner-inset">
            <rect width="123" height="128" rx="9" fill="#fffdf6" stroke="#d7c5cc" />
            <text x="61" y="21" textAnchor="middle">
              Corner · detail
            </text>
            <rect
              x="35"
              y="35"
              width="30"
              height="60"
              rx="1"
              fill={pieceColors.corner}
              opacity={!active || active === 'corner' ? 0.9 : 0.35}
            />
            <text x="76" y="68">
              Δq
            </text>
            <text x="50" y="113" textAnchor="middle">
              Δp
            </text>
          </g>
        </>
      )}
    </>
  );
}
export default function ProductArea() {
  const [h, setH] = useLearningValue('h', 0.45),
    [selected, setSelected] = useState<Piece>(null),
    [hover, setHover] = useState<Piece>(null),
    [step, setStep] = useSavedFrame('product', 8),
    active = hover ?? selected,
    m = areaModel(h);
  const titles = [
    'Start with the rectangle',
    'Move both sides',
    'Count the two strips',
    'Include the corner',
    'Write the whole area change',
    'Divide by the input change',
    'Shrink the input change',
    'The product rule',
  ];
  const explanations = [
    <>
      <p>
        We want to find how quickly a rectangle’s area changes when both sides change. Call its
        width <strong>p</strong> and its height <strong>q</strong>. For now, p = 3 and q = 2.
      </p>
      <p>
        Area is width times height. Call the area <strong>A</strong>: A = pq = 6 square units. The
        gray rectangle is this original area.
      </p>
      <Formula tex={String.raw`A=pq=3\times2=6`} />
    </>,
    <>
      <p>
        Both sides will depend on the same input, <strong>x</strong>. Choose width p(x) = x + 2 and
        height q(x) = 2x. At x = 1 these give our original sides, 3 and 2.
      </p>
      <p>
        Increase x by <strong>h</strong>, currently {fmt(h)}. The width gains h, but the height
        gains 2h because its rule doubles x.
      </p>
      <p>
        <strong>Δ means “change in.”</strong> The added width is Δp = h = {fmt(h)}; the added height
        is Δq = 2h = {fmt(2 * h)}. These are changes in side lengths, not areas.
      </p>
      <Formula tex={String.raw`\Delta p=p(1+h)-p(1)=h,\qquad\Delta q=q(1+h)-q(1)=2h`} />
    </>,
    <>
      <p>
        The teal strip is <strong>added width × original height</strong>: Δp × q = {fmt(h)} × 2 ={' '}
        {fmt(m.width, 4)} square units.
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
        tex={String.raw`\underbrace{\Delta p}_{\text{added width}}\;\underbrace{\Delta q}_{\text{added height}}=h(2h)=2h^2`}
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
        For our sides this is 2h + 6h + 2h². At the current input change, ΔA = {fmt(m.total, 4)};
        the whole new rectangle has area {fmt(6 + m.total, 4)}.
      </p>
    </>,
    <>
      <p>
        A change in area is not yet a rate. Divide it by{' '}
        <strong>h, the change in the shared input x</strong>. The result tells us the average area
        change per unit of input change.
      </p>
      <Formula
        tex={String.raw`\frac{\Delta A}{h}=\frac{2h}{h}+\frac{6h}{h}+\frac{2h^2}{h}=2+6+2h`}
      />
      <p>
        At h = {fmt(h)}, this rate is {fmt(m.total / h, 4)}. We divide every piece by the same h.
        The corner contributes 2h after division, not 2h².
      </p>
    </>,
    <>
      <p>
        Make h smaller with the slider. The strip contributions after division stay at 2 and 6. The
        corner contribution is 2h, currently {fmt(2 * h)}, and approaches zero.
      </p>
      <Formula tex={String.raw`A'(1)=\lim_{h\to0}\frac{\Delta A}{h}=2+6+0=8`} />
      <p>
        The prime in <strong>A′(1)</strong> means the instantaneous rate of area change at x = 1. We
        approach h = 0 through nonzero changes; we never divide by zero. The rate approaches 8.
      </p>
    </>,
    <>
      <p>
        Now replace our particular side-length rules with any two differentiable functions p(x) and
        q(x). <strong>p′(x)</strong> is the width’s rate of change; <strong>q′(x)</strong> is the
        height’s rate of change.
      </p>
      <Formula
        tex={String.raw`\frac{\Delta A}{h}=q\frac{\Delta p}{h}+p\frac{\Delta q}{h}+\frac{\Delta p}{h}\Delta q`}
      />
      <p>
        As h approaches zero, Δp/h approaches p′ and Δq/h approaches q′. In the corner term, Δp/h
        stays finite while Δq approaches zero. That is why only the two strip rates remain.
      </p>
      <Formula tex={String.raw`\frac{d}{dx}[p(x)q(x)]=q(x)p'(x)+p(x)q'(x)`} />
      <p>
        In our example p′ = 1 and q′ = 2, so the rate at x = 1 is 2 × 1 + 3 × 2 = 8. Multiplying the
        side rates alone would miss the original side lengths.
      </p>
    </>,
  ];
  useLessonNavigation(
    {
      index: step,
      total: titles.length,
      title: titles[step],
      back: step > 0 ? () => setStep(step - 1) : undefined,
      next:
        step < 7
          ? () => setStep(step + 1)
          : () => {
              const p = document.getElementById('activity-practice');
              if (p instanceof HTMLDetailsElement) {
                p.open = true;
                p.scrollIntoView({ block: 'start' });
              }
            },
      nextLabel: step === 7 ? 'Try it' : undefined,
    },
    2,
  );
  return (
    <div className="lg-workbench lesson-guided-product">
      <aside className="lg-explanation">
        <FramePicker titles={titles} index={step} onChange={setStep} />
        <h2>{titles[step]}</h2>
        {explanations[step]}
      </aside>
      <section className="lg-figure lg-product-figure" aria-label="Linked product rule experiment">
        <div className="lg-figure-top">
          <span>Original width p = 3 · original height q = 2</span>
          <button
            aria-label="Reset area experiment"
            onClick={() => {
              setH(0.45);
              setSelected(null);
            }}
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
        <Scene
          title="Product-rule areas linked to equation terms"
          description="The original rectangle and all three new pieces share a scale. The corner detail uses a separate scale."
          camera={{ x: [-0.7, 4.5], y: [-0.7, 4.1], padding: 40 }}
          height={(w) => (w < 500 ? 350 : 450)}
        >
          <ProductPicture
            step={step}
            h={h}
            active={active}
            onHover={setHover}
            onSelect={(p) => setSelected(selected === p ? null : p)}
          />
        </Scene>
        {step >= 1 && (
          <div className="lg-figure-controls">
            <Range
              label="Input change h"
              value={h}
              min={0.02}
              max={0.8}
              step={0.01}
              onChange={setH}
            />
            <p>
              h = input change; Δp = added width = {fmt(h)}; Δq = added height = {fmt(2 * h)}.
            </p>
          </div>
        )}
        <LiveExplanation>
          {step === 0 ? (
            <p>Width p = 3, height q = 2. Their product is the original area, 6.</p>
          ) : (
            <p>
              Added width Δp = {fmt(h)}; added height Δq = {fmt(2 * h)}.{' '}
              {step >= 3 ? (
                <>
                  The two strips and corner add{' '}
                  <strong data-testid="added-area">{fmt(m.total, 4)}</strong> square units.
                </>
              ) : (
                'The corner will be counted separately.'
              )}
            </p>
          )}
        </LiveExplanation>
      </section>
      {step >= 2 && (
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
                  formula={['2 × ' + fmt(h), '3 × ' + fmt(2 * h), fmt(h) + ' × ' + fmt(2 * h)][i]}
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
