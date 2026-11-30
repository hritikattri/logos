import { ArrowRight, Check, GitBranch } from 'lucide-react';
import { Equation } from './Explanation';
import { practiceCorrect } from './model';

const questions = [
  {
    title: 'Start at the outside.',
    prompt: 'Which operation combines the two main terms?',
    options: ['Multiplication', 'Composition', 'Addition'],
    feedback: 'The outermost operation is addition. Differentiate the two main terms separately.',
  },
  {
    title: 'Open the left branch.',
    prompt: 'How are x² and sin(3x) joined?',
    options: ['Multiply their values', 'Add their values', 'Feed x² into sine'],
    feedback:
      'This branch is a product. Keep one factor while differentiating the other, then swap.',
  },
  {
    title: 'Look inside sine.',
    prompt: 'What is the derivative of sin(3x)?',
    options: ['cos x', '3 cos(3x)', 'cos(3x)'],
    feedback: 'The outer response is cosine at 3x. The inner map scales input changes by 3.',
  },
];
export function Practice({
  answers,
  onAnswer,
}: {
  answers: (number | null)[];
  onAnswer: (question: number, answer: number) => void;
}) {
  const index = practiceCorrect.findIndex((correct, i) => answers[i] !== correct);
  const finished = index === -1;
  const current = questions[finished ? 2 : index];
  return (
    <section className="cf-practice" aria-label="Combine all three rules">
      <div className="cf-practice-heading">
        <p className="eyebrow">
          <GitBranch size={16} />
          YOUR TURN: READ THE STRUCTURE
        </p>
        <h3>One expression. Three decisions.</h3>
        <p>Choose the rule before doing the algebra. Work from the outside inward.</p>
      </div>
      <Equation tex="H(x)=\underbrace{x^2\sin(3x)}_{\text{left branch}}+\underbrace{2x}_{\text{right branch}}" />
      <ol className="cf-practice-trail" aria-label="Reasoning steps">
        {questions.map((question, i) => (
          <li
            key={question.title}
            className={
              answers[i] === practiceCorrect[i]
                ? 'solved'
                : !finished && i === index
                  ? 'current'
                  : ''
            }
          >
            {answers[i] === practiceCorrect[i] ? <Check size={13} /> : <span>{i + 1}</span>}
            {['Outer sum', 'Left product', 'Inner chain'][i]}
          </li>
        ))}
      </ol>
      {!finished ? (
        <div className="cf-practice-question">
          <span className="cf-mini-label">DECISION {index + 1} / 3</span>
          <h4>{current.title}</h4>
          <p>{current.prompt}</p>
          <div className="cf-options">
            {current.options.map((option, i) => (
              <button
                key={`${index}-${i}`}
                className={answers[index] === i ? 'wrong' : ''}
                onClick={() => onAnswer(index, i)}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {option}
                <ArrowRight size={14} />
              </button>
            ))}
          </div>
          {answers[index] !== null && (
            <p role="status" className="cf-feedback">
              {index === 0
                ? 'First locate the last operation you would perform to evaluate H.'
                : index === 1
                  ? 'These are two separate outputs at the same x. Neither is fed into the other.'
                  : 'Keep the inner value inside cosine, and include the inner rate.'}
            </p>
          )}
        </div>
      ) : (
        <div className="cf-practice-solved" role="status">
          <Check size={20} />
          <h4>The structure gives you the route.</h4>
          <p>{questions.map((q) => q.feedback).join(' ')}</p>
          <Equation
            label="Assemble the branches"
            tex="\begin{aligned}H'(x)&=2x\sin(3x)\\&\quad+3x^2\cos(3x)+2\end{aligned}"
          />
          <p>
            Now try reconstructing this on paper without the prompts. The choices here are practice,
            not a mastery test.
          </p>
        </div>
      )}
    </section>
  );
}
