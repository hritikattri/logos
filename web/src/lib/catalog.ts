import type { Lesson } from './types';
export type Collection = 'learn' | 'research';
export const collectionOf = (lesson: Lesson): Collection => lesson.collection ?? 'learn';
export const collectionPath = (lesson: Lesson) =>
  collectionOf(lesson) === 'research' ? '/research' : '/';
export const formatLabel = (lesson: Lesson) =>
  lesson.format === 'video'
    ? 'Video exploration'
    : lesson.format === 'paper'
      ? 'Paper study'
      : 'Interactive lesson';
