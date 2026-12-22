import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { placeReservation, ReservationError } from "@/lib/reservations";
import { withRequestLogging } from "@/lib/logging";

export const dynamic = "force-dynamic";

const requestSchema = z.object({ productId: z.string().min(1).max(64) });

export function POST(request: NextRequest) {
  return withRequestLogging(request, "reservation", async () => {
    try {
      const session = await getSession();
      if (!session) {
        return NextResponse.json(
          { error: { code: "UNAUTHORIZED", message: "Sign in to reserve a product." } },
          { status: 401 },
        );
      }

      const user = await db.user.findUnique({
        where: { id: session.userId },
        select: { role: true },
      });
      if (!user || user.role !== session.role || user.role !== "BUYER") {
        return NextResponse.json(
          { error: { code: "FORBIDDEN", message: "A buyer account is required." } },
          { status: 403 },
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
      const parsed = requestSchema.safeParse(payload);
      if (!parsed.success) {
        return NextResponse.json(
          { error: { code: "INVALID_REQUEST", message: "A valid product ID is required." } },
          { status: 400 },
        );
      }

    const order = await placeReservation(session.userId, parsed.data.productId);
    return NextResponse.json({ orderId: order.id, status: order.status }, { status: 201 });
    } catch (error) {
      if (error instanceof ReservationError) {
        const status = error.code === "NOT_FOUND" ? 404 : 409;
        return NextResponse.json(
          { error: { code: error.code, message: error.message } },
          { status },
        );
      }
      console.error(JSON.stringify({ event: "reservation_failed", error: String(error) }));
      return NextResponse.json(
        { error: { code: "INTERNAL_ERROR", message: "Reservation could not be completed." } },
        { status: 500 },
      );
    }
  });
}
