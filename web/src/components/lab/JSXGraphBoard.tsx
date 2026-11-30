import { useEffect, useId, useRef } from 'react';
import JXG from 'jsxgraph';
import { colors } from './board';
import type { ReflectionBoardProps } from './board';
import { apply, clampPoint } from './reflections';
export default function JSXGraphBoard(props: ReflectionBoardProps) {
  const id = 'jsx-' + useId().replace(/[^\w-]/g, ''),
    host = useRef<HTMLDivElement>(null),
    latest = useRef(props),
    board = useRef<JXG.Board | null>(null),
    point = useRef<JXG.Point | null>(null);
  latest.current = props;
  useEffect(() => {
    if (!host.current) return;
    const b = JXG.JSXGraph.initBoard(id, {
      boundingbox: [-3, 3, 3, -3],
      keepaspectratio: true,
      axis: true,
      grid: true,
      showCopyright: false,
      showNavigation: false,
      pan: { enabled: false },
      zoom: { wheel: false },
      defaultAxes: {
        x: { ticks: { label: { fontSize: 16 } } },
        y: { ticks: { label: { fontSize: 16 } } },
      },
    });
    board.current = b;
    const makePoint = (fn: () => [number, number]) =>
      b.create('point', [() => fn()[0], () => fn()[1]], { visible: false, fixed: true, name: '' });
    const origin = b.create('point', [0, 0], { visible: false, fixed: true, name: '' });
    const arrow = (fn: () => [number, number], color: string, dash = 0) =>
      b.create('arrow', [origin, makePoint(fn)], {
        strokeColor: color,
        strokeWidth: 3,
        dash,
        highlight: false,
      });
    b.create(
      'line',
      [
        [0, 0],
        [1, 1],
      ],
      { strokeColor: colors.first, strokeWidth: 1, dash: 2, highlight: false },
    );
    arrow(() => latest.current.input, colors.input);
    arrow(() => latest.current.frame.tip, colors.current);
    const first = arrow(() => latest.current.frame.firstOutput, colors.first);
    first.setAttribute({ visible: () => latest.current.frame.t > 1 });
    const other = arrow(() => latest.current.frame.reverse, colors.reverse, 2);
    other.setAttribute({ visible: () => latest.current.compare });
    const corners = (
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ] as [number, number][]
    ).map((v) => makePoint(() => apply(latest.current.frame.cumulative, v)));
    b.create('polygon', corners, {
      fillColor: colors.current,
      fillOpacity: 0.08,
      borders: { strokeColor: colors.current, strokeWidth: 1, highlight: false },
      highlight: false,
    });
    const tip = makePoint(() => latest.current.frame.tip);
    const projection = makePoint(() =>
      latest.current.row === 0
        ? [latest.current.frame.tip[0], 0]
        : [0, latest.current.frame.tip[1]],
    );
    b.create('segment', [tip, projection], {
      strokeColor: colors.current,
      strokeWidth: 1,
      dash: 2,
      highlight: false,
    });
    const input = b.create('point', latest.current.input, {
      name: '',
      size: 6,
      fillColor: colors.input,
      strokeColor: '#fff',
      label: { fontSize: 16 },
      highlight: false,
    });
    point.current = input;
    const rendered = input.rendNode;
    rendered?.setAttribute('tabindex', '0');
    rendered?.setAttribute('role', 'group');
    rendered?.setAttribute('aria-label', 'Starting vector. Use arrow keys to move it.');
    const keyMove = (event: KeyboardEvent) => {
      const movement: Record<string, [number, number]> = {
        ArrowLeft: [-0.1, 0],
        ArrowRight: [0.1, 0],
        ArrowUp: [0, 0.1],
        ArrowDown: [0, -0.1],
      };
      const delta = movement[event.key];
      if (!delta) return;
      event.preventDefault();
      event.stopPropagation();
      latest.current.onInput(clampPoint([input.X() + delta[0], input.Y() + delta[1]]));
    };
    rendered?.addEventListener('keydown', keyMove);
    input.on('drag', () => {
      const next = clampPoint([input.X(), input.Y()]);
      input.setPosition(JXG.COORDS_BY_USER, next);
      latest.current.onInput(next);
    });
    const observer = new ResizeObserver(() => {
      if (host.current) b.resizeContainer(host.current.clientWidth, 370);
    });
    observer.observe(host.current);
    return () => {
      observer.disconnect();
      rendered?.removeEventListener('keydown', keyMove);
      JXG.JSXGraph.freeBoard(b);
      board.current = null;
      point.current = null;
    };
  }, [id]);
  useEffect(() => {
    point.current?.setPosition(JXG.COORDS_BY_USER, props.input);
    board.current?.update();
  }, [props.input, props.frame, props.compare, props.row]);
  return (
    <div
      className="reflection-board"
      data-graphics="jsxgraph"
      role="group"
      aria-label="Reflection diagram"
    >
      <div id={id} ref={host} style={{ width: '100%', height: 370 }} />
    </div>
  );
}
