import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Feather, LoaderCircle } from 'lucide-react';
import { Loading, ErrorState } from '../components/Feedback';
import { sessionFor } from '../lib/progress';
import { renderers } from '../lessons/registry';
import { collectionOf, collectionPath, formatLabel } from '../lib/catalog';
import { Evidence } from '../components/research/Evidence';
import { MigrationNotice, RecoveryHistory } from '../components/Recovery';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LessonNavigation, LessonSectionMenu } from '../components/lesson/Navigation';
import type { Catalog, Concept, Lesson, Progress } from '../lib/types';
const LessonExperience = lazy(() => import('../components/learning/LessonExperience'));
export function LessonPage({ catalog }: { catalog: Catalog }) {
  const { id } = useParams();
  const lesson = catalog.lessons.find((l) => l.id === id);
  if (!lesson)
    return (
      <div className="empty">
        <h1>That lesson isn’t in this library.</h1>
        <Link to="/" className="button">
          Explore the library
        </Link>
      </div>
    );
  return (
    <LessonWorkspace
      key={`${lesson.id}:${lesson.version}:${lesson.checkpoint_version}`}
      lesson={lesson}
      concepts={catalog.concepts ?? []}
      prerequisites={catalog.lessons.filter((l) => lesson.prerequisites.includes(l.id))}
      course={
        lesson.series ? catalog.lessons.filter((l) => l.series?.id === lesson.series?.id) : []
      }
    />
  );
}
function LessonWorkspace({
  lesson,
  prerequisites,
  concepts,
  course,
}: {
  lesson: Lesson;
  prerequisites: Lesson[];
  concepts: Concept[];
  course: Lesson[];
}) {
  const session = sessionFor(lesson);
  const saved = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const [params] = useSearchParams();
  const [generation, setGeneration] = useState(0);
  const [mountRecord, setMountRecord] = useState<Progress | null | undefined>(() => {
    const snapshot = session.getSnapshot();
    return snapshot.phase !== 'loading' && (snapshot.progress || snapshot.phase === 'saved')
      ? snapshot.progress
      : undefined;
  });
  useEffect(() => {
    void session.load();
  }, [session]);
  useEffect(() => {
    if (
      mountRecord === undefined &&
      saved.phase !== 'loading' &&
      (saved.progress || saved.phase === 'saved')
    )
      setMountRecord(saved.progress);
  }, [saved, mountRecord]);
  const Renderer = renderers[lesson.renderer];
  async function reload() {
    setMountRecord(undefined);
    await session.reload();
    setGeneration((g) => g + 1);
  }
  if (saved.phase === 'loading' || (mountRecord === undefined && saved.phase !== 'error'))
    return <Loading />;
  if (saved.phase === 'error' && mountRecord === undefined)
    return (
      <ErrorState
        message={saved.error ?? ''}
        retry={() => {
          void reload();
        }}
      />
    );
  if (!Renderer)
    return (
      <div className="empty">
        <h2>This lesson needs a renderer.</h2>
        <p>Rebuild Logos after adding its lesson module.</p>
      </div>
    );
  const incompatible =
    mountRecord &&
    (mountRecord.checkpoint_version !== lesson.checkpoint_version ||
      mountRecord.lesson_version !== lesson.version);
  return (
    <LessonNavigation session={session}>
      <div
        className={`lesson-page page-enter ${collectionOf(lesson) === 'research' ? 'research-page' : ''}`}
      >
        <div className="lesson-topline">
          <Link to={collectionPath(lesson)} className="back-link">
            <ArrowLeft size={15} />
            {collectionOf(lesson) === 'workshop'
              ? (lesson.series?.title ?? 'Workshop')
              : collectionOf(lesson) === 'research'
                ? 'Research library'
                : 'The library'}
          </Link>
          <div className={`save-indicator ${saved.phase}`} role="status">
            {saved.phase === 'saved' ? (
              <Check size={14} />
            ) : saved.phase === 'saving' ? (
              <LoaderCircle className="spinner" size={14} />
            ) : (
              <span className="save-dot" />
            )}
            {saved.phase === 'saved'
              ? saved.progress
                ? 'Saved on this device'
                : 'Ready when you are'
              : saved.phase === 'saving'
                ? 'Saving…'
                : saved.phase === 'unsaved'
                  ? 'Changes waiting to save'
                  : 'Changes need attention'}
          </div>
        </div>
        <header className="lesson-title">
          {collectionOf(lesson) === 'research' && (
            <span className="source-type-badge">
              RESEARCH / {formatLabel(lesson).toUpperCase()}
            </span>
          )}
          <p className="eyebrow">
            {lesson.subject.toUpperCase()} <span>/</span> {lesson.topic.toUpperCase()}
          </p>
          <h1>{lesson.title}</h1>
          {lesson.series && (
            <p className="series-position">
              {lesson.series.title} · {lesson.collection === 'workshop' ? 'Chapter' : 'Lesson'}{' '}
              {lesson.series.position} of {lesson.series.total}
            </p>
          )}
          <p>{lesson.subtitle}</p>
          <details className="preparation">
            <summary>Before you begin</summary>
            <div>
              <p>{lesson.preparation.join(' · ')}</p>
              {prerequisites.length > 0 && (
                <div className="prerequisite-links">
                  <span>Builds on:</span>
                  {prerequisites.map((item) => (
                    <Link key={item.id} to={`/lesson/${item.id}`}>
                      {item.title} ↗
                    </Link>
                  ))}
                </div>
              )}
              <ul>
                {lesson.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </div>
          </details>
        </header>
        {(saved.phase === 'error' || saved.phase === 'conflict') && (
          <div className="save-alert" role="alert">
            <strong>
              {saved.phase === 'conflict'
                ? 'This lesson was saved in another tab.'
                : 'Your latest changes haven’t been saved.'}
            </strong>
            <p>
              {saved.error}{' '}
              {saved.phase === 'conflict' &&
                'Copy any reflection you want to keep before loading the saved version.'}
            </p>
            {saved.phase === 'conflict' && saved.progress && (
              <a
                className="button outline"
                download={lesson.id + '-unsaved-checkpoint.json'}
                href={
                  'data:application/json;charset=utf-8,' +
                  encodeURIComponent(JSON.stringify(saved.progress, null, 2))
                }
              >
                Download this tab’s draft
              </a>
            )}
            {saved.phase === 'conflict' ? (
              <button
                className="button outline"
                onClick={() => {
                  void reload();
                }}
              >
                Discard this tab’s changes & load saved version
              </button>
            ) : (
              <button
                className="button outline"
                onClick={() => {
                  void session.flush();
                }}
              >
                Retry saving
              </button>
            )}
          </div>
        )}
        {incompatible ? (
          <div className="save-alert">
            <h2>Your checkpoint uses a different lesson version.</h2>
            <p>
              Your reflection is preserved below. Restart the experiment to use the current version.
            </p>
            <MigrationNotice lesson={lesson} record={mountRecord!} reload={reload} />
            <button
              className="button"
              onClick={() => {
                session.update({
                  state: {},
                  checkpoint_version: lesson.checkpoint_version,
                  lesson_version: lesson.version,
                  status: 'in_progress',
                  location: 'Ready to explore',
                });
                setMountRecord(null);
                setGeneration((g) => g + 1);
              }}
            >
              Restart experiment, keep reflection
            </button>
          </div>
        ) : (
          <Suspense fallback={<Loading />}>
            <div id="lesson-content">
              <LessonSectionMenu />
              <ErrorBoundary local key={`${generation}:${params.get('part') ?? ''}`}>
                {lesson.renderer === 'interactive' ? (
                  <Renderer
                    key={`${generation}:${params.get('part') ?? ''}`}
                    session={session}
                    initial={mountRecord ?? null}
                    requestedPart={params.get('part')}
                  />
                ) : (
                  <LessonExperience
                    session={session}
                    initial={mountRecord ?? null}
                    requestedPart={params.get('part')}
                  >
                    <Renderer
                      session={session}
                      initial={session.getSnapshot().progress ?? mountRecord ?? null}
                      requestedPart={params.get('part')}
                    />
                  </LessonExperience>
                )}
              </ErrorBoundary>
              {lesson.id === 'combining-functions' && (
                <nav aria-label="Lesson references">
                  <Link
                    className="lesson-reference-link"
                    to="/lesson/combining-functions/product-rule"
                  >
                    Product rule reference <span aria-hidden="true">→</span>
                  </Link>{' '}
                  <Link
                    className="lesson-reference-link"
                    to="/lesson/combining-functions/chain-rule"
                  >
                    Chain rule reference →
                  </Link>
                </nav>
              )}
            </div>
          </Suspense>
        )}
        {lesson.series && (
          <nav className="course-steps" aria-label="Continue this course">
            {[-1, 1].map((direction) => {
              const adjacent = course.find(
                (l) => l.series?.position === lesson.series!.position + direction,
              );
              return adjacent ? (
                <Link key={direction} to={`/lesson/${adjacent.id}`}>
                  <span>{direction < 0 ? 'Previous lesson' : 'Next lesson'}</span>
                  <strong>{adjacent.title}</strong>
                </Link>
              ) : null;
            })}
          </nav>
        )}
        <Evidence lesson={lesson} />
        {!!lesson.concepts?.length && (
          <details className="lesson-connections">
            <summary>Related concepts · {lesson.concepts.length}</summary>
            <div className="concept-links" aria-label="Concepts in this lesson">
              {lesson.concepts.map((id) => (
                <Link key={id} to={`/concepts?id=${id}`}>
                  {concepts.find((c) => c.id === id)?.title ?? id.replaceAll('-', ' ')}
                </Link>
              ))}
            </div>
          </details>
        )}

        {lesson.sources.length > 0 && (
          <details className="lesson-sources">
            <summary>Inspiration & sources</summary>
            {lesson.sources.map((source) => (
              <p key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title} ↗
                </a>
                <span>{source.note}</span>
              </p>
            ))}
          </details>
        )}
        <section className="reflection" id="reflection">
          <div className="reflection-intro">
            <p className="eyebrow">
              <Feather size={16} />
              MAKE IT YOURS
            </p>
            <h2>What clicked?</h2>
            <p>
              A surprising connection, a question, or a picture you could now explain to someone
              else.
            </p>
            <span>Your reflection stays with this lesson.</span>
          </div>
          <div className="reflection-field">
            <label htmlFor="lesson-reflection" className="sr-only">
              Your reflection
            </label>
            <textarea
              id="lesson-reflection"
              placeholder="I used to think… Now I can see…"
              maxLength={5000}
              readOnly={!!incompatible}
              value={saved.progress?.notes ?? ''}
              onChange={(e) => session.update({ notes: e.target.value })}
              onBlur={() => {
                void session.flush();
              }}
            />
            {incompatible && (
              <p className="ui-note">
                Update or restart this lesson before editing its saved reflection.
              </p>
            )}
            <div className="reflection-footer">
              <span>Only for you. Saved as you write.</span>
              <span>{saved.progress?.notes.length ?? 0} / 5000</span>
            </div>
          </div>
        </section>
        {saved.progress && (
          <RecoveryHistory
            lesson={lesson}
            revision={saved.progress.revision}
            current={saved.progress}
            pending={saved.phase !== 'saved'}
            reload={reload}
          />
        )}
      </div>
    </LessonNavigation>
  );
}
