import type { MetadataRoute } from "next";
import { clientEnv } from "@/env/client";
import { curriculumCourses } from "@/lib/data/curriculum";

export default function sitemap(): MetadataRoute.Sitemap {
  const { origin } = new URL(clientEnv.NEXT_PUBLIC_APP_URL);

  return [
    { url: origin, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/courses`, changeFrequency: "weekly", priority: 0.8 },
    ...curriculumCourses.map((course) => ({
      url: `${origin}/course/${course.slug}`,
      lastModified: course.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}

export const dynamic = "force-static";
export const revalidate = 604800;
