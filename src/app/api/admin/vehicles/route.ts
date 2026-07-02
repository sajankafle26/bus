import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Vehicle } from "@/models/Vehicle";
import { auth } from "@/auth";
import { getAuthUser } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser || authUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const vehicles = await Vehicle.find({}).populate("operatorId", "name email").sort({ createdAt: -1 }).lean();
    
    return NextResponse.json({ success: true, vehicles });
  } catch (error: any) {
    console.error("Get vehicles error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser || authUser.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { operatorId, type, name, plateNo, totalSeats, seatLayout, amenities } = await request.json();

    if (!operatorId || !type || !name || !plateNo || !totalSeats) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    await connectDB();

    const existingVehicle = await Vehicle.findOne({ plateNo });
    if (existingVehicle) {
      return NextResponse.json({ error: "Vehicle with this plate number already exists" }, { status: 409 });
    }

    const newVehicle = await Vehicle.create({
      operatorId,
      type,
      name,
      plateNo,
      totalSeats: parseInt(totalSeats, 10),
      seatLayout: seatLayout || "2x2",
      amenities: amenities || [],
      isActive: true,
    });

    return NextResponse.json({ success: true, vehicle: newVehicle }, { status: 201 });
  } catch (error: any) {
    console.error("Create vehicle error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
