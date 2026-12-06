import { equation } from '../../science/equation';
import reference from './reference-data.json';
import { convert } from '../../science/units';
import type { Values, Model, Control, Result } from '../../science/model';
export type { Values, Model, Control, Result } from '../../science/model';
export { restore } from '../../science/model';
export { orbitSamples } from '../../science/orbit';
const c = (
  key: string,
  label: string,
  min: number,
  max: number,
  step: number,
  initial: number,
): Control => ({ key, label, min, max, step, initial });
const r = (
  label: string,
  law: string,
  tex: string,
  value: number,
  unit: string,
  calculation: string,
): Result => ({
  label,
  law,
  value,
  unit,
  calculation,
  tex,
});
const lightMetresPerSecond = 299792458;
export const AU = convert(1, 'au', 'km'),
  C = lightMetresPerSecond / 1000,
  YEAR = convert(1, 'julianYear', 's'),
  LY = (lightMetresPerSecond * YEAR) / 1000;
const rulers = {
  km: 1,
  'million km': 1e6,
  'billion km': 1e9,
  AU,
  ly: LY,
};
const digits = (n: number) => n.toLocaleString('en-US', { maximumSignificantDigits: 15 });
export const targets = reference.distances.map((entry) => {
  if (!Object.hasOwn(rulers, entry.unit)) throw new Error('Unknown distance unit: ' + entry.unit);
  const factor = rulers[entry.unit as keyof typeof rulers];
  const km = entry.value * factor;
  const year = '365.25 days × 24 hours/day × 3,600 seconds/hour = 31,557,600 seconds';
  const working =
    entry.unit === 'ly'
      ? `A Julian year lasts ${year}. Light travels ${digits(C)} km each second, so one light-year is ${digits(C)} × ${digits(YEAR)} = ${digits(LY)} km.`
      : entry.unit === 'AU'
        ? `One AU, the fixed Earth–Sun ruler, is ${digits(AU)} km.`
        : '';
  const conversion =
    entry.unit === 'ly'
      ? `${digits(entry.value)} × ${digits(factor)} ≈ ${(km / 1e12).toFixed(2)} trillion km. The starting distance is rounded, so about ${Number((km / 1e12).toPrecision(2))} trillion km is as precise as the input supports.`
      : factor === 1
        ? ''
        : `${digits(entry.value)} × ${digits(factor)} = ${digits(km)} km.`;
  return {
    ...entry,
    km,
    factor,
    working: [entry.origin, working, conversion].filter(Boolean).join(' '),
  };
});
const distance: Model = {
  title: 'Distance and time',
  context:
    'Choose a distance from the reference ladder. Mars, Jupiter and the historical Voyager reading refer to distance from the Sun, not current separation from Earth. Speed is prescribed, independent of any engine.',
  controls: [
    {
      ...c('target', 'Distance reference', 0, targets.length - 1, 1, 0),
      choices: targets.map((t) => t.name),
    },
    {
      ...c('unit', 'Distance unit', 0, 2, 1, 0),
      choices: ['Astronomical units', 'Kilometres', 'Light-years'],
    },
    c('beta', 'Speed as a fraction of light speed', 0.00001, 0.95, 0.00001, 0.1),
  ],
  calculate: (v) => {
    const d = targets[v.target].km,
      speed = v.beta * C,
      seconds = d / C,
      t = d / speed / YEAR;
    const [secondsPerUnit, timeUnit] =
      seconds < 60
        ? ([1, 'seconds'] as const)
        : seconds < 3600
          ? ([60, 'minutes'] as const)
          : seconds < YEAR
            ? ([86400, 'days'] as const)
            : ([YEAR, 'years'] as const);
    const clockFactor = Math.sqrt(1 - v.beta ** 2);
    const target = targets[v.target];
    const divisor = v.unit === 1 ? 1 : v.unit === 2 ? LY : AU;
    const numerator =
      target.factor === 1
        ? equation`${target.value}`
        : equation`${target.value}\cdot${target.factor}`;
    const stellar = target.unit === 'ly';
    const sameUnit = divisor === target.factor;
    return [
      r(
        'Distance',
        String.raw`\text{ruler count}=\frac{\text{distance in km}}{\text{km per ruler}}`,
        sameUnit
          ? equation`${target.value}`
          : divisor === 1
            ? numerator
            : String.raw`\frac{${numerator}}{${equation`${divisor}`}}`,
        d / divisor,
        v.unit === 1 ? 'km' : v.unit === 2 ? 'ly' : 'AU',
        target.working +
          ' ' +
          (sameUnit
            ? 'The selected ruler is the original unit.'
            : v.unit === 1
              ? 'Read the distance in kilometres.'
              : v.unit === 2
                ? 'One light-year is light speed in vacuum (299,792.458 km/s) times the seconds in a Julian year (365.25 × 24 × 60 × 60). That gives 9,460,730,472,580.8 km per light-year. Divide by that length to count light-years.'
                : 'One astronomical unit (AU) is a ruler about as long as the Earth–Sun distance. In 2012 the International Astronomical Union fixed it at exactly 149,597,870.7 km. Divide to find how many of those rulers span this gap.'),
      ),
      r(
        'Light travel time',
        String.raw`\text{signal time}=\frac{\text{distance}}{\text{light speed}}`,
        stellar
          ? equation`\frac{${target.value}\,\mathrm{ly}}{1\,\mathrm{ly/yr}}`
          : secondsPerUnit === 1
            ? equation`\frac{${d}}{${C}}`
            : equation`\frac{${d}}{${C}\cdot${secondsPerUnit}}`,
        seconds / secondsPerUnit,
        timeUnit,
        stellar
          ? 'A light-year is the distance light covers in one Julian year. At one light-year per year, the number of years equals the distance in light-years.'
          : `Radio and light cross a vacuum at the same speed. The SI metre is defined using that speed, exactly 299,792.458 km/s. Use the ${digits(d)} km found in Distance above. Divide it by ${C} km/s to get ${Number(seconds.toPrecision(7))} seconds.` +
              (secondsPerUnit === 1
                ? ' This is the delay in one direction.'
                : ` Divide by ${secondsPerUnit.toLocaleString('en-US')} to express the delay in ${timeUnit}.`),
      ),
      r(
        'Earth-frame cruise time',
        String.raw`\text{cruise time}=\frac{\text{distance}}{\text{cruise speed}}`,
        stellar
          ? equation`\frac{${target.value}}{${v.beta}}`
          : equation`\frac{${d}}{${speed}\cdot ${YEAR}}`,
        t,
        'years',
        stellar
          ? `Light covers one light-year per year. Your speed setting of ${v.beta} times light speed therefore covers ${v.beta} light-years per year. Divide ${target.value} light-years by that rate.`
          : `Cruise speed is ${v.beta} × ${C} = ${Number(speed.toPrecision(8))} km/s. Divide the distance by this speed, then divide by the seconds in one Julian year (365.25 days × 24 hours × 3,600 seconds = 31,557,600 seconds).`,
      ),
      r(
        'Onboard cruise time',
        String.raw`\tau=t\sqrt{1-(v/c)^2}`,
        equation`${t}\sqrt{1-${v.beta}^{2}}`,
        t * clockFactor,
        'years',
        [
          'Imagine timing the flight with a pulse of light bouncing between two mirrors across the cabin. The crew sees the pulse cross straight up. From Earth it follows a longer diagonal because the ship moves sideways during the crossing. Both observers measure the same light speed, so the Earth-frame clock records more time per crossing.',
          'Call the Earth-frame time t, the crew’s time τ, the ship’s speed v and light speed c. The diagonal is ct, the sideways leg is vt and the mirror spacing is cτ. Pythagoras gives (ct)² = (vt)² + (cτ)². Solving for τ gives the rule above. At constant speed the same ratio holds for every tick of the trip.',
          `Your speed setting gives v/c = ${v.beta}. The onboard clock accumulates √(1 − ${v.beta}²) ≈ ${Number(clockFactor.toPrecision(6))} years for each Earth-frame year. Multiply the Earth-frame trip time above by this factor.`,
        ].join('\n\n'),
      ),
    ];
  },
  observation: (v) =>
    `${targets[v.target].name}: these are constant-speed travel times. No acceleration, braking, planetary motion or engine capability is assumed.`,
};
const orbit: Model = {
  title: 'An orbit in a central gravitational field',
  context:
    'Start at radius 1 in normalized units; the central mass fixes circular speed as 1. Change the initial speed and angle from the tangent. This is a point-mass model, not a trajectory for a real vehicle.',
  controls: [
    c('speed', 'Speed / circular speed', 0.4, 1.55, 0.01, 1.12),
    c('angle', 'Angle from tangent · degrees', -45, 45, 1, 0),
  ],
  calculate: (v) => {
    const e = v.speed ** 2 / 2 - 1,
      h = v.speed * Math.cos(convert(v.angle, 'deg', 'rad')),
      ecc = Math.sqrt(Math.max(0, 1 + 2 * e * h * h));
    return [
      r(
        'Specific energy',
        String.raw`\text{energy per mass}=v^2/2-GM/r`,
        equation`\frac{${v.speed}^{2}}{2}-1`,
        e,
        'normalized',
        'Energy per kilogram has two parts. Motion contributes speed squared divided by two. Gravity contributes −GM/r, where GM measures the central body’s pull. Choosing the starting radius and circular speed as our units makes GM/r equal to 1 here.',
      ),
      r(
        'Angular momentum',
        String.raw`\text{angular momentum per mass}=r v\cos\theta`,
        equation`${v.speed}\cos(${v.angle}^{\circ})`,
        h,
        'normalized',
        'Here r is starting radius, v is speed and θ is the angle from the tangent. At unit starting radius, multiply speed by the cosine of the angle from the tangent. Set the calculator to degrees.',
      ),
      r(
        'Eccentricity',
        String.raw`e=\sqrt{1+2\varepsilon h^2}`,
        equation`\sqrt{1+2\cdot${e}\cdot${h}^{2}}`,
        ecc,
        '',
        'Use the specific energy and angular momentum above. Here ε is energy per unit mass, h is angular momentum per unit mass, and e describes the shape. The chosen units give GM = 1. Square the angular momentum, multiply by twice the energy, add one and take the square root.',
      ),
    ];
  },
  observation: (v) =>
    v.speed < Math.sqrt(2)
      ? 'Negative total energy gives a bound ellipse. The speed and angle determine its shape.'
      : 'Nonnegative total energy permits an unbound path in this ideal model.',
};
// Time since periapsis follows mean anomaly; equal angle increments take unequal times.
export function transferTargetAngle(outer: number, phase: number) {
  const a = (1 + outer) / 2,
    e = (outer - 1) / (outer + 1),
    f = phase * Math.PI;
  const eccentric =
    2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(f / 2), Math.sqrt(1 + e) * Math.cos(f / 2));
  const mean = eccentric - e * Math.sin(eccentric);
  return Math.PI - (Math.PI - mean) * (a / outer) ** 1.5;
}
const transfer: Model = {
  title: 'Two circular orbits',
  context:
    'A simplified transfer ellipse touches an inner orbit at radius 1 AU and an outer orbit at radius R. Both orbit the Sun; the blue target starts at the position that brings it to the far end of the transfer when the probe arrives.',
  controls: [
    c('outer', 'Outer orbital radius · AU', 1.1, 5.2, 0.1, 1.5),
    c('phase', 'Position along transfer · departure 0 to arrival 1', 0, 1, 0.01, 0.45),
  ],
  calculate: (v) => {
    const a = (1 + v.outer) / 2;
    return [
      r(
        'Transfer semi-major axis',
        String.raw`\text{semi-major axis}=\frac{\text{inner radius}+\text{outer radius}}{2}`,
        equation`\frac{1+${v.outer}}{2}`,
        a,
        'AU',
        'The two Sun-to-endpoint distances make up the full length of the ellipse. Add the chosen inner radius (1 AU) and the outer radius, then halve that length.',
      ),
      r(
        'Transfer half-period',
        String.raw`\text{flight time}=\tfrac12(\text{semi-major axis in AU})^{3/2}\,\mathrm{yr}`,
        equation`\frac{1}{2}\cdot${a}^{3/2}`,
        0.5 * a ** 1.5,
        'years',
        'Kepler’s third law ties orbit size to time. Around the Sun, using AU and years gives period ≈ (semi-major axis)^(3/2). The probe covers half an ellipse, so halve that period.',
      ),
      r(
        'Outer orbital period',
        String.raw`\text{period}=(\text{radius in AU})^{3/2}\,\mathrm{yr}`,
        equation`${v.outer}^{3/2}`,
        v.outer ** 1.5,
        'years',
        'For a circular orbit the semi-major axis equals its radius. Apply the same period law to the outer planet for one full lap.',
      ),
    ];
  },
  observation: (v) =>
    `The transfer ellipse connects two radii. Its half-period is ${(0.5 * ((1 + v.outer) / 2) ** 1.5).toFixed(2)} years; the destination moves during this interval.`,
};
const mass: Model = {
  title: 'A conventional spacecraft mass ledger',
  context:
    'Use a small textbook science spacecraft. Dry mass includes structure and payload. This ideal equation assumes constant exhaust speed, no gravity or drag, and one uninterrupted sequence of mass ejection.',
  controls: [
    c('dry', 'Dry mass · kg', 100, 1000, 10, 300),
    c('fuel', 'Propellant · kg', 0, 1500, 10, 300),
    c('exhaust', 'Effective exhaust speed · km/s', 2, 5, 0.1, 3),
  ],
  calculate: (v) => [
    r(
      'Initial mass',
      String.raw`\text{initial mass}=\text{dry mass}+\text{propellant mass}`,
      equation`${v.dry}+${v.fuel}`,
      v.dry + v.fuel,
      'kg',
      'Dry mass + propellant',
    ),
    r(
      'Mass ratio',
      String.raw`\text{mass ratio}=\frac{\text{initial mass}}{\text{final mass}}`,
      equation`\frac{${v.dry}+${v.fuel}}{${v.dry}}`,
      (v.dry + v.fuel) / v.dry,
      '',
      'Initial / final mass',
    ),
    r(
      'Ideal change in speed',
      String.raw`\text{speed change}=\text{exhaust speed}\times\ln(\text{mass ratio})`,
      equation`${v.exhaust}\ln\!\left(\frac{${v.dry + v.fuel}}{${v.dry}}\right)`,
      v.exhaust * Math.log1p(v.fuel / v.dry),
      'km/s',
      'Divide initial mass by dry mass to get the mass ratio above. Use the ln key for its natural logarithm, then multiply by the selected exhaust speed.',
    ),
  ],
  observation: (v) =>
    `The propellant accounts for ${((100 * v.fuel) / (v.dry + v.fuel)).toFixed(1)}% of starting mass. The speed increment is logarithmic in mass ratio, not proportional to added propellant.`,
};
const energy: Model = {
  title: 'Energy per microscopic event',
  context:
    'Representative orders of magnitude, not engine yields. Chemical molecular rearrangements, nuclear events and electron–positron annihilation count different objects. Select an event to compare their energy scales.',
  controls: [
    c('event', 'Highlighted event', 0, 3, 1, 0),
    c('basis', 'Comparison basis', 0, 1, 1, 0),
  ],
  calculate: (v) => {
    const ev = [3, 200e6, 17.6e6, 1.022e6][v.event];
    return [
      r(
        'Representative energy',
        String.raw`E_{\mathrm{eV}}=10^6 E_{\mathrm{MeV}}`,
        ['3\\,\\mathrm{eV}', '200\\cdot10^6', '17.6\\cdot10^6', '2\\cdot0.511\\cdot10^6'][v.event],
        ev,
        'eV',
        [
          'We choose 3 eV as an example of a chemical bond energy. Different bonds have different energies.',
          'Representative input of 200 MeV per fission. Multiply by one million to convert MeV to eV.',
          'Reference energy of 17.6 MeV per D–T reaction. Multiply by one million for eV.',
          'Each particle contributes 0.511 MeV of rest energy. Add both contributions and convert MeV to eV.',
        ][v.event],
      ),
      r(
        'Illustrative fraction of initial rest energy',
        String.raw`\text{percentage}=100\frac{\text{energy released}}{\text{initial rest energy}}`,
        v.event === 3
          ? equation`100\frac{${ev}}{2\cdot 0.511\cdot 10^6}`
          : equation`100\frac{${ev}}{${[30, 236, 5][v.event]}\cdot 931.494\cdot 10^6}`,
        (100 * ev) / [30 * 931.494e6, 236 * 931.494e6, 5 * 931.494e6, 1.022e6][v.event],
        '%',
        [
          'For this example choose a molecule of mass 30 atomic mass units (u). One u has a rest energy of about 931.494 million eV by E = mc². Divide the illustrative bond energy by 30 times that amount and multiply by 100 for percent.',
          'Count roughly 236 atomic mass units for uranium-235 plus the incoming neutron. Each unit contributes about 931.494 million eV of rest energy by E = mc². Divide the released energy by that total and multiply by 100.',
          'The deuterium and tritium nuclei together weigh about 5 atomic mass units. Each unit corresponds to about 931.494 million eV by E = mc². Divide the released energy by that starting total and multiply by 100.',
          'For a pair initially at rest, the starting energy is twice the electron rest energy, 2 × 0.511 MeV. The photons carry that full amount, giving a ratio of one, or 100%.',
        ][v.event],
      ),
    ];
  },
  observation: (v) =>
    [
      'Chemical energies reflect electron bonding.',
      'Fission releases nuclear binding-energy differences.',
      'Fusion changes the binding of light nuclei.',
      'The initial electron and positron rest energy appears in reaction products; it is not automatically useful work.',
    ][v.event],
};
const power: Model = {
  title: 'Solar spacecraft power and heat',
  context:
    'A small science spacecraft has a solar array rated at 1 AU. The model assumes normal incidence, constant efficiency and no eclipse; radiator emission is an ideal deep-space balance.',
  controls: [
    c('distance', 'Distance from Sun · AU', 0.5, 5.2, 0.1, 1),
    c('rated', 'Array output at 1 AU · W', 100, 1500, 50, 700),
    c('base', 'Housekeeping power · W', 20, 300, 10, 100),
    c('instrument', 'Instrument power · W', 20, 600, 20, 300),
    c('duty', 'Instrument duty cycle · %', 0, 100, 5, 50),
    c('temperature', 'Radiator temperature · K', 250, 350, 5, 300),
  ],
  calculate: (v) => {
    const supply = v.rated / v.distance ** 2,
      load = v.base + (v.instrument * v.duty) / 100;
    return [
      r(
        'Available power',
        String.raw`\text{available watts}=\frac{\text{watts at 1 AU}}{(\text{distance in AU})^2}`,
        equation`\frac{${v.rated}}{${v.distance}^{2}}`,
        supply,
        'W',
        'The same sunlight spreads over a sphere whose area grows with distance squared. The array rating is measured or specified at 1 AU, so doubling distance quarters its output.',
      ),
      r(
        'Mean load',
        String.raw`\text{load}=\text{base power}+\text{instrument power}\times\text{on-time fraction}`,
        equation`${v.base}+${v.instrument}\cdot\frac{${v.duty}}{100}`,
        load,
        'W',
        'Housekeeping + instrument × duty cycle',
      ),
      r(
        'Power margin',
        String.raw`\text{margin}=\text{available power}-\text{load}`,
        equation`${supply}-${load}`,
        supply - load,
        'W',
        'Available − load',
      ),
      r(
        'Ideal emitting area',
        String.raw`\text{area}=\frac{\text{heat load}}{\text{emissivity}\times\sigma T^4}`,
        equation`\frac{${load}}{0.85\cdot5.670374419\times10^{-8}\cdot${v.temperature}^{4}}`,
        load / (0.85 * 5.670374419e-8 * v.temperature ** 4),
        'm²',
        'Assume the electrical load becomes heat. Our example surface has emissivity 0.85: it emits 85% as much as an ideal black surface at the same temperature. The Stefan–Boltzmann law gives that ideal output in W/m² as 5.670374419e-8 times temperature in kelvins raised to power 4. Divide heat by output per square metre.',
      ),
      r(
        'Maximum average instrument duty cycle',
        String.raw`\text{duty fraction}=\frac{\text{available power}-\text{base load}}{\text{instrument power}}`,
        equation`\operatorname{clamp}_{[0,100]}\!\left(100\frac{${supply}-${v.base}}{${v.instrument}}\right)`,
        Math.max(0, Math.min(100, (100 * (supply - v.base)) / v.instrument)),
        '%',
        'Clamp 100 × (supply − housekeeping) / instrument power to 0–100; when housekeeping alone exceeds supply, no duty cycle is feasible',
      ),
    ];
  },
  observation: (v) =>
    v.rated / v.distance ** 2 >= v.base + (v.instrument * v.duty) / 100
      ? 'Average electrical demand fits the available power. Peaks and eclipse storage still need a separate check.'
      : 'Average demand exceeds supply; reduce instrument time or increase available electricity.',
};
const habitat: Model = {
  title: 'A water logistics ledger',
  context:
    'This is an accounting model using illustrative daily individual demand, not a certified life-support prescription. Recovered water is reused; remaining losses require replacement.',
  controls: [
    c('crew', 'People', 1, 12, 1, 4),
    c('days', 'Duration · days', 1, 1000, 1, 180),
    c('demand', 'Water throughput · kg/person/day', 2, 12, 0.5, 5),
    c('recover', 'Recovery · %', 0, 99, 1, 90),
  ],
  calculate: (v) => {
    const total = v.crew * v.days * v.demand;
    return [
      r(
        'Water throughput',
        String.raw`\text{throughput}=\text{people}\times\text{days}\times\text{daily demand per person}`,
        equation`${v.crew}\cdot${v.days}\cdot${v.demand}`,
        total,
        'kg',
        'People × days × daily demand',
      ),
      r(
        'Returned to loop',
        String.raw`\text{returned water}=\text{throughput}\times\text{recovered fraction}`,
        equation`${total}\cdot\frac{${v.recover}}{100}`,
        (total * v.recover) / 100,
        'kg',
        'Throughput × recovery fraction',
      ),
      r(
        'Makeup water',
        String.raw`\text{makeup water}=\text{throughput}\times(1-\text{recovered fraction})`,
        equation`${total}\left(1-\frac{${v.recover}}{100}\right)`,
        total * (1 - v.recover / 100),
        'kg',
        'Throughput × lost fraction',
      ),
    ];
  },
  observation: (v) =>
    `Each day the loop loses ${(v.crew * v.demand * (1 - v.recover / 100)).toFixed(1)} kg. Initial fill, other uses, reserves and hardware mass are additional.`,
};
const comm: Model = {
  title: 'Science data and communication',
  context:
    'Data generation and downlink are average rates over a simplified day. Distance sets light delay independently of data rate; no radio link engineering is inferred.',
  controls: [
    c('distance', 'Distance · AU', 0.00001, 100, 0.00001, 5),
    c('produce', 'Science generated · MB/day', 1, 500, 1, 120),
    c('rate', 'Downlink · kb/s', 0.1, 100, 0.1, 10),
    c('hours', 'Contact · hours/day', 0, 24, 0.5, 4),
  ],
  calculate: (v) => {
    const sent = (v.rate * convert(v.hours, 'hour', 's')) / 8000;
    return [
      r(
        'One-way light delay',
        String.raw`\text{signal time}=\frac{\text{distance}}{\text{light speed}}`,
        equation`\frac{${v.distance}\cdot${AU}}{60\cdot${C}}`,
        convert(convert(v.distance, 'au', 'km') / C, 's', 'min'),
        'min',
        'One AU is the fixed Earth–Sun ruler of 149,597,870.7 km. Multiply by that length, divide by the vacuum speed of radio waves (299,792.458 km/s), then divide by 60 seconds per minute.',
      ),
      r(
        'Daily downlink capacity',
        String.raw`\text{data sent}=\text{bit rate}\times\text{contact time}`,
        equation`\frac{${v.rate}\cdot${v.hours}\cdot3600}{8000}`,
        sent,
        'MB',
        'Each hour supplies 60 × 60 = 3,600 seconds of contact. A decimal megabyte contains 1,000 kilobytes, each with 8 kilobits, giving 8,000 kilobits per MB.',
      ),
      r(
        'Daily backlog growth',
        String.raw`\text{added backlog}=\max(0,\text{data generated}-\text{capacity})`,
        equation`\max(0,\,${v.produce}-${sent})`,
        Math.max(0, v.produce - sent),
        'MB',
        'max(0, generated − capacity)',
      ),
    ];
  },
  observation: (v) =>
    v.produce > (v.rate * convert(v.hours, 'hour', 's')) / 8000
      ? 'Unsent observations accumulate. A longer journey does not remove the daily bottleneck.'
      : 'Average capacity covers newly generated data, assuming the stated contact time.',
};
const reliability: Model = {
  title: 'Reliability in a simple independent system',
  context:
    'Each component has the same hypothetical probability of functioning for the full mission. Independence is an assumption; shared causes of failure can defeat redundancy.',
  controls: [
    c('p', 'Individual survival probability', 0.5, 0.999, 0.001, 0.95),
    c('n', 'Required functions', 1, 12, 1, 4),
  ],
  calculate: (v) => [
    r(
      'All primary units survive',
      String.raw`P_{\rm all}=p^n`,
      equation`100\cdot${v.p}^{${v.n}}`,
      100 * v.p ** v.n,
      '%',
      'Here p is the survival probability for one unit and n counts required functions. Each required function must survive. Multiply its survival probability by itself across all independent functions, then multiply by 100 for percent.',
    ),
    r(
      'Each function has two independent units',
      String.raw`P_{\rm all}=[1-(1-p)^2]^n`,
      equation`100\left[1-(1-${v.p})^2\right]^{${v.n}}`,
      100 * (1 - (1 - v.p) ** 2) ** v.n,
      '%',
      'Let p be the survival probability of one unit and n the number of required functions. Subtract survival probability from one to get the chance one unit fails. Square that chance for two independent failures. Subtract from one for a working pair, then multiply once per required function and convert to percent.',
    ),
  ],
  observation: () =>
    'Backup units improve this mathematical probability. Real common-mode failures, repair and extra mass are not represented.',
};
// The area common to two discs is the sum of their two circular segments.
function transitSegments(r: number, d: number) {
  const angle = (cosine: number) => Math.acos(Math.max(-1, Math.min(1, cosine)));
  const star = angle((d * d + 1 - r * r) / (2 * d));
  const planet = angle((d * d + r * r - 1) / (2 * d * r));
  const segment = (halfAngle: number) => halfAngle - Math.sin(2 * halfAngle) / 2;
  return { star, planet, overlap: segment(star) + r * r * segment(planet) };
}
export function transitDepth(r: number, position: number) {
  const d = Math.abs(position);
  if (d >= 1 + r) return 0;
  if (d <= 1 - r) return 100 * r * r;
  return (100 * transitSegments(r, d).overlap) / Math.PI;
}
function transitWorking(r: number, position: number): Result {
  const d = Math.abs(position),
    value = transitDepth(r, d);
  if (d >= 1 + r) return rResult('0', 'The discs are separated. The overlap is zero.');
  if (d <= 1 - r)
    return rResult(
      equation`100\cdot${r}^2`,
      'The entire planet lies against the stellar disc. Divide the planet’s area by the star’s area and multiply by 100.',
    );
  const { overlap } = transitSegments(r, d);
  return rResult(
    equation`100\frac{${overlap}}{\pi}`,
    `Use stellar radius 1, planet radius r = ${r}, and centre separation d = ${d}. In radians, find A = acos((d² + 1 − r²)/(2d)) and B = acos((d² + r² − 1)/(2dr)). The two covered segments have total area A − sin(2A)/2 + r²[B − sin(2B)/2]. For this position the sum is ${digits(overlap)} square stellar radii. Divide by the stellar area π, then multiply by 100 for percent.`,
  );
  function rResult(tex: string, reason: string) {
    return {
      label: 'Current light blocked',
      value,
      unit: '%',
      law: String.raw`\text{light blocked (percent)}=100\frac{\text{overlap area}}{\text{stellar disc area}}`,
      tex,
      calculation: reason,
    };
  }
}
const transit: Model = {
  title: 'An exoplanet transit',
  context:
    'A dark circular planet crosses a uniformly bright stellar disc centrally. The light curve ignores limb darkening, grazing paths, and instrument noise.',
  controls: [
    c('ratio', 'Planet radius / star radius', 0.01, 0.2, 0.005, 0.08),
    c('position', 'Planet position · stellar radii', -1.5, 1.5, 0.01, 0),
  ],
  calculate: (v) => [
    r(
      'Central transit depth',
      String.raw`\text{depth (percent)}=100\left(\frac{\text{planet radius}}{\text{star radius}}\right)^2`,
      equation`100\cdot${v.ratio}^2`,
      100 * v.ratio ** 2,
      '%',
      '100 × (planet radius / star radius)²',
    ),
    transitWorking(v.ratio, v.position),
  ],
  observation: (v) =>
    `A planet with ${Math.round(v.ratio * 100)}% of the star’s radius blocks ${Number(transitDepth(v.ratio, v.position).toFixed(4))}% of the star’s light at this position. Its central depth is ${Number((100 * v.ratio ** 2).toFixed(3))}%.`,
};
const electric: Model = {
  title: 'Electric propulsion over time',
  context:
    'A hypothetical small probe receives a tiny constant acceleration. Ignore gravity and mass change; this shows accumulation, not a mission trajectory or engine design.',
  controls: [
    c('a', 'Acceleration · mm/s²', 0.01, 0.2, 0.01, 0.05),
    c('days', 'Operating time · days', 1, 365, 1, 100),
  ],
  calculate: (v) => [
    r(
      'Speed increment',
      String.raw`\text{speed gained}=\text{acceleration}\times\text{time}`,
      equation`\frac{${v.a}}{1000}\cdot(${v.days}\cdot86400)`,
      (v.a / 1000) * convert(v.days, 'day', 's'),
      'm/s',
      'Divide the slider value by 1,000 to turn millimetres into metres. Each day supplies 24 × 60 × 60 = 86,400 seconds of acceleration. Multiply to get the speed gained.',
    ),
    r(
      'Distance from rest',
      String.raw`\text{distance}=\tfrac12\,\text{acceleration}\times\text{time}^2`,
      equation`\frac{(${v.a}/1000)\cdot(${v.days}\cdot86400)^2}{2\cdot1000}`,
      (((0.5 * v.a) / 1000) * convert(v.days, 'day', 's') ** 2) / 1000,
      'km',
      'Starting from rest at constant acceleration, the average speed is half the final speed above. Multiply that average by elapsed seconds, then divide metres by 1,000 for kilometres.',
    ),
  ],
  observation: () =>
    'A small acceleration can accumulate a large change over many days; the result assumes the acceleration remains constant.',
};
export function journey(v: Values) {
  const ramps = v.stop === 1 ? 2 : 1;
  const rampDistance = (ramps * v.beta * v.ramp) / 2;
  const remaining = v.distance - rampDistance;
  const coast = Math.max(0, remaining / v.beta);
  const total = ramps * v.ramp + coast;
  const rampClock = (v.ramp / 2) * (Math.sqrt(1 - v.beta * v.beta) + Math.asin(v.beta) / v.beta);
  return {
    valid: remaining >= 0,
    rampDistance,
    coast,
    total,
    own: ramps * rampClock + coast * Math.sqrt(1 - v.beta * v.beta),
    ramps,
    rampClock,
  };
}
const journeyModel: Model = {
  title: 'A prescribed journey between two stationary stations',
  context:
    'A thought experiment in special relativity. Speed rises linearly in station-frame time, remains constant, and optionally falls linearly to zero. Distances are fictional; forces, fuel and engine feasibility are not calculated.',
  controls: [
    c('distance', 'Station separation · light-years', 1, 5, 0.1, 4.2),
    c('beta', 'Cruise speed / c', 0.05, 0.8, 0.01, 0.2),
    c('ramp', 'Duration of each speed-change leg · years', 0.1, 10, 0.1, 1),
    c('stop', 'Arrival mode', 0, 1, 1, 1),
  ],
  calculate: (v) => {
    const j = journey(v);
    const readings = [
      r(
        'Distance needed for speed-change legs',
        String.raw`\text{ramp distance}=\text{legs}\times\text{mean ramp speed}\times\text{leg time}`,
        equation`\frac{${j.ramps}\cdot${v.beta}\cdot${v.ramp}}{2}`,
        j.rampDistance,
        'ly',
        'Light covers one light-year per Julian year, so the selected speed fraction also gives light-years per year. During a linear speed change the average speed is half the cruise speed. Count one leg for a flyby or two to stop.',
      ),
    ];
    if (!j.valid) return readings;
    return [
      ...readings,
      r(
        'Cruise duration',
        String.raw`\text{cruise time}=\frac{\text{remaining distance}}{\text{cruise speed}}`,
        equation`\frac{${v.distance}-${j.rampDistance}}{${v.beta}}`,
        j.coast,
        'years',
        'Remaining distance / cruise speed',
      ),
      r(
        'Station-frame duration',
        String.raw`\text{station time}=\text{time on ramps}+\text{cruise time}`,
        equation`${j.ramps}\cdot${v.ramp}+${j.coast}`,
        j.total,
        'years',
        'Ramp durations + remaining distance / cruise speed',
      ),
      r(
        'Onboard proper time',
        String.raw`\text{onboard time}=\text{onboard ramp time}+\text{onboard coast time}`,
        equation`${j.ramps}\cdot${j.rampClock}+${j.coast}\sqrt{1-${v.beta}^2}`,
        j.own,
        'years',
        `For each speed-change leg, enter (${v.ramp}/2) × [√(1 − ${v.beta}²) + asin(${v.beta})/${v.beta}] with the calculator in radians. That gives ${digits(j.rampClock)} years on board per leg. Add the coast time multiplied by √(1 − ${v.beta}²).`,
      ),
    ];
  },
  observation: (v) =>
    journey(v).valid
      ? 'The acceleration and braking distances are included. The moving clock accumulates less time during motion.'
      : 'These speed-change legs already exceed the separation. Choose a different prescribed history; a negative cruise duration is not a solution.',
};
const spin: Model = {
  title: 'Artificial gravity in a rotating habitat',
  context:
    'A person stands at the outer edge of a slowly rotating ideal ring. The radial acceleration is set by radius and rotation speed; these are illustrative values, not a habitability guarantee.',
  controls: [
    c('radius', 'Ring radius · m', 5, 200, 5, 50),
    c('rpm', 'Rotation · rev/min', 0.5, 4, 0.1, 2),
  ],
  calculate: (v) => [
    r(
      'Radial acceleration',
      String.raw`\text{inward acceleration}=\text{radius}\times\text{angular speed}^2`,
      equation`${v.radius}\left(\frac{2\pi\cdot${v.rpm}}{60}\right)^2`,
      v.radius * ((2 * Math.PI * v.rpm) / 60) ** 2,
      'm/s²',
      'Each turn covers 2π radians. Multiply turns per minute by 2π and divide by 60 seconds per minute. Square that angular speed and multiply by ring radius.',
    ),
    r(
      'Fraction of Earth gravity',
      String.raw`\text{Earth-gravity fraction}=\frac{\text{inward acceleration}}{\text{standard Earth gravity}}`,
      equation`\frac{${v.radius * ((2 * Math.PI * v.rpm) / 60) ** 2}}{9.80665}`,
      (v.radius * ((2 * Math.PI * v.rpm) / 60) ** 2) / 9.80665,
      'g',
      'Use standard Earth gravity as a yardstick. By convention 1 g is exactly 9.80665 m/s²; local gravity varies. Divide the ring acceleration by this reference.',
    ),
  ],
  observation: () =>
    'Larger radius permits the same radial acceleration at lower angular speed. Motion inside the ring and human adaptation need separate study.',
};
export const models = {
  distance,
  orbit,
  transfer,
  mass,
  energy,
  power,
  habitat,
  comm,
  reliability,
  transit,
  electric,
  spin,
  journey: journeyModel,
};
export type ModelId = keyof typeof models;
