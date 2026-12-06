import { useEffect, useRef, useState } from 'react';
import { MathText } from '../Math';
import './styles.css';
// One typesetter for the whole reading surface. KaTeX also renders inline math and the
// Symbols glossary, so sharing it here keeps a letter such as E identical everywhere it
// appears. Wide expressions scroll horizontally rather than wrapping; the hint below says so.
export function Equation({ tex }: { tex: string }) {
  const ref = useRef<HTMLDivElement>(null),
    [wide, setWide] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWide(node.scrollWidth > node.clientWidth + 2);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => observer.disconnect();
  }, [tex]);
  return (
    <>
      <div
        ref={ref}
        className="research-equation"
        tabIndex={0}
        role="region"
        aria-label="Equation"
        data-typesetter="katex"
      >
        <MathText tex={tex} display />
      </div>
      {wide && (
        <p className="research-scroll-hint">Scroll sideways to see the rest of this equation.</p>
      )}
    </>
  );
}
