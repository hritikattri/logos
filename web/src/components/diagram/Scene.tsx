import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, PointerEvent } from 'react';
import { placeLabels, viewport } from './geometry';
import type { Camera, Label, Point } from './geometry';
import './styles.css';
type View = ReturnType<typeof viewport>;
const ViewContext = createContext<View | null>(null);
export function useScene() {
  const scene = useContext(ViewContext);
  if (!scene) throw new Error('Diagram primitives require a Scene');
  return scene;
}
export function Scene({
  title,
  description,
  camera,
  height = 360,
  children,
  className = '',
}: {
  title: string;
  description: string;
  camera: Camera;
  height?: number | ((width: number) => number);
  children: ReactNode;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(500);
  const id = useId();
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new ResizeObserver(() =>
      setWidth(Math.max(1, Math.round(node.getBoundingClientRect().width))),
    );
    observer.observe(node);
    setWidth(Math.max(1, Math.round(node.getBoundingClientRect().width)));
    return () => observer.disconnect();
  }, []);
  const h = typeof height === 'function' ? height(width) : height;
  return (
    <div ref={host} className={`diagram-scene ${className}`}>
      <ViewContext.Provider value={viewport(width, h, camera)}>
        <svg
          viewBox={`0 0 ${width} ${h}`}
          style={{ height: h }}
          role="group"
          aria-label={title}
          aria-describedby={id}
        >
          <desc id={id}>{description}</desc>
          {children}
        </svg>
      </ViewContext.Provider>
    </div>
  );
}
export function Segment({
  from,
  to,
  color = '#93a59e',
  dash = false,
  width = 1.5,
  opacity = 1,
}: {
  from: Point;
  to: Point;
  color?: string;
  dash?: boolean;
  width?: number;
  opacity?: number;
}) {
  const v = useScene(),
    a = v.project(from),
    b = v.project(to);
  return (
    <line
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash ? '5 5' : undefined}
      opacity={opacity}
    />
  );
}
export function Arrow({
  from = [0, 0],
  to,
  color,
  opacity = 1,
  width = 3.5,
}: {
  from?: Point;
  to: Point;
  color: string;
  opacity?: number;
  width?: number;
}) {
  const v = useScene(),
    a = v.project(from),
    b = v.project(to);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 0.5) return <circle cx={b[0]} cy={b[1]} r={4} fill={color} opacity={opacity} />;
  const ux = (b[0] - a[0]) / length,
    uy = (b[1] - a[1]) / length;
  const head = Math.min(13, length * 0.4),
    half = Math.min(5.5, length * 0.18);
  return (
    <g opacity={opacity} data-diagram-arrow="true">
      <line
        x1={a[0]}
        y1={a[1]}
        x2={b[0] - ux * head * 0.65}
        y2={b[1] - uy * head * 0.65}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
      <path
        d={`M${b[0]} ${b[1]} L${b[0] - ux * head - uy * half} ${b[1] - uy * head + ux * half} L${b[0] - ux * head + uy * half} ${b[1] - uy * head - ux * half} Z`}
        fill={color}
      />
    </g>
  );
}
export function Axes() {
  const v = useScene(),
    p = v.project([0, 0]);
  return (
    <g className="diagram-axes" aria-hidden="true">
      <line x1={15} x2={v.width - 15} y1={p[1]} y2={p[1]} />
      <line x1={p[0]} x2={p[0]} y1={18} y2={v.height - 18} />
      <circle cx={p[0]} cy={p[1]} r={3} />
      <text x={v.width - 18} y={p[1] - 9} textAnchor="end">
        x
      </text>
      <text x={p[0] + 10} y={23}>
        y
      </text>
    </g>
  );
}
export function DragPoint({
  point,
  onChange,
  constrain,
  label,
  step = 0.1,
  color = '#4f6169',
}: {
  point: Point;
  onChange: (point: [number, number]) => void;
  constrain: (point: [number, number]) => [number, number];
  label: string;
  step?: number;
  color?: string;
}) {
  const v = useScene(),
    p = v.project(point),
    drag = useRef<number | null>(null);
  const move = (event: PointerEvent<SVGCircleElement>) => {
    const svg = event.currentTarget.ownerSVGElement;
    if (!svg) return;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const next = v.unproject([local.x, local.y]);
    onChange(constrain([next[0], next[1]]));
  };
  return (
    <g className="diagram-handle">
      <circle cx={p[0]} cy={p[1]} r={16} fill={color} opacity={0.1} pointerEvents="none" />
      <circle
        cx={p[0]}
        cy={p[1]}
        r={6}
        fill={color}
        stroke="white"
        strokeWidth={2}
        pointerEvents="none"
      />
      <circle
        cx={p[0]}
        cy={p[1]}
        r={22}
        fill="transparent"
        role="button"
        tabIndex={0}
        aria-roledescription="draggable point"
        aria-label={`${label} (${point.map((n) => Number(n.toFixed(2))).join(', ')}). Use arrow keys to move.`}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = event.pointerId;
        }}
        onPointerMove={(event) => {
          if (drag.current === event.pointerId) move(event);
        }}
        onPointerUp={(event) => {
          if (drag.current === event.pointerId) {
            drag.current = null;
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onKeyDown={(event) => {
          const delta: Record<string, Point> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, step],
            ArrowDown: [0, -step],
          };
          if (!delta[event.key]) return;
          event.preventDefault();
          onChange(
            constrain([
              Number((point[0] + delta[event.key][0]).toFixed(10)),
              Number((point[1] + delta[event.key][1]).toFixed(10)),
            ]),
          );
        }}
      />
    </g>
  );
}
let context: CanvasRenderingContext2D | null = null;
const measure = (text: string) => {
  if (typeof document === 'undefined') return text.length * 8.5;
  context ??= document.createElement('canvas').getContext('2d');
  if (!context) return text.length * 8.5;
  context.font = '16px system-ui';
  return context.measureText(text).width;
};
export function Labels({ items }: { items: Label[] }) {
  const v = useScene();
  const labels = placeLabels(
    items.map((item) => ({ ...item, anchor: v.project(item.anchor) })),
    v.width,
    v.height,
    measure,
  );
  return (
    <g className="diagram-labels">
      {labels.map((label) => {
        const b = label.box;
        const target: Point = [
          Math.max(b.x, Math.min(b.x + b.width, label.anchor[0])),
          Math.max(b.y, Math.min(b.y + b.height, label.anchor[1])),
        ];
        return (
          <g
            key={label.id}
            data-label-id={label.id}
            className={label.onSelect ? 'diagram-label selectable' : 'diagram-label'}
            role={label.onSelect ? 'button' : undefined}
            tabIndex={label.onSelect ? 0 : undefined}
            aria-label={label.onSelect ? label.lines.join('. ') : undefined}
            onClick={label.onSelect}
            onKeyDown={(event) => {
              if (label.onSelect && ['Enter', ' '].includes(event.key)) {
                event.preventDefault();
                label.onSelect();
              }
            }}
          >
            <path
              d={`M${label.anchor[0]} ${label.anchor[1]} L${target[0]} ${target[1]}`}
              stroke={label.color ?? '#536773'}
              strokeWidth={1}
              opacity={0.5}
            />
            <rect x={b.x} y={b.y} width={b.width} height={b.height} rx={6} />
            <text fill={label.color ?? '#304550'}>
              {label.lines.map((line, i) => (
                <tspan key={i} x={b.x + 9} y={b.y + 22 + i * 20}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function WorldPath({
  points,
  closed = false,
  ...style
}: {
  points: readonly Point[];
  closed?: boolean;
} & Pick<
  React.SVGProps<SVGPathElement>,
  'fill' | 'fillOpacity' | 'stroke' | 'strokeWidth' | 'strokeDasharray' | 'children'
>) {
  const { project } = useScene();
  const d = points.map((point, i) => (i ? 'L' : 'M') + project(point).join(',')).join(' ');
  return <path d={d + (closed ? 'Z' : '')} {...style} />;
}
