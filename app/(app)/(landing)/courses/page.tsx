import { CourseCatalog } from "@/components/redesign/academy";
import { getCourses } from "@/lib/data/courses";
import { buildPublicMetadata } from "@/lib/seo";

export const metadata = buildPublicMetadata({
  title: "Courses · OEP Learn",
  description: "Explore the Open Economics course catalogue.",
  path: "/courses",
});

export default async function Page() {
  const courses = await getCourses();
  const catalog = courses.flatMap(
    ({ slug, title, description, lessonCount }) =>
      slug
        ? [
            {
              slug,
              title,
              description: description ?? "",
              lessonCount: lessonCount ?? 0,
            },
          ]
        : [],
  );

  return (
    <div className="academy-content">
      <h1>Courses</h1>
      <p>Choose a course to browse its lessons in syllabus order.</p>
      <section className="a-section">
        <CourseCatalog courses={catalog} />
      </section>
    </div>
  );
}
