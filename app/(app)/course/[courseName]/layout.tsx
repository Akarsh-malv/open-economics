import { notFound } from "next/navigation";
import { getCurriculumPathway } from "@/lib/data/curriculum";
import { CourseLayoutWrapper } from "./_components/course-layout-wrapper";

type Args = {
  params: Promise<{ courseName: string }>;
  children: React.ReactNode;
};

export default async function CourseLayout({
  params: paramsPromise,
  children,
}: Args) {
  const { courseName } = await paramsPromise;

  const data = getCurriculumPathway(courseName);

  if (!data) notFound();

  return (
    <CourseLayoutWrapper course={data.course} lessons={data.lessons}>
      {children}
    </CourseLayoutWrapper>
  );
}
