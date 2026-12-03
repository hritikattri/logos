import { Comparison } from '../../experiments/Comparison';
import { RegisteredExperiment } from '../../experiments/RegisteredExperiment';
import {
  FramePicker,
  SectionPicker,
  useLessonNavigation,
  useSavedFrame,
} from '../../components/lesson/Navigation';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { LessonProps } from '../registry';
import type { ContentDocument } from '../../lib/types';
import { request } from '../../lib/api';
import { Equation } from '../../components/reading/Equation';
import { Button, Notice, Panel } from '../../components/ui';
import { VectorExperiment, restoreVector } from './VectorExperiment';
import { ExplorationLab } from '../../components/explorations/Lab';
import { restoreLab } from '../../components/explorations/types';
export interface DocumentModel {
  render: (saved: unknown, change: (value: unknown) => void) => ReactNode;
}
export function DocumentLesson({
  session,
  initial,
  requestedPart,
  models,
  sharedActivity,
}: LessonProps & { models?: Record<string, DocumentModel>; sharedActivity?: string }) {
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
  const ownsActivity =
    section &&
    (section.model ||
      section.comparison ||
      section.experiment ||
      section.lab ||
      models?.[section.id]);
  const activity = ownsActivity
    ? section
    : document?.sections.find((s) => s.id === (sharedActivity ?? document.shared_activity));
  const customModel = activity && models?.[activity.id];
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
  function updateExperiment(value: unknown) {
    if (!activity || !section) return;
    const next = { ...experiments, [activity.id]: value };
    setExperiments(next);
    save(section.id, answers, next);
  }
  return (
    <div className="document-lesson">
      {new URLSearchParams(location.search).has('preview') && (
        <p className="preview-status">
          Live authoring preview · content edits reload automatically.{' '}
          {section?.model && (
            <a href={'/author/experiments?model=' + encodeURIComponent(section.model)}>
              Open experiment on its own
            </a>
          )}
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
          <SectionPicker
            value={section.id}
            options={document!.sections.map((s) => ({ id: s.id, title: s.title }))}
            onChange={(id) => save(id, answers)}
          />
          <section className="document-section" id={section.id} aria-label={section.title}>
            <h2 ref={heading} tabIndex={-1}>
              {document?.shared_activity || sharedActivity
                ? document?.sections[0].title
                : section.title}
            </h2>
            <div className={activity ? 'document-spread' : 'document-reading'}>
              <div className="document-prose">
                <ReadingFrames
                  key={section.id}
                  section={section}
                  hideSinglePicker={Boolean(document?.shared_activity || sharedActivity)}
                  before={
                    sectionIndex > 0
                      ? () => save(document!.sections[sectionIndex - 1].id, answers)
                      : undefined
                  }
                  after={
                    sectionIndex < document!.sections.length - 1
                      ? () => save(document!.sections[sectionIndex + 1].id, answers)
                      : undefined
                  }
                />
              </div>
              {activity && (
                <div className="document-model" key={activity.id}>
                  {activity.comparison && (
                    <Comparison
                      spec={activity.comparison}
                      saved={experiments[activity.id]}
                      change={updateExperiment}
                    />
                  )}
                  {activity.model && (
                    <RegisteredExperiment
                      id={activity.model}
                      saved={experiments[activity.id]}
                      change={updateExperiment}
                    />
                  )}
                  {customModel?.render(experiments[activity.id], updateExperiment)}
                  {activity.experiment && (
                    <VectorExperiment
                      spec={activity.experiment}
                      state={restoreVector(experiments[activity.id], activity.experiment)}
                      onChange={updateExperiment}
                    />
                  )}
                  {activity.lab && (
                    <ExplorationLab
                      spec={activity.lab}
                      values={restoreLab(experiments[activity.id], activity.lab)}
                      onChange={updateExperiment}
                    />
                  )}
                </div>
              )}
            </div>
            {section.question && (
              <details className="lesson-practice" id={`document-practice-${section.id}`}>
                <summary>Try it yourself</summary>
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
                        : (section.question.feedback?.[answers[section.id]] ??
                          section.question.explanation)}
                    </Notice>
                  )}
                </Panel>
              </details>
            )}
          </section>
        </>
      )}
    </div>
  );
}
function ReadingFrames({
  hideSinglePicker,
  section,
  before,
  after,
}: {
  section: ContentDocument['sections'][number];
  hideSinglePicker: boolean;
  before?: () => void;
  after?: () => void;
}) {
  const paragraphs = section.paragraphs,
    sequence = section.sequence?.length ? section.sequence : undefined,
    count = sequence?.length ?? Math.max(1, paragraphs.length + section.equations.length),
    [index, choose] = useSavedFrame('reading:' + section.id, count);
  const titles = sequence?.map((frame) => frame.title) ?? [
    ...paragraphs.map((_, i) => `Explanation ${i + 1}`),
    ...section.equations.map((_, i) => `Equation ${i + 1}`),
  ];
  const last = index === count - 1;
  useLessonNavigation(
    {
      index,
      total: count,
      title: section.title,
      back: index > 0 ? () => choose(index - 1) : before,
      next: last
        ? (after ??
          (() => {
            const el =
              document.getElementById(`document-practice-${section.id}`) ??
              document.getElementById('reflection');
            if (el instanceof HTMLDetailsElement) el.open = true;
            el?.scrollIntoView({ block: 'start' });
          }))
        : () => choose(index + 1),
      nextLabel: last ? (after ? 'Next section' : 'Try it') : undefined,
    },
    2,
  );
  return (
    <>
      {(!hideSinglePicker || count > 1) && (
        <FramePicker
          titles={titles.length ? titles : ['Explanation']}
          index={index}
          onChange={choose}
        />
      )}
      <div className="lesson-reading-frame" aria-live="polite">
        {sequence ? (
          <div className="lesson-authored-step">
            <h3>{sequence[index].title}</h3>
            {sequence[index].paragraphs.map((i) => (
              <p key={i}>{paragraphs[i]}</p>
            ))}
            {sequence[index].equations?.map((i) => (
              <Equation key={i} tex={section.equations[i]} />
            ))}
          </div>
        ) : index < paragraphs.length ? (
          <p>{paragraphs[index]}</p>
        ) : (
          <>
            {section.equation_explanations?.[index - paragraphs.length] ? (
              <p className="lesson-equation-explanation">
                {section.equation_explanations[index - paragraphs.length]}
              </p>
            ) : (
              paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
            )}
            <Equation tex={section.equations[index - paragraphs.length] ?? ''} />
          </>
        )}
      </div>
    </>
  );
}
export default DocumentLesson;
