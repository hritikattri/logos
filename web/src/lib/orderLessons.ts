import type { Lesson } from './types';
/** Put foundations before dependants without encoding a fixed subject-specific syllabus. */
export function orderLessons(lessons: Lesson[]): Lesson[] {
  const byId = new Map(lessons.map((lesson) => [lesson.id, lesson])),
    depths = new Map<string, number>();
  function depth(id: string, path = new Set<string>()): number {
    if (depths.has(id)) return depths.get(id)!;
    if (path.has(id)) return 0; // The server validates cycles; still fail gracefully with bad API data.
    const lesson = byId.get(id);
    if (!lesson) return 0;
    const next = new Set(path);
    next.add(id);
    const value = lesson.prerequisites.length
      ? 1 + Math.max(...lesson.prerequisites.map((id) => depth(id, next)))
      : 0;
    depths.set(id, value);
    return value;
  }
  return [...lessons].sort(
    (a, b) =>
      a.subject.localeCompare(b.subject) ||
      a.topic.localeCompare(b.topic) ||
      (a.series?.id ?? '').localeCompare(b.series?.id ?? '') ||
      (a.series && b.series ? a.series.position - b.series.position : 0) ||
      depth(a.id) - depth(b.id) ||
      a.id.localeCompare(b.id),
  );
}
