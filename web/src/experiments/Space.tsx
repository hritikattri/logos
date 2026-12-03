import { ModelView } from '../domains/space/Model';
import { models, type ModelId } from '../domains/space/models';
import type { ExperimentProps } from './RegisteredExperiment';
import '../lessons/workshop-chapter/workshop.css';
export default function Space({ name, saved, change }: ExperimentProps) {
  if (!Object.hasOwn(models, name)) throw new Error('Unknown space model: ' + name);
  return <ModelView id={name as ModelId} saved={saved} change={change} />;
}
