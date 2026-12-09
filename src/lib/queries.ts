import "server-only";

import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import { cache } from "react";

import { categories, db, families, fontFiles, projectFamilies, projects, tags } from "@/db";
import { groupStyles, pickPrimaryFile } from "@/lib/utils";

const fileColumns = {
  id: true,
  style: true,
  weight: true,
  italic: true,
  format: true,
  axes: true
} as const;

/** Everything the library grid + sidebar + command palette need, in one go */
export const getLibrary = cache(async (userId: string) => {
  const [rows, cats, tagRows, projectRows] = await Promise.all([
    db.query.families.findMany({
      where: eq(families.userId, userId),
      orderBy: desc(families.createdAt),
      columns: {
        id: true,
        name: true,
        designer: true,
        foundry: true,
        favorite: true,
        categoryId: true,
        createdAt: true,
        lastViewedAt: true
      },
      with: {
        files: { columns: fileColumns },
        tags: { columns: { tagId: true } },
        projects: { columns: { projectId: true } }
      }
    }),
    db
      .select()
      .from(categories)
      .where(eq(categories.userId, userId))
      .orderBy(asc(categories.position), asc(categories.name)),
    db.select().from(tags).where(eq(tags.userId, userId)).orderBy(asc(tags.name)),
    db
      .select({ id: projects.id, name: projects.name, color: projects.color })
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.updatedAt))
  ]);

  const libraryFamilies = rows.map((f) => {
    const primary = pickPrimaryFile(f.files);
    return {
      id: f.id,
      name: f.name,
      designer: f.designer ?? f.foundry,
      favorite: f.favorite,
      categoryId: f.categoryId,
      createdAt: f.createdAt.toISOString(),
      lastViewedAt: f.lastViewedAt?.toISOString() ?? null,
      primaryFileId: primary?.id ?? null,
      isVariable: f.files.some((file) => file.axes.length > 0),
      styleCount: groupStyles(f.files).length,
      weights: [...new Set(f.files.map((file) => file.weight))].sort((a, b) => a - b),
      hasItalic: f.files.some((file) => file.italic),
      tagIds: f.tags.map((t) => t.tagId),
      projectIds: f.projects.map((p) => p.projectId)
    };
  });

  return { families: libraryFamilies, categories: cats, tags: tagRows, projects: projectRows };
});

export type LibraryData = Awaited<ReturnType<typeof getLibrary>>;
export type LibraryFamily = LibraryData["families"][number];

export const getFamily = cache(async (userId: string, id: string) => {
  const family = await db.query.families.findFirst({
    where: and(eq(families.id, id), eq(families.userId, userId)),
    with: {
      category: true,
      files: { orderBy: [asc(fontFiles.italic), asc(fontFiles.weight)] },
      tags: { with: { tag: true } },
      projects: { with: { project: { columns: { id: true, name: true, color: true, client: true, year: true } } } }
    }
  });
  if (!family) return null;
  return {
    ...family,
    tags: family.tags.map((t) => t.tag),
    projects: family.projects.map((p) => ({ ...p.project, role: p.role }))
  };
});

export type FamilyDetail = NonNullable<Awaited<ReturnType<typeof getFamily>>>;

export const getProjects = (userId: string) => loadProjects(eq(projects.userId, userId));

export async function getProject(userId: string, id: string) {
  const [project] = await loadProjects(and(eq(projects.userId, userId), eq(projects.id, id))!);
  return project ?? null;
}

async function loadProjects(where: SQL) {
  const rows = await db.query.projects.findMany({
    where,
    orderBy: desc(projects.updatedAt),
    with: {
      families: {
        orderBy: asc(projectFamilies.addedAt),
        with: { family: { columns: { id: true, name: true }, with: { files: { columns: fileColumns } } } }
      }
    }
  });
  return rows.map((p) => ({
    ...p,
    families: p.families.map((pf) => ({
      id: pf.family.id,
      name: pf.family.name,
      role: pf.role,
      primaryFileId: pickPrimaryFile(pf.family.files)?.id ?? null
    }))
  }));
}

export type ProjectSummary = Awaited<ReturnType<typeof getProjects>>[number];
