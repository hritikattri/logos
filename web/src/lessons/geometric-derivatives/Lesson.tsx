import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { LessonProps } from '../registry';
import { MathText } from '../../components/Math';
import { experiments } from './experiments';
import { diagram } from './geometry';
import { story } from './explanation';
import {
  explored,
  fmt,
  formulas,
  initialCheckpoint,
  inputChange,
  limits,
  model,
  restoreCheckpoint,
  titles,
  variants,
} from './model';
import type { Checkpoint, PartState, Variant } from './model';

const stages = ['See the change', 'Count the pieces', 'Divide by h', 'Take the limit'];
const Explanation = memo(function Explanation({ id, stage }: { id: Variant; stage: number }) {
  const html = useMemo(() => story(id, stage), [id, stage]);
  return <div className="authored-explanation" dangerouslySetInnerHTML={{ __html: html }} />;
});

export default function Derivatives({ session, initial, requestedPart }: LessonProps) {
  const [checkpoint, setCheckpoint] = useState<Checkpoint>(() => {
    const saved = restoreCheckpoint(initial?.state);
    if (variants.includes(requestedPart as Variant)) saved.active = requestedPart as Variant;
    return saved;
  });
  const [animating, setAnimating] = useState(false);
  const [animationNote, setAnimationNote] = useState('');
  const frame = useRef(0);
  const latest = useRef(checkpoint);
  const active = checkpoint.active;
  const part = checkpoint.parts[active];
  const experiment = experiments[active];
  const h = inputChange(active, part.slider);
  const result = model(active, part.x, h);
  const count = explored(checkpoint);
  const html = useMemo(
    () => diagram(active, part.x, h, part.stage, part.exploded),
    [active, part.x, h, part.stage, part.exploded],
  );

  function commit(next: Checkpoint) {
    latest.current = next;
    setCheckpoint(next);
    session.update({
      state: next as unknown as Record<string, unknown>,
      checkpoint_version: 1,
      lesson_version: session.lesson.version,
      status: explored(next) === variants.length ? 'explored' : 'in_progress',
      location: `${titles[next.active]} · ${stages[next.parts[next.active].stage]}`,
    });
  }
  function change(patch: Partial<PartState>) {
    const current = latest.current;
    commit({
      ...current,
      parts: { ...current.parts, [current.active]: { ...current.parts[current.active], ...patch } },
    });
  }
  function stop() {
    cancelAnimationFrame(frame.current);
    setAnimating(false);
  }
  function select(id: Variant) {
    stop();
    setAnimationNote('');
    commit({ ...latest.current, active: id });
  }
  function stage(index: number) {
    change({ stage: index, viewedLimit: index === 3 || latest.current.parts[active].viewedLimit });
  }
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      void session.flush();
    },
    [session],
  );
  function animate() {
    if (animating) {
      stop();
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      change({ slider: 1000 });
      setAnimationNote('Smallest shown h. The limit itself is never drawn.');
      return;
    }
    const startSlider = part.slider >= 999 ? 0 : part.slider;
    const started = performance.now();
    setAnimating(true);
    setAnimationNote('');
    const tick = (time: number) => {
      const fraction = Math.min(1, (time - started) / 3500);
      change({ slider: startSlider + (1000 - startSlider) * fraction });
      if (fraction < 1) frame.current = requestAnimationFrame(tick);
      else {
        setAnimating(false);
        setAnimationNote('Smallest shown h. The limit itself is never drawn.');
      }
    };
    frame.current = requestAnimationFrame(tick);
  }
  const nextId = variants[variants.indexOf(active) + 1];
  // Vary display order while storing the original authored answer index.
  const orders = [
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1],
    [1, 2, 0],
    [2, 0, 1],
  ];
  const order = orders[variants.indexOf(active)];

  return (
    <>
      <nav className="experiment-tabs" aria-label="Five geometric experiments">
        {variants.map((id, i) => (
          <button
            key={id}
            className={active === id ? 'experiment-tab active' : 'experiment-tab'}
            aria-current={active === id ? 'step' : undefined}
            onClick={() => select(id)}
          >
            <span className="tab-number">
              {checkpoint.parts[id].correct && checkpoint.parts[id].viewedLimit ? (
                <Check size={13} aria-label="Explored" />
              ) : (
                String(i + 1).padStart(2, '0')
              )}
            </span>
            <MathText tex={formulas[id]} />
            <span className="tab-name">{titles[id]}</span>
          </button>
        ))}
      </nav>
      <div className="experiment-heading">
        <div>
          <p className="eyebrow">
            Experiment {String(variants.indexOf(active) + 1).padStart(2, '0')} <span> / 05</span>
          </p>
          <h2>{experiment.title}</h2>
          <p>{experiment.kicker}</p>
        </div>
        <MathText tex={`\\frac{d}{dx}\\!\\left(${formulas[active]}\\right)=${limits[active]}`} />
      </div>
      <div className="workbench">
        <section className="experiment-panel" aria-label="Interactive geometry">
          <div className="canvas-toolbar">
            <span>
              <span className="live-dot" /> LIVE GEOMETRY
            </span>
            <button
              className="icon-button"
              title="Reset this experiment"
              aria-label="Reset this experiment"
              onClick={() => {
                stop();
                setAnimationNote('');
                change(initialCheckpoint().parts[active]);
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <svg
            className="geometry"
            viewBox="0 0 600 410"
            role="img"
            aria-label={`${titles[active]}. ${experiment.note} Starting input ${fmt(part.x)}. Input change ${fmt(h)}. Output change ${fmt(result.delta)}.`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <div className="geometry-legend">
            {experiment.legend.map(([color, label]) => (
              <span key={color}>
                <i className={`swatch ${color}`} />
                {label}
              </span>
            ))}
          </div>
          <p className="geometry-note">{experiment.note}</p>
          <div className="controls">
            <label className="slider-label" htmlFor="starting-input">
              <span>{experiment.label}</span>
              <output htmlFor="starting-input">{fmt(part.x, 2)}</output>
            </label>
            <input
              id="starting-input"
              type="range"
              min={experiment.min}
              max={experiment.max}
              step=".01"
              value={part.x}
              onChange={(e) => {
                stop();
                change({ x: Number(e.target.value) });
              }}
            />
            <label className="slider-label" htmlFor="input-change">
              <span>
                Input change <MathText tex="h" />
              </span>
              <output htmlFor="input-change">{fmt(h, 6)}</output>
            </label>
            <input
              id="input-change"
              type="range"
              min="0"
              max="1000"
              step="1"
              value={part.slider}
              aria-valuetext={`h = ${fmt(h, 6)}; moving right makes h smaller`}
              onChange={(e) => {
                stop();
                setAnimationNote('');
                change({ slider: Number(e.target.value) });
              }}
            />
            <div className="range-direction">
              <span>A visible change</span>
              <span>A thousand times smaller →</span>
            </div>
            <div className="experiment-actions">
              <button className="button outline" onClick={animate}>
                {animating ? <Pause size={14} /> : <Play size={14} />}{' '}
                {animating ? 'Pause' : 'Animate h → 0'}
              </button>
              {active === 'cube' && (
                <button
                  className="text-button"
                  aria-pressed={part.exploded}
                  onClick={() => change({ exploded: !part.exploded })}
                >
                  {part.exploded ? 'Reassemble cube' : 'Separate pieces'}
                </button>
              )}
            </div>
            {animationNote && (
              <p className="animation-note" role="status">
                {animationNote}
              </p>
            )}
          </div>
        </section>
        <section className="reasoning-panel" aria-label="Geometric derivation">
          <nav className="stage-nav" aria-label="Derivation steps">
            {stages.map((name, i) => (
              <button
                key={name}
                className={part.stage === i ? 'active' : ''}
                aria-current={part.stage === i ? 'step' : undefined}
                onClick={() => stage(i)}
              >
                <span>{i + 1}</span>
                {name}
              </button>
            ))}
          </nav>
          <div className="reasoning-copy">
            <Explanation id={active} stage={part.stage} />
            {part.stage >= 2 && (
              <div className="numeric-study">
                <div className="numeric-values">
                  <div>
                    <span>Finite rate Δf / h</span>
                    <strong>{fmt(result.rate)}</strong>
                  </div>
                  <div>
                    <span>{part.stage === 3 ? 'Derivative at this x' : 'Input change h'}</span>
                    <strong>{fmt(part.stage === 3 ? result.limit : h)}</strong>
                  </div>
                </div>
                <div className="table-scroll">
                  <table>
                    <caption>Watch the finite rate converge</caption>
                    <thead>
                      <tr>
                        <th>Input change</th>
                        <th>Finite rate</th>
                        {part.stage === 3 && <th>Distance to limit</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 0.1, 0.01].map((factor) => {
                        const m = model(active, part.x, h * factor);
                        return (
                          <tr key={factor}>
                            <td>{fmt(h * factor, 7)}</td>
                            <td>{fmt(m.rate, 7)}</td>
                            {part.stage === 3 && <td>{fmt(Math.abs(m.rate - m.limit), 7)}</td>}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="small-copy">
                  Rounded decimal readouts. Every shown h is still positive.
                </p>
              </div>
            )}
            <div className="stage-actions">
              <button
                className="text-button"
                disabled={part.stage === 0}
                onClick={() => stage(part.stage - 1)}
              >
                <ArrowLeft size={15} />
                Back
              </button>
              {part.stage < 3 ? (
                <button className="button" onClick={() => stage(part.stage + 1)}>
                  {stages[part.stage + 1]}
                  <ArrowRight size={15} />
                </button>
              ) : nextId ? (
                <button className="button" onClick={() => select(nextId)}>
                  Next experiment
                  <ArrowRight size={15} />
                </button>
              ) : (
                <a className="button" href="#reflection">
                  Reflect on this lesson
                  <ArrowRight size={15} />
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
      <div className="below-workbench">
        <section className="prediction">
          <div className="section-kicker">
            <Lightbulb size={17} />
            <span>Pause & predict</span>
          </div>
          <h3>{experiment.question}</h3>
          <div className="answer-options">
            {order.map((index, position) => (
              <button
                key={index}
                className={`answer ${part.answer === index ? (index === experiment.correct ? 'correct' : 'incorrect') : ''}`}
                aria-pressed={part.answer === index}
                onClick={() =>
                  change({ answer: index, correct: part.correct || index === experiment.correct })
                }
              >
                <span>{String.fromCharCode(65 + position)}</span>
                {experiment.answers[index]}
                {part.answer === index && index === experiment.correct && <Check size={17} />}
              </button>
            ))}
          </div>
          {part.answer !== null && (
            <p className="answer-feedback" role="status">
              {part.answer === experiment.correct
                ? experiment.feedback
                : 'Try again. Look at the geometry, then account for what actually changes.'}
            </p>
          )}
        </section>
        <aside className="domain-note">
          <p className="eyebrow">Keep the model honest</p>
          <p>{experiment.scope}</p>
          <details>
            <summary>
              What does “explored” mean? <ChevronDown size={14} />
            </summary>
            <p>
              Visit the limiting argument and answer the prediction for each picture. This records
              exploration, not mastery. Come back and reconstruct the reasoning without hints.
            </p>
          </details>
          <div className="explored-count">
            <span>{count} of 5 pictures explored</span>
            <div
              className="progress-track"
              role="img"
              aria-label={`${count} of 5 pictures explored`}
            >
              <span style={{ width: `${count * 20}%` }} />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
