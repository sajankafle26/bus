import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";
import { lockSeats, unlockSeats, extendLocks } from "@/lib/seatLock";

export const dynamic = "force-dynamic";

/**
 * POST /api/seats/lock — Lock seats for the current user (5 min TTL)
 * Body: { tripId: string, seats: string[] }
 */
export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tripId, seats } = await request.json();
    const userId = authUser?.id;

    if (!tripId || !seats || !Array.isArray(seats) || seats.length === 0) {
      return NextResponse.json(
        { error: "tripId and seats[] are required" },
        { status: 400 }
      );
    }

    const result = lockSeats(tripId, seats, userId);

    if (!result.success) {
      return NextResponse.json(
        {
          error: `Seat ${result.conflictSeat} is currently held by another user. Please wait or choose different seats.`,
          conflictSeat: result.conflictSeat,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      expiresAt: result.expiresAt,
      lockDuration: 5 * 60 * 1000,
    });
  } catch (error: unknown) {
    console.error("Lock seats error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/seats/lock — Release locks for the current user
 * Body: { tripId: string, seats: string[] }
 */
export async function DELETE(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tripId, seats } = await request.json();
    const userId = authUser?.id;

    if (!tripId || !seats || !Array.isArray(seats) || seats.length === 0) {
      return NextResponse.json(
        { error: "tripId and seats[] are required" },
        { status: 400 }
      );
    }

    unlockSeats(tripId, seats, userId);

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("Unlock seats error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/seats/lock — Extend locks (keep alive while user is on checkout)
 * Body: { tripId: string, seats: string[] }
 */
export async function PUT(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tripId, seats } = await request.json();
    const userId = authUser?.id;

    if (!tripId || !seats || !Array.isArray(seats) || seats.length === 0) {
      return NextResponse.json(
        { error: "tripId and seats[] are required" },
        { status: 400 }
      );
    }

    const extended = extendLocks(tripId, seats, userId);

    if (!extended) {
      return NextResponse.json(
        { error: "Locks expired or not held by you. Please re-select seats." },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("Extend locks error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
