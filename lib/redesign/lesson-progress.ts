export const lessonProgressEvent = "oe:lesson-progress";

export function lessonCompletionKey(course: string, lesson: string) {
  return `oe-lesson-complete-${course}-${lesson}`;
}

export function isLessonComplete(course: string, lesson: string) {
  return localStorage.getItem(lessonCompletionKey(course, lesson)) === "true";
}

export function setLessonComplete(
  course: string,
  lesson: string,
  complete: boolean,
) {
  localStorage.setItem(lessonCompletionKey(course, lesson), String(complete));
  window.dispatchEvent(new Event(lessonProgressEvent));
}
