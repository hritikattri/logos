import {
  Axes,
  Arrow,
  DragPoint,
  Labels,
  Scene,
  Segment,
  useScene,
} from '../../../components/diagram/Scene';
import type { Point, Label } from '../../../components/diagram/geometry';
import { reflectionFrame, clampPoint, showVector } from '../../../components/lab/reflections';
import type { Vec2 } from '../../../components/lab/reflections';
export const palette = {
  start: '#536773',
  diagonal: '#267b89',
  horizontal: '#ad6636',
  left: '#167b79',
  right: '#a74270',
};
function Mirror({ diagonal, active }: { diagonal: boolean; active: boolean }) {
  return (
    <Segment
      from={diagonal ? [-3, -3] : [-3, 0]}
      to={diagonal ? [3, 3] : [3, 0]}
      color={diagonal ? palette.diagonal : palette.horizontal}
      width={active ? 2.5 : 1}
      opacity={active ? 0.9 : 0.15}
      dash
    />
  );
}
function CurrentPoint({ at, color }: { at: Point; color: string }) {
  const v = useScene(),
    p = v.project(at);
  return <circle cx={p[0]} cy={p[1]} r={4} fill={color} />;
}
export function ReflectionScene({
  input,
  order,
  progress,
  row,
  construction,
  onInput,
  onRow,
}: {
  input: Vec2;
  order: number;
  progress: number;
  row: number | null;
  construction: boolean;
  onInput: (point: Vec2) => void;
  onRow: (row: number | null) => void;
}) {
  const f = reflectionFrame(input, order, progress),
    color = order === 0 ? palette.left : palette.right;
  const diagonal = f.phase === 0 ? order === 0 : order !== 0;
  const target = f.phase === 0 ? f.firstOutput : f.final;
  const midpoint: Vec2 = [(f.operand[0] + target[0]) / 2, (f.operand[1] + target[1]) / 2];
  const moving = f.t > 0;
  const labels: Label[] = [
    {
      id: 'start',
      anchor: input,
      lines: [`Start ${showVector(input)}`],
      color: palette.start,
      priority: moving ? 2 : 10,
    },
  ];
  if (moving && Math.hypot(input[0] - f.tip[0], input[1] - f.tip[1]) > 0.12)
    labels.push({
      id: 'current',
      anchor: f.tip,
      lines: [`${f.t === 2 ? 'Result' : 'Now'} ${showVector(f.tip)}`],
      color,
      priority: 10,
      onSelect: () => onRow(null),
    });
  if (moving)
    labels.push({
      id: 'mirror',
      anchor: diagonal ? [-1.6, -1.6] : [-1.6, 0],
      lines: [diagonal ? 'Mirror: y = x' : 'Mirror: y = 0'],
      color: diagonal ? palette.diagonal : palette.horizontal,
      priority: 0,
      side: 'left',
    });
  if (row !== null && moving)
    labels.push({
      id: 'coordinate',
      anchor: row === 0 ? [f.tip[0], 0] : [0, f.tip[1]],
      lines: [`${row === 0 ? 'x' : 'y'} = ${Number(f.tip[row].toFixed(2))}`],
      color,
      priority: 8,
    });
  return (
    <Scene
      title={
        order === 0 ? 'Diagonal then horizontal reflection' : 'Horizontal then diagonal reflection'
      }
      description={`Both pictures share the starting vector ${showVector(input)} and equal axis scales. Current result ${showVector(f.tip)}. Drag the grey starting point or focus it and use arrow keys.`}
      camera={{ x: [-2.8, 2.8], y: [-2.8, 2.8], padding: 32 }}
      height={(width) => (width < 340 ? 330 : 370)}
    >
      <Axes />
      {moving && (
        <>
          <Mirror diagonal={true} active={diagonal} />
          <Mirror diagonal={false} active={!diagonal} />
        </>
      )}
      {construction && moving && (
        <>
          <Segment from={f.operand} to={target} color={color} dash opacity={0.55} />
          <CurrentPoint at={midpoint} color={color} />
        </>
      )}
      {moving && <Arrow to={input} color={palette.start} opacity={0.2} width={2} />}
      {f.t > 1 && <Arrow to={f.firstOutput} color={palette.start} opacity={0.18} width={2} />}
      <Arrow to={f.tip} color={moving ? color : palette.start} />
      {row !== null && moving && (
        <Segment from={f.tip} to={row === 0 ? [f.tip[0], 0] : [0, f.tip[1]]} color={color} dash />
      )}
      <DragPoint point={input} onChange={onInput} constrain={clampPoint} label="Starting vector" />
      <Labels items={labels} />
    </Scene>
  );
}
export function CancellationScene({ input, progress }: { input: Vec2; progress: number }) {
  const a = reflectionFrame(input, 0, 2).final,
    b = reflectionFrame(input, 1, 2).final;
  const start: Vec2 = [a[0] * progress, a[1] * progress],
    end: Vec2 = [start[0] + b[0], start[1] + b[1]];
  return (
    <Scene
      title="Add the two resulting vectors head to tail"
      description="The pink arrow translates without changing its length or direction. Its tip returns to the origin when its tail reaches the teal arrow’s tip."
      camera={{
        x: [-Math.max(0.4, Math.abs(a[0])) * 1.5, Math.max(0.4, Math.abs(a[0])) * 1.5],
        y: [-Math.max(0.4, Math.abs(a[1])) * 1.5, Math.max(0.4, Math.abs(a[1])) * 1.5],
        padding: 34,
      }}
      height={300}
    >
      <Axes />
      <Arrow to={a} color={palette.left} width={5} />
      <Arrow from={start} to={end} color={palette.right} width={3} />
      <CurrentPoint at={end} color={palette.right} />
      <Labels
        items={[
          { id: 'a', anchor: a, lines: [showVector(a)], color: palette.left, priority: 5 },
          {
            id: 'b',
            anchor: [start[0] + b[0] * 0.5, start[1] + b[1] * 0.5],
            lines: [`Add ${showVector(b)}`],
            color: palette.right,
          },
          {
            id: 'zero',
            anchor: end,
            lines: [progress === 1 ? 'Back at (0, 0)' : 'Tip of the pink arrow'],
            priority: 10,
          },
        ]}
      />
    </Scene>
  );
}
