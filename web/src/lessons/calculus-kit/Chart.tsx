import { useSvgTypography } from '../../components/diagram/useSvgTypography';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { fmt } from './state';
const tick = (value: number) =>
  value !== 0 && Math.abs(value) < 0.01 ? value.toExponential(1) : fmt(value, 2);
export const colors = {
  ink: '#304c3c',
  teal: '#147e82',
  gold: '#8b5c09',
  pink: '#aa4568',
  pale: '#dfe8d4',
};
export interface ChartScale {
  x: (n: number) => number;
  y: (n: number) => number;
}
export interface Curve {
  fn: (x: number) => number;
  color?: string;
  dash?: boolean;
  from?: number;
  to?: number;
}
export function Chart({
  title,
  xlim,
  ylim,
  curves = [],
  children,
  xLabel = 'x',
  yLabel = 'f(x)',
}: {
  title: string;
  xlim: [number, number];
  ylim: [number, number];
  curves?: Curve[];
  children?: (scale: ChartScale) => ReactNode;
  xLabel?: string;
  yLabel?: string;
}) {
  const typography = useSvgTypography(640);
  const clip = useId().replace(/:/g, '');
  const scale = {
    x: (n: number) => 65 + ((n - xlim[0]) / (xlim[1] - xlim[0])) * 505,
    y: (n: number) => 292 - ((n - ylim[0]) / (ylim[1] - ylim[0])) * 250,
  };
  return (
    <svg
      {...typography}
      className="ck-chart responsive-plot"
      viewBox="0 0 640 350"
      role="img"
      aria-label={title}
    >
      <defs>
        <clipPath id={clip}>
          <rect x="65" y="42" width="505" height="250" />
        </clipPath>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const xv = xlim[0] + f * (xlim[1] - xlim[0]),
          yv = ylim[0] + f * (ylim[1] - ylim[0]);
        return (
          <g key={f}>
            <line x1="65" x2="570" y1={scale.y(yv)} y2={scale.y(yv)} stroke="#dde6d3" />
            <text x="53" y={scale.y(yv) + 4} textAnchor="end" className="ck-tick">
              {tick(yv)}
            </text>
            <text x={scale.x(xv)} y="315" textAnchor="middle" className="ck-tick">
              {tick(xv)}
            </text>
          </g>
        );
      })}
      <path d="M65 42V292H570" stroke="#97ad86" fill="none" />
      {ylim[0] < 0 && ylim[1] > 0 && (
        <line x1="65" x2="570" y1={scale.y(0)} y2={scale.y(0)} stroke="#91aa7e" />
      )}
      <g clipPath={`url(#${clip})`}>
        {children?.(scale)}
        {curves.map((curve, j) => {
          const lo = curve.from ?? xlim[0],
            hi = curve.to ?? xlim[1];
          let path = '',
            previous: number | null = null;
          for (let i = 0; i <= 360; i++) {
            const input = lo + ((hi - lo) * i) / 360,
              value = curve.fn(input),
              px = scale.x(input),
              py = scale.y(value);
            if (!Number.isFinite(value) || Math.abs(py) > 20000) {
              previous = null;
              continue;
            }
            path += `${previous === null || Math.abs(py - previous) > 800 ? 'M' : 'L'}${px},${py}`;
            previous = py;
          }
          return (
            <path
              key={j}
              d={path}
              fill="none"
              stroke={curve.color ?? colors.teal}
              strokeWidth="2.5"
              strokeDasharray={curve.dash ? '6 5' : undefined}
            />
          );
        })}
      </g>
      <text x="70" y="23" className="ck-axis-label">
        {yLabel}
      </text>
      <text x="570" y="341" textAnchor="end" className="ck-axis-label">
        {xLabel}
      </text>
    </svg>
  );
}
export function Dot({
  x,
  y,
  open = false,
  color = colors.gold,
}: {
  x: number;
  y: number;
  open?: boolean;
  color?: string;
}) {
  return (
    <circle cx={x} cy={y} r="5" fill={open ? '#fafcf4' : color} stroke={color} strokeWidth="2" />
  );
}
export function Area({
  fn,
  from,
  to,
  scale,
  color = colors.teal,
}: {
  fn: (x: number) => number;
  from: number;
  to: number;
  scale: ChartScale;
  color?: string;
}) {
  const pts = Array.from({ length: 101 }, (_, i) => {
    const x = from + ((to - from) * i) / 100;
    return `${scale.x(x)},${scale.y(fn(x))}`;
  });
  return (
    <polygon
      points={`${scale.x(from)},${scale.y(0)} ${pts.join(' ')} ${scale.x(to)},${scale.y(0)}`}
      fill={color}
      opacity=".19"
    />
  );
}
