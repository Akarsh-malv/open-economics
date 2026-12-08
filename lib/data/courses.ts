import "server-only";

import { curriculumCourses, getCurriculumPathway } from "@/lib/data/curriculum";

export async function getCourses() {
  return curriculumCourses;
}

export async function getCoursesByIds(ids: string[]) {
  const idSet = new Set(ids);
  return curriculumCourses.filter((course) => idSet.has(course.id));
}

export async function getOwnedCourseIds(_userId?: string) {
  return curriculumCourses.map((course) => course.id);
}

export async function getCourseBySlug(courseSlug: string) {
  return getCurriculumPathway(courseSlug)?.course ?? null;
}
