import { and, eq } from "drizzle-orm";
import { zipSync } from "fflate";

import { db, families } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { storage } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;

  const family = await db.query.families.findFirst({
    where: and(eq(families.id, id), eq(families.userId, user.id)),
    with: { files: true }
  });
  if (!family) return new Response("Not found", { status: 404 });

  const entries: Record<string, Uint8Array> = {};
  for (const file of family.files) {
    const body = await storage.read(file.storageKey).catch(() => null);
    if (!body) continue;
    let name = file.originalName;
    for (let i = 2; entries[name]; i++) name = file.originalName.replace(/(\.[^.]+)?$/, ` (${i})$1`);
    entries[name] = new Uint8Array(body);
  }

  // TTF/OTF compress well; woff/woff2 are already compressed and just pass through
  const zip = zipSync(entries, { level: 6 });
  return new Response(new Uint8Array(zip), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(family.name)}.zip`
    }
  });
}
