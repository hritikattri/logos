import url from './orbit.wasm?url';
import { orbitSamples } from './orbit';
import { convert } from './units';
let kernel: Promise<WebAssembly.Instance | null> | undefined;
self.onmessage = async ({ data }: MessageEvent<{ speed: number; angle: number }>) => {
  kernel ??= fetch(url)
    .then((r) => r.arrayBuffer())
    .then((b) => WebAssembly.instantiate(b))
    .then((r) => r.instance)
    .catch(() => null);
  const instance = await kernel;
  if (!instance) {
    self.postMessage({ backend: 'javascript', points: orbitSamples(data.speed, data.angle) });
    return;
  }
  const { sample, positions, memory } = instance.exports as {
    sample: (vx: number, vy: number) => number;
    positions: () => number;
    memory: WebAssembly.Memory;
  };
  const theta = convert(data.angle, 'deg', 'rad');
  const count = sample(-data.speed * Math.sin(theta), data.speed * Math.cos(theta));
  const coords = new Float64Array(memory.buffer, positions(), count * 2);
  self.postMessage({
    backend: 'wasm',
    points: Array.from({ length: count }, (_, i) => ({ x: coords[2 * i], y: coords[2 * i + 1] })),
  });
};
