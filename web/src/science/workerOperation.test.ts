import { expect, it, vi } from 'vitest';
import { createWorkerOperation } from './workerOperation';
it('reuses the worker, computes only the newest queued input and suppresses stale results', () => {
  const worker = {
    postMessage: vi.fn(),
    terminate: vi.fn(),
    onmessage: null as ((v: { data: number }) => void) | null,
  };
  const publish = vi.fn();
  const runner = createWorkerOperation(
    () => worker as unknown as Worker,
    (n: number) => n * 2,
    publish,
  );
  runner.send(1);
  runner.send(2);
  runner.send(3);
  worker.onmessage!({ data: 2 });
  expect(worker.postMessage.mock.calls).toEqual([[1], [3]]);
  expect(publish).not.toHaveBeenCalled();
  worker.onmessage!({ data: 6 });
  expect(publish).toHaveBeenCalledWith(3, 6);
  runner.dispose();
  expect(worker.terminate).toHaveBeenCalled();
});
it('recovers the newest input when worker execution fails', () => {
  const worker = {
    postMessage: vi.fn(),
    terminate: vi.fn(),
    onerror: null as ((v: { preventDefault: () => void }) => void) | null,
  };
  const publish = vi.fn();
  const runner = createWorkerOperation(
    () => worker as unknown as Worker,
    (n: number) => n * 2,
    publish,
  );
  runner.send(1);
  runner.send(2);
  worker.onerror!({ preventDefault() {} });
  runner.send(5);
  expect(publish.mock.calls).toEqual([
    [2, 4],
    [5, 10],
  ]);
});
