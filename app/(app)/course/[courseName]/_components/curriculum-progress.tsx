"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatReadingTime } from "@/lib/format";
import {
  isLessonComplete,
  lessonProgressEvent,
} from "@/lib/redesign/lesson-progress";
import styles from "./curriculum-navigation.module.css";

type LessonRow = {
  slug: string;
  title: string;
  readingTimeSeconds: number;
};

function useCompletedLessons(course: string, slugs: string[]) {
  const [completed, setCompleted] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const update = () => {
      try {
        setCompleted(
          new Set(slugs.filter((slug) => isLessonComplete(course, slug))),
        );
      } catch {
        setCompleted(new Set());
      }
    };
    update();
    window.addEventListener("storage", update);
    window.addEventListener(lessonProgressEvent, update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener(lessonProgressEvent, update);
    };
  }, [course, slugs]);
  return completed;
}

function ProgressMeter({
  label,
  count,
  total,
}: {
  label: string;
  count: number;
  total: number;
}) {
  const percent = total > 0 ? Math.round((count * 100) / total) : 0;
  return (
    <div className={styles.progress}>
      <div className={styles.progressLine}>
        <span>{label}</span>
        <strong>{percent}% complete</strong>
      </div>
      <progress value={count} max={Math.max(1, total)} aria-label={label} />
      <span className={styles.progressDetail}>
        {count} of {total} lessons complete
      </span>
    </div>
  );
}

export function CourseProgress({
  course,
  lessons,
}: {
  course: string;
  lessons: string[];
}) {
  const completed = useCompletedLessons(course, lessons);
  return (
    <ProgressMeter
      label="Course progress"
      count={completed.size}
      total={lessons.length}
    />
  );
}

export function UnitLessons({
  course,
  lessons,
}: {
  course: string;
  lessons: LessonRow[];
}) {
  const slugs = useMemo(() => lessons.map((lesson) => lesson.slug), [lessons]);
  const completed = useCompletedLessons(course, slugs);

  return (
    <>
      <div className={styles.unitProgress}>
        <ProgressMeter
          label="Unit progress"
          count={completed.size}
          total={lessons.length}
        />
      </div>
      <section className={styles.lessonList} aria-label="Unit lessons">
        <h2>Lessons</h2>
        <ol>
          {lessons.map((lesson, index) => (
            <li key={lesson.slug}>
              <Link
                className={styles.lessonLink}
                href={`/course/${course}/${lesson.slug}`}
                prefetch={false}
              >
                <span className={styles.lessonNumber} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.lessonName}>{lesson.title}</span>
                <span className={styles.lessonTime}>
                  {formatReadingTime(lesson.readingTimeSeconds)}
                </span>
                <span
                  className={styles.lessonStatus}
                  data-complete={completed.has(lesson.slug)}
                >
                  {completed.has(lesson.slug) ? "Complete" : "Incomplete"}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
