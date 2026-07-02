import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import "@/models/Route";
import "@/models/Vehicle";
import "@/models/User";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

// Get driver's assigned trips (primary + secondary)
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const userId = authUser?.id;
    const role = authUser?.role;

    // Get today's date
    const today = new Date().toISOString().slice(0, 10);

    const query: Record<string, unknown> = {
      date: { $gte: today },
      status: { $in: ["scheduled", "boarding", "on_route"] },
    };

    // If driver, show trips where they are primary OR secondary driver
    if (role === "driver") {
      query.$or = [
        { driverId: userId },
        { secondaryDriverId: userId },
      ];
    } else if (role === "operator") {
      query.operatorId = userId;
    }

    const trips = await Trip.find(query)
      .populate("routeId", "from to stops distanceKm estimatedMinutes")
      .populate("vehicleId", "name plateNo type")
      .populate("driverId", "name")
      .populate("secondaryDriverId", "name")
      .sort({ date: 1, departureTime: 1 })
      .lean();

    return Response.json({ success: true, trips });
  } catch (error: unknown) {
    console.error("Get driver trips error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
