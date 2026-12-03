import { useState } from 'react';
import { ModelView, fmt } from '../../domains/space/Model';
import { models, restore } from '../../domains/space/models';
import type { ModelId, Values } from '../../domains/space/models';
const tools: { id: ModelId; label: string }[] = [
  { id: 'distance', label: 'Distance and travel time' },
  { id: 'orbit', label: 'Orbital mechanics' },
  { id: 'mass', label: 'Rocket mass budget' },
  { id: 'power', label: 'Power and heat' },
  { id: 'habitat', label: 'Habitat resources' },
  { id: 'comm', label: 'Communication and science' },
];
const missions = [
  {
    name: 'Apollo 11 · flown',
    science: 'Human lunar surface exploration',
    duration: '16–24 July 1969 · entire flight',
    arrival: 'Landing and Earth return',
    energy: 'Chemical propulsion; spacecraft electrical systems',
    resources: 'Three-person crew; finite supplies',
    evidence: 'Observed landing and return',
    chapter: 'space-moon-mars',
  },
  {
    name: 'Mars orbiter · idealized',
    science: 'Repeated weather and surface observations',
    duration: '~0.70 years · ideal outward transfer only',
    arrival: 'Orbital insertion (separate requirement)',
    energy: 'Solar electrical power; conventional maneuvers',
    resources: 'Robotic payload; remote operations',
    evidence: 'Illustrative mission based on circular orbits',
    chapter: 'space-moon-mars',
  },
  {
    name: 'Voyager 1 · flown',
    science: 'Outer planets and interstellar plasma',
    duration: '1977–2012 · launch to heliopause',
    arrival: 'Flybys and outbound cruise',
    energy: 'Radioisotope electrical power; gravity assists',
    resources: 'Robotic instruments; limited power and data return',
    evidence: 'Observed heliopause crossing',
    chapter: 'space-outer-system',
  },
  {
    name: 'Proxima probe · hypothetical',
    science: 'Characterize a nearby stellar system',
    duration: '~42 years · prescribed 0.1c cruise only',
    arrival: 'Flyby; rendezvous is a separate aspiration',
    energy: 'No demonstrated suitable interstellar propulsion system',
    resources: 'Multi-decade reliability; delayed data return',
    evidence: 'Kinematic illustration, not an achieved vehicle',
    chapter: 'space-centauri',
  },
] as const;
function caseIndex(x: unknown, fallback: number) {
  return typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < missions.length
    ? x
    : fallback;
}
type Pair = { model: ModelId; a: Values; b: Values };
type Snapshot = { name: string; pair: Pair; caseA: number; caseB: number };
const obj = (x: unknown): Record<string, unknown> =>
  x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
function pair(raw: unknown): Pair {
  const o = obj(raw);
  const mode = tools.find((t) => t.id === o.model)?.id ?? 'power';
  return { model: mode, a: restore(models[mode], o.a), b: restore(models[mode], o.b) };
}
function load(raw: unknown) {
  const o = obj(raw);
  return {
    caseA: caseIndex(o.caseA, 0),
    caseB: caseIndex(o.caseB, 3),
    pair: pair(o.pair),
    snapshots: Array.isArray(o.snapshots)
      ? o.snapshots.slice(0, 6).map((s) => ({
          name: String(obj(s).name ?? 'Scenario').slice(0, 60),
          pair: pair(obj(s).pair),
          caseA: caseIndex(obj(s).caseA, 0),
          caseB: caseIndex(obj(s).caseB, 3),
        }))
      : ([] as Snapshot[]),
  };
}
function download(name: string, body: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Studio({ saved, change }: { saved: unknown; change: (v: unknown) => void }) {
  const state = load(saved),
    p = state.pair,
    [name, setName] = useState('Comparison 1');
  const model = models[p.model],
    a = model.calculate(p.a),
    b = model.calculate(p.b);
  const update = (next: Pair) => change({ ...state, pair: next });
  function preset(which: 'a' | 'b', index: number) {
    const v = restore(model, null);
    if (p.model === 'distance') {
      v.target = [0, 1, 4, 5][index];
      v.beta = index === 3 ? 0.1 : 0.001;
    } else if (p.model === 'power' || p.model === 'comm') {
      v.distance = [1, 1.5, 5, p.model === 'power' ? 5.2 : 100][index];
    } else if (p.model === 'habitat') {
      v.days = [7, 180, 365, 1000][index];
    } else if (p.model === 'mass') {
      v.fuel = [100, 300, 600, 1000][index];
    } else {
      v.speed = [1, 0.8, 1.2, 1.5][index];
    }
    update({ ...p, [which]: restore(model, v) });
  }
  return (
    <section className="ws-studio">
      <h3>Compare two missions</h3>
      <div className="ws-pair">
        {(['caseA', 'caseB'] as const).map((side, i) => (
          <label key={side}>
            Mission {i === 0 ? 'A' : 'B'}
            <select
              value={state[side]}
              onChange={(e) => change({ ...state, [side]: Number(e.target.value) })}
            >
              {missions.map((m, j) => (
                <option key={m.name} value={j}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <table className="ws-mission-table">
        <thead>
          <tr>
            <th>Criterion</th>
            <th>{missions[state.caseA].name}</th>
            <th>{missions[state.caseB].name}</th>
          </tr>
        </thead>
        <tbody>
          {(['science', 'duration', 'arrival', 'energy', 'resources', 'evidence'] as const).map(
            (k) => (
              <tr key={k}>
                <th>{k}</th>
                <td>{missions[state.caseA][k]}</td>
                <td>{missions[state.caseB][k]}</td>
              </tr>
            ),
          )}
        </tbody>
      </table>
      <p>
        Time entries describe different mission stages. They are not a common race or directly
        comparable performance metric.{' '}
        <a href={'/lesson/' + missions[state.caseA].chapter}>Read mission A</a> ·{' '}
        <a href={'/lesson/' + missions[state.caseB].chapter}>Read mission B</a>
      </p>
      <h3>Compare model assumptions</h3>
      <label>
        Scientific tool
        <select value={p.model} onChange={(e) => update(pair({ model: e.target.value }))}>
          {tools.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
      <div className="ws-pair">
        {(['a', 'b'] as const).map((side) => (
          <div key={side}>
            <h4>Scenario {side.toUpperCase()}</h4>
            <label>
              Example assumptions
              <select value="" onChange={(e) => preset(side, Number(e.target.value))}>
                <option value="" disabled>
                  Choose an example
                </option>
                {(p.model === 'distance'
                  ? [
                      'Lunar distance',
                      'Mars orbital radius',
                      '100 AU',
                      'Proxima at prescribed speed',
                    ]
                  : p.model === 'power' || p.model === 'comm'
                    ? ['1 AU', '1.5 AU', '5 AU', 'Outer limit']
                    : p.model === 'habitat'
                      ? ['7 days', '180 days', '365 days', '1000 days']
                      : p.model === 'mass'
                        ? [
                            '100 kg propellant',
                            '300 kg propellant',
                            '600 kg propellant',
                            '1000 kg propellant',
                          ]
                        : [
                            'Circular speed',
                            '0.8 circular speed',
                            '1.2 circular speed',
                            '1.5 circular speed',
                          ]
                ).map((x, i) => (
                  <option key={i} value={i}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
            <ModelView id={p.model} saved={p[side]} change={(v) => update({ ...p, [side]: v })} />
          </div>
        ))}
      </div>
      <div className="ws-results">
        <table>
          <thead>
            <tr>
              <th>Reading</th>
              <th>A</th>
              <th>B</th>
            </tr>
          </thead>
          <tbody>
            {a.map((x, i) => (
              <tr key={x.label}>
                <th>{x.label}</th>
                <td>
                  {fmt(x.value)} {x.unit}
                </td>
                <td>
                  {fmt(b[i].value)} {b[i].unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        These are separate idealized calculations, not a complete performance prediction or a
        certified mission design. The labels identify example assumptions, not solved trajectories.
      </p>
      <details>
        <summary>Inspect a parameter sweep</summary>
        <p>
          Hold scenario A fixed and vary {model.controls[0].label}. The table shows the first
          reported quantity.
        </p>
        <table>
          <thead>
            <tr>
              <th>{model.controls[0].label}</th>
              <th>{a[0].label}</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }, (_, i) => {
              const c = model.controls[0],
                v = restore(model, { ...p.a, [c.key]: c.min + ((c.max - c.min) * i) / 4 });
              return (
                <tr key={i}>
                  <td>{fmt(v[c.key])}</td>
                  <td>
                    {fmt(model.calculate(v)[0].value)} {a[0].unit}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
      <div className="ws-save">
        <label>
          Scenario name
          <input maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button
          disabled={!name.trim() || state.snapshots.length >= 6}
          onClick={() =>
            change({
              ...state,
              snapshots: [
                ...state.snapshots,
                { name: name.trim(), pair: p, caseA: state.caseA, caseB: state.caseB },
              ],
            })
          }
        >
          Save comparison
        </button>
        {state.snapshots.map((s, i) => (
          <div className="ws-snapshot" key={i}>
            <button
              onClick={() => change({ ...state, pair: s.pair, caseA: s.caseA, caseB: s.caseB })}
            >
              {s.name}
            </button>
            <button
              aria-label={`Remove ${s.name}`}
              onClick={() =>
                change({ ...state, snapshots: state.snapshots.filter((_, j) => i !== j) })
              }
            >
              Remove
            </button>
          </div>
        ))}
        <button
          onClick={() =>
            download(
              'logos-comparison.json',
              JSON.stringify(
                {
                  version: 1,
                  ...p,
                  cases: [missions[state.caseA], missions[state.caseB]],
                  results: { a, b },
                },
                null,
                2,
              ),
              'application/json',
            )
          }
        >
          Export JSON
        </button>
        <button
          onClick={() =>
            download(
              'logos-comparison.csv',
              [
                'reading,unit,A,B',
                ...a.map((x, i) =>
                  [x.label, x.unit, x.value, b[i].value]
                    .map((y) => '"' + String(y).replaceAll('"', '""') + '"')
                    .join(','),
                ),
              ].join('\n'),
              'text/csv',
            )
          }
        >
          Export CSV
        </button>
      </div>
    </section>
  );
}
