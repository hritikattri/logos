import { Arrow, Axes, DragPoint, Labels, Scene } from '../../components/diagram/Scene';
export type VectorSpec = {
  kind: 'vector-addition';
  a: [number, number];
  b: [number, number];
  first_label: string;
  second_label: string;
  unit: string;
};
export type VectorState = { a: [number, number]; b: [number, number] };
const bounded = ([x, y]: readonly number[]): [number, number] => [
  Math.max(-2, Math.min(2, x)),
  Math.max(-2, Math.min(2, y)),
];
const format = (v: readonly number[]) => `(${v.map((n) => Number(n.toFixed(2))).join(', ')})`;
export function restoreVector(raw: unknown, spec: VectorSpec): VectorState {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const valid = (v: unknown, fallback: [number, number]): [number, number] =>
    Array.isArray(v) &&
    v.length === 2 &&
    v.every((n) => typeof n === 'number' && Number.isFinite(n))
      ? bounded(v)
      : fallback;
  return { a: valid(obj.a, spec.a), b: valid(obj.b, spec.b) };
}
export function VectorExperiment({
  spec,
  state,
  onChange,
}: {
  spec: VectorSpec;
  state: VectorState;
  onChange: (value: VectorState) => void;
}) {
  const sum: [number, number] = [state.a[0] + state.b[0], state.a[1] + state.b[1]];
  return (
    <section className="ui-panel" aria-label="Vector addition experiment">
      <h3>Add the arrows head to tail.</h3>
      <p>
        Move either endpoint. The second arrow starts at the first arrow’s tip; the combined arrow
        runs from the origin to the final tip.
      </p>
      <Scene
        title="Two vectors and their sum"
        description={`${spec.first_label} ${format(state.a)}, ${spec.second_label} ${format(state.b)}. Sum ${format(sum)} ${spec.unit}.`}
        camera={{ x: [-4.8, 4.8], y: [-4.8, 4.8], padding: 32 }}
        height={360}
      >
        <Axes />
        <Arrow to={sum} color="#536773" opacity={0.35} width={6} />
        <Arrow to={state.a} color="#167b79" />
        <Arrow from={state.a} to={sum} color="#a74270" />
        <DragPoint
          point={state.a}
          label={spec.first_label}
          constrain={bounded}
          onChange={(a) => onChange({ ...state, a })}
        />
        <DragPoint
          point={sum}
          label={`${spec.second_label} endpoint`}
          color="#a74270"
          constrain={(p) => p}
          onChange={(p) =>
            onChange({ ...state, b: bounded([p[0] - state.a[0], p[1] - state.a[1]]) })
          }
        />
        <Labels
          items={[
            {
              id: 'first',
              anchor: state.a,
              lines: [spec.first_label, format(state.a)],
              color: '#167b79',
              priority: 2,
            },
            { id: 'sum', anchor: sum, lines: ['Sum', format(sum)], color: '#a74270', priority: 3 },
          ]}
        />
      </Scene>
      <p aria-live="polite">
        {format(state.a)} + {format(state.b)} = <strong>{format(sum)}</strong> {spec.unit}
      </p>
      <p className="ui-note">
        Coordinates are rounded. Use arrow keys on either endpoint for keyboard control.
      </p>
    </section>
  );
}
