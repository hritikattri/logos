import { createContext, useCallback, useContext, useRef, useState } from 'react';
import type { ReactNode, SetStateAction } from 'react';
import type { ProgressSession } from '../../lib/progress';
import { restoreLearning } from './checkpoints';
import type { ToolId } from './checkpoints';
interface ToolContext {
  initial: Record<string, unknown>;
  change: (name: string, value: unknown) => void;
}
const Context = createContext<ToolContext | null>(null);
export function LearningProvider({
  id,
  session,
  children,
}: {
  id: ToolId;
  session: ProgressSession;
  children: ReactNode;
}) {
  const initial = useRef(
    restoreLearning(session.getSnapshot().progress?.state.learning).tools[id] ?? {},
  );
  const change = useCallback(
    (name: string, value: unknown) => {
      const current = session.getSnapshot().progress,
        learning = restoreLearning(current?.state.learning);
      learning.active = id;
      learning.tools[id] = { ...learning.tools[id], [name]: value };
      session.update({
        state: { ...current?.state, learning },
        location:
          [...session.lesson.outline, ...(session.lesson.activities ?? [])].find((p) => p.id === id)
            ?.title ?? 'Exploring the model',
      });
    },
    [id, session],
  );
  return (
    <Context.Provider value={{ initial: initial.current, change }}>{children}</Context.Provider>
  );
}
/** Checkpointed inputs; playing animations, hover, and temporary UI stay local. */
export function useLearningValue<T>(
  key: string,
  fallback: T | (() => T),
): [T, (next: SetStateAction<T>) => void] {
  const context = useContext(Context),
    [value, setValue] = useState<T>(() =>
      context?.initial[key] !== undefined
        ? (context.initial[key] as T)
        : typeof fallback === 'function'
          ? (fallback as () => T)()
          : fallback,
    ),
    latest = useRef(value);
  const commit = (update: SetStateAction<T>) => {
    const next = typeof update === 'function' ? (update as (v: T) => T)(latest.current) : update;
    latest.current = next;
    setValue(next);
    context?.change(key, next);
  };
  return [value, commit];
}
