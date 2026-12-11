import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonGraph } from "@/components/graphs/lesson-graph";
import { MarkdownRenderer } from "@/components/markdown";
import { LessonCompletion } from "@/components/redesign/lesson-completion";
import { getCurriculumPathway } from "@/lib/data/curriculum";
import { getLessonCardGraphs } from "@/lib/data/lesson-card-graphs";
import { getLessonCards } from "@/lib/data/lesson-cards";
import { buildNoIndexMetadata } from "@/lib/seo";
import styles from "./lesson-card.module.css";

export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

type RouteParams = { courseName: string; lessonName: string; card: string };
type Args = { params: Promise<RouteParams> };

function getCardDetails({ courseName, lessonName, card }: RouteParams) {
  if (!/^[1-9]\d*$/.test(card)) return null;
  const number = Number(card);
  const pathway = getCurriculumPathway(courseName);
  if (!pathway) return null;
  const lessonIndex = pathway.lessons.findIndex(
    (lesson) => lesson.slug === lessonName,
  );
  if (lessonIndex < 0) return null;

  const lesson = pathway.lessons[lessonIndex];
  const cards = getLessonCards(lesson.source);
  const current = cards[number - 1];
  if (!current) return null;

  return { pathway, lesson, lessonIndex, cards, current, number };
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const details = getCardDetails(await params);
  if (!details) return buildNoIndexMetadata({ title: "Lesson Page Not Found" });
  const { lesson, current } = details;
  return buildNoIndexMetadata({
    title: current.title ? `${current.title} · ${lesson.title}` : lesson.title,
    description: `Read ${lesson.title} on OEP Learn.`,
  });
}

export default async function LessonCardPage({ params }: Args) {
  const route = await params;
  const details = getCardDetails(route);
  if (!details) notFound();
  const { pathway, lesson, lessonIndex, cards, current, number } = details;
  const { courseName, lessonName } = route;
  const courseUrl = `/course/${courseName}`;
  const lessonUrl = `${courseUrl}/${lessonName}`;
  const unit = pathway.chapters.find(
    ({ chapter }) => chapter.id === lesson.chapter,
  );
  const previousLesson = pathway.lessons[lessonIndex - 1];
  const nextLesson = pathway.lessons[lessonIndex + 1];
  const previous =
    number > 1
      ? { href: `${lessonUrl}/${number - 1}`, label: "Previous page" }
      : previousLesson && {
          href: `${courseUrl}/${previousLesson.slug}`,
          label: "Previous lesson",
        };
  const next =
    number < cards.length
      ? { href: `${lessonUrl}/${number + 1}`, label: "Next page" }
      : nextLesson && {
          href: `${courseUrl}/${nextLesson.slug}`,
          label: "Next lesson",
        };

  return (
    <article className={`academy-content ${styles.page}`}>
      <header className={styles.header}>
        <nav className={styles.breadcrumbs} aria-label="Lesson breadcrumb">
          <Link href={courseUrl} className="text-link">
            {pathway.course.title}
          </Link>
          {unit && (
            <Link
              href={`${courseUrl}/units/${unit.number}`}
              className="text-link"
            >
              Unit {unit.number}
            </Link>
          )}
        </nav>
        <h1>{lesson.title}</h1>
        <div className={styles.pageBar}>
          <span>
            Page {number} of {cards.length}
          </span>
          {cards.length > 1 && (
            <details className={styles.pageMenu}>
              <summary>All pages</summary>
              <ol>
                {cards.map((card) => (
                  <li key={card.number}>
                    <Link
                      href={`${lessonUrl}/${card.number}`}
                      aria-current={card.number === number ? "page" : undefined}
                    >
                      <span className={styles.pageNumber}>
                        Page {card.number}
                      </span>
                      <span>{card.title ?? lesson.title}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
      </header>

      <div className={styles.body}>
        {current.title && <h2>{current.title}</h2>}
        <MarkdownRenderer content={current.content} isFreeLesson />
      </div>
      {getLessonCardGraphs(lesson.source, number).map((graphId) => (
        <LessonGraph key={graphId} graphId={graphId} />
      ))}

      {number === cards.length && (
        <LessonCompletion
          key={lesson.slug}
          course={courseName}
          lesson={lessonName}
        />
      )}

      <nav className={styles.navigation} aria-label="Lesson pages">
        {previous && (
          <Link href={previous.href}>
            <ArrowLeft size={16} aria-hidden="true" />
            {previous.label}
          </Link>
        )}
        {next ? (
          <Link href={next.href} className={styles.next}>
            {next.label}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <Link href={courseUrl} className={styles.next}>
            Back to course
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  );
}
