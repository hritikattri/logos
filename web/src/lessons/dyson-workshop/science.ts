// Wavelength in micrometres and temperature in kelvins. hc/k ≈ 14388 µm K.
export function thermal(wavelength: number, temperature: number, power: 3 | 5) {
  return wavelength ** -power / Math.expm1(14388 / (wavelength * temperature));
}
export const massColumn = (radiusAU: number) => 1.9e27 / (4 * Math.PI * (radiusAU * 1.5e11) ** 2);
export const radiatorArea = (temperature: number, power: number) =>
  power / (5.67e-8 * temperature ** 4);
export const coverage = (offset: number, width: number) => (width + Math.min(width, offset)) / 100;
export const pipeline = [
  ['Nearby stars in the three catalogues', 5000000, 'Rounded starting sample within 300 parsecs.'],
  [
    'Detected in both long-wave bands',
    320000,
    'Rounded count. Fainter objects can disappear below the detection threshold.',
  ],
  [
    'Matches the model',
    11243,
    'Reject large discrepancies between measured colours and model colours.',
  ],
  ['Image passes cloud screening', 5732, 'Glowing interstellar clouds can mimic warm sources.'],
  ['Quality checks', 5137, 'Exclude unreliable positions, variable stars and extended sources.'],
  [
    'Clearer signals in both bands',
    368,
    'Require signal above 3.5 times the estimated noise in W3 and W4.',
  ],
  [
    'Visual inspection',
    7,
    'Look for blends and irregular shapes. The seven survivors merit follow-up.',
  ],
] as const;
// AllWISE J233532.45-000424.7. Source magnitudes and their catalogue uncertainties.
// Zero-magnitude flux densities (Jy), AllWISE Explanatory Supplement IV.4.h.
export const bands = [
  [3.4, 12.954, 0.024, 309.54],
  [4.6, 12.835, 0.026, 171.787],
  [12, 11.508, 0.218, 31.674],
  [22, 8.273, 0.31, 8.363],
].map(([wave, mag, error, zero]) => {
  const flux = 1000 * zero * 10 ** (-0.4 * mag);
  return { wave, mag, error, zero, flux, sigma: flux * Math.log(10) * 0.4 * error };
});
export function fluxModel(wave: number, T: number) {
  const star = (w: number) => (bands[0].flux * thermal(w, 3480, 3)) / thermal(3.4, 3480, 3);
  return star(wave) + ((bands[3].flux - star(22)) * thermal(wave, T, 3)) / thermal(22, T, 3);
}
