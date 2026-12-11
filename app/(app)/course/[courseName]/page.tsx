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
import styles from "./_components/curriculum-navigation.module.css";
import { CourseProgress } from "./_components/curriculum-progress";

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
    <div className={`academy-content ${styles.page} ${styles.overviewPage}`}>
      <Link href="/courses" className="text-link">
        All courses
      </Link>
      <div className={styles.overview}>
        <section
          className={styles.courseSummary}
          aria-labelledby="course-title"
        >
          <h1 id="course-title">{course.title}</h1>
          <p>{course.description}</p>
          {chapters[0] && (
            <Link
              className="btn"
              href={`/course/${courseName}/units/${chapters[0].number}`}
            >
              Start with Unit {chapters[0].number}
            </Link>
          )}
          <div className={styles.courseFacts}>
            <span>{chapters.length} units</span>
            <span>{lessons.length} lessons</span>
          </div>
          <CourseProgress
            course={courseName}
            lessons={lessons.map((lesson) => lesson.slug)}
          />
        </section>

        <nav className={styles.units} aria-label="Course units">
          <h2>Units</h2>
          <ol>
            {chapters.map(({ number, chapter, lessons }) => (
              <li key={chapter.id}>
                <Link
                  href={`/course/${courseName}/units/${number}`}
                  className={styles.unitLink}
                >
                  <span className="sr-only">Unit {number}</span>
                  <span className={styles.unitNumber} aria-hidden="true">
                    {String(number).padStart(2, "0")}
                  </span>
                  <span className={styles.unitCopy}>
                    <strong>{chapter.title}</strong>
                    <small>{lessons.length} lessons</small>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
