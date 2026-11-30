import { useEffect, useState } from 'react';
import { request } from '../lib/api';
import type { Lesson, Progress, Revision } from '../lib/types';
import { Button, Notice } from './ui';
export function MigrationNotice({
  lesson,
  record,
  reload,
}: {
  lesson: Lesson;
  record: Progress;
  reload: () => Promise<void>;
}) {
  const [available, setAvailable] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    request<{ available: boolean; reason?: string }>(`/api/progress/${lesson.id}/migration`)
      .then((value) => {
        if (live) {
          setAvailable(value.available);
          if (!value.available) setError(value.reason ?? 'No compatible migration is supplied.');
        }
      })
      .catch((e) => {
        if (live) setError(String(e));
      });
    return () => {
      live = false;
    };
  }, [lesson.id, record.revision]);
  return (
    <div>
      {available ? (
        <>
          <p>
            A compatible update is available. Your previous revision and reflection will be kept in
            recovery history.
          </p>
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await request(`/api/progress/${lesson.id}/migration`, {
                  method: 'POST',
                  body: JSON.stringify({ expected_revision: record.revision }),
                });
                await reload();
              } catch (e) {
                setError(String(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            Update saved progress
          </Button>
        </>
      ) : (
        <p>{error || 'Checking whether your progress can be updated…'}</p>
      )}
      {available && error && <Notice error>{error}</Notice>}
    </div>
  );
}
export function RecoveryHistory({
  lesson,
  revision,
  reload,
  current,
  pending,
}: {
  lesson: Lesson;
  revision: number;
  reload: () => Promise<void>;
  current: Progress;
  pending: boolean;
}) {
  const [entries, setEntries] = useState<Revision[]>([]),
    [open, setOpen] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    let live = true;
    request<Revision[]>(`/api/progress/${lesson.id}/history`)
      .then((data) => {
        if (live) {
          setEntries(data);
          setError('');
        }
      })
      .catch((e) => {
        if (live) setError(String(e));
      });
    return () => {
      live = false;
    };
  }, [open, lesson.id, revision]);
  return (
    <details className="recovery-history" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Recover an earlier saved revision</summary>
      <p>
        Restore a previous checkpoint and reflection. Your current saved revision remains in
        history. The latest 100 revisions are listed; backups include the full retained history.
      </p>
      {error && <Notice error>{error}</Notice>}
      <ul>
        {entries.map((entry) => (
          <li key={entry.id}>
            <strong>
              Revision {entry.record.revision} · {entry.record.location}
            </strong>
            <p>
              {new Date(entry.record.updated_at).toLocaleString()} ·{' '}
              {entry.reason.replaceAll('-', ' ')}
            </p>
            <details>
              <summary>Preview this revision</summary>
              <p>{entry.record.notes || 'No reflection in this revision.'}</p>
              <pre>{JSON.stringify(entry.record.state, null, 2)}</pre>
            </details>
            <Button
              variant="secondary"
              disabled={busy || pending || JSON.stringify(entry.record) === JSON.stringify(current)}
              onClick={async () => {
                setBusy(true);
                try {
                  await request(`/api/progress/${lesson.id}/history/${entry.id}`, {
                    method: 'POST',
                    body: JSON.stringify({ expected_revision: revision }),
                  });
                  await reload();
                } catch (e) {
                  setError(String(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              Restore revision {entry.record.revision}
            </Button>
          </li>
        ))}
      </ul>
    </details>
  );
}
