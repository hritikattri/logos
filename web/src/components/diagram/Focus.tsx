import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
const Context = createContext<{
  selected: string | null;
  select: (id: string | null) => void;
} | null>(null);
export function DiagramFocus({ children }: { children: ReactNode }) {
  const [selected, select] = useState<string | null>(null);
  return <Context.Provider value={{ selected, select }}>{children}</Context.Provider>;
}
export function useDiagramFocus() {
  const focus = useContext(Context);
  if (!focus) throw new Error('Object selection requires DiagramFocus');
  return focus;
}
export function DiagramObject({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  const { selected, select } = useDiagramFocus();
  return (
    <g
      className="diagram-object"
      data-object-id={id}
      data-muted={selected !== null && selected !== id}
      data-selected={selected === id}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected === id}
      onClick={() => select(id)}
      onKeyDown={(event) => {
        if (['Enter', ' '].includes(event.key)) {
          event.preventDefault();
          select(id);
        }
      }}
    >
      {children}
    </g>
  );
}
export function ObjectToken({ id, children }: { id: string; children: ReactNode }) {
  const { selected, select } = useDiagramFocus();
  return (
    <button
      className="diagram-token"
      data-object-id={id}
      aria-pressed={selected === id}
      onClick={() => select(id)}
    >
      {children}
    </button>
  );
}
