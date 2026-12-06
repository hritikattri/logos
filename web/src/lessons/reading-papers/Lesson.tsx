import { useState } from 'react';
import { SectionPicker, useLessonNavigation } from '../../components/lesson/Navigation';
import { MathText } from '../../components/Math';
import type { LessonProps } from '../registry';
import { stages } from './stages';
import './journey.css';

function Shadow({ percent, change }: { percent: number; change: (value: number) => void }) {
  const received = 10000 * (1 - percent / 100);
  const ratio = Math.sqrt(percent / 100);
  return (
    <figure className="journey-shadow">
      <div
        className="journey-disks"
        role="img"
        aria-label={`A planet with ${(100 * ratio).toFixed(1)} percent of the star’s radius covers ${percent}% of its disk.`}
      >
        <div className="journey-star">
          <div className="journey-planet" style={{ width: ratio * 100 + '%' }} />
        </div>
      </div>
      <figcaption>
        <strong>Make a shadow</strong>
        <p>
          Imagine the unobscured star gives us 10,000 light units. Choose the percentage a passing
          planet blocks. The dark disk shows the size needed to block that much light.
        </p>
        <label htmlFor="journey-depth">Light blocked · {percent}%</label>
        <input
          id="journey-depth"
          type="range"
          min="1"
          max="9"
          step="1"
          value={percent}
          onChange={(e) => change(Number(e.target.value))}
        />
        <p>
          During transit we receive {Math.round(received).toLocaleString('en-US')} units. The
          missing fraction is (10,000 − {Math.round(received).toLocaleString('en-US')}) / 10,000 ={' '}
          {percent / 100}.
        </p>
        <p>
          Circle area is proportional to radius squared. Take the square root of the covered
          fraction to recover the radius ratio.
        </p>
        <MathText
          display
          tex={`\\frac{R_{\\rm planet}}{R_{\\rm star}} = \\sqrt{${percent / 100}} ${Number.isInteger(Math.sqrt(percent)) ? '=' : '\\approx'} ${Number(ratio.toFixed(3))}`}
        />
        <p>
          At this setting, the planet’s radius is about{' '}
          <strong>{Number((ratio * 100).toFixed(1))}% of the star’s radius</strong>. Multiply the
          ratio by the star’s estimated radius to get the planet’s radius in the same units.
        </p>
        <small>
          Practice model · uniform stellar brightness, planet fully inside the star’s disk.
        </small>
      </figcaption>
    </figure>
  );
}

export default function ReadingPapers({ session, initial, requestedPart }: LessonProps) {
  const { outline, sources } = session.lesson;
  const state = initial?.state;
  const valid = (id: unknown): id is string => outline.some((part) => part.id === id);
  const [active, setActive] = useState(
    valid(requestedPart) ? requestedPart : valid(state?.active) ? state.active : outline[0].id,
  );
  const [percent, setPercent] = useState(
    typeof state?.percent === 'number' &&
      Number.isInteger(state.percent) &&
      state.percent >= 1 &&
      state.percent <= 9
      ? state.percent
      : 1,
  );
  const [done, setDone] = useState<string[]>(
    Array.isArray(state?.done) ? [...new Set(state.done.filter(valid))] : [],
  );
  const index = outline.findIndex((part) => part.id === active);
  const stage = stages[active];
  function save(id: string, depth: number, completed: string[]) {
    setActive(id);
    setPercent(depth);
    setDone(completed);
    session.update({
      state: { active: id, percent: depth, done: completed },
      status: completed.length === outline.length ? 'explored' : 'in_progress',
      location: outline.find((part) => part.id === id)!.title,
    });
  }
  const select = (id: string) => save(id, percent, done);
  useLessonNavigation({
    index,
    total: outline.length,
    title: outline[index].title,
    back: index > 0 ? () => select(outline[index - 1].id) : undefined,
    next: index + 1 < outline.length ? () => select(outline[index + 1].id) : undefined,
  });
  return (
    <article className="paper-journey">
      <SectionPicker value={active} onChange={select} options={outline} />
      <details className="journey-outline">
        <summary>
          Study schedule and milestones · {done.length} of {outline.length} complete
        </summary>
        <p>
          Set aside seven hours a week. The first 100 hours take about 14–15 weeks. The later
          milestones span roughly three years. Move ahead when you can do the check unaided on a
          fresh example.
        </p>
        <p>
          Each week spend three hours solving unfamiliar problems, two on a paper or dataset, one on
          the prerequisite that slowed you down, and one revisiting last week’s result and writing
          your judgment.
        </p>
        <ol>
          {outline.map((part) => (
            <li key={part.id}>
              <button
                type="button"
                aria-current={active === part.id ? 'step' : undefined}
                onClick={(e) => {
                  select(part.id);
                  e.currentTarget.closest('details')!.open = false;
                }}
              >
                {part.title}
                {done.includes(part.id) ? ' ✓' : ''}
              </button>
            </li>
          ))}
        </ol>
      </details>
      <section
        key={active}
        aria-label={outline[index].title}
        data-review-question={stage.reviewQuestion}
      >
        <p className="journey-period">{outline[index].title}</p>
        <h2>{stage.question}</h2>
        <p>{stage.why}</p>
        <p>{stage.tasks[0]}</p>
        {active === 'planet' && <Shadow percent={percent} change={(p) => save(active, p, done)} />}
        <h3>
          {active === 'planet' ? 'Compare your prediction with the telescope' : 'At your desk'}
        </h3>
        <ol>
          {stage.tasks.slice(1).map((task) => (
            <li key={task}>{task}</li>
          ))}
        </ol>
        <ul className="journey-sources">
          {stage.sources.map((id) => {
            const source = sources.find((s) => s.id === id)!;
            return (
              <li key={id}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.title} ↗
                </a>
              </li>
            );
          })}
        </ul>
        <div className="journey-check">
          <h3>Check your understanding</h3>
          <p>{stage.check}</p>
          <details>
            <summary data-review-action="1">Show worked answers and concepts</summary>
            <div
              className="journey-answers lesson-live-explanation"
              data-answer-question={stage.check}
            >
              {stage.solution.parts.map((part) => (
                <section key={part.question}>
                  <h4>{part.question}</h4>
                  {part.steps.map((step) =>
                    typeof step === 'string' ? (
                      <p key={step}>{step}</p>
                    ) : (
                      <MathText key={step.formula} display tex={step.formula} />
                    ),
                  )}
                </section>
              ))}
              <h4>Concepts used and why</h4>
              <dl>
                {stage.solution.concepts.map(([name, explanation]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{explanation}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </details>
          <label>
            <input
              type="checkbox"
              checked={done.includes(active)}
              onChange={(e) =>
                save(
                  active,
                  percent,
                  e.target.checked ? [...done, active] : done.filter((id) => id !== active),
                )
              }
            />{' '}
            I can explain this independently
          </label>
        </div>
        <details>
          <summary>What to record or ask</summary>
          <p>
            In the reflection below, record your claim, the evidence for it, the assumption that
            matters most and what would change your mind. Revisit it in a month. If a step stalls
            you, bring the figure or equation, your interpretation and the first line you cannot
            justify to our conversation.
          </p>
        </details>
      </section>
    </article>
  );
}
