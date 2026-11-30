import { lazy, Suspense, useState } from 'react';
import { Pause, Play, RotateCcw, ArrowRight } from 'lucide-react';
import { MathText } from '../../../components/Math';
import { CoordinateField } from '../../../components/lab/CoordinateField';
import { SpatialOption } from '../../../components/lab/SpatialOption';
import { reflectionFrame, showNumber, showVector } from '../../../components/lab/reflections';
import type { Vec2 } from '../../../components/lab/reflections';
import { useTimeline } from '../../../components/lab/useTimeline';
import type { Values } from '../../../components/research/types';
import { CancellationScene, palette, ReflectionScene } from './Scenes';
import './styles.css';
const Legacy = lazy(() => import('./LegacyLab'));
const factor = (n: number) => (n < 0 ? `(${showNumber(n)})` : showNumber(n));
export default function ReflectionLab(props: {
  values: Values;
  onChange: (patch: Values) => void;
}) {
  const engine =
    typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('graphics');
  return engine === 'mafs' || engine === 'jsxgraph' ? (
    <Suspense fallback={<p>Loading comparison diagram…</p>}>
      <Legacy {...props} />
    </Suspense>
  ) : (
    <ReflectionStudio {...props} />
  );
}
function ReflectionStudio({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Values) => void;
}) {
  const clock = useTimeline(v.step, (step) => onChange({ step }));
  const [row, setRow] = useState<number | null>(null),
    [construction, setConstruction] = useState(false);
  const f = reflectionFrame([v.x, v.y], v.order, clock.progress),
    coefficients = f.operator[row ?? 0];
  const input = (next: Vec2) => {
    clock.pause();
    onChange({ x: next[0], y: next[1], step: clock.progress });
  };
  const zero = v.x === 0 && v.y === 0;
  const stepText =
    clock.progress === 0
      ? 'Begin with one arrow in both pictures.'
      : clock.progress <= 1
        ? 'First reflection: each picture uses a different mirror.'
        : 'Second reflection: each mirror acts on the previous result.';
  return (
    <section
      className="reflection-studio"
      aria-label="Interactive model"
      data-progress={clock.progress.toFixed(3)}
    >
      <header className="rs-header">
        <p className="rs-kicker">ONE ARROW · TWO ORDERS</p>
        <h3>Same mirrors. Opposite answers.</h3>
        <p>
          Drag either grey point. Both pictures start with your arrow. Apply the reflections and
          watch where their tips end up.
        </p>
      </header>
      <div className="rs-inputs">
        <CoordinateField
          id="research-x"
          label="Starting x"
          value={v.x}
          onChange={(x) => input([x, v.y])}
        />
        <CoordinateField
          id="research-y"
          label="Starting y"
          value={v.y}
          onChange={(y) => input([v.x, y])}
        />
        <button
          className="rs-reset"
          aria-label="Reset model controls"
          onClick={() => {
            clock.seek(0);
            setRow(null);
            onChange({ x: 1, y: 2, order: 0, step: 0 });
          }}
        >
          <RotateCcw size={18} />
          Reset
        </button>
      </div>
      <div className="rs-pictures">
        {[0, 1].map((order) => (
          <div
            className="rs-picture"
            key={order}
            data-order={order}
            data-selected={v.order === order}
          >
            <button
              className="rs-picture-title"
              aria-pressed={v.order === order}
              onClick={() => onChange({ order, step: clock.progress })}
            >
              <span
                className="rs-order-name"
                style={{ color: order === 0 ? palette.left : palette.right }}
              >
                {order === 0 ? 'Diagonal' : 'Horizontal'}
                <ArrowRight size={18} />
                {order === 0 ? 'Horizontal' : 'Diagonal'}
              </span>
              <span>
                {v.order === order ? 'Calculation selected below' : 'Select this calculation'}
              </span>
            </button>
            <ReflectionScene
              input={[v.x, v.y]}
              order={order}
              progress={clock.progress}
              row={row}
              construction={construction}
              onInput={input}
              onRow={setRow}
            />
            <div
              className="rs-path"
              aria-label={
                order === 0
                  ? 'Diagonal then horizontal coordinates'
                  : 'Horizontal then diagonal coordinates'
              }
            >
              <span>{showVector([v.x, v.y])}</span>
              {clock.progress >= 1 && (
                <>
                  <ArrowRight size={17} />
                  <span>{showVector(reflectionFrame([v.x, v.y], order, 1).tip)}</span>
                </>
              )}
              {clock.progress === 2 && (
                <>
                  <ArrowRight size={17} />
                  <strong style={{ color: order === 0 ? palette.left : palette.right }}>
                    {showVector(reflectionFrame([v.x, v.y], order, 2).tip)}
                  </strong>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="rs-transport">
        <p className="rs-stage-caption">{stepText}</p>
        <div className="rs-play-row">
          <button
            className="rs-play"
            aria-label={clock.playing ? 'Pause transformation' : 'Play transformation'}
            onClick={clock.playing ? clock.pause : clock.play}
          >
            {clock.playing ? <Pause size={18} /> : <Play size={18} />}
            {clock.playing ? 'Pause' : 'Play'}
          </button>
          <label htmlFor="research-step">
            Transformation timeline <output>{clock.progress.toFixed(2)} / 2</output>
          </label>
        </div>
        <input
          id="research-step"
          aria-label="Transformation timeline"
          type="range"
          min={0}
          max={2}
          step={0.01}
          value={clock.progress}
          onChange={(e) => clock.seek(Number(e.target.value))}
        />
        <div className="rs-stops">
          {['Start', 'After first reflection', 'After both'].map((label, t) => (
            <button key={label} aria-pressed={clock.progress === t} onClick={() => clock.seek(t)}>
              {label}
            </button>
          ))}
        </div>
        <label className="rs-construction">
          <input
            type="checkbox"
            checked={construction}
            onChange={(e) => setConstruction(e.target.checked)}
          />
          Show the line joining each point to its reflected position
        </label>
        {construction && (
          <p className="rs-note">
            For a point off the mirror, this line crosses it at a right angle. The dot is halfway
            between the point and its reflection.
          </p>
        )}
        <p className="rs-note">
          {clock.reduced
            ? 'Reduced motion: Play advances to the next completed reflection.'
            : 'Coordinates are rounded to two decimals. Between stops, arrows move through a deformation. The completed stops are the actual reflections.'}
        </p>
      </div>
      <details className="rs-calculation">
        <summary>Connect the picture to its matrix</summary>
        <div className="rs-calculation-body">
          <label htmlFor="research-order">Read the calculation for</label>
          <select
            id="research-order"
            value={v.order}
            onChange={(e) => onChange({ order: Number(e.target.value), step: clock.progress })}
          >
            <option value={0}>Diagonal, then horizontal</option>
            <option value={1}>Horizontal, then diagonal</option>
          </select>
          <p>
            Each row produces one coordinate. Select a row to locate that coordinate in both
            pictures.
          </p>
          <div className="rs-matrix" aria-label="Current matrix and coordinates">
            <div className="rs-matrix-rows">
              {f.operator.map((r, i) => (
                <button
                  key={i}
                  aria-pressed={row === i}
                  aria-label={`Explain ${i === 0 ? 'first' : 'second'} matrix row`}
                  onClick={() => setRow(i)}
                >
                  {r.map((n, j) => (
                    <span key={j}>{showNumber(n)}</span>
                  ))}
                </button>
              ))}
            </div>
            <span>×</span>
            <div className="rs-column">
              {f.operand.map((n, i) => (
                <span key={i}>{showNumber(n)}</span>
              ))}
            </div>
            <span>=</span>
            <div className="rs-column">
              {f.tip.map((n, i) => (
                <button
                  key={i}
                  aria-label={`Locate ${i === 0 ? 'x' : 'y'} coordinate`}
                  aria-pressed={row === i}
                  onClick={() => setRow(i)}
                >
                  {showNumber(n)}
                </button>
              ))}
            </div>
          </div>
          <p className="row-arithmetic">
            {factor(coefficients[0])} × {factor(f.operand[0])} + {factor(coefficients[1])} ×{' '}
            {factor(f.operand[1])} = <strong>{showNumber(f.tip[row ?? 0])}</strong>
          </p>
          <dl className="rs-readings">
            <div>
              <dt>Current vector</dt>
              <dd data-testid="current-vector">{showVector(f.tip)}</dd>
            </div>
            <div>
              <dt>Final vector</dt>
              <dd data-testid="final-vector">{showVector(f.final)}</dd>
            </div>
          </dl>
        </div>
      </details>
      <p className="rs-current" aria-live={clock.playing ? 'off' : 'polite'}>
        Selected picture: <output data-testid="scene-current-vector">{showVector(f.tip)}</output>
      </p>
      {clock.progress === 2 && (
        <Cancellation key={`${v.x},${v.y}`} input={[v.x, v.y]} zero={zero} />
      )}
      <SpatialOption input={[v.x, v.y]} tip={f.tip} reverse={f.reverse} />
    </section>
  );
}
function Cancellation({ input, zero }: { input: Vec2; zero: boolean }) {
  const join = useTimeline(0, () => {}, { max: 1, millisecondsPerStep: 1100 });
  const a = reflectionFrame(input, 0, 2).final,
    b = reflectionFrame(input, 1, 2).final;
  return (
    <section
      className="rs-cancellation"
      aria-label="Why the results cancel"
      data-joined={join.progress.toFixed(3)}
    >
      <p className="rs-kicker">BRING THE RESULTS TOGETHER</p>
      <h4>{zero ? 'The zero arrow stays zero.' : 'What happens when you add them?'}</h4>
      <p>
        {zero
          ? 'Both reflections leave (0, 0) unchanged. Their sum is also (0, 0).'
          : 'To add vectors, place the tail of the second arrow at the tip of the first. Keep its length and direction unchanged.'}
      </p>
      {!zero && (
        <>
          <button
            className="rs-join"
            onClick={() => (join.progress === 1 ? join.seek(0) : join.play())}
            disabled={join.playing}
          >
            {join.progress === 1 ? 'Separate the arrows' : 'Place arrows head to tail'}
            <ArrowRight size={18} />
          </button>
          <CancellationScene input={input} progress={join.progress} />
        </>
      )}
      {(join.progress === 1 || zero) && (
        <div className="rs-sum" role="status">
          <span style={{ color: palette.left }}>{showVector(a)}</span>
          <span>+</span>
          <span style={{ color: palette.right }}>{showVector(b)}</span>
          <span>= (0, 0)</span>
        </div>
      )}
      {(join.progress === 1 || zero) && (
        <p>
          The coordinate changes cancel. In matrix language, <MathText tex="ZS+SZ=0" />. This works
          for every starting arrow.
        </p>
      )}
    </section>
  );
}
