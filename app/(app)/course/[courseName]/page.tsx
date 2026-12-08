import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { curriculumCourses, getCurriculumPathway } from "@/lib/data/curriculum";
import { getCourseSeoData } from "@/lib/data/seo";
import {
  buildNoIndexMetadata,
  buildPublicMetadata,
  getCourseSocialImage,
} from "@/lib/seo";

export function generateStaticParams() {
  return curriculumCourses.map((course) => ({ courseName: course.slug }));
}

type Args = {
  params: Promise<{ courseName: string }>;
};

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { courseName } = await params;
  const course = await getCourseSeoData(courseName);
  if (!course) {
    return buildNoIndexMetadata({
      title: "Course Not Found",
      description: "The course you are looking for does not exist.",
    });
  }

  return buildPublicMetadata({
    title: course.title,
    description: course.description,
    path: `/course/${courseName}`,
    images: [getCourseSocialImage(course.slug, course.posterAlt)],
  });
}

export default async function CoursePage({ params }: Args) {
  const { courseName } = await params;
  const pathway = getCurriculumPathway(courseName);
  if (!pathway) notFound();
  const { course, chapters, lessons } = pathway;

  return (
    <div className="academy-content">
      <Link href="/courses" className="text-link">
        All courses
      </Link>
      <h1>{course.title}</h1>
      <p>{course.description}</p>
      <p>{lessons.length} lessons</p>
      <section className="a-section" aria-label="Course lessons">
        {chapters.map(({ number, chapter, lessons }) => (
          <section key={chapter.id} className="panel mb-4">
            <h2>
              {number}. {chapter.title}
            </h2>
            <ul className="m-0 list-none p-0">
              {lessons.map((lesson) => (
                <li key={lesson.id}>
                  <Link
                    href={`/course/${courseName}/${lesson.slug}`}
                    prefetch={false}
                    className="lesson-row"
                  >
                    <span>{lesson.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </div>
  );
}
