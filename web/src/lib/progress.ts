import { ApiError, request } from './api';
import type { Draft, Lesson, Progress } from './types';
export type SavePhase = 'loading' | 'saved' | 'unsaved' | 'saving' | 'error' | 'conflict';
interface Snapshot {
  progress: Progress | null;
  phase: SavePhase;
  error: string | null;
}
type Transport = typeof request;

/** One writer per lesson per tab. Serialize writes; revisions protect other tabs. */
export class ProgressSession {
  private snapshot: Snapshot = { progress: null, phase: 'loading', error: null };
  private listeners = new Set<() => void>();
  private saved: Progress | null = null;
  private pending: Draft | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private running: Promise<boolean> | null = null;
  private loading: Promise<void> | null = null;
  constructor(
    readonly lesson: Lesson,
    private transport: Transport = request,
  ) {}
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  getSnapshot = () => this.snapshot;
  private emit(snapshot: Snapshot) {
    this.snapshot = snapshot;
    this.listeners.forEach((listener) => listener());
  }
  load = (): Promise<void> => {
    if (this.snapshot.phase !== 'loading') return Promise.resolve();
    if (!this.loading) this.loading = this.fetchSaved();
    return this.loading;
  };
  private async fetchSaved() {
    try {
      this.saved = await this.transport<Progress | null>(`/api/progress/${this.lesson.id}`);
      this.emit({ progress: this.saved, phase: 'saved', error: null });
    } catch (error) {
      this.emit({ ...this.snapshot, phase: 'error', error: String(error) });
    }
  }
  update(patch: Partial<Draft>) {
    if (this.snapshot.phase === 'loading' || !this.loading) return;
    const current = this.snapshot.progress;
    const base: Draft = current
      ? {
          lesson_version: current.lesson_version,
          checkpoint_version: current.checkpoint_version,
          state: current.state,
          status: current.status,
          location: current.location,
          notes: current.notes,
        }
      : {
          lesson_version: this.lesson.version,
          checkpoint_version: this.lesson.checkpoint_version,
          state: {},
          status: 'in_progress',
          location: 'Ready to explore',
          notes: '',
        };
    // Additional visual activities share a lesson with its original checkpoint schema.
    // A renderer replacing its own state must not erase the other activities.
    const state =
      patch.state && base.state.learning !== undefined && patch.state.learning === undefined
        ? { ...patch.state, learning: base.state.learning }
        : patch.state;
    this.pending = { ...base, ...patch, ...(state ? { state } : {}) };
    const progress: Progress = {
      ...this.pending,
      lesson_id: this.lesson.id,
      revision: this.saved?.revision ?? 0,
      updated_at: Date.now(),
    };
    const blocked = this.snapshot.phase === 'conflict';
    this.emit({
      progress,
      phase: blocked ? 'conflict' : 'unsaved',
      error: blocked ? this.snapshot.error : null,
    });
    clearTimeout(this.timer);
    if (!blocked)
      this.timer = setTimeout(() => {
        void this.flush();
      }, 450);
  }
  flush = async (): Promise<boolean> => {
    clearTimeout(this.timer);
    if (this.running) return this.running;
    if (this.snapshot.phase === 'conflict') return false;
    this.running = this.writePending();
    try {
      return await this.running;
    } finally {
      this.running = null;
    }
  };
  private async writePending(): Promise<boolean> {
    let retriedRevision = false;
    while (this.pending) {
      const outgoing = this.pending;
      this.pending = null;
      this.emit({ ...this.snapshot, phase: 'saving', error: null });
      try {
        this.saved = await this.transport<Progress>(`/api/progress/${this.lesson.id}`, {
          method: 'PUT',
          body: JSON.stringify({ ...outgoing, expected_revision: this.saved?.revision ?? 0 }),
        });
        this.emit({
          progress: this.pending ? this.snapshot.progress : this.saved,
          phase: this.pending ? 'unsaved' : 'saved',
          error: null,
        });
      } catch (error) {
        this.pending ??= outgoing;
        // Rebase a checkpoint-only edit over a reflection saved in another tab.
        // A mounted experiment can carry stale state, so never rebase over remote experiment edits.
        if (error instanceof ApiError && error.status === 409 && this.saved && !retriedRevision) {
          const base = this.saved;
          const remote = await this.transport<Progress | null>(
            `/api/progress/${this.lesson.id}`,
          ).catch(() => null);
          const draft = this.pending;
          if (
            remote &&
            remote.lesson_version === base.lesson_version &&
            remote.checkpoint_version === base.checkpoint_version &&
            remote.location === base.location &&
            remote.status === base.status &&
            JSON.stringify(remote.state) === JSON.stringify(base.state) &&
            (draft.notes === base.notes || draft.notes === remote.notes)
          ) {
            this.saved = remote;
            this.pending = { ...draft, notes: remote.notes };
            this.emit({
              progress: {
                ...this.snapshot.progress!,
                notes: remote.notes,
                revision: remote.revision,
              },
              phase: 'unsaved',
              error: null,
            });
            retriedRevision = true;
            continue;
          }
        }
        this.emit({
          ...this.snapshot,
          phase: error instanceof ApiError && error.status === 409 ? 'conflict' : 'error',
          error: error instanceof Error ? error.message : String(error),
        });
        return false;
      }
    }
    return true;
  }
  /** Explicit action: replace this tab's draft with the saved checkpoint. */
  reload = async () => {
    clearTimeout(this.timer);
    if (this.running) await this.running;
    this.pending = null;
    this.emit({ ...this.snapshot, phase: 'loading', error: null });
    this.loading = this.fetchSaved();
    await this.loading;
  };
  hasPending = () => !!this.pending || !!this.running;
}
const sessions = new Map<string, ProgressSession>();
export function sessionFor(lesson: Lesson) {
  const key = `${lesson.id}:${lesson.version}:${lesson.checkpoint_version}`;
  let session = sessions.get(key);
  if (!session) {
    session = new ProgressSession(lesson);
    sessions.set(key, session);
  }
  return session;
}
export async function prepareDataOperation() {
  await flushAll();
  if ([...sessions.values()].some((session) => session.hasPending()))
    throw new Error(
      'Save pending changes or resolve a save conflict before backing up or restoring.',
    );
}
export function clearSavedSessions() {
  for (const [key, session] of sessions) if (!session.hasPending()) sessions.delete(key);
}
export function hasUnsavedLessonWork() {
  return [...sessions.values()].some((session) => session.hasPending());
}
export async function flushAll() {
  await Promise.all([...sessions.values()].map((session) => session.flush()));
}
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', (event) => {
    if ([...sessions.values()].some((session) => session.hasPending())) event.preventDefault();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void flushAll();
  });
}
