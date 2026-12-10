import type { MetadataRoute } from "next";
import { db } from "@/db";
import { skills } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAllDocs } from "./docs/doc-manager";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let cliUrls: MetadataRoute.Sitemap = [];

  const docUrls: MetadataRoute.Sitemap = (await getAllDocs()).map((doc) => ({
    url: `https://api2cli.dev${doc.url}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: doc.slug === "" ? 0.8 : 0.7,
  }));

  try {
    const allSkills = await db
      .select({ name: skills.name, updatedAt: skills.updatedAt })
      .from(skills)
      .where(eq(skills.visible, true));

    cliUrls = allSkills.map((skill) => ({
      url: `https://api2cli.dev/cli/${skill.name}`,
      lastModified: skill.updatedAt ?? new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch {
    // DB unavailable at build time - dynamic CLIs will be added at runtime
  }

  return [
    {
      url: "https://api2cli.dev",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: "https://api2cli.dev/cli",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...docUrls,
    ...cliUrls,
  ];
}
