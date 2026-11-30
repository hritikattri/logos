import { useId } from 'react';
import { exponential, fmt, inputChange, matchingBase } from './model';
import type { Experiment, Part } from './model';

const teal = '#168183',
  gold = '#90620d',
  pink = '#af496b';
const points = (
  fn: (x: number) => number,
  lo: number,
  hi: number,
  x: (n: number) => number,
  y: (n: number) => number,
) =>
  Array.from({ length: 121 }, (_, i) => {
    const t = lo + ((hi - lo) * i) / 120;
    return `${x(t)},${y(fn(t))}`;
  }).join(' ');
export function Plot({ part, experiment: e }: { part: Part; experiment: Experiment }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className="eu-plot"
      viewBox="0 0 640 360"
      role="img"
      aria-label={
        part === 'calibrate'
          ? 'Finite relative growth coefficient versus base. Shrinking the nudge moves the base with coefficient one toward e.'
          : 'Exponential amount versus time. The finite secant and instantaneous tangent measure different rates.'
      }
    >
      <defs>
        <clipPath id={id}>
          <rect x="68" y="34" width="506" height="258" />
        </clipPath>
      </defs>
      {part === 'calibrate' ? (
        <CalibrationPlot e={e} clip={id} />
      ) : (
        <GrowthPlot part={part} e={e} clip={id} />
      )}
    </svg>
  );
}
function GrowthPlot({ part, e, clip }: { part: Part; e: Experiment; clip: string }) {
  const clock = part === 'clock',
    base = clock ? Math.exp(e.rate) : e.base,
    initial = clock ? e.initial : 1;
  const h = inputChange(e.slider),
    lo = clock ? 0 : -0.5,
    hi = clock ? 2.25 : 3;
  const value = (time: number) => initial * Math.exp(Math.log(base) * time),
    maximum = Math.max(value(lo), value(hi), 1) * 1.13;
  const X = (n: number) => 68 + ((n - lo) / (hi - lo)) * 506,
    Y = (n: number) => 292 - (n / maximum) * 250;
  const m = exponential(base, e.time, h, initial),
    span = 0.35;
  return (
    <>
      {[0.25, 0.5, 0.75, 1].map((fraction) => (
        <g key={fraction}>
          <line
            x1="68"
            x2="574"
            y1={Y(maximum * fraction)}
            y2={Y(maximum * fraction)}
            stroke="#dbe4d1"
          />
          <text x="57" y={Y(maximum * fraction) + 4} textAnchor="end" className="eu-tick">
            {fmt(maximum * fraction, 2)}
          </text>
        </g>
      ))}
      <path d="M68 34V292H574" fill="none" stroke="#8ba57a" />
      {(clock ? [0, 0.5, 1, 1.5, 2] : [-0.5, 0, 1, 2, 3]).map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1="292" y2="298" stroke="#8ba57a" />
          <text x={X(t)} y="318" textAnchor="middle" className="eu-tick">
            {t}
          </text>
        </g>
      ))}
      <g clipPath={`url(#${clip})`}>
        <polyline points={points(value, lo, hi, X, Y)} fill="none" stroke={teal} strokeWidth="3" />
        <line
          x1={X(e.time)}
          x2={X(e.time)}
          y1="292"
          y2={Y(m.value)}
          stroke={teal}
          strokeDasharray="4 5"
        />
        {!clock && (
          <>
            <line
              x1={X(e.time)}
              x2={X(e.time + h)}
              y1={Y(m.value)}
              y2={Y(m.next)}
              stroke={gold}
              strokeWidth="3"
            />
            <path
              d={`M${X(e.time)} ${Y(m.value)} H${X(e.time + h)} V${Y(m.next)}`}
              fill="none"
              stroke={gold}
              strokeDasharray="3 4"
            />
            <circle
              cx={X(e.time + h)}
              cy={Y(m.next)}
              r="5"
              fill="#fafcf4"
              stroke={gold}
              strokeWidth="2"
            />
          </>
        )}
        {(e.tangent || clock) && (
          <line
            x1={X(e.time - span)}
            x2={X(e.time + span)}
            y1={Y(m.value - m.derivative * span)}
            y2={Y(m.value + m.derivative * span)}
            stroke={pink}
            strokeWidth="3"
            strokeDasharray="7 4"
          />
        )}
        <circle cx={X(e.time)} cy={Y(m.value)} r="5" fill={teal} />
      </g>
      <text x="74" y="22" className="eu-axis-title">
        AMOUNT
      </text>
      <text x="574" y="345" textAnchor="end" className="eu-axis-title">
        TIME t
      </text>
      <text x="74" y="345" className="eu-tick">
        {clock && e.rate < 0
          ? 'The amount stays positive while its slope is negative.'
          : 'Read the labeled values; the vertical range fits the curve.'}
      </text>
    </>
  );
}
function CalibrationPlot({ e, clip }: { e: Experiment; clip: string }) {
  const h = inputChange(e.slider),
    X = (n: number) => 68 + ((n - 0.5) / 3.5) * 506,
    Y = (n: number) => 292 - ((n + 0.8) / 4) * 250;
  const coefficient = (a: number) => exponential(a, 0, h).coefficient,
    m = coefficient(e.base),
    match = matchingBase(h);
  return (
    <>
      {[-0.5, 0, 1, 2, 3].map((n) => (
        <g key={n}>
          <line
            x1="68"
            x2="574"
            y1={Y(n)}
            y2={Y(n)}
            stroke={n === 1 ? gold : '#d9e3ce'}
            strokeDasharray={n === 1 ? '5 5' : undefined}
          />
          <text x="56" y={Y(n) + 5} textAnchor="end" className="eu-tick">
            {n}
          </text>
        </g>
      ))}
      <path d="M68 34V292H574" fill="none" stroke="#8ba57a" />
      {[0.5, 1, 2, 3, 4].map((a) => (
        <g key={a}>
          <text x={X(a)} y="317" textAnchor="middle" className="eu-tick">
            {a}
          </text>
          <line x1={X(a)} x2={X(a)} y1="292" y2="298" stroke="#8ba57a" />
        </g>
      ))}
      <g clipPath={`url(#${clip})`}>
        <polyline
          points={points(coefficient, 0.5, 4, X, Y)}
          fill="none"
          stroke={teal}
          strokeWidth="3"
        />
        {e.tangent && (
          <polyline
            points={points(Math.log, 0.5, 4, X, Y)}
            fill="none"
            stroke={pink}
            strokeWidth="2"
            strokeDasharray="5 5"
          />
        )}
        <line x1={X(match)} x2={X(match)} y1={Y(1)} y2="292" stroke={gold} strokeDasharray="4 5" />
        <circle cx={X(match)} cy={Y(1)} r="7" fill="#fcfcf5" stroke={gold} strokeWidth="2" />
        <line
          x1={X(e.base)}
          x2={X(e.base)}
          y1={Y(m)}
          y2="292"
          stroke={teal}
          strokeDasharray="3 4"
        />
        <circle cx={X(e.base)} cy={Y(m)} r="5" fill={teal} />
      </g>
      <text x="74" y="22" className="eu-axis-title">
        RELATIVE FINITE RATE cₕ(a)
      </text>
      <text x="574" y="345" textAnchor="end" className="eu-axis-title">
        BASE a
      </text>
      <text x="74" y="345" className="eu-tick">
        The ring marks the base that hits 1 for this particular h.
      </text>
    </>
  );
}
