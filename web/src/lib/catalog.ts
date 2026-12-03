import type { Lesson } from './types';
export type Collection = 'learn' | 'research' | 'workshop';
export const collectionOf = (lesson: Lesson): Collection => lesson.collection ?? 'learn';
export const collectionPath = (lesson: Lesson) =>
  collectionOf(lesson) === 'workshop'
    ? lesson.series
      ? `/workshop/${lesson.series.id}`
      : '/workshop'
    : collectionOf(lesson) === 'research'
      ? '/research'
      : '/';
export const formatLabel = (lesson: Lesson) =>
  collectionOf(lesson) === 'workshop'
    ? 'Workshop chapter'
    : lesson.format === 'video'
      ? 'Video exploration'
      : lesson.format === 'paper'
        ? 'Paper study'
        : 'Interactive lesson';
