import { useId } from 'react';
import type { Experiment, Rule } from './model';
import { chainModel, fmt, inputChange, productModel, sumModel } from './model';

const teal = '#17878a',
  gold = '#946510',
  coral = '#b34b70',
  ink = '#304b3d';
export function Diagram({ rule, experiment }: { rule: Rule; experiment: Experiment }) {
  const marker = useId().replace(/:/g, '');
  const h = inputChange(experiment.slider);
  const title =
    rule === 'sum'
      ? 'Signed output changes add head to tail'
      : rule === 'product'
        ? 'A rectangle with two changing sides'
        : 'An input change passes through the square map and then sine';
  return (
    <svg
      className="cf-diagram"
      viewBox="0 0 640 360"
      role="img"
      aria-label={`${title}. Input x equals ${fmt(experiment.x)}; nonzero input change h equals ${fmt(h)}.`}
    >
      <defs>
        <marker
          id={marker}
          markerWidth="7"
          markerHeight="7"
          refX="5"
          refY="3.5"
          orient="auto-start-reverse"
          markerUnits="userSpaceOnUse"
        >
          <path d="m0 0 6 3.5-6 3.5" fill="none" stroke="context-stroke" strokeWidth="1.5" />
        </marker>
        <pattern id={`${marker}-corner`} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M-1 1 1-1M0 6 6 0M5 7 7 5" stroke={coral} strokeWidth="1" />
        </pattern>
      </defs>
      {rule === 'sum' ? (
        <SumPicture experiment={experiment} marker={marker} />
      ) : rule === 'product' ? (
        <ProductPicture experiment={experiment} pattern={`${marker}-corner`} />
      ) : (
        <ChainPicture experiment={experiment} marker={marker} />
      )}
    </svg>
  );
}
function Arrow({
  from,
  to,
  y,
  color,
  marker,
}: {
  from: number;
  to: number;
  y: number;
  color: string;
  marker: string;
}) {
  return Math.abs(to - from) < 0.1 ? (
    <circle cx={from} cy={y} r="3" fill={color} />
  ) : (
    <line
      x1={from}
      x2={to}
      y1={y}
      y2={y}
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
      markerEnd={`url(#${marker})`}
    />
  );
}
function SumPicture({ experiment: e, marker }: { experiment: Experiment; marker: string }) {
  const h = inputChange(e.slider),
    m = sumModel(e.x, h, e.coefficient),
    divisor = e.perUnit ? h : 1;
  const a = m.dp / divisor,
    b = m.dq / divisor,
    range = e.perUnit ? 20 : 10,
    scale = 425 / range,
    zero = 140 + (9 * scale) / (e.perUnit ? 1 : 2);
  const pos = (value: number) => zero + value * scale;
  const rows = [
    { label: e.perUnit ? 'Δp / h' : 'Δp', y: 87, from: 0, to: a, color: teal },
    { label: e.perUnit ? 'Δq / h' : 'Δq', y: 174, from: 0, to: b, color: gold },
  ];
  return (
    <>
      <text x="30" y="30" className="cf-svg-caption">
        {e.perUnit ? 'PER UNIT OF INPUT CHANGE' : 'ACTUAL, SIGNED OUTPUT CHANGES'}
      </text>
      <line x1={zero} x2={zero} y1="52" y2="291" stroke="#bdcbb4" strokeDasharray="4 5" />
      {rows.map((row) => (
        <g key={row.label}>
          <text x="30" y={row.y + 5} fill={row.color}>
            {row.label}
          </text>
          <line x1="140" x2="575" y1={row.y} y2={row.y} stroke="#d6dfcd" />
          <Arrow
            from={pos(row.from)}
            to={pos(row.to)}
            y={row.y}
            color={row.color}
            marker={marker}
          />
          <text x="585" y={row.y + 25} textAnchor="end" className="cf-svg-value">
            {fmt(row.to)}
          </text>
        </g>
      ))}
      <text x="30" y="268" fill={ink}>
        {e.perUnit ? 'Δy / h' : 'Δy'}
      </text>
      <line x1="140" x2="575" y1="260" y2="260" stroke="#d6dfcd" />
      <Arrow from={pos(0)} to={pos(a)} y={252} color={teal} marker={marker} />
      <Arrow from={pos(a)} to={pos(a + b)} y={266} color={gold} marker={marker} />
      <circle cx={pos(a + b)} cy="260" r="5" fill={ink} />
      <text x={zero} y="317" textAnchor="middle" className="cf-svg-small">
        0
      </text>
      <text x="585" y="303" textAnchor="end" className="cf-svg-value">
        total = {fmt(a + b)}
      </text>
      <text x="320" y="345" textAnchor="middle" className="cf-svg-small">
        A left-pointing change subtracts. Follow the two arrows in order.
      </text>
    </>
  );
}
function ProductPicture({ experiment: e, pattern }: { experiment: Experiment; pattern: string }) {
  const m = productModel(e.x, inputChange(e.slider), e.frozen),
    scale = Math.min(300 / (m.p + m.dp), 205 / (m.q + m.dq)),
    x = 150,
    base = 287;
  const w = m.p * scale,
    height = m.q * scale,
    dw = m.dp * scale,
    dh = m.dq * scale;
  return (
    <>
      <text x="30" y="30" className="cf-svg-caption">
        OUTPUT = WIDTH × HEIGHT
      </text>
      <rect x={x} y={base - height} width={w} height={height} fill="#dbe5d5" stroke="#a6baa0" />
      <rect x={x + w} y={base - height} width={dw} height={height} fill="#5faeb0" stroke={teal} />
      <rect x={x} y={base - height - dh} width={w} height={dh} fill="#ddbd75" stroke={gold} />
      <rect x={x + w} y={base - height - dh} width={dw} height={dh} fill="#f2d5de" stroke={coral} />
      <rect x={x + w} y={base - height - dh} width={dw} height={dh} fill={`url(#${pattern})`} />
      <text x={x + w / 2} y={base - height / 2 + 5} textAnchor="middle" fill={ink}>
        old area pq
      </text>
      <line x1={x} x2={x + w} y1={base + 19} y2={base + 19} stroke={teal} />
      <text x={x + w / 2} y={base + 42} textAnchor="middle" fill={teal}>
        p = {fmt(m.p, 3)}
      </text>
      <text x="130" y={base - height / 2} textAnchor="end" fill={gold}>
        q = {fmt(m.q, 3)}
      </text>
      <path d={`M${x + w + dw / 2} ${base - height / 2} H496`} stroke={teal} fill="none" />
      <text x="505" y={base - height / 2 + 5} fill={teal}>
        q Δp
      </text>
      {dh > 0.1 && (
        <>
          <path
            d={`M${x + w / 2} ${base - height - dh / 2} V${base - height - dh - 17}`}
            stroke={gold}
            fill="none"
          />
          <text x={x + w / 2} y={base - height - dh - 23} textAnchor="middle" fill={gold}>
            p Δq
          </text>
          <path
            d={`M${x + w + dw / 2} ${base - height - dh / 2} H496`}
            stroke={coral}
            fill="none"
          />
          <text x="505" y={base - height - dh / 2 - 5} fill={coral}>
            Δp Δq
          </text>
        </>
      )}
      <text x="320" y="351" textAnchor="middle" className="cf-svg-small">
        {e.frozen
          ? 'Height is fixed: no top strip, no corner.'
          : 'Two strips and the hatched corner account for every added piece.'}
      </text>
    </>
  );
}
function ChainPicture({ experiment: e, marker }: { experiment: Experiment; marker: string }) {
  const h = inputChange(e.slider),
    m = chainModel(e.x, h);
  const rows = [
    { label: 'x', start: e.x, end: e.x + h, min: -2, max: 2.4, y: 63, color: ink },
    { label: 'u = x²', start: m.u, end: m.u + m.du, min: 0, max: 5, y: 166, color: teal },
    {
      label: 'y = sin u',
      start: m.y,
      end: m.y + m.delta,
      min: -1.1,
      max: 1.1,
      y: 269,
      color: gold,
    },
  ];
  const pos = (row: (typeof rows)[number], value: number) =>
    166 + ((value - row.min) / (row.max - row.min)) * 389;
  return (
    <>
      {rows.map((row, i) => (
        <g key={row.label}>
          <text x="24" y={row.y + 5} fill={row.color}>
            {row.label}
          </text>
          <line x1="160" x2="560" y1={row.y} y2={row.y} stroke="#b7c8ad" />
          {[row.min, 0, row.max]
            .filter((n, index, all) => all.indexOf(n) === index)
            .map((n) => (
              <g key={n}>
                <line
                  x1={pos(row, n)}
                  x2={pos(row, n)}
                  y1={row.y - 5}
                  y2={row.y + 5}
                  stroke="#b7c8ad"
                />
                <text x={pos(row, n)} y={row.y + 25} textAnchor="middle" className="cf-svg-small">
                  {n}
                </text>
              </g>
            ))}
          <circle cx={pos(row, row.start)} cy={row.y} r="5" fill={row.color} />
          <Arrow
            from={pos(row, row.start)}
            to={pos(row, row.end)}
            y={row.y}
            color={row.color}
            marker={marker}
          />
          <circle
            cx={pos(row, row.end)}
            cy={row.y}
            r="5"
            fill="#fbfcf4"
            stroke={row.color}
            strokeWidth="2"
          />
          {i < 2 && (
            <path
              d={`M${pos(row, row.start)} ${row.y + 33} C${pos(row, row.start)} ${row.y + 54} ${pos(rows[i + 1], rows[i + 1].start)} ${row.y + 54} ${pos(rows[i + 1], rows[i + 1].start)} ${row.y + 76}`}
              stroke="#9db394"
              strokeDasharray="3 4"
              fill="none"
              markerEnd={`url(#${marker})`}
            />
          )}
        </g>
      ))}
      <text x="32" y="119" className="cf-svg-small">
        square the input
      </text>
      <text x="32" y="222" className="cf-svg-small">
        take its sine
      </text>
      <text x="320" y="345" textAnchor="middle" className="cf-svg-small">
        Filled dot: before. Open dot: after. Each line has its own scale.
      </text>
    </>
  );
}
