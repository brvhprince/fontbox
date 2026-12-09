import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db, fontFiles } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { listCodepoints } from "@/lib/fonts/parse";
import { storage } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const file = await db.query.fontFiles.findFirst({
    where: and(eq(fontFiles.id, id), eq(fontFiles.userId, user.id))
  });
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    const codepoints = listCodepoints(await storage.read(file.storageKey));
    return NextResponse.json(
      { codepoints, total: file.charCount },
      { headers: { "Cache-Control": "private, max-age=31536000, immutable" } }
    );
  } catch {
    return NextResponse.json({ codepoints: [], total: 0 });
  }
}
