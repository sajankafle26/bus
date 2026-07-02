import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tripId } = await request.json();

    if (!tripId) {
      return Response.json(
        { error: "tripId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return Response.json({ error: "Trip not found" }, { status: 404 });
    }

    trip.status = "completed";
    await trip.save();

    return Response.json({
      success: true,
      message: "Journey completed",
    });
  } catch (error: any) {
    console.error("Stop tracking error:", error);
    return Response.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
