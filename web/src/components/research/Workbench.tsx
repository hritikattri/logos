import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Play, RotateCcw, BookOpen, ChevronDown } from 'lucide-react';
import { MathText as M } from '../Math';
import type { LessonProps } from '../../lessons/registry';
import type { StudyDefinition, Values } from './types';
import { initialStudy, restoreStudy, studyComplete } from './state';
import type { StudyState } from './state';
import './styles.css';
export function ResearchWorkbench({
  definition: def,
  session,
  initial,
  requestedPart,
}: LessonProps & { definition: StudyDefinition }) {
  const [routeOpen, setRouteOpen] = useState(false);
  const [state, setState] = useState(() => {
      const restored = restoreStudy(def, initial?.state);
      if (def.chapters.some((c) => c.id === requestedPart)) restored.active = requestedPart!;
      return restored;
    }),
    latest = useRef(state);
  const index = def.chapters.findIndex((c) => c.id === state.active),
    chapter = def.chapters[index],
    current = state.chapters[chapter.id],
    explanation = chapter.steps[current.step];
  const completed = def.chapters.filter(
    (c) => state.chapters[c.id].visited && state.chapters[c.id].answer === c.challenge.correct,
  ).length;
  const heading = useRef<HTMLHeadingElement>(null);
  function commit(next: StudyState) {
    latest.current = next;
    setState(next);
    session.update({
      state: next as unknown as Record<string, unknown>,
      lesson_version: session.lesson.version,
      checkpoint_version: session.lesson.checkpoint_version,
      status: studyComplete(def, next) ? 'explored' : 'in_progress',
      location: `${indexOf(next.active) + 1}. ${def.chapters[indexOf(next.active)].title}`,
    });
  }
  function indexOf(id: string) {
    return def.chapters.findIndex((c) => c.id === id);
  }
  function change(patch: Partial<StudyState['chapters'][string]>) {
    const before = latest.current;
    commit({
      ...before,
      chapters: {
        ...before.chapters,
        [before.active]: { ...before.chapters[before.active], ...patch },
      },
    });
  }
  function values(patch: Values) {
    change({ values: { ...latest.current.chapters[latest.current.active].values, ...patch } });
  }
  function navigate(id: string) {
    setRouteOpen(false);
    commit({ ...latest.current, active: id });
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start' });
    });
  }
  useEffect(
    () => () => {
      void session.flush();
    },
    [session],
  );
  return (
    <div className="research-workbench">
      <section className="research-source-card" aria-label="Primary source">
        <div className="research-source-icon">
          <Play size={21} />
        </div>
        <div>
          <span className="eyebrow">VIDEO-LED EXPLORATION · {def.sourceCreator.toUpperCase()}</span>
          <strong>{def.sourceTitle}</strong>
          <p>
            Your guide is the video. These original models help you rebuild its central scientific
            ideas, one question at a time.
          </p>
        </div>
        <a className="text-button" href={def.video} target="_blank" rel="noreferrer">
          Open the video <ArrowRight size={15} />
        </a>
      </section>
      {def.milestones && (
        <details className="research-timeline">
          <summary>
            A little historical orientation <ChevronDown size={14} />
          </summary>
          <ol>
            {def.milestones.map((m) => (
              <li key={m.year}>
                <strong>{m.year}</strong>
                <span>{m.label}</span>
              </li>
            ))}
          </ol>
          <p>
            The scientific route below follows the video’s questions. These dates keep the equation,
            the later interpretation, and the experimental discovery distinct.
          </p>
        </details>
      )}
      <div className="research-orientation">
        <span>
          <BookOpen size={15} /> {def.chapters.length} chapters · take them over several sittings
        </span>
        <span>
          {completed} of {def.chapters.length} checked
        </span>
      </div>
      <div className="research-layout">
        <aside className={`research-route ${routeOpen ? 'route-open' : 'route-closed'}`}>
          <button
            className="research-route-toggle"
            aria-expanded={routeOpen}
            aria-controls="research-chapter-list"
            onClick={() => setRouteOpen(!routeOpen)}
          >
            Your route · Chapter {index + 1} of {def.chapters.length}
            <ChevronDown size={15} />
          </button>
          <nav id="research-chapter-list" aria-label="Exploration chapters">
            {def.chapters.map((c, i) => (
              <div key={c.id}>
                {(i === 0 || c.act !== def.chapters[i - 1].act) && <p>{c.act}</p>}
                <button
                  aria-current={state.active === c.id ? 'step' : undefined}
                  onClick={() => navigate(c.id)}
                >
                  <span>
                    {state.chapters[c.id].visited &&
                    state.chapters[c.id].answer === c.challenge.correct ? (
                      <Check size={13} />
                    ) : (
                      String(i + 1).padStart(2, '0')
                    )}
                  </span>
                  <strong>{c.title}</strong>
                </button>
              </div>
            ))}
          </nav>
          <details className="research-glossary">
            <summary>
              Keep the language close <ChevronDown size={14} />
            </summary>
            <dl>
              {def.glossary.map((item) => (
                <div key={item.term}>
                  <dt>{item.term}</dt>
                  <dd>{item.meaning}</dd>
                </div>
              ))}
            </dl>
          </details>
        </aside>
        <div className="research-chapter" data-chapter={chapter.id}>
          <header className="research-chapter-intro">
            <p className="eyebrow">
              CHAPTER {String(index + 1).padStart(2, '0')} /{' '}
              {String(def.chapters.length).padStart(2, '0')}{' '}
              <span>{chapter.act.split(' · ')[1]}</span>
            </p>
            <h2 ref={heading} tabIndex={-1}>
              {chapter.title}
            </h2>
            <p className="research-question">{chapter.question}</p>
            <p>{chapter.introduction}</p>
            <a
              href={`${def.video}&t=${chapter.seconds}s`}
              target="_blank"
              rel="noreferrer"
              className="research-timestamp"
            >
              <Play size={12} />
              Revisit this part · {Math.floor(chapter.seconds / 60)}:
              {String(chapter.seconds % 60).padStart(2, '0')} <span>↗</span>
            </a>
          </header>
          <section className="research-experiment" aria-label="Interactive model">
            <div className="research-experiment-top">
              <span>
                <i /> TRY THE IDEA
              </span>
              <button
                className="icon-button"
                aria-label="Reset model controls"
                onClick={() => values(initialStudy(def).chapters[chapter.id].values)}
              >
                <RotateCcw size={15} />
              </button>
            </div>
            <chapter.scene values={current.values} />
            <p className="research-legend">{chapter.legend}</p>
            <div className="research-readings" aria-label="Model readings">
              {chapter.measurements(current.values).map((r) => (
                <div key={r.label}>
                  <span>{r.label}</span>
                  <strong>{r.value}</strong>
                </div>
              ))}
            </div>
            <div className="research-controls">
              {chapter.controls.map((c) => (
                <div className="research-control" key={c.key}>
                  <label htmlFor={`research-${c.key}`}>
                    <span>{c.label}</span>
                    {!c.options && (
                      <output htmlFor={`research-${c.key}`}>
                        {Number(current.values[c.key].toFixed(3))}
                      </output>
                    )}
                  </label>
                  {c.options ? (
                    <select
                      id={`research-${c.key}`}
                      value={current.values[c.key]}
                      onChange={(e) => values({ [c.key]: Number(e.target.value) })}
                    >
                      {c.options.map((o) => (
                        <option value={o.value} key={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={`research-${c.key}`}
                      type="range"
                      min={c.min}
                      max={c.max}
                      step={c.step ?? 'any'}
                      value={current.values[c.key]}
                      onChange={(e) => values({ [c.key]: Number(e.target.value) })}
                    />
                  )}
                </div>
              ))}
              {chapter.presets && (
                <div className="research-presets">
                  {chapter.presets.map((p) => (
                    <button key={p.label} onClick={() => values(p.values)}>
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
              <span className="research-rounding">
                Numerical readings are rounded. The diagram is a model; its assumptions are
                explained below.
              </span>
            </div>
          </section>
          <section className="research-reasoning" aria-label="Rebuild the reasoning">
            <div className="research-section-label">
              <span>FOLLOW THE REASONING</span>
              <span>
                {current.step + 1} / {chapter.steps.length}
              </span>
            </div>
            <nav aria-label="Reasoning steps">
              {chapter.steps.map((s, i) => (
                <button
                  key={s.title}
                  aria-current={current.step === i ? 'step' : undefined}
                  onClick={() =>
                    change({ step: i, visited: current.visited || i === chapter.steps.length - 1 })
                  }
                >
                  {i + 1}
                  <span>{s.title}</span>
                </button>
              ))}
            </nav>
            <div className="research-explanation">
              <h3>{explanation.title}</h3>
              <p>{explanation.body}</p>
              <div
                className="research-equation"
                tabIndex={0}
                role="region"
                aria-label="Equation; scroll horizontally if needed"
              >
                <M tex={explanation.tex} display />
              </div>
              {explanation.note && <p className="research-note">{explanation.note}</p>}
              <div className="research-reasoning-actions">
                <button
                  disabled={current.step === 0}
                  className="text-button"
                  onClick={() => change({ step: current.step - 1 })}
                >
                  <ArrowLeft size={14} />
                  Previous step
                </button>
                {current.step < chapter.steps.length - 1 ? (
                  <button
                    className="text-button"
                    onClick={() =>
                      change({
                        step: current.step + 1,
                        visited: current.visited || current.step + 1 === chapter.steps.length - 1,
                      })
                    }
                  >
                    Next step
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <span>
                    <Check size={14} />
                    The pieces connect
                  </span>
                )}
              </div>
            </div>
          </section>
          <p className="research-insight">
            <span>THE IDEA TO KEEP</span>
            {chapter.insight}
          </p>
          <section className="research-prediction" aria-label="Check your understanding">
            <p className="eyebrow">PAUSE. USE THE IDEA.</p>
            <h3>{chapter.challenge.prompt}</h3>
            <div className="research-choices">
              {chapter.challenge.choices.map((choice, i) => (
                <button
                  key={choice}
                  aria-pressed={current.answer === i}
                  className={
                    current.answer === i
                      ? i === chapter.challenge.correct
                        ? 'correct'
                        : 'wrong'
                      : ''
                  }
                  onClick={() => change({ answer: i })}
                >
                  <span>{String.fromCharCode(65 + i)}</span>
                  {choice}
                  {current.answer === i && i === chapter.challenge.correct && <Check size={16} />}
                </button>
              ))}
            </div>
            {current.answer !== null && (
              <p className="research-feedback" role="status">
                {current.answer === chapter.challenge.correct
                  ? chapter.challenge.explanation
                  : 'Try another explanation. Revisit the model and identify which quantity or assumption changes.'}
              </p>
            )}
          </section>
          <details className="research-model-limits">
            <summary>
              What this model does—and leaves out <ChevronDown size={14} />
            </summary>
            <p>{chapter.limits}</p>
          </details>
          <div className="research-chapter-navigation">
            <button
              className="text-button"
              disabled={index === 0}
              onClick={() => navigate(def.chapters[index - 1].id)}
            >
              <ArrowLeft size={15} />
              Previous chapter
            </button>
            {index < def.chapters.length - 1 ? (
              <button className="button" onClick={() => navigate(def.chapters[index + 1].id)}>
                Next: {def.chapters[index + 1].title}
                <ArrowRight size={16} />
              </button>
            ) : (
              <a href="#reflection" className="button">
                Keep your own understanding
                <ArrowRight size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
      {completed === def.chapters.length && (
        <div className="research-finish">
          <Check size={23} />
          <h2>You followed the whole thread.</h2>
          <p>
            You checked all {def.chapters.length} chapters. {def.completionPrompt} This records
            exploration, not mastery.
          </p>
        </div>
      )}
    </div>
  );
}
