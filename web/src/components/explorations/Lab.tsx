import { Calculation, LiveExplanation } from '../lesson/Explanation';
import { currentObservation } from './observations';
import { useId } from 'react';
import { Scene, useScene, WorldPath } from '../diagram/Scene';
import { Button } from '../ui';
import { buildModel, teal } from './models';
import type { LabResult, LabSpec, LabValues } from './types';
import './styles.css';
const number = (n: number) => Number(n.toFixed(3)).toString();
function wrapLabel(text: string, width: number) {
  const max = Math.max(12, Math.floor(width / 7));
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    if (lines[lines.length - 1].length + word.length + 1 > max && lines[lines.length - 1])
      lines.push(word);
    else lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + word;
  }
  return lines;
}
function Plot({ model }: { model: LabResult }) {
  const view = useScene(),
    id = useId(),
    p = view.project;
  const left = p([model.x[0], 0])[0],
    right = p([model.x[1], 0])[0];
  const top = p([0, model.y[1]])[1],
    bottom = p([0, model.y[0]])[1];
  const axisX = Math.max(left, Math.min(right, p([0, 0])[0])),
    axisY = Math.max(top, Math.min(bottom, p([0, 0])[1]));
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x={left} y={top} width={right - left} height={bottom - top} />
        </clipPath>
      </defs>
      <g aria-hidden="true">
        <line x1={left} x2={right} y1={axisY} y2={axisY} stroke="#919c94" />
        <line x1={axisX} x2={axisX} y1={top} y2={bottom} stroke="#919c94" />
        {Array.from({ length: 5 }, (_, i) => {
          const x = model.x[0] + (i * (model.x[1] - model.x[0])) / 4,
            y = model.y[0] + (i * (model.y[1] - model.y[0])) / 4;
          return (
            <g key={i}>
              <text x={p([x, 0])[0]} y={bottom + 22} textAnchor="middle">
                {number(x)}
              </text>
              <text x={left - 8} y={p([0, y])[1] + 5} textAnchor="end">
                {number(y)}
              </text>
            </g>
          );
        })}
        <text
          x={(left + right) / 2}
          y={bottom + 48}
          textAnchor="middle"
          className="exploration-axis-label"
        >
          {wrapLabel(model.xLabel, right - left).map((line, i) => (
            <tspan key={i} x={(left + right) / 2} dy={i ? 18 : 0}>
              {line}
            </tspan>
          ))}
        </text>
        <text x={left} y={top - 32} className="exploration-axis-label">
          {wrapLabel(model.yLabel, right - left).map((line, i) => (
            <tspan key={i} x={left} dy={i ? 16 : 0}>
              {line}
            </tspan>
          ))}
        </text>
      </g>
      <g clipPath={`url(#${id})`}>
        {model.polygons?.map((shape, i) => (
          <WorldPath
            key={`p${i}`}
            points={shape.points}
            closed
            fill={shape.color ?? teal}
            fillOpacity={0.17}
            stroke={shape.color ?? teal}
            strokeWidth={2}
          >
            <title>{shape.label}</title>
          </WorldPath>
        ))}
        {model.curves.map((curve, i) => (
          <WorldPath
            key={`c${i}`}
            points={curve.points}
            stroke={curve.color ?? teal}
            fill="none"
            strokeWidth={curve.dash ? 1.5 : 2.5}
            strokeDasharray={curve.dash ? '6 5' : undefined}
          >
            <title>{curve.label}</title>
          </WorldPath>
        ))}
        {model.arrows?.map((a, i) => {
          const from = p(a.from),
            to = p(a.to),
            dx = to[0] - from[0],
            dy = to[1] - from[1],
            length = Math.hypot(dx, dy),
            angle = Math.atan2(dy, dx),
            head = Math.min(11, length * 0.4);
          return (
            <g key={`a${i}`} stroke={a.color ?? teal} fill={a.color ?? teal}>
              <title>{a.label}</title>
              <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeWidth={3} />
              <path
                d={`M${to[0]} ${to[1]} L${to[0] - head * Math.cos(angle - 0.4)} ${to[1] - head * Math.sin(angle - 0.4)} L${to[0] - head * Math.cos(angle + 0.4)} ${to[1] - head * Math.sin(angle + 0.4)} Z`}
              />
            </g>
          );
        })}
        {model.dots?.map((d, i) => (
          <circle key={`d${i}`} cx={p(d.point)[0]} cy={p(d.point)[1]} r={5} fill={d.color ?? teal}>
            <title>{d.label}</title>
          </circle>
        ))}
      </g>
    </>
  );
}
export function ExplorationLab({
  spec,
  values,
  onChange,
}: {
  spec: LabSpec;
  values: LabValues;
  onChange: (v: LabValues) => void;
}) {
  const model = buildModel(spec, values);
  const vectorControls = spec.kind === 'linear' && ['vectors', 'span', 'eigen'].includes(spec.mode);
  const primaryKeys =
    spec.kind === 'linear'
      ? vectorControls
        ? ['x', 'y']
        : ['a', 'b', 'c', 'd']
      : spec.controls.map((c) => c.key);
  const controls = (items: LabSpec['controls']) => (
    <div className="exploration-controls">
      {items.map((c) => (
        <label key={c.key}>
          {c.label}
          <output>{number(values[c.key])}</output>
          <input
            type="range"
            aria-label={c.label}
            min={c.min}
            max={c.max}
            step={c.step}
            value={values[c.key]}
            onChange={(e) => onChange({ ...values, [c.key]: Number(e.target.value) })}
          />
        </label>
      ))}
    </div>
  );
  const secondary = spec.controls.filter((c) => !primaryKeys.includes(c.key));
  const equal = ['linear', 'space', 'dot', 'cross', 'synchronization'].includes(spec.kind);
  const legend = [
    ...new Map(
      [...model.curves, ...(model.arrows ?? []), ...(model.polygons ?? [])]
        .filter((item) => !item.label.includes('grid'))
        .map((item) => [item.label, item]),
    ).values(),
  ].slice(0, 7);
  return (
    <section className="exploration-lab" aria-label={spec.title}>
      <header>
        <h3>{spec.title}</h3>
        <Button
          variant="quiet"
          onClick={() => onChange(Object.fromEntries(spec.controls.map((c) => [c.key, c.initial])))}
        >
          Reset experiment
        </Button>
      </header>
      {spec.context && <p className="lesson-model-context">{spec.context}</p>}
      <Scene
        title={spec.title}
        description={currentObservation(spec, values, model)}
        height={equal ? 340 : 390}
        camera={{
          x: model.x,
          y: model.y,
          padding: equal ? 48 : 72,
          equal,
        }}
      >
        <Plot model={model} />
      </Scene>
      <ul className="exploration-legend" aria-label="Diagram legend">
        {legend.map((item) => (
          <li key={item.label}>
            <span style={{ background: item.color ?? teal }} />
            {item.label}
          </li>
        ))}
      </ul>
      {controls(spec.controls.filter((c) => primaryKeys.includes(c.key)))}
      {secondary.length > 0 && (
        <details>
          <summary>
            {vectorControls ? 'Change the two directions' : 'Change the test vector'}
          </summary>
          {controls(secondary)}
        </details>
      )}
      <dl className="exploration-readouts" aria-label="Current measurements">
        {model.readouts.map((r) => (
          <div key={r.label}>
            {r.calculation ? (
              <>
                <dt className="sr-only">{r.label}</dt>
                <dd>
                  <Calculation label={r.label} value={r.value} formula={r.calculation.formula}>
                    {r.calculation.explanation}
                  </Calculation>
                </dd>
              </>
            ) : (
              <>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </>
            )}
          </div>
        ))}
      </dl>
      <LiveExplanation>
        <p>{currentObservation(spec, values, model)}</p>
      </LiveExplanation>
      <details>
        <summary>Model assumptions and numerical details</summary>
        <p>{model.explanation}</p>
        <p>{spec.caption}</p>
        <p>
          The diagram clips to its displayed axes; values outside the window can still appear in the
          readouts. Displayed decimals are rounded.
        </p>
      </details>
    </section>
  );
}
