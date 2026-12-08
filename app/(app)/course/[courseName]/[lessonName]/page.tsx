import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCurriculumLesson,
  getCurriculumPathway,
} from "@/lib/data/curriculum";
import { getCurriculumLessonContent } from "@/lib/data/curriculum-content";
import { formatReadingTime } from "@/lib/format";
import { buildNoIndexMetadata } from "@/lib/seo";
import { LessonNavigation } from "./_components/lesson-navigation";
import { TextLesson } from "./_components/lessons/text-lesson";

export const revalidate = 3600;

// Generate lesson pages as they are requested. The same source can appear
// in several course pathways under different titles.
export function generateStaticParams() {
  return [];
}

type Args = {
  params: Promise<{ courseName: string; lessonName: string }>;
};

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { courseName, lessonName } = await params;
  const lesson = getCurriculumLesson(courseName, lessonName);
  return buildNoIndexMetadata({
    title: lesson ? `${lesson.title} · OEP Learn` : "Lesson Not Found",
    description: lesson
      ? `Read ${lesson.title} on OEP Learn.`
      : "This lesson is unavailable.",
  });
}

export default async function LessonPage({ params }: Args) {
  const { courseName, lessonName } = await params;
  const pathway = getCurriculumPathway(courseName);
  const lesson = getCurriculumLesson(courseName, lessonName);
  if (!pathway || !lesson) notFound();

  return (
    <article className="academy-content">
      <Link href={`/course/${courseName}`} className="text-link">
        {pathway.course.title}
      </Link>
      <h1>{lesson.title}</h1>
      <p>{formatReadingTime(lesson.readingTimeSeconds ?? 0)}</p>
      <TextLesson
        lesson={{
          ...lesson,
          content: getCurriculumLessonContent(lesson.source),
        }}
      />
      <LessonNavigation currentSlug={lesson.slug} />
    </article>
  );
}
