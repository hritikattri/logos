export function integrate(f: (x: number) => number, a: number, b: number, n = 400) {
  if (!Number.isSafeInteger(n) || n < 2 || n % 2 !== 0)
    throw new RangeError('Simpson quadrature requires an even number of intervals');
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}
