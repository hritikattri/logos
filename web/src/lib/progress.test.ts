import { describe, expect, it, vi } from 'vitest';
import type { Lesson, Progress } from './types';
import { ApiError, request } from './api';
import { ProgressSession } from './progress';
const lesson = { id: 'test', version: 1, checkpoint_version: 1 } as Lesson;
function response(body: string, revision: number): Progress {
  const { expected_revision: _, ...draft } = JSON.parse(body);
  return { ...draft, lesson_id: 'test', revision, updated_at: 1 };
}
describe('checkpoint saving', () => {
  it('keeps new activities, earlier checkpoints, and reflections when switching renderers', async () => {
    const transport = vi.fn(async (_path: string, init?: RequestInit) =>
      init ? response(String(init.body), 1) : null,
    ) as typeof request;
    const session = new ProgressSession(lesson, transport);
    await session.load();
    session.update({
      notes: 'Keep this explanation',
      state: {
        active: 'cube',
        parts: { cube: { x: 2 } },
        learning: {
          version: 1,
          active: 'microscope',
          tools: { microscope: { depth: 3 } },
          frames: { 'reading:start': 2, cross: 8 },
        },
      },
    });
    session.update({ state: { active: 'root', parts: { cube: { x: 2 }, root: { x: 4 } } } });
    expect(session.getSnapshot().progress?.state).toMatchObject({
      active: 'root',
      parts: { cube: { x: 2 } },
      learning: { tools: { microscope: { depth: 3 } }, frames: { 'reading:start': 2, cross: 8 } },
    });
    expect(session.getSnapshot().progress?.notes).toBe('Keep this explanation');
    await session.flush();
  });
  it('serializes overlapping changes and keeps notes when updating the experiment', async () => {
    let finish: (value: Progress) => void = () => {};
    const writes: string[] = [];
    const transport = vi.fn(async (_path: string, init?: RequestInit) => {
      if (!init) return null;
      writes.push(String(init.body));
      if (writes.length === 1)
        return new Promise<Progress>((resolve) => {
          finish = resolve;
        });
      return response(String(init.body), writes.length);
    }) as typeof request;
    const session = new ProgressSession(lesson, transport);
    await session.load();
    session.update({ notes: 'A corner has area, too.' });
    const save = session.flush();
    session.update({ state: { part: 'cube' } });
    finish(response(writes[0], 1));
    expect(await save).toBe(true);
    expect(writes).toHaveLength(2);
    expect(JSON.parse(writes[1])).toMatchObject({
      notes: 'A corner has area, too.',
      state: { part: 'cube' },
      expected_revision: 1,
    });
    expect(Object.keys(JSON.parse(writes[1]))).not.toContain('lesson_id');
    expect(session.getSnapshot()).toMatchObject({ phase: 'saved', progress: { revision: 2 } });
  });
  it('keeps a failed draft and retries without losing new edits', async () => {
    let fail = true;
    const transport = vi.fn(async (_path: string, init?: RequestInit) => {
      if (!init) return null;
      if (fail) throw new Error('Network unavailable');
      return response(String(init.body), 1);
    }) as typeof request;
    const session = new ProgressSession(lesson, transport);
    await session.load();
    session.update({ notes: 'Keep this thought' });
    expect(await session.flush()).toBe(false);
    expect(session.getSnapshot()).toMatchObject({
      phase: 'error',
      progress: { notes: 'Keep this thought' },
    });
    fail = false;
    expect(await session.flush()).toBe(true);
    expect(session.getSnapshot().progress?.notes).toBe('Keep this thought');
  });
  it('carries a concurrently saved reflection into a non-overlapping checkpoint write', async () => {
    const base: Progress = {
      lesson_id: 'test',
      lesson_version: 1,
      checkpoint_version: 1,
      state: {},
      location: 'start',
      status: 'in_progress',
      notes: 'before',
      revision: 1,
      updated_at: 1,
    };
    const remote = { ...base, notes: 'from the other tab', revision: 2 };
    let reads = 0;
    const transport = vi.fn(async (_path: string, init?: RequestInit) => {
      if (!init) return ++reads === 1 ? base : remote;
      const draft = JSON.parse(String(init.body));
      if (draft.expected_revision === 1) throw new ApiError(409, 'Updated elsewhere');
      expect(draft).toMatchObject({
        expected_revision: 2,
        notes: remote.notes,
        state: { frame: 3 },
      });
      return response(String(init.body), 3);
    }) as typeof request;
    const session = new ProgressSession(lesson, transport);
    await session.load();
    session.update({ state: { frame: 3 } });
    expect(await session.flush()).toBe(true);
    expect(session.getSnapshot().progress?.notes).toBe(remote.notes);
  });
  it('does not automatically overwrite work from another tab', async () => {
    const transport = vi.fn(async (_path: string, init?: RequestInit) => {
      if (!init) return null;
      throw new ApiError(409, 'Updated elsewhere');
    }) as typeof request;
    const session = new ProgressSession(lesson, transport);
    await session.load();
    session.update({ notes: 'Unsaved, but still visible' });
    await session.flush();
    expect(session.getSnapshot().phase).toBe('conflict');
    session.update({ notes: 'A newer local thought' });
    await session.flush();
    expect(transport).toHaveBeenCalledTimes(2);
    expect(session.getSnapshot().progress?.notes).toBe('A newer local thought');
  });
});
