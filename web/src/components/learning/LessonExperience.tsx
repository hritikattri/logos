import { SectionPicker, useLessonNavigation } from '../lesson/Navigation';
import { Suspense, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { LessonProps } from '../../lessons/registry';
import { tools, experiences } from './catalogue';
import { restoreLearning } from './checkpoints';
import type { ToolId } from './checkpoints';
import { LearningProvider } from './state';
import './original.css';
import './learning.css';
export default function LessonExperience({
  session,
  requestedPart,
  children,
}: LessonProps & { children?: ReactNode }) {
  const config = experiences[session.lesson.id],
    [, setParams] = useSearchParams(),
    heading = useRef<HTMLHeadingElement>(null);
  const learning = restoreLearning(session.getSnapshot().progress?.state.learning);
  const saved =
    learning.active ??
    (children && typeof session.getSnapshot().progress?.state.active === 'string'
      ? 'reading'
      : undefined);
  const selected = requestedPart
    ? config?.tools.includes(requestedPart as ToolId)
      ? requestedPart
      : children
        ? 'reading'
        : config?.first
    : saved && (config?.tools.includes(saved as ToolId) || (!!children && saved === 'reading'))
      ? saved
      : config?.first;
  useEffect(
    () => () => {
      void session.flush();
    },
    [session],
  );
  // An older reading bookmark should remain the resume destination after a spatial activity.
  const hasReading = !!children;
  useEffect(() => {
    if (!config || !hasReading || !requestedPart || config.tools.includes(requestedPart as ToolId))
      return;
    const current = session.getSnapshot().progress;
    if (!current) return;
    const next = restoreLearning(current.state.learning);
    if (next.active === 'reading') return;
    next.active = 'reading';
    session.update({ state: { ...current.state, learning: next } });
  }, [config, hasReading, requestedPart, session]);

  const active = selected as ToolId | 'reading',
    tool = active !== 'reading' ? tools[active] : null,
    Component = tool?.component;
  const choose = (id: string) => {
    const current = session.getSnapshot().progress,
      l = restoreLearning(current?.state.learning);
    l.active = id;
    session.update({
      state: { ...current?.state, learning: l },
      location: id === 'reading' ? (config.readingLabel ?? 'Reading') : tools[id as ToolId].title,
    });
    setParams((p) => {
      const next = new URLSearchParams(p);
      next.set('part', id);
      return next;
    });
  };
  const sections = config
    ? [
        ...config.tools.map((id) => ({ id, title: tools[id].title })),
        ...(children
          ? [{ id: 'reading', title: config.readingLabel ?? 'Explanation and examples' }]
          : []),
      ]
    : [];
  const position = sections.findIndex((s) => s.id === active);
  useLessonNavigation({
    index: Math.max(0, position),
    total: sections.length,
    title: sections[position]?.title ?? '',
    back: position > 0 ? () => choose(sections[position - 1].id) : undefined,
    next:
      position < sections.length - 1
        ? () => choose(sections[position + 1].id)
        : () => {
            const practice = document.getElementById('activity-practice');
            if (practice instanceof HTMLDetailsElement) {
              practice.open = true;
              practice.scrollIntoView({ block: 'start' });
            }
          },
    nextLabel: position === sections.length - 1 ? 'Try it' : undefined,
  });
  if (!config) return <>{children}</>;
  const answer = learning.answers[active as ToolId];
  const single = config.tools.length === 1 && !children;
  return (
    <div
      className={active === 'reading' ? 'learning-shell' : 'learning-shell learning'}
      data-learning-lesson={session.lesson.id}
    >
      <SectionPicker label="Lesson activity" value={active} options={sections} onChange={choose} />
      {tool && Component ? (
        <section
          className="learning-activity"
          data-activity={active}
          aria-labelledby="activity-title"
        >
          <header className="learning-intro">
            <h2 ref={heading} id="activity-title" className={single ? 'sr-only' : undefined}>
              {tool.title}
            </h2>
            <p>{tool.lead}</p>
          </header>
          <LearningProvider key={active} id={active as ToolId} session={session}>
            <Suspense fallback={<p className="lg-loading">Preparing the experiment…</p>}>
              <Component />
            </Suspense>
          </LearningProvider>
          <details className="lesson-practice" id="activity-practice">
            <summary>Try it yourself</summary>
            <section className="learning-check" aria-label="Check your idea">
              <h3>Check your idea</h3>
              <p>{tool.prompt}</p>
              <div className="lg-actions">
                {tool.choices.map((choice, i) => (
                  <button
                    key={choice}
                    aria-pressed={answer === i}
                    onClick={() => {
                      const current = session.getSnapshot().progress,
                        l = restoreLearning(current?.state.learning);
                      l.answers[active as ToolId] = i;
                      const complete = config.tools.every(
                        (id) => l.answers[id] === tools[id].correct,
                      );
                      session.update({
                        state: { ...current?.state, learning: l },
                        ...(session.lesson.renderer === 'interactive'
                          ? { status: complete ? 'explored' : 'in_progress' }
                          : {}),
                        location: tool.title,
                      });
                    }}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              {answer !== undefined && (
                <p className="learning-feedback" role="status">
                  {answer === tool.correct
                    ? tool.explanation
                    : 'Try the controls above and compare the quantities named in the question.'}
                </p>
              )}
            </section>
          </details>
        </section>
      ) : (
        children
      )}
      {session.lesson.id === 'geometric-derivatives' && (
        <p className="learning-connection">
          Continue with{' '}
          <Link to="/lesson/local-linearity">
            local linearity and the mathematical microscope →
          </Link>
        </p>
      )}
    </div>
  );
}
