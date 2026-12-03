import { GuidedReading } from '../lesson/GuidedReading';
import { standaloneNarratives } from './standaloneNarratives';
import { lazy, Suspense } from 'react';
import { fmt, surface, surfaceSlope } from './spatialMath';
import { useLearningValue } from './state';
import { Range } from './shared';
import { useSvgTypography } from '../diagram/useSvgTypography';
const Spatial = lazy(() => import('./Spatial'));
function SlicePlot({ x, y }: { x: number; y: number }) {
  const typography = useSvgTypography(430);
  const p = (a: number, b: number) => [34 + ((a + 2.5) / 5) * 362, 158 - b * 52],
    d = Array.from({ length: 101 }, (_, i) => {
      const a = -2.5 + (5 * i) / 100;
      return `${i ? 'L' : 'M'}${p(a, surface(a, y)).join(' ')}`;
    }).join(' '),
    at = p(x, surface(x, y));
  return (
    <svg
      {...typography}
      className="responsive-plot"
      viewBox="0 0 430 260"
      role="img"
      aria-label={`Slice at y=${fmt(y, 2)}. At x=${fmt(x, 2)}, height=${fmt(surface(x, y))} and x slope=${fmt(surfaceSlope(x))}.`}
    >
      <path d={`M34 158 H398 M215 20 V222`} fill="none" stroke="#d2d7d0" />
      <path d={d} fill="none" stroke="#a76834" strokeWidth="3" />
      <path
        d={`M${p(x - 1, surface(x, y) - surfaceSlope(x)).join(' ')} L${p(x + 1, surface(x, y) + surfaceSlope(x)).join(' ')}`}
        stroke="#a43f6d"
        fill="none"
        strokeWidth="2.5"
      />
      <circle cx={at[0]} cy={at[1]} r="6" fill="#a43f6d" stroke="#fffdf6" strokeWidth="2" />
      <text x="398" y="181">
        x
      </text>
      <text x="225" y="24">
        height
      </text>
      <text x="32" y="242">
        −2.5
      </text>
      <text x="211" y="242">
        0
      </text>
      <text x="377" y="242">
        2.5
      </text>
    </svg>
  );
}
export default function Surface() {
  const [x, setX] = useLearningValue('x', 1),
    [y, setY] = useLearningValue('y', 0.8);
  return (
    <>
      <div className="lg-surface-layout">
        <aside className="lg-slice-card">
          <GuidedReading steps={standaloneNarratives.surface} frameKey="surface-reading" />
          <SlicePlot x={x} y={y} />
          <div className="lg-slice-caption">
            <span className="lg-dot" style={{ background: '#a76834' }} /> Surface cross-section{' '}
            <span className="lg-dot" style={{ background: '#a43f6d' }} /> Tangent at P
          </div>
          <div className="lg-slice-metrics">
            <div>
              <span>Height at P</span>
              <strong>{fmt(surface(x, y))}</strong>
            </div>
            <div>
              <span>Slope along x</span>
              <strong>{fmt(surfaceSlope(x))}</strong>
            </div>
          </div>
        </aside>
        <section className="lg-figure" aria-label="Surface and cutting plane">
          <Suspense fallback={<div className="lg-loading">Preparing the surface…</div>}>
            <Spatial kind="surface" x={x} y={y} />
          </Suspense>
          <div className="lg-figure-controls lg-two-controls">
            <Range
              label="Move the cutting plane · y"
              value={y}
              min={-2}
              max={2}
              step={0.05}
              onChange={setY}
            />
            <Range
              label="Move the point along it · x"
              value={x}
              min={-2}
              max={2}
              step={0.05}
              onChange={setX}
            />
          </div>
        </section>
      </div>
      <p className="lg-caption">
        At the selected point, height is {fmt(surface(x, y))} and x slope is {fmt(surfaceSlope(x))}.
        The surface mesh is sampled; these readouts use the exact function. Turning the camera
        changes the view, not the cut.
      </p>
    </>
  );
}
