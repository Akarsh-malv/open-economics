import "server-only";

import type { Chapter, Course, Lesson } from "@/types/payload-types";
import pathways from "./curriculum/pathways.json";
import { mockCourses } from "./mock-courses";

type CurriculumLesson = Lesson & {
  source: string;
  slug: string;
  readingTimeSeconds: number;
};

const importedAt = "2026-12-08T00:00:00.000Z";

const coursePathways = pathways.map(({ slug, title, units }) => {
  const originalCourse = mockCourses.find((course) => course.slug === slug);
  const lessons = units.flatMap((unit) => unit.lessons);
  const firstLessonSlug = lessons[0]?.slug;
  const course: Course = {
    id: originalCourse?.id ?? `course-${slug}`,
    title,
    slug,
    description:
      originalCourse?.description ??
      "Study economic analysis and policy across the Cambridge AS and A Level syllabus.",
    price: 0,
    poster: originalCourse?.poster,
    lessonCount: lessons.length,
    totalQuizQuestions: 0,
    totalReadingTimeSeconds: lessons.reduce(
      (total, lesson) => total + lesson.readingTimeSeconds,
      0,
    ),
    totalVideoSeconds: 0,
    firstLessonSlug,
    firstFreeLessonSlug: firstLessonSlug,
    createdAt: originalCourse?.createdAt ?? importedAt,
    updatedAt: importedAt,
    _status: "published",
  };

  const chapters = units.map(({ number, title, lessons }) => {
    const chapter: Chapter = {
      id: `chapter-${slug}-${number}`,
      title,
      course: course.id,
      createdAt: importedAt,
      updatedAt: importedAt,
    };
    const chapterLessons: CurriculumLesson[] = lessons.map((lesson) => ({
      ...lesson,
      id: `lesson-${slug}-${lesson.slug}`,
      course: course.id,
      chapter: chapter.id,
      type: "text",
      free: true,
      createdAt: importedAt,
      updatedAt: importedAt,
      _status: "published",
    }));

    return { number, chapter, lessons: chapterLessons };
  });

  return {
    course,
    chapters,
    lessons: chapters.flatMap((chapter) => chapter.lessons),
  };
});

export const curriculumCourses = coursePathways.map(({ course }) => course);

export function getCurriculumPathway(courseSlug: string) {
  return (
    coursePathways.find(({ course }) => course.slug === courseSlug) ?? null
  );
}

export function getCurriculumLesson(courseSlug: string, lessonSlug: string) {
  return (
    getCurriculumPathway(courseSlug)?.lessons.find(
      ({ slug }) => slug === lessonSlug,
    ) ?? null
  );
}
