import "server-only";

import { createHash } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";

import { categories, db, families, fontFiles } from "@/db";
import { storage } from "@/lib/storage";

import { FontParseError, parseFont } from "./parse";

export type IngestResult =
  | {
      status: "added";
      familyId: string;
      familyName: string;
      style: string;
      format: string;
      newFamily: boolean;
      /** same style already existed in another format (e.g. adding the WOFF2 of a TTF) */
      alternateFormat: boolean;
    }
  | {
      status: "duplicate";
      familyId: string;
      familyName: string;
      style: string;
      addedAt: string;
    }
  | { status: "error"; message: string };

const MAX_SIZE = 25 * 1024 * 1024;

export async function ingestFont(userId: string, buffer: Buffer, fileName: string): Promise<IngestResult> {
  if (buffer.length > MAX_SIZE) return { status: "error", message: "File is larger than 25 MB." };

  const sha256 = createHash("sha256").update(buffer).digest("hex");

  // Exact same file already in the library? That's the "I downloaded this again" case.
  const existing = await db.query.fontFiles.findFirst({
    where: and(eq(fontFiles.userId, userId), eq(fontFiles.sha256, sha256)),
    with: { family: { columns: { id: true, name: true } } }
  });
  if (existing) {
    return {
      status: "duplicate",
      familyId: existing.family.id,
      familyName: existing.family.name,
      style: existing.style,
      addedAt: existing.createdAt.toISOString()
    };
  }

  let parsed;
  try {
    parsed = parseFont(buffer, fileName);
  } catch (error) {
    return {
      status: "error",
      message: error instanceof FontParseError ? error.message : "Couldn't read this font."
    };
  }

  const storageKey = `${userId}/${sha256}.${parsed.format}`;
  await storage.put(storageKey, buffer);

  try {
    return await db.transaction(async (tx) => {
      let family = await tx.query.families.findFirst({
        where: and(eq(families.userId, userId), sql`lower(${families.name}) = lower(${parsed.family})`)
      });
      const newFamily = !family;

      if (!family) {
        const category = parsed.suggestedCategory
          ? await tx.query.categories.findFirst({
              where: and(
                eq(categories.userId, userId),
                sql`lower(${categories.name}) = lower(${parsed.suggestedCategory})`
              )
            })
          : undefined;

        [family] = await tx
          .insert(families)
          .values({
            userId,
            name: parsed.family,
            categoryId: category?.id,
            designer: parsed.designer,
            foundry: parsed.foundry,
            description: parsed.description,
            license: parsed.license,
            licenseUrl: parsed.licenseUrl,
            designerUrl: parsed.designerUrl,
            vendorUrl: parsed.vendorUrl,
            copyright: parsed.copyright
          })
          .returning();
      } else {
        // Fill in any metadata the earlier styles were missing
        await tx
          .update(families)
          .set({
            designer: family.designer ?? parsed.designer,
            foundry: family.foundry ?? parsed.foundry,
            description: family.description ?? parsed.description,
            license: family.license ?? parsed.license,
            licenseUrl: family.licenseUrl ?? parsed.licenseUrl,
            designerUrl: family.designerUrl ?? parsed.designerUrl,
            vendorUrl: family.vendorUrl ?? parsed.vendorUrl,
            copyright: family.copyright ?? parsed.copyright
          })
          .where(eq(families.id, family.id));
      }

      const sameStyle = newFamily
        ? undefined
        : await tx.query.fontFiles.findFirst({
            where: and(
              eq(fontFiles.familyId, family!.id),
              sql`lower(${fontFiles.style}) = lower(${parsed.style})`,
              eq(fontFiles.weight, parsed.weight),
              eq(fontFiles.italic, parsed.italic)
            ),
            columns: { id: true }
          });

      await tx.insert(fontFiles).values({
        userId,
        familyId: family!.id,
        style: parsed.style,
        fullName: parsed.fullName,
        postscriptName: parsed.postscriptName,
        weight: parsed.weight,
        italic: parsed.italic,
        format: parsed.format,
        mimeType: parsed.mimeType,
        originalName: fileName,
        size: buffer.length,
        sha256,
        storageKey,
        version: parsed.version,
        glyphCount: parsed.glyphCount,
        charCount: parsed.charCount,
        axes: parsed.axes
      });

      return {
        status: "added" as const,
        familyId: family!.id,
        familyName: family!.name,
        style: parsed.style,
        format: parsed.format,
        newFamily,
        alternateFormat: Boolean(sameStyle)
      };
    });
  } catch (error) {
    // Parallel uploads can race (same file twice, or two styles creating one new family).
    // Retrying resolves to "duplicate" or attaches to the family the other upload created.
    const err = error as { code?: string; cause?: { code?: string } };
    if ((err?.code ?? err?.cause?.code) === "23505") {
      return ingestFont(userId, buffer, fileName);
    }
    // Storage keys are content-addressed, so only clean up if nothing else references this file
    const referenced = await db.query.fontFiles.findFirst({ where: eq(fontFiles.storageKey, storageKey) });
    if (!referenced) await storage.remove(storageKey);
    throw error;
  }
}
