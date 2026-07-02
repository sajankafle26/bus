import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Vehicle } from "@/models/Vehicle";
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
    const vehicles = await Vehicle.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ success: true, vehicles });
  } catch (error: any) {
    console.error("Get vehicles error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();

    await connectDB();

    // Attach operator ID automatically
    const vehicleData = {
      ...body,
      operatorId: userId,
    };

    const newVehicle = await Vehicle.create(vehicleData);

    return NextResponse.json({ success: true, vehicle: newVehicle }, { status: 201 });
  } catch (error: any) {
    console.error("Create vehicle error:", error);
    if (error.code === 11000) {
      return NextResponse.json({ error: "A vehicle with this Plate Number already exists" }, { status: 400 });
    }
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
