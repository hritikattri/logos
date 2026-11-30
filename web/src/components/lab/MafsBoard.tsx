import { useEffect, useRef } from 'react';
import { Coordinates, Line, Mafs, MovablePoint, Polygon, Text, Vector } from 'mafs';
import 'mafs/core.css';
import { colors } from './board';
import type { ReflectionBoardProps } from './board';
import { apply, clampPoint } from './reflections';
export default function MafsBoard({ input, frame, row, compare, onInput }: ReflectionBoardProps) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const label = () => {
      const point = node.querySelector('.mafs-movable-point');
      if (point) {
        point.setAttribute('role', 'group');
        point.setAttribute('aria-roledescription', 'draggable point');
        point.setAttribute(
          'aria-label',
          `Starting vector (${input[0].toFixed(2)}, ${input[1].toFixed(2)}). Use arrow keys to move it.`,
        );
      }
    };
    label();
    const observer = new MutationObserver(label);
    observer.observe(node, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [input]);
  return (
    <div
      ref={host}
      className="reflection-board"
      data-graphics="mafs"
      role="group"
      aria-label="Reflection diagram. Drag the starting point, or use its arrow keys."
    >
      <Mafs height={370} pan={false} zoom={false} viewBox={{ x: [-2.5, 2.5], y: [-2.5, 2.5] }}>
        <Coordinates.Cartesian subdivisions={1} />
        <Line.Segment
          point1={[-3, -3]}
          point2={[3, 3]}
          color={colors.first}
          opacity={0.6}
          style="dashed"
        />
        <Line.Segment
          point1={[-3, 0]}
          point2={[3, 0]}
          color={colors.first}
          opacity={0.6}
          style="dashed"
        />
        <Polygon
          points={[
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ].map((v) => apply(frame.cumulative, v as [number, number]))}
          color={colors.current}
          fillOpacity={0.08}
        />
        {Math.hypot(...input) > 1e-8 && <Vector tip={input} color={colors.input} opacity={0.7} />}
        {frame.t > 1 && Math.hypot(...frame.firstOutput) > 1e-8 && (
          <Vector tip={frame.firstOutput} color={colors.first} opacity={0.55} />
        )}
        {compare && Math.hypot(...frame.reverse) > 1e-8 && (
          <Vector tip={frame.reverse} color={colors.reverse} opacity={0.6} style="dashed" />
        )}
        {Math.hypot(...frame.tip) > 1e-8 && (
          <Vector tip={frame.tip} color={colors.current} weight={3} />
        )}
        <Line.Segment
          point1={frame.tip}
          point2={row === 0 ? [frame.tip[0], 0] : [0, frame.tip[1]]}
          color={colors.current}
          style="dashed"
          opacity={0.7}
        />
        <MovablePoint point={input} onMove={onInput} constrain={clampPoint} color={colors.input} />
        <Text x={2.15} y={2.35} attach="e">
          x = y
        </Text>
        <Text x={-2.4} y={-0.55} attach="w">
          y = 0
        </Text>
      </Mafs>
    </div>
  );
}
