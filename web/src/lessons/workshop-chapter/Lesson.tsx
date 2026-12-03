import { DocumentLesson } from '../document/Lesson';
import type { LessonProps } from '../registry';
import { Studio } from './Studio';
import './workshop.css';
export default function WorkshopLesson(props: LessonProps) {
  return (
    <DocumentLesson
      {...props}
      sharedActivity="experiment"
      models={{
        experiment: { render: (saved, change) => <Studio saved={saved} change={change} /> },
      }}
    />
  );
}
