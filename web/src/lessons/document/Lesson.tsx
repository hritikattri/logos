import { useCallback, useEffect, useRef, useState } from 'react';
import type { LessonProps } from '../registry';
import type { ContentDocument } from '../../lib/types';
import { request } from '../../lib/api';
import { Equation } from '../../components/reading/Equation';
import { Button, Notice, Panel } from '../../components/ui';
import { VectorExperiment, restoreVector } from './VectorExperiment';
import { ExplorationLab } from '../../components/explorations/Lab';
import { restoreLab } from '../../components/explorations/types';
export function DocumentLesson({ session, initial, requestedPart }: LessonProps) {
  const [document, setDocument] = useState<ContentDocument | null>(null),
    [error, setError] = useState('');
  const [active, setActive] = useState(
    requestedPart ?? (typeof initial?.state.active === 'string' ? initial.state.active : ''),
  );
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    const raw = initial?.state.answers;
    return raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (Object.fromEntries(
          Object.entries(raw).filter(
            ([, v]) => Number.isInteger(v) && Number(v) >= 0 && Number(v) < 8,
          ),
        ) as Record<string, number>)
      : {};
  });
  const alive = useRef(true),
    contentHash = useRef('');
  const heading = useRef<HTMLHeadingElement>(null);
  const [experiments, setExperiments] = useState<Record<string, unknown>>(() =>
    initial?.state.experiments &&
    typeof initial.state.experiments === 'object' &&
    !Array.isArray(initial.state.experiments)
      ? (initial.state.experiments as Record<string, unknown>)
      : {},
  );
  const load = useCallback(async () => {
    try {
      const next = await request<ContentDocument>(`/api/content/${session.lesson.id}`);
      if (!alive.current) return;
      const hash = JSON.stringify(next);
      if (hash !== contentHash.current) {
        contentHash.current = hash;
        setDocument(next);
      }
      setError('');
    } catch (e) {
      if (alive.current) setError(String(e));
    }
  }, [session.lesson.id]);
  useEffect(() => {
    alive.current = true;
    void load();
    const preview = new URLSearchParams(location.search).get('preview') === '1';
    const timer = preview
      ? setInterval(() => {
          void load();
        }, 1200)
      : undefined;
    return () => {
      alive.current = false;
      clearInterval(timer);
      void session.flush();
    };
  }, [load, session]);
  const section = document?.sections.find((s) => s.id === active) ?? document?.sections[0];
  const sectionIndex = document?.sections.findIndex((s) => s.id === section?.id) ?? 0;
  const source = session.lesson.sources.find((s) => s.id === 'primary');
  function save(
    nextActive: string,
    nextAnswers: Record<string, number>,
    nextExperiments = experiments,
  ) {
    setActive(nextActive);
    setAnswers(nextAnswers);
    if (nextActive !== section?.id)
      requestAnimationFrame(() => {
        heading.current?.focus({ preventScroll: true });
        heading.current?.scrollIntoView({ block: 'start' });
      });
    const checked = document?.sections.filter((s) => s.question) ?? [];
    session.update({
      state: {
        ...(session.getSnapshot().progress?.state ?? {}),
        version: session.lesson.checkpoint_version,
        active: nextActive,
        answers: nextAnswers,
        experiments: nextExperiments,
      },
      lesson_version: session.lesson.version,
      checkpoint_version: session.lesson.checkpoint_version,
      status:
        checked.length > 0 && checked.every((s) => nextAnswers[s.id] === s.question!.correct)
          ? 'explored'
          : 'in_progress',
      location: document?.sections.find((s) => s.id === nextActive)?.title ?? 'Reading',
    });
  }
  return (
    <div className="document-lesson">
      {new URLSearchParams(location.search).has('preview') && (
        <p className="preview-status">
          Live authoring preview · content edits reload automatically.
        </p>
      )}
      {error && (
        <Notice error>
          {error}
          <Button variant="secondary" onClick={() => void load()}>
            Retry content
          </Button>
        </Notice>
      )}
      {!section ? (
        <p>Loading the reading…</p>
      ) : (
        <>
          {source && (
            <div className="document-source">
              <p>
                Source:{' '}
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title}
                </a>
              </p>
            </div>
          )}
          <nav className="document-tabs" aria-label="Reading sections">
            {document!.sections.map((s) => (
              <button
                key={s.id}
                aria-current={section.id === s.id ? 'step' : undefined}
                onClick={() => save(s.id, answers)}
              >
                {s.title}
              </button>
            ))}
          </nav>
          <section className="document-section" id={section.id} aria-label={section.title}>
            <h2 ref={heading} tabIndex={-1}>
              {section.title}
            </h2>
            {section.paragraphs
              .filter((p) => p !== section.lab?.instructions)
              .map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            {section.experiment && (
              <VectorExperiment
                spec={section.experiment}
                state={restoreVector(experiments[section.id], section.experiment)}
                onChange={(value) => {
                  const next = { ...experiments, [section.id]: value };
                  setExperiments(next);
                  save(section.id, answers, next);
                }}
              />
            )}
            {section.lab && (
              <ExplorationLab
                spec={section.lab}
                values={restoreLab(experiments[section.id], section.lab)}
                onChange={(value) => {
                  const next = { ...experiments, [section.id]: value };
                  setExperiments(next);
                  save(section.id, answers, next);
                }}
              />
            )}
            {section.equations.map((tex, i) => (
              <Equation key={i} tex={tex} />
            ))}
            {section.question && (
              <Panel aria-label="Check your understanding">
                <h3>{section.question.prompt}</h3>
                <div className="document-choices">
                  {section.question.choices.map((choice, i) => (
                    <Button
                      variant="secondary"
                      key={i}
                      aria-pressed={answers[section.id] === i}
                      onClick={() => save(section.id, { ...answers, [section.id]: i })}
                    >
                      {choice}
                    </Button>
                  ))}
                </div>
                {answers[section.id] !== undefined && (
                  <Notice>
                    {answers[section.id] === section.question.correct
                      ? section.question.explanation
                      : 'Try again. Use the explanation above to check your reasoning.'}
                  </Notice>
                )}
              </Panel>
            )}
            <nav className="document-footer" aria-label="Move through the lesson">
              <Button
                variant="secondary"
                disabled={sectionIndex === 0}
                onClick={() => save(document!.sections[sectionIndex - 1].id, answers)}
              >
                Previous section
              </Button>
              <span>
                {sectionIndex + 1} of {document!.sections.length}
              </span>
              <Button
                disabled={sectionIndex === document!.sections.length - 1}
                onClick={() => save(document!.sections[sectionIndex + 1].id, answers)}
              >
                Next section
              </Button>
            </nav>
          </section>
        </>
      )}
    </div>
  );
}
export default DocumentLesson;
