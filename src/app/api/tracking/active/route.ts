import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import "@/models/Route";
import "@/models/Vehicle";

export const dynamic = "force-dynamic";

// Get all currently active (on_route) trips — public endpoint
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const trips = await Trip.find({
      status: "on_route",
    })
      .populate("routeId", "from to stops distanceKm estimatedMinutes")
      .populate("vehicleId", "name plateNo type")
      .sort({ updatedAt: -1 })
      .lean();

    return Response.json({ success: true, trips });
  } catch (error: any) {
    console.error("Get active trips error:", error);
    return Response.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
