/** Old review links open the corresponding shipped lesson, never a second product UI. */
export function studyDestination(search: string) {
  const params = new URLSearchParams(search),
    study = params.get('study') ?? 'product';
  const next: Record<string, string> = {
    derivation: '/lesson/geometric-derivatives?part=derivation',
    sketch: '/lesson/geometric-derivatives?part=sketch',
    inverse: '/lesson/la-cross-products?part=inverse',
    assumptions: '/lesson/local-linearity?part=counterexamples',
    microscope: '/lesson/local-linearity?part=microscope',
    pendulum: '/lesson/pendulum-models',
    lenses: '/lesson/harmonic-waves',
  };
  const original: Record<string, string> = {
    product: '/lesson/combining-functions?part=product',
    spatial: '/lesson/la-cross-products?part=cross',
    surface: '/lesson/partial-derivatives',
  };
  const routes = params.get('collection') === 'next' ? next : original;
  return Object.hasOwn(routes, study) ? routes[study] : '/';
}
