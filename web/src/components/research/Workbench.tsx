import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Play, RotateCcw, ChevronDown } from 'lucide-react';
import { MathText as M } from '../Math';
import type { LessonProps } from '../../lessons/registry';
import type { StudyDefinition, StudyStep, Values } from './types';
import { initialStudy, restoreStudy, studyComplete } from './state';
import type { StudyState } from './state';
import './styles.css';
function Equation({ tex }: { tex: string }) {
  const ref = useRef<HTMLDivElement>(null),
    [wide, setWide] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let active = true;
    const measure = () => {
      if (active) setWide(node.scrollWidth > node.clientWidth + 2);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    void document.fonts.ready.then(measure);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [tex]);
  return (
    <>
      <div ref={ref} className="research-equation" tabIndex={0} role="region" aria-label="Equation">
        <M tex={tex} display />
      </div>
      {wide && (
        <p className="research-scroll-hint">Scroll sideways to see the rest of this equation.</p>
      )}
    </>
  );
}
function Explanation({ step }: { step: StudyStep }) {
  return (
    <section className="research-explanation">
      <h3>{step.title}</h3>
      {step.body.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {step.tex && <Equation tex={step.tex} />}
      {!!step.symbols?.length && (
        <dl className="research-symbols">
          {step.symbols.map((s) => (
            <div key={s.symbol}>
              <dt>
                <M tex={s.symbol} />
              </dt>
              <dd>{s.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {step.detail && (
        <details className="research-math-detail">
          <summary>
            More mathematical detail <ChevronDown size={18} />
          </summary>
          <p>{step.detail.body}</p>
          <Equation tex={step.detail.tex} />
        </details>
      )}
    </section>
  );
}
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
    current = state.chapters[chapter.id];
  const completed = def.chapters.filter(
      (c) => state.chapters[c.id].visited && state.chapters[c.id].answer === c.challenge.correct,
    ).length,
    heading = useRef<HTMLHeadingElement>(null);
  function commit(next: StudyState) {
    latest.current = next;
    setState(next);
    const i = def.chapters.findIndex((c) => c.id === next.active);
    session.update({
      state: next as unknown as Record<string, unknown>,
      lesson_version: session.lesson.version,
      checkpoint_version: session.lesson.checkpoint_version,
      status: studyComplete(def, next) ? 'explored' : 'in_progress',
      location: `${i + 1}. ${def.chapters[i].title}`,
    });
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
        <p>
          Based on {def.sourceCreator}’s{' '}
          <a href={def.video} target="_blank" rel="noreferrer">
            {def.sourceTitle} <Play size={16} />
          </a>
        </p>
      </section>
      <div className="research-route">
        <button
          className="research-route-toggle"
          aria-expanded={routeOpen}
          aria-controls="research-chapter-list"
          onClick={() => setRouteOpen(!routeOpen)}
        >
          Chapters · {index + 1} of {def.chapters.length}
          <ChevronDown size={20} />
        </button>
        <span className="research-progress">{completed} checked</span>
        <nav hidden={!routeOpen} id="research-chapter-list" aria-label="Exploration chapters">
          {def.chapters.map((c, i) => (
            <button
              key={c.id}
              aria-current={state.active === c.id ? 'step' : undefined}
              onClick={() => navigate(c.id)}
            >
              <span>
                {state.chapters[c.id].visited &&
                state.chapters[c.id].answer === c.challenge.correct ? (
                  <Check size={16} />
                ) : (
                  i + 1
                )}
              </span>
              {c.title}
            </button>
          ))}
        </nav>
      </div>
      <article className="research-chapter" data-chapter={chapter.id}>
        <header className="research-chapter-intro">
          <p className="research-chapter-number">Chapter {index + 1}</p>
          <h2 ref={heading} tabIndex={-1}>
            {chapter.title}
          </h2>
          <p className="research-question">{chapter.question}</p>
          {chapter.introduction.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <a
            className="research-timestamp"
            href={`${def.video}&t=${chapter.seconds}s`}
            target="_blank"
            rel="noreferrer"
          >
            <Play size={16} />
            Watch this part of the video · {Math.floor(chapter.seconds / 60)}:
            {String(chapter.seconds % 60).padStart(2, '0')} ↗
          </a>
        </header>
        <Explanation step={chapter.steps[0]} />
        <section className="research-experiment" aria-label="Interactive model">
          <header>
            <h3>Try it</h3>
            <button
              className="text-button"
              aria-label="Reset model controls"
              onClick={() => values(initialStudy(def).chapters[chapter.id].values)}
            >
              <RotateCcw size={18} />
              Reset
            </button>
          </header>
          <div className="research-setup">
            {chapter.setup.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="research-action">
              <strong>Do this: </strong>
              {chapter.action}
            </p>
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
          </div>
          <figure>
            <chapter.scene values={current.values} />
            <figcaption className="research-legend">{chapter.legend}</figcaption>
          </figure>
          <div className="research-readings" aria-label="Model readings">
            {chapter.measurements(current.values).map((r) => (
              <div key={r.label}>
                <span>{r.label}</span>
                <strong>{r.value}</strong>
              </div>
            ))}
          </div>
          <p className="research-observe">
            <strong>What to notice: </strong>
            {chapter.observe}
          </p>
        </section>
        <Explanation step={chapter.steps[1]} />
        <section className="research-worked-example">
          <h3>{chapter.example.title}</h3>
          {chapter.example.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <Equation tex={chapter.example.tex} />
        </section>
        <Explanation step={chapter.steps[2]} />
        <p className="research-conclusion">{chapter.insight}</p>
        <section className="research-prediction" aria-label="Check your understanding">
          <h3>Check your understanding</h3>
          <p className="research-question-text">{chapter.challenge.prompt}</p>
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
                onClick={() => change({ answer: i, visited: true, step: 2 })}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {choice}
                {current.answer === i && i === chapter.challenge.correct && <Check size={20} />}
              </button>
            ))}
          </div>
          {current.answer !== null && (
            <p className="research-feedback" role="status">
              {current.answer === chapter.challenge.correct
                ? chapter.challenge.explanation
                : chapter.challenge.feedback[current.answer]}
            </p>
          )}
        </section>
        <details className="research-model-limits">
          <summary>
            About this model <ChevronDown size={18} />
          </summary>
          <p>{chapter.limits}</p>
        </details>
        <div className="research-chapter-navigation">
          <button
            className="text-button"
            disabled={index === 0}
            onClick={() => navigate(def.chapters[index - 1].id)}
          >
            <ArrowLeft size={18} />
            Previous chapter
          </button>
          {index < def.chapters.length - 1 ? (
            <button className="button" onClick={() => navigate(def.chapters[index + 1].id)}>
              Next chapter
              <ArrowRight size={18} />
            </button>
          ) : (
            <a href="#reflection" className="button">
              Write a reflection
              <ArrowRight size={18} />
            </a>
          )}
        </div>
      </article>
      {completed === def.chapters.length && (
        <div className="research-finish">
          <h2>All {def.chapters.length} chapters checked</h2>
          <p>{def.completionPrompt}</p>
        </div>
      )}
      <details className="research-glossary">
        <summary>
          Definitions used in this lesson <ChevronDown size={18} />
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
    </div>
  );
}
