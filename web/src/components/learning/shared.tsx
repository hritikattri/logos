import { Range } from '../ui/Range';
export { Range } from '../ui/Range';
import { useSvgTypography } from '../diagram/useSvgTypography';
import { useLearningValue } from './state';
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, PointerEvent as ReactPointerEvent } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { MathText } from '../Math';
import { clamp, num, sample } from './math';
import type { Bounds, XY } from './math';
export const C = {
  green: '#26776e',
  amber: '#a65d19',
  rose: '#a63866',
  blue: '#4169a4',
  ink: '#253e38',
  muted: '#56685f',
};
export function Formula({ tex }: { tex: string }) {
  return (
    <div className="lg-formula">
      <MathText tex={tex} display />
    </div>
  );
}
export function Panel({
  title,
  note,
  children,
  className = '',
}: {
  title: string;
  note?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`lg-panel ${className}`}>
      <div className="lg-panel-head">
        <h2>{title}</h2>
        {note && <span>{note}</span>}
      </div>
      {children}
    </section>
  );
}
export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="lg-choices" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
export function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
}) {
  return (
    <div className="lg-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}
export function Note({ children, kind = '' }: { children: ReactNode; kind?: string }) {
  return <div className={`lg-note ${kind}`}>{children}</div>;
}
export function usePlayback(duration = 12, loop = false) {
  const [value, setValue] = useLearningValue('timeline', 0),
    [playing, setPlaying] = useState(false);
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) {
      last.current = null;
      return;
    }
    let handle = 0;
    const frame = (time: number) => {
      const dt = last.current === null ? 0 : Math.min((time - last.current) / 1000, 0.1);
      last.current = time;
      setValue((v) => {
        const next = v + dt / duration;
        if (next >= 1) {
          if (loop) return next % 1;
          return 1;
        }
        return next;
      });
      handle = requestAnimationFrame(frame);
    };
    handle = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(handle);
      last.current = null;
    };
  }, [playing, duration, loop]);
  useEffect(() => {
    if (value >= 1 && !loop) setPlaying(false);
  }, [value, loop]);
  return {
    value,
    playing,
    setPlaying,
    seek: (v: number) => {
      setPlaying(false);
      setValue(clamp(v));
    },
    toggle: () => {
      if (value >= 1) setValue(0);
      setPlaying((p) => !p);
    },
    reset: () => {
      setPlaying(false);
      setValue(0);
    },
  };
}
export function Transport({
  playback,
  label = 'Explanation timeline',
  chapters,
  activeChapter,
}: {
  playback: ReturnType<typeof usePlayback>;
  label?: string;
  chapters?: string[];
  activeChapter?: number;
}) {
  return (
    <div className="lg-transport">
      <div className="lg-transport-row">
        <button
          className="lg-primary"
          onClick={playback.toggle}
          aria-label={playback.playing ? 'Pause playback' : 'Play explanation'}
        >
          {playback.playing ? <Pause size={17} /> : <Play size={17} />}{' '}
          {playback.playing ? 'Pause' : 'Play'}
        </button>
        <button className="lg-icon" onClick={playback.reset} aria-label="Rewind explanation">
          <RotateCcw size={17} />
        </button>
        <Range
          label={label}
          value={playback.value}
          min={0}
          max={1}
          step={0.001}
          onChange={playback.seek}
          format={(v) => `${Math.round(v * 100)}%`}
        />
      </div>
      {chapters && (
        <div className="lg-chapters">
          {chapters.map((s, i) => (
            <button
              key={s}
              aria-current={
                (activeChapter ??
                  Math.min(
                    chapters.length - 1,
                    Math.floor(playback.value * (chapters.length - 1) + 0.001),
                  )) === i
                  ? 'step'
                  : undefined
              }
              onClick={() => playback.seek(i / (chapters.length - 1))}
            >
              <span>{String(i + 1).padStart(2, '0')}</span>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export const W = 640,
  H = 360,
  PAD = 42;
export function projector(bounds: Bounds) {
  return (p: XY): XY => [
    PAD + ((p[0] - bounds.x[0]) / (bounds.x[1] - bounds.x[0])) * (W - 2 * PAD),
    H - PAD - ((p[1] - bounds.y[0]) / (bounds.y[1] - bounds.y[0])) * (H - 2 * PAD),
  ];
}
export function path(points: XY[], bounds: Bounds) {
  const p = projector(bounds);
  let drawing = false;
  return points
    .map((q) => {
      if (!q.every(Number.isFinite)) {
        drawing = false;
        return '';
      }
      const command = drawing ? 'L' : 'M';
      drawing = true;
      return `${command}${p(q)
        .map((v) => num(v, 3))
        .join(' ')}`;
    })
    .join(' ');
}
export function Curve({
  fn,
  bounds,
  color = C.green,
  width = 3,
  dashed = false,
  opacity = 1,
}: {
  fn: (x: number) => number;
  bounds: Bounds;
  color?: string;
  width?: number;
  dashed?: boolean;
  opacity?: number;
}) {
  return (
    <path
      d={path(sample(fn, ...bounds.x), bounds)}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dashed ? '7 6' : undefined}
      opacity={opacity}
      vectorEffect="non-scaling-stroke"
    />
  );
}
export function Line({
  a,
  b,
  bounds,
  color = C.amber,
  dashed = false,
  width = 2,
}: {
  a: XY;
  b: XY;
  bounds: Bounds;
  color?: string;
  dashed?: boolean;
  width?: number;
}) {
  const p = projector(bounds);
  return (
    <line
      x1={p(a)[0]}
      y1={p(a)[1]}
      x2={p(b)[0]}
      y2={p(b)[1]}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dashed ? '6 5' : undefined}
    />
  );
}
export function Dot({
  at,
  bounds,
  color = C.green,
  r = 6,
}: {
  at: XY;
  bounds: Bounds;
  color?: string;
  r?: number;
}) {
  const [cx, cy] = projector(bounds)(at);
  return <circle cx={cx} cy={cy} r={r} fill={color} stroke="#fffdf6" strokeWidth="2" />;
}
export function Plot({
  bounds,
  children,
  label,
  xLabel = 'x',
  yLabel = 'y',
  onPoint,
  className = '',
  overlay,
}: {
  bounds: Bounds;
  children: ReactNode;
  label: string;
  xLabel?: string;
  yLabel?: string;
  onPoint?: (p: XY, start: boolean) => void;
  className?: string;
  overlay?: ReactNode;
}) {
  const typography = useSvgTypography(W);
  const uid = useId().replace(/:/g, ''),
    p = projector(bounds);
  const event = (e: ReactPointerEvent<SVGSVGElement>, start: boolean) => {
    if (!onPoint) return;
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    const x = clamp((pt.x - PAD) / (W - 2 * PAD)),
      y = clamp((H - PAD - pt.y) / (H - 2 * PAD));
    onPoint(
      [
        bounds.x[0] + x * (bounds.x[1] - bounds.x[0]),
        bounds.y[0] + y * (bounds.y[1] - bounds.y[0]),
      ],
      start,
    );
  };
  const x0 = p([clamp(0, ...bounds.x), 0])[0],
    y0 = p([0, clamp(0, ...bounds.y)])[1];
  return (
    <svg
      {...typography}
      className={`lg-plot responsive-plot ${onPoint ? 'lg-draw' : ''} ${className}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={label}
      onPointerDown={(e) => {
        if (!onPoint) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        event(e, true);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) event(e, false);
      }}
      onPointerUp={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          e.currentTarget.releasePointerCapture(e.pointerId);
      }}
    >
      <defs>
        <clipPath id={uid}>
          <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
        </clipPath>
      </defs>
      {Array.from({ length: 9 }, (_, i) => {
        const x = PAD + ((W - 2 * PAD) * i) / 8;
        return <line key={`x${i}`} x1={x} x2={x} y1={PAD} y2={H - PAD} stroke="#e3e6de" />;
      })}
      {Array.from({ length: 7 }, (_, i) => {
        const y = PAD + ((H - 2 * PAD) * i) / 6;
        return <line key={`y${i}`} y1={y} y2={y} x1={PAD} x2={W - PAD} stroke="#e3e6de" />;
      })}
      <path d={`M${PAD} ${y0}H${W - PAD}M${x0} ${PAD}V${H - PAD}`} stroke="#a6b4a9" fill="none" />
      <g clipPath={`url(#${uid})`}>{children}</g>
      <g className="lg-axis-labels">
        <text x={PAD} y={H - 16}>
          {num(bounds.x[0], 2)}
        </text>
        <text x={W - PAD} y={H - 16} textAnchor="end">
          {num(bounds.x[1], 2)}
        </text>
        <text x={12} y={PAD + 4}>
          {num(bounds.y[1], 2)}
        </text>
        <text x={12} y={H - PAD}>
          {num(bounds.y[0], 2)}
        </text>
        <text x={W - PAD} y={y0 - 10} textAnchor="end">
          {xLabel}
        </text>
        <text x={x0 + 10} y={PAD - 16}>
          {yLabel}
        </text>
      </g>
      {overlay}
    </svg>
  );
}

export async function readText(file: File) {
  if (file.size > 2_000_000) throw new Error('Use a file smaller than 2 MB.');
  return file.text();
}
