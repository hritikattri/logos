import { FramePicker, useLessonNavigation } from '../lesson/Navigation';
import { Calculation, LiveExplanation } from '../lesson/Explanation';
import { useLearningValue } from './state';
import { useSvgTypography } from '../diagram/useSvgTypography';
import { useState } from 'react';
import { MathText } from '../Math';
import { C, Formula, Metric, Note, Panel, Range, Transport, usePlayback } from './shared';
import { clamp, lerp, num } from './math';
export default function Derivation() {
  const typography = useSvgTypography(760);
  const playback = usePlayback(18),
    t = playback.value * 3,
    [x, setX] = useLearningValue('x', 2),
    [h, setH] = useLearningValue('h', 0.7),
    [active, setActive] = useState<string | null>(null);
  const split = clamp(t),
    divide = clamp(t - 1),
    limit = clamp(t - 2),
    e = h * Math.pow(0.015, limit),
    unit = 76,
    normalized = lerp(e, 1, divide),
    base = 270;
  const pieces = [
    {
      id: 'base',
      label: 'x²',
      color: '#d9e0d5',
      left: lerp(base, 88, split),
      top: 280 - x * unit,
      w: x * unit,
      ht: x * unit,
      opacity: 1 - split,
    },
    {
      id: 'one',
      label: divide > 0.5 ? 'x' : 'xh',
      color: C.green,
      left: lerp(base, 90, split),
      top: lerp(280 - x * unit - e * unit, 120, split),
      w: x * unit,
      ht: normalized * unit,
      opacity: 1,
    },
    {
      id: 'two',
      label: divide > 0.5 ? 'x' : 'xh',
      color: C.amber,
      left: lerp(base + x * unit, 310, split),
      top: lerp(280 - x * unit, 120, split),
      w: lerp(e, x, divide) * unit,
      ht: lerp(x, 1, divide) * unit,
      opacity: 1,
    },
    {
      id: 'corner',
      label: divide > 0.5 ? 'h' : 'h²',
      color: C.rose,
      left: lerp(base + x * unit, 530, split),
      top: lerp(280 - x * unit - e * unit, 120, split),
      w: e * unit,
      ht: normalized * unit,
      opacity: 1,
    },
  ];
  const stage = Math.min(3, Math.floor(t + 0.0001)),
    titles = [
      'Account for the whole square.',
      'Subtract the area you started with.',
      'Divide every remaining area by h.',
      'Let the final piece shrink.',
    ];
  const equations = [
    String.raw`(x+h)^2=x^2+xh+xh+h^2`,
    String.raw`(x+h)^2-x^2=xh+xh+h^2`,
    String.raw`\frac{(x+h)^2-x^2}{h}=x+x+h`,
    String.raw`\lim_{h\to0}\frac{(x+h)^2-x^2}{h}=2x`,
  ];
  useLessonNavigation(
    {
      index: stage,
      total: 4,
      title: titles[stage],
      back: stage > 0 ? () => playback.seek((stage - 1) / 3) : undefined,
      next:
        stage < 3
          ? () => playback.seek((stage + 1) / 3)
          : () => {
              const p = document.getElementById('activity-practice');
              if (p instanceof HTMLDetailsElement) {
                p.open = true;
                p.scrollIntoView({ block: 'start' });
              }
            },
      nextLabel: stage === 3 ? 'Try it' : undefined,
    },
    2,
  );
  return (
    <>
      <div className="lg-two lg-layout">
        <aside className="lg-explain">
          <FramePicker titles={titles} index={stage} onChange={(i) => playback.seek(i / 3)} />
          <h2>{titles[stage]}</h2>
          <p className="lesson-essential-context">
            x is the original square’s side length. h is its added length, so the new side is x+h.
            The output is area: (x+h)²−x² is the added area. Dividing by h compares area change with
            side change. The symbol lim means the value approached as h tends to zero.
          </p>
          <Formula tex={equations[stage]} />
          <p>
            {
              [
                'The original area is x². Increasing both sides adds two x-by-h strips and an h-by-h corner.',
                'The gray square is the original area. Subtracting it leaves exactly the three colored pieces.',
                'The picture rearranges the remaining areas into height-one rectangles. Their areas are now x, x, and h.',
                'The two x pieces stay. The h piece tends to zero. This finite-change quotient approaches 2x.',
              ][stage]
            }
          </p>
          <div className="lg-terms" role="group" aria-label="Highlight an area term">
            {[
              ['one', 'First strip', String.raw`xh`],
              ['two', 'Second strip', String.raw`xh`],
              ['corner', 'Corner', String.raw`h^2`],
            ].map(([id, label, tex]) => (
              <button
                key={id}
                aria-pressed={active === id}
                onClick={() => setActive(active === id ? null : id)}
              >
                <MathText tex={divide > 0.5 ? (id === 'corner' ? 'h' : 'x') : tex} />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="lg-metrics">
            <Metric label="Current h" value={num(e, 4)} />
            <Calculation
              label="Finite quotient"
              value={num(2 * x + e, 4)}
              formula={`2 × ${num(x)} + ${num(e, 4)} ≈ ${num(2 * x + e, 4)}`}
            >
              <span>
                Each strip contributes x after division by the positive input increase. The corner
                contributes the remaining h. The limiting slope is {num(2 * x)}.
              </span>
            </Calculation>
          </div>
          <Note>
            The intermediate rearrangement is an animation between equivalent endpoint pictures. At
            the final frame h is still positive; the equation states the limit.
          </Note>
        </aside>
        <Panel title="Follow the same pieces" note="Scrub every transition">
          <svg
            {...typography}
            className="lg-geometry responsive-geometry"
            viewBox="0 0 760 370"
            role="group"
            aria-label="A growing square separates into two strips and a corner, which become x, x, and h after division by h"
          >
            <defs>
              <pattern id="derivation-grid" width="38" height="38" patternUnits="userSpaceOnUse">
                <path d="M38 0H0V38" stroke="#e4e7de" fill="none" />
              </pattern>
            </defs>
            <rect width="760" height="370" fill="url(#derivation-grid)" />
            {pieces.map((p) => (
              <g
                key={p.id}
                role="button"
                tabIndex={p.opacity > 0.01 ? 0 : -1}
                aria-label={`Inspect ${p.id === 'one' ? 'first strip' : p.id === 'two' ? 'second strip' : p.id === 'corner' ? 'corner' : 'original square'}`}
                aria-pressed={active === p.id}
                onClick={() => setActive(active === p.id ? null : p.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActive(active === p.id ? null : p.id);
                  }
                }}
                opacity={p.opacity * (!active || active === p.id ? 1 : 0.3)}
              >
                <rect
                  x={p.left}
                  y={p.top}
                  width={p.w}
                  height={p.ht}
                  rx="2"
                  fill={p.color}
                  fillOpacity=".3"
                  stroke="#fffdf6"
                  strokeWidth="2"
                />
                <text
                  className="lg-piece-label"
                  x={p.left + p.w / 2}
                  y={p.top + p.ht / 2 + 7}
                  textAnchor="middle"
                  fill={C.ink}
                  fontSize="23"
                  fontFamily="Georgia"
                  opacity={Math.min(1, p.w / 24)}
                >
                  {p.label}
                </text>
              </g>
            ))}
            {divide > 0.8 && e < 0.2 && (
              <g>
                <path d="M530 146V122H650" fill="none" stroke={C.rose} />
                <text x="540" y="112" fill={C.rose} fontSize="24">
                  h = {num(e, 4)}
                </text>
              </g>
            )}
            <text x="42" y="330" className="lg-svg-note">
              {divide > 0.5
                ? 'Each strip now has height 1. Its width equals its area.'
                : 'Lengths and areas use the current x and h.'}
            </text>
          </svg>
          <Transport playback={playback} />
          <div className="lg-controls lg-two">
            <Range
              label="Starting side · x"
              value={x}
              min={1}
              max={2.5}
              step={0.05}
              onChange={setX}
            />
            <Range
              label="Initial increment · h"
              value={h}
              min={0.2}
              max={1}
              step={0.02}
              onChange={setH}
            />
          </div>
          <LiveExplanation>
            <p>
              With x = {num(x)} and the current positive h = {num(e, 4)}, the finite quotient is{' '}
              {num(2 * x + e, 4)}. Its distance from the limiting slope, {num(2 * x)}, is{' '}
              {num(e, 4)}.
            </p>
          </LiveExplanation>
        </Panel>
      </div>
    </>
  );
}
