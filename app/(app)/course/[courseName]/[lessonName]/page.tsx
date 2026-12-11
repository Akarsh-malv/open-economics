import { notFound, redirect } from "next/navigation";
import { getCurriculumLesson } from "@/lib/data/curriculum";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseName: string; lessonName: string }>;
}) {
  const { courseName, lessonName } = await params;
  if (!getCurriculumLesson(courseName, lessonName)) notFound();

  redirect(`/course/${courseName}/${lessonName}/1`);
}
