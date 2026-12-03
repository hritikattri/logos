import { useEffect, useRef, useState } from 'react';
import { createWorkerOperation } from './workerOperation';
export function useWorkerOperation<I, O>(input: I, start: () => Worker, fallback: (input: I) => O) {
  const [result, setResult] = useState<{ input: I; output: O }>();
  const operation = useRef<ReturnType<typeof createWorkerOperation<I, O>> | null>(null);
  useEffect(() => {
    const active = createWorkerOperation(start, fallback, (input, output) =>
      setResult({ input, output }),
    );
    operation.current = active;
    return () => {
      active.dispose();
      operation.current = null;
    };
  }, [start, fallback]);
  useEffect(() => operation.current?.send(input), [input, start, fallback]);
  return result?.input === input ? result?.output : undefined;
}
