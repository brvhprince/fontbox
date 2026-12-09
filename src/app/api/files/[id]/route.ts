import { and, eq } from "drizzle-orm";

import { db, fontFiles } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { storage } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;

  const file = await db.query.fontFiles.findFirst({
    where: and(eq(fontFiles.id, id), eq(fontFiles.userId, user.id))
  });
  if (!file) return new Response("Not found", { status: 404 });

  const body = await storage.read(file.storageKey).catch(() => null);
  if (!body) return new Response("File missing from storage", { status: 410 });

  const download = new URL(req.url).searchParams.has("download");
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": file.mimeType,
      // Content never changes for a given id, so let the browser keep it
      "Cache-Control": "private, max-age=31536000, immutable",
      ...(download
        ? { "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.originalName)}` }
        : {})
    }
  });
}
