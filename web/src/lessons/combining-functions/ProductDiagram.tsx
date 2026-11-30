import { useEffect, useId, useState } from 'react';
import {
  DiagramFocus,
  DiagramObject,
  ObjectToken,
  useDiagramFocus,
} from '../../components/diagram/Focus';
import { Labels, Scene, useScene } from '../../components/diagram/Scene';
import { useTimeline } from '../../components/lab/useTimeline';
import type { Label, Point } from '../../components/diagram/geometry';
import type { Experiment } from './model';
import { fmt, inputChange, productModel } from './model';
import './product-diagram.css';
const colors = { base: '#7d9096', width: '#197c85', height: '#9a6522', corner: '#a74270' };
type AreaModel = ReturnType<typeof productModel>;
export function ProductDiagram({ experiment }: { experiment: Experiment }) {
  return (
    <DiagramFocus>
      <ProductStory experiment={experiment} />
    </DiagramFocus>
  );
}
function ProductStory({ experiment: e }: { experiment: Experiment }) {
  const m = productModel(e.x, inputChange(e.slider), e.frozen);
  const [reveal, setReveal] = useState(e.stage > 0 ? 3 : 0);
  const spread = useTimeline(0, () => {}, { max: 1, millisecondsPerStep: 850 });
  const { selected, select } = useDiagramFocus();
  useEffect(() => {
    if (e.stage > 0) setReveal(3);
  }, [e.stage]);
  const pieces = [
    {
      id: 'width',
      title: 'Right strip',
      formula: 'q Δp',
      area: m.widthTerm,
      color: colors.width,
      available: reveal >= 1,
      explanation: `Width grows by Δp = ${fmt(m.dp, 5)}. Its new strip has the original height q = ${fmt(m.q, 3)}.`,
    },
    {
      id: 'height',
      title: 'Top strip',
      formula: 'p Δq',
      area: m.heightTerm,
      color: colors.height,
      available: reveal >= 2,
      explanation: e.frozen
        ? 'The height is fixed, so Δq = 0 and this strip has no area.'
        : `Height grows by Δq = ${fmt(m.dq, 5)}. This strip has the original width p = ${fmt(m.p, 3)}.`,
    },
    {
      id: 'corner',
      title: 'Corner',
      formula: 'Δp Δq',
      area: m.corner,
      color: colors.corner,
      available: reveal >= 3,
      explanation: e.frozen
        ? 'No height change means no corner.'
        : `Both changes meet here. This piece has width Δp = ${fmt(m.dp, 5)} and height Δq = ${fmt(m.dq, 5)}.`,
    },
  ];
  const chosen = pieces.find((p) => p.id === selected);
  return (
    <section className="product-story" aria-label="Build the product rule from areas">
      <header>
        <h3>Build the new area.</h3>
        <p>
          Keep the original rectangle. Add the pieces one at a time, then select a piece or its
          matching term.
        </p>
      </header>
      <nav className="product-reveals" aria-label="Build the rectangle">
        {['Original', 'Widen', 'Raise', 'Fill the corner'].map((label, i) => (
          <button
            key={label}
            aria-pressed={reveal === i}
            onClick={() => {
              setReveal(i);
              select(null);
              spread.seek(0);
            }}
          >
            <span>{i + 1}</span>
            {label}
          </button>
        ))}
      </nav>
      <Scene
        title="A changing rectangle, with each added area linked to its equation"
        description={`Original width p is ${fmt(m.p)}, height q is ${fmt(m.q)}. Exact added area is ${fmt(m.delta)}. ${reveal < 3 ? 'Some pieces have not been revealed yet.' : 'All added pieces are visible.'}`}
        camera={{ x: [-0.5, m.p + m.dp + 1.3], y: [-0.65, m.q + m.dq + 1.25], padding: 30 }}
        height={(width) => (width < 360 ? 400 : 370)}
      >
        <ProductPieces model={m} reveal={reveal} separation={spread.progress} />
      </Scene>
      <div className="product-direct-actions">
        <button
          disabled={reveal === 0 || spread.playing}
          onClick={() => (spread.progress === 1 ? spread.seek(0) : spread.play())}
        >
          {spread.progress === 1 ? 'Reassemble rectangle' : 'Separate the added pieces'}
        </button>
        <button onClick={() => select(null)}>Show all pieces</button>
      </div>
      <div className="product-equation" aria-label="Exact added area">
        <span>{reveal === 3 ? 'Δ(pq) =' : 'Added so far ='}</span>
        {pieces
          .filter((p) => p.available)
          .map((p, i) => (
            <div key={p.id} className="product-term">
              {i > 0 && <span>+</span>}
              <ObjectToken id={p.id}>
                <span style={{ color: p.color }}>{p.formula}</span>
                <small>{fmt(p.area, 6)}</small>
              </ObjectToken>
            </div>
          ))}
        {reveal === 0 && (
          <span className="product-placeholder">Reveal the added pieces above.</span>
        )}
      </div>
      <div className="product-piece-explanation" aria-live="polite">
        <strong>
          {chosen?.title ??
            (selected === 'base'
              ? 'Original area pq'
              : reveal === 3
                ? 'Every added piece is accounted for.'
                : 'Follow the construction.')}
        </strong>
        <p>
          {chosen?.explanation ??
            (selected === 'base'
              ? 'This area was already present. The product rule counts how it changes, so pq is not an added piece.'
              : reveal === 3
                ? `The two strips and corner account for the entire added area. Total: approximately ${fmt(m.delta, 6)}. The area identity is exact; the displayed values are rounded.`
                : reveal === 0
                  ? 'Start with width p and height q. This original area stays in place while the added pieces appear around it.'
                  : reveal === 1
                    ? 'The right strip accounts for widening at the original height. Next, raise the top edge.'
                    : e.frozen
                      ? 'The height is fixed. There is no top strip or corner to add.'
                      : 'The two strips leave an empty corner where the two changes meet. Fill it to account for the whole new area.')}
        </p>
      </div>
      {reveal === 3 && (
        <div className="product-limit-note">
          <strong>
            {e.perUnit ? 'Now divide every added area by h.' : 'What survives when h gets smaller?'}
          </strong>
          <p>
            {e.frozen
              ? 'With the height fixed, only the right strip contributes.'
              : `The corner contains two small changes multiplied together. After division by h its contribution is ${fmt(m.corner / inputChange(e.slider), 6)}; shrink h to watch that contribution tend to zero.`}
          </p>
          {!e.frozen && (
            <details>
              <summary>Magnify the corner</summary>
              <p>
                This inset uses its own scale. The original diagram above keeps the true relative
                areas.
              </p>
              <Scene
                title="Magnified corner with its exact dimensions"
                description={`Width delta p ${fmt(m.dp, 7)} and height delta q ${fmt(m.dq, 7)}. Magnification does not change the area calculation.`}
                camera={{ x: [-m.dp * 0.6, m.dp * 1.6], y: [-m.dq * 0.6, m.dq * 1.6], padding: 35 }}
                height={260}
              >
                <Region at={[0, 0]} width={m.dp} height={m.dq} color={colors.corner} />
                <Labels
                  items={[
                    {
                      id: 'dp',
                      anchor: [m.dp / 2, 0],
                      lines: [`Δp = ${fmt(m.dp, 5)}`],
                      color: colors.corner,
                    },
                    {
                      id: 'dq',
                      anchor: [m.dp, m.dq / 2],
                      lines: [`Δq = ${fmt(m.dq, 5)}`],
                      color: colors.corner,
                    },
                  ]}
                />
              </Scene>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
function Region({
  at,
  width,
  height,
  color,
  hatch = false,
}: {
  at: Point;
  width: number;
  height: number;
  color: string;
  hatch?: boolean;
}) {
  const id = 'area-' + useId().replace(/[^\w-]/g, '');
  const v = useScene(),
    p = v.project([at[0], at[1] + height]);
  return (
    <>
      {hatch && (
        <defs>
          <pattern id={id} width={7} height={7} patternUnits="userSpaceOnUse">
            <path d="M-1 1L1 -1 M0 7L7 0 M6 8L8 6" stroke={color} strokeWidth={1} />
          </pattern>
        </defs>
      )}
      <rect
        x={p[0]}
        y={p[1]}
        width={width * v.unitX}
        height={height * v.unitY}
        rx={1}
        fill={color}
        fillOpacity={0.23}
        stroke={color}
        strokeWidth={1.5}
      />
      {hatch && (
        <rect
          x={p[0]}
          y={p[1]}
          width={width * v.unitX}
          height={height * v.unitY}
          fill={`url(#${id})`}
          pointerEvents="none"
        />
      )}
    </>
  );
}
function ProductPieces({
  model: m,
  reveal,
  separation,
}: {
  model: AreaModel;
  reveal: number;
  separation: number;
}) {
  const { select } = useDiagramFocus();
  const gap = separation * 0.6;
  const labels: Label[] = [
    {
      id: 'base',
      anchor: [m.p / 2, m.q / 2],
      lines: ['Original area', `p q = ${fmt(m.p * m.q, 4)}`],
      color: '#455e68',
      priority: 3,
      onSelect: () => select('base'),
    },
  ];
  if (reveal >= 1)
    labels.push({
      id: 'width',
      anchor: [m.p + m.dp / 2 + gap, m.q / 2],
      lines: ['Right strip', 'q Δp'],
      color: colors.width,
      priority: 5,
      onSelect: () => select('width'),
    });
  if (reveal >= 2 && m.dq > 0)
    labels.push({
      id: 'height',
      anchor: [m.p / 2, m.q + m.dq / 2 + gap],
      lines: ['Top strip', 'p Δq'],
      color: colors.height,
      priority: 5,
      onSelect: () => select('height'),
    });
  if (reveal >= 3 && m.dq > 0)
    labels.push({
      id: 'corner',
      anchor: [m.p + m.dp / 2 + gap, m.q + m.dq / 2 + gap],
      lines: ['Corner', 'Δp Δq'],
      color: colors.corner,
      priority: 10,
      onSelect: () => select('corner'),
    });
  return (
    <>
      <DiagramObject id="base" label="Select original rectangle">
        <Region at={[0, 0]} width={m.p} height={m.q} color={colors.base} />
      </DiagramObject>
      {reveal >= 1 && (
        <DiagramObject id="width" label="Select right strip q delta p">
          <Region at={[m.p + gap, 0]} width={m.dp} height={m.q} color={colors.width} />
        </DiagramObject>
      )}
      {reveal >= 2 && m.dq > 0 && (
        <DiagramObject id="height" label="Select top strip p delta q">
          <Region at={[0, m.q + gap]} width={m.p} height={m.dq} color={colors.height} />
        </DiagramObject>
      )}
      {reveal >= 3 && m.dq > 0 && (
        <DiagramObject id="corner" label="Select corner delta p delta q">
          <Region
            at={[m.p + gap, m.q + gap]}
            width={m.dp}
            height={m.dq}
            color={colors.corner}
            hatch
          />
        </DiagramObject>
      )}
      <Labels items={labels} />
    </>
  );
}
