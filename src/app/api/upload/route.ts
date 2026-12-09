import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { ingestFont } from "@/lib/fonts/ingest";

export const runtime = "nodejs";

/** One font file per request — the client handles zips and queues, so each file gets its own status */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ status: "error", message: "Please sign in again." }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ status: "error", message: "No file received." }, { status: 400 });
  }

  const result = await ingestFont(user.id, Buffer.from(await file.arrayBuffer()), file.name);
  return NextResponse.json(result, { status: result.status === "error" ? 422 : 200 });
}
