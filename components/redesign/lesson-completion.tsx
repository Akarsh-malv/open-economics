"use client";

import { useEffect, useState } from "react";
import {
  isLessonComplete,
  setLessonComplete,
} from "@/lib/redesign/lesson-progress";

export function LessonCompletion({
  course,
  lesson,
}: {
  course: string;
  lesson: string;
}) {
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      setDone(isLessonComplete(course, lesson));
    } catch {
      setError(true);
    }
    setReady(true);
  }, [course, lesson]);

  return (
    <section className="oe-lesson-completion" aria-label="Lesson completion">
      <button
        type="button"
        disabled={!ready || error}
        aria-pressed={done}
        onClick={() => {
          try {
            setLessonComplete(course, lesson, !done);
            setDone(!done);
          } catch {
            setError(true);
          }
        }}
      >
        {done ? "✓ Lesson marked complete" : "Mark lesson complete"}
      </button>
      <p role="status">
        {error
          ? "Browser storage is unavailable."
          : "Progress is saved in this browser."}
      </p>
    </section>
  );
}
