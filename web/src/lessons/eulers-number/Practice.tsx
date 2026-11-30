import { ArrowRight, Check, GitBranch } from 'lucide-react';
import { MathText as M } from '../../components/Math';
import { Equation } from './Narrative';
import { practiceCorrect } from './model';
const questions = [
  {
    title: 'Expose the natural clock.',
    prompt: 'Which rewrite keeps the same function?',
    choices: [
      { label: '3 exp(5t)', tex: String.raw`3e^{5t}` },
      { label: 'exp(6t ln 5)', tex: String.raw`e^{6t\ln5}` },
      { label: '3 exp(2t ln 5)', tex: String.raw`3e^{2t\ln5}` },
    ],
    hint: 'Keep the initial multiplier 3 outside. Convert the positive base using 5 = exp(ln 5).',
  },
  {
    title: 'Read the relative rate.',
    prompt: 'What is F′(t) / F(t)?',
    choices: [
      { label: '2 ln 5', tex: String.raw`2\ln5` },
      { label: '3 ln 5', tex: String.raw`3\ln5` },
      { label: '5', tex: '5' },
    ],
    hint: 'The relative rate is the derivative of the inner clock 2t ln 5. The multiplier 3 cancels in F′/F.',
  },
  {
    title: 'Restore the starting scale.',
    prompt: 'Which derivative has both the clock factor and the multiplier 3?',
    choices: [
      { label: '2 ln(5) · 5^(2t)', tex: String.raw`2\ln(5)\,5^{2t}` },
      { label: '6 ln(5) · 5^(2t)', tex: String.raw`6\ln(5)\,5^{2t}` },
      { label: '3 · 5^(2t)', tex: String.raw`3\cdot5^{2t}` },
    ],
    hint: 'Multiply the whole original amount by its relative rate 2 ln 5.',
  },
];
export function Practice({
  answers,
  onAnswer,
}: {
  answers: (number | null)[];
  onAnswer: (index: number, choice: number) => void;
}) {
  const index = practiceCorrect.findIndex((correct, i) => answers[i] !== correct),
    done = index === -1;
  const current = questions[done ? 2 : index];
  return (
    <section className="eu-practice" aria-label="Exponential derivative exercise">
      <p className="eyebrow">
        <GitBranch size={16} />
        YOUR TURN: CHANGE THE BASE, KEEP THE FUNCTION
      </p>
      <h3>Find the clock inside the expression.</h3>
      <Equation tex="F(t)=3\cdot5^{2t}" />
      <ol className="eu-practice-trail">
        {['Rewrite', 'Relative rate', 'Full derivative'].map((label, i) => (
          <li
            key={label}
            className={answers[i] === practiceCorrect[i] ? 'solved' : i === index ? 'current' : ''}
          >
            {answers[i] === practiceCorrect[i] ? <Check size={13} /> : <span>{i + 1}</span>}
            {label}
          </li>
        ))}
      </ol>
      {done ? (
        <div className="eu-practice-solved" role="status">
          <Check size={20} />
          <h4>Same function. A clearer clock.</h4>
          <Equation
            label="Assemble the rate and the amount"
            tex="\begin{aligned}F'(t)&=F(t)\,2\ln5\\&=6\ln(5)\,5^{2t}\end{aligned}"
          />
          <p>
            Try replacing 5 with 1/5. The logarithm changes sign and the exponential decays.
            Reconstruct that derivative on paper before checking it.
          </p>
        </div>
      ) : (
        <div className="eu-practice-question">
          <span className="eu-mini-label">DECISION {index + 1} / 3</span>
          <h4>{current.title}</h4>
          <p>{current.prompt}</p>
          <div className="eu-options">
            {current.choices.map((choice, i) => (
              <button
                key={`${index}-${i}`}
                aria-label={`${String.fromCharCode(65 + i)} ${choice.label}`}
                className={answers[index] === i ? 'wrong' : ''}
                onClick={() => onAnswer(index, i)}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                <M tex={choice.tex} />
                <ArrowRight size={13} />
              </button>
            ))}
          </div>
          {answers[index] !== null && (
            <p className="eu-feedback" role="status">
              {current.hint}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
