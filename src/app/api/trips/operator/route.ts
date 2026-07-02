import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import "@/models/Route";
import "@/models/Vehicle";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = authUser?.id;
    const role = authUser?.role;

    if (role !== "operator" && role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    const query = role === "admin" ? {} : { operatorId: userId };
    const trips = await Trip.find(query)
      .populate("routeId")
      .populate("vehicleId")
      .sort({ date: 1, departureTime: 1 })
      .lean();

    return NextResponse.json({ success: true, trips });
  } catch (error: any) {
    console.error("Get operator trips error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
