"use server";

import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  categories,
  db,
  families,
  familyTags,
  fontFiles,
  PROJECT_ROLES,
  projectFamilies,
  projects,
  tags
} from "@/db";
import { requireUser } from "@/lib/auth";
import { isSwatch } from "@/lib/palette";
import { storage } from "@/lib/storage";

const refresh = () => revalidatePath("/", "layout");

async function ownFamily(userId: string, familyId: string) {
  const family = await db.query.families.findFirst({
    where: and(eq(families.id, familyId), eq(families.userId, userId)),
    columns: { id: true }
  });
  if (!family) throw new Error("Font family not found");
  return family;
}

async function ownProject(userId: string, projectId: string) {
  const project = await db.query.projects.findFirst({
    where: and(eq(projects.id, projectId), eq(projects.userId, userId)),
    columns: { id: true }
  });
  if (!project) throw new Error("Project not found");
  return project;
}

/* ---------------- families ---------------- */

export async function toggleFavorite(familyId: string, favorite: boolean) {
  const user = await requireUser();
  await db
    .update(families)
    .set({ favorite })
    .where(and(eq(families.id, familyId), eq(families.userId, user.id)));
  refresh();
}

const familyPatch = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  notes: z.string().max(5000).nullable().optional(),
  sourceUrl: z.string().trim().max(2000).nullable().optional(),
  categoryId: z.string().nullable().optional()
});

export async function updateFamily(familyId: string, patch: z.input<typeof familyPatch>) {
  const user = await requireUser();
  await ownFamily(user.id, familyId);
  const data = familyPatch.parse(patch);
  if (data.categoryId) {
    const cat = await db.query.categories.findFirst({
      where: and(eq(categories.id, data.categoryId), eq(categories.userId, user.id))
    });
    if (!cat) throw new Error("Category not found");
  }
  await db.update(families).set(data).where(eq(families.id, familyId));
  refresh();
}

export async function markViewed(familyId: string) {
  const user = await requireUser();
  await db
    .update(families)
    .set({ lastViewedAt: new Date() })
    .where(and(eq(families.id, familyId), eq(families.userId, user.id)));
  refresh();
}

export async function deleteFamily(familyId: string) {
  const user = await requireUser();
  await ownFamily(user.id, familyId);
  const files = await db.select().from(fontFiles).where(eq(fontFiles.familyId, familyId));
  await db.delete(families).where(eq(families.id, familyId));
  await Promise.all(files.map((f) => storage.remove(f.storageKey)));
  refresh();
}

/** Remove one style (all of its format files) from a family */
export async function deleteFontFiles(fileIds: string[]) {
  const user = await requireUser();
  if (!fileIds.length) return;
  const files = await db
    .select()
    .from(fontFiles)
    .where(and(inArray(fontFiles.id, fileIds), eq(fontFiles.userId, user.id)));
  if (!files.length) return;
  await db.delete(fontFiles).where(inArray(fontFiles.id, files.map((f) => f.id)));
  await Promise.all(files.map((f) => storage.remove(f.storageKey)));
  // A family with no files left has nothing to show
  const familyId = files[0].familyId;
  const remaining = await db.query.fontFiles.findFirst({ where: eq(fontFiles.familyId, familyId) });
  if (!remaining) await db.delete(families).where(eq(families.id, familyId));
  refresh();
  return { familyDeleted: !remaining };
}

/* ---------------- tags ---------------- */

export async function setFamilyTags(familyId: string, names: string[]) {
  const user = await requireUser();
  await ownFamily(user.id, familyId);
  const clean = [...new Map(names.map((n) => n.trim()).filter(Boolean).map((n) => [n.toLowerCase(), n])).values()].slice(0, 30);

  await db.transaction(async (tx) => {
    let tagIds: string[] = [];
    if (clean.length) {
      await tx
        .insert(tags)
        .values(clean.map((name) => ({ name, userId: user.id })))
        .onConflictDoNothing();
      const rows = await tx
        .select({ id: tags.id })
        .from(tags)
        .where(
          and(
            eq(tags.userId, user.id),
            inArray(sql`lower(${tags.name})`, clean.map((n) => n.toLowerCase()))
          )
        );
      tagIds = rows.map((r) => r.id);
    }
    await tx.delete(familyTags).where(eq(familyTags.familyId, familyId));
    if (tagIds.length) {
      await tx.insert(familyTags).values(tagIds.map((tagId) => ({ familyId, tagId })));
    }
    // Drop tags nobody uses any more
    const used = tx.select({ id: familyTags.tagId }).from(familyTags);
    await tx.delete(tags).where(and(eq(tags.userId, user.id), notInArray(tags.id, used)));
  });
  refresh();
}

/* ---------------- categories ---------------- */

export async function createCategory(name: string, color = "clay") {
  const user = await requireUser();
  const trimmed = name.trim().slice(0, 40);
  if (!trimmed) throw new Error("Name is required");
  const [cat] = await db
    .insert(categories)
    .values({ userId: user.id, name: trimmed, color: isSwatch(color) ? color : "clay", position: 999 })
    .onConflictDoNothing()
    .returning();
  refresh();
  return cat ?? null;
}

export async function updateCategory(id: string, patch: { name?: string; color?: string }) {
  const user = await requireUser();
  await db
    .update(categories)
    .set({
      ...(patch.name?.trim() ? { name: patch.name.trim().slice(0, 40) } : {}),
      ...(patch.color && isSwatch(patch.color) ? { color: patch.color } : {})
    })
    .where(and(eq(categories.id, id), eq(categories.userId, user.id)));
  refresh();
}

export async function deleteCategory(id: string) {
  const user = await requireUser();
  await db.delete(categories).where(and(eq(categories.id, id), eq(categories.userId, user.id)));
  refresh();
}

/* ---------------- projects ---------------- */

const projectInput = z.object({
  name: z.string().trim().min(1, "Give the project a name").max(120),
  client: z.string().trim().max(120).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  year: z.coerce.number().int().min(1900).max(2200).nullable().optional(),
  color: z.string().refine(isSwatch).optional(),
  sampleText: z.string().max(300).nullable().optional()
});

export async function createProject(input: z.input<typeof projectInput>) {
  const user = await requireUser();
  const data = projectInput.parse(input);
  const [project] = await db
    .insert(projects)
    .values({ ...data, userId: user.id })
    .returning({ id: projects.id });
  refresh();
  return project;
}

export async function updateProject(id: string, input: Partial<z.input<typeof projectInput>>) {
  const user = await requireUser();
  await ownProject(user.id, id);
  const data = projectInput.partial().parse(input);
  await db.update(projects).set(data).where(eq(projects.id, id));
  refresh();
}

export async function deleteProject(id: string) {
  const user = await requireUser();
  await db.delete(projects).where(and(eq(projects.id, id), eq(projects.userId, user.id)));
  refresh();
}

const role = z.enum(PROJECT_ROLES);

export async function addFamilyToProject(projectId: string, familyId: string, r: string = "Other") {
  const user = await requireUser();
  await Promise.all([ownProject(user.id, projectId), ownFamily(user.id, familyId)]);
  await db
    .insert(projectFamilies)
    .values({ projectId, familyId, role: role.parse(r) })
    .onConflictDoNothing();
  await db.update(projects).set({ updatedAt: new Date() }).where(eq(projects.id, projectId));
  refresh();
}

export async function setProjectRole(projectId: string, familyId: string, r: string) {
  const user = await requireUser();
  await ownProject(user.id, projectId);
  await db
    .update(projectFamilies)
    .set({ role: role.parse(r) })
    .where(and(eq(projectFamilies.projectId, projectId), eq(projectFamilies.familyId, familyId)));
  refresh();
}

export async function removeFamilyFromProject(projectId: string, familyId: string) {
  const user = await requireUser();
  await ownProject(user.id, projectId);
  await db
    .delete(projectFamilies)
    .where(and(eq(projectFamilies.projectId, projectId), eq(projectFamilies.familyId, familyId)));
  refresh();
}
