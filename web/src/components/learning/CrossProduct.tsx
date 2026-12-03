import { FramePicker, useLessonNavigation, useSavedFrame } from '../lesson/Navigation';
import { Calculation, LiveExplanation } from '../lesson/Explanation';
import { Formula } from './shared';
import { lazy, Suspense, useId, useState } from 'react';
import { cross, fmt, palette } from './spatialMath';
import type { Selection, V3 } from './spatialMath';
import { useLearningValue } from './state';
import { Range } from './shared';
const Spatial = lazy(() => import('./Spatial'));
function Projections({
  tilt,
  selection,
  onSelect,
  vector,
  reverse = false,
}: {
  tilt: number;
  vector?: V3;
  reverse?: boolean;
  selection: Selection;
  onSelect: (s: Selection) => void;
}) {
  const uid = useId().replace(/:/g, ''),
    u: V3 = [2, 0, 0],
    v: V3 = vector ?? [0.6, 1.6, tilt],
    n = cross(u, v).map((x) => (reverse ? -x : x)) as V3;
  return (
    <div className="lg-projections">
      {(
        [
          { name: 'Top', axes: [0, 1], names: 'xy' },
          { name: 'Front', axes: [0, 2], names: 'xz' },
          { name: 'Side', axes: [1, 2], names: 'yz' },
        ] as const
      ).map((view, i) => (
        <section key={view.name}>
          <h3>
            {view.name} <span>{view.names} plane</span>
          </h3>
          <svg
            viewBox="0 0 300 190"
            role="img"
            aria-label={`${view.name} projection of the same three vectors`}
          >
            <path d="M25 95 H277 M150 17 V178" stroke="#d2d9d3" fill="none" />
            {(
              [
                ['u', u, palette.teal],
                ['v', v, palette.amber],
                ['normal', n, palette.rose],
              ] as [Exclude<Selection, null>, V3, string][]
            ).map(([id, point, color]) => {
              const x = 150 + point[view.axes[0]] * 21,
                y = 95 - point[view.axes[1]] * 21,
                collapsed = Math.hypot(x - 150, y - 95) < 0.01;
              return (
                <g
                  key={id}
                  opacity={!selection || selection === id ? 1 : 0.22}
                  onClick={() => onSelect(id)}
                >
                  <defs>
                    <marker
                      id={`${uid}-${i}-${id}`}
                      viewBox="0 0 10 10"
                      markerWidth="6"
                      markerHeight="6"
                      refX="8"
                      refY="5"
                      orient="auto-start-reverse"
                    >
                      <path d="M0 0 L10 5 L0 10z" fill={color} />
                    </marker>
                  </defs>
                  {collapsed ? (
                    <circle cx="150" cy="95" r="4" fill={color} />
                  ) : (
                    <line
                      x1="150"
                      y1="95"
                      x2={x}
                      y2={y}
                      stroke={color}
                      strokeWidth="4"
                      markerEnd={`url(#${uid}-${i}-${id})`}
                    />
                  )}
                  <text x={collapsed ? 112 : x + 9} y={collapsed ? 120 : y - 8} fill="#364c48">
                    {id === 'normal' ? 'n' : id}
                    {collapsed ? ' → 0' : ''}
                  </text>
                </g>
              );
            })}
            <text x="274" y="118">
              {view.names[0]}
            </text>
            <text x="134" y="18">
              {view.names[1]}
            </text>
          </svg>
        </section>
      ))}
    </div>
  );
}
const titles = [
  'One arrow',
  'A second direction',
  'A shared plane',
  'Close the shape',
  'Measure the area',
  'Lean without growing',
  'Lift the plane',
  'A perpendicular direction',
  'Two possible normals',
  'Choose an order',
  'Change the area',
  'Name the cross product',
];
export default function CrossProduct() {
  const [step, setStep] = useSavedFrame('cross', 12),
    [tilt, setTilt] = useLearningValue('tilt', 0.9),
    [lean, setLean] = useLearningValue('lean', 0.6),
    [height, setHeight] = useLearningValue('height', 1.6),
    [reverse, setReverse] = useLearningValue('reverse', false),
    [selection, setSelection] = useState<Selection>(null);
  const v: V3 = [step >= 5 ? lean : 0.6, height, step >= 6 ? tilt : 0],
    normal = cross([2, 0, 0], v).map((x) => (reverse ? -x : x)) as V3,
    area = Math.hypot(...normal),
    zero = area < 1e-9,
    reveal = step < 1 ? 0 : step < 2 ? 1 : step < 7 ? 2 : 3;
  const paragraphs = [
    'The teal arrow starts at the white point and extends two units along the x direction. An arrow records a direction and an amount. We call this one u.',
    'The amber arrow begins at that same point. Call it v. Two independent directions can span a flat surface; one arrow alone only traces a line.',
    'The translucent sheet lies in both input directions. It is flat even when you turn the camera. The surrounding grid is a reference, not another input.',
    'Copy u to the end of v, and v to the end of u. These paths close a parallelogram. The original arrows are two adjacent sides of that shape.',
    `The base is 2. With both inputs on the grid, the perpendicular height is ${fmt(height)}. Base times height gives ${fmt(area)} square units. We want to keep track of this enclosed area.`,
    `Change the sideways lean. The base and perpendicular height stay fixed, so the area remains ${fmt(area)}. The amber side can become longer without enclosing more area.`,
    'Lift the amber arrow off the grid. The parallelogram still lies in one flat plane, but that plane now tilts. An area number alone cannot describe its orientation.',
    'The pink arrow points perpendicular to both input directions. A direction perpendicular to a surface is called a normal. Here its length is chosen to represent the area of the parallelogram.',
    'A plane has two opposite perpendicular directions. Reverse the pink arrow: its length stays the same. We need a convention to choose which of the two directions to return.',
    'The cross product uses the order of the inputs. With the usual right-hand convention, curl from the first input toward the second; your thumb gives the normal’s direction. Swapping the inputs reverses it.',
    'Change the perpendicular height or lift of v. The spanned area changes and the pink arrow changes length with it. Changing only the sideways lean still does not affect that area.',
    'The cross product is the arrow that packages these two facts: an area as its magnitude and an ordered orientation as its direction. The equation now names the same inputs you have been moving.',
  ];
  useLessonNavigation(
    {
      index: step,
      total: 12,
      title: titles[step],
      back: step > 0 ? () => setStep(step - 1) : undefined,
      next:
        step < 11
          ? () => setStep(step + 1)
          : () => {
              const p = document.getElementById('activity-practice');
              if (p instanceof HTMLDetailsElement) {
                p.open = true;
                p.scrollIntoView({ block: 'start' });
              }
            },
      nextLabel: step === 11 ? 'Try it' : undefined,
    },
    2,
  );
  return (
    <>
      <div className="lg-workbench lg-spatial-workbench">
        <aside className="lg-explanation">
          <FramePicker titles={titles} index={step} onChange={setStep} />
          <h2>{titles[step]}</h2>
          <p>
            {zero && step > 0
              ? 'These inputs lie on one line, so they no longer determine a unique plane. Their cross product is zero and has no direction. Use Reset to restore two independent directions.'
              : paragraphs[step]}
          </p>
          {step >= 7 && zero && (
            <p className="lesson-important">
              In this collapsed case, there is no unique plane normal. A zero cross product carries
              no direction.
            </p>
          )}
          {step === 11 && (
            <>
              <Formula
                tex={String.raw`\mathbf u=(2,0,0),\quad\mathbf v=(${v.map((x) => fmt(x)).join(',')})`}
              />
              <Formula
                tex={String.raw`\mathbf ${reverse ? 'v' : 'u'}\times\mathbf ${reverse ? 'u' : 'v'}=(0,${fmt(normal[1])},${fmt(normal[2])})`}
              />
            </>
          )}
          {step >= 4 && (
            <Calculation
              label="Spanned area"
              value={fmt(area)}
              formula={
                step < 6
                  ? `2 × ${fmt(height)} = ${fmt(area)}`
                  : `2 × √(${fmt(height)}² + ${fmt(v[2])}²) ≈ ${fmt(area)}`
              }
            >
              <span>
                The base has length 2. Only the component of v perpendicular to u contributes to the
                height; its sideways component is excluded.
              </span>
            </Calculation>
          )}
          {step >= 7 && (
            <Calculation
              label="Normal’s length"
              value={fmt(area)}
              formula={`√(${normal.map((x) => `(${fmt(x)})²`).join(' + ')}) ≈ ${fmt(area)}`}
            >
              <span>
                The vector’s length is the square root of the sum of its squared components. It
                measures the same area.
              </span>
            </Calculation>
          )}
        </aside>
        <section className="lg-figure" aria-label="Cross-product 3D proof">
          <div className="lg-figure-top">
            <span>Follow the same two inputs</span>
            <button
              aria-label="Reset vector inputs"
              onClick={() => {
                setLean(0.6);
                setHeight(1.6);
                setTilt(0.9);
                setReverse(false);
                setSelection(null);
              }}
            >
              Reset
            </button>
          </div>
          <Suspense fallback={<div className="lg-loading">Preparing the 3D scene…</div>}>
            <Spatial
              kind="vectors"
              second={v}
              tilt={tilt}
              reveal={reveal}
              reverse={reverse}
              selection={selection}
              onSelect={setSelection}
            />
          </Suspense>
          <div className="lg-figure-controls">
            {step >= 5 && (
              <Range
                label="Sideways lean"
                value={lean}
                min={0}
                max={1.3}
                step={0.05}
                onChange={setLean}
              />
            )}{' '}
            {step >= 6 && (
              <Range
                label="Lift the second vector · t"
                value={tilt}
                min={-0.4}
                max={1.8}
                step={0.05}
                onChange={setTilt}
              />
            )}{' '}
            {step >= 10 && (
              <Range
                label="Perpendicular height"
                value={height}
                min={0}
                max={2}
                step={0.05}
                onChange={setHeight}
              />
            )}{' '}
            {step >= 8 && (
              <button aria-pressed={reverse} onClick={() => setReverse(!reverse)}>
                Reverse the input order
              </button>
            )}
            <p>
              Drag to turn the model. Changing the camera changes your view; the sliders change the
              input.
            </p>
          </div>
          <LiveExplanation>
            <p>
              {step === 0
                ? 'One input arrow: u = (2, 0, 0).'
                : step < 4
                  ? `The inputs start together. In this frame v = (${v.map((x) => fmt(x)).join(', ')}).`
                  : zero
                    ? 'The inputs are parallel. The parallelogram collapses to a line, so its area and the cross product are zero. The zero vector has no direction.'
                    : step < 7
                      ? `The spanned area is ${fmt(area)} square units. It does not depend on v’s sideways component.`
                      : `At these inputs, the result is (${normal.map((x) => fmt(x)).join(', ')}). Its length, ${fmt(area)}, equals the spanned area. ${reverse ? 'The input order is reversed.' : 'The order is u × v.'}`}
            </p>
          </LiveExplanation>
        </section>
      </div>
      {step === 11 && (
        <details className="lesson-support">
          <summary>See the same vectors in flat projections</summary>
          <Projections
            tilt={tilt}
            vector={v}
            reverse={reverse}
            selection={selection}
            onSelect={setSelection}
          />
        </details>
      )}
    </>
  );
}
