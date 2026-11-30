import { useEffect, useState } from 'react';
import { request } from '../lib/api';
import type { Backup } from '../lib/types';
import { Button, Notice, Panel } from '../components/ui';
import { prepareDataOperation as flushAll, clearSavedSessions } from '../lib/progress';
export function WorkspaceData() {
  const [backup, setBackup] = useState<Backup | null>(null),
    [replace, setReplace] = useState(false),
    [message, setMessage] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const [packs, setPacks] = useState<{ id: string; version: number; title: string }[]>([]);
  useEffect(() => {
    request<typeof packs>('/api/packs')
      .then(setPacks)
      .catch((e) => setError(String(e)));
  }, []);
  async function restore(dry: boolean) {
    setBusy(true);
    setError('');
    try {
      await flushAll();
      const report = await request<{ restored: number; skipped: number }>('/api/restore', {
        method: 'POST',
        body: JSON.stringify({ backup, replace, dry_run: dry }),
      });
      setMessage(
        `${dry ? 'Would restore' : 'Restored'} ${report.restored} record(s); ${report.skipped} existing record(s) skipped.`,
      );
      if (!dry) {
        setBackup(null);
        clearSavedSessions();
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="platform-page">
      <h1>Your workspace data.</h1>
      <p>
        Back up your checkpoints, reflections, and recovery history. Lesson collections are managed
        separately from personal records.
      </p>
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      <Panel>
        <h2>Download a private backup</h2>
        <p>The JSON file contains personal reflections. Keep it somewhere you control.</p>
        <Button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await flushAll();
              const data = await request<Backup>('/api/backup');
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
                url = URL.createObjectURL(blob),
                a = document.createElement('a');
              a.href = url;
              a.download = `logos-private-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
              setMessage(`Backup prepared with ${data.records.length} record(s).`);
            } catch (e) {
              setError(String(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          Download backup
        </Button>
      </Panel>
      <Panel>
        <h2>Restore a backup</h2>
        <label className="ui-field">
          Choose a Logos backup
          <input
            type="file"
            accept="application/json,.json"
            onChange={async (e) => {
              try {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 64 * 1024 * 1024)
                  throw new Error('Use logos restore for backups larger than 64 MB.');
                const parsed = JSON.parse(await file.text()) as Backup;
                if (
                  parsed.schema_version !== 1 ||
                  !Array.isArray(parsed.records) ||
                  !Array.isArray(parsed.history)
                )
                  throw new Error('This is not a supported Logos backup.');
                setBackup(parsed);
                setMessage('');
                setError('');
              } catch (e) {
                setError(String(e));
                setBackup(null);
              }
            }}
          />
        </label>
        {backup && (
          <>
            <p>
              {backup.records.length} record(s) · created{' '}
              {new Date(backup.created_at).toLocaleString()}
            </p>
            <label>
              <input
                type="checkbox"
                checked={replace}
                onChange={(e) => setReplace(e.target.checked)}
              />{' '}
              Replace existing records, preserving their previous revisions
            </label>
            <div className="ui-actions">
              <Button variant="secondary" disabled={busy} onClick={() => void restore(true)}>
                Preview restoration
              </Button>
              <Button disabled={busy} onClick={() => void restore(false)}>
                Restore backup
              </Button>
            </div>
            <p>Reload Logos after restoring so open lesson sessions read the restored records.</p>
          </>
        )}
      </Panel>
      <Panel>
        <h2>Installed lesson collections</h2>
        {packs.length ? (
          <ul>
            {packs.map((pack) => (
              <li key={pack.id}>
                {pack.title} · version {pack.version}
              </li>
            ))}
          </ul>
        ) : (
          <p>No separately installed collections yet.</p>
        )}
        <p>
          Install a validated collection with <code>logos pack install collection.json</code>, then
          refresh Logos. New data lessons do not need an application rebuild.
        </p>
      </Panel>
    </div>
  );
}
