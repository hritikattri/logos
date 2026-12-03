// The model supplies its state and stepping rule. Sampling and termination are
// independent of the equations and of the way the trajectory will be drawn.
export function trajectory<S, P>(
  initial: S,
  step: (state: S) => S,
  sample: (state: S) => P,
  options: { steps: number; stride?: number; within?: (state: S) => boolean },
): P[] {
  const { steps, stride = 1, within } = options;
  if (
    !Number.isSafeInteger(steps) ||
    steps < 0 ||
    steps > 1_000_000 ||
    !Number.isSafeInteger(stride) ||
    stride < 1
  )
    throw new RangeError('Invalid trajectory sample budget');
  let state = initial;
  const samples: P[] = [];
  for (let i = 0; i < steps; i++) {
    if (within && !within(state)) break;
    if (i % stride === 0) samples.push(sample(state));
    if (i + 1 < steps) state = step(state);
  }
  return samples;
}
