import { useId } from 'react';
import { useSvgTypography } from '../../components/diagram/useSvgTypography';
import { Plot, Point, ink } from '../../components/research/Plot';
import type { Values } from '../../components/research/types';
import type { ComponentType, ReactNode } from 'react';
import * as m from './models';

const W = 600,
  H = 360;

/** Same label-scaling contract as Plot, so hand-drawn scenes match the plots. */
function Frame({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  const typography = useSvgTypography(W);
  return (
    <svg
      {...typography}
      className="study-svg study-tall"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-labelledby={id}
    >
      <title id={id}>{title}</title>
      {children}
    </svg>
  );
}

// ---------------------------------------------------------------- 1 · circle
// Cosine is the ACROSS. Sine is the height. The triangle makes that unavoidable.
function Circle({ values: v }: { values: Values }) {
  const cx = 160,
    cy = 180,
    r = 118;
  const th = v.theta;
  const px = cx + r * Math.cos(th),
    py = cy - r * Math.sin(th);
  const showSine = v.show === 1;
  return (
    <>
      <Frame title="A point on a circle of radius one, with its across-distance marked">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink.rule} strokeWidth="1.5" />
        <line x1={cx - r - 16} x2={cx + r + 16} y1={cy} y2={cy} stroke={ink.rule} />
        <line x1={cx} x2={cx} y1={cy - r - 16} y2={cy + r + 16} stroke={ink.rule} />
        <path
          d={`M${cx} ${cy} L${px} ${py} L${px} ${cy} Z`}
          fill={ink.teal}
          fillOpacity="0.1"
          stroke="none"
        />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={ink.muted} strokeWidth="2" />
        <line x1={cx} y1={cy} x2={px} y2={cy} stroke={ink.teal} strokeWidth="5" />
        {showSine && <line x1={px} y1={cy} x2={px} y2={py} stroke={ink.pink} strokeWidth="4" />}
        <circle cx={px} cy={py} r="6" fill={ink.gold} />
        <text x={cx + (px - cx) / 2} y={cy + 22} textAnchor="middle" fill={ink.teal}>
          cos θ — the across
        </text>
        {showSine && (
          <text x={px + 10} y={cy + (py - cy) / 2} fill={ink.pink}>
            sin θ — the height
          </text>
        )}
        <text x={cx - r} y={cy - r - 24}>
          radius = 1, so cos θ is a distance, not a ratio
        </text>
      </Frame>
      <Plot
        title="The across-distance plotted against the angle turned through"
        xlim={[0, 2 * Math.PI]}
        ylim={[-1.3, 1.3]}
        xLabel="angle θ (radians)"
        yLabel="cos θ"
        curves={[
          { fn: (a) => Math.cos(a) },
          ...(showSine ? [{ fn: Math.sin, color: ink.pink }] : []),
        ]}
      >
        {(s) => <Point x={s.x(th)} y={s.y(Math.cos(th))} color={ink.gold} />}
      </Plot>
    </>
  );
}

// ---------------------------------------------------------------- 2 · rate
// The chapter that answers "why a multiplication and not a sum".
const LAWS: m.AngleLaw[] = ['linear', 'quadratic', 'offset'];

function Rate({ values: v }: { values: Values }) {
  const kind = LAWS[v.law];
  const crests = m.crestPositions(kind, v.k, v.phi, 6).filter((x) => x <= 10);
  const gaps = m.crestGaps(kind, v.k, v.phi, 5).filter((g) => Number.isFinite(g));
  const even = m.gapsAreEqual(gaps);
  const maxGap = Math.max(...gaps, 1);
  return (
    <>
      <Plot
        title="The wave produced by the selected angle rule"
        xlim={[0, 10]}
        ylim={[-1.4, 1.4]}
        xLabel="distance walked x (m)"
        yLabel="height"
        curves={[{ fn: (x) => Math.cos(m.angleLaw(kind, Math.max(x, 0), v.k, v.phi)) }]}
      >
        {(s) => (
          <>
            {crests.map((x) => (
              <Point key={x} x={s.x(x)} y={s.y(1)} color={ink.gold} />
            ))}
          </>
        )}
      </Plot>
      <Frame title="The distance between one crest and the next, for each successive pair">
        <text x="24" y="34" fill={even ? ink.teal : ink.pink}>
          {even
            ? 'every gap identical — this has one wavelength'
            : 'gaps shrinking — no wavelength'}
        </text>
        {gaps.map((g, i) => {
          const h = (g / maxGap) * 210;
          return (
            <g key={i}>
              <rect
                x={70 + i * 100}
                y={300 - h}
                width="54"
                height={h}
                fill={even ? ink.teal : ink.pink}
                fillOpacity="0.55"
              />
              <text x={97 + i * 100} y={320} textAnchor="middle">
                {g.toFixed(3)} m
              </text>
              <text x={97 + i * 100} y={340} textAnchor="middle" fill={ink.muted}>
                gap {i + 1}
              </text>
            </g>
          );
        })}
      </Frame>
    </>
  );
}

// ---------------------------------------------------------------- 3 · k-lambda
function KLambda({ values: v }: { values: Values }) {
  const k = m.waveNumber(v.lambda);
  const angle = m.angleLaw('linear', v.walk, k);
  const ticks = [0, 1, 2, 3, 4];
  return (
    <>
      <Plot
        title="One wave, with the walked distance marked"
        xlim={[0, 4 * v.lambda]}
        ylim={[-1.4, 1.4]}
        xLabel="distance walked (m)"
        yLabel="height"
        curves={[{ fn: (x) => Math.cos(k * x) }]}
      >
        {(s) => (
          <>
            <line
              x1={s.x(v.walk)}
              x2={s.x(v.walk)}
              y1={s.y(-1.4)}
              y2={s.y(1.4)}
              stroke={ink.gold}
              strokeDasharray="4 5"
            />
            <Point x={s.x(v.walk)} y={s.y(Math.cos(angle))} color={ink.gold} />
          </>
        )}
      </Plot>
      <Frame title="The same positions measured in metres and in radians of angle">
        {ticks.map((n) => {
          const x = 60 + (n / 4) * 480;
          return (
            <g key={n}>
              <line x1={x} x2={x} y1="96" y2="112" stroke={ink.rule} />
              <text x={x} y="88" textAnchor="middle">
                {(n * v.lambda).toFixed(1)} m
              </text>
              <line x1={x} x2={x} y1="196" y2="212" stroke={ink.rule} />
              <text x={x} y="236" textAnchor="middle">
                {n === 0 ? '0' : `${2 * n}π`}
              </text>
            </g>
          );
        })}
        <line x1="60" x2="540" y1="104" y2="104" stroke={ink.rule} />
        <line x1="60" x2="540" y1="204" y2="204" stroke={ink.rule} />
        <text x="60" y="64" fill={ink.muted}>
          where you are standing
        </text>
        <text x="60" y="176" fill={ink.muted}>
          angle the cosine has been handed
        </text>
        <line x1="60" x2="180" y1="146" y2="146" stroke={ink.teal} strokeWidth="2" />
        <text x="190" y="151" fill={ink.teal}>
          one cycle = {v.lambda.toFixed(1)} m = 2π rad → k = {k.toFixed(3)} rad/m
        </text>
      </Frame>
    </>
  );
}

// ---------------------------------------------------------------- 4 · omega-f
function OmegaF({ values: v }: { values: Values }) {
  const omega = m.angularFrequency(v.f);
  const th = omega * v.t;
  const cx = 150,
    cy = 180,
    r = 104;
  return (
    <>
      <Frame title="A point bobbing in place, with the angle it has turned through">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink.rule} strokeWidth="1.5" />
        <line
          x1={cx}
          y1={cy}
          x2={cx + r * Math.cos(th)}
          y2={cy - r * Math.sin(th)}
          stroke={ink.teal}
          strokeWidth="3"
        />
        <circle cx={cx + r * Math.cos(th)} cy={cy - r * Math.sin(th)} r="6" fill={ink.gold} />
        <line x1={340} x2={340} y1={cy - r} y2={cy + r} stroke={ink.rule} />
        <circle cx={340} cy={cy - r * Math.cos(th)} r="7" fill={ink.gold} />
        <text x={360} y={cy - r * Math.cos(th) + 5}>
          the bobbing point
        </text>
        <text x="24" y="40">
          angle so far: {th.toFixed(2)} rad = {(th / (2 * Math.PI)).toFixed(2)} turns
        </text>
      </Frame>
      <Plot
        title="Height against time for the chosen frequency"
        xlim={[0, 4]}
        ylim={[-1.4, 1.4]}
        xLabel="time t (s)"
        yLabel="height"
        curves={[{ fn: (t) => Math.cos(omega * t) }]}
      >
        {(s) => <Point x={s.x(v.t)} y={s.y(Math.cos(th))} color={ink.gold} />}
      </Plot>
    </>
  );
}

export const scenes: Record<string, ComponentType<{ values: Values }>> = {
  circle: Circle,
  rate: Rate,
  'k-lambda': KLambda,
  'omega-f': OmegaF,
};
