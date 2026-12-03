import type { ReactNode } from 'react';
export function Calculation({
  label,
  value,
  formula,
  children,
  onOpen,
  selected = false,
}: {
  label: string;
  value: ReactNode;
  formula: ReactNode;
  children: ReactNode;
  onOpen?: (open: boolean) => void;
  selected?: boolean;
}) {
  return (
    <details
      className="lesson-calculation"
      data-selected={selected}
      onToggle={(e) => onOpen?.(e.currentTarget.open)}
    >
      <summary aria-label={`How is ${label.toLowerCase()} calculated?`}>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>Show calculation</small>
      </summary>
      <div className="lesson-calculation-body">
        <div className="lesson-calculation-formula">{formula}</div>
        <p>{children}</p>
      </div>
    </details>
  );
}
export function LiveExplanation({ children }: { children: ReactNode }) {
  return (
    <div className="lesson-live-explanation">
      <span>In this picture</span>
      <div>{children}</div>
    </div>
  );
}
