import { LiveExplanation } from '../../components/lesson/Explanation';
import { calculusObservation } from './observation';
import { calculusContext } from './context';
import {
  SectionPicker,
  FramePicker,
  useLessonNavigation,
} from '../../components/lesson/Navigation';
import { memo, useEffect, useRef, useState } from 'react';
import { Check, Lightbulb, RotateCcw } from 'lucide-react';
import { MathText as M } from '../../components/Math';
import type { LessonProps } from '../registry';
import type { Checkpoint, Definition, LabState, Question, Story } from './types';
import {
  complete,
  explored,
  fmt,
  initialState,
  numericCorrect,
  parseNumber,
  patchLab,
  restoreState,
} from './state';
import './styles.css';
export const StoryView = memo(function StoryView({ story }: { story: Story }) {
  return (
    <div className="ck-story">
      <h3>{story.title}</h3>
      {story.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {story.equations.map((equation, i) => (
        <Equation key={i} {...equation} />
      ))}
      {story.note && <p className="ck-insight">{story.note}</p>}
    </div>
  );
});
export function Equation({ tex, label }: { tex: string; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    let active = true;
    const measure = () => {
      const target = ref.current?.querySelector<HTMLElement>('.math-display');
      if (active && target) setWide(target.scrollWidth > target.clientWidth + 2);
    };
    const observer = new ResizeObserver(measure);
    if (ref.current) observer.observe(ref.current);
    measure();
    void document.fonts.ready.then(measure);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [tex]);
  return (
    <div className="ck-equation" ref={ref}>
      {label && <span>{label}</span>}
      <M tex={tex} display />
      {wide && <small className="ck-overflow-note">↔ Scroll to read the full equation</small>}
    </div>
  );
}
export function QuestionView({
  question,
  answer,
  onAnswer,
}: {
  question: Question;
  answer: number | null;
  onAnswer: (choice: number) => void;
}) {
  return (
    <>
      <h3>{question.prompt}</h3>
      {question.formula && <Equation tex={question.formula} />}
      <div className="ck-options">
        {question.choices.map((choice, i) => (
          <button
            key={i}
            aria-label={`${String.fromCharCode(65 + i)} ${choice.label}`}
            aria-pressed={answer === i}
            className={answer === i ? (i === question.correct ? 'correct' : 'wrong') : ''}
            onClick={() => onAnswer(i)}
          >
            <span>{String.fromCharCode(65 + i)}</span>
            {choice.tex ? <M tex={choice.tex} /> : choice.label}
            {answer === i && i === question.correct && <Check size={14} />}
          </button>
        ))}
      </div>
      {answer !== null && (
        <p className="ck-feedback" role="status">
          {question.explanation}
        </p>
      )}
    </>
  );
}

export function createLesson(def: Definition) {
  return function CalculusLesson({ session, initial, requestedPart }: LessonProps) {
    const [state, setState] = useState<Checkpoint>(() => {
      const restored = restoreState(def, initial?.state);
      if (def.labs.some((l) => l.id === requestedPart)) restored.active = requestedPart!;
      return restored;
    });
    const latest = useRef(state),
      lab = def.labs.find((l) => l.id === state.active)!,
      current = state.labs[lab.id];
    function commit(next: Checkpoint) {
      latest.current = next;
      setState(next);
      session.update({
        state: next as unknown as Record<string, unknown>,
        lesson_version: session.lesson.version,
        checkpoint_version: 1,
        status: complete(def, next) ? 'explored' : 'in_progress',
        location: `${def.labs.find((l) => l.id === next.active)!.title} · ${def.labs.find((l) => l.id === next.active)!.stories[next.labs[next.active].stage].title}`,
      });
    }
    function update(patch: Partial<LabState>) {
      commit(patchLab(def, latest.current, patch));
    }
    useEffect(
      () => () => {
        void session.flush();
      },
      [session],
    );
    const steps = lab.stories.map((story) => story.title),
      nextLab = def.labs[def.labs.indexOf(lab) + 1],
      exercise = def.questions.findIndex((q, i) => state.answers[i] !== q.correct),
      choiceDone = exercise === -1;
    useLessonNavigation(
      {
        index: current.stage,
        total: steps.length,
        title: steps[current.stage],
        back: current.stage > 0 ? () => update({ stage: current.stage - 1 }) : undefined,
        next: () => {
          if (current.stage < steps.length - 1)
            update({
              stage: current.stage + 1,
              visited: current.visited || current.stage + 1 === steps.length - 1,
            });
          else if (nextLab) commit({ ...latest.current, active: nextLab.id });
          else {
            commit({ ...latest.current, practiceOpen: true });
            requestAnimationFrame(() =>
              document.getElementById('ck-practice')?.scrollIntoView({ block: 'start' }),
            );
          }
        },
        nextLabel:
          current.stage === steps.length - 1 ? (nextLab ? 'Next section' : 'Try it') : 'Next',
      },
      2,
    );
    return (
      <div className="ck-lesson" data-lesson={def.id}>
        <SectionPicker
          value={lab.id}
          options={def.labs.map((l) => ({ id: l.id, title: l.title }))}
          onChange={(id) => commit({ ...latest.current, active: id })}
        />
        <header className="ck-intro">
          <h2>{lab.title}</h2>
          <p>{lab.description}</p>
        </header>
        <div className="ck-workbench">
          <section className="ck-reasoning" aria-label="Build the explanation">
            <FramePicker
              titles={steps}
              index={current.stage}
              onChange={(stage) =>
                update({ stage, visited: current.visited || stage === steps.length - 1 })
              }
            />
            <p className="lesson-essential-context">{calculusContext(def.id, lab.id)}</p>
            <div className="ck-reasoning-body">
              <StoryView story={lab.stories[current.stage]} />
            </div>
          </section>
          <section className="ck-lab" aria-label="Interactive experiment">
            <div className="ck-lab-top">
              <span>
                <span className="live-dot" />
                LIVE MODEL
              </span>
              <button
                className="icon-button"
                aria-label="Reset this experiment"
                onClick={() => update(initialState(def).labs[lab.id])}
              >
                <RotateCcw size={15} />
              </button>
            </div>
            <div className="ck-function">
              <M tex={lab.formula} display />
            </div>
            <lab.Diagram values={current.values} />
            <div className="ck-measurements" aria-label="Current measurements">
              {lab.measurements(current.values).map((m) => (
                <div key={m.label}>
                  <span>{m.label}</span>
                  <strong>{m.value}</strong>
                </div>
              ))}
            </div>
            <div className="ck-controls">
              {lab.controls
                .filter((c) => !c.when || c.when(current.values))
                .map((c) => (
                  <div className="ck-control" key={c.key}>
                    <label htmlFor={`ck-${c.key}`}>
                      <span>{c.label}</span>
                      {!c.options && (
                        <output htmlFor={`ck-${c.key}`}>{fmt(current.values[c.key], 5)}</output>
                      )}
                    </label>
                    {c.options ? (
                      <select
                        id={`ck-${c.key}`}
                        value={current.values[c.key]}
                        onChange={(event) =>
                          update({ values: { [c.key]: Number(event.target.value) } })
                        }
                      >
                        {c.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`ck-${c.key}`}
                        type="range"
                        min={c.min}
                        max={c.max}
                        step={c.step ?? 'any'}
                        value={current.values[c.key]}
                        onChange={(event) =>
                          update({ values: { [c.key]: Number(event.target.value) } })
                        }
                      />
                    )}
                  </div>
                ))}
              {lab.presets && (
                <div className="ck-presets">
                  {lab.presets.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() =>
                        update({
                          values:
                            typeof preset.values === 'function'
                              ? preset.values(current.values)
                              : preset.values,
                        })
                      }
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              )}
              <p className="ck-domain">{lab.domain} Decimal readouts are rounded.</p>
            </div>
            <LiveExplanation>
              <p>
                {calculusObservation(
                  def.id,
                  lab.id,
                  current.values,
                  lab.measurements(current.values),
                )}
              </p>
            </LiveExplanation>
          </section>
        </div>

        <details
          className="lesson-practice"
          id="ck-practice"
          open={state.practiceOpen}
          onToggle={(event) => {
            const practiceOpen = event.currentTarget.open;
            if (practiceOpen !== latest.current.practiceOpen)
              commit({ ...latest.current, practiceOpen });
          }}
        >
          <summary>Try it yourself</summary>
          <section className="ck-prediction" aria-label="Prediction">
            <p className="eyebrow">
              <Lightbulb size={16} />
              PAUSE & PREDICT
            </p>
            <QuestionView
              question={lab.prediction}
              answer={current.answer}
              onAnswer={(answer) =>
                update({ answer, solved: current.solved || answer === lab.prediction.correct })
              }
            />
          </section>
          <section className="ck-practice" aria-label="Transfer exercise">
            {!choiceDone ? (
              <>
                <p className="ck-mini-label">
                  DECISION {exercise + 1} / {def.questions.length}
                </p>
                <QuestionView
                  question={def.questions[exercise]}
                  answer={state.answers[exercise]}
                  onAnswer={(answer) => {
                    const answers = [...latest.current.answers];
                    answers[exercise] = answer;
                    commit({ ...latest.current, answers });
                  }}
                />
              </>
            ) : (
              <div className="ck-numeric">
                <p className="ck-mini-label">CALCULATE IT YOURSELF</p>
                <h3>{def.numeric.prompt}</h3>
                {def.numeric.formula && <Equation tex={def.numeric.formula} />}
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    commit({ ...latest.current, numericSubmitted: true });
                  }}
                >
                  <label htmlFor="ck-numeric-answer">
                    Your answer{def.numeric.unit ? ` (${def.numeric.unit})` : ''}
                  </label>
                  <div>
                    <input
                      id="ck-numeric-answer"
                      type="text"
                      inputMode="decimal"
                      maxLength={80}
                      placeholder="A decimal or fraction"
                      value={state.numeric}
                      onChange={(event) =>
                        commit({
                          ...latest.current,
                          numeric: event.target.value,
                          numericSubmitted: false,
                        })
                      }
                    />
                    <button className="button" type="submit">
                      Check answer
                    </button>
                  </div>
                </form>
                {state.numericSubmitted && (
                  <p className="ck-feedback" role="status">
                    {numericCorrect(def, state)
                      ? def.numeric.explanation
                      : parseNumber(state.numeric) === null
                        ? 'Enter a finite decimal or a fraction such as 1/2. Expressions are not evaluated.'
                        : 'Not quite. Check the interval, signs, and which quantity the question asks for.'}
                  </p>
                )}
                {numericCorrect(def, state) && (
                  <div className="ck-result">
                    <Check size={18} />
                    <h3>You connected the pieces.</h3>
                    <Equation tex={def.result} />
                    <p>{def.takeaway}</p>
                  </div>
                )}
              </div>
            )}
          </section>
        </details>
        <div className="ck-completion">
          <span>
            {explored(def, state)} of {def.labs.length} experiments explored
          </span>
          <p>
            See each Account step, answer its prediction, and complete the transfer exercise. This
            records exploration, not mastery. Try explaining the idea without the page.
          </p>
        </div>
      </div>
    );
  };
}
