import { validateModel } from '../../science/validation';
import { describe, it, expect } from 'vitest';
import {
  models,
  targets,
  C,
  AU,
  transferTargetAngle,
  transitDepth,
  orbitSamples,
  journey,
} from './models';
import registered from '../../experiments/catalog.json';
import reference from './reference-data.json';
describe('Space Exploration models', () => {
  it('the sampled orbit preserves angular momentum and near-circular energy', () => {
    const path = orbitSamples(1.1, 10);
    expect(path.length).toBeGreaterThan(50);
    for (const p of path) {
      expect(p.momentum).toBeCloseTo(path[0].momentum, 9);
      expect(p.energy).toBeCloseTo(path[0].energy, 3);
    }
  });
  it('the destination advances by its mean motion over the flight and meets the probe at apoapsis', () => {
    for (const outer of [1.1, 1.5, 5.2]) {
      const result = models.transfer.calculate({ outer, phase: 0 });
      const start = transferTargetAngle(outer, 0),
        end = transferTargetAngle(outer, 1);
      expect(end).toBeCloseTo(Math.PI);
      expect((end - start) / (2 * Math.PI)).toBeCloseTo(result[1].value / result[2].value);
      expect(transferTargetAngle(outer, 0.5)).toBeGreaterThan(start);
    }
  });
  it('phase distance and proper time agree with an independent midpoint integration', () => {
    const v = { distance: 4.2, beta: 0.6, ramp: 1, stop: 1 },
      j = journey(v);
    expect(j.valid).toBe(true);
    expect(j.coast * v.beta + j.rampDistance).toBeCloseTo(v.distance);
    const n = 10000;
    let integral = 0;
    for (let i = 0; i < n; i++)
      integral += (Math.sqrt(1 - ((v.beta * (i + 0.5)) / n) ** 2) * v.ramp) / n;
    expect(j.own).toBeCloseTo(2 * integral + j.coast * Math.sqrt(1 - v.beta ** 2), 7);
    expect(journey({ distance: 1, beta: 0.8, ramp: 10, stop: 1 }).valid).toBe(false);
  });

  it('transit overlap is symmetric, zero outside and full at centre', () => {
    expect(transitDepth(0.1, 0)).toBeCloseTo(1);
    expect(transitDepth(0.1, 1.2)).toBe(0);
    expect(transitDepth(0.1, 1)).toBeGreaterThan(0);
    expect(transitDepth(0.1, 1)).toBeLessThan(1);
    expect(transitDepth(0.1, 1)).toBeCloseTo(transitDepth(0.1, -1));
  });
  it('registers every numerical model for reuse', () => {
    expect(
      Object.values(registered)
        .filter((e) => e.family === 'space')
        .map((e) => e.name)
        .sort(),
    ).toEqual(Object.keys(models).sort());
  });
  for (const model of Object.values(models))
    it(`${model.title}: finite bounded scenarios`, () => {
      validateModel(model);
    });
  it('matches independent reference calculations', () => {
    expect(models.mass.calculate({ dry: 300, fuel: 300, exhaust: 3 })[2].value).toBeCloseTo(
      2.07944154,
    );
    expect(models.orbit.calculate({ speed: 1, angle: 0 })[2].value).toBe(0);
    expect(models.orbit.calculate({ speed: Math.sqrt(2), angle: 0 })[2].value).toBeCloseTo(1);
    expect(models.transfer.calculate({ outer: 1.5, phase: 0 })[1].value).toBeCloseTo(0.69877124);
    expect(
      models.habitat.calculate({ crew: 4, days: 180, demand: 5, recover: 90 })[2].value,
    ).toBeCloseTo(360);
    expect(models.comm.calculate({ distance: 1, produce: 120, rate: 10, hours: 4 })[1].value).toBe(
      18,
    );
    expect(
      models.power.calculate({
        distance: 2,
        rated: 700,
        base: 100,
        instrument: 300,
        duty: 50,
        temperature: 300,
      })[2].value,
    ).toBe(-75);
    expect(models.distance.calculate({ target: 0, beta: 0.6 })[1].unit).toBe('seconds');
    expect(models.distance.calculate({ target: 0, beta: 0.6 })[1].value).toBeCloseTo(
      targets[0].km / C,
    );
    expect(
      models.distance.calculate({ target: 1, beta: 0.6 })[3].value /
        models.distance.calculate({ target: 1, beta: 0.6 })[2].value,
    ).toBeCloseTo(0.8);
    expect(AU / C / 60).toBeCloseTo(8.3167, 3);
    expect(
      models.transit.calculate({ ratio: reference.exoplanet.radiusRatio, position: 0 })[0].value,
    ).toBeCloseTo(reference.exoplanet.transitDepthPercent, 3);
  });
});
