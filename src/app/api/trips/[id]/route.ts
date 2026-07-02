import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Trip } from "@/models/Trip";
import "@/models/Route";
import "@/models/Vehicle";
import "@/models/User";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();

    const trip = await Trip.findById(id)
      .populate("routeId")
      .populate("vehicleId")
      .populate("operatorId", "name avatar")
      .lean();

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, trip });
  } catch (error: any) {
    console.error("Get trip error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
