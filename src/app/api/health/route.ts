import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withRequestLogging } from "@/lib/logging";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return withRequestLogging(request, "health_check", async () => {
    try {
      await db.$queryRaw`SELECT 1`;
      return NextResponse.json({ status: "ok", database: "connected" });
    } catch (error) {
      console.error(JSON.stringify({ event: "health_check_failed", error: String(error) }));
      return NextResponse.json(
        { error: { code: "DATABASE_UNAVAILABLE", message: "Database health check failed." } },
        { status: 503 },
      );
    }
  });
}