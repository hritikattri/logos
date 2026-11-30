import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lightbulb, Pause, Play, RotateCcw } from 'lucide-react';
import type { LessonProps } from '../registry';
import { MathText as M } from '../../components/Math';
import { Diagram } from './Diagrams';
import { Equation, Explanation } from './Explanation';
import { Practice } from './Practice';
import {
  bounds,
  chainModel,
  complete,
  correctAnswers,
  evaluate,
  explored,
  fmt,
  initialCheckpoint,
  inputChange,
  names,
  productModel,
  restoreCheckpoint,
  rules,
  stages,
} from './model';
import type { Checkpoint, Experiment, Rule } from './model';
import './styles.css';

const info = {
  sum: {
    symbol: '+',
    tag: 'ADD THE CHANGES',
    title: 'Two changes can reinforce—or cancel.',
    description: 'A shared input moves both outputs. Their signed changes add.',
    function: 'y=x^2+kx',
    general: "(p+q)'=p'+q'",
    question: 'At x = 1.5, p = x² and q = −3x. What is the instantaneous rate of p + q?',
    answers: ['6', '0', '−3'],
    feedback:
      'The square contributes 2x = 3 and the line contributes −3. The rates cancel, though the finite change h² is still present.',
  },
  product: {
    symbol: '×',
    tag: 'ACCOUNT FOR EVERY PIECE',
    title: 'One changing side is only half the story.',
    description: 'Two changing lengths create two strips and a small corner.',
    function: 'y=(x^2+1)(2x+1)',
    general: String.raw`(pq)'=q\,p'+p\,q'`,
    question: 'Hold q fixed at 3. What is the derivative of the product pq?',
    answers: ['p′', '3p′', 'p′q′ = 0'],
    feedback:
      'Only p changes, but its change sweeps out a strip with height 3. The remaining area rate is 3p′.',
  },
  chain: {
    symbol: '∘',
    tag: 'FOLLOW THE INTERMEDIATE CHANGE',
    title: 'A nudge becomes the next map’s input.',
    description: 'Each map rescales the response reaching the next one.',
    function: String.raw`y=\sin(x^2)`,
    general: String.raw`(f\circ g)'=(f'\circ g)\,g'`,
    question: 'For sin(x²), which value belongs inside the outer cosine?',
    answers: ['x²', 'x', '2x'],
    feedback:
      'Sine receives u = x², so its local rate is cos(x²). Multiplying by the inner rate 2x completes the chain rule.',
  },
} as const;

export default function CombiningFunctions({ session, initial, requestedPart }: LessonProps) {
  const [checkpoint, setCheckpoint] = useState<Checkpoint>(() => {
    const saved = restoreCheckpoint(initial?.state);
    if (rules.includes(requestedPart as Rule)) saved.active = requestedPart as Rule;
    return saved;
  });
  const latest = useRef(checkpoint),
    frame = useRef(0);
  const [animating, setAnimating] = useState(false);
  const active = checkpoint.active,
    e = checkpoint.experiments[active],
    copy = info[active];
  const h = inputChange(e.slider),
    result = evaluate(active, e);
  function commit(next: Checkpoint) {
    latest.current = next;
    setCheckpoint(next);
    session.update({
      state: next as unknown as Record<string, unknown>,
      lesson_version: session.lesson.version,
      checkpoint_version: 1,
      status: complete(next) ? 'explored' : 'in_progress',
      location: `${names[next.active]} functions · ${stages[next.experiments[next.active].stage]}`,
    });
  }
  function update(patch: Partial<Experiment>) {
    const current = latest.current;
    commit({
      ...current,
      experiments: {
        ...current.experiments,
        [current.active]: { ...current.experiments[current.active], ...patch },
      },
    });
  }
  function stop() {
    cancelAnimationFrame(frame.current);
    setAnimating(false);
  }
  function select(rule: Rule) {
    stop();
    commit({ ...latest.current, active: rule });
  }
  function setStage(stage: number) {
    update({
      stage,
      perUnit: stage >= 2,
      visitedLimit: stage === 3 || latest.current.experiments[active].visitedLimit,
    });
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
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update({ slider: 1000 });
      return;
    }
    const start = e.slider >= 999 ? 0 : e.slider,
      began = performance.now();
    setAnimating(true);
    const tick = (now: number) => {
      const fraction = Math.min(1, (now - began) / 3000);
      update({ slider: start + (1000 - start) * fraction });
      if (fraction < 1) frame.current = requestAnimationFrame(tick);
      else setAnimating(false);
    };
    frame.current = requestAnimationFrame(tick);
  }
  function preset(patch: Partial<Experiment>) {
    stop();
    update(patch);
  }
  const chain = active === 'chain' ? chainModel(e.x, h) : null;
  const product = active === 'product' ? productModel(e.x, h, e.frozen) : null;
  const nextRule = rules[rules.indexOf(active) + 1];
  return (
    <div className="cf-lesson">
      <div className="cf-orientation">
        <span>
          01 <span>Combine the pictures.</span>
        </span>
        <span>
          02 <span>Build the rules.</span>
        </span>
        <span>
          03 <span>Try them together.</span>
        </span>
      </div>
      <nav className="cf-rule-tabs" aria-label="Ways to combine functions">
        {rules.map((rule, i) => (
          <button
            key={rule}
            aria-current={active === rule ? 'step' : undefined}
            onClick={() => select(rule)}
            className={active === rule ? 'active' : ''}
          >
            <span className="cf-tab-symbol" aria-hidden="true">
              {info[rule].symbol}
            </span>
            <span>
              <small>
                0{i + 1} /{' '}
                {rule === 'sum' ? 'SUM RULE' : rule === 'product' ? 'PRODUCT RULE' : 'CHAIN RULE'}
              </small>
              <strong>{names[rule]}</strong>
            </span>
            {checkpoint.experiments[rule].visitedLimit && checkpoint.experiments[rule].solved && (
              <Check size={15} aria-label="Explored" />
            )}
          </button>
        ))}
      </nav>
      <header className="cf-intro">
        <p className="eyebrow">{copy.tag}</p>
        <h2>{copy.title}</h2>
        <p>{copy.description}</p>
      </header>
      <div className="cf-workbench">
        <section className="cf-lab" aria-label={`${names[active]} experiment`}>
          <div className="cf-lab-top">
            <span>
              <span className="live-dot" />
              ONE INPUT CHANGE, h
            </span>
            <button
              className="icon-button"
              aria-label="Reset current rule experiment"
              onClick={() => {
                stop();
                update(initialCheckpoint().experiments[active]);
              }}
            >
              <RotateCcw size={15} />
            </button>
          </div>
          <div className="cf-function">
            <M
              tex={
                active === 'product' && e.frozen
                  ? 'y=3(x^2+1)'
                  : active === 'sum'
                    ? `y=x^2${e.coefficient < 0 ? '' : '+'}${fmt(e.coefficient)}x`
                    : copy.function
              }
            />
          </div>
          {active === 'sum' && (
            <div className="cf-view-toggle" aria-label="Arrow measurements">
              <button aria-pressed={!e.perUnit} onClick={() => update({ perUnit: false })}>
                Actual changes
              </button>
              <button aria-pressed={e.perUnit} onClick={() => update({ perUnit: true })}>
                Changes / h
              </button>
            </div>
          )}
          <Diagram rule={active} experiment={e} />
          <div className="cf-legend">
            {active === 'sum' ? (
              <>
                <span>
                  <i className="teal" />
                  p: the square
                </span>
                <span>
                  <i className="gold" />
                  q: the line
                </span>
                <span>
                  <i className="ink" />
                  their total
                </span>
              </>
            ) : active === 'product' ? (
              <>
                <span>
                  <i className="teal" />
                  right strip: q Δp
                </span>
                <span>
                  <i className="gold" />
                  top strip: p Δq
                </span>
                <span>
                  <i className="coral" />
                  hatched corner: Δp Δq
                </span>
              </>
            ) : (
              <>
                <span>
                  <i className="teal" />
                  inner map: square
                </span>
                <span>
                  <i className="gold" />
                  outer map: sine
                </span>
              </>
            )}
          </div>
          {chain && (
            <dl className="cf-map-values" aria-label="Values before and after the nudge">
              <div>
                <dt>Input x</dt>
                <dd>
                  {fmt(e.x)} <span>→</span> {fmt(e.x + h)}
                </dd>
              </div>
              <div>
                <dt>Middle u = x²</dt>
                <dd>
                  {fmt(chain.u)} <span>→</span> {fmt(chain.u + chain.du)}
                </dd>
              </div>
              <div>
                <dt>Output sin u</dt>
                <dd>
                  {fmt(chain.y)} <span>→</span> {fmt(chain.y + chain.delta)}
                </dd>
              </div>
            </dl>
          )}
          <div className="cf-controls">
            <label htmlFor="cf-input">
              <span>
                Starting input <M tex="x" />
              </span>
              <output htmlFor="cf-input">{fmt(e.x, 3)}</output>
            </label>
            <input
              id="cf-input"
              type="range"
              min={bounds[active][0]}
              max={bounds[active][1]}
              step=".01"
              value={e.x}
              onChange={(event) => {
                stop();
                update({ x: Number(event.target.value) });
              }}
            />
            {active === 'sum' && (
              <>
                <label htmlFor="cf-coefficient">
                  <span>
                    Line’s slope <M tex="k" />
                  </span>
                  <output htmlFor="cf-coefficient">{fmt(e.coefficient, 2)}</output>
                </label>
                <input
                  id="cf-coefficient"
                  type="range"
                  min="-4"
                  max="4"
                  step=".1"
                  value={e.coefficient}
                  onChange={(event) => {
                    stop();
                    update({ coefficient: Number(event.target.value) });
                  }}
                />
              </>
            )}
            <label htmlFor="cf-nudge">
              <span>
                Nonzero input change <M tex="h" />
              </span>
              <output htmlFor="cf-nudge">{fmt(h, 6)}</output>
            </label>
            <input
              id="cf-nudge"
              type="range"
              min="0"
              max="1000"
              step="1"
              value={e.slider}
              aria-valuetext={`h = ${fmt(h, 6)}; move right to shrink`}
              onChange={(event) => {
                stop();
                update({ slider: Number(event.target.value) });
              }}
            />
            <div className="cf-range-caption">
              <span>A visible nudge</span>
              <span>1,000× smaller →</span>
            </div>
            <div className="cf-control-actions">
              <button className="button outline" onClick={animate}>
                {animating ? <Pause size={13} /> : <Play size={13} />}
                {animating ? 'Pause nudge' : 'Shrink h'}
              </button>
              {active === 'sum' ? (
                <button
                  className="text-button"
                  onClick={() => preset({ x: 1.5, coefficient: -3, slider: 0 })}
                >
                  Try cancellation
                </button>
              ) : active === 'product' ? (
                <button
                  className="text-button"
                  aria-pressed={e.frozen}
                  onClick={() => preset({ frozen: !e.frozen })}
                >
                  {e.frozen ? 'Let both sides change' : 'Freeze height at 3'}
                </button>
              ) : (
                <button className="text-button" onClick={() => preset({ x: 1.6 })}>
                  Reverse the response
                </button>
              )}
            </div>
            {active === 'chain' && (
              <div className="cf-chain-presets">
                <button onClick={() => preset({ x: 0 })}>Zero inner slope</button>
                <button onClick={() => preset({ x: -0.2, slider: 0 })}>Zero middle change</button>
              </div>
            )}
            <p className="cf-domain">
              {active === 'sum'
                ? 'Both tracks share a scale. Changing to rates changes the scale explicitly; no automatic zoom is used.'
                : active === 'product'
                  ? 'Positive lengths keep the area picture literal. The general product identity also works with signed values.'
                  : 'The axes have different scales and units. Read the numerical ratios, not pixel lengths. Sine uses radians.'}{' '}
              The displayed h stays positive.
            </p>
          </div>
        </section>
        <section className="cf-reasoning" aria-label={`${names[active]} derivation`}>
          <nav className="cf-stages" aria-label="Build this rule">
            {stages.map((name, i) => (
              <button
                key={name}
                className={e.stage === i ? 'active' : ''}
                aria-current={e.stage === i ? 'step' : undefined}
                onClick={() => setStage(i)}
              >
                <span>{i + 1}</span>
                {name}
              </button>
            ))}
          </nav>
          <div className="cf-reasoning-body">
            <Explanation rule={active} stage={e.stage} frozen={e.frozen} />
            {e.stage >= 2 && (
              <div className="cf-live-rates">
                <p className="cf-mini-label">AT YOUR CURRENT INPUT</p>
                {product && (
                  <div className="cf-contributions">
                    <span className="teal">
                      q Δp / h <b>{fmt(product.widthTerm / h)}</b>
                    </span>
                    <span className="gold">
                      p Δq / h <b>{fmt(product.heightTerm / h)}</b>
                    </span>
                    <span className="coral">
                      corner / h <b>{fmt(product.corner / h)}</b>
                    </span>
                  </div>
                )}
                {chain && (
                  <div className="cf-chain-rates">
                    <div>
                      <small>Inner: Δu / h</small>
                      <strong>{fmt(chain.innerRate)}</strong>
                    </div>
                    <span>×</span>
                    <div>
                      <small>Outer: Δy / Δu</small>
                      <strong>
                        {chain.outerRate === null ? 'undefined' : fmt(chain.outerRate)}
                      </strong>
                    </div>
                  </div>
                )}
                {chain?.outerRate === null && (
                  <p className="cf-special" role="status">
                    The middle change is zero. The split outer ratio is 0/0, so we do not multiply
                    these readouts. The actual total change and total finite rate are both zero.
                  </p>
                )}
                <div className="cf-rate-pair">
                  <div>
                    <span>Exact finite rate Δy / h</span>
                    <strong>{fmt(result.rate)}</strong>
                  </div>
                  <div>
                    <span>Derivative at x</span>
                    <strong>{fmt(result.derivative)}</strong>
                  </div>
                </div>
                <div className="cf-table-scroll">
                  <table>
                    <caption>Keep x fixed. Make only h smaller.</caption>
                    <thead>
                      <tr>
                        <th>h</th>
                        <th>Finite rate</th>
                        <th>Distance to derivative</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[1, 0.1, 0.01].map((factor) => {
                        const m = evaluate(active, e, h * factor);
                        return (
                          <tr key={factor}>
                            <td>{fmt(h * factor, 7)}</td>
                            <td>{fmt(m.rate, 7)}</td>
                            <td>{fmt(Math.abs(m.rate - m.derivative), 7)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="cf-rounding">
                  Readouts are rounded. The equations above are exact where stated.
                </p>
              </div>
            )}
            <div className="cf-step-actions">
              <button
                className="text-button"
                disabled={e.stage === 0}
                onClick={() => setStage(e.stage - 1)}
              >
                <ArrowLeft size={14} />
                Back
              </button>
              {e.stage < 3 ? (
                <button className="button" onClick={() => setStage(e.stage + 1)}>
                  Next: {stages[e.stage + 1].toLowerCase()}
                  <ArrowRight size={14} />
                </button>
              ) : nextRule ? (
                <button className="button" onClick={() => select(nextRule)}>
                  Try {names[nextRule].toLowerCase()}
                  <ArrowRight size={14} />
                </button>
              ) : (
                <a
                  className="button"
                  href="#cf-practice"
                  onClick={() => commit({ ...latest.current, practiceOpen: true })}
                >
                  Put them together
                  <ArrowRight size={14} />
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
      <section className="cf-prediction" aria-label="Check your intuition">
        <div>
          <p className="eyebrow">
            <Lightbulb size={16} />
            PAUSE & PREDICT
          </p>
          <h3>{copy.question}</h3>
        </div>
        <div>
          <div className="cf-options">
            {copy.answers.map((answer, i) => (
              <button
                key={answer}
                aria-pressed={e.answer === i}
                className={
                  e.answer === i ? (i === correctAnswers[active] ? 'correct' : 'wrong') : ''
                }
                onClick={() =>
                  update({ answer: i, solved: e.solved || i === correctAnswers[active] })
                }
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {answer}
                {e.answer === i && i === correctAnswers[active] && <Check size={15} />}
              </button>
            ))}
          </div>
          {e.answer !== null && (
            <p className="cf-feedback" role="status">
              {e.answer === correctAnswers[active]
                ? copy.feedback
                : 'Try again. Trace which quantities change, and what each rate measures.'}
            </p>
          )}
        </div>
      </section>
      <div className="cf-takeaway">
        <span className="cf-mini-label">THE RULE TO KEEP</span>
        <Equation tex={copy.general} />
        <p>
          {active === 'sum'
            ? 'Add responses to the same input.'
            : active === 'product'
              ? 'One strip for each changing factor.'
              : 'Multiply responses along the path.'}
        </p>
      </div>
      <details
        className="cf-practice-details"
        id="cf-practice"
        open={checkpoint.practiceOpen}
        onToggle={(event) => {
          const open = event.currentTarget.open;
          if (open !== latest.current.practiceOpen)
            commit({ ...latest.current, practiceOpen: open });
        }}
      >
        <summary>
          <span>
            <span className="cf-mini-label">PUT THEM TOGETHER</span>
            <strong>A sum, a product, and a chain walk into one expression.</strong>
          </span>
          <ArrowRight size={19} />
        </summary>
        <Practice
          answers={checkpoint.practice}
          onAnswer={(question, answer) => {
            const current = latest.current,
              practice = [...current.practice];
            practice[question] = answer;
            commit({ ...current, practice });
          }}
        />
      </details>
      <div className="cf-completion">
        <span>{explored(checkpoint)} of 3 rules explored</span>
        <p>
          “Explored” records a visited limit and a correct prediction for each rule. Finish the
          mixed exercise too to mark this lesson explored. Reconstruct the arguments yourself to
          test understanding.
        </p>
      </div>
    </div>
  );
}
