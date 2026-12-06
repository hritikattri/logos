import { decimal as n, squareGrowth } from './squareGrowth';

export function GrowthFigure({
  model: m,
  before = false,
}: {
  model: ReturnType<typeof squareGrowth>;
  before?: boolean;
}) {
  const side = 144,
    px = side / m.side,
    left = 49,
    base = 186,
    oldTop = base - side,
    oldRight = left + side;
  const dx = before ? 0 : m.dx * px,
    dy = before ? 0 : m.dy * px;
  return (
    <figure className="growth-figure" aria-label="Area swept out by the moving edges">
      <svg
        viewBox="0 0 249 222"
        role="img"
        aria-label={
          before
            ? 'The starting square has sides of 3 cm.'
            : `Original ${m.side} cm square plus a right strip of ${n(m.right)}, a top strip of ${n(m.top)}, and a corner of ${n(m.corner)} square centimetres.`
        }
      >
        <defs>
          <pattern
            id="square-grid"
            width={px}
            height={px}
            x={left}
            y={oldTop}
            patternUnits="userSpaceOnUse"
          >
            <path d={`M0 ${px}V0H${px}`} fill="none" stroke="#c2cbbd" strokeWidth="1.6" />
          </pattern>
        </defs>
        <rect x={left} y={oldTop} width={side} height={side} fill="#e3e8da" />
        <rect x={left} y={oldTop} width={side} height={side} fill="url(#square-grid)" />
        <rect data-region="right" x={oldRight} y={oldTop} width={dx} height={side} fill="#348275" />
        <rect data-region="top" x={left} y={oldTop - dy} width={side} height={dy} fill="#cd9649" />
        <rect
          data-region="corner"
          x={oldRight}
          y={oldTop - dy}
          width={dx}
          height={dy}
          fill="#a34868"
        />
        <rect
          x={left}
          y={oldTop}
          width={side}
          height={side}
          fill="none"
          stroke="#465849"
          strokeDasharray="4 3"
        />
        {m.side === 6 && (
          <g>
            <rect
              x={left}
              y={base - 3 * px}
              width={3 * px}
              height={3 * px}
              fill="#cfddcf"
              stroke="#536c59"
            />
            <text x={left + 1.5 * px} y={base - 1.3 * px} fontSize="16" textAnchor="middle">
              9 cm²
            </text>
          </g>
        )}
        <g textAnchor="middle" fill="#293d33" fontSize="17">
          <text x={left + side / 2} y={base + 22}>
            {m.side} cm
          </text>
          <text transform={`translate(${left - 10} ${base - side / 2}) rotate(-90)`}>
            {m.side} cm
          </text>
          <text x={left + side / 2} y={m.side === 6 ? oldTop + side / 4 : base - side / 2 + 5}>
            {m.side * m.side} cm²
          </text>
        </g>
      </svg>
      <figcaption>
        {before
          ? 'Each grid cell is one square centimetre.'
          : m.side === 6
            ? 'The shaded 3 cm square shows the earlier size on this ruler.'
            : 'The dashed outline stays where the edges started.'}
      </figcaption>
    </figure>
  );
}
