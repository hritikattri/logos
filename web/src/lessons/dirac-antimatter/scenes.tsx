import { useId } from 'react';
import { MathText as M } from '../../components/Math';
import { Plot, Point, ink } from '../../components/research/Plot';
import type { Values } from '../../components/research/types';
import type { ComponentType, ReactNode } from 'react';
import * as m from './models';
const pairIndices = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];
const names = [String.raw`\alpha_x`, String.raw`\alpha_y`, String.raw`\alpha_z`, String.raw`\beta`];
function Frame({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <svg className="study-svg study-tall" viewBox="0 0 600 360" role="img" aria-labelledby={id}>
      <title id={id}>{title}</title>
      {children}
    </svg>
  );
}
function Energy({ values: v }: { values: Values }) {
  const E = m.energy(v.p);
  return (
    <Plot
      title="Relativistic positive and negative energy branches, with the classical approximation"
      xlim={[-4, 4]}
      ylim={[-5, 5]}
      xLabel="p / mc"
      yLabel="E / mc²"
      curves={[
        { fn: (p) => m.energy(p).total },
        { fn: (p) => -m.energy(p).total, color: ink.pink },
        { fn: (p) => 1 + (p * p) / 2, color: ink.gold, dash: true },
      ]}
    >
      {(s) => (
        <>
          <line
            x1={s.x(v.p)}
            x2={s.x(v.p)}
            y1={s.y(-5)}
            y2={s.y(5)}
            stroke={ink.muted}
            strokeDasharray="4 5"
          />
          <Point x={s.x(v.p)} y={s.y(E.total)} />
          <Point x={s.x(v.p)} y={s.y(-E.total)} color={ink.pink} />
          <text x={s.x(-3.8)} y={s.y(3.8)}>
            positive branch
          </text>
          <text x={s.x(-3.8)} y={s.y(-3.6)}>
            negative branch
          </text>
        </>
      )}
    </Plot>
  );
}
function Waves({ values: v }: { values: Values }) {
  const phase = m.wave(v.k, v.mass, 0, v.time),
    cx = 300,
    cy = 145,
    r = 87;
  return (
    <>
      <Plot
        title="Real and imaginary parts of a moving plane-wave phase"
        xlim={[-4, 4]}
        ylim={[-1.3, 1.3]}
        xLabel="position x"
        yLabel="amplitude"
        curves={[
          { fn: (x) => m.wave(v.k, v.mass, x, v.time).real },
          { fn: (x) => m.wave(v.k, v.mass, x, v.time).imag, color: ink.gold },
        ]}
      />
      <Frame title="The complex amplitude at x = 0 turns on a unit circle as time changes">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#bbcdb0" strokeWidth="1.5" />
        <path d="M170 145H430M300 25V265" stroke="#bdcdb3" />
        <line
          x1={cx}
          y1={cy}
          x2={cx + r * phase.real}
          y2={cy - r * phase.imag}
          stroke={ink.teal}
          strokeWidth="3"
        />
        <path
          d={`M${cx + r * phase.real} ${cy}V${cy - r * phase.imag}H${cx}`}
          stroke={ink.gold}
          strokeDasharray="4 5"
          fill="none"
        />
        <Point x={cx + r * phase.real} y={cy - r * phase.imag} />
        <text x="438" y="150">
          real
        </text>
        <text x="308" y="25">
          imaginary
        </text>
        <text x="38" y="35">
          AT x = 0
        </text>
        <text x="38" y="58">
          A complex number as a turning arrow
        </text>
        <text x="165" y="305">
          The arrow turns. Its length |ψ| stays 1.
        </text>
        <text x="165" y="333">
          Its squared length gives |ψ|², not its horizontal coordinate.
        </text>
      </Frame>
      <div className="study-mini-formula">
        <M tex={String.raw`\psi(x,t)=e^{i(kx-\omega t)},\quad\omega=\frac{k^2}{2m}`} display />
        <span>A phase wave moves. Its magnitude stays fixed.</span>
      </div>
    </>
  );
}
function Initial({ values: v }: { values: Values }) {
  return (
    <div className="study-double-plot">
      <Plot
        title="Same starting position, different initial velocities"
        xlim={[0, 6.28]}
        ylim={[-2.5, 2.5]}
        xLabel="time"
        yLabel="oscillator position"
        curves={[
          { fn: (t) => m.oscillator(t, 0), color: ink.gold },
          { fn: (t) => m.oscillator(t, v.velocity) },
        ]}
      />
      <Plot
        title="Squared amplitude versus a conserved, possibly negative Klein–Gordon density"
        xlim={[0, 6.28]}
        ylim={[-2.5, 8]}
        xLabel="time"
        yLabel="mixed mode"
        curves={[
          { fn: (t) => m.kgMode(v.mix, t).modulus },
          { fn: () => m.kgMode(v.mix, 0).density, color: ink.pink, dash: true },
        ]}
      >
        {(s) => <Point x={s.x(v.time)} y={s.y(m.kgMode(v.mix, v.time).modulus)} />}
      </Plot>
    </div>
  );
}
function Linearize({ values: v }: { values: Values }) {
  return (
    <>
      <Plot
        title="Scalar square versus required relativistic squared energy"
        xlim={[-3, 3]}
        ylim={[0, 17]}
        xLabel="momentum p"
        yLabel="squared energy"
        curves={[{ fn: (p) => p * p + 1 }, { fn: (p) => (v.a * p + v.b) ** 2, color: ink.gold }]}
      >
        {(s) => (
          <>
            <Point x={s.x(v.p)} y={s.y(v.p * v.p + 1)} />
            <Point x={s.x(v.p)} y={s.y((v.a * v.p + v.b) ** 2)} color={ink.gold} />
          </>
        )}
      </Plot>
      <div className="study-cross-term">
        <span>THE TERM THAT MUST DISAPPEAR</span>
        <M tex={String.raw`(\alpha\beta+\beta\alpha)p=${2 * v.a * v.b}p`} display />
      </div>
    </>
  );
}
function Reflections({ values: v }: { values: Values }) {
  const id = useId().replace(/:/g, ''),
    r = m.reflect(v.x, v.y, v.order),
    other = m.reflect(v.x, v.y, 1 - v.order),
    x = (a: number) => 300 + 60 * a,
    y = (a: number) => 180 - 60 * a;
  const arrow = (a: number[], color: string, dash = false) => (
    <line
      x1="300"
      y1="180"
      x2={x(a[0])}
      y2={y(a[1])}
      stroke={color}
      strokeWidth="3"
      strokeDasharray={dash ? '5 4' : undefined}
      markerEnd={`url(#${id}-${color.slice(1)})`}
    />
  );
  return (
    <Frame title="Apply two reflections to the same arrow in opposite orders">
      <defs>
        {[ink.muted, ink.gold, ink.teal, ink.pink].map((color) => (
          <marker
            key={color}
            id={`${id}-${color.slice(1)}`}
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0 0L6 3L0 6" fill={color} />
          </marker>
        ))}
      </defs>
      {[-2, -1, 0, 1, 2].map((a) => (
        <g key={a}>
          <line x1={x(a)} x2={x(a)} y1="30" y2="330" className="study-grid" />
          <line y1={y(a)} y2={y(a)} x1="150" x2="450" className="study-grid" />
        </g>
      ))}
      <line x1="150" x2="450" y1="330" y2="30" stroke={ink.gold} strokeDasharray="4 5" />
      <line x1="135" x2="465" y1="180" y2="180" stroke={ink.muted} />
      <line x1="300" x2="300" y1="20" y2="340" stroke={ink.muted} />
      <text x="462" y="176">
        x
      </text>
      <text x="307" y="26">
        y
      </text>
      {arrow([v.x, v.y], ink.muted)}
      {v.step >= 1 && arrow(r.first, ink.gold)}
      {v.step >= 2 && (
        <>
          {arrow(other.final, ink.pink, true)}
          {arrow(r.final, ink.teal)}
        </>
      )}
      <text x="25" y="35">
        {v.order === 0 ? 'S then Z' : 'Z then S'}
      </text>
      <text x="25" y="57">
        stage {v.step} / 2
      </text>
    </Frame>
  );
}
function Uncertainty({ values: v }: { values: Values }) {
  return (
    <div className="study-double-plot">
      <Plot
        title="Normalized position probability density"
        xlim={[-6, 6]}
        ylim={[0, 1.7]}
        xLabel="position x"
        yLabel="position density"
        curves={[{ fn: (x) => m.gaussian(x, v.sigma) }]}
      />
      <Plot
        title="Normalized momentum probability density"
        xlim={[-6, 6]}
        ylim={[0, 1.7]}
        xLabel="momentum p (ℏ = 1)"
        yLabel="momentum density"
        curves={[{ fn: (p) => m.gaussian(p, 1 / (2 * v.sigma)), color: ink.gold }]}
      />
    </div>
  );
}
function Matrices({ values: v }: { values: Values }) {
  const set = m.matrices(v.dimension),
    [a, b] = pairIndices[v.pair],
    result = m.anti(set[a], set[b]);
  return (
    <div className={`study-matrix-bench dim-${v.dimension}`}>
      <div>
        <span>FIRST COEFFICIENT</span>
        <M tex={`${names[a]}=${m.matrixTex(set[a])}`} display />
      </div>
      <div>
        <span>SECOND COEFFICIENT</span>
        <M tex={`${names[b]}=${m.matrixTex(set[b])}`} display />
      </div>
      <div className={m.norm(result) < 1e-10 ? 'study-matrix-pass' : 'study-matrix-fail'}>
        <span>DO THE MIXED TERMS CANCEL?</span>
        <M tex={`${names[a]}${names[b]}+${names[b]}${names[a]}`} display />
        <M tex={`=${m.matrixTex(result)}`} display />
      </div>
      <details className="study-matrix-products">
        <summary>Open the products: AB and BA</summary>
        <div>
          <M tex={`AB=${m.matrixTex(m.multiply(set[a], set[b]))}`} display />
          <M tex={`BA=${m.matrixTex(m.multiply(set[b], set[a]))}`} display />
        </div>
        <p>
          Compare corresponding entries, then add them. Reversing the order must negate every entry
          for this pair to cancel.
        </p>
      </details>
      <p>
        {m.norm(result) < 1e-10
          ? 'Every entry is zero. This pair cancels.'
          : 'Some entries survive. This pair fails the cancellation test.'}
      </p>
    </div>
  );
}
function Spin({ values: v }: { values: Values }) {
  const s = m.spinor(v.p, v.spin, v.branch);
  return (
    <Frame title="Four component weights and the positive and negative energy modes">
      <text x="36" y="30">
        COMPONENT WEIGHTS |ψⱼ|²
      </text>
      {s.probabilities.map((p, i) => (
        <g key={i}>
          <text x="35" y={75 + i * 54}>
            ψ{i + 1}
          </text>
          <rect x="78" y={56 + i * 54} width="260" height="25" rx="3" fill="#dce8d8" />
          <rect
            x="78"
            y={56 + i * 54}
            width={260 * p}
            height="25"
            rx="3"
            fill={i < 2 ? ink.teal : ink.pink}
          />
          <text x="350" y={75 + i * 54}>
            {p.toFixed(3)}
          </text>
        </g>
      ))}
      <line x1="470" x2="470" y1="55" y2="290" stroke={ink.muted} />
      {[1, -1].map((branch) => (
        <g key={branch}>
          <line
            x1="438"
            x2="520"
            y1={branch === 1 ? 95 : 250}
            y2={branch === 1 ? 95 : 250}
            stroke={branch === 1 ? ink.teal : ink.pink}
            strokeWidth="3"
          />
          <text x="427" y={branch === 1 ? 78 : 282}>
            {branch === 1 ? '+√(1+p²)' : '−√(1+p²)'}
          </text>
          {branch === v.branch && (
            <circle
              cx={v.spin === 1 ? 456 : 498}
              cy={branch === 1 ? 95 : 250}
              r="7"
              fill={branch === 1 ? ink.teal : ink.pink}
            />
          )}
        </g>
      ))}
      <text x="440" y="322">
        ↑ spin ↓
      </text>
      <text x="35" y="328">
        Weights add to one; the energy branches remain.
      </text>
    </Frame>
  );
}
function Sea({ values: v }: { values: Values }) {
  return (
    <Frame title="Removing one occupied negative energy electron creates a positive charge and positive energy vacancy">
      <text x="30" y="28">
        HISTORICAL MODEL · CHANGES FROM A FILLED REFERENCE
      </text>
      <line x1="70" x2="570" y1="150" y2="150" stroke={ink.muted} strokeDasharray="5 5" />
      <text x="28" y="155">
        E=0
      </text>
      {[-3, -2, -1, 1, 2].map((level) => (
        <g key={level}>
          <text x="30" y={154 - level * 48}>
            {level}
          </text>
          <line
            x1="75"
            x2="560"
            y1={150 - level * 48}
            y2={150 - level * 48}
            className="study-grid"
          />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={115 + i * 76}
              cy={150 - level * 48}
              r="10"
              fill={level < 0 && !(v.hole && level === -1 && i === 3) ? ink.teal : '#f5f7ec'}
              stroke={v.hole && level === -1 && i === 3 ? ink.pink : ink.muted}
              strokeWidth={v.hole && level === -1 && i === 3 ? 3 : 1}
            />
          ))}
        </g>
      ))}
      {v.hole === 1 && (
        <>
          <path d="M343 198L343 123" stroke={ink.pink} strokeWidth="2" strokeDasharray="5 4" />
          <text x="357" y="128" fill={ink.pink}>
            hole: ΔQ = +e, ΔE = +1
          </text>
        </>
      )}
      <text x="85" y="338">
        Each dot is a distinct state; equal energies can have multiple states.
      </text>
    </Frame>
  );
}
function Tracks({ values: v }: { values: Values }) {
  const tr = m.track(2, v.field, v.charge, v.direction, v.loss),
    scale = 65,
    cy = 180,
    cx = 300;
  const segment = (before: boolean) => {
    const radius = (before ? tr.before : tr.after) * scale,
      travel = (before ? -1 : 1) * v.direction,
      angle = before ? 0.76 : 0.95;
    return Array.from({ length: 65 }, (_, i) => {
      const t = (angle * i) / 64;
      const x = cx - tr.bend * radius * (1 - Math.cos(t)),
        y = cy - travel * radius * Math.sin(t);
      return `${i ? 'L' : 'M'}${x},${y}`;
    }).join(' ');
  };
  return (
    <Frame title="A charged-particle track bends more tightly after losing momentum in a lead plate">
      <defs>
        <pattern id="dirac-field" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M19 19l6 6m0-6l-6 6" stroke="#c7d5c1" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="25" y="20" width="550" height="310" fill="url(#dirac-field)" />
      <text x="36" y="40">
        B into the page ×
      </text>
      <rect x="25" y="174" width="550" height="12" fill="#c2c8b7" />
      <text x="40" y="170">
        lead plate
      </text>
      <path d={segment(true)} stroke={ink.gold} strokeWidth="4" fill="none" />
      <path d={segment(false)} stroke={ink.teal} strokeWidth="4" fill="none" />
      <circle cx="300" cy="180" r="5" fill={ink.pink} />
      <path
        d={`M490 ${v.direction === 1 ? 265 : 95}v${-v.direction * 65}m-7 ${v.direction * 10}l7 ${-v.direction * 10}l7 ${v.direction * 10}`}
        stroke={ink.teal}
        strokeWidth="2"
        fill="none"
      />
      <text x="430" y="300">
        {v.direction === 1 ? 'upward motion' : 'downward motion'}
      </text>
      <text x="40" y="345">
        Gold: before crossing. Teal: after crossing. Equal physical scale on both axes.
      </text>
    </Frame>
  );
}
function Time({ values: v }: { values: Values }) {
  const y = (t: number) => 180 - 64 * t,
    x = (t: number) => 300 + 38 * t;
  return (
    <Frame title="A forward-time positron and a reverse-oriented electron line connect the same events">
      <line x1="100" x2="540" y1="315" y2="315" stroke={ink.muted} />
      <line x1="120" x2="120" y1="325" y2="25" stroke={ink.muted} />
      <path d="M115 35l5-10l5 10" stroke={ink.muted} fill="none" />
      <text x="95" y="20">
        time
      </text>
      <text x="535" y="338">
        space
      </text>
      <line x1={x(-2)} x2={x(2)} y1={y(-2)} y2={y(2)} stroke={ink.teal} strokeWidth="3" />
      <circle cx={x(v.time)} cy={y(v.time)} r="8" fill={ink.pink} />
      <path d="M303 176l-6 8l-2-10" stroke={ink.gold} strokeWidth="3" fill="none" />
      <text x="335" y="160">
        fermion-line arrow
      </text>
      <text x="335" y="184">
        opposite to +time
      </text>
      <circle cx={x(-2)} cy={y(-2)} r="5" fill={ink.teal} />
      <circle cx={x(2)} cy={y(2)} r="5" fill={ink.teal} />
      <text x="160" y="35">
        {v.reading === 0
          ? 'Read upward: a positive-energy positron'
          : 'Read the orientation: reversed electron line'}
      </text>
      <text x="170" y="347">
        Same segment. Different reading. No signal sent to the past.
      </text>
    </Frame>
  );
}
function Universe({ values: v }: { values: Values }) {
  const rem = m.leftovers(100, v.excess, v.fraction);
  return (
    <>
      <Frame title="Centre-of-momentum pair annihilation and remaining matter and antimatter counts">
        <text x="30" y="30">
          ENERGY AND MOMENTUM BOOKKEEPING
        </text>
        <circle cx="160" cy="85" r="13" fill={ink.teal} />
        <text x="135" y="120">
          electron
        </text>
        <circle cx="440" cy="85" r="13" fill={ink.pink} />
        <text x="416" y="120">
          positron
        </text>
        <path
          d="M185 85H275m-10-6l10 6l-10 6M415 85H325m10-6l-10 6l10 6"
          stroke={ink.muted}
          fill="none"
        />
        <path
          d="M300 80l-7-12l14-12l-14-12l7-12M300 90l7 12l-14 12l14 12l-7 12"
          stroke={ink.gold}
          strokeWidth="3"
          fill="none"
        />
        <text x="318" y="49">
          γ
        </text>
        <text x="318" y="137">
          γ
        </text>
        <line x1="30" x2="570" y1="161" y2="161" stroke="#c8d9c3" />
        <text x="30" y="190">
          PAIR REMOVAL PRESERVES THE DIFFERENCE
        </text>
        <text x="30" y="226">
          matter
        </text>
        <rect x="145" y="209" width="400" height="24" rx="3" fill="#dde7d4" />
        <rect x="145" y="209" width={(rem.matter / 108) * 400} height="24" rx="3" fill={ink.teal} />
        <text x="30" y="273">
          antimatter
        </text>
        <rect x="145" y="256" width="400" height="24" rx="3" fill="#dde7d4" />
        <rect
          x="145"
          y="256"
          width={(rem.antimatter / 108) * 400}
          height="24"
          rx="3"
          fill={ink.pink}
        />
        <text x="145" y="316">
          Initial imbalance: {v.excess} per 100 pairs (enlarged for visibility)
        </text>
        <text x="145" y="340">
          The bars do not model the universe’s expansion or reaction rates.
        </text>
      </Frame>
    </>
  );
}
export const scenes: Record<string, ComponentType<{ values: Values }>> = {
  energy: Energy,
  waves: Waves,
  'initial-data': Initial,
  linearize: Linearize,
  reflections: Reflections,
  uncertainty: Uncertainty,
  matrices: Matrices,
  spin: Spin,
  sea: Sea,
  tracks: Tracks,
  time: Time,
  universe: Universe,
};
