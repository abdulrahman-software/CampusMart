import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { withRequestLogging } from "@/lib/logging";

const bodySchema = z.object({
  tag: z.string().min(1).max(120).optional(),
  path: z.string().startsWith("/").max(500).optional(),
}).refine((value) => value.tag || value.path, "Provide a cache tag or path.");

export function POST(request: NextRequest) {
  return withRequestLogging(request, "cache_revalidation", async () => {
  const secret = process.env.REVALIDATE_SECRET;
  const supplied = request.headers.get("x-revalidate-secret");
  if (!secret || !supplied || supplied !== secret) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Invalid revalidation credentials." } },
      { status: 401 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } },
      { status: 400 },
    );
  }
  const parsed = bodySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_REQUEST", message: parsed.error.issues[0]?.message ?? "Invalid request." } },
      { status: 400 },
    );
  }

  if (parsed.data.path?.startsWith("//") || parsed.data.path?.includes("\\")) {
    return NextResponse.json(
      { error: { code: "INVALID_PATH", message: "Path must be an internal application path." } },
      { status: 400 },
    );
  }
  if (parsed.data.tag) revalidateTag(parsed.data.tag, "max");
  if (parsed.data.path) revalidatePath(parsed.data.path);
  return NextResponse.json({ revalidated: true });
  });
}