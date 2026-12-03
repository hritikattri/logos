import { SectionPicker, FramePicker, useLessonNavigation } from '../lesson/Navigation';
import { LiveExplanation } from '../lesson/Explanation';
import { useEffect, useRef, useState } from 'react';
import { Check, Play, RotateCcw } from 'lucide-react';
import { Reading } from '../reading/Reading';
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
  const frames = ['The question', 'Read the model', 'What follows'];
  useLessonNavigation(
    {
      index: current.step,
      total: 3,
      title: frames[current.step],
      back:
        current.step > 0
          ? () => change({ step: current.step - 1 })
          : index > 0
            ? () => navigate(def.chapters[index - 1].id)
            : undefined,
      next: () => {
        if (current.step < 2) change({ step: current.step + 1, visited: true });
        else if (index < def.chapters.length - 1) navigate(def.chapters[index + 1].id);
        else {
          const p = document.getElementById('research-practice');
          if (p instanceof HTMLDetailsElement) {
            p.open = true;
            p.scrollIntoView({ block: 'start' });
          }
        }
      },
      nextLabel:
        current.step === 2
          ? index < def.chapters.length - 1
            ? 'Next section'
            : 'Try it'
          : undefined,
    },
    2,
  );
  return (
    <div className="research-workbench">
      <SectionPicker
        value={chapter.id}
        options={def.chapters.map((c) => ({ id: c.id, title: c.title }))}
        onChange={navigate}
      />
      <section className="lesson-source" aria-label="Primary source">
        <p>
          Based on {def.sourceCreator}’s{' '}
          <a href={def.video} target="_blank" rel="noreferrer">
            {def.sourceTitle} ↗
          </a>
          .
        </p>
      </section>
      <article className="research-chapter" data-chapter={chapter.id}>
        <div className="lesson-research-spread">
          <section className="lesson-research-explanation">
            <FramePicker
              titles={frames}
              index={current.step}
              onChange={(step) => change({ step, visited: current.visited || step > 0 })}
            />
            {chapter.context && <p className="lesson-essential-context">{chapter.context}</p>}
            <header className="research-chapter-intro">
              <h2 ref={heading} tabIndex={-1}>
                {chapter.title}
              </h2>
              <p className="research-question">{chapter.question}</p>
            </header>
            {current.step === 0 ? (
              <Reading Document={chapter.Reading} part="introduction" />
            ) : current.step === 1 ? (
              <>
                <Reading Document={chapter.Reading} part="before" />
                {chapter.setup.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </>
            ) : (
              <>
                <Reading Document={chapter.Reading} part="after" />
                <Reading Document={chapter.Reading} part="conclusion" />
              </>
            )}
            <a
              className="research-timestamp"
              href={`${def.video}&t=${chapter.seconds}s`}
              target="_blank"
              rel="noreferrer"
            >
              <Play size={15} />
              Watch this part · {Math.floor(chapter.seconds / 60)}:
              {String(chapter.seconds % 60).padStart(2, '0')} ↗
            </a>
          </section>
          <div className="lesson-research-model">
            {chapter.Experiment ? (
              <chapter.Experiment values={current.values} onChange={values} />
            ) : (
              <section className="research-experiment" aria-label="Interactive model">
                <header>
                  <h3>{chapter.act}</h3>
                  <button
                    aria-label="Reset model controls"
                    onClick={() => values(initialStudy(def).chapters[chapter.id].values)}
                  >
                    <RotateCcw size={16} />
                    Reset
                  </button>
                </header>
                <p className="research-action">{chapter.action}</p>
                <figure>
                  <chapter.scene values={current.values} />
                  <figcaption className="research-legend">{chapter.legend}</figcaption>
                </figure>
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
                    <details className="lesson-support">
                      <summary>Example settings</summary>
                      <div className="research-presets">
                        {chapter.presets.map((p) => (
                          <button key={p.label} onClick={() => values(p.values)}>
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
                <div className="research-readings" aria-label="Model readings">
                  {chapter.measurements(current.values).map((r) => (
                    <div key={r.label}>
                      <span>{r.label}</span>
                      <strong>{r.value}</strong>
                    </div>
                  ))}
                </div>
                <LiveExplanation>
                  <p>{chapter.observe}</p>
                </LiveExplanation>
              </section>
            )}
          </div>
        </div>
        <details className="lesson-practice" id="research-practice">
          <summary>Try it yourself</summary>
          <section className="research-prediction" aria-label="Check your understanding">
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
                  onClick={() => change({ answer: i, visited: true, step: 2 })}
                >
                  <span>{String.fromCharCode(65 + i)}</span>
                  {choice}
                  {current.answer === i && i === chapter.challenge.correct && <Check size={18} />}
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
        </details>
        <details className="lesson-support">
          <summary>About this model</summary>
          <p>{chapter.limits}</p>
        </details>
      </article>
      <details className="lesson-support">
        <summary>Source and definitions</summary>
        <p>
          Based on {def.sourceCreator}’s{' '}
          <a href={def.video} target="_blank" rel="noreferrer">
            {def.sourceTitle} ↗
          </a>
          .
        </p>
        <dl>
          {def.glossary.map((item) => (
            <div key={item.term}>
              <dt>{item.term}</dt>
              <dd>{item.meaning}</dd>
            </div>
          ))}
        </dl>
      </details>
      {completed === def.chapters.length && (
        <section className="research-finish">
          <h2>All {def.chapters.length} chapters checked</h2>
          <p>{def.completionPrompt}</p>
        </section>
      )}
    </div>
  );
}
