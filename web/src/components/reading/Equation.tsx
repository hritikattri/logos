import { useEffect, useId, useRef, useState } from 'react';
import { MathText } from '../Math';
import './styles.css';
export function Equation({ tex }: { tex: string }) {
  const prefix = 'logos-' + useId().replace(/[^\w-]/g, '');
  const ref = useRef<HTMLDivElement>(null),
    [markup, setMarkup] = useState(''),
    [wide, setWide] = useState(false);
  const engine =
    typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('typesetter') === 'katex'
      ? 'katex'
      : 'mathjax';
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    setMarkup('');
    let live = true;
    let timer: ReturnType<typeof setTimeout>;
    const measure = () => {
      if (!live) return;
      setWide(node.scrollWidth > node.clientWidth + 2);
      if (engine === 'mathjax') {
        clearTimeout(timer);
        timer = setTimeout(() => {
          void import('../../lib/typesetting/mathjax')
            .then(({ renderMathJax }) => {
              if (live) {
                setMarkup(
                  renderMathJax(
                    tex,
                    node.clientWidth,
                    parseFloat(getComputedStyle(node).fontSize),
                  ).replace(/MJX-/g, `${prefix}-MJX-`),
                );
                requestAnimationFrame(() => {
                  if (live) setWide(node.scrollWidth > node.clientWidth + 2);
                });
              }
            })
            .catch(() => {
              // The already-rendered KaTeX equation remains readable if the optional engine fails.
              if (live) setMarkup('');
            });
        }, 70);
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => {
      live = false;
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [tex, engine, prefix]);
  return (
    <>
      <div
        ref={ref}
        className="research-equation"
        tabIndex={0}
        role="region"
        aria-label="Equation"
        data-typesetter={markup && engine === 'mathjax' ? 'mathjax' : 'katex'}
      >
        {markup && engine === 'mathjax' ? (
          <div className="mathjax-output" dangerouslySetInnerHTML={{ __html: markup }} />
        ) : (
          <MathText tex={tex} display />
        )}
      </div>
      {wide && (
        <p className="research-scroll-hint">Scroll sideways to see the rest of this equation.</p>
      )}
    </>
  );
}
