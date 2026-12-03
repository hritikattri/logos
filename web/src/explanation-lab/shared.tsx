import { useId } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { MathText } from '../components/Math';
import { useSvgTypography } from '../components/diagram/useSvgTypography';
import { n, rectangle } from './math';
import type { Piece } from './math';
export const palette = {
  base: '#dce3d7',
  width: '#287f75',
  height: '#a66424',
  corner: '#b74775',
  ink: '#233e37',
  blue: '#426c9b',
};
export { Range, Plot, Curve, Dot, Line, projector, path } from '../components/learning/shared';
export function Equation({ tex }: { tex: string }) {
  return (
    <div className="ex-math">
      <MathText tex={tex} display />
    </div>
  );
}
export function Figure({
  title,
  caption,
  children,
  className = '',
}: {
  title: string;
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`ex-figure ${className}`}>
      <div className="ex-figure-title">{title}</div>
      {children}
      {caption && <div className="ex-caption">{caption}</div>}
    </section>
  );
}
export function Measure({
  label,
  value,
  unit,
  detail,
}: {
  label: string;
  value: string;
  unit?: string;
  detail?: string;
}) {
  return (
    <div className="ex-measure">
      <span>{label}</span>
      <strong>
        {value}
        {unit && <small> {unit}</small>}
      </strong>
      {detail && <p>{detail}</p>}
    </div>
  );
}
export function Callout({ children, kind = '' }: { children: ReactNode; kind?: string }) {
  return <div className={`ex-callout ${kind}`}>{children}</div>;
}
export function Tabs<T extends string>({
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
    <div className="ex-tabs" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
export function Steps({
  titles,
  step,
  onChange,
  label = 'Explanation frames',
}: {
  titles: readonly string[];
  step: number;
  onChange: (v: number) => void;
  label?: string;
}) {
  function choose(next: number) {
    onChange(next);
    const picture = document.querySelector('[data-study] .ex-story-layout');
    if (picture) {
      const y = picture.getBoundingClientRect().top;
      if (y < 0 || y > innerHeight * 0.65)
        window.scrollTo({ top: window.scrollY + y - 24, behavior: 'instant' });
    }
  }
  return (
    <div className="ex-steps">
      <div className="ex-step-buttons" role="group" aria-label={label}>
        {titles.map((title, i) => (
          <button
            key={title}
            aria-label={`${i + 1}. ${title}`}
            aria-current={i === step ? 'step' : undefined}
            onClick={() => choose(i)}
          >
            <span>{String(i + 1).padStart(2, '0')}</span>
            <small>{title}</small>
          </button>
        ))}
      </div>
      <div className="ex-step-footer">
        <button onClick={() => choose(Math.max(0, step - 1))} disabled={step === 0}>
          <ArrowLeft size={17} />
          Back
        </button>
        <span>
          <small>
            FRAME {step + 1} / {titles.length}
          </small>
          {titles[step]}
        </span>
        <button
          className="ex-primary"
          onClick={() => choose(Math.min(titles.length - 1, step + 1))}
          disabled={step === titles.length - 1}
        >
          Next
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
export function Reset({
  onClick,
  label = 'Reset experiment',
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button className="ex-reset" onClick={onClick} aria-label={label}>
      <RotateCcw size={15} />
      {label}
    </button>
  );
}
export function Legend({
  active,
  onSelect,
}: {
  active: Piece | null;
  onSelect?: (p: Piece | null) => void;
}) {
  return (
    <div
      className="ex-legend"
      role={onSelect ? 'group' : undefined}
      aria-label={onSelect ? 'Area pieces' : undefined}
    >
      {(['width', 'height', 'corner'] as const).map((p, i) =>
        onSelect ? (
          <button
            key={p}
            aria-pressed={active === p}
            onClick={() => onSelect(active === p ? null : p)}
          >
            <i style={{ background: palette[p] }} />
            {['Width strip', 'Height strip', 'Corner'][i]}
          </button>
        ) : (
          <span key={p}>
            <i style={{ background: palette[p] }} />
            {['Width strip', 'Height strip', 'Corner'][i]}
          </span>
        ),
      )}
    </div>
  );
}
export function Area({
  p = 3,
  q = 2,
  dp = 0.1,
  dq = 0.2,
  reveal = 3,
  active = null,
  onSelect,
  labels = true,
  detail = true,
}: {
  p?: number;
  q?: number;
  dp?: number;
  dq?: number;
  reveal?: number;
  active?: Piece | null;
  onSelect?: (p: Piece) => void;
  labels?: boolean;
  detail?: boolean;
}) {
  const typography = useSvgTypography(640, 14),
    uid = useId().replace(/:/g, ''),
    s = 76,
    left = 95,
    bottom = 320,
    m = rectangle(p, q, dp, dq),
    pieces = [
      { id: 'base' as const, x: 0, y: 0, w: p, h: q, area: m.base },
      { id: 'width' as const, x: p, y: 0, w: dp, h: q, area: m.width },
      { id: 'height' as const, x: 0, y: q, w: p, h: dq, area: m.height },
      { id: 'corner' as const, x: p, y: q, w: dp, h: dq, area: m.corner },
    ];
  return (
    <svg
      {...typography}
      className="ex-area"
      viewBox="0 0 640 400"
      role="group"
      aria-label={`Rectangle: original width ${n(p)} cm, height ${n(q)} cm. Width increases ${n(dp)} cm and height increases ${n(dq)} cm.`}
    >
      <defs>
        <pattern id={uid} width="38" height="38" patternUnits="userSpaceOnUse">
          <path d="M38 0H0V38" fill="none" stroke="#e7e9e0" />
        </pattern>
      </defs>
      <rect width="640" height="400" fill={`url(#${uid})`} />
      <rect
        x={left}
        y={bottom - (q + dq) * s}
        width={(p + dp) * s}
        height={(q + dq) * s}
        fill="none"
        stroke="#b2bfae"
        strokeDasharray="5 6"
      />
      {pieces
        .filter((r, i) => i <= reveal && r.w > 1e-8 && r.h > 1e-8)
        .map((r) => (
          <g
            key={r.id}
            role={onSelect ? 'button' : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={
              onSelect ? `Inspect ${r.id === 'base' ? 'original area' : r.id + ' area'}` : undefined
            }
            aria-pressed={onSelect ? active === r.id : undefined}
            onClick={() => onSelect?.(r.id)}
            onKeyDown={(e) => {
              if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onSelect(r.id);
              }
            }}
            data-area={r.id}
            data-selected={active === r.id}
            opacity={active && active !== r.id ? 0.5 : 1}
          >
            <rect
              x={left + r.x * s}
              y={bottom - (r.y + r.h) * s}
              width={r.w * s}
              height={r.h * s}
              fill={palette[r.id]}
              fillOpacity={r.id === 'base' ? 0.8 : 0.68}
              stroke={active === r.id ? palette.ink : '#fffdf6'}
              strokeWidth={active === r.id ? 2.5 : 1.5}
            />
            {labels && r.id === 'base' && (
              <text
                x={left + (p * s) / 2}
                y={bottom - (q * s) / 2}
                textAnchor="middle"
                className="ex-area-text"
              >
                {n(p)} × {n(q)} = {n(m.base)} cm²
              </text>
            )}
          </g>
        ))}
      {labels && (
        <g className="ex-area-text">
          <path
            d={`M${left} ${bottom + 15}v7H${left + p * s}v-7M${left - 17} ${bottom}h-7V${bottom - q * s}h7`}
            stroke="#829a88"
            fill="none"
          />
          <text x={left + (p * s) / 2} y={bottom + 52} textAnchor="middle">
            {n(p)} cm
          </text>
          <text x={left - 36} y={bottom - (q * s) / 2 + 5} textAnchor="middle">
            {n(q)} cm
          </text>
        </g>
      )}
      {detail && dq > 0 && dp > 0 && reveal >= 3 && (
        <g className="ex-area-text">
          <path
            d={`M${left + (p + dp / 2) * s} ${bottom - (q + dq / 2) * s}L467 145`}
            stroke={palette.corner}
            strokeDasharray="4 5"
            fill="none"
          />
          <rect x="460" y="45" width="165" height="166" rx="10" fill="#fffdf6" stroke="#d8bdc8" />
          <text x="542" y="73" textAnchor="middle">
            Corner
          </text>
          <rect
            x="494"
            y="91"
            width={Math.min(40, (64 * dp) / dq)}
            height={(Math.min(40, (64 * dp) / dq) * dq) / dp}
            fill={palette.corner}
            fillOpacity=".7"
          />
          <text x="538" y="122">
            {n(dq, 3)}
          </text>
          <text x="510" y="182" textAnchor="middle">
            {n(dp, 3)}
          </text>
          <text x="542" y="201" textAnchor="middle" className="ex-area-small">
            Scaled · cm
          </text>
        </g>
      )}
    </svg>
  );
}
export function AreaReadouts({
  p = 3,
  q = 2,
  h = 0.1,
  k = 2,
}: {
  p?: number;
  q?: number;
  h?: number;
  k?: number;
}) {
  const m = rectangle(p, q, h, k * h);
  return (
    <div className="ex-area-values">
      {(['width', 'height', 'corner'] as const).map((id, i) => (
        <div key={id}>
          <i style={{ background: palette[id] }} />
          <span>
            {
              [
                'Original height × added width',
                'Original width × added height',
                'Added width × added height',
              ][i]
            }
          </span>
          <strong>
            {n(m[id], 4)} <small>cm²</small>
          </strong>
        </div>
      ))}
    </div>
  );
}
