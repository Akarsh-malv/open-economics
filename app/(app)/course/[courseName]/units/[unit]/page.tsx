import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurriculumPathway } from "@/lib/data/curriculum";
import { buildNoIndexMetadata, buildPublicMetadata } from "@/lib/seo";
import styles from "../../_components/curriculum-navigation.module.css";
import { UnitLessons } from "../../_components/curriculum-progress";

type Params = { courseName: string; unit: string };
type Props = { params: Promise<Params> };

function getUnit({ courseName, unit }: Params) {
  const pathway = getCurriculumPathway(courseName);
  const chapter = pathway?.chapters.find(
    ({ number }) => String(number) === unit,
  );
  return pathway && chapter ? { course: pathway.course, ...chapter } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = await params;
  const unit = getUnit(route);
  if (!unit) return buildNoIndexMetadata({ title: "Unit Not Found" });

  return buildPublicMetadata({
    title: `Unit ${unit.number} · ${unit.chapter.title} · ${unit.course.title}`,
    description: `Browse the lessons in ${unit.chapter.title}.`,
    path: `/course/${route.courseName}/units/${route.unit}`,
  });
}

export default async function UnitPage({ params }: Props) {
  const route = await params;
  const unit = getUnit(route);
  if (!unit) notFound();

  return (
    <div className={`academy-content ${styles.page}`}>
      <Link href={`/course/${route.courseName}`} className="text-link">
        {unit.course.title}
      </Link>
      <header className={styles.unitHeader}>
        <span>Unit {unit.number}</span>
        <h1>{unit.chapter.title}</h1>
      </header>
      <UnitLessons
        key={unit.chapter.id}
        course={route.courseName}
        lessons={unit.lessons.map((lesson) => ({
          slug: lesson.slug,
          title: lesson.title,
          readingTimeSeconds: lesson.readingTimeSeconds,
        }))}
      />
    </div>
  );
}
