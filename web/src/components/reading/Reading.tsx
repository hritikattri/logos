import { createContext, useContext } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { MathText } from '../Math';
import { Equation } from './Equation';
export { Equation } from './Equation';
export type ReadingPart = 'introduction' | 'before' | 'after' | 'conclusion';
const Part = createContext<ReadingPart>('introduction');
export function Reading({ Document, part }: { Document: ComponentType; part: ReadingPart }) {
  return (
    <Part.Provider value={part}>
      <Document />
    </Part.Provider>
  );
}
export function Section({ name, children }: { name: ReadingPart; children: ReactNode }) {
  return useContext(Part) === name ? <>{children}</> : null;
}
export function Explanation({ children }: { children: ReactNode }) {
  return <section className="research-explanation">{children}</section>;
}
export function WorkedExample({ children }: { children: ReactNode }) {
  return <section className="research-worked-example">{children}</section>;
}
export function Symbols({
  items,
}: {
  items: { symbol: string; meaning: string; units?: string }[];
}) {
  return (
    <dl className="research-symbols">
      {items.map((s) => (
        <div key={s.symbol}>
          <dt>
            <MathText tex={s.symbol} />
          </dt>
          <dd>
            {s.meaning}
            {/* Units are what tell a reader whether a quantity is a length, a rate or a
                pure number. Leaving them out is the most common way a symbol list looks
                complete while still being unusable. */}
            {s.units && <span className="research-symbol-units">{s.units}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function MoreMath({ tex, children }: { tex: string; children: ReactNode }) {
  return (
    <details className="research-math-detail">
      <summary>More mathematical detail</summary>
      {children}
      <Equation tex={tex} />
    </details>
  );
}
