import "server-only";

import content from "./curriculum/lesson-content.json";

const lessonContent: Record<string, string> = content;

export function getCurriculumLessonContent(source: string) {
  const body = lessonContent[source];
  if (!body) throw new Error(`Missing curriculum content for lesson ${source}`);
  return body;
}
