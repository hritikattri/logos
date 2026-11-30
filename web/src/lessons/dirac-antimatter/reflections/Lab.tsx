import { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import MafsBoard from '../../../components/lab/MafsBoard';
import { CoordinateField } from '../../../components/lab/CoordinateField';
import { reflectionFrame, showNumber, showVector } from '../../../components/lab/reflections';
import type { Vec2 } from '../../../components/lab/reflections';
import { useTimeline } from '../../../components/lab/useTimeline';
import type { Values } from '../../../components/research/types';
import './styles.css';
const JSXBoard = lazy(() => import('../../../components/lab/JSXGraphBoard'));
const Spatial = lazy(() => import('../../../components/lab/Reflection3D'));
const formatFactor = (n: number) => (n < 0 ? `(${showNumber(n)})` : showNumber(n));
export default function ReflectionLab({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Values) => void;
}) {
  const clock = useTimeline(v.step, (p) => onChange({ step: p })),
    frame = reflectionFrame([v.x, v.y], v.order, clock.progress),
    [row, setRow] = useState(0),
    [compare, setCompare] = useState(true),
    [spatial, setSpatial] = useState<'closed' | 'open' | 'unavailable'>('closed');
  const engine =
    typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('graphics') === 'jsxgraph'
      ? 'jsxgraph'
      : 'mafs';
  function input(next: Vec2) {
    clock.pause();
    onChange({ x: next[0], y: next[1], step: clock.progress });
  }
  function order(next: number) {
    clock.seek(0);
    onChange({ order: next, step: 0 });
  }
  function openSpatial() {
    const canvas = document.createElement('canvas'),
      gl = canvas.getContext('webgl2');
    if (!gl) {
      setSpatial('unavailable');
      return;
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    setSpatial('open');
  }
  const letters = row === 0 ? 'horizontal (x)' : 'vertical (y)',
    coefficients = frame.operator[row],
    output = frame.tip[row],
    completed = frame.t === 0 || frame.t === 1 || frame.t === 2,
    firstName = v.order === 0 ? 'diagonal line x = y' : 'horizontal axis y = 0',
    secondName = v.order === 0 ? 'horizontal axis y = 0' : 'diagonal line x = y';
  return (
    <section
      className="reflection-lab"
      aria-label="Interactive model"
      data-progress={clock.progress.toFixed(3)}
    >
      <header>
        <div>
          <h3>Apply the reflections yourself</h3>
          <p>
            Drag the grey starting point, or edit its coordinates. Then apply each reflection and
            follow the matching matrix calculation.
          </p>
        </div>
        <button
          className="text-button"
          aria-label="Reset model controls"
          onClick={() => {
            clock.seek(0);
            onChange({ x: 1, y: 2, order: 0, step: 0 });
          }}
        >
          <RotateCcw size={18} />
          Reset
        </button>
      </header>
      <div className="reflection-inputs">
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
        <label>
          Order of operations
          <select
            id="research-order"
            value={v.order}
            onChange={(e) => order(Number(e.target.value))}
          >
            <option value={0}>Diagonal, then horizontal</option>
            <option value={1}>Horizontal, then diagonal</option>
          </select>
        </label>
      </div>
      <div className="reflection-linked">
        <div className="reflection-stage">
          <Suspense fallback={<p>Loading the diagram…</p>}>
            {engine === 'mafs' ? (
              <MafsBoard
                input={[v.x, v.y]}
                frame={frame}
                row={row}
                compare={compare}
                onInput={input}
              />
            ) : (
              <JSXBoard
                input={[v.x, v.y]}
                frame={frame}
                row={row}
                compare={compare}
                onInput={input}
              />
            )}
          </Suspense>
          <div className="reflection-legend">
            <span className="input">Starting vector</span>
            <span className="current">Current vector</span>
            {frame.t > 1 && <span className="first">After first reflection</span>}
            <span className="reverse">Other order’s final result</span>
          </div>
          <label className="reflection-compare">
            <input
              type="checkbox"
              checked={compare}
              onChange={(e) => setCompare(e.target.checked)}
            />
            Show the other order’s final result
          </label>
          <div className="reflection-transport">
            <button
              aria-label={clock.playing ? 'Pause transformation' : 'Play transformation'}
              onClick={clock.playing ? clock.pause : clock.play}
            >
              {clock.playing ? <Pause size={20} /> : <Play size={20} />}{' '}
              {clock.playing ? 'Pause' : 'Play'}
            </button>
            <label htmlFor="research-step">
              Timeline <output>{clock.progress.toFixed(2)} / 2</output>
            </label>
            <input
              id="research-step"
              type="range"
              aria-label="Transformation timeline"
              min={0}
              max={2}
              step={0.01}
              value={clock.progress}
              onChange={(e) => clock.seek(Number(e.target.value))}
            />
          </div>
          <div className="reflection-stops">
            <button onClick={() => clock.seek(0)} aria-pressed={frame.t === 0}>
              <SkipBack size={16} />
              Start
            </button>
            <button onClick={() => clock.seek(1)} aria-pressed={frame.t === 1}>
              After first reflection
            </button>
            <button onClick={() => clock.seek(2)} aria-pressed={frame.t === 2}>
              After both
              <SkipForward size={16} />
            </button>
          </div>
          {clock.reduced && (
            <p className="reflection-motion-note">
              Reduced motion is enabled. Play advances to the next completed reflection.
            </p>
          )}
        </div>
        <div className="reflection-account">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={frame.t === 0 ? 'start' : frame.phase}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.7 }}
              transition={{ duration: clock.reduced ? 0 : 0.12 }}
            >
              <h4>
                {frame.t === 0
                  ? '1. Start with your arrow'
                  : frame.phase === 0
                    ? '2. First reflection'
                    : '3. Second reflection'}
              </h4>
              <p>
                {frame.t === 0
                  ? `Your starting vector is ${showVector([v.x, v.y])}. Apply a reflection using the buttons or play through the timeline.`
                  : frame.phase === 0
                    ? `Reflect across the ${firstName}. The matrix acts on the starting coordinates.`
                    : `Now reflect across the ${secondName}. This matrix acts on the first reflection’s output, not the original coordinates.`}
              </p>
            </motion.div>
          </AnimatePresence>
          <p className="reflection-interpolation">
            {completed
              ? 'This position is an exact starting or completed state.'
              : 'Between stops, the diagram deforms continuously from one state to the next. Only the completed stops are reflections.'}
          </p>
          <div className="linked-equation" aria-label="Current matrix and coordinates">
            <div className="coefficient-matrix">
              {frame.operator.map((r, i) => (
                <button
                  key={i}
                  className={row === i ? 'selected' : ''}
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
            <div className="coordinate-column">
              {frame.operand.map((n, i) => (
                <span key={i}>{showNumber(n)}</span>
              ))}
            </div>
            <span>=</span>
            <div className="coordinate-column result">
              {frame.tip.map((n, i) => (
                <motion.span
                  key={i}
                  animate={{ backgroundColor: row === i ? '#d8ead7' : '#ffffff00' }}
                  transition={{ duration: clock.reduced ? 0 : 0.15 }}
                >
                  {showNumber(n)}
                </motion.span>
              ))}
            </div>
          </div>
          <p>
            <strong>Click a matrix row.</strong> The selected row calculates the {letters} output
            coordinate.
          </p>
          <div className="row-arithmetic" aria-live={clock.playing ? 'off' : 'polite'}>
            {formatFactor(coefficients[0])} × {formatFactor(frame.operand[0])} +{' '}
            {formatFactor(coefficients[1])} × {formatFactor(frame.operand[1])} ={' '}
            <strong>{showNumber(output)}</strong>
          </div>
          <p className="row-meaning">
            {row === 0
              ? 'The first row combines the input coordinates to produce the new x. The dashed guide on the diagram points to that horizontal coordinate.'
              : 'The second row combines them to produce the new y. The dashed guide points to that vertical coordinate.'}
          </p>
          <dl className="reflection-readings research-readings">
            <div>
              <dt>Current vector</dt>
              <dd data-testid="current-vector">{showVector(frame.tip)}</dd>
            </div>
            <div>
              <dt>After the first action</dt>
              <dd>{showVector(frame.firstOutput)}</dd>
            </div>
            <div>
              <dt>Final vector</dt>
              <dd data-testid="final-vector">{showVector(frame.final)}</dd>
            </div>
            <div>
              <dt>Other order’s final vector</dt>
              <dd>{showVector(frame.reverse)}</dd>
            </div>
          </dl>
        </div>
      </div>
      <p className="reflection-result">
        At the final stop, compare teal with pink: <strong>{showVector(frame.final)}</strong> and{' '}
        <strong>{showVector(frame.reverse)}</strong> are opposites. Adding their corresponding
        coordinates gives (0, 0).
      </p>
      <details
        className="reflection-spatial-option"
        open={spatial !== 'closed'}
        onToggle={(e) => {
          if (!e.currentTarget.open) setSpatial('closed');
        }}
      >
        <summary
          onClick={(e) => {
            if (spatial === 'closed') {
              e.preventDefault();
              openSpatial();
            }
          }}
        >
          View the same arrows in 3D
        </summary>
        {spatial === 'open' && (
          <Suspense fallback={<p>Loading the spatial view…</p>}>
            <Spatial input={[v.x, v.y]} tip={frame.tip} reverse={frame.reverse} compare={compare} />
          </Suspense>
        )}
        {spatial === 'unavailable' && (
          <p>
            3D rendering is unavailable in this browser. You can explore all reflection calculations
            in the 2D diagram above.
          </p>
        )}
      </details>
    </section>
  );
}
