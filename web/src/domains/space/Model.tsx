import { useWorkerOperation } from '../../science/useWorkerOperation';
import reference from './reference-data.json';
import { lazy, Suspense, useState, useId, useMemo } from 'react';
import { useSvgTypography } from '../../components/diagram/useSvgTypography';
import { NumericExperiment, fmt } from '../../experiments/NumericExperiment';
export { fmt } from '../../experiments/NumericExperiment';
import {
  models,
  targets,
  AU,
  transferTargetAngle,
  transitDepth,
  orbitSamples,
  journey,
} from './models';
import type { ModelId, Values } from './models';
const OrbitView = lazy(() => import('./OrbitView'));
type OrbitInput = { speed: number; angle: number };
const startOrbit = () =>
  new Worker(new URL('../../science/orbit.worker.ts', import.meta.url), { type: 'module' });
const localOrbit = (
  input: OrbitInput,
): { backend: string; points: { x: number; y: number }[] } => ({
  backend: 'javascript',
  points: orbitSamples(input.speed, input.angle),
});
function OrbitFigure({ v }: { v: Values }) {
  const input = useMemo(() => ({ speed: v.speed, angle: v.angle }), [v.speed, v.angle]);
  const path = useWorkerOperation(input, startOrbit, localOrbit);
  return (
    <div data-compute-backend={path?.backend}>
      <Figure id="orbit" v={v} path={path?.points ?? []} />
    </div>
  );
}
function Figure({
  id,
  v,
  path = [],
}: {
  id: ModelId;
  v: Values;
  path?: { x: number; y: number }[];
}) {
  const gradient = useId();
  const typography = useSvgTypography(560);
  const model = models[id];
  if (id === 'distance')
    return (
      <svg
        {...typography}
        className="ws-figure"
        viewBox="0 0 560 330"
        role="img"
        aria-label="Logarithmic distance ladder"
      >
        {targets.map((t, i) => {
          const x =
            24 + (500 * (Math.log10(t.km) - 5)) / (Math.log10(targets[targets.length - 1].km) - 5);
          return (
            <g key={t.name}>
              <line
                x1={x}
                x2={x}
                y1={35 + i * 41}
                y2="292"
                stroke="#a4b3b8"
                strokeDasharray="3 4"
              />
              <circle
                cx={x}
                cy={35 + i * 41}
                r={v.target === i ? 8 : 4}
                fill={v.target === i ? '#f0ba70' : '#8cb8c7'}
              />
              <text
                x={x > 330 ? x - 13 : x + 13}
                y={40 + i * 41}
                textAnchor={x > 330 ? 'end' : 'start'}
              >
                {['Moon', 'Mars radius', 'Jupiter radius', 'Voyager 1990', '100 AU', 'Proxima'][i]}
              </text>
            </g>
          );
        })}
        <line x1="24" x2="524" y1="292" y2="292" stroke="#9fb0b9" />
        {[6, 8, 10, 12].map((exponent) => {
          const x = 24 + (500 * (exponent - 5)) / (Math.log10(targets[targets.length - 1].km) - 5);
          return (
            <g key={exponent}>
              <line x1={x} x2={x} y1="291" y2="298" stroke="#9fb0b9" />
              <text x={x} y="317" textAnchor="middle">
                10
                <tspan dy="-6" fontSize=".75em">
                  {exponent}
                </tspan>
              </text>
            </g>
          );
        })}
        <text x="529" y="317">
          km
        </text>
      </svg>
    );
  if (id === 'orbit' || id === 'transfer') {
    let pts: string[] = [];
    const outer = v.outer ?? 1;
    const scale = id === 'transfer' ? 118 / outer : 76;
    const cx = 280,
      cy = 150;
    const targetAngle = id === 'transfer' ? transferTargetAngle(outer, v.phase) : 0;
    if (id === 'transfer') {
      const a = (1 + outer) / 2,
        e = (outer - 1) / (outer + 1);
      pts = Array.from({ length: 181 }, (_, i) => {
        const t = (i * Math.PI) / 180,
          rr = (a * (1 - e * e)) / (1 + e * Math.cos(t));
        return `${cx + scale * rr * Math.cos(t)},${cy - scale * rr * Math.sin(t)}`;
      });
    } else {
      pts = path.map((p) => `${cx + p.x * scale},${cy - p.y * scale}`);
    }
    return (
      <svg
        {...typography}
        className="ws-figure"
        viewBox="0 0 560 300"
        role="img"
        aria-label={
          id === 'transfer'
            ? 'Transfer orbit with probe and moving destination'
            : 'Idealized central-body path'
        }
      >
        <defs>
          <clipPath id={gradient}>
            <rect width="560" height="300" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${gradient})`}>
          <circle cx={cx} cy={cy} r={scale} fill="none" stroke="#738d99" strokeDasharray="4 5" />
          {id === 'transfer' && (
            <circle
              cx={cx}
              cy={cy}
              r={outer * scale}
              fill="none"
              stroke="#738d99"
              strokeDasharray="4 5"
            />
          )}
          <circle cx={cx} cy={cy} r="10" fill="#f3bc66" />
          {id === 'transfer' && (
            <circle
              aria-hidden="true"
              data-target-position={targetAngle}
              cx={cx + outer * scale * Math.cos(targetAngle)}
              cy={cy - outer * scale * Math.sin(targetAngle)}
              r="9"
              fill="#5397d4"
              stroke="#b4d8f5"
            />
          )}
          <polyline points={pts.join(' ')} fill="none" stroke="#8bd3ce" strokeWidth="3" />
          <circle
            cx={Number(
              pts[id === 'transfer' ? Math.round(v.phase * (pts.length - 1)) : 0]?.split(',')[0] ??
                cx,
            )}
            cy={Number(
              pts[id === 'transfer' ? Math.round(v.phase * (pts.length - 1)) : 0]?.split(',')[1] ??
                cy,
            )}
            r="5"
            fill="#fff"
          />
        </g>
        <text x="16" y="22">
          {id === 'transfer'
            ? 'Sun · gold     Planet · blue     Probe · white'
            : 'Central body · schematic'}
        </text>
      </svg>
    );
  }
  if (id === 'transit')
    return (
      <svg
        {...typography}
        className="ws-figure"
        viewBox="0 0 560 360"
        role="img"
        aria-label="Planet crossing the face of a star, with a linked light curve"
      >
        <circle cx="280" cy="120" r="90" fill="#efba65" />
        <circle
          cx={280 + 90 * v.position}
          cy="120"
          r={90 * v.ratio}
          fill="#142632"
          stroke="#b8d2d8"
        />
        <text x="20" y="235">
          Planet radius: {fmt(v.ratio * 100)}% of stellar radius
        </text>
        <line x1="35" x2="525" y1="276" y2="276" stroke="#a9c0c4" />
        <polyline
          points={Array.from({ length: 151 }, (_, i) => {
            const x = -1.5 + (3 * i) / 150;
            return `${35 + (490 * i) / 150},${276 + (60 * transitDepth(v.ratio, x)) / (100 * v.ratio ** 2)}`;
          }).join(' ')}
          stroke="#80cfbf"
          strokeWidth="3"
          fill="none"
        />
        <circle
          cx={35 + (490 * (v.position + 1.5)) / 3}
          cy={276 + (60 * transitDepth(v.ratio, v.position)) / (100 * v.ratio ** 2)}
          r="5"
          fill="#f1be70"
        />
        <text x="35" y="264">
          Relative light loss
        </text>
      </svg>
    );
  if (id === 'energy') {
    const basis = v.basis === 1,
      vals = [0, 1, 2, 3].map(
        (event) => models.energy.calculate({ ...v, event })[basis ? 1 : 0].value,
      ),
      lo = basis ? -9 : 0,
      hi = basis ? 2 : 9;
    const x = (n: number) => 140 + (390 * (Math.log10(n) - lo)) / (hi - lo);
    return (
      <svg
        {...typography}
        className="ws-figure"
        viewBox="0 0 560 282"
        role="img"
        aria-label={
          basis
            ? 'Logarithmic comparison of rest energy fractions'
            : 'Logarithmic comparison of energies per event'
        }
      >
        <text x="15" y="23">
          {basis ? 'Fraction of initial rest energy (%)' : 'Energy per event (eV)'}
        </text>
        {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
          .filter((n) => n % 3 === 0 || n === hi)
          .map((n) => (
            <g key={n}>
              <line
                x1={x(10 ** n)}
                x2={x(10 ** n)}
                y1="38"
                y2="242"
                stroke="#617781"
                strokeDasharray="3 4"
              />
              <text x={x(10 ** n)} y="266" textAnchor="middle">{`10^${n}`}</text>
            </g>
          ))}
        {vals.map((e, i) => (
          <g key={i}>
            <text x="12" y={64 + i * 47}>
              {['Chemical', 'Fission', 'Fusion', 'Annihilation'][i]}
            </text>
            <line
              x1="140"
              x2={x(e)}
              y1={60 + i * 47}
              y2={60 + i * 47}
              stroke={v.event === i ? '#efb772' : '#79a6b2'}
              strokeWidth="7"
            />
            <circle cx={x(e)} cy={60 + i * 47} r="6" fill={v.event === i ? '#f0bd77' : '#8ad0c3'} />
          </g>
        ))}
      </svg>
    );
  }
  if (id === 'journey') {
    const j = journey(v);
    if (!j.valid)
      return <p className="ws-choice-detail">No valid cruise segment for these assumptions.</p>;
    const x = (t: number) => 55 + (470 * t) / j.total;
    const points = [
      [0, 0],
      [v.ramp, v.beta],
      [v.ramp + j.coast, v.beta],
      ...(v.stop === 1 ? [[j.total, 0]] : []),
    ];
    return (
      <svg
        {...typography}
        className="ws-figure"
        viewBox="0 0 560 250"
        role="img"
        aria-label="Prescribed acceleration cruise and braking speed profile"
      >
        <path d="M55 25V200H525" fill="none" stroke="#b0c0c2" />
        <polyline
          points={points.map(([t, b]) => `${x(t)},${200 - (160 * b) / 0.8}`).join(' ')}
          stroke="#8bd3ce"
          strokeWidth="4"
          fill="none"
        />
        <text x="60" y="20">
          Speed / c
        </text>
        <text x="525" y="233" textAnchor="end">
          {fmt(j.total)} years
        </text>
        <text x="55" y="233">
          0
        </text>
        <text x={x(v.ramp)} y="48" textAnchor="middle">
          {fmt(v.beta)}c
        </text>
      </svg>
    );
  }
  if (id === 'spin')
    return (
      <svg
        {...typography}
        className="ws-figure"
        viewBox="0 0 560 260"
        role="img"
        aria-label="Rotating habitat ring"
      >
        <ellipse
          cx="280"
          cy="130"
          rx="155"
          ry="82"
          stroke="#7fbdc8"
          strokeWidth="15"
          fill="none"
          transform="rotate(-18 280 130)"
        />
        <circle cx="280" cy="130" r="8" fill="#e4bf79" />
        <line x1="280" y1="130" x2="426" y2="83" stroke="#e4bf79" strokeDasharray="5 5" />
        <text x="316" y="115">
          {v.radius} m
        </text>
        <text x="18" y="235">
          {v.rpm} revolutions / minute
        </text>
      </svg>
    );
  const rows = model.calculate(v);
  const comparisons: Partial<
    Record<ModelId, { title: string; items: { label: string; value: number }[]; unit: string }>
  > = {
    mass: {
      title: 'Starting mass composition',
      items: [
        { label: 'Dry mass', value: v.dry },
        { label: 'Propellant', value: v.fuel },
      ],
      unit: 'kg',
    },
    power: { title: 'Available power and average load', items: rows.slice(0, 2), unit: 'W' },
    habitat: { title: 'Water passed through the loop', items: rows.slice(1), unit: 'kg' },
    comm: {
      title: 'Daily data balance',
      items: [
        { label: 'Generated', value: v.produce },
        { label: 'Downlink capacity', value: rows[1]?.value ?? 0 },
      ],
      unit: 'MB/day',
    },
    reliability: { title: 'Probability of full-system survival', items: rows, unit: '%' },
  };
  if (id === 'electric')
    return (
      <svg
        {...typography}
        className="ws-figure"
        viewBox="0 0 560 250"
        role="img"
        aria-label="Speed rises linearly with time under constant acceleration"
      >
        <path d="M50 25V210H530" stroke="#c5d0ce" fill="none" />
        <path d="M50 210L510 40" stroke="#88d4c9" strokeWidth="3" fill="none" />
        <text x="55" y="20">
          Speed (m/s)
        </text>
        <text x="500" y="32" textAnchor="end">
          {fmt(rows[0].value)}
        </text>
        <text x="530" y="237" textAnchor="end">
          {v.days} days
        </text>
        <text x="45" y="237">
          0
        </text>
      </svg>
    );
  const comparison = comparisons[id];
  if (!comparison) return null;
  const max = Math.max(1, ...comparison.items.map((x) => x.value));
  return (
    <div className="ws-bars" role="img" aria-label={comparison.title}>
      <h4>{comparison.title}</h4>
      {comparison.items.map((a) => (
        <div key={a.label}>
          <span>{a.label}</span>
          <strong>
            {fmt(a.value)} {comparison.unit}
          </strong>
          <div className="ws-bar-track">
            <i style={{ width: `${(100 * a.value) / max}%` }} />
          </div>
        </div>
      ))}
      <small>
        All bars share the same linear scale, from zero to {fmt(max)} {comparison.unit}.
      </small>
    </div>
  );
}
export function ModelView({
  id,
  saved,
  change,
}: {
  id: ModelId;
  saved: unknown;
  change: (v: Values) => void;
}) {
  const [spatial, setSpatial] = useState(false);
  return (
    <NumericExperiment
      model={models[id]}
      saved={saved}
      change={change}
      formatControl={(key, n) => {
        if (key === 'target') return targets[n].name;
        if (key === 'event') return ['Chemical', 'Fission', 'Fusion', 'Annihilation'][n];
        if (key === 'basis') return ['Per microscopic event', 'Fraction of rest energy'][n];
        if (key === 'stop') return ['Flyby', 'Stop at destination'][n];
      }}
    >
      {(v) => (
        <>
          {id === 'orbit' ? <OrbitFigure v={v} /> : <Figure id={id} v={v} />}
          {id === 'orbit' && (
            <>
              <button aria-expanded={spatial} onClick={() => setSpatial(!spatial)}>
                {spatial ? 'Hide solar system' : 'Explore the solar system in 3D'}
              </button>
              {spatial && (
                <Suspense fallback={<p>Preparing the 3D scene…</p>}>
                  <OrbitView />
                </Suspense>
              )}
            </>
          )}
          {id === 'distance' && (
            <p className="ws-source-line">
              {targets[v.target].source.startsWith('https://') ? (
                <a href={targets[v.target].source}>Source for selected distance ↗</a>
              ) : (
                targets[v.target].source
              )}
            </p>
          )}
          {id === 'distance' && (
            <div className="ws-speed-presets">
              <span>Example cruise speeds</span>
              {[
                [0.00005, '15 km/s'],
                [0.001, '0.001c'],
                [0.1, '0.1c'],
                [0.6, '0.6c'],
              ].map(([speed, label]) => (
                <button key={label} onClick={() => change({ ...v, beta: Number(speed) })}>
                  {label}
                </button>
              ))}
            </div>
          )}
          {id === 'comm' && (
            <div className="ws-speed-presets">
              <span>Signal distance</span>
              <button onClick={() => change({ ...v, distance: 0.00257 })}>Moon · 0.00257 AU</button>
              <button onClick={() => change({ ...v, distance: 1 })}>1 AU</button>
            </div>
          )}
          {id === 'transit' && (
            <div className="ws-source-line">
              <button
                onClick={() =>
                  change({ ...v, ratio: reference.exoplanet.radiusRatio, position: 0 })
                }
              >
                Use TRAPPIST-1 d observation
              </button>
              <p>
                Archive solution: radius ratio 0.06063 ± 0.00052; measured depth 0.3676 ± 0.0063%.{' '}
                <a href={reference.exoplanet.source}>Inspect reference ↗</a>
              </p>
            </div>
          )}
        </>
      )}
    </NumericExperiment>
  );
}
export const referenceDistance = AU;
