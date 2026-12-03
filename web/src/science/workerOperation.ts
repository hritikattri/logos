// One running request and one replaceable pending request keep dragging responsive,
// even when the solver takes longer than the interval between pointer events.
export function createWorkerOperation<I, O>(
  start: () => Worker,
  local: (input: I) => O,
  publish: (input: I, output: O) => void,
) {
  let worker: Worker | undefined;
  let running: { input: I } | undefined, pending: { input: I } | undefined;
  function release() {
    if (!worker) return;
    worker.onmessage = null;
    worker.onerror = null;
    worker.onmessageerror = null;
    worker.terminate();
    worker = undefined;
  }
  function fail() {
    const latest = pending ?? running;
    release();
    pending = undefined;
    running = undefined;
    if (latest) publish(latest.input, local(latest.input));
  }
  function send(input: I) {
    if (!worker) {
      publish(input, local(input));
      return;
    }
    if (running) {
      pending = { input };
      return;
    }
    running = { input };
    try {
      worker.postMessage(input);
    } catch {
      fail();
    }
  }
  try {
    worker = start();
    worker.onmessage = (event: MessageEvent<O>) => {
      const done = running;
      running = undefined;
      if (pending) {
        const next = pending;
        pending = undefined;
        send(next.input);
      } else if (done) publish(done.input, event.data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      fail();
    };
    worker.onmessageerror = fail;
  } catch {
    release();
  }
  return { send, dispose: release };
}
