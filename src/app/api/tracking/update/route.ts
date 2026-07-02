import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { TrackingLocation } from "@/models/TrackingLocation";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tripId, lat, lng, speed, heading } = await request.json();

    if (!tripId || lat == null || lng == null) {
      return Response.json(
        { error: "tripId, lat, and lng are required" },
        { status: 400 }
      );
    }

    await connectDB();

    await TrackingLocation.create({
      tripId,
      driverId: authUser?.id,
      lat,
      lng,
      speed: speed || 0,
      heading: heading || 0,
    });

    return Response.json({ success: true });
  } catch (error: any) {
    console.error("Update location error:", error);
    return Response.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
