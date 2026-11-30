import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lightbulb, Pause, Play, RotateCcw } from 'lucide-react';
import type { LessonProps } from '../registry';
import { MathText as M } from '../../components/Math';
import { Narrative } from './Narrative';
import { Plot } from './Plots';
import { Practice } from './Practice';
import {
  clockModel,
  complete,
  correctAnswers,
  exponential,
  explored,
  fmt,
  initialCheckpoint,
  inputChange,
  matchingBase,
  names,
  parts,
  restoreCheckpoint,
  stages,
} from './model';
import type { Checkpoint, Experiment, Part } from './model';
import './styles.css';

const info = {
  measure: {
    title: 'A full interval can hide the local rate.',
    tag: 'MEASURE BEFORE GUESSING',
    question:
      'For base 2, what happens to (ΔN / h) / N as a positive h shrinks from 1 toward zero?',
    options: ['It stays exactly 1', 'It settles below 1', 'It becomes negative'],
    feedback:
      'It approaches ln 2 ≈ 0.693147. A full-unit doubling gives a finite average rate, not the derivative.',
  },
  calibrate: {
    title: 'Find the base whose extra factor disappears.',
    tag: 'TUNE A RESPONSE, NOT A MAGIC NUMBER',
    question: 'At base e and a finite positive h, how does (eʰ − 1) / h compare with 1?',
    options: ['Greater than 1', 'Exactly 1', 'Less than 1'],
    feedback:
      'It is greater than 1 and approaches 1 as h shrinks. The derivative equals eᵗ in the limit; a finite secant rate does not.',
  },
  clock: {
    title: 'Keep the function. Change its clock.',
    tag: 'THE CHAIN RULE COMES BACK',
    question: 'If N(t) = 4 exp(−0.5t), what is its derivative?',
    options: ['4 exp(−0.5t)', '−2 exp(−0.5t)', '−0.5 exp(−0.5t)'],
    feedback:
      'The inner clock contributes −0.5 and the starting scale is 4. Their product is −2. The amount stays positive while its rate is negative.',
  },
} as const;

export default function EulerLesson({ session, initial, requestedPart }: LessonProps) {
  const [state, setState] = useState<Checkpoint>(() => {
    const restored = restoreCheckpoint(initial?.state);
    if (parts.includes(requestedPart as Part)) restored.active = requestedPart as Part;
    return restored;
  });
  const latest = useRef(state),
    frame = useRef(0);
  const [animating, setAnimating] = useState(false);
  const active = state.active,
    e = state.experiments[active],
    h = inputChange(e.slider),
    copy = info[active];
  const measured = exponential(e.base, e.time, h),
    clock = clockModel(e.initial, e.rate, e.time, h);
  function commit(next: Checkpoint) {
    latest.current = next;
    setState(next);
    session.update({
      state: next as unknown as Record<string, unknown>,
      lesson_version: session.lesson.version,
      checkpoint_version: 1,
      location: `${names[next.active]} · ${stages[next.experiments[next.active].stage]}`,
      status: complete(next) ? 'explored' : 'in_progress',
    });
  }
  function update(patch: Partial<Experiment>) {
    const current = latest.current,
      experiment = { ...current.experiments[current.active], ...patch };
    if (current.active === 'calibrate' && experiment.followCalibration)
      experiment.base = matchingBase(inputChange(experiment.slider));
    commit({ ...current, experiments: { ...current.experiments, [current.active]: experiment } });
  }
  function stop() {
    cancelAnimationFrame(frame.current);
    setAnimating(false);
  }
  function select(part: Part) {
    stop();
    commit({ ...latest.current, active: part });
  }
  function preset(patch: Partial<Experiment>) {
    stop();
    update(patch);
  }
  function setStage(stage: number) {
    update({
      stage,
      tangent: stage >= 2 || e.tangent,
      visitedLimit: stage === 2 || e.visitedLimit,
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
      const fraction = Math.min(1, (now - began) / 3500);
      update({ slider: start + (1000 - start) * fraction });
      if (fraction < 1) frame.current = requestAnimationFrame(tick);
      else setAnimating(false);
    };
    frame.current = requestAnimationFrame(tick);
  }
  const nextPart = parts[parts.indexOf(active) + 1];
  return (
    <div className="eu-lesson">
      <nav className="eu-tabs" aria-label="Exponential experiments">
        {parts.map((part, i) => (
          <button
            key={part}
            onClick={() => select(part)}
            className={active === part ? 'active' : ''}
            aria-current={active === part ? 'step' : undefined}
          >
            <span className="eu-tab-symbol" aria-hidden="true">
              {['Δ', 'e', '↦'][i]}
            </span>
            <span>
              <small>
                0{i + 1} / {['MEASURE', 'CALIBRATE', 'RESCALE'][i]}
              </small>
              <strong>{names[part]}</strong>
            </span>
            {state.experiments[part].solved && state.experiments[part].visitedLimit && (
              <Check size={14} aria-label="Explored" />
            )}
          </button>
        ))}
      </nav>
      <header className="eu-intro">
        <p className="eyebrow">{copy.tag}</p>
        <h2>{copy.title}</h2>
        <p>
          {active === 'measure'
            ? 'Separate the amount, its finite change, and its instantaneous rate.'
            : active === 'calibrate'
              ? 'Match a finite step. Then make that step smaller.'
              : 'A positive amount can have a positive, zero, or negative rate.'}
        </p>
      </header>
      <div className="eu-workbench">
        <section className="eu-lab" aria-label={`${names[active]} experiment`}>
          <div className="eu-lab-top">
            <span>
              <span className="live-dot" />
              {active === 'calibrate' ? 'FIND THE UNIT RESPONSE' : 'A CONTINUOUS AMOUNT'}
            </span>
            <button
              className="icon-button"
              aria-label="Reset exponential experiment"
              onClick={() => {
                stop();
                update(initialCheckpoint().experiments[active]);
              }}
            >
              <RotateCcw size={15} />
            </button>
          </div>
          <div className="eu-function">
            <M
              tex={
                active === 'calibrate'
                  ? String.raw`c_h(a)=\frac{a^h-1}{h}`
                  : active === 'clock'
                    ? `N(t)=${fmt(e.initial, 3)}e^{${fmt(e.rate, 3)}t}`
                    : `N(t)=${Math.abs(e.base - Math.E) < 1e-12 ? 'e' : fmt(e.base, 5)}^t`
              }
            />
          </div>
          <Plot part={active} experiment={e} />
          <div className="eu-legend">
            <span>
              <i className="teal" />
              {active === 'calibrate' ? 'finite coefficient' : 'amount'}
            </span>
            {active !== 'clock' && (
              <span>
                <i className="gold" />
                {active === 'calibrate' ? 'target = 1; ring = matching base' : 'finite secant'}
              </span>
            )}
            {(e.tangent || active === 'clock') && (
              <span>
                <i className="pink" />
                {active === 'calibrate' ? 'limiting curve ln a' : 'instantaneous tangent'}
              </span>
            )}
          </div>
          <div className="eu-observations" aria-label="Current experiment measurements">
            {active === 'measure' ? (
              <>
                <Readout label="Amount now, N" value={fmt(measured.value)} />
                <Readout label="Finite rate, ΔN / h" value={fmt(measured.finite)} />
                <Readout label="Rate / amount" value={fmt(measured.coefficient, 8)} accent />
              </>
            ) : active === 'calibrate' ? (
              <>
                <Readout label="Your base a" value={fmt(e.base, 9)} />
                <Readout
                  label="Finite coefficient cₕ(a)"
                  value={fmt(measured.coefficient, 9)}
                  accent
                />
                <Readout label="Base matching this h" value={fmt(matchingBase(h), 9)} />
              </>
            ) : (
              <>
                <Readout label="Natural time u = kt" value={fmt(clock.naturalTime)} />
                <Readout label="Amount N(t)" value={fmt(clock.value)} />
                <Readout label="Signed rate N′(t)" value={fmt(clock.derivative)} accent />
              </>
            )}
          </div>
          <div className="eu-controls">
            {active !== 'clock' ? (
              <>
                <label htmlFor="eu-base">
                  <span>
                    Base <M tex="a" />
                  </span>
                  <output htmlFor="eu-base">
                    {Math.abs(e.base - Math.E) < 1e-12 ? 'e ≈ ' : ''}
                    {fmt(e.base, 7)}
                  </output>
                </label>
                <input
                  id="eu-base"
                  type="range"
                  min=".5"
                  max="4"
                  step="any"
                  value={e.base}
                  onChange={(event) => {
                    stop();
                    update({ base: Number(event.target.value), followCalibration: false });
                  }}
                />
                <div className="eu-presets">
                  <button onClick={() => preset({ base: 0.5, followCalibration: false })}>
                    a = ½
                  </button>
                  <button onClick={() => preset({ base: 1, followCalibration: false })}>
                    a = 1
                  </button>
                  <button onClick={() => preset({ base: 2, followCalibration: false })}>
                    a = 2
                  </button>
                  <button onClick={() => preset({ base: Math.E, followCalibration: false })}>
                    Use e
                  </button>
                  <button onClick={() => preset({ base: 3, followCalibration: false })}>
                    a = 3
                  </button>
                </div>
              </>
            ) : (
              <>
                <label htmlFor="eu-rate">
                  <span>
                    Relative rate <M tex="k" />
                  </span>
                  <output htmlFor="eu-rate">{fmt(e.rate, 3)}</output>
                </label>
                <input
                  id="eu-rate"
                  type="range"
                  min="-1"
                  max="1.5"
                  step=".01"
                  value={e.rate}
                  onChange={(event) => update({ rate: Number(event.target.value) })}
                />
                <div className="eu-presets">
                  <button onClick={() => preset({ rate: -0.5 })}>Decay: k = −½</button>
                  <button onClick={() => preset({ rate: 0 })}>Constant: k = 0</button>
                  <button onClick={() => preset({ rate: 1 })}>Growth: k = 1</button>
                </div>
                <label htmlFor="eu-initial">
                  <span>
                    Starting amount <M tex="N_0" />
                  </span>
                  <output htmlFor="eu-initial">{fmt(e.initial, 2)}</output>
                </label>
                <input
                  id="eu-initial"
                  type="range"
                  min=".5"
                  max="3"
                  step=".01"
                  value={e.initial}
                  onChange={(event) => update({ initial: Number(event.target.value) })}
                />
              </>
            )}
            {active !== 'calibrate' && (
              <>
                <label htmlFor="eu-time">
                  <span>
                    Starting time <M tex="t" />
                  </span>
                  <output htmlFor="eu-time">{fmt(e.time, 2)}</output>
                </label>
                <input
                  id="eu-time"
                  type="range"
                  min={active === 'clock' ? 0 : -0.5}
                  max="2"
                  step=".01"
                  value={e.time}
                  onChange={(event) => {
                    stop();
                    update({ time: Number(event.target.value) });
                  }}
                />
              </>
            )}
            {active !== 'clock' && (
              <>
                <label htmlFor="eu-nudge">
                  <span>
                    Positive input change <M tex="h" />
                  </span>
                  <output htmlFor="eu-nudge">{fmt(h, 8)}</output>
                </label>
                <input
                  id="eu-nudge"
                  type="range"
                  min="0"
                  max="1000"
                  step="1"
                  value={e.slider}
                  aria-valuetext={`h = ${fmt(h, 8)}; move right to shrink`}
                  onChange={(event) => {
                    stop();
                    update({ slider: Number(event.target.value) });
                  }}
                />
                <div className="eu-range-caption">
                  <span>One full time unit</span>
                  <span>100,000× smaller →</span>
                </div>
                <div className="eu-control-actions">
                  <button className="button outline" onClick={animate}>
                    {animating ? <Pause size={13} /> : <Play size={13} />}
                    {animating ? 'Pause shrinking' : 'Shrink h'}
                  </button>
                  {active === 'calibrate' ? (
                    <button
                      className="eu-match-button"
                      aria-pressed={e.followCalibration}
                      onClick={() => preset({ followCalibration: !e.followCalibration })}
                    >
                      {e.followCalibration
                        ? 'Following the matching base'
                        : 'Follow the matching base'}
                    </button>
                  ) : (
                    <button
                      className="text-button"
                      aria-pressed={e.tangent}
                      onClick={() => update({ tangent: !e.tangent })}
                    >
                      {e.tangent ? 'Hide tangent' : 'Show tangent'}
                    </button>
                  )}
                </div>
              </>
            )}
            {active === 'calibrate' && e.followCalibration && (
              <p className="eu-calibration-note" role="status">
                Matched to this finite h. Its limiting relative rate is {fmt(Math.log(e.base), 8)},
                which is still below 1.
              </p>
            )}
            <p className="eu-domain">
              {active === 'calibrate'
                ? 'The base is positive, and h is never zero. The ring matches one finite step, not the limiting derivative.'
                : active === 'measure'
                  ? 'Time uses a fixed chosen unit. The plotted amount is continuous. A finite secant and a tangent have different meanings.'
                  : 'N₀ is positive. k is measured per chosen time unit. The curve stays positive even when its signed rate is negative.'}{' '}
              Decimal readouts are rounded.
            </p>
          </div>
        </section>
        <section className="eu-reasoning" aria-label="Exponential derivation">
          <nav className="eu-stages" aria-label="Build the exponential rule">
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
          <div className="eu-reasoning-body">
            <Narrative part={active} stage={e.stage} />
            {e.stage >= 2 && (
              <div className="eu-numbers">
                <p className="eu-mini-label">CHECK THE NUMBERS</p>
                {active === 'clock' ? (
                  <>
                    <div className="eu-rate-pair">
                      <Readout label="Relative rate k" value={fmt(e.rate)} />
                      <Readout label="Full-unit factor exp(k)" value={fmt(clock.base)} accent />
                    </div>
                    <p className="eu-clock-check">
                      At this time, N′ / N = {fmt(clock.derivative / clock.value)}. Changing N₀ or t
                      preserves that relative rate.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="eu-rate-pair">
                      <Readout
                        label="Finite coefficient cₕ(a)"
                        value={fmt(measured.coefficient, 8)}
                      />
                      <Readout
                        label="Reference limit c(a)"
                        value={fmt(measured.relativeRate, 8)}
                        accent
                      />
                    </div>
                    <div className="eu-table-scroll">
                      {active === 'measure' ? (
                        <table>
                          <caption>Same base. Same h. Different starting times.</caption>
                          <thead>
                            <tr>
                              <th>t</th>
                              <th>Amount</th>
                              <th>Finite rate / amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[-0.5, 0, 1, 2].map((t) => {
                              const m = exponential(e.base, t, h);
                              return (
                                <tr key={t}>
                                  <td>{t}</td>
                                  <td>{fmt(m.value)}</td>
                                  <td>{fmt(m.coefficient, 8)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      ) : (
                        <table>
                          <caption>Match each finite h, then approach e.</caption>
                          <thead>
                            <tr>
                              <th>h</th>
                              <th>Matching base aₕ</th>
                              <th>Distance to e</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[1, 0.1, 0.01].map((factor) => {
                              const step = h * factor,
                                base = matchingBase(step);
                              return (
                                <tr key={factor}>
                                  <td>{fmt(step, 9)}</td>
                                  <td>{fmt(base, 9)}</td>
                                  <td>{fmt(Math.E - base, 9)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </>
                )}
                {active === 'measure' && (
                  <div className="eu-table-scroll">
                    <table>
                      <caption>Keep the base and time fixed. Shrink only h.</caption>
                      <thead>
                        <tr>
                          <th>h</th>
                          <th>Finite rate</th>
                          <th>Distance to derivative</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[1, 0.1, 0.01].map((factor) => {
                          const m = exponential(e.base, e.time, h * factor);
                          return (
                            <tr key={factor}>
                              <td>{fmt(h * factor, 8)}</td>
                              <td>{fmt(m.finite, 8)}</td>
                              <td>{fmt(Math.abs(m.finite - m.derivative), 8)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
            <div className="eu-step-actions">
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
              ) : nextPart ? (
                <button className="button" onClick={() => select(nextPart)}>
                  {names[nextPart]}
                  <ArrowRight size={14} />
                </button>
              ) : (
                <a
                  className="button"
                  href="#eu-practice"
                  onClick={() => commit({ ...latest.current, practiceOpen: true })}
                >
                  Try the exercise
                  <ArrowRight size={14} />
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
      <section className="eu-prediction" aria-label="Exponential prediction">
        <div>
          <p className="eyebrow">
            <Lightbulb size={16} />
            PAUSE & PREDICT
          </p>
          <h3>
            {active === 'clock' ? (
              <>
                If <M tex="N(t)=4e^{-0.5t}" />, what is its derivative?
              </>
            ) : (
              copy.question
            )}
          </h3>
        </div>
        <div>
          <div className="eu-options">
            {copy.options.map((option, i) => (
              <button
                key={option}
                aria-label={`${String.fromCharCode(65 + i)} ${option}`}
                aria-pressed={e.answer === i}
                className={
                  e.answer === i ? (i === correctAnswers[active] ? 'correct' : 'wrong') : ''
                }
                onClick={() =>
                  update({ answer: i, solved: e.solved || i === correctAnswers[active] })
                }
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {active === 'clock' ? (
                  <M tex={['4e^{-0.5t}', '-2e^{-0.5t}', '-0.5e^{-0.5t}'][i]} />
                ) : (
                  option
                )}
                {e.answer === i && i === correctAnswers[active] && <Check size={15} />}
              </button>
            ))}
          </div>
          {e.answer !== null && (
            <p className="eu-feedback" role="status">
              {e.answer === correctAnswers[active]
                ? copy.feedback
                : 'Try again. Keep a finite interval, a limiting rate, and an initial multiplier separate.'}
            </p>
          )}
        </div>
      </section>
      <details
        className="eu-practice-details"
        id="eu-practice"
        open={state.practiceOpen}
        onToggle={(event) => {
          const open = event.currentTarget.open;
          if (open !== latest.current.practiceOpen)
            commit({ ...latest.current, practiceOpen: open });
        }}
      >
        <summary>
          <span>
            <span className="eu-mini-label">MAKE THE CONNECTION</span>
            <strong>An unfamiliar base. A familiar chain rule.</strong>
          </span>
          <ArrowRight size={18} />
        </summary>
        <Practice
          answers={state.practice}
          onAnswer={(index, answer) => {
            const current = latest.current,
              practice = [...current.practice];
            practice[index] = answer;
            commit({ ...current, practice });
          }}
        />
      </details>
      <div className="eu-completion">
        <span>{explored(state)} of 3 experiments explored</span>
        <p>
          Visit the limiting argument and answer each prediction, then complete the final exercise.
          This records exploration, not mastery. Explain the finite-step distinction without the
          page to check your understanding.
        </p>
      </div>
    </div>
  );
}
function Readout({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className={accent ? 'eu-readout accent' : 'eu-readout'}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
