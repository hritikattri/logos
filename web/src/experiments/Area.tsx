import { Axes, Arrow, Scene, WorldPath, Segment, Labels } from '../components/diagram/Scene';
import { DiagramFocus, DiagramObject, ObjectToken } from '../components/diagram/Focus';
import { area } from '../science/signedArea';
import { NumericExperiment } from './NumericExperiment';
import type { ExperimentProps } from './RegisteredExperiment';
export default function Area({ saved, change }: ExperimentProps) {
  return (
    <NumericExperiment model={area} saved={saved} change={change}>
      {(v) => (
        <DiagramFocus>
          <Scene
            title="Area spanned by the two columns"
            description={area.observation(v)}
            camera={{ x: [-6, 6], y: [-6, 6] }}
          >
            {Array.from({ length: 13 }, (_, i) => i - 6).map((n) => (
              <g key={n} aria-hidden="true">
                <Segment from={[n, -6]} to={[n, 6]} color="#e2e8e3" width={1} />
                <Segment from={[-6, n]} to={[6, n]} color="#e2e8e3" width={1} />
              </g>
            ))}
            <Axes />
            <WorldPath
              points={[
                [0, 0],
                [v.a, v.b],
                [v.a + v.c, v.b + v.d],
                [v.c, v.d],
              ]}
              closed
              fill="#87bcb2"
              fillOpacity={0.5}
              stroke="#548c82"
            />
            <DiagramObject id="first" label="First column">
              <Arrow to={[v.a, v.b]} color="#167b79" />
            </DiagramObject>
            <DiagramObject id="second" label="Second column">
              <Arrow to={[v.c, v.d]} color="#a74270" />
            </DiagramObject>
            <Labels
              items={[
                {
                  id: 'first-label',
                  anchor: [v.a, v.b],
                  lines: [`First (${v.a}, ${v.b})`],
                  color: '#167b79',
                  side: 'left',
                },
                {
                  id: 'second-label',
                  anchor: [v.c, v.d],
                  lines: [`Second (${v.c}, ${v.d})`],
                  color: '#a74270',
                },
              ]}
            />
          </Scene>
          <div className="experiment-actions">
            <ObjectToken id="first">
              First column ({v.a}, {v.b})
            </ObjectToken>{' '}
            <ObjectToken id="second">
              Second column ({v.c}, {v.d})
            </ObjectToken>{' '}
            <button onClick={() => change({ a: v.c, b: v.d, c: v.a, d: v.b })}>Swap columns</button>
          </div>
        </DiagramFocus>
      )}
    </NumericExperiment>
  );
}
