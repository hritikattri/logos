import { useSvgTypography } from '../diagram/useSvgTypography';
import { useId } from 'react';
import type { ReactNode } from 'react';
// Keep in sync with --ink-rule / --ink-muted-text in theme.css.
export const ink = {
  teal: '#207e7c',
  gold: '#a5742d',
  pink: '#aa4d6b',
  muted: '#91a795',
  rule: '#bbcbb0',
};
export interface Scale {
  x: (v: number) => number;
  y: (v: number) => number;
}
export function Plot({
  title,
  xlim,
  ylim,
  curves,
  children,
  xLabel = 'x',
  yLabel = 'y',
}: {
  title: string;
  xlim: [number, number];
  ylim: [number, number];
  curves: { fn: (x: number) => number; color?: string; dash?: boolean }[];
  children?: (s: Scale) => ReactNode;
  xLabel?: string;
  yLabel?: string;
}) {
  const typography = useSvgTypography(600);
  const id = useId().replace(/:/g, ''),
    W = 600,
    H = 360,
    L = 105,
    R = 24,
    T = 48,
    B = 75;
  const x = (v: number) => L + ((v - xlim[0]) / (xlim[1] - xlim[0])) * (W - L - R),
    y = (v: number) => H - B - ((v - ylim[0]) / (ylim[1] - ylim[0])) * (H - T - B);
  const ticks = (lim: [number, number]) =>
    Array.from({ length: 3 }, (_, i) => lim[0] + ((lim[1] - lim[0]) * i) / 2);
  const label = (v: number) => (Math.abs(v) < 1e-10 ? '0' : Number(v.toFixed(2)).toString());
  return (
    <svg
      {...typography}
      className="study-svg study-plot responsive-plot"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-labelledby={`${id}title`}
    >
      <title id={`${id}title`}>{title}</title>
      <defs>
        <clipPath id={id}>
          <rect x={L} y={T} width={W - L - R} height={H - T - B} />
        </clipPath>
      </defs>
      {ticks(ylim).map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="study-grid" />
          <text x={L - 12} y={y(v) + 5} textAnchor="end">
            {label(v)}
          </text>
        </g>
      ))}
      {ticks(xlim).map((v) => (
        <g key={v}>
          <line x1={x(v)} x2={x(v)} y1={T} y2={H - B} className="study-grid" />
          <text x={x(v)} y={H - B + 36} textAnchor="middle">
            {label(v)}
          </text>
        </g>
      ))}
      {ylim[0] <= 0 && ylim[1] >= 0 && (
        <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} stroke={ink.muted} />
      )}
      {xlim[0] <= 0 && xlim[1] >= 0 && (
        <line y1={T} y2={H - B} x1={x(0)} x2={x(0)} stroke={ink.muted} />
      )}
      <text x={W - R} y={H - 5} textAnchor="end">
        {xLabel}
      </text>
      <text x={L} y={32}>
        {yLabel}
      </text>
      <g clipPath={`url(#${id})`}>
        {curves.map((c, i) => {
          let path = '',
            drawing = false;
          for (let n = 0; n <= 240; n++) {
            const a = xlim[0] + ((xlim[1] - xlim[0]) * n) / 240,
              b = c.fn(a);
            if (!Number.isFinite(b)) {
              drawing = false;
              continue;
            }
            path += `${drawing ? 'L' : 'M'}${x(a)},${y(b)} `;
            drawing = true;
          }
          return (
            <path
              key={i}
              d={path}
              fill="none"
              stroke={c.color ?? ink.teal}
              strokeWidth="2.5"
              strokeDasharray={c.dash ? '6 5' : undefined}
            />
          );
        })}
        {children?.({ x, y })}
      </g>
    </svg>
  );
}
export function Point({ x, y, color = ink.teal }: { x: number; y: number; color?: string }) {
  return <circle cx={x} cy={y} r="5" fill={color} stroke="#f8faef" strokeWidth="2" />;
}
