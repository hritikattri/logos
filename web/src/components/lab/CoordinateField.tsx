import { useEffect, useRef, useState } from 'react';

export function CoordinateField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const format = (n: number) => Number(n.toFixed(2)).toString();
  const [draft, setDraft] = useState(() => format(value));
  const editing = useRef(false);
  useEffect(() => {
    if (!editing.current) setDraft(format(value));
  }, [value]);
  return (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        type="number"
        min={-2}
        max={2}
        step={0.1}
        value={draft}
        onFocus={() => {
          editing.current = true;
        }}
        onChange={(e) => {
          const text = e.target.value;
          setDraft(text);
          // A blank or an unfinished minus sign is an edit, not a new zero coordinate.
          if (text.trim() && Number.isFinite(Number(text)))
            onChange(Math.max(-2, Math.min(2, Number(text))));
        }}
        onBlur={() => {
          editing.current = false;
          setDraft(format(value));
        }}
      />
    </label>
  );
}
