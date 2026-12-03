import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, PointerEvent as ReactPointerEvent } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { MathText } from '../../components/Math';
import { clamp, num, sample, experimentBounds } from './math';
import type { Bounds, XY, ExperimentState } from './math';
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
    <div className="nx-formula">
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
    <section className={`nx-panel ${className}`}>
      <div className="nx-panel-head">
        <h2>{title}</h2>
        {note && <span>{note}</span>}
      </div>
      {children}
    </section>
  );
}
export function Range({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format = num,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const id = useId();
  return (
    <div className="nx-range">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{format(value)}</output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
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
    <div className="nx-choices" role="group" aria-label={label}>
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
    <div className="nx-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}
export function Note({ children, kind = '' }: { children: ReactNode; kind?: string }) {
  return <div className={`nx-note ${kind}`}>{children}</div>;
}
export function usePlayback(duration = 12, loop = false) {
  const [value, setValue] = useState(0),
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
    <div className="nx-transport">
      <div className="nx-transport-row">
        <button
          className="nx-primary"
          onClick={playback.toggle}
          aria-label={playback.playing ? 'Pause playback' : 'Play explanation'}
        >
          {playback.playing ? <Pause size={17} /> : <Play size={17} />}{' '}
          {playback.playing ? 'Pause' : 'Play'}
        </button>
        <button className="nx-icon" onClick={playback.reset} aria-label="Rewind explanation">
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
        <div className="nx-chapters">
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
      className={`nx-plot ${onPoint ? 'nx-draw' : ''} ${className}`}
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
      <g className="nx-axis-labels">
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
export function ExperimentGraph({
  state,
  ghost,
}: {
  state: ExperimentState;
  ghost?: ExperimentState;
}) {
  const { a, x, h, zoom } = state,
    bounds = experimentBounds({ a, x, h, zoom }),
    f = (t: number) => a * t * t,
    m = a * (2 * x + h),
    b = f(x) - m * x;
  return (
    <Plot bounds={bounds} label="Parabola, secant, and tangent with saved experiment parameters">
      {ghost && (
        <Curve bounds={bounds} fn={(t) => ghost.a * t * t} color={C.blue} dashed opacity={0.6} />
      )}
      <Curve bounds={bounds} fn={f} />
      <Curve bounds={bounds} fn={(t) => m * t + b} color={C.amber} />
      <Curve bounds={bounds} fn={(t) => 2 * a * x * (t - x) + f(x)} color={C.rose} dashed />
      <Dot at={[x, f(x)]} bounds={bounds} />
      <Dot at={[x + h, f(x + h)]} bounds={bounds} color={C.amber} />
    </Plot>
  );
}
export function ExperimentControls({
  state,
  onChange,
}: {
  state: ExperimentState;
  onChange: (s: ExperimentState) => void;
}) {
  return (
    <div className="nx-controls nx-two">
      <Range
        label="Curvature · a"
        value={state.a}
        min={0.1}
        max={1.5}
        onChange={(a) => onChange({ ...state, a })}
      />
      <Range
        label="First point · x"
        value={state.x}
        min={-1.5}
        max={1.5}
        onChange={(x) => onChange({ ...state, x })}
      />
      <Range
        label="Point separation · h"
        value={state.h}
        min={0.03}
        max={1.2}
        onChange={(h) => onChange({ ...state, h })}
      />
      <Range
        label="Camera zoom"
        value={state.zoom}
        min={0.8}
        max={2.5}
        onChange={(zoom) => onChange({ ...state, zoom })}
      />
    </div>
  );
}
export function download(name: string, content: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function readText(file: File) {
  if (file.size > 2_000_000) throw new Error('Use a file smaller than 2 MB.');
  return file.text();
}
