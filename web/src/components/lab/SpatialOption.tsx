import { lazy, Suspense, useState } from 'react';
import type { Vec2 } from './reflections';
const Spatial = lazy(() => import('./Reflection3D'));
export function SpatialOption({ input, tip, reverse }: { input: Vec2; tip: Vec2; reverse: Vec2 }) {
  const [status, setStatus] = useState<'closed' | 'ready' | 'unavailable'>('closed');
  return (
    <details
      className="rs-spatial"
      onToggle={(event) => {
        if (!event.currentTarget.open) {
          setStatus('closed');
          return;
        }
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) {
          setStatus('unavailable');
          return;
        }
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        setStatus('ready');
      }}
    >
      <summary>Optional 3D view of the selected result</summary>
      {status === 'ready' && (
        <Suspense fallback={<p>Loading the spatial view…</p>}>
          <Spatial input={input} tip={tip} reverse={reverse} compare />
        </Suspense>
      )}
      {status === 'unavailable' && (
        <p>
          3D rendering is unavailable in this browser. The two pictures above contain the complete
          calculation.
        </p>
      )}
    </details>
  );
}
