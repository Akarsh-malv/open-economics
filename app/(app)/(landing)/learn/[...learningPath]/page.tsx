import { notFound, redirect } from "next/navigation";
import {
  getCurriculumLesson,
  getCurriculumPathway,
} from "@/lib/data/curriculum";
import { getGraphDefinition } from "@/lib/graphs";
import { getCoursePracticeTopic } from "@/lib/practice/topics";

const courses: Record<string, string> = {
  "ap-micro": "ap-microeconomics",
  "ap-macro": "ap-macroeconomics",
  "ib-hl": "hl-economics",
  "ib-sl": "sl-economics",
  "a-level": "a-level-economics",
};
export default async function LearningAlias({
  params,
}: {
  params: Promise<{
    learningPath: string[];
  }>;
}) {
  const {
    learningPath: [section, id, slug],
  } = await params;
  if (section === "practice" && id && slug && getCoursePracticeTopic(id, slug))
    redirect(`/practice/${id}/${slug}`);
  if (
    section === "practice" &&
    ["ap-micro", "ap-macro", "a-level", "ib"].includes(id)
  )
    redirect("/practice/" + id);
  if (
    (section === "graph-lab" || section === "graphs") &&
    getGraphDefinition(id)
  )
    redirect("/graphs/" + id);
  if (section === "course" || section === "lesson") {
    const name = courses[id] ?? id;
    if (getCurriculumPathway(name)) {
      if (section === "course") redirect("/course/" + name);
      if (slug && getCurriculumLesson(name, slug))
        redirect(`/course/${name}/${slug}`);
    }
  }
  notFound();
}
