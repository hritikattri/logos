import { Link } from 'react-router-dom';
import { ArrowRight, Feather, Sprout } from 'lucide-react';
import { Loading, ErrorState } from '../components/Feedback';
import { useRecords } from '../lib/useRecords';
import { collectionOf } from '../lib/catalog';
import type { Catalog } from '../lib/types';
export function Practice({ catalog }: { catalog: Catalog }) {
  const { records, error, loaded } = useRecords();
  const known = records.filter((record) =>
    catalog.lessons.some((lesson) => lesson.id === record.lesson_id),
  );
  return (
    <div className="practice-page page-enter">
      <p className="eyebrow">
        <Feather size={16} />
        YOUR PRACTICE
      </p>
      <h1>Keep the thread.</h1>
      <p className="intro-copy">Experiments you’ve touched. Thoughts worth returning to.</p>
      {error ? (
        <ErrorState message={error} retry={() => location.reload()} />
      ) : !loaded ? (
        <Loading />
      ) : !known.length ? (
        <div className="practice-empty">
          <div className="empty-seed">
            <Sprout size={34} />
          </div>
          <h2>Understanding starts with a first move.</h2>
          <p>
            Open an exploration and change something.
            <br />
            Your place and reflections will be waiting here.
          </p>
          <Link to="/" className="button">
            Find your first idea
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="practice-list">
          {known.map((record) => {
            const lesson = catalog.lessons.find((l) => l.id === record.lesson_id)!;
            return (
              <article className="practice-card" key={record.lesson_id}>
                <div className="practice-card-top">
                  <span className="eyebrow">
                    {collectionOf(lesson).toUpperCase()} / {lesson.subject.toUpperCase()} /{' '}
                    {lesson.topic.toUpperCase()}
                  </span>
                  <span className="lesson-status started">
                    {record.status === 'explored' ? 'Explored' : 'In progress'}
                  </span>
                </div>
                <h2>
                  <Link to={`/lesson/${lesson.id}`}>{lesson.title}</Link>
                </h2>
                <p className="practice-location">{record.location}</p>
                {record.notes ? (
                  <blockquote>{record.notes}</blockquote>
                ) : (
                  <p className="no-reflection">No reflection yet. What surprised you?</p>
                )}
                <div className="practice-card-footer">
                  <time dateTime={new Date(record.updated_at).toISOString()}>
                    Last explored{' '}
                    {new Date(record.updated_at).toLocaleDateString(undefined, {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </time>
                  <Link to={`/lesson/${lesson.id}`} className="text-button">
                    Return to the experiment
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
