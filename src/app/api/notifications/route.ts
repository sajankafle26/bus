import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Notification } from "@/models/Notification";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

/**
 * GET /api/notifications
 * Returns notifications for the current user.
 */
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = authUser?.id;
    const limit = parseInt(request.nextUrl.searchParams.get("limit") || "20", 10);

    await connectDB();

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const unreadCount = await Notification.countDocuments({ userId, read: false });

    return NextResponse.json({ success: true, notifications, unreadCount });
  } catch (error: unknown) {
    console.error("Get notifications error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/notifications
 * Mark notifications as read.
 * Body: { ids?: string[] } — marks specific IDs as read
 * If ids is empty/missing, marks ALL as read.
 */
export async function PUT(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = authUser?.id;
    const { ids } = await request.json();

    await connectDB();

    const query: Record<string, unknown> = { userId, read: false };
    if (ids && ids.length > 0) {
      query._id = { $in: ids };
    }

    await Notification.updateMany(query, { $set: { read: true } });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("Mark notifications read error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
