import { calculusObservation } from './observation';
import { calculusContext } from './context';
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { math } from '../../lib/math';
import { definition as implicit } from '../implicit-differentiation/Lesson';
import { definition as limits } from '../limits/Lesson';
import { definition as epsilon } from '../epsilon-delta/Lesson';
import { definition as hopital } from '../l-hopitals-rule/Lesson';
import { definition as integration } from '../integration/Lesson';
import { definition as area } from '../area-and-slope/Lesson';
import { definition as higher } from '../higher-order-derivatives/Lesson';
import { definition as taylor } from '../taylor-series/Lesson';
import { definition as geometry } from '../taylor-series-geometric-view/Lesson';
import { definition as transforms } from '../derivatives-and-transforms/Lesson';
import { QuestionView, StoryView } from './Lesson';
import {
  complete,
  initialState,
  numericCorrect,
  parseNumber,
  patchLab,
  restoreState,
} from './state';
const definitions = [
  implicit,
  limits,
  epsilon,
  hopital,
  integration,
  area,
  higher,
  taylor,
  geometry,
  transforms,
];
describe('authored calculus experiences', () => {
  for (const def of definitions) {
    it(`${def.id}: typesets every stage and exercise, agrees with its manifest, and draws finite geometry`, () => {
      const state = initialState(def),
        manifest = JSON.parse(
          readFileSync(
            new URL(`../../../../lessons/${def.id}/lesson.json`, import.meta.url),
            'utf8',
          ),
        );
      expect(manifest.outline.map((o: { id: string }) => o.id)).toEqual(def.labs.map((l) => l.id));
      for (const lab of def.labs) {
        const values = Object.fromEntries(lab.controls.map((c) => [c.key, c.initial]));
        for (const c of lab.controls)
          for (const edge of [c.min, c.max]) {
            const next = { ...values, [c.key]: edge },
              observation = calculusObservation(def.id, lab.id, next, lab.measurements(next));
            expect(observation.length).toBeGreaterThan(30);
            expect(observation).not.toMatch(/\[missing:|NaN|undefined/);
          }
        expect(calculusContext(def.id, lab.id), `${def.id}/${lab.id}`).not.toBe('');
        expect(math(lab.formula, true)).toContain('katex-mathml');
        for (const story of lab.stories)
          expect(renderToStaticMarkup(createElement(StoryView, { story }))).toContain(
            'katex-mathml',
          );
        expect(lab.prediction.correct).toBeLessThan(lab.prediction.choices.length);
        renderToStaticMarkup(
          createElement(QuestionView, {
            question: lab.prediction,
            answer: null,
            onAnswer: () => {},
          }),
        );
        const cases = [
          state.labs[lab.id].values,
          ...lab.controls.flatMap((c) => [
            { ...state.labs[lab.id].values, [c.key]: c.min },
            { ...state.labs[lab.id].values, [c.key]: c.max },
          ]),
        ];
        for (const values of cases) {
          const svg = renderToStaticMarkup(createElement(lab.Diagram, { values }));
          expect(svg).not.toMatch(/NaN|Infinity|undefined/);
          expect(svg).toContain('role="img"');
          expect(lab.measurements(values).length).toBeGreaterThan(0);
        }
      }
      def.questions.forEach((question) =>
        renderToStaticMarkup(
          createElement(QuestionView, { question, answer: null, onAnswer: () => {} }),
        ),
      );
      expect(math(def.result, true)).toContain('katex-mathml');
      if (def.numeric.formula) expect(math(def.numeric.formula, true)).toContain('katex-mathml');
      expect(restoreState(def, state)).toEqual(state);
    });
    it(`${def.id}: requires explanations, predictions, choices, and the numerical transfer`, () => {
      let state = initialState(def);
      expect(complete(def, state)).toBe(false);
      for (const lab of def.labs)
        state.labs[lab.id] = { ...state.labs[lab.id], visited: true, solved: true };
      state.answers = def.questions.map((q) => q.correct);
      expect(complete(def, state)).toBe(false);
      state.numeric = String(def.numeric.answer);
      state.numericSubmitted = true;
      expect(complete(def, state)).toBe(true);
      state.numeric = '';
      expect(numericCorrect(def, state)).toBe(false);
    });
  }
  it('parses finite decimals and simple fractions without evaluating expressions', () => {
    expect(parseNumber('-3 / 4')).toBe(-0.75);
    expect(parseNumber('1e-3')).toBe(0.001);
    for (const raw of ['', '1/0', 'Infinity', '2+2', 'alert(1)', '1/2/3'])
      expect(parseNumber(raw)).toBeNull();
  });
  it('maps earlier three-stage reading positions without losing experiments or answers', () => {
    for (const def of definitions) {
      const state = initialState(def);
      const legacy = JSON.parse(JSON.stringify(state));
      delete legacy.teaching_version;
      legacy.numeric = '3/4';
      legacy.numericSubmitted = true;
      legacy.answers[0] = def.questions[0].correct;
      for (const lab of def.labs) {
        legacy.labs[lab.id].stage = 1;
        legacy.labs[lab.id].visited = true;
        legacy.labs[lab.id].answer = lab.prediction.correct;
      }
      const restored = restoreState(def, legacy);
      expect(restored.numeric).toBe('3/4');
      expect(restored.answers).toEqual(legacy.answers);
      for (const lab of def.labs) {
        expect(restored.labs[lab.id].stage).toBe(2);
        expect(restored.labs[lab.id].values).toEqual(legacy.labs[lab.id].values);
        expect(restored.labs[lab.id].answer).toBe(lab.prediction.correct);
        expect(restored.labs[lab.id].visited).toBe(true);
        legacy.labs[lab.id].stage = 2;
      }
      const last = restoreState(def, legacy);
      for (const lab of def.labs) expect(last.labs[lab.id].stage).toBe(lab.stories.length - 1);
      expect(restoreState(def, last)).toEqual(last);
    }
  });
  it('bounds malformed checkpoints and merges partial controls without dropping others', () => {
    const def = taylor;
    let state = initialState(def);
    state = patchLab(def, state, { values: { degree: 7 } });
    expect(state.labs.match.values.x).toBe(0.8);
    expect(state.labs.match.values.degree).toBe(7);
    const malformed = JSON.parse(JSON.stringify(state));
    malformed.labs.match.values.degree = 999;
    malformed.labs.match.stage = -2;
    malformed.numeric = 'a'.repeat(1000);
    const restored = restoreState(def, malformed);
    expect(restored.labs.match.values.degree).toBe(10);
    expect(restored.labs.match.stage).toBe(0);
    expect(restored.numeric).toHaveLength(80);
  });
});
